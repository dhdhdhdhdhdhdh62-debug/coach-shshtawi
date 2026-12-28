/* يرفع شرح التمرين في تطبيق المتدرب للنص الكامل من CSH_EXPLAIN
   (exercise-explain.js) بدل السطر المختصر اللي جاي من CSH_EX. */
(function(){
  'use strict';
  function X(){ return window.CSH_EXPLAIN||null }
  function exOf(node){
    var n=node.nextElementSibling, i=0;
    while(n && i<6){
      if(n.matches && n.matches('[data-ex]')) return String(n.getAttribute('data-ex'));
      n=n.nextElementSibling; i++;
    }
    var p=node.previousElementSibling;
    if(p&&p.matches&&p.matches('[data-ex]')) return String(p.getAttribute('data-ex'));
    return '';
  }
  function upgrade(d){
    if(!d||d.dataset.full==='1') return false;
    var table=X(); if(!table) return false;
    var id=exOf(d); if(!id) return false;
    var x=table[id]; if(!x) return false;
    var setup=(x.setup||'').trim();
    var steps=(x.steps&&x.steps.length)?x.steps.join(' '):'';
    if(!setup&&!steps) return false;
    var ps=[].slice.call(d.querySelectorAll('p'));
    var map={'وضع البداية':setup,'الأداء':steps,'أخطاء شائعة':(x.mistakes||'').trim(),'الأمان':(x.safety||'').trim()};
    ps.forEach(function(p){
      var b=p.querySelector('b'); if(!b) return;
      var k=(b.textContent||'').replace(/:\s*$/,'').trim();
      var v=map[k];
      if(!v) return;
      while(b.nextSibling) p.removeChild(b.nextSibling);
      p.appendChild(document.createTextNode(v));
    });
    d.dataset.full='1';
    return true;
  }
  function fixSecondary(d){
    if(d.dataset.secfix==='1') return;
    var ps=[].slice.call(d.querySelectorAll('p'));
    for(var i=0;i<ps.length;i++){
      var b=ps[i].querySelector('b'); if(!b) continue;
      var k=(b.textContent||'').replace(/:\s*$/,'').trim();
      if(k!=='المساعدة') continue;
      var rest=(ps[i].textContent||'').replace(b.textContent,'').trim();
      if(!rest){
        ps[i].appendChild(document.createTextNode('مفيش عضلة مساعدة أساسية'));
      }
      d.dataset.secfix='1';
      return;
    }
  }
  function sweep(){
    var n=0;
    [].slice.call(document.querySelectorAll('.csh-how')).forEach(function(d){ fixSecondary(d); if(upgrade(d)) n++ });
    return n;
  }
  var tries=0;
  function loop(){
    var n=sweep();
    tries++;
    if(tries<25 && (n>0 || !X())) setTimeout(loop, 700);
  }
  function boot(){
    try{ new MutationObserver(function(){ sweep() }).observe(document.body,{childList:true,subtree:true}) }catch(e){}
    loop();
    document.addEventListener('click',function(){ setTimeout(sweep,300); setTimeout(sweep,1200) },true);
  }
  window.CSHHowFull={sweep:sweep};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
