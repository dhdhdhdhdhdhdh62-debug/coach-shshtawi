/* Coach Shshtawy — تسجيل الإشعارات على الجهاز + حالة صادقة دايمًا.
   مفيش «تم التفعيل» من غير اشتراك حقيقي، ومفيش نجاح كاذب لو السيرفر مش راد. */
(function(){
'use strict';
var CFG = window.CSH_PUSH_CFG || {worker:'', vapid:''};   /* تتحدد بعد اختيار الاستضافة */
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
    if(dead){ try{ await existing.unregister(); }catch(e){} }
    else{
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
  if(!res.ok){ try{ await sub.unsubscribe(); }catch(e){} throw new Error('السيرفر رد '+res.status); }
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
    var r = await fetch(CFG.worker.replace(/\/$/,'')+'/health?k='+encodeURIComponent(sub.endpoint.slice(-24)), {cache:'no-store', signal: (typeof AbortSignal!=='undefined'&&AbortSignal.timeout)?AbortSignal.timeout(5000):undefined});
    if(!r.ok) return {k:'down', t:'الإشعارات متوقفة', why:'السيرفر مش راد دلوقتي — جرّب بعد شوية'};
    var j = await r.json();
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
    return {k:'down', t:'الإشعارات متوقفة', why:'مش قادر أوصل للسيرفر — اتأكد من النت'};
  }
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
      var h0 = await fetch(CFG.worker.replace(/\/$/,'')+'/health?k='+encodeURIComponent(sub.endpoint.slice(-24)), {cache:'no-store', signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(5000):undefined)});
      var j0 = h0.ok ? await h0.json() : null;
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
  var res = await fetch(CFG.worker.replace(/\/$/,'')+'/subscribe', {signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined),
    method:'POST', headers:{'content-type':'application/json'},
    body: JSON.stringify({sub: sub.toJSON(), role: 'coach'})
  });
  if(!res.ok){ try{ await sub.unsubscribe(); }catch(e){} throw new Error('السيرفر رد '+res.status+' — جرّب تاني'); }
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
try{ if(supported() && Notification.permission==='granted'){ setTimeout(function(){ enable().catch(function(){}); },1200); } }catch(e){}
/* فحص ذاتي عند كل فتح: لو الاشتراك مات عند خدمة الإشعارات، state() بتعمل اشتراك جديد لوحدها */
try{ if(supported() && Notification.permission==='granted'){ setTimeout(function(){ state().catch(function(){}); },4000); } }catch(e){}
})();

/* تصحيح ذاتي عند التحميل: لو فيه تسجيل عالق من غير عامل نشط، امسحه وسجّل من جديد مرة واحدة.
   التسجيل اللي اتعمل النهارده (v285) بيقفل التثبيت في ١٥ ثانية كحد أقصى، فمحاولة واحدة كفاية. */
function healRegistration(){
  if(!('serviceWorker' in navigator))return;
  var started=Date.now(),ticks=0,stuckSince=0,stuckWorker=null;
  var timer=setInterval(async function(){
    ticks++;
    try{
      var r=await navigator.serviceWorker.getRegistration('./');
      if(r && r.active){ clearInterval(timer); return; }
      /* ميت فعلاً: مفيش active ولا installing ولا waiting */
      var dead = r && !r.active && !r.installing && !r.waiting;
      /* ولا عامل بيثبت/مستني بقاله أكتر من ٢٥ ثانية — بنتابع نفس العامل مش مجرد «مفيش active» */
      var w = r && (r.installing || r.waiting);
      if(w && !stuckSince){ stuckSince = Date.now(); stuckWorker = w; }
      if(w && stuckWorker === w && (Date.now() - stuckSince) > 25000){ dead = true; }
      if(!w){ stuckSince = 0; stuckWorker = null; }
      if(dead){
        clearInterval(timer);
        try{ await r.unregister(); }catch(e){}
        try{ await navigator.serviceWorker.register('./sw.js',{scope:'./'}); }catch(e){}
        return;
      }
      if(ticks > 14) clearInterval(timer);
    }catch(e){ clearInterval(timer); }
  }, 3000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){ setTimeout(healRegistration,1500) });
else setTimeout(healRegistration,1500);
