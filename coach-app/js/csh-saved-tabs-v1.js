/* «برامجي» تابين: صفحة العرض / برامج المتدربين
   مش بيمسح ولا بيغيّر أي برنامج — بس بيقسّم القايمة اللي بترسمها renderSaved.
   برنامج ليه متدرب → تاب المتدربين. برنامج منشور أو فاضي → تاب صفحة العرض. */
(function(){
'use strict';
var TABKEY='csh_saved_tab_v1';
function $(id){return document.getElementById(id)}
function programs(){try{return JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]')}catch(e){return []}}
function published(){
  var s=new Set();
  try{
    var S=window.CSH_SHOW;
    if(S&&S.base)S.base().forEach(function(p){if(p&&p.id!=null)s.add(String(p.id))});
  }catch(e){}
  return s;
}
function idOf(el){
  var m=/loadProgram\(['\"]?([^'\")]+)['\"]?\)/.exec(el.innerHTML||'');
  return m?m[1]:null;
}
function style(){
  if($('cshSavedTabsCss'))return;
  var st=document.createElement('style');st.id='cshSavedTabsCss';
  st.textContent='#cshSavedTabs{display:flex;gap:8px;margin:10px 0 12px}'
   +'#cshSavedTabs button{flex:1;border:1.5px solid #d4b48a;background:#fff;color:#3b2108;border-radius:12px;padding:10px 8px;font:800 13.5px Changa,sans-serif;cursor:pointer}'
   +'#cshSavedTabs button.on{background:#7d420e;color:#f7e7d0;border-color:#7d420e}'
   +'#cshSavedTabs small{display:block;font:600 11px Cairo,sans-serif;opacity:.8;margin-top:2px}'
   +'#cshSavedShow,#cshSavedTrainee{display:flex;flex-direction:column;gap:10px}'
   +'#cshSavedEmpty{color:#5f4226;font-size:13px;padding:10px 2px}';
  document.head.appendChild(st);
}
function paint(){
  var page=$('page-saved'),list=$('savedPrograms');
  if(!page||!list)return;
  style();
  var items=[].slice.call(list.querySelectorAll('.saveditem'));
  if(!items.length){ if($('cshSavedTabs')){$('cshSavedTabs').style.display='none'} return }
  var pub=published(),all=programs(),byId={};
  all.forEach(function(p){byId[String(p.id)]=p});

  var bar=$('cshSavedTabs');
  if(!bar){
    bar=document.createElement('div');bar.id='cshSavedTabs';
    var showBox=document.createElement('div');showBox.id='cshSavedShow';
    var trBox=document.createElement('div');trBox.id='cshSavedTrainee';
    list.parentNode.insertBefore(bar,list);
    list.parentNode.insertBefore(showBox,list);
    list.parentNode.insertBefore(trBox,list);
    list.style.display='none';
    bar.addEventListener('click',function(e){
      var b=e.target.closest('button[data-tab]');if(!b)return;
      try{localStorage.setItem(TABKEY,b.getAttribute('data-tab'))}catch(_){}
      apply();
    });
  }
  var showBox=$('cshSavedShow'),trBox=$('cshSavedTrainee');

  /* توزيع العناصر */
  items.forEach(function(it){
    var id=idOf(it),p=id?byId[id]:null;
    var target=showBox;
    if(p&&p.clientId&&!pub.has(String(p.id)))target=trBox;
    else if(p&&pub.has(String(p.id)))target=showBox;
    else if(p&&p.clientId)target=trBox;
    if(it.parentNode!==target)target.appendChild(it);
  });

  /* لوحة النشر تروح تاب صفحة العرض */
  var pubPanel=$('cshPublished');
  if(pubPanel&&pubPanel.parentNode!==showBox){showBox.insertBefore(pubPanel,showBox.firstChild)}

  [showBox,trBox].forEach(function(box){
    var e=box.querySelector('.cshSavedEmptyBox');if(e)e.remove();
    if(!box.querySelector('.saveditem')){
      var d=document.createElement('div');d.className='cshSavedEmptyBox';d.id='cshSavedEmpty';
      d.textContent=box===showBox?'مفيش برامج في صفحة العرض لسه — أي برنامج تعمله يظهر هنا، ولو نشرته بيظهر للزوار.':'مفيش برامج لمتدربين لسه — أي برنامج تربطه بمتدرب يظهر هنا.';
      box.appendChild(d);
    }
  });

  var nShow=showBox.querySelectorAll('.saveditem').length,nTr=trBox.querySelectorAll('.saveditem').length;
  bar.innerHTML='<button type="button" data-tab="show">صفحة العرض<small>'+nShow+'</small></button>'
               +'<button type="button" data-tab="trainee">برامج المتدربين<small>'+nTr+'</small></button>';
  apply();
}
function apply(){
  var tab='show';
  try{tab=localStorage.getItem(TABKEY)||'show'}catch(e){}
  var show=$('cshSavedShow'),tr=$('cshSavedTrainee'),bar=$('cshSavedTabs');
  if(!show||!tr||!bar)return;
  show.style.display=tab==='trainee'?'none':'';
  tr.style.display=tab==='trainee'?'':'none';
  [].forEach.call(bar.querySelectorAll('button[data-tab]'),function(b){
    b.classList.toggle('on',b.getAttribute('data-tab')===tab);
  });
}
function boot(){
  var page=$('page-saved');
  if(!page){setTimeout(boot,800);return}
  /* بعد ما renderSaved ترسم */
  var list=$('savedPrograms');
  if(list){
    var mo=new MutationObserver(function(){paint()});
    mo.observe(list,{childList:true});
  }
  var orig=window.renderSaved;
  if(typeof orig==='function'&&!orig.__cshTabs){
    var w=function(){var r=orig.apply(this,arguments);setTimeout(paint,30);return r};
    w.__cshTabs=1;window.renderSaved=w;
  }
  setInterval(paint,2000);
  paint();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,1200)});else setTimeout(boot,1200);
})();
