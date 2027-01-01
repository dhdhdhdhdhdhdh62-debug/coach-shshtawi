/* csh-contrast-guard-v1 — حارس التباين (قاعدة الكابتن: اللي خلفيته غامقة لازم نصه فاتح).
   المشكلة اللي بيحلها: قواعد الثيم الفاتح بتحطّ لون نص بني على حاويات، وبعض الكروت/البانلات
   بتفضل بخلفيتها الغامقة (كروت البدائل، خانة السلامة، بانلات التقدّم، زرار المحادثة العايم)
   فيطلع نص غامق على خلفية غامقة = مش مقروء.
   الحارس بيلف على العناصر اللي ليها نص، ويحسب لون الخلفية الفعلي (بيورّث من الأب لو شفاف)،
   ولو الخلفية غامقة والنص غامق بيحوّل لون النص لكريمي فاتح من بالِت الكابتن (#fff6e7).
   مابيلمسش النصوص العادية ولا الألوان اللي باينة، وشغال في الثيم الفاتح بس — الغامق زي ما هو. */
(function(){
  'use strict';
  if(window.__cshContrastGuard)return;
  window.__cshContrastGuard=1;
  var LIGHT_TEXT='#fff6e7';
  var SKIP=/^(VIDEO|IMG|CANVAS|IFRAME|SVG|PATH|INPUT|TEXTAREA|SELECT|OPTION)$/;

  function lum(c){
    var m=String(c||'').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
    if(!m)return null;
    var a=(m[4]===undefined)?1:parseFloat(m[4]);
    if(a<0.35)return null;               /* شفاف تقريبًا: بنكمّل للأب */
    return (0.2126*+m[1]+0.7152*+m[2]+0.0722*+m[3])/255;
  }
  function effBg(el){
    var n=el;
    while(n&&n.nodeType===1){
      var c=getComputedStyle(n).backgroundColor;
      if(lum(c)!==null)return c;
      n=n.parentElement;
    }
    return 'rgb(255,255,255)';
  }
  function hasOwnText(el){
    for(var i=0;i<el.childNodes.length;i++){
      var nd=el.childNodes[i];
      if(nd.nodeType===3&&nd.textContent.replace(/\s+/g,''))return true;
    }
    return false;
  }
  function isLight(){return document.documentElement.getAttribute('data-theme')==='light'}

  function pass(){
    if(!isLight())return 0;
    var fixed=0,all=document.querySelectorAll('body *');
    for(var i=0;i<all.length;i++){
      var el=all[i];
      if(SKIP.test(el.tagName))continue;
      if(!hasOwnText(el))continue;
      var cs=getComputedStyle(el);
      if(cs.display==='none'||cs.visibility==='hidden')continue;
      var b=lum(effBg(el));
      if(b===null||b>=0.42)continue;      /* خلفية فاتحة: سيبها زي ما هي */
      var f=lum(cs.color);
      if(f===null||f>=0.5)continue;       /* النص باين أصلاً */
      try{
        el.style.setProperty('color',LIGHT_TEXT,'important');
        if(el.style.borderColor)el.style.setProperty('border-color','#4a3a22','important');
        el.setAttribute('data-csh-fixed','1');
        fixed++;
      }catch(e){}
    }
    return fixed;
  }

  var t=null;
  function schedule(ms){
    if(t)return;
    t=setTimeout(function(){t=null;try{pass()}catch(e){}},ms||350);
  }
  function boot(){
    schedule(500);
    schedule(1600);
    try{
      new MutationObserver(function(){schedule(450)}).observe(document.body,{childList:true,subtree:true});
    }catch(e){}
    /* تبديل الثيم */
    try{
      new MutationObserver(function(){schedule(120)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    }catch(e){}
    /* أي تنقّل بين الصفحات */
    try{
      var g=window.go;
      if(typeof g==='function'&&!g.__cshContrast){
        window.go=function(){var r=g.apply(this,arguments);schedule(500);schedule(1400);return r};
        window.go.__cshContrast=1;
      }
    }catch(e){}
    window.cshContrastPass=pass;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
