/* تتبع استخدام تطبيق المتدرب — معرّف عشوائي لكل جلسة بس.
   ممنوع أي نص رسالة أو صورة أو اسم متدرب: بنبعت اسم الحدث ومعرّف عشوائي وخلاص. */
(function(){
  var BASE='https://csh-push.cshcoach.workers.dev';
  function vid(){
    try{
      var v=sessionStorage.getItem('kvid');
      if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);sessionStorage.setItem('kvid',v)}
      return v;
    }catch(e){ return 'x'+Math.random().toString(36).slice(2,8); }
  }
  window.CSHT=function(s,e){
    try{
      if(!s||!e)return;
      fetch(BASE+'/track',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({s:String(s).slice(0,40),e:String(e).slice(0,40),v:vid()})}).catch(function(){});
    }catch(err){}
  };
})();
/* أحداث إضافية بمراقبة الضغط بس — من غير أي تعديل على منطق التطبيق */
(function(){
  function ev(s,e){try{if(window.CSHT)window.CSHT(s,e)}catch(_){}}
  document.addEventListener('click',function(ev2){
    var t=ev2.target&&ev2.target.closest?ev2.target.closest('#ciFab,#cshSocialBtn'):null;
    if(!t)return;
    if(t.id==='ciFab')ev('tool','dayRate');
    else if(t.id==='cshSocialBtn')ev('tool','rank');
  },true);
  document.addEventListener('toggle',function(ev2){
    var d=ev2.target;
    if(!d||!d.matches||!d.matches('details[data-ex]'))return;
    if(d.open)ev('tool','exOpen');
  },true);
})();
