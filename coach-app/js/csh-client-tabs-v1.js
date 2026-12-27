/* المرحلة 3: صفحة المتدرب بقت واحدة — تابين: ملف المتدرب / تقدم المتدرب
   شاشتي «سجل الأداء» و«القياسات» اتنقلوا جوه تاب التقدم (نفس العناصر بنفس الـids، فكل الكود القديم شغال).
   مفيش أي حاجة اتشالت — اتنقلت بس، وgo('progress') وgo('dashboard') بقوا يفتحوا الملف على تاب التقدم. */
(function(){
'use strict';
var TABKEY='csh_client_tab_v1';
function $(id){return document.getElementById(id)}
function style(){
  if($('cshClientTabsCss'))return;
  var st=document.createElement('style');st.id='cshClientTabsCss';
  st.textContent='#cshClientTabs{display:flex;gap:8px;margin:0 0 12px}'
   +'#cshClientTabs button{flex:1;border:1.5px solid #d4b48a;background:#fff;color:#3b2108;border-radius:12px;padding:10px 8px;font:800 13.5px Changa,sans-serif;cursor:pointer}'
   +'#cshClientTabs button.on{background:#7d420e;color:#f7e7d0;border-color:#7d420e}'
   +'#cshClientTabProfile,#cshClientTabProgress{display:block}'
   +'#cshClientTabProgress .sectionhead{margin-top:6px}'
   +'#cshClientTabProgress>section{margin-top:14px;border-top:1px solid #d4b48a55;padding-top:10px}';
  document.head.appendChild(st);
}
function build(){
  var prof=$('page-client-profile');if(!prof)return false;
  if($('cshClientTabs'))return true;
  style();
  var bar=document.createElement('div');bar.id='cshClientTabs';
  bar.innerHTML='<button type="button" data-t="profile">ملف المتدرب</button><button type="button" data-t="progress">تقدم المتدرب</button>';
  var p1=document.createElement('div');p1.id='cshClientTabProfile';
  var p2=document.createElement('div');p2.id='cshClientTabProgress';
  prof.insertBefore(bar,prof.firstChild);
  prof.insertBefore(p1,bar.nextSibling);
  prof.insertBefore(p2,p1.nextSibling);
  /* ننقل محتوى الملف القديم (ما عدا الشريط والتابات) لتاب الملف */
  [].slice.call(prof.children).forEach(function(el){
    if(el===bar||el===p1||el===p2)return;
    p1.appendChild(el);
  });
  /* ننقل شاشتي التقدم جوه تاب التقدم */
  ['page-progress','page-dashboard'].forEach(function(id){
    var sec=$(id);
    if(sec&&sec.parentNode!==p2){sec.classList.remove('hidden');p2.appendChild(sec)}
  });
  bar.addEventListener('click',function(e){
    var b=e.target.closest('button[data-t]');if(!b)return;
    try{localStorage.setItem(TABKEY,b.getAttribute('data-t'))}catch(_){}
    apply();
  });
  apply();
  return true;
}
function apply(){
  var tab='profile';try{tab=localStorage.getItem(TABKEY)||'profile'}catch(e){}
  var p1=$('cshClientTabProfile'),p2=$('cshClientTabProgress'),bar=$('cshClientTabs');
  if(!p1||!p2||!bar)return;
  p1.style.display=tab==='progress'?'none':'';
  p2.style.display=tab==='progress'?'':'none';
  [].forEach.call(bar.querySelectorAll('button[data-t]'),function(b){b.classList.toggle('on',b.getAttribute('data-t')===tab)});
}
function openTab(t){
  try{localStorage.setItem(TABKEY,t)}catch(e){}
  var cur=null;
  try{cur=window.CSH_SHELL&&window.CSH_SHELL.curPage&&window.CSH_SHELL.curPage()}catch(e){}
  if(cur!=='client-profile'){try{go('client-profile')}catch(e){}}
  setTimeout(function(){build();apply()},80);
}
function boot(){
  if(!build()){setTimeout(boot,900);return}
  var g=window.go;
  if(typeof g==='function'&&!g.__cshClient){
    var w=function(p){
      if(p==='progress'||p==='dashboard'){openTab('progress');return}
      var r=g.apply(this,arguments);
      setTimeout(function(){build();apply()},60);
      return r;
    };
    w.__cshClient=1;window.go=w;
  }
  setInterval(function(){build();apply()},2500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,1500)});else setTimeout(boot,1500);
})();
