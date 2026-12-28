/* عدّاد «المتدربين» الكلي: بيزيد مع كل متدرب جديد، ومابيقلش لما يتحذف متدرب.
   متخزن لوحده في csh_clients_total_v1 (نفس تخزين التطبيق: localStorage)، وبيبدأ أول مرة من عدد المتدربين الحاليين. */
(function(){
  'use strict';
  var KEY='csh_clients_total_v1', CLIENTS='csh_clients_v1';
  function num(v){var n=Number(v);return isFinite(n)&&n>=0?Math.floor(n):null}
  function count(){
    try{var a=JSON.parse(localStorage.getItem(CLIENTS)||'[]');return Array.isArray(a)?a.length:0}catch(e){return 0}
  }
  function stored(){return num(localStorage.getItem(KEY))}
  function write(n){try{localStorage.setItem(KEY,String(n))}catch(e){}}
  /* القاعدة: الكلي = الأكبر بين المخزّن وعدد الموجودين. يزيد مع الجديد، ومابيقلش مع الحذف. */
  function total(){
    var s=stored(), c=count();
    if(s===null){write(c);return c}
    if(c>s){write(c);return c}
    return s;
  }
  function paint(){
    var el=document.getElementById('chK_clients');
    if(!el)return;
    var t=String(total());
    if(el.textContent!==t)el.textContent=t;
  }
  function boot(){
    total();paint();
    try{
      var k=document.getElementById('chKpis');
      if(k&&window.MutationObserver)new MutationObserver(paint).observe(k,{childList:true,subtree:true,characterData:true});
      var h=document.getElementById('page-home');
      if(h&&window.MutationObserver)new MutationObserver(paint).observe(h,{childList:true});
    }catch(e){}
    document.addEventListener('click',function(){setTimeout(paint,120);setTimeout(paint,600)},true);
    window.addEventListener('storage',function(e){if(e.key===KEY||e.key===CLIENTS)paint()});
    setInterval(paint,1500);
  }
  window.cshClientsTotal=total;
  window.cshClientsTotalRepaint=paint;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
