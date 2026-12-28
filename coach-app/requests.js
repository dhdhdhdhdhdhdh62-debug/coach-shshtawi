/* صفحة «طلبات»: دخول الكابتن، وبيانات التحويل اللي كل الشاشات بتقراها (appConfig/pay). */
const FBQ='https://www.gstatic.com/firebasejs/10.12.2/';
const qq=id=>document.getElementById(id);
let dbQ=null,FQ=null,AuQ=null,authQ=null,userQ=null;
function pmsg(t,bad){const m=qq('payMsg');if(!m)return;m.textContent=t;m.style.color=bad?'#f08a8a':'#6bd6a1'}
function showLogin(on){const l=qq('rqLogin'),p=qq('payCard');if(l)l.hidden=!on;if(p)p.hidden=on}
async function initQ(){
  const c=window.FIREBASE_CONFIG||window.firebaseConfig;if(!c||!c.apiKey)return;
  const [A,AA,FF]=await Promise.all([import(FBQ+'firebase-app.js'),import(FBQ+'firebase-auth.js'),import(FBQ+'firebase-firestore.js')]);
  const app=A.getApps().find(a=>a.name==='[DEFAULT]')||A.initializeApp(c);
  AuQ=AA;FQ=FF;authQ=AA.getAuth(app);
  try{await AA.setPersistence(authQ,AA.browserLocalPersistence)}catch(e){}
  dbQ=(window.cshDb?window.cshDb(FF,app):FF.getFirestore(app));
  window.cshCoach={app,auth:authQ,db:dbQ,F:FF,Au:AA};
  try{if(typeof AA.authStateReady==='function')await AA.authStateReady(authQ)}catch(e){}
  AA.onAuthStateChanged(authQ,u=>{
    userQ=u&&!u.isAnonymous?u:null;
    const ld=qq('rqLoading');if(ld)ld.hidden=true;
    showLogin(!userQ);
    if(userQ)loadPay();
  });
}
async function loadPay(){
  try{
    const s=await FQ.getDoc(FQ.doc(dbQ,'appConfig','pay'));
    if(s.exists()){const d=s.data()||{};if(qq('payIp'))qq('payIp').value=d.ip||'';if(qq('payVc'))qq('payVc').value=d.vc||'';pmsg('')}
  }catch(e){pmsg('مقدرتش أقرأ المحفوظ — اكتبهم واحفظ.',true)}
}
async function savePay(){
  const ip=String(qq('payIp').value||'').replace(/[^\d+]/g,'').slice(0,20);
  const vc=String(qq('payVc').value||'').replace(/[^\d+]/g,'').slice(0,20);
  if(!ip&&!vc){pmsg('اكتب رقم واحد على الأقل',true);return}
  pmsg('بيتحفظ…');
  try{
    await FQ.setDoc(FQ.doc(dbQ,'appConfig','pay'),{ip,vc,cash:'',updatedAt:Date.now()},{merge:true});
    pmsg('اتحفظ ✓');
    try{
      const snap=await FQ.getDocs(FQ.collection(dbQ,'trainees'));
      let n=0;
      for(const d of snap.docs){const t=d.data()||{};if(!t.sub)continue;await FQ.setDoc(FQ.doc(dbQ,'trainees',d.id),{sub:{pay:{ip,vc}}},{merge:true});n++}
      if(n)pmsg('اتحفظ ✓ واتحدّث عند '+n+' متدرب');
    }catch(e){console.warn('pay fanout',e);pmsg('اتحفظ ✓ — بس مقدرتش أحدّث شاشات المتدربين دلوقتي')}
  }catch(e){console.error(e);pmsg('تعذر الحفظ — جرّب تاني',true)}
}
(function wireQ(){
  const go=qq('rqGo');if(go)go.onclick=async()=>{const em=qq('rqEm').value.trim(),pw=qq('rqPw').value;if(!em||!pw)return;qq('rqMsg').textContent='بيدخل…';try{await AuQ.signInWithEmailAndPassword(authQ,em,pw)}catch(e){qq('rqMsg').textContent='الإيميل أو كلمة السر مش صح'}};
  const sv=qq('paySave');if(sv)sv.onclick=savePay;
})();
initQ().catch(e=>{console.error(e);pmsg('تعذر الاتصال — افتح الصفحة تاني',true)});
