/* Coach Shshtawy — تسجيل الإشعارات على الجهاز + حالة صادقة دايمًا.
   مفيش «تم التفعيل» من غير اشتراك حقيقي، ومفيش نجاح كاذب لو السيرفر مش راد. */
(function(){
'use strict';
var CFG = window.CSH_PUSH_CFG || {worker:'', vapid:''};   /* تتحدد بعد اختيار الاستضافة */
function storeBase(){ return String(CFG.store || CFG.worker || '').replace(/\/+$/,''); }
var KEY = 'csh_push_sub_v1';

function supported(){ return ('Notification' in window) && ('serviceWorker' in navigator) && ('PushManager' in window); }
function saved(){ try{ return JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){ return null; } }
function save(v){ try{ localStorage.setItem(KEY, JSON.stringify(v||null)); }catch(e){} }
function b64ToU8(b){
  var s = String(b||'').replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='=';
  var raw = atob(s), out = new Uint8Array(raw.length);
  for(var i=0;i<raw.length;i++) out[i]=raw.charCodeAt(i);
  return out;
}
/* اشتراك الإشعارات بيموت لو تسجيل عامل الخدمة اتشال — فقبل أي unregister نتأكد إن مفيش اشتراك */
async function hasPushSub(r){
  try{ return !!(r && r.pushManager && await r.pushManager.getSubscription()); }catch(e){ return false; }
}

async function reg(){
  /* سيرفيس وركر واحد بس للنطاق: sw.js هو اللي فيه مستمع push وبيجيب نص الطلب من الوركر.
     لو فيه تسجيل موجود أصلاً بنستخدمه زي ما هو — من غير register() تاني.
     السبب: register() بعنوان تاني لنفس النطاق بيلغي التسجيل اللي شغال، والمتصفح بيرجّع
     AbortError «Operation has been aborted» والمستخدم يشوف إن مفيش حاجة حصلت. */
  var existing = await navigator.serviceWorker.getRegistration('./');
  /* التسجيل الطبيعي وقت التثبيت بيبقى active = null و installing = العامل الجديد.
     ده مش عطل — ده التثبيت نفسه. عمرنا ما بنمسح تسجيل بيثبت.
     بنمسح بس التسجيل الميت: مفيش active ومفيش installing ومفيش waiting. */
  if(existing){
    var dead = !existing.active && !existing.installing && !existing.waiting;
    /* ممنوع unregister خالص: إلغاء التسجيل بيلغي اشتراك الإشعارات (410) وكمان بيضيّع
       الأوفلاين. register() لوحده بيعيد تسجيل العامل الميت. */
    if(!dead){
      try{ await Promise.race([navigator.serviceWorker.ready, new Promise(function(z){setTimeout(z,20000)})]); }catch(e){}
      var again = await navigator.serviceWorker.getRegistration('./');
      if(again && (again.active || again.installing || again.waiting)) return again;
    }
  }
  try{
    return await navigator.serviceWorker.register('./sw.js', {scope:'./'});
  }catch(e){
    var again = await navigator.serviceWorker.getRegistration('./');
    if(again) return again;
    throw e;
  }
}
/* بيرجع تسجيل فيه وركر نشط. لو التسجيل لسه بيتثبت، بيستنى لحد ما يخلص. */
async function readyReg(){
  var r = await navigator.serviceWorker.getRegistration('../coach-app/');
  if(!r) throw new Error('مفيش service worker مسجل على النطاق ده');
  if(!r.active){
    var w = r.installing || r.waiting;
    if(w){
      await new Promise(function(res){
        var done=false;
        var fin=function(){ if(done)return; done=true; res(); };
        w.addEventListener('statechange',function(){ if(w.state==='activated'||w.state==='redundant') fin(); });
        setTimeout(fin, 8000);
      });
      r = (await navigator.serviceWorker.getRegistration('../coach-app/')) || r;
    }
  }
  if(!r.active) throw new Error('الـservice worker مش نشط — التسجيل لسه بيتثبت');
  return r;
}
async function currentSub(){
  if(!supported()) return null;
  var r = await navigator.serviceWorker.getRegistration('../coach-app/');
  if(!r || !r.pushManager) return null;
  return await r.pushManager.getSubscription();
}
/* اشتراك جديد بدل الميت: الاشتراك القديم بيموت عند خدمة الإشعارات (410) والتطبيق
   مايقدرش يصلّحه بإعادة تسجيل نفس الرابط — لازم يتشال ويتعمل واحد جديد. */
async function renew(oldSub){
  try{ if(oldSub) await oldSub.unsubscribe(); }catch(e){}
  var r = await readyReg();
  var key = b64ToU8(CFG.vapid);
  var sub = await r.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:key});
  var res = await fetch(CFG.worker.replace(/\/$/,'')+'/subscribe', {signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined),
    method:'POST', headers:{'content-type':'application/json'},
    body: JSON.stringify({sub: sub.toJSON(), ua: navigator.userAgent, role:'coach'})
  });
  /* السيرفر مش راد؟ منلغييش اشتراك الجهاز — بنسيبه «مستني» وبنعيد لوحدنا.
     الإلغاء هنا كان بيخلي كل محاولة فاشلة تسيب اشتراك ميت وراها. */
  if(!res.ok){ save({at:Date.now(), ep: sub.endpoint.slice(-24), pending:true}); throw new Error('السيرفر رد '+res.status); }
  save({at:Date.now(), ep: sub.endpoint.slice(-24)});
  return sub;
}

