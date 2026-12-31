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

  /* الالتزام والوزن: عدد أيام التمرين في الأسبوع الحالي (السبت → الجمعة) من سجلات المتدرب نفسه،
     وتغيّر الوزن من آخر قياسين بينهم 5 أيام على الأقل. */
  function cairoTodayYmd(){
    try{
      var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      var g=function(k){var x=p.find(function(v){return v.type===k});return x?x.value:''};
      var s=g('year')+'-'+g('month')+'-'+g('day');
      if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;
    }catch(e){}
    var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function weekStartYmd(){
    var t=cairoTodayYmd().split('-');
    var d=new Date(Date.UTC(+t[0],+t[1]-1,+t[2]));
    d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+1)%7));   /* الأسبوع بيبدأ السبت */
    return d.toISOString().slice(0,10);
  }
  async function weekOf(F,db){
    var planned=0, done=0, dw=null, wnow=null, lastLog='', ws=weekStartYmd();
    try{
      var s=await F.getDoc(F.doc(db,'trainees',TID));
      if(s.exists()){
        var d=s.data()||{};
        var days=(d.program&&Array.isArray(d.program.days))?d.program.days:[];
        planned=days.length;
      }
    }catch(e){}
    try{
      var q=F.query(F.collection(db,'trainees',TID,'logs'),F.orderBy('createdAt','desc'),F.limit(60));
      var sn=await F.getDocs(q);
      var set={}, bodies=[];
      sn.forEach(function(x){
        var o=x.data()||{};
        var v=o.createdAt, ms=v&&v.toMillis?v.toMillis():(typeof v==='number'?v:0);
        var dt=String(o.date||'');
        /* الالتزام = أيام التمرين المختلفة، مش عدد السجلات */
        if(o.kind==='workout'&&/^\d{4}-\d{2}-\d{2}$/.test(dt)&&dt>=ws) set[dt]=1;
        if(!lastLog){
          if(/^\d{4}-\d{2}-\d{2}$/.test(dt)) lastLog=dt;
          else if(ms) lastLog=new Date(ms).toISOString().slice(0,10);
        }
        if(o.kind==='body'&&Number(o.weight)>0&&ms) bodies.push({ms:ms,w:Number(o.weight)});
      });
      done=Object.keys(set).length;
      if(bodies.length){
        bodies.sort(function(a,b){return b.ms-a.ms});
        wnow=bodies[0].w;
        var prev=null,i;
        for(i=1;i<bodies.length;i++){ if(bodies[0].ms-bodies[i].ms>=5*864e5){prev=bodies[i];break} }
        if(!prev){var old=bodies[bodies.length-1];if(bodies[0].ms-old.ms>=5*864e5)prev=old}
        if(prev) dw=Math.round((wnow-prev.w)*10)/10;
      }
    }catch(e){}
    return {done:done,planned:planned,dw:dw,wnow:wnow,lastLog:lastLog,ws:ws};
  }

  var lastSent='', lastPost=0;
  async function sendPlan(force){
    try{
      var S=await store(), F=S.F, db=S.db;
      var snap=await F.getDoc(F.doc(db,'trainees',TID));
      if(!snap.exists()) return false;
      var d=snap.data()||{};
      var sub=d.sub||{};
      var pay=sub.pay||{};
      var week=await weekOf(F,db);
      var plan={
        openedAt:Date.now(),          /* آخر مرة فتح التطبيق — الكابتن بيبني عليها تنبيه الغياب */
        lastLog:week.lastLog||'',
        name:String(d.name||'').slice(0,40),
        end:String(sub.end||''),
        days:Array.isArray(d.reminderDays)?d.reminderDays.filter(function(x){return Number(x)>=0&&Number(x)<=6}).slice(0,7):[],
        hour:Number(d.reminderHour)||16,
        price:priceOf(sub),
        pay:{ip:String(pay.ip||''),vc:String(pay.vc||''),cash:!!pay.cash},
        level:'',
        week:week
      };
      var sig=JSON.stringify(Object.assign({},plan,{openedAt:0}));
      if(sig===lastSent&&!force) return true;
      /* نفس الخطة بتتبعت تاني بس عشان تحديث «آخر فتح» — مرة كل 10 دقايق بالكتير */
      if(sig===lastSent&&(Date.now()-lastPost)<600000) return true;
      var tk='';
      try{ if(S.auth&&S.auth.currentUser) tk=await S.auth.currentUser.getIdToken(); }catch(e){}
      if(!tk) return false;
      var r=await fetch(W+'/plan',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},
        body:JSON.stringify({tid:TID,plan:plan})});
      if(!r.ok) return false;
      lastSent=sig; lastPost=Date.now();
      return true;
    }catch(e){ return false }
  }

  async function boot(){
    await subscribe();
    await sendPlan(true);
    try{
      var S=await store(), F=S.F, db=S.db;
      F.onSnapshot(F.doc(db,'trainees',TID),function(){ sendPlan(false) },function(){});
    }catch(e){}
    window.addEventListener('csh:push-ready',function(){ subscribe().then(function(){sendPlan(true)}) });
    /* كل رجوع للتطبيق = فتح جديد، والكابتن لازم يشوفه */
    document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') sendPlan(true) });
  }

  window.CSHReminderPlan={send:sendPlan,subscribe:subscribe,tid:TID};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
