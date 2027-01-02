/* إشعارات الكابتن الفورية — طلب تسجيل جديد أو جهاز جديد بيطلب فتح رابط.
   - لحظي: Firestore onSnapshot بدل الفحص كل دقيقة.
   - صوت + اهتزاز + شريط جوه التطبيق + إشعار نظام (لو الإذن متفعّل).
   - بيطلب إذن الإشعارات من زر واضح في الرئيسية، لأن المتصفح ما بيديش إذن من غير ضغطة.
   - كل حاجة اختيارية: لو الإذن مرفوض، الصوت والشريط لسه شغالين والتطبيق مش بيتأثر. */
(function(){
'use strict';
var SEEN_KEY='csh_alerts_seen_v2', SNOOZE_KEY='csh_notify_snooze_v1', ASK_ID='cshAlertAsk';
var seen={};
try{seen=JSON.parse(localStorage.getItem(SEEN_KEY)||'{}')||{}}catch(e){seen={}}
function seenSave(){
  try{
    var ks=Object.keys(seen);
    if(ks.length>240){
      ks.sort(function(a,b){return (seen[a]||0)-(seen[b]||0)});
      ks.slice(0,ks.length-160).forEach(function(k){delete seen[k]});
    }
    localStorage.setItem(SEEN_KEY,JSON.stringify(seen));
  }catch(e){}
}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function S(){return window.__cshS||null}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){}}

/* ===== الصوت ===== */
var actx=null;
function audio(){
  try{
    var A=window.AudioContext||window.webkitAudioContext; if(!A)return null;
    if(!actx)actx=new A();
    if(actx.state==='suspended'){try{actx.resume()}catch(e){}}
    return actx;
  }catch(e){return null}
}
try{
  ['pointerdown','touchstart','keydown'].forEach(function(ev){
    window.addEventListener(ev,function(){audio()},{once:true,capture:true});
  });
}catch(e){}
function ping(){
  try{if(window.cshPing)return window.cshPing()}catch(e){}
  var c=audio(); if(!c||c.state!=='running')return;
  try{
    var t=c.currentTime+0.02;
    [[880,0,.22],[1318,0.16,.3]].forEach(function(p){
      var o=c.createOscillator(),g=c.createGain();
      o.type='sine';o.frequency.setValueAtTime(p[0],t+p[1]);
      g.gain.setValueAtTime(.0001,t+p[1]);
      g.gain.exponentialRampToValueAtTime(.22,t+p[1]+.02);
      g.gain.exponentialRampToValueAtTime(.0001,t+p[1]+p[2]);
      o.connect(g);g.connect(c.destination);o.start(t+p[1]);o.stop(t+p[1]+p[2]+.05);
    });
  }catch(e){}
  try{if(navigator.vibrate)navigator.vibrate([70,50,70])}catch(e){}
}

/* ===== إشعار النظام ===== */
function sysNotify(title,body,tag,url){
  try{
    if(!('Notification' in window))return false;
    if(Notification.permission!=='granted')return false;
    var n=new Notification(title,{body:body,tag:tag,icon:'icon-192.png',badge:'icon-192.png',lang:'ar',dir:'rtl'});
    n.onclick=function(){try{window.focus();n.close();if(url)location.href=url}catch(e){}};
    return true;
  }catch(e){return false}
}

/* ===== شريط التنبيه جوه التطبيق ===== */
var bar=null,barTimer=0;
function isLight(){try{return document.documentElement.getAttribute('data-theme')==='light'}catch(e){return false}}
function barStyle(){
  var base='position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:100002;'
    +'display:flex;align-items:center;gap:10px;padding:11px 13px;border-radius:16px;'
    +'font:700 13px/1.6 Cairo,system-ui,Tahoma,sans-serif;cursor:pointer;';
  /* الوضع الفاتح فاتح بالكامل — مفيش أي عنصر غامق فيه */
  return base+(isLight()
    ? 'border:1px solid #c9a878;background:#f7ead2;color:#3b2108;box-shadow:0 12px 30px #5c3a1826;'
    : 'border:1px solid #d7ad62;background:#2a1f0e;color:#f7e3b5;box-shadow:0 12px 30px #0007;');
}
function barShow(title,sub,url,count){
  if(!bar){
    bar=document.createElement('div');
    bar.id='cshAlertBar';
    bar.setAttribute('role','alert');
    document.body.appendChild(bar);
  }
  bar.style.cssText=barStyle();
  var light=isLight();
  bar.innerHTML='<span style="flex:0 0 auto;display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:'+(light?'#d7ad6229':'#d7ad6226')+';color:'+(light?'#8a5a12':'#f0cc87')+'">'
    +'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>'
    +'</span><span style="flex:1 1 auto;min-width:0"><b style="display:block">'+esc(title)+'</b>'
    +'<small style="display:block;font-weight:600;color:'+(light?'#6b4a27':'#e6cf9f')+'">'+esc(sub)+'</small></span>'
    +(count>1?'<span style="flex:0 0 auto;background:#d7ad62;color:#241a06;border-radius:99px;padding:1px 9px;font-weight:900">'+count+'</span>':'');
  bar.onclick=function(){try{if(url)location.href=url}catch(e){}};
  clearTimeout(barTimer);
  barTimer=setTimeout(function(){try{bar.style.display='none'}catch(e){}},12000);
}

