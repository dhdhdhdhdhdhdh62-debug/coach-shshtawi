/* csh-library-loc-v1 — فلتر مكان التدريب [الكل][جيم][بيت] فوق شرايط مجموعات المكتبة،
   وعلامة «بيت» على كارت التمرين. الفلتر بيحرّك نفس اختيار «مكان التدريب» في لوحة
   فلاتر الموسوعة (#fLoc) عشان العدّاد والنتايج يفضلوا متطابقين، والاختيار بيتحفظ. */
(function(){
  'use strict';
  var KEY='cshLibLoc1';
  function get(){try{var v=localStorage.getItem(KEY);return v==='gym'||v==='home'?v:''}catch(e){return ''}}
  function set(v){try{localStorage.setItem(KEY,v||'')}catch(e){}}

  function css(){
    if(document.getElementById('cshLocCss'))return;
    var st=document.createElement('style');st.id='cshLocCss';
    st.textContent=
      '#cshLibLoc{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 2px;width:100%;grid-column:1/-1}'+
      '#cshLibLoc button{border:1px solid rgb(216,188,152);background:rgba(255,252,244,.85);color:#7d4a12;border-radius:999px;padding:8px 14px;font:700 12.5px inherit;cursor:pointer;min-height:36px}'+
      '#cshLibLoc button[aria-pressed="true"]{border-color:#d8a84e;background:#f7e3bb;color:#5c3208}'+
      '#cshLibLoc .lbl{font:600 11.5px inherit;color:#8a7a63;align-self:center;margin-inline-end:4px}'+
      '#exerciseList .exc-tags .tg.tg-home{display:inline-block!important}'+
      '.tg.tg-home{background:#f7e3bb;border-color:#d8a84e;color:#5c3208;font-weight:700}'+
      'html:not([data-theme=light]) #cshLibLoc button{background:#152030;border-color:#3a4a5e;color:#e2bd58}'+
      'html:not([data-theme=light]) #cshLibLoc button[aria-pressed="true"]{background:#3a2c10;border-color:#d8a84e;color:#f7e3bb}'+
      'html:not([data-theme=light]) .tg.tg-home{background:#3a2c10;border-color:#d8a84e;color:#f7e3bb}';
    document.head.appendChild(st);
  }

  function locSel(){return document.getElementById('fLoc')}
  function sync(){
    var box=document.getElementById('cshLibLoc');if(!box)return;
    var cur=get();
    [].slice.call(box.querySelectorAll('button')).forEach(function(b){
      b.setAttribute('aria-pressed',(b.getAttribute('data-v')||'')===cur?'true':'false');
    });
  }
  function push(v){
    set(v);
    var sel=locSel();
    if(sel){sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}))}
    sync();
  }
  function build(){
    if(document.getElementById('cshLibLoc'))return;
    var lib=document.getElementById('page-library');if(!lib)return;
    var groups=document.getElementById('cshLibGroups');
    var anchor=groups||document.getElementById('cshLibHint')||document.getElementById('exerciseList');
    if(!anchor)return;
    var box=document.createElement('div');
    box.id='cshLibLoc';box.setAttribute('role','group');box.setAttribute('aria-label','مكان التدريب');
    var lbl=document.createElement('span');lbl.className='lbl';lbl.textContent='المكان:';box.appendChild(lbl);
    [['','الكل'],['gym','جيم'],['home','بيت']].forEach(function(p){
      var b=document.createElement('button');b.type='button';b.textContent=p[1];b.setAttribute('data-v',p[0]);
      b.addEventListener('click',function(){push(p[0])});
      box.appendChild(b);
    });
    anchor.parentElement.insertBefore(box,anchor);
    var sel=locSel();
    if(sel&&get()){sel.value=get()}
    sync();
  }
  function boot(){
    css();build();
    var sel=locSel();
    if(sel)sel.addEventListener('change',function(){set(sel.value);sync()});
    setInterval(function(){
      if(!document.getElementById('cshLibLoc'))build();
      else{
        var s=locSel();
        if(s&&s.value!==get()){set(s.value)}
        sync();
      }
    },2000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
