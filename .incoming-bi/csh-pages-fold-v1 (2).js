/* صفحات المدرب الطويلة: كل بلوك .panel ليه عنوان بيتقفل ويتفتح زي صفحة تصميم البرامج.
   أول بلوك بيفضل مفتوح، والباقي مقفول، والحالة بتتفتكر لكل صفحة. */
(function(){
  'use strict';
  var PAGES=['clients','nutrition','progress','trprog','trials','methods','membership'];
  var KEY='cshPagesFold1';
  function state(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
  function remember(p,i,v){try{var s=state();s[p+':'+i]=v;localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function known(p,i){var s=state();return s[p+':'+i]}
  function css(){
    if(document.getElementById('cshFoldCss'))return;
    var st=document.createElement('style');st.id='cshFoldCss';
    st.textContent=
      'html body details.csh-fold{background:rgba(255,252,244,.72)!important;border:1px solid rgb(216,188,152)!important;border-radius:16px!important;margin:10px 0;padding:0!important;overflow:hidden}'+
      'html body details.csh-fold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:14px;min-height:48px;font-weight:800;font-size:15px;line-height:1.3;color:#8a4a12}'+
      'details.csh-fold>summary::-webkit-details-marker{display:none}'+
      'details.csh-fold>summary .csh-fold-i{margin-inline-start:auto;font-style:normal;opacity:.7;transition:transform .18s}'+
      'details.csh-fold[open]>summary .csh-fold-i{transform:rotate(180deg)}'+
      'details.csh-fold[open]{border-color:#d8a84e!important;border-inline-start:3px solid #d8a84e!important;background:rgba(255,252,244,.95)!important}'+
      'details.csh-fold[open]>summary{border-bottom:1px solid rgb(216,188,152)}'+
      'details.csh-fold>.panel{border:0!important;margin:0!important;box-shadow:none!important;background:transparent!important}'+
      'details.csh-fold>.panel>h3{display:none!important}'+
      'html:not([data-theme=light]) details.csh-fold{background:#0f1720!important;border-color:#26313f!important}'+
      'html:not([data-theme=light]) details.csh-fold>summary{color:#e2bd58}'+
      'html:not([data-theme=light]) details.csh-fold[open]{background:#121c27!important;border-color:#3a4a5e!important}';
    document.head.appendChild(st);
  }
  function fold(page){
    var sec=document.getElementById('page-'+page);
    if(!sec||sec.dataset.folded==='1')return;
    var panels=[].slice.call(sec.querySelectorAll('.panel')).filter(function(p){
      if(!p.firstElementChild||!/^H3$/i.test(p.firstElementChild.tagName))return false;
      var par=p.parentElement;
      return !(par&&par.classList&&par.classList.contains('panel'));
    });
    if(!panels.length)return;
    panels.forEach(function(p,idx){
      if(p.closest('details.csh-fold'))return;
      var label=String(p.firstElementChild.textContent||'').replace(/\s+/g,' ').trim();
      var d=document.createElement('details');
      d.className='csh-fold';
      var st=known(page,idx);
      var open=st!==undefined?!!st:idx===0;
      if(open)d.open=true;
      var s=document.createElement('summary');
      s.innerHTML='<span class="csh-fold-t"></span><i class="csh-fold-i" aria-hidden="true">⌄</i>';
      s.querySelector('.csh-fold-t').textContent=label;
      d.appendChild(s);
      p.parentNode.insertBefore(d,p);
      d.appendChild(p);
      d.addEventListener('toggle',function(){remember(page,idx,d.open)});
    });
    sec.dataset.folded='1';
  }
  function run(){
    css();
    PAGES.forEach(fold);
  }
  function boot(){
    run();
    document.addEventListener('click',function(){setTimeout(run,400);setTimeout(run,1200)},true);
    setInterval(run,2000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
