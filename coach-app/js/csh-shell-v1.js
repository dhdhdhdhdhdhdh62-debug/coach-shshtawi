/* قشرة التطبيق: خمس أبواب، وكل شاشة ليها باب */
(function(){
'use strict';
var DOORS=[
 {k:'home',t:'الرئيسية',screens:['home']},
 {k:'clients',t:'المتدربين',screens:['clients','client-profile','trprog','communication','weights']},
 {k:'programs',t:'البرامج',screens:['builder','saved','library','methods','intelligence','loadmgmt']},
 {k:'nutrition',t:'التغذية',screens:['nutrition']},
 {k:'more',t:'المزيد',screens:['schedule','membership','trials','followup','guide','trainee','client-portal']}
];
var ICO={home:'🏠',clients:'👥',programs:'📋',nutrition:'🍽',more:'☰'};
var TITLES={home:'الرئيسية',clients:'ملفات المتدربين','client-profile':'ملف المتدرب',progress:'تقدم المتدرب',trprog:'تطور المتدرب',weights:'الأوزان',loadmgmt:'إدارة الحمل',dashboard:'تقدم المتدرب — القياسات',communication:'التواصل',
 builder:'اعمل برنامج',saved:'برامجي',library:'مكتبة التمارين',methods:'طرق التدريب',intelligence:'تحليل البرنامج',
 nutrition:'التغذية',schedule:'الجدول الأسبوعي',membership:'الحضور والفلوس',trials:'التجريبيين واللينكات',followup:'مين غايب',guide:'دليل الاستخدام',trainee:'وضع المتدرب','client-portal':'مساحتي التدريبية'};
var KEY='cshDoorV1';
function doorOf(p){for(var i=0;i<DOORS.length;i++){if(DOORS[i].screens.indexOf(p)>=0)return DOORS[i]}return null}
function curPage(){
 var pages=document.querySelectorAll('[id^="page-"]');
 for(var i=0;i<pages.length;i++){var e=pages[i];if(!e.classList.contains('hidden')&&e.offsetParent!==null)return e.id.replace('page-','')}
 return null;
}
function style(){
 if(document.getElementById('cshShellCss'))return;
 var st=document.createElement('style');st.id='cshShellCss';
 st.textContent='nav.nav button.nav-primary:before{display:none!important}'
  +'nav.nav button.nav-primary .csh-dico{font-size:17px;line-height:1;display:block}'
  +'nav.nav button.nav-primary .csh-dlbl{display:block;font-size:10.5px;line-height:1.15}';
 document.head.appendChild(st);
}
function buildNav(){
 style();
 var nav=document.querySelector('nav.nav');if(!nav)return false;
 var p=curPage()||'home',d=doorOf(p)||DOORS[0];
 nav.innerHTML=DOORS.map(function(x){
  var act=x.k===d.k?' active':'';
  return '<button type="button" data-door="'+x.k+'" class="nav-primary'+act+'" onclick="CSH_SHELL.door(\''+x.k+'\')"><span class="csh-dico">'+(ICO[x.k]||'•')+'</span><span class="csh-dlbl">'+x.t+'</span></button>';
 }).join('');
 return true;
}
function strip(){
 var p=curPage();if(!p)return;var d=doorOf(p);if(!d)return;
 var host=document.getElementById('page-'+p);if(!host)return;
 var old=document.getElementById('cshDoorStrip');if(old)old.remove();
 if(d.screens.length<2)return;
 var bar=document.createElement('div');bar.id='cshDoorStrip';
 bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px;padding:8px;background:#00000008;border:1px solid #0001;border-radius:12px';
 bar.innerHTML=d.screens.map(function(s){
  var on=s===p;
  return '<button type="button" onclick="go(\''+s+'\')" style="flex:1 1 auto;min-width:96px;padding:8px 10px;border-radius:10px;border:1px solid '+(on?'transparent':'#0002')+';background:'+(on?'#e2b04e':'#fff')+';color:'+(on?'#1a1305':'#3b2108')+';font-weight:800;font-size:13px;cursor:pointer;white-space:nowrap">'+(TITLES[s]||s)+'</button>';
 }).join('');
 host.insertBefore(bar,host.firstChild);
}
var S=window.CSH_SHELL={};
S.door=function(k){
 var d=DOORS.filter(function(x){return x.k===k})[0];if(!d)return;
 try{localStorage.setItem(KEY,k)}catch(e){console.error("[csh]",e)}
 var p=curPage();
 if(!d.screens.some(function(s){return s===p})){try{go(d.screens[0])}catch(e){console.error("[csh]",e)}}
 buildNav();setTimeout(strip,60);
};
S.doorOf=doorOf;S.curPage=curPage;
function boot(){
 if(!buildNav()){setTimeout(boot,600);return}
 try{var saved=localStorage.getItem(KEY);if(saved&&curPage()==='home'){var d=DOORS.filter(function(x){return x.k===saved})[0];if(d&&d.k!=='home'){/* keep home on load */}}}catch(e){console.error("[csh]",e)}
 strip();
 var g=window.go;
 if(typeof g==='function'&&!g.__cshShell){
  var w=function(){var r=g.apply(this,arguments);setTimeout(function(){buildNav();strip()},50);return r};
  w.__cshShell=1;window.go=w;
 }
 setInterval(function(){var n=document.querySelector('nav.nav');if(n&&!n.querySelector('[data-door]'))buildNav();strip()},2500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

/* المرحلة 3: تحميل تابين صفحة المتدرب */
(function(){try{
  if(document.getElementById('cshClientTabsJs'))return;
  var cs=document.currentScript&&document.currentScript.src;
  var u=cs?cs.replace(/[^\/]*$/,'')+'csh-client-tabs-v1.js?v=1':'js/csh-client-tabs-v1.js?v=1';
  var s=document.createElement('script');s.id='cshClientTabsJs';s.src=u;document.head.appendChild(s);
}catch(e){console.error("[csh]",e)}})();
})();
