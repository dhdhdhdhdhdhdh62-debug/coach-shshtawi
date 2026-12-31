/* csh-errcatch-v1 (v4): بيسجّل أي خطأ JavaScript في التطبيق
   - محلياً في localStorage تحت csh_err_v1 (آخر 20)
   - وبيرفع لحد 10 أخطاء في الجلسة لمستند في coachBackup باسم err_<time>
   مفيش أي داتا متدربين ولا محتوى من التطبيق: الرسالة، الملف، السطر، العمود، الـstack، الوقت، الصفحة، نوع المتصفح.
   v3: لو الكتابة فشلت (زي permission-denied قبل ما الجلسة ترجع) الخطأ يفضل في الطابور ويتعاد إرساله
   لما الجلسة تبقى موجودة أو لما النت يرجع أو لما الصفحة ترجع للواجهة — بدل ما الرصد يقفل خالص.
   v4 (أمان): أي كود دخول أو توكن بيتشال أو بيتقنّع قبل ما يتسجل أو يترفع — الجزء اللي بعد #،
   وقيم الكويري، وأي سلسلة طويلة شبه توكن. كود المتدرب في اللينك (#tid) مايتسجلش أبدًا. */
(function(){
  'use strict';
  var KEY='csh_err_v1', MAX=20, CAP=10, MAX_TRY=6;
  var queue=[], sent=0, tries=0, busy=false, dead=false, authWaitUntil=0;
  /* تنقية أي سر: الجزء اللي بعد # (كود/توكن)، قيم الكويري، وأي سلسلة 20+ حرف شبه توكن أو هاش */
  function scrub(v,max){
    var s=String(v==null?'':v);
    try{
      s=s.replace(/#[^\s"'<>)]*/g,'');
      s=s.replace(/([?&][^\s&"'<>)=]{1,40})=[^\s&"'<>)]*/g,'$1=…');
      s=s.replace(/[A-Za-z0-9_\-\.]{20,}/g,function(m){return m.slice(0,3)+'…'});
    }catch(e){}
    return s.slice(0,max||400);
  }
  window.cshErrScrub=scrub;
  /* تسجيل خطأ من أي موديول (زي فشل المزامنة) في نفس المخزن اللي بانل «آخر الأخطاء»
     بيقراه، وبيترفع لمستند err_ في coachBackup زي باقي الأخطاء. */
  window.cshErrLog=function(msg,extra){
    try{
      save({t:Date.now(), msg:scrub(msg,400), file:'sync', line:0, col:0, stack:scrub(extra?JSON.stringify(extra):'',600), page:String(location.pathname||''), ua:String(navigator.userAgent||'').slice(0,200)});
      queue.push({t:Date.now(), msg:scrub(msg,400), file:'sync', line:0, col:0, stack:scrub(extra?JSON.stringify(extra):'',600), page:String(location.pathname||''), ua:String(navigator.userAgent||'').slice(0,200)});
      tries=0; dead=false; schedule(1500);
    }catch(e){}
  };
  function save(o){
    try{
      var a=[];
      try{a=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){a=[]}
      a.push(o); if(a.length>MAX)a=a.slice(a.length-MAX);
      localStorage.setItem(KEY,JSON.stringify(a));
    }catch(e){}
  }
  function schedule(ms){
    try{setTimeout(flush,ms||4000)}catch(e){}
  }
  function flush(){
    if(busy||dead||!queue.length)return;
    if(sent>=CAP){queue=[];return}
    if(tries>=MAX_TRY){return}
    if(!navigator.onLine){schedule(8000);return}
    busy=true;
    var o=queue[0];
    var p1=import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    p1.then(function(A){
      return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js').then(function(Fs){
        return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js').then(function(AU){
          var cfg=window.FIREBASE_CONFIG||window.firebaseConfig;
          if(!cfg){dead=true;busy=false;return null}
          var app=A.getApps().length?A.getApps()[0]:A.initializeApp(cfg);
          var auth=AU.getAuth(app);
          var ready=auth.currentUser?Promise.resolve(true):(auth.authStateReady?auth.authStateReady().then(function(){return !!auth.currentUser}):Promise.resolve(!!auth.currentUser));
          return ready.then(function(ok){
            if(!ok){
              /* مفيش جلسة لسه: مانعتبرهاش فشل — نستنى ونعيد المحاولة */
              busy=false;tries++;schedule(tries<MAX_TRY?Math.min(60000,5000*tries):60000);
              return null;
            }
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
            }).then(function(){
              sent++;queue.shift();busy=false;
              if(queue.length&&sent<CAP)schedule(1200);
            },function(err){
              var code=String(err&&err.code||'');
              busy=false;tries++;
              /* permission-denied = الجلسة لسه مش جاهزة؛ ما نقفلش الرصد */
              if(code==='permission-denied'||code==='unavailable'||code==='deadline-exceeded'){
                schedule(tries<MAX_TRY?Math.min(60000,5000*tries):60000);
              }else{
                queue.shift();tries=0;
                if(queue.length)schedule(1500);
              }
            });
          });
        });
      });
    }).catch(function(){
      /* فشل تحميل مكتبات Firebase (نت مقطوع) — نعيد لاحقًا ومش نقفل الرصد */
      busy=false;tries++;schedule(tries<MAX_TRY?Math.min(60000,5000*tries):60000);
    });
  }
  function send(o){
    if(sent>=CAP&&!queue.length)return;
    if(queue.length>=CAP)queue.shift();
    queue.push(o);
    flush();
  }
  function rec(msg,file,line,col,stack,extra){
    /* مفيش أي سر في السجل: الرسالة والملف والـstack والصفحة كلهم بيتنقّوا، والصفحة بقت المسار بس من غير # */
    var o={t:new Date().toISOString(),msg:scrub(msg,400),file:scrub(file,200),line:line||0,col:col||0,
      stack:scrub(stack,1200),page:scrub(location.pathname||'',80),extra:''};
    save(o); send(o);
    /* ونفس الخطأ للـWorker كمان (سجل مستقل، بيسمح بالقراءة بتوكن من غير جلسة كابتن) */
    try{
      var W=(window.CSH_PUSH_CFG&&window.CSH_PUSH_CFG.worker)||'https://csh-push.cshcoach.workers.dev';
      fetch(String(W).replace(/\/$/,'')+'/err',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),
        signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined)}).catch(function(){});
    }catch(_e){}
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
  addEventListener('online',function(){tries=0;schedule(1500)});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&queue.length){tries=0;schedule(1500)}});
  setInterval(function(){if(queue.length&&sent<CAP){tries=0;flush()}},60000);
  window.cshErrRead=function(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]')||[];return a.map(function(o){if(!o||typeof o!=='object')return o;var c={};for(var k in o){c[k]=(k==='line'||k==='col')?o[k]:scrub(o[k],k==='stack'?1200:(k==='page'?80:(k==='file'?200:400)))}return c})}catch(e){return[]}};
  window.cshErrClear=function(){try{localStorage.removeItem(KEY)}catch(e){}};
  window.cshErrSent=function(){return {sent:sent,cap:CAP,dead:dead,queued:queue.length,tries:tries}};
  window.cshErrFlush=function(){tries=0;flush()};
})();
