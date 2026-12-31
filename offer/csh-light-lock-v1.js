/* قفل الثيم الفاتح: مفيش أي لون غامق في التطبيق.
   - بيثبت data-theme="light" على <html> قبل أي رسم وبيشيل زرار تبديل الثيم.
   - بيحوّل أي خلفية غامقة (لون أو تدرّج) لسطح فاتح، وبيغمّق النص لو كان فاتح.
   - الفحص بيتم على العناصر الجديدة بس (MutationObserver) وبحد أقصى 300 عنصر في المرة،
     عشان ميبطّأش الصفحة على الموبايل: مفيش لف دوري على كل الصفحة. */
(function(){
'use strict';
var INK='#3b2108', SURFACE='#fffaf2', LINE='#e8d8c2', MAX=300;
function setLight(){
  try{document.documentElement.setAttribute('data-theme','light');document.documentElement.style.colorScheme='light';}catch(e){}
}
setLight();
function lum(r,g,b){return (r*299+g*587+b*114)/1000}
function parse(v){
  var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(v||'');
  return m?{r:+m[1],g:+m[2],b:+m[3],a:m[4]===undefined?1:parseFloat(m[4])}:null;
}
function fixOne(el){
  if(!el||el.nodeType!==1)return;
  /* الهيدر والبانر فوق بيفضلوا غامقين زي الأصل — مش بنلمسهم ولا أي حاجة جواهم. */
  try{if(el.closest&&el.closest('header, .top, .top-v3, #homeHero, .home-hero'))return}catch(e){}
  var tag=el.tagName;
  if(tag==='IMG'||tag==='VIDEO'||tag==='CANVAS'||tag==='svg'||tag==='SVG'||tag==='PATH')return;
  var s=getComputedStyle(el), bg=parse(s.backgroundColor), img=s.backgroundImage||'';
  var dark=(bg&&bg.a>=0.35&&lum(bg.r,bg.g,bg.b)<95)||(/gradient/i.test(img)&&!/url\(/i.test(img));
  if(!dark)return;
  try{
    el.style.setProperty('background',SURFACE,'important');
    el.style.setProperty('background-image','none','important');
    var c=parse(s.color);
    if(!c||lum(c.r,c.g,c.b)>150)el.style.setProperty('color',INK,'important');
  }catch(e){}
}
var budget=0;
function walk(root){
  if(!root||budget>=MAX)return;
  fixOne(root);budget++;
  if(root.children&&root.children.length){
    for(var i=0;i<root.children.length&&budget<MAX;i++)walk(root.children[i]);
  }
}
var t=null,pending=[];
function flush(){
  t=null;budget=0;
  var list=pending;pending=[];
  for(var i=0;i<list.length&&budget<MAX;i++)walk(list[i]);
}
function schedule(node){
  if(node&&node.nodeType===1)pending.push(node);
  if(t)return;
  t=setTimeout(flush,150);
}
/* الهيدر والبانر: صورة الخلفية الغامقة بتتشال وبيتحط سطح فاتح مكانها،
   واللوجو وصور العناصر جوه الهيدر بتفضل زي ما هي. */
/* الهيدر والبانر بيفضلوا غامقين زي الأصل — مفيش أي تعديل عليهم. */
function bannerFix(){}
function start(){
  setLight();
  try{document.querySelectorAll('[data-theme-toggle],#themeToggle,#themeBtn,.theme-toggle,#cshThemeToggle').forEach(function(b){b.style.display='none'})}catch(e){}
  bannerFix();
  schedule(document.body);
  try{new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
      var added=muts[i].addedNodes;
      for(var j=0;j<added.length;j++)if(added[j].nodeType===1)schedule(added[j]);
    }
  }).observe(document.body,{childList:true,subtree:true});}catch(e){}
  setTimeout(function(){budget=0;bannerFix();schedule(document.body)},1500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.CSH_LIGHT_LOCK={sweep:function(){budget=0;walk(document.body)},banner:bannerFix};
})();