/* الحالة: بترجع سبب واضح، ومبتقولش «شغالة» غير لما يكون فيه اشتراك وسيرفر بيرد */
async function state(tried){
  if(!supported()) return {k:'unsupported', t:'الإشعارات متوقفة', why:'المتصفح ده مش بيدعم الإشعارات'};
  if(!CFG.worker) return {k:'unconfigured', t:'الإشعارات متوقفة', why:'الإشعارات لسه مش متنفعة على السيرفر'};
  if(Notification.permission==='denied') return {k:'denied', t:'الإشعارات متوقفة', why:'الإذن مرفوض — فعّله من إعدادات المتصفح للصفحة دي'};
  if(Notification.permission!=='granted') return {k:'off', t:'الإشعارات متوقفة', why:'محتاجة إذن منك مرة واحدة'};
  var sub = await currentSub();
  if(!sub) return {k:'nosub', t:'الإشعارات متوقفة', why:'الجهاز مش مسجل — اضغط تفعيل'};
  try{
    /* نفس مسارات التسجيل بالظبط: الوركر، وبعده بروكسي /push على دومين التطبيق.
       قبل كده كان بيسأل الوركر بس، فشبكة بتمنع workers.dev كانت بتخلي الحالة «متوقفة» غلط. */
    var j = await healthOf(sub);
    if(!j) return {k:'down', t:'الإشعارات متوقفة', why:'السيرفر مش راد دلوقتي — جرّب بعد شوية'};
    /* السيرفر عنده الاشتراك ده ميت (خدمة الإشعارات رفضته) → اشتراك جديد فورًا */
    if(j && j.ok===true && j.gone===true && sub && !tried){
      try{ await renew(sub); return await state(true); }
      catch(e){ return {k:'gone', t:'الإشعارات محتاجة تفعيل تاني', why:'اشتراك الجهاز القديم انتهى عند خدمة الإشعارات — اضغط تفعيل'} }
    }
    if(j && j.ok===true && j.known!==true && sub){
      /* الاشتراك موجود على الجهاز بس السيرفر مش عارفه (اشتراك اتجدد أو اتغيّر) — بنسجّله لوحدنا */
      try{
        var rr = await fetch(CFG.worker.replace(/\/$/,'')+'/subscribe',{signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined),method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON(), ua:navigator.userAgent, role:'coach'})});
        if(rr.ok){
          var r2h = await fetch(CFG.worker.replace(/\/$/,'')+'/health?k='+encodeURIComponent(sub.endpoint.slice(-24)),{cache:'no-store', signal:(typeof AbortSignal!=='undefined'&&AbortSignal.timeout)?AbortSignal.timeout(5000):undefined});
          var j2 = await r2h.json().catch(function(){return {}});
          if(j2 && j2.ok===true && j2.known===true){
            var seen2=Number(j2.seenAt||0), fresh2=seen2 && (Date.now()-seen2) < 604800000;
            if(fresh2) return {k:'ok', t:'الإشعارات شغالة ✓', why:'هيوصلك إشعار على الموبايل حتى لو التطبيق مقفول'};
            return {k:'unproven', t:'الإشعارات متصلة', why:'الجهاز اتسجل تاني عند السيرفر — ابعت تجربة عشان نتأكد إن الإشعار بيوصل'};
          }
        }
      }catch(e){}
    }
    if(!j || j.ok!==true || j.known!==true) return {k:'unknown', t:'الإشعارات متوقفة', why:'الجهاز مش معروف عند السيرفر — اضغط تفعيل تاني'};
    var seen=Number(j.seenAt||0), fresh=seen && (Date.now()-seen) < 604800000;
    if(!fresh) return {k:'unproven', t:'الإشعارات متصلة', why:'الجهاز مسجل عند السيرفر، بس لسه مفيش إشعار وصل عليه فعلًا — ابعت تجربة عشان نتأكد'};
    return {k:'ok', t:'الإشعارات شغالة ✓', why:'هيوصلك إشعار على الموبايل حتى لو التطبيق مقفول'};
  }catch(e){
    var sv=null; try{ sv=saved(); }catch(_){}
    if(sv && sv.pending) return {k:'pending', t:'الإشعارات محفوظة', why:'الإشعارات متسجلة على جهازك وهتشتغل أول ما النت يرجع — جرّب تاني بعد شوية'};
    return {k:'down', t:'الإشعارات متوقفة', why:'مش قادرين نوصلك الإشعارات دلوقتي — جرّب تاني'};
  }
}
/* محاولة تلقائية لرفع الاشتراك المعلّق */
async function retryPending(){
  try{
    var sv=saved(); if(!sv||!sv.pending) return;
    var sub=await currentSub(); if(!sub) return;
    var res=await postSub(sub);
    if(res&&res.ok){ save({at:Date.now(), ep:sub.endpoint.slice(-24)}); try{window.CSHNotifyCard&&window.CSHNotifyCard.paint()}catch(e){} }
  }catch(e){}
}
try{ addEventListener('online',function(){ setTimeout(retryPending,1500) }); setInterval(retryPending, 5*60*1000); }catch(e){}
/* إرسال الاشتراك للسيرفر: الوركر مباشرة، ولو الشبكة رفضته (بعض شبكات الموبايل بتمنع workers.dev)
   بنجرب نفس المسار من على دومين التطبيق (/push) اللي بيعدي على Cloudflare Pages Function. */
