/* أرقام لاتينية في التطبيق كله.
   الخط بيرسم ٠-٩ بأشكال عربية جوه الكلام العربي، والـ٥ بتبان زي الـ٠ في الأحجام الصغيرة.
   الحل: كل رقم (لاتيني أو عربي) بيتحاط في bdi باتجاه ltr فالخط بيرسمه لاتيني،
   والأرقام العربية المكتوبة في الكود بتتحوّل للاتيني كمان.
   ملف واحد لكل الصفحات، وبيتابع أي رقم جديد يظهر بعد كده. */
(function(){
  'use strict';
  var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,INPUT:1,CODE:1,PRE:1,SVG:1};
  /* رقم واحد أو توكن كامل: 2026/12/26 أو 9:57 أو 3-10 أو 2,445,220 */
  var RUN=/[0-9\u0660-\u0669]+(?:[\/\\\.:,،\-\u2013][0-9\u0660-\u0669]+)*/g;
  var AR=/[\u0660-\u0669]/;
  var CN='csh-num';
  function toLatin(s){return s.replace(/[\u0660-\u0669]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-1632+48)})}
  function isNum(el){return !!(el&&el.nodeType===1&&el.classList&&el.classList.contains(CN))}
  function editable(el){
    for(var i=0;i<6&&el;i++){var a=el.getAttribute&&el.getAttribute('contenteditable');if(a===''||a==='true')return true;el=el.parentNode}
    return false;
  }
  function wrap(node){
    var t=node.nodeValue;
    if(!t||t.length>3000)return;
    RUN.lastIndex=0;
    if(!RUN.test(t))return;
    RUN.lastIndex=0;
    var p=node.parentNode;
    if(!p||SKIP[p.nodeName]||isNum(p)||editable(p))return;
    var frag=document.createDocumentFragment(),last=0,m,any=false;
    while((m=RUN.exec(t))){
      any=true;
      if(m.index>last)frag.appendChild(document.createTextNode(t.slice(last,m.index)));
      var b=document.createElement('bdi');
      b.setAttribute('dir','ltr');b.className=CN;b.textContent=toLatin(m[0]);
      frag.appendChild(b);
      last=m.index+m[0].length;
    }
    if(!any)return;
    if(last<t.length)frag.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(frag,node);
  }
  function walk(root){
    if(!root)return;
    if(root.nodeType===3){wrap(root);return}
    if(root.nodeType!==1)return;
    if(SKIP[root.nodeName]||isNum(root))return;
    if(!root.querySelector)return;
    RUN.lastIndex=0;
    if(!RUN.test(root.textContent||''))return;
    RUN.lastIndex=0;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],n,budget=6000;
    while((n=w.nextNode())&&budget--){list.push(n)}
    for(var i=0;i<list.length;i++){try{wrap(list[i])}catch(e){}}
  }
  function css(){
    if(document.getElementById('cshNumCss'))return;
    var s=document.createElement('style');s.id='cshNumCss';
    s.textContent='.csh-num{font-variant-numeric:lining-nums;unicode-bidi:isolate}';
    document.head.appendChild(s);
  }
  function boot(){
    try{css()}catch(e){}
    try{walk(document.body)}catch(e){}
    if(!window.MutationObserver)return;
    var q=[],t=0;
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var m=ms[i];
        if(m.type==='characterData'){q.push(m.target);continue}
        for(var j=0;j<m.addedNodes.length;j++){
          var a=m.addedNodes[j];
          if(a&&(a.nodeType===1||a.nodeType===3))q.push(a);
        }
      }
      if(!q.length||t)return;
      t=setTimeout(function(){
        var batch=q;q=[];t=0;
        for(var k=0;k<batch.length;k++){try{walk(batch[k])}catch(e){}}
      },0);
    }).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  function safe(){try{boot()}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',safe);else safe();
  window.cshLatinNums=function(){try{walk(document.body)}catch(e){}};
})();
