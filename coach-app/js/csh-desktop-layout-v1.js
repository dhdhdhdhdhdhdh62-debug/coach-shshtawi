/* لاب توب: الصفحات الطويلة تبقى عمود بعرض معقول، وكروت البرامج تاخد عرض الشاشة في شبكة.
   الفون زي ما هو — كله جوه @media(min-width:1000px). */
(function(){
  'use strict';
  if(document.getElementById('cshDesktopCss'))return;
  var s=document.createElement('style');s.id='cshDesktopCss';
  s.textContent=
    '@media(max-width:999px){'+
      '#cshSavedGroups .saveditem .actions{display:flex!important;flex-wrap:nowrap!important;gap:6px!important;align-items:center}'+
      '#cshSavedGroups .saveditem .actions .btn{flex:1 1 0!important;min-width:0!important;padding:8px 2px!important;font-size:12px!important;white-space:nowrap}'+
      '#cshSavedGroups .saveditem{display:flex!important;flex-direction:column;gap:8px}'+
    '}'+
    '@media(min-width:1000px){'+
      '#page-saved,#page-builder{max-width:1120px;margin-inline:auto;padding-inline:10px}'+
      '#page-builder .builder{display:block}'+
      '#cshSavedGroups .cshGrpBody{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px;align-items:start}'+
      '#cshSavedGroups .cshGrpBody[hidden]{display:none!important}'+
      '#cshSavedGroups .cshGrpBody .saveditem{margin-bottom:0;height:100%;display:flex;flex-direction:column;justify-content:space-between;gap:10px}'+
      '#cshSavedGroups .saveditem .actions{display:flex;gap:6px;flex-wrap:wrap}'+
      '#cshSavedGroups .saveditem .actions .btn{flex:1 1 auto;min-width:74px}'+
      '#cshSavedGroups .cshGrpEmpty{grid-column:1/-1}'+
      '#page-builder details.csh-acc{max-width:none}'+
      '#cshSaveBar{inset-inline-start:auto!important;inset-inline-end:24px!important;bottom:24px!important;top:auto!important;width:auto!important}'+
      '#cshSaveBar button{flex:0 0 auto!important;padding:9px 14px!important}'+
    '}';
  document.head.appendChild(s);
})();