function bases(){
  var b=[];
  try{ if(CFG.store) b.push(String(CFG.store).replace(/\/+$/,'')); }catch(e){}
  try{ if(CFG.worker) b.push(String(CFG.worker).replace(/\/+$/,'')); }catch(e){}
  try{ b.push(location.origin+'/push'); }catch(e){}
  return b;
}
function netError(cause){ var e=new Error('push-unreachable'); e.code=(cause&&cause.busy)?'cshPushBusy':'cshPushNet'; e.cause=cause; return e; }
async function postSub(sub){
  var body=JSON.stringify({sub: sub.toJSON(), role: 'coach'}), list=bases(), last=null;
  for(var i=0;i<list.length;i++){
    for(var a=0;a<2;a++){
      try{
        var res=await fetch(list[i]+'/subscribe',{signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(12000):undefined),
          method:'POST', headers:{'content-type':'application/json'}, body:body});
        if(res.ok) return res;
        last=new Error('السيرفر رد '+res.status); last.status=res.status;
        /* 503 = السيرفر مزحوم مؤقتًا. بنوقف المحاولات فورًا ونسيب الاشتراك مستني. */
        if(res.status===503){ last.busy=true; break; }
        if(res.status<500) break;
      }catch(e){ last=e; await new Promise(function(r){setTimeout(r,700)}); }
    }
  }
  throw netError(last);
}
async function healthOf(sub){
  var list=bases(), last=null;
  for(var i=0;i<list.length;i++){
    try{
      var r=await fetch(list[i]+'/health?k='+encodeURIComponent(sub.endpoint.slice(-24)),{cache:'no-store', signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(6000):undefined)});
      if(r.ok) return await r.json().catch(function(){return null});
      last=new Error('health '+r.status);
    }catch(e){ last=e; }
  }
  throw netError(last);
}
async function enable(){
  if(!supported()) throw new Error('المتصفح ده مش بيدعم الإشعارات');
  if(!CFG.worker || !CFG.vapid) throw new Error('الإشعارات لسه مش متنفعة على السيرفر');
  var p = await Notification.requestPermission();
  if(p!=='granted') throw new Error('الإذن '+(p||'default')+' — المتصفح مردش السماح');
  await reg();
  var r = await readyReg();
  var sub = await r.pushManager.getSubscription();
  /* لو السيرفر شايف الاشتراك ده ميت، منسجّلوش تاني — بنعمل واحد جديد */
  if(sub){
    try{
      var j0 = await healthOf(sub);
      if(j0 && j0.ok===true && j0.gone===true){ try{ await sub.unsubscribe(); }catch(e){} sub = null; }
    }catch(e){}
  }
  if(sub && sub.options && sub.options.applicationServerKey){
    var cur = b64u(new Uint8Array(sub.options.applicationServerKey));
    if(cur !== CFG.vapid){ try{ await sub.unsubscribe(); }catch(e){} sub = null; }
  }
  if(!sub){
    var key = b64ToU8(CFG.vapid);
    try{
      sub = await r.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:key});
    }catch(e1){
      /* محاولة تانية بعد ما التسجيل يهدى — أول محاولة ساعات بتقع لو الوركر لسه بيتثبت */
      await new Promise(function(z){ setTimeout(z,1500); });
      var r2 = await readyReg();
      try{
        sub = await r2.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:key});
      }catch(e2){
        throw new Error('subscribe فشل — '+((e1&&e1.name)||'')+': '+((e1&&e1.message)||e1)+' | تاني — '+((e2&&e2.name)||'')+': '+((e2&&e2.message)||e2));
      }
    }
  }
  var res;
  try{ res = await postSub(sub); }
  catch(e){
    /* الاشتراك على الجهاز سليم — بنسيبه محفوظ كـ«مستني التسجيل عند السيرفر»
       ونعيد المحاولة لوحدنا لما النت يرجع، بدل ما نلغيه ونرجع من الأول. */
    save({at:Date.now(), ep: sub.endpoint.slice(-24), pending:true});
    throw e;
  }
  save({at:Date.now(), ep: sub.endpoint.slice(-24)});
  return await state();
}
async function disable(){
  var sub = await currentSub();
  if(sub){ try{ await sub.unsubscribe(); }catch(e){} }
  save(null);
  return await state();
}
function b64u(u8){ var s=''; for(var i=0;i<u8.length;i++) s+=String.fromCharCode(u8[i]); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
window.CSHNotify={state:state, enable:enable, disable:disable, isSupported:supported, currentSub:currentSub};
try{ if(supported() && Notification.permission==='granted'){ setTimeout(function(){
  state().then(function(st){
    if(!st) return;
    /* بنفعّل بس لو الجهاز فعلاً محتاج — مش كل فتح للتطبيق */
    if(st.k==='off' || st.k==='nosub' || st.k==='unknown' || st.k==='gone') return enable();
    if(st.k==='pending') return retryPending();
  }).catch(function(){});
},1500); } }catch(e){}
/* فحص ذاتي عند كل فتح: لو الاشتراك مات عند خدمة الإشعارات، state() بتعمل اشتراك جديد لوحدها */
try{ if(supported() && Notification.permission==='granted'){ setTimeout(function(){ state().catch(function(){}); },4000); } }catch(e){}
})();

