/* قفل الثيم الفاتح: مفيش أي لون غامق في التطبيق خلاص.
   - بيثبت data-theme="light" على <html> قبل أي رسم.
   - بيشيل أي زرار تبديل ثيم.
   - وبعد كده بيلف على الشاشة ويحوّل أي خلفية غامقة (لون أو تدرّج) لسطح فاتح،
     ولو النص كان فاتح على الخلفية دي بيغمّقه عشان يفضل مقروء.
   بيتشغّل على كل تغيير في الصفحة (MutationObserver) بس بحد أقصى كل 400ms. */
(function(){
'use strict';
var INK='#3b2108', SURFACE='#fffaf2', LINE='#e8d8c2';
function setLight(){
  try{document.documentElement.setAttribute('data-theme','light');document.documentElement.style.colorScheme='light';}catch(e){}
}
setLight();
try{new MutationObserver(setLight).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});}catch(e){}
function lumOf(r,g,b){return (r*299+g*587+b*114)/1000}
function parse(v){
  var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(v||'');
  if(!m)return null;
  return {r:+m[1],g:+m[2],b:+m[3],a:m[4]===undefined?1:parseFloat(m[4])};
}
function fixOne(el){
  if(!el||el.nodeType!==1)return;
  var tag=el.tagName;
  if(tag==='IMG'||tag==='VIDEO'||tag==='CANVAS'||tag==='svg'||tag==='SVG'||tag==='PATH')return;
  var s=getComputedStyle(el);
  var bg=parse(s.backgroundColor);
  var img=s.backgroundImage||'';
  var grad=/gradient/i.test(img)&&!/url\(/i.test(img);
  var darkBg=false;
  if(bg&&bg.a>=0.35&&lumOf(bg.r,bg.g,bg.b)<95)darkBg=true;
  if(!darkBg&&grad)darkBg=true;
  if(!darkBg)return;
  try{
    el.style.setProperty('background',SURFACE,'important');
    el.style.setProperty('background-image','none','important');
    var c=parse(s.color);
    if(!c||lumOf(c.r,c.g,c.b)>150){el.style.setProperty('color',INK,'important');}
    if(s.borderTopColor&&/rgba?\(0, 0, 0/.test(s.borderTopColor))el.style.setProperty('border-color',LINE,'important');
  }catch(e){}
}
function sweep(){
  var all=document.body?document.body.querySelectorAll('*'):[];
  for(var i=0;i<all.length;i++)fixOne(all[i]);
}
var t=null;
function schedule(){if(t)return;t=setTimeout(function(){t=null;try{sweep()}catch(e){}},400)}
function start(){
  setLight();
  try{document.querySelectorAll('[data-theme-toggle],#themeToggle,#themeBtn,.theme-toggle,#cshThemeToggle').forEach(function(b){b.style.display='none'})}catch(e){}
  schedule();
  try{new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}catch(e){}
  setInterval(schedule,2500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.CSH_LIGHT_LOCK={sweep:sweep,setLight:setLight};
})();