/* ===== طلب إذن الإشعارات ===== */
function snoozed(){
  try{return Date.now()-Number(localStorage.getItem(SNOOZE_KEY)||0)<12*3600*1000}catch(e){return false}
}
function askHide(){
  var e=document.getElementById(ASK_ID);if(e)e.remove();
  /* كارت الإشعارات القديم بيرجع لحالته العادية */
  var oc=document.getElementById('cshNotifyCard');if(oc)oc.style.display='';
}
/* مفيش سبب يبقى فيه تنبيهين لنفس الحاجة: الشريط الجديد بياخد مكان الكارت القديم */
function hideOldCard(){
  var oc=document.getElementById('cshNotifyCard');
  if(oc&&oc.style.display!=='none')oc.style.display='none';
}
var BELL='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
function askRender(){
  if(!('Notification' in window)||!window.CSHNotify||!window.CSHNotify.isSupported||!window.CSHNotify.isSupported()){askHide();return}
  if(Notification.permission==='granted'){askHide();return}
  if(snoozed()){askHide();return}
  var home=document.getElementById('page-home');if(!home){setTimeout(askRender,1500);return}
  hideOldCard();
  if(document.getElementById(ASK_ID))return;
  var host=document.getElementById('chHome')||home;
  var box=document.createElement('div');box.id=ASK_ID;
  /* ألوان الشريط من متغيرات التطبيق نفسها: فاتح في الفاتح وغامق في الغامق */
  box.style.cssText='display:flex;align-items:center;gap:10px;margin:10px 0 12px;padding:10px 12px;border-radius:14px;'
    +'border:1px solid var(--line,#d4b48a);background:var(--panel2,#f7ead2);color:var(--txt,#3b2108);'
    +'font:600 12.5px/1.55 Cairo,system-ui,Tahoma,sans-serif';
  var denied=Notification.permission==='denied';
  box.innerHTML='<span style="flex:0 0 auto;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#d7ad6229;color:var(--gold2,#8a5a12)">'+BELL+'</span>'
    +'<span style="flex:1 1 auto;min-width:0"><b style="display:block;font:800 13px Cairo,system-ui">إشعار الطلبات</b>'
    +'<small style="display:block;color:var(--muted,#6b4a27);font-weight:600">'+(denied
        ? 'الإشعارات مرفوضة من المتصفح — من إعدادات الموقع اختار «الإشعارات» ثم «سماح».'
        : 'فعّلها عشان يوصلك صوت وإشعار أول ما طلب جديد يوصل، حتى والتطبيق مقفول.')+'</small></span>'
    +(denied
      ? '<button type="button" id="cshAlertAskClose" style="flex:0 0 auto;border:1px solid var(--line,#b99a66);background:transparent;color:var(--txt,#5b3518);border-radius:10px;padding:7px 10px;font:800 12px Cairo,system-ui;cursor:pointer">تمام</button>'
      : '<button type="button" id="cshAlertAskGo" style="flex:0 0 auto;border:0;background:linear-gradient(135deg,var(--gold2,#f0cc87),var(--gold,#d7ad62));color:#211600;border-radius:10px;padding:8px 12px;font:800 12.5px Cairo,system-ui;cursor:pointer;white-space:nowrap">تفعيل</button>');
  host.insertBefore(box,host.firstChild);
  var go=document.getElementById('cshAlertAskGo');
  if(go)go.onclick=async function(){
    go.disabled=true;go.textContent='بنجهّز…';
    try{
      await window.CSHNotify.enable();
      askHide();
      say('الإشعارات اتفعّلت ✓');
      try{sysNotify('الإشعارات شغالة ✓','هيوصلك إشعار أول ما طلب جديد يوصل.','csh-alerts-on','requests.html')}catch(e){}
    }catch(e){
      go.disabled=false;go.textContent='حاول تاني';
      var why='';
      try{why=String((e&&e.message)||'')}catch(_){}
      if(/denied|مرفوض/i.test(why)){go.textContent='مرفوض من المتصفح'}
    }
  };
  var close=document.getElementById('cshAlertAskClose');
  if(close)close.onclick=function(){try{localStorage.setItem(SNOOZE_KEY,String(Date.now()))}catch(e){}askHide()};
}
/* لو الجهاز لسه مفيهوش اشتراك والإذن متفعّل، بنكمّل التسجيل بهدوء */
function ensureSub(){
  try{
    if(!('Notification' in window)||Notification.permission!=='granted')return;
    if(!window.CSHNotify)return;
    window.CSHNotify.state().then(function(st){
      if(!st)return;
      if(st.k==='nosub'||st.k==='unknown'||st.k==='gone'||st.k==='off')window.CSHNotify.enable().catch(function(){});
    }).catch(function(){});
  }catch(e){}
}