/* تصحيح ذاتي عند التحميل: لو فيه تسجيل عالق من غير عامل نشط، امسحه وسجّل من جديد مرة واحدة.
   التسجيل اللي اتعمل النهارده (v285) بيقفل التثبيت في 15 ثانية كحد أقصى، فمحاولة واحدة كفاية. */
function healRegistration(){
  if(!('serviceWorker' in navigator))return;
  var started=Date.now(),ticks=0,stuckSince=0,stuckWorker=null;
  var timer=setInterval(async function(){
    ticks++;
    /* أوفلاين: مفيش تسجيل جديد ولا إصلاح ذاتي — بنستنى النت يرجع */
    if(!navigator.onLine) return;
    try{
      var r=await navigator.serviceWorker.getRegistration('./');
      if(r && r.active){ clearInterval(timer); return; }
      /* ميت فعلاً: مفيش active ولا installing ولا waiting */
      var dead = r && !r.active && !r.installing && !r.waiting;
      /* ولا عامل بيثبت/مستني بقاله أكتر من 25 ثانية — بنتابع نفس العامل مش مجرد «مفيش active» */
      var w = r && (r.installing || r.waiting);
      if(w && !stuckSince){ stuckSince = Date.now(); stuckWorker = w; }
      if(w && stuckWorker === w && (Date.now() - stuckSince) > 25000){ dead = true; }
      if(!w){ stuckSince = 0; stuckWorker = null; }
      if(dead){
        clearInterval(timer);
        /* ممنوع unregister: بيلغي اشتراك الإشعارات (410) وبيضيّع الأوفلاين.
           register() لوحده بيعيد تسجيل العامل الميت. */
        try{ await navigator.serviceWorker.register('./sw.js',{scope:'./'}); }catch(e){}
        return;
      }
      if(ticks > 14) clearInterval(timer);
    }catch(e){ clearInterval(timer); }
  }, 3000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){ setTimeout(healRegistration,1500) });
else setTimeout(healRegistration,1500);
