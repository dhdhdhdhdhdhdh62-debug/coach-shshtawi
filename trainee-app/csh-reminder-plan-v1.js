/* تذكيرات المتدرب: تسجيل الجهاز عند الووركر + إرسال خطة الاشتراك وأيام التمرين.
   بيشتغل لوحده: بيقرا مستند المتدرب من Firestore ويبعت /plan كل مرة المستند يتغير. */
(function(){
  'use strict';
  var W='https://csh-push.cshcoach.workers.dev';
  var VAPID='BAcnetzDcwj9Zt1bMiFKUb5lQU0ASjgdglhpBzXY0jDhclXqNapzFSpOF1POPErBLK1jGhy1YOmvem-SMCR_P1o';
  /* مفيش سر هنا: بناخد توكن دخول المستخدم (مجهول) والوركر بيتحقق منه */
  var B='https://www.gstatic.com/firebasejs/10.12.2/';
  function tidOf(){
    try{
      var h=decodeURIComponent(String(location.hash||'').replace(/^#/,'').split('?')[0]);
      if(h) return h;
    }catch(e){}
    try{ return localStorage.getItem('csh_trainee_app_tid')||'' }catch(e){ return '' }
  }
  var TID=tidOf();
  if(!TID) return;

  function b64(s){
    var p='='.repeat((4-s.length%4)%4);
    var b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));
    var a=new Uint8Array(b.length);
    for(var i=0;i<b.length;i++) a[i]=b.charCodeAt(i);
    return a;
  }

  var subDone=false;
  async function subscribe(){
    if(subDone) return true;
    try{
      if(!('serviceWorker' in navigator)||!('PushManager' in window)) return false;
      if(typeof Notification==='undefined'||Notification.permission!=='granted') return false;
      var reg=await navigator.serviceWorker.ready;
      var s=await reg.pushManager.getSubscription();
      if(!s) s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});
      var r=await fetch(W+'/subscribe',{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({sub:s.toJSON(),ua:navigator.userAgent,role:'trainee',tid:TID})});
      if(!r.ok) return false;
      subDone=true;
      return true;
    }catch(e){ return false }
  }

  var FS=null;
  async function store(){
    if(FS) return FS;
    var cfg=window.FIREBASE_CONFIG||window.firebaseConfig;
    if(!cfg||!cfg.apiKey) throw new Error('no-firebase-config');
    var A=await import(B+'firebase-app.js'), Au=await import(B+'firebase-auth.js'), F=await import(B+'firebase-firestore.js');
    var app=null;
    try{ app=A.getApps().filter(function(x){return x.name==='cshReminder'})[0]||null }catch(e){}
    if(!app) app=A.initializeApp(cfg,'cshReminder');
    var db=F.getFirestore(app);
    var auth=Au.getAuth(app);
    try{ await Au.signInAnonymously(auth) }catch(e){}
    FS={F:F,db:db,auth:auth}; return FS;
  }

  function priceOf(sub){
    try{
      var pk=(sub&&Array.isArray(sub.pk))?sub.pk:[];
      var cur=pk.filter(function(p){return p&&p.n&&String(p.n)===String(sub.type)})[0];
      var p=cur||pk.filter(function(x){return x&&Number(x.p)>0})[0];
      return p&&p.p!=null?String(p.p):'';
    }catch(e){ return '' }
  }

  async function weekOf(F,db){
    var planned=0, done=0;
    try{
      var s=await F.getDoc(F.doc(db,'trainees',TID));
      if(s.exists()){
        var d=s.data()||{};
        var days=(d.program&&Array.isArray(d.program.days))?d.program.days:[];
        planned=days.length;
      }
    }catch(e){}
    try{
      var q=F.query(F.collection(db,'trainees',TID,'logs'),F.orderBy('createdAt','desc'),F.limit(40));
      var sn=await F.getDocs(q);
      var cut=Date.now()-7*864e5;
      sn.forEach(function(x){
        var v=(x.data()||{}).createdAt;
        var ms=v&&v.toMillis?v.toMillis():(typeof v==='number'?v:0);
        if(ms&&ms>=cut) done++;
      });
    }catch(e){}
    return {done:done,planned:planned,dw:null};
  }

  var lastSent='';
  async function sendPlan(){
    try{
      var S=await store(), F=S.F, db=S.db;
      var snap=await F.getDoc(F.doc(db,'trainees',TID));
      if(!snap.exists()) return false;
      var d=snap.data()||{};
      var sub=d.sub||{};
      var pay=sub.pay||{};
      var week=await weekOf(F,db);
      /* آخر يوم سجّل فيه تمرين — الووركر بيستخدمه لتذكير الغياب */
      var lastLog='';
      try{
        var lq=F.query(F.collection(db,'trainees',TID,'logs'),F.orderBy('createdAt','desc'),F.limit(1));
        var ls=await F.getDocs(lq);
        ls.forEach(function(x){
          var o=x.data()||{};
          if(/^\d{4}-\d{2}-\d{2}$/.test(String(o.date||''))){lastLog=String(o.date);return}
          var v=o.createdAt,ms=v&&v.toMillis?v.toMillis():(typeof v==='number'?v:0);
          if(ms)lastLog=new Date(ms).toISOString().slice(0,10);
        });
      }catch(e){}
      var plan={
        lastLog:lastLog,
        name:String(d.name||'').slice(0,40),
        end:String(sub.end||''),
        days:Array.isArray(d.reminderDays)?d.reminderDays.filter(function(x){return Number(x)>=0&&Number(x)<=6}).slice(0,7):[],
        hour:Number(d.reminderHour)||16,
        price:priceOf(sub),
        pay:{ip:String(pay.ip||''),vc:String(pay.vc||''),cash:!!pay.cash},
        level:'',
        week:week
      };
      var sig=JSON.stringify(plan);
      if(sig===lastSent) return true;
      var tk='';
      try{ if(S.auth&&S.auth.currentUser) tk=await S.auth.currentUser.getIdToken(); }catch(e){}
      if(!tk) return false;
      var r=await fetch(W+'/plan',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},
        body:JSON.stringify({tid:TID,plan:plan})});
      if(!r.ok) return false;
      lastSent=sig;
      return true;
    }catch(e){ return false }
  }

  async function boot(){
    await subscribe();
    await sendPlan();
    try{
      var S=await store(), F=S.F, db=S.db;
      F.onSnapshot(F.doc(db,'trainees',TID),function(){ sendPlan() },function(){});
    }catch(e){}
    window.addEventListener('csh:push-ready',function(){ subscribe().then(sendPlan) });
    document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') sendPlan() });
  }

  window.CSHReminderPlan={send:sendPlan,subscribe:subscribe,tid:TID};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
