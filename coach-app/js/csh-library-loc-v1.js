/* csh-library-loc-v1 — فلتر مكان التمرين [الكل][جيم][بيت] في مكتبة التمارين وفي مصمم البرامج.
   التقسيم من بيانات المكتبة نفسها: كل تمرين فيه home في loc يقع في «بيت»، والباقي «جيم» —
   كل تمرين في جهة واحدة بس. الفلتر مستقل عن الموسوعة: بيشتغل حتى لو موديول الموسوعة
   ما اتحمّلش (أول فتحة على نت ضعيف)، وبيزامن نفس اختيار «مكان التدريب» في لوحة الموسوعة
   (#fLoc) لو موجودة عشان العدّاد والنتايج يفضلوا متطابقين. الاختيار بيتحفظ. */
(function(){
  'use strict';
  if(window.__cshLibLoc)return;
  window.__cshLibLoc=1;
  var KEY='cshLibLoc1';

  function get(){try{var v=localStorage.getItem(KEY);return v==='gym'||v==='home'?v:''}catch(e){return ''}}
  function set(v){try{localStorage.setItem(KEY,v||'')}catch(e){}}

  /* مكان التمرين: نفس دالة app-main عشان يبقى فيه مصدر واحد للتقسيم. */
  function placeOf(e){
    if(typeof window.cshExPlace==='function')return window.cshExPlace(e);
    var l=e&&e.loc;
    return (l&&l.indexOf&&l.indexOf('home')>=0)?'home':'gym';
  }
  window.CSH_PLACE_OF=placeOf;

  function all(){
    try{if(typeof EXERCISES!=='undefined'&&EXERCISES&&EXERCISES.length)return EXERCISES}catch(e){}
    return window.EXERCISES||[];
  }

  var DEF=[['','الكل'],['gym','جيم'],['home','بيت']];

  function css(){
    if(document.getElementById('cshLocCss'))return;
    var st=document.createElement('style');st.id='cshLocCss';
    st.textContent=
      '#cshLibLoc,#cshBPlace{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 2px;width:100%;grid-column:1/-1}'+
      '#cshLibLoc button,#cshBPlace button{border:1px solid rgb(216,188,152);background:rgba(255,252,244,.85);color:#7d4a12;border-radius:999px;padding:8px 14px;font:700 12.5px inherit;cursor:pointer;min-height:36px}'+
      '#cshLibLoc button[aria-pressed="true"],#cshBPlace button[aria-pressed="true"]{border-color:#d8a84e;background:#f7e3bb;color:#5c3208}'+
      '#cshLibLoc .lbl,#cshBPlace .lbl{font:600 11.5px inherit;color:#8a7a63;align-self:center;margin-inline-end:4px}'+
      '#cshLibLoc button b,#cshBPlace button b{font-weight:800;opacity:.75;margin-inline-start:4px}'+
      '#exerciseList .exc-tags .tg.tg-home{display:inline-block!important}'+
      '.tg.tg-home{background:#f7e3bb;border-color:#d8a84e;color:#5c3208;font-weight:700}'+
      'html:not([data-theme=light]) #cshLibLoc button,html:not([data-theme=light]) #cshBPlace button{background:#152030;border-color:#3a4a5e;color:#e2bd58}'+
      'html:not([data-theme=light]) #cshLibLoc button[aria-pressed="true"],html:not([data-theme=light]) #cshBPlace button[aria-pressed="true"]{background:#3a2c10;border-color:#d8a84e;color:#f7e3bb}'+
      'html:not([data-theme=light]) .tg.tg-home{background:#3a2c10;border-color:#d8a84e;color:#f7e3bb}';
    document.head.appendChild(st);
  }

  /* عدّ المكتبة كلها — مرجع ثابت للتقسيم. */
  function libCounts(){
    var a=all(),n={all:a.length,gym:0,home:0};
    for(var i=0;i<a.length;i++){n[placeOf(a[i])]++}
    return n;
  }
  /* عدّ الاختيارات في مصمم البرامج: بنفس العضلات والبحث المختارين دلوقتي، من غير المكان. */
  function builderCounts(){
    /* الأرقام الدقيقة بتيجي من مصمم البرامج نفسه (coach-tweaks) لأن عنده فلتر
       المستوى الفرعي كمان — بنستخدمها لو موجودة. */
    var pub=window.CSH_B_PLACE_COUNTS;
    if(pub&&typeof pub.all==='number')return pub;
    var secs=[].slice.call(document.querySelectorAll('#muscleChoices input:checked')).map(function(i){return i.value});
    var box=document.getElementById('builderSearch'),q=box?box.value:'';
    var fit=window.CSH_FIT,isFit=window.CSH_isFit,match=window.cshExMatch;
    var a=all(),n={all:0,gym:0,home:0};
    for(var i=0;i<a.length;i++){
      var e=a[i];
      if(fit&&typeof isFit==='function'&&!isFit(e))continue;
      if(secs.length&&secs.indexOf(e.section)<0)continue;
      if(typeof match==='function'&&!match(e,q))continue;
      n.all++;n[placeOf(e)]++;
    }
    return n;
  }

  function makeBox(id,label){
    var box=document.createElement('div');
    box.id=id;box.setAttribute('role','group');box.setAttribute('aria-label',label);
    var lbl=document.createElement('span');lbl.className='lbl';lbl.textContent=label+':';
    box.appendChild(lbl);
    DEF.forEach(function(p){
      var b=document.createElement('button');b.type='button';b.setAttribute('data-v',p[0]);
      var s=document.createElement('span');s.textContent=p[1];
      var c=document.createElement('b');c.textContent='0';
      b.appendChild(s);b.appendChild(c);
      b.addEventListener('click',function(){pick(p[0])});
      box.appendChild(b);
    });
    return box;
  }

  function paint(box,n){
    if(!box)return;
    var cur=get();
    [].slice.call(box.querySelectorAll('button')).forEach(function(b){
      var v=b.getAttribute('data-v')||'';
      b.setAttribute('aria-pressed',v===cur?'true':'false');
      var c=b.querySelector('b');
      if(c){var val=String(n[v===''?'all':v]||0);if(c.textContent!==val)c.textContent=val}
    });
  }

  function sync(){
    var lc=document.getElementById('cshLibLoc'),bc=document.getElementById('cshBPlace');
    if(lc)paint(lc,libCounts());
    if(bc)paint(bc,builderCounts());
  }

  function apply(alsoLibrary){
    var v=get();
    window.CSH_PLACE=v;
    var sel=document.getElementById('fLoc'),handled=false;
    if(sel&&sel.value!==v){sel.value=v;try{sel.dispatchEvent(new Event('change',{bubbles:true}));handled=true}catch(e){}}
    var lib=document.getElementById('page-library');
    if(alsoLibrary&&!handled&&lib&&!lib.classList.contains('hidden')){
      try{if(typeof renderExercises==='function')renderExercises()}catch(e){}
    }
    var b=document.getElementById('page-builder');
    if(b&&!b.classList.contains('hidden')){
      try{if(typeof renderBuilderChoices==='function')renderBuilderChoices()}catch(e){}
    }
    sync();
  }

  function pick(v){
    set(v);
    window.CSH_PLACE=get();
    apply(true);
  }

  function build(){
    css();
    /* المكتبة: فوق شرايط المجموعات لو موجودة، وإلا فوق قائمة التمارين. */
    if(!document.getElementById('cshLibLoc')){
      var anchor=document.getElementById('cshLibGroups')||document.getElementById('cshLibHint')||document.getElementById('exerciseList');
      if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(makeBox('cshLibLoc','المكان'),anchor);
    }
    /* مصمم البرامج: فوق قائمة اختيار التمارين. */
    if(!document.getElementById('cshBPlace')){
      var bc=document.getElementById('builderChoices');
      if(bc&&bc.parentNode)bc.parentNode.insertBefore(makeBox('cshBPlace','المكان'),bc);
    }
    /* لو المستخدم غيّر «مكان التدريب» من لوحة الموسوعة، الشرايط تتزامن معاه. */
    var sel=document.getElementById('fLoc');
    if(sel&&!sel.dataset.cshLocWired){
      sel.dataset.cshLocWired='1';
      sel.addEventListener('change',function(){set(sel.value);window.CSH_PLACE=get();sync()});
    }
    sync();
  }

  /* الشرايط مكانها فوق شرايط مجموعات المكتبة؛ لو المجموعات اتحمّلت بعدنا بننقلها فوقها. */
  function place(){
    try{
      var box=document.getElementById('cshLibLoc'),groups=document.getElementById('cshLibGroups');
      if(box&&groups&&groups.parentNode&&box.parentNode===groups.parentNode&&box.nextElementSibling!==groups){
        groups.parentNode.insertBefore(box,groups);
      }
    }catch(e){}
  }

  function boot(){
    window.CSH_PLACE=get();
    build();
    /* الاختيار المحفوظ بيتطبّق على القايمة نفسها، مش على الشرايط بس. */
    if(get())apply(true);
    /* الصفحات بتتبني بعدين (مصمم البرامج بيتحمّل بكسل) — بنعيد المحاولة بهدوء،
       وبنحدّث الأرقام بس من غير ما نعيد رسم القايمة. */
    setInterval(function(){
      if(!document.getElementById('cshLibLoc')||!document.getElementById('cshBPlace'))build();
      else{place();sync()}
    },1500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
