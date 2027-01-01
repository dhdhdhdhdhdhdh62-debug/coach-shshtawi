/* تتبع استخدام تطبيق المتدرب — معرّف عشوائي لكل جلسة بس.
   ممنوع أي نص رسالة أو صورة أو اسم متدرب: بنبعت اسم الحدث ومعرّف عشوائي وخلاص.
   كل أحداث الجلسة بتتجمع وبتتبعت في طلب واحد عند الخروج/الإخفاء — عشان ليميت KV اليومي. */
(function(){
  var BASE='https://csh-push.cshcoach.workers.dev';
  function vid(){
    try{
      var v=sessionStorage.getItem('kvid');
      if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);sessionStorage.setItem('kvid',v)}
      return v;
    }catch(e){ return 'x'+Math.random().toString(36).slice(2,8); }
  }
  var Q=[],T=0;
  function flush(){
    T=0;
    if(!Q.length)return;
    var ev=Q.slice(0,40);Q=[];
    var body=JSON.stringify({v:vid(),ev:ev});
    try{ if(navigator.sendBeacon&&navigator.sendBeacon(BASE+'/track',new Blob([body],{type:'text/plain;charset=UTF-8'})))return; }catch(e){}
    try{ fetch(BASE+'/track',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:body}).catch(function(){}) }catch(e){}
  }
  window.CSHT=function(s,e){
    try{
      if(!s||!e)return;
      Q.push([String(s).slice(0,40),String(e).slice(0,40)]);
      if(Q.length>=40){flush();return}
      if(!T)T=setTimeout(flush,25000);
    }catch(err){}
  };
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flush()});
  window.addEventListener('pagehide',flush);
})();
