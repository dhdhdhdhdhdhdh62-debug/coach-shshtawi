/* رسايل التطبيقين من مكان واحد (قاعدة المستخدم — 1 يناير 2027):
   1) كل رسالة عادية بتظهر فوق الشاشة، تقعد ~3 ثواني، وتختفي لوحدها.
   2) أي رسالة تحذير (خطأ/فشل/صلاحية/دفع/حفظ ما تمّ) بتفضل لحد ما المستخدم يقفلها،
      وشكلها مختلف (إطار أحمر + زر ✕) — وممنوع تختفي لوحدها. */
(function(){
  'use strict';
  var WARN=/خطأ|فشل|تعذر|مش قادر|مقدرناش|مرفوض|صلاحي|permission|denied|error|fail|مش هينفع|مش متاح|ما اتحفظش|ماتحفظش|لم يتم|محتاج تسجيل/i;
  function box(){
    var b=document.getElementById('cshMsgTop');
    if(b) return b;
    b=document.createElement('div');
    b.id='cshMsgTop';
    b.setAttribute('role','status');
    b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99998;display:flex;flex-direction:column;gap:8px;padding:10px 12px;pointer-events:none;direction:rtl';
    document.body.appendChild(b);
    return b;
  }
  /* الرسالة بتظهر فوق الشاشة زي ما هو متفق، بس من غير ما تغطي الهيدر:
     بنحسب آخر الهيدر ونزقّها تحته. */
  function pad(b){
    try{
      var hdr=document.getElementById('cshHdr');
      var top=0;
      if(hdr){ var r=hdr.getBoundingClientRect(); if(r.height>0) top=Math.max(0, Math.min(Math.round(r.bottom), Math.round(window.innerHeight*0.4))); }
      b.style.paddingTop=(top>0?(top+8):10)+'px';
    }catch(e){}
  }
  function show(text, opts){
    opts=opts||{};
    var t=String(text==null?'':text).trim();
    if(!t) return;
    var warn=(opts.warn!=null)?!!opts.warn:WARN.test(t);
    var b=box();
    pad(b);
    /* مفيش تكديس: الرسالة العادية الجديدة بتحل مكان اللي قبلها (زي التوست القديم)،
       والتحذير بيفضل — بس بحد أقصى 3 تحذيرات على الشاشة عشان ما يغطّوش التطبيق. */
    try{
      var kids=[].slice.call(b.children);
      for(var i=0;i<kids.length;i++){
        var k=kids[i];
        if(k.getAttribute('data-msg')===t){k.remove();continue}
        if(!warn&&!k.classList.contains('csh-msg-warn'))k.remove();
      }
      if(warn){
        var ws=[].slice.call(b.children).filter(function(x){return x.classList.contains('csh-msg-warn')});
        while(ws.length>=3){ws.shift().remove()}
      }
    }catch(e){}
    var el=document.createElement('div');
    try{el.setAttribute('data-msg',t)}catch(e){}
    el.className='csh-msg'+(warn?' csh-msg-warn':'');
    el.style.cssText='pointer-events:auto;display:flex;align-items:flex-start;gap:10px;padding:12px 14px;border-radius:14px;font:15px/1.6 system-ui;text-align:right;box-shadow:0 8px 24px rgba(0,0,0,.25);'+
      (warn?'background:#3a1414;color:#ffe7e7;border:2px solid #e04b4b':'background:#1f1a10;color:#f6e9cf;border:1px solid rgba(226,176,78,.45)');
    var span=document.createElement('div');
    span.style.cssText='flex:1';
    span.textContent=t;
    el.appendChild(span);
    if(warn){
      var x=document.createElement('button');
      x.type='button'; x.setAttribute('aria-label','إغلاق');
      x.textContent='✕';
      x.style.cssText='background:transparent;border:0;color:#ffe7e7;font-size:18px;line-height:1;cursor:pointer;padding:0 4px';
      x.onclick=function(){ try{ el.remove() }catch(e){} };
      el.appendChild(x);
    }
    b.appendChild(el);
    if(!warn){
      var ms=Number(opts.ms)>0?Number(opts.ms):3000;
      setTimeout(function(){ try{ el.style.transition='opacity .35s'; el.style.opacity='0'; setTimeout(function(){ try{ el.remove() }catch(e){} },380) }catch(e){} }, ms);
    }
    return el;
  }
  window.cshMsg=show;
  window.cshWarn=function(t){ return show(t,{warn:true}) };
})();