/* ===== قراءة الطلبات لحظيًا ===== */
function planText(r){
  try{
    if(r.pkg)return 'باقة '+r.pkg+(r.pkgLen?' — '+r.pkgLen:'');
    if(r.split)return 'نظام تمرين — '+r.split;
    var n=String(r.notes||''),p=n.match(/الباقة:\s*([^\n]+)/);
    if(p){var a=p[1].split('—').map(function(x){return x.trim()});return 'باقة '+a[0]+(a[1]?' — '+a[1]:'')}
    var s=n.match(/البرنامج:\s*([^\n]+)/);
    if(s)return 'نظام تمرين — '+s[1].trim();
    return r.plan||'طلب تسجيل';
  }catch(e){return 'طلب تسجيل'}
}
function amountOf(r){
  try{
    var v=Number(r.pkgPrice);if(v>0)return v;
    var m=String(r.notes||'').match(/([\d٠-٩]{2,6})\s*جنيه/);
    if(!m)return 0;
    var d=String(m[1]).replace(/[٠-٩]/g,function(c){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))});
    return Number(d)||0;
  }catch(e){return 0}
}
function devShort(ua){
  var s=String(ua||'').replace(/^جهاز\s*\|\s*/,''),os='',br='';
  if(/iPhone/i.test(s))os='آيفون';else if(/iPad/i.test(s))os='آيباد';else if(/Android/i.test(s))os='أندرويد';
  else if(/Windows/i.test(s))os='ويندوز';else if(/Macintosh|Mac OS/i.test(s))os='ماك';else if(/Linux/i.test(s))os='لينكس';
  if(/Edg\//i.test(s))br='Edge';else if(/Chrome\//i.test(s))br='كروم';else if(/Firefox\//i.test(s))br='فايرفوكس';else if(/Safari\//i.test(s))br='سفاري';
  return [os,br].filter(Boolean).join(' • ')||'جهاز جديد';
}

var fired={};   /* منع تكرار نفس الطلب في نفس الجلسة */
function alertJoin(r){
  var name=String(r.name||'متدرب');
  var sub=planText(r)+(amountOf(r)?' • '+amountOf(r)+' جنيه':'');
  ping();
  barShow('طلب تسجيل جديد — '+name,sub,'requests.html');
  sysNotify('طلب تسجيل جديد — '+name,sub,'csh-join-'+(r.id||name),'requests.html');
}
function alertDevice(r){
  var p=devShort(r.platform);
  ping();
  barShow('جهاز جديد بيطلب فتح رابط','متدرب بيطلب يفتح رابطه على '+p,'index.html?go=clients');
  sysNotify('جهاز جديد بيطلب فتح رابط','متدرب بيطلب يفتح رابطه على '+p,'csh-dev-'+(r.id||p),'index.html?go=clients');
}

function scan(kind,snap,first){
  var now=Date.now(),fresh=[];
  var docs=[];
  try{
    snap.forEach(function(d){docs.push({id:d.id,data:(d.data()||{})})});
  }catch(e){return}
  docs.forEach(function(it){
    var id=kind+':'+it.id;
    if(seen[id])return;
    var at=Number(it.data.createdAt||it.data.requestedAt||0);
    var isNew=at?((now-at)<15*60*1000):false;
    seen[id]=now;
    if(first&&!isNew)return;          /* أول قراءة: بنعلّم القديم من غير ما نزعّج */
    if(fired[id])return;
    fired[id]=1;
    fresh.push(it);
  });
  seenSave();
  if(!fresh.length)return;
  /* الأحدث الأول */
  fresh.sort(function(a,b){
    return Number(b.data.createdAt||b.data.requestedAt||0)-Number(a.data.createdAt||a.data.requestedAt||0);
  });
  if(kind==='join')alertJoin(fresh[0].data);
  else alertDevice(fresh[0].data);
}

var started=false;
function start(){
  if(started)return;
  var s=S();
  if(!s||!s.user||!s.api||!s.db){setTimeout(start,1200);return}
  started=true;
  var A=s.api,db=s.db;
  try{
    var firstJoin=true,firstDev=true;
    A.onSnapshot(A.query(A.collection(db,'joinRequests'),A.orderBy('createdAt','desc'),A.limit(25)),
      function(snap){var f=firstJoin;firstJoin=false;scan('join',snap,f)},
      function(e){console.warn('alerts joinRequests',e&&e.code)});
    A.onSnapshot(A.collection(db,'accessRequests'),
      function(snap){var f=firstDev;firstDev=false;scan('dev',snap,f)},
      function(e){console.warn('alerts accessRequests',e&&e.code)});
  }catch(e){
    started=false;setTimeout(start,3000);
  }
}

function boot(){
  askRender();
  ensureSub();
  start();
  /* لو رجع للتطبيق بعد شوية، نتأكد إن الشريط لسه صح */
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible'){askRender();start()}
  });
  setInterval(function(){try{askRender()}catch(e){}},20000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

window.CSHAlerts={
  refresh:function(){try{askRender()}catch(e){}},
  test:function(){ping();barShow('تجربة إشعار','كده هيظهرلك أول ما طلب جديد يوصل.','requests.html');sysNotify('تجربة إشعار','كده هيظهرلك أول ما طلب جديد يوصل.','csh-alerts-test','requests.html')}
};
})();
