/* عدّاد «المتدربين» الكلي: بيزيد مع كل متدرب جديد، ومابيقلش لما يتحذف متدرب.
   متخزن لوحده في csh_clients_total_v1 (نفس تخزين التطبيق: localStorage)، وبيبدأ أول مرة من عدد المتدربين الحاليين. */
(function(){
  'use strict';
  var KEY='csh_clients_total_v1', CLIENTS='csh_clients_v1',
      SEEN='csh_people_seen_v1', SCAN_AT='csh_people_scan_at_v1', SCAN_WIN=15*60*1000;
  function num(v){var n=Number(v);return isFinite(n)&&n>=0?Math.floor(n):null}
  function count(){
    try{var a=JSON.parse(localStorage.getItem(CLIENTS)||'[]');return Array.isArray(a)?a.length:0}catch(e){return 0}
  }
  function stored(){return num(localStorage.getItem(KEY))}
  function write(n){try{localStorage.setItem(KEY,String(n))}catch(e){}}
  /* القاعدة: الكلي = الأكبر بين المخزّن وعدد الموجودين. يزيد مع الجديد، ومابيقلش مع الحذف. */
  function total(){
    var s=stored(), c=count();
    if(s===null){write(c);return c}
    if(c>s){write(c);return c}
    return s;
  }
  function paint(){
    var el=document.getElementById('chK_clients');
    if(!el)return;
    var t=String(total());
    if(el.textContent!==t)el.textContent=t;
  }
  function boot(){
    total();paint();
    setTimeout(function(){scanTrials(false)},2500);
    try{
      var k=document.getElementById('chKpis');
      if(k&&window.MutationObserver)new MutationObserver(paint).observe(k,{childList:true,subtree:true,characterData:true});
      var h=document.getElementById('page-home');
      if(h&&window.MutationObserver)new MutationObserver(paint).observe(h,{childList:true});
    }catch(e){}
    document.addEventListener('click',function(){setTimeout(paint,120);setTimeout(paint,600)},true);
    window.addEventListener('storage',function(e){if(e.key===KEY||e.key===CLIENTS)paint()});
    setInterval(paint,1500);
  }
  /* ===== حسابات التجربة: كل حساب تجربة حقيقي جديد يزوّد العدّاد مرة واحدة =====
     - مش بينقص أبداً: الحذف مالوش أي تأثير على الرقم.
     - التحويل لمشترك مايزوّدش: الحساب اتعد وقت ما سجّل، وبعد التحويل بيخرج من مجموعة التجربة.
     - صفوف الاختبار بتتفلتر بنفس قاعدة اللوحة (junkName).
     - أول تشغيل: المعرّفات الموجودة بتتسجّل في المجموعة من غير ما تزوّد الرقم، عشان الرقم ما ينطّش عند النشر. */
  function seen(){try{var o=JSON.parse(localStorage.getItem(SEEN)||'null');return (o&&typeof o==='object')?o:null}catch(e){return null}}
  var TESTRE=/اختبار|تجرب|امسح|test/i;
  function junkName(n){
    var t=String(n==null?'':n).trim();
    if(!t)return true;
    if(/^https?:\/\//i.test(t)||/^www\./i.test(t))return true;
    if(t.replace(/[\s.\-_*·…]+/g,'').length===0)return true;
    if(TESTRE.test(t))return true;   /* اسم فيه اختبار/تجرب/امسح = صف اختبار */
    return false;
  }
  var scanning=false;
  async function scanTrials(force){
    if(scanning)return;
    var at=Number(localStorage.getItem(SCAN_AT)||0);
    if(!force&&Date.now()-at<SCAN_WIN)return;
    scanning=true;
    try{
      var A=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
      var Fs=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
      var cfg=window.FIREBASE_CONFIG||window.firebaseConfig;
      if(!cfg)return;
      var app=A.getApps().length?A.getApps()[0]:A.initializeApp(cfg);
      var db=(typeof window.cshDb==='function')?window.cshDb(Fs,app):Fs.getFirestore(app);
      var snap=await Fs.getDocs(Fs.query(Fs.collection(db,'trainees'),Fs.where('trial','==',true)));
      var old=seen(), first=!old, set=old||{}, added=0;
      snap.forEach(function(d){
        var v=d.data()||{};
        if(v.hidden===true)return;
        if(junkName(v.name))return;
        var id=String(d.id);
        if(set[id])return;
        set[id]=1;
        if(!first)added++;
      });
      try{localStorage.setItem(SEEN,JSON.stringify(set))}catch(e){}
      localStorage.setItem(SCAN_AT,String(Date.now()));
      if(added>0){
        var s=stored();
        write((s===null?count():s)+added);
        paint();
      }
    }catch(e){console.warn('trials count',e)}
    finally{scanning=false}
  }
  window.cshPeopleScan=scanTrials;

  window.cshClientsTotal=total;
  window.cshClientsTotalRepaint=paint;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
