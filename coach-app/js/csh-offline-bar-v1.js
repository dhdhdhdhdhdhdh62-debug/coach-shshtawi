/* شريط الأوفلاين في تطبيق الكابتن: بيقول إنك أوفلاين، وبيعرض عدد العمليات اللي لسه متزامنتش */
(function(){
'use strict';
var bar=null;
function pending(){
  try{
    var d=JSON.parse(localStorage.getItem('csh_clients_dirty_v1')||'[]');
    if(Array.isArray(d))return d.length;
    return Object.keys(d||{}).length;
  }catch(e){return 0}
}
function paint(){
  var off=(navigator.onLine===false),k=pending();
  if(!bar){
    bar=document.createElement('div');bar.id='cshOffBar';bar.setAttribute('role','status');
    bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:9998;border-radius:999px;padding:6px 12px;font:800 12px/1.7 Cairo,system-ui,sans-serif;text-align:center;background:#7a4a00;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.25);pointer-events:none;display:none';
    document.body.appendChild(bar);
  }
  if(off){bar.textContent='🔌 أوفلاين — هيتزامن لما النت يرجع'+(k?' · '+k+' عملية معلّقة':'');bar.style.display='block';return}
  if(k>0){bar.textContent='⏳ '+k+' عملية لسه متزامنتش — هتترفع لوحدها';bar.style.display='block';return}
  bar.style.display='none';
}
addEventListener('offline',paint);
addEventListener('online',function(){paint();setTimeout(paint,3000);setTimeout(paint,8000)});
setInterval(paint,4000);
setTimeout(paint,1200);
window.__cshCoachOffline=paint;
})();
