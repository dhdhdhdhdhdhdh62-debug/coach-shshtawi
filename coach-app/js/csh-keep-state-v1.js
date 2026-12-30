/* csh-keep-state-v1 — التطبيق يفضل زي ما هو لو الموبايل رجّعه من الخلفية أو أعاد تحميل الصفحة.
   بيحفظ: الصفحة المفتوحة، ومسودة مصمم البرامج (الاسم/الهدف/المستوى/الملاحظات/المتدرب/التمارين).
   بيسترجعها أول ما الصفحة تفتح تاني. مفيش أي كتابة سحابية هنا — كله محلي. */
(function(){
'use strict';
var PKEY='csh_ui_page_v1', BKEY='csh_builder_draft_v1', lastPage=null, ready=false;
function $(id){return document.getElementById(id)}
function curPage(){
  try{
    var el=document.querySelector('main > section:not(.hidden)');
    if(!el||!el.id) return null;
    return el.id.indexOf('page-')===0?el.id.slice(5):el.id;
  }catch(e){return null}
}
function snapPage(){
  try{
    var p=curPage();
    if(!p||p===lastPage)return;
    lastPage=p;
    localStorage.setItem(PKEY,p);
  }catch(e){}
}
function snapBuilder(){
  try{
    var page=$('page-builder');
    if(!page||page.classList.contains('hidden'))return;
    var d={
      n:($('programName')||{}).value||'',
      g:($('programGoal')||{}).value||'',
      l:($('programLevel')||{}).value||'',
      t:($('programNotes')||{}).value||'',
      c:($('builderClient')||{}).value||'',
      e:(typeof editingProgramId!=='undefined'?editingProgramId:null),
      m:(typeof chosenMuscles!=='undefined'?Array.from(chosenMuscles):[]),
      i:(typeof currentItems!=='undefined'?currentItems:[]),
      at:Date.now()
    };
    if(!d.n&&!d.i.length&&!d.t&&!d.m.length){localStorage.removeItem(BKEY);return}
    localStorage.setItem(BKEY,JSON.stringify(d));
  }catch(e){}
}
function restoreBuilder(){
  var b=null;
  try{b=JSON.parse(localStorage.getItem(BKEY)||'null')}catch(e){b=null}
  if(!b)return;
  try{
    if(typeof currentItems!=='undefined'&&Array.isArray(b.i)){currentItems.length=0;b.i.forEach(function(x){currentItems.push(x)})}
    if(typeof chosenMuscles!=='undefined'&&Array.isArray(b.m)){chosenMuscles.clear();b.m.forEach(function(x){chosenMuscles.add(x)})}
    if(typeof editingProgramId!=='undefined')editingProgramId=b.e||null;
    var f=function(id,v){var e=$(id);if(e&&v!=null)e.value=v};
    f('programName',b.n);f('programGoal',b.g);f('programLevel',b.l);f('programNotes',b.t);
    var sel=$('builderClient');
    if(sel&&b.c){
      if(!Array.prototype.some.call(sel.options,function(o){return o.value===b.c})){
        try{sel.insertAdjacentHTML('beforeend','<option value="'+String(b.c).replace(/[<>&"]/g,'')+'">متدرب محفوظ</option>')}catch(e){}
      }
      sel.value=b.c;
    }
  }catch(e){}
}
function restorePage(){
  var p=null;
  try{p=localStorage.getItem(PKEY)}catch(e){}
  if(!p||p==='home')return;
  if(!$('page-'+p))return;
  try{go(p)}catch(e){}
}
function start(){
  if(ready)return; ready=true;
  restoreBuilder();
  restorePage();
  snapPage();
  setInterval(snapPage,600);
  setInterval(snapBuilder,1500);
  document.addEventListener('input',function(e){ if(e.target&&e.target.closest&&e.target.closest('#page-builder')) snapBuilder(); },true);
  document.addEventListener('change',function(e){ if(e.target&&e.target.closest&&e.target.closest('#page-builder')) snapBuilder(); },true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,700)});else setTimeout(start,700);
addEventListener('pagehide',function(){snapPage();snapBuilder()});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){snapPage();snapBuilder()}});
window.CSHKeepState={save:function(){snapPage();snapBuilder()},clearBuilder:function(){try{localStorage.removeItem(BKEY)}catch(e){}}};
})();
