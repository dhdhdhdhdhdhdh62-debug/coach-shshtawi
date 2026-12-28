/* csh-errcatch-v1: بيسجّل أي خطأ JavaScript بيحصل في التطبيق
   - محلياً في localStorage تحت csh_err_v1 (آخر ٢٠)
   - وبيرفع أول ١٠ أخطاء في الجلسة لمستند في coachBackup باسم err_<time>
   مفيش أي داتا متدربين ولا محتوى من التطبيق: الرسالة، الملف، السطر، العمود، الـstack، الوقت، الصفحة، نوع المتصفح.
   تشخيص مؤقت. */
(function(){
  'use strict';
  var KEY='csh_err_v1', MAX=20, CAP=10;
  var sent=0, dead=false;
  function save(o){
    try{
      var a=[];
      try{a=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){a=[]}
      a.push(o); if(a.length>MAX)a=a.slice(a.length-MAX);
      localStorage.setItem(KEY,JSON.stringify(a));
    }catch(e){}
  }
  function send(o){
    if(dead||sent>=CAP)return;
    sent++;
    try{
      var p1=import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
      p1.then(function(A){
        return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js').then(function(Fs){
          var cfg=window.FIREBASE_CONFIG||window.firebaseConfig;
          if(!cfg){dead=true;return null}
          var app=A.getApps().length?A.getApps()[0]:A.initializeApp(cfg);
          var db=(typeof window.cshDb==='function')?window.cshDb(Fs,app):Fs.getFirestore(app);
          var id='err_'+Date.now()+'_'+Math.random().toString(36).slice(2,7);
          return Fs.setDoc(Fs.doc(db,'coachBackup',id),{
            kind:'error',
            at:String(o.t||''),
            msg:String(o.msg||'').slice(0,400),
            file:String(o.file||'').slice(0,200),
            line:Number(o.line)||0,
            col:Number(o.col)||0,
            stack:String(o.stack||'').slice(0,1500),
            page:String(o.page||'').slice(0,120),
            ua:String(navigator.userAgent||'').slice(0,200),
            src:'coach'
          });
        });
      }).catch(function(){dead=true});
    }catch(e){dead=true}
  }
  function rec(msg,file,line,col,stack,extra){
    var o={t:new Date().toISOString(),msg:String(msg||''),file:String(file||''),line:line||0,col:col||0,
      stack:String(stack||'').slice(0,1200),page:(location.hash||location.pathname||'').slice(0,80),extra:extra||''};
    save(o); send(o);
  }
  window.addEventListener('error',function(e){
    try{
      if(e&&e.target&&e.target!==window){
        rec('RESOURCE: '+((e.target.currentSrc||e.target.src||e.target.href||e.target.tagName)+''),'','','','','');
        return;
      }
      rec(e&&e.message,e&&e.filename,e&&e.lineno,e&&e.colno,(e&&e.error&&e.error.stack)||'','');
    }catch(_){}
  },true);
  window.addEventListener('unhandledrejection',function(e){
    try{
      var r=(e&&e.reason)||{};
      rec('REJECT: '+((r&&(r.code||r.message))||String(r)),'','','',(r&&r.stack)||'','');
    }catch(_){}
  });
  window.cshErrRead=function(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}};
  window.cshErrClear=function(){try{localStorage.removeItem(KEY)}catch(e){}};
  window.cshErrSent=function(){return {sent:sent,cap:CAP,dead:dead}};
})();
