/* csh-keep-state-v1 — التطبيق يفضل زي ما هو لو الموبايل رجّعه من الخلفية، أو أعاد تحميل الصفحة،
   أو المستخدم قفل التطبيق وفتحه تاني.
   بيحفظ: الصفحة/التاب المفتوح، ومسودة مصمم البرامج (الاسم/الهدف/المستوى/الملاحظات/المتدرب/التمارين).
   بيسترجعها أول ما الصفحة تفتح تاني. مفيش أي كتابة سحابية هنا — كله محلي.

   ملاحظة مهمة (تعديل يناير 2027): قبل كده الملف ده كان بيحفظ الصفحة ومش بيرجّعها أبدًا،
   وأول ما التطبيق يفتح من جديد كان بيحفظ «home» فوق آخر تاب، فيرجع المستخدم للرئيسية
   كل مرة. دلوقتي: الاسترجاع بيحصل قبل أي حفظ، والملف بيستنى لحد ما go() تبقى جاهزة. */
(function(){
'use strict';
var PKEY='csh_ui_page_v1', PAT='csh_ui_page_at_v1', BKEY='csh_builder_draft_v1';
var MAX_AGE=7*24*60*60*1000;
var lastPage=null, ready=false, restored=false, touched=false;
/* لو الرابط نفسه بيقول يفتح صفحة معيّنة (index.html?go=clients) — الرابط يكسب */
var HAD_GO=/[?&]go=/.test(location.search)||/^#?go=/.test(String(location.hash||'').replace(/^#/,''));
/* الرابط طالب صفحة معيّنة: نبلّغ أي كود بيسترجع التاب إنه مايتغلّبش عليه */
if(HAD_GO){try{window.__cshDeepLink=1}catch(e){}}
/* صفحات بتعتمد على اختيار متدرب أو سياق معيّن — بنرجّع التاب الأب بتاعها بدل ما نفتحها فاضية */
var PARENT={saved:'builder','client-profile':'clients',dashboard:'progress',intelligence:'progress',
  followup:'home','client-portal':'clients','trainee':'clients','archive':'home'};
function $(id){return document.getElementById(id)}
function exists(p){try{return !!(p&&document.getElementById('page-'+p))}catch(e){return false}}
function markTouched(){touched=true}
function curPage(){
  try{
    var b=document.querySelector('nav.nav button.active[data-page]');
    if(b&&b.dataset&&exists(b.dataset.page))return b.dataset.page;
    if(window.__cshPage&&exists(window.__cshPage))return window.__cshPage;
    var el=document.querySelector('main > section:not(.hidden)');
    if(el&&el.id&&el.id.indexOf('page-')===0)return el.id.slice(5);
  }catch(e){}
  return null;
}
function snapPage(){
  if(!restored)return; /* مفيش كتابة فوق آخر تاب قبل ما نحاول نرجّعه */
  try{
    var p=curPage();
    if(!p||p===lastPage)return;
    lastPage=p;
    localStorage.setItem(PKEY,p);
    localStorage.setItem(PAT,String(Date.now()));
    syncSessionPage(p);
  }catch(e){}
}
function savedPage(){
  var p=null,at=0;
  try{p=localStorage.getItem(PKEY);at=Number(localStorage.getItem(PAT)||0)}catch(e){return null}
  if(!p)return null;
  if(at&&Date.now()-at>MAX_AGE)return null;
  if(PARENT[p])p=PARENT[p];
  return exists(p)?p:null;
}
/* بنزامن نسخة الجلسة (csh_state_coach) مع الصفحة اللي رجّعناها، عشان أي كود تاني
   بيسترجع من الجلسة مايرجّعش صفحة قديمة ويقلب الصفحة علينا. */
function syncSessionPage(p){
  try{
    var k='csh_state_coach';
    if(location.pathname.indexOf('/coach-app/')<0)return;
    var o={};try{o=JSON.parse(sessionStorage.getItem(k)||'{}')||{}}catch(e){o={}}
    o.page=p;o.at=Date.now();
    sessionStorage.setItem(k,JSON.stringify(o));
  }catch(e){}
}
function restorePage(){
  if(HAD_GO){window.__cshPageRestored=1;return true}
  var p=savedPage();
  if(!p||p==='home'){window.__cshPageRestored=1;return true} /* الرئيسية هي الافتراضي أصلًا */
  /* الصفحة بقت مسؤوليتنا من أول لحظة — عشان مسترجع تاني مايفتحش تاب قديم في نفس الوقت */
  window.__cshPageRestored=1;
  if(typeof window.go!=='function')return false;
  try{
    window.go(p);
    var sec=$('page-'+p);
    if(sec&&sec.classList.contains('hidden'))window.go(p);
    if(sec&&sec.classList.contains('hidden'))return false;
    lastPage=p;
    window.__cshPageRestored=1;
    syncSessionPage(p);
    return true;
  }catch(e){return false}
}
function tryRestore(tries){
  if(touched)return;
  if(restorePage()){restored=true;snapPage();return}
  if(tries>0)setTimeout(function(){tryRestore(tries-1)},150);
}
function snapBuilder(){
  try{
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
function start(){
  if(ready)return; ready=true;
  restoreBuilder();
  ['pointerdown','keydown','wheel','touchstart'].forEach(function(t){
    document.addEventListener(t,markTouched,{capture:true,passive:true,once:true});
  });
  /* الاسترجاع الأول: أول ما go() تبقى موجودة */
  tryRestore(20);
  /* في موديولات تانية بتنادي go() وقت الفتح (سكرول، شيت، إلخ) وممكن تقلب الصفحة بعدنا.
     بنأكّد التاب المطلوب كام مرة في أول ثانيتين — بس لو المستخدم ما لمسش حاجة بنفسه. */
  var guardEnd=Date.now()+4500;
  var guard=setInterval(function(){
    if(touched||Date.now()>guardEnd){clearInterval(guard);return}
    if(!restored){tryRestore(6);return}
    var want=savedPage();
    if(!want||want==='home')return;
    if(curPage()!==want){try{window.go(want)}catch(e){}}
  },250);
  /* لو go() ما جاتش خالص (نسخة قديمة/خطأ)، بنفكّ القفل عشان الحفظ يشتغل عادي */
  setTimeout(function(){if(!restored){restored=true;window.__cshPageRestored=1;snapPage()}},5000);
  setInterval(snapPage,600);
  setInterval(snapBuilder,1500);
  document.addEventListener('input',function(e){ if(e.target&&e.target.closest&&e.target.closest('#page-builder')) snapBuilder(); },true);
  document.addEventListener('change',function(e){ if(e.target&&e.target.closest&&e.target.closest('#page-builder')) snapBuilder(); },true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(start,120)});else setTimeout(start,120);
addEventListener('pagehide',function(){snapPage();snapBuilder()});
/* رجوع من الكاش الخلفي للمتصفح (bfcache): الصفحة بترجع زي ما كانت سايبها،
   فلو المستخدم طلب تاب تاني من صفحة زي «طلبات» بنطبّقه هنا. */
addEventListener('pageshow',function(e){
  if(!e||!e.persisted)return;
  try{
    restored=false;touched=false;
    var want=savedPage();
    if(want&&want!=='home'&&curPage()!==want){window.go(want);lastPage=want;restored=true;snapPage();return}
    restored=true;
  }catch(err){restored=true}
});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){snapPage();snapBuilder()}else if(!restored){tryRestore(4)}});
window.CSHKeepState={save:function(){snapPage();snapBuilder()},restore:function(){restored=false;touched=false;tryRestore(20)},clearBuilder:function(){try{localStorage.removeItem(BKEY)}catch(e){}}};
})();
