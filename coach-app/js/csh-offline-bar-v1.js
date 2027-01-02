/* شريط الأوفلاين في تطبيق الكابتن: بيقول إنك أوفلاين، وبيعرض عدد العمليات اللي لسه متزامنتش */
(function(){
'use strict';
var bar=null;
function pending(){
  var n=0,sd=false;
  try{
    var d=JSON.parse(localStorage.getItem('csh_clients_dirty_v1')||'[]');
    n=Array.isArray(d)?d.length:Object.keys(d||{}).length;
  }catch(e){n=0}
  var err='';
  try{var s=window.CSH_SYNC&&window.CSH_SYNC.status&&window.CSH_SYNC.status();if(s&&s.pending)sd=true;if(s&&s.lastErr)err=String(s.lastErr)}catch(e){}
  return {n:n,sd:sd,err:err};
}
/* الشريط بيظهر بس لو الحاجة المستنية عدّى عليها وقت فعلاً (20 ثانية).
   الرفع بياخد ثواني بعد كل كتابة، فقبل كده الشريط كان بيلمع مع كل حفظ
   حتى وهو بيرفع عادي. */
var pendSince=0;
/* navigator.onLine لوحده مش دليل: الموبايل ساعات بيقول أوفلاين والنت شغال.
   عشان كده بنسأل ملف صغير قبل ما نعلن الأوفلاين، والشريط ما يطلعش غير لما الطلب نفسه يفشل. */
var offOk=0,offBusy=false,offConfirmed=false;
function confirmOff(){
  if(offBusy||Date.now()-offOk<8000)return;
  offBusy=true;offOk=Date.now();
  var ctrl=typeof AbortController!=='undefined'?new AbortController():null;
  var t=setTimeout(function(){if(ctrl)try{ctrl.abort()}catch(e){}offBusy=false;offConfirmed=false;paint()},9000);
  try{
    fetch('version.json?cb='+Date.now(),{method:'GET',cache:'no-store',credentials:'same-origin',signal:ctrl?ctrl.signal:undefined})
      .then(function(r){clearTimeout(t);offBusy=false;offConfirmed=!(r&&r.ok);paint()})
      .catch(function(){clearTimeout(t);offBusy=false;offConfirmed=true;paint()});
  }catch(e){clearTimeout(t);offBusy=false;offConfirmed=false}
}
function paint(){
  var rawOff=(navigator.onLine===false);
  if(!rawOff)offConfirmed=false;
  var off=rawOff&&offConfirmed,p=pending(),busy=(p.n>0||p.sd);
  if(rawOff&&!offConfirmed)confirmOff();
  if(busy&&!pendSince)pendSince=Date.now();
  if(!busy)pendSince=0;
  if(!off&&busy&&(Date.now()-pendSince)<20000&&p.err!=='signed-out'){bar&&(bar.style.display='none');return}
  if(!bar){
    bar=document.createElement('div');bar.id='cshOffBar';bar.setAttribute('role','status');
    bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:9998;border-radius:999px;padding:6px 12px;font:800 12px/1.7 Cairo,system-ui,sans-serif;text-align:center;background:#7a4a00;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.25);pointer-events:none;display:none';
    bar.onclick=function(){try{if(window.cshErrOpen)window.cshErrOpen()}catch(e){}};
    document.body.appendChild(bar);
  }
  if(off){bar.textContent='🔌 أوفلاين — كل حاجة بتتحفظ على جهازك وهتترفع لوحدها لما النت يرجع'+(p.n?' · '+p.n+' عملية معلّقة':'');bar.style.display='block';return}
  if(busy){
    if(p.err==='signed-out'){
      bar.textContent='🔑 مش مسجّل دخول — التغييرات محفوظة على جهازك بس ومش بتترفع. اضغط للتفاصيل';
    } else {
      bar.textContent='⏳ فيه تغييرات لسه ما اترفعت — بتترفع لوحدها'+(p.n?' · '+p.n+' عملية':'')+(p.err?' · اضغط تشوف السبب':'')+' — متقفلش التطبيق';
    }
    bar.style.pointerEvents=p.err?'auto':'none';
    bar.style.cursor=p.err?'pointer':'default';
    bar.style.display='block';
    return;
  }
  bar.style.display='none';
}
addEventListener('offline',paint);
addEventListener('csh:sync-state',paint);
addEventListener('online',function(){paint();setTimeout(paint,3000);setTimeout(paint,8000)});
setInterval(paint,4000);
setTimeout(paint,1200);
window.__cshCoachOffline=paint;
})();
