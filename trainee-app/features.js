/* Coach Shshtawy — backend-ready features: push token, chat, supplements */
const CSH_FEATURE_FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

(function(){
  'use strict';
  const traineeMode = /trainee/i.test(location.pathname);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key = (name, id) => `csh_${name}_${id || 'general'}`;
  const read = (k, fallback) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; } catch (_) { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const tidFromUrl = () => decodeURIComponent(location.hash.replace(/^#/, '')) || localStorage.getItem('csh_active_trainee') || '';
  let activeTid = traineeMode ? tidFromUrl() : localStorage.getItem('csh_active_trainee') || '';
  let role = traineeMode ? 'trainee' : 'coach';
  let api = null;
  let unsub = null;

  async function firestore(){
    if(api) return api;
    const cfg = window.FIREBASE_CONFIG || window.firebaseConfig;
    if(!cfg || !cfg.apiKey) throw new Error('Firebase config غير موجود');
    const [{getApps, initializeApp}, Au, Fs, St] = await Promise.all([
      import(CSH_FEATURE_FB + 'firebase-app.js'),
      import(CSH_FEATURE_FB + 'firebase-auth.js'),
      import(CSH_FEATURE_FB + 'firebase-firestore.js'),
      import(CSH_FEATURE_FB + 'firebase-storage.js')
    ]);
    const app = getApps().find(a => a.name === '[DEFAULT]') || initializeApp(cfg);
    const auth = Au.getAuth(app);
    if(traineeMode){try{await Au.authStateReady()}catch(_){};if(!auth.currentUser){if(window.cshAuthGuard)await window.cshAuthGuard.ensureUser({auth:auth,signInAnonymously:Au.signInAnonymously,waitMs:12000});else await Au.signInAnonymously(auth)}}
    if(!auth.currentUser) throw new Error('سجّل دخول الكابتن أولًا لمزامنة البيانات');
    api = { db: (window.cshDb?window.cshDb(Fs,app):Fs.getFirestore(app)), auth, storage: St.getStorage(app), storageRef: St.ref, uploadBytes: St.uploadBytes, getDownloadURL: St.getDownloadURL, deleteObject: St.deleteObject, ...Fs };
    return api;
  }

  function status(text, good){
    const el = document.getElementById('cshFeatureStatus');
    if(el){ el.textContent = text; el.className = 'csh-feature-status' + (good ? ' good' : ''); }
  }

  async function registerToken(){
    if(!window.CSHPush || !CSHPush.getToken()) return;
    try {
      const f = await firestore();
      const token = CSHPush.getToken();
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
      const id = Array.from(new Uint8Array(hash)).map(x => x.toString(16).padStart(2,'0')).join('').slice(0,40);
      const uid = f.auth.currentUser && f.auth.currentUser.uid;
      await f.setDoc(f.doc(f.db, 'pushTokens', `${uid || 'unknown'}_${id}`), {
        token, ownerUid: uid || null, role, traineeId: activeTid || null, updatedAt: Date.now(), platform: navigator.userAgent.slice(0,120)
      }, { merge: true });
      status('تمت مزامنة جهاز الإشعارات مع Firestore', true);
    } catch(e){
      status('التوكن محفوظ محليًا؛ Firestore يحتاج مراجعة Rules', false);
    }
  }

  function messages(){ return read(key('chat', activeTid), []); }
  function supplements(){ return read(key('supplements', activeTid), []); }
  const CHAT_TTL = 5 * 60 * 1000;
  function cleanupMap(){ return read('csh_chat_cleanup_v1', {}); }
  function saveCleanupMap(map){ write('csh_chat_cleanup_v1', map); }
  async function cleanupChat(tid){
    if(!tid)return;
    localStorage.removeItem(key('chat',tid));
    const map=cleanupMap();delete map[tid];saveCleanupMap(map);
    try{
      const f=await firestore();
      const snap=await f.getDocs(f.collection(f.db,'trainees',tid,'messages'));
      await Promise.all(snap.docs.map(async d=>{try{const data=d.data()||{};await f.deleteDoc(d.ref);if(data.audioPath&&f.deleteObject)await f.deleteObject(f.storageRef(f.storage,data.audioPath))}catch(_){}}));
      status('اتحذفت رسائل الشات بعد 5 دقائق',true);
    }catch(_){ }
  }
  function scheduleChatCleanup(tid){
    if(!tid)return;
    const map=cleanupMap();map[tid]=Date.now()+CHAT_TTL;saveCleanupMap(map);
    setTimeout(()=>{const current=cleanupMap();if(current[tid]&&current[tid]<=Date.now())cleanupChat(tid)},CHAT_TTL+100);
  }
  function cancelChatCleanup(tid){if(!tid)return;const map=cleanupMap();if(map[tid]){delete map[tid];saveCleanupMap(map)}}
  function runChatCleanup(){
    const map=cleanupMap(),now=Date.now();Object.keys(map).forEach(tid=>{if(map[tid]<=now)cleanupChat(tid);else setTimeout(()=>{const current=cleanupMap();if(current[tid]&&current[tid]<=Date.now())cleanupChat(tid)},map[tid]-now+100)})
  }
  function renderMessages(){
    const box = document.getElementById('cshMessages'); if(!box) return;
    const rows = messages();
    box.innerHTML = rows.length ? rows.map((m,i) => `<div class="csh-msg ${m.from===role?'mine':''}"><b>${m.from==='coach'?'الكابتن':'المتدرب'}</b>${m.type==='audio'||m.audioUrl||m.audioData?`<span class="csh-audio-message"><span>رسالة صوتية</span><audio controls preload="metadata" src="${esc(m.audioUrl||m.audioData||'')}"></audio></span>`:`<span>${esc(m.text)}</span>`}<small>${new Date(m.createdAt).toLocaleString('ar-EG-u-nu-latn')} ${m.from===role?`<button type="button" class="csh-delete-msg" data-msg-del="${i}">مسح</button>`:''}</small></div>`).join('') : '<div class="csh-empty">مفيش رسائل لسه. ابدأ المحادثة.</div>';
    box.scrollTop = box.scrollHeight;
  }
  const dayKey = d => { d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const isDone = (x, d) => !!(x.log && x.log[dayKey(d)]);
  function suppStats(x){
    let week=0, streak=0, i=0; const now=new Date();
    for(i=0;i<7;i++){ const d=new Date(now); d.setDate(now.getDate()-i); if(isDone(x,d)) week++; }
    for(i=0;i<60;i++){ const d=new Date(now); d.setDate(now.getDate()-i); if(isDone(x,d)) streak++; else if(i>0) break; else continue; }
    return {week, pct:Math.round(week/7*100), streak};
  }
  function normalizeSupp(x){
    if(!x.log) x.log={};
    if(x.doneToday && x.lastDoneDate===dayKey()) x.log[dayKey()]=true;
    delete x.doneToday; delete x.lastDoneDate;
    const keep=Object.keys(x.log).sort().slice(-45); const o={}; keep.forEach(k=>o[k]=true); x.log=o;
    return x;
  }
  function suppRows(){ return supplements().map(normalizeSupp); }
  function renderSupplements(){
    const box = document.getElementById('cshSupplements'); if(!box) return;
    const rows = suppRows();
    box.innerHTML = rows.length ? rows.map((x,i) => { const st=suppStats(x), done=isDone(x); return `<div class="csh-supp"><div><b>${esc(x.name)}</b><small>${esc(x.dose||'بدون جرعة')}${x.time?' • '+esc(x.time):''}${x.remind?' • 🔔':''}</small><small>التزام الأسبوع: ${st.week}/7 (${st.pct}%)${st.streak>1?' • 🔥 '+st.streak+' أيام':''}</small></div>${traineeMode?`<button type="button" data-supp-done="${i}" class="csh-mini ${done?'done':''}">${done?'تم اليوم ✓':'سجّل اليوم'}</button><button type="button" data-supp-remind="${i}" class="csh-mini">${x.remind?'إيقاف التذكير':'🔔 ذكّرني'}</button>`:`<span class="csh-mini ${done?'done':''}">${done?'أخذه اليوم':'لسه اليوم'}</span>`}<button type="button" data-supp-del="${i}" class="csh-mini danger">حذف</button></div>`; }).join('') : '<div class="csh-empty">مفيش مكملات مضافة.</div>';
  }
  function saveSupps(rows){ write(key('supplements',activeTid),rows); renderSupplements(); syncSupplements(); }
  async function loadRemoteSupplements(){
    if(!activeTid) return;
    try{ const f=await firestore(); const snap=await f.getDoc(f.doc(f.db,'trainees',activeTid)); const r=snap.exists()&&snap.data().supplements; if(Array.isArray(r)){ const local=supplements(); const merged=r.map(rr=>{ const l=local.find(x=>x.name===rr.name&&x.createdAt===rr.createdAt); const log={...(rr.log||{}),...((l&&l.log)||{})}; return {...rr,...(l?{remind:l.remind}:{}),log}; }); write(key('supplements',activeTid),merged); renderSupplements(); } }catch(_){}
  }
  /* ===== تذكير المكملات =====
     تلات طبقات عشان الميعاد ما يضيعش:
     1) مؤقت على أقرب ميعاد بالظبط، مش فحص كل ٣٠ ثانية بس.
     2) تعويض: لو التطبيق كان مقفول أو متجمّد وقت الميعاد، أول ما يرجع بيقول «فات ميعاد …» مرة واحدة.
     3) نفس الميعاد بيتسلّم للـservice worker كمان، عشان ينبّه لو الصفحة اتجمّدت. */
  const SUPPSEEN='csh_supp_seen_v1';
  const seenMap=()=>{ try{ const o=JSON.parse(localStorage.getItem(SUPPSEEN)||'{}'); return o&&typeof o==='object'?o:{} }catch(_){ return {} } };
  function markSeen(k){ const s=seenMap(); s[k]=Date.now(); const ks=Object.keys(s).sort((a,b)=>s[a]-s[b]).slice(-60); const o={}; ks.forEach(x=>o[x]=s[x]); try{ localStorage.setItem(SUPPSEEN,JSON.stringify(o)) }catch(_){} }
  function suppNotify(title,x,late){
    const opts={body:(late?'فات ميعاد ':'ميعاد ')+x.name+(x.dose?' — '+x.dose:''),icon:'./icon-192.png',badge:'./icon-192.png',tag:'supp-'+x.name,renotify:true,vibrate:[180,80,180],data:{url:'./'}};
    try{
      if(navigator.serviceWorker) navigator.serviceWorker.ready.then(r=>r.showNotification(title,opts)).catch(()=>{});
      else if(typeof Notification!=='undefined') new Notification(title,opts);
    }catch(_){}
  }
  function suppDue(now){
    const hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    const out=[];
    suppRows().forEach(x=>{
      if(!x.remind||!/^\d{2}:\d{2}$/.test(x.time||'')) return;
      const k=dayKey()+'_'+x.name+'_'+x.time;
      if(seenMap()[k]) return;
      if(x.time===hm){ out.push({x:x,k:k,late:false}); return }
      const p=x.time.split(':').map(Number), at=new Date(now);
      at.setHours(p[0],p[1],0,0);
      const diff=now.getTime()-at.getTime();
      if(diff>0 && diff<=3*3600*1000 && !isDone(x)) out.push({x:x,k:k,late:true});
    });
    return out;
  }
  let suppT=null;
  function armSupp(){
    if(suppT){ clearTimeout(suppT); suppT=null }
    if(!traineeMode||!activeTid) return;
    const now=Date.now(); let best=null;
    suppRows().forEach(x=>{
      if(!x.remind||!/^\d{2}:\d{2}$/.test(x.time||'')) return;
      const p=x.time.split(':').map(Number), at=new Date();
      at.setHours(p[0],p[1],0,0);
      let t=at.getTime(); if(t<=now) t+=86400000;
      if(!best||t<best.t) best={t:t,x:x};
    });
    if(!best) return;
    const ms=best.t-now;
    if(ms>6*3600*1000) return;   /* المؤقتات الطويلة مش موثوقة — بنعيد التسليح بعد شوية */
    suppT=setTimeout(()=>{ try{ checkSuppReminders() }catch(_){} }, ms);
    try{ scheduleServer(best.t,'💊 تذكير المكمل','ميعاد '+best.x.name+(best.x.dose?(' — '+best.x.dose):'')) }catch(_){}
    try{ if(navigator.serviceWorker&&navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({type:'csh-arm-supp',endAt:best.t,name:best.x.name,dose:best.x.dose||''}) }catch(_){}
  }
  function checkSuppReminders(){
    if(!traineeMode||!activeTid||typeof Notification==='undefined'||Notification.permission!=='granted') return;
    suppDue(new Date()).forEach(d=>{ markSeen(d.k); suppNotify(d.late?'💊 فاتك تذكير المكمل':'💊 تذكير المكمل',d.x,d.late) });
    armSupp();
  }
  setInterval(()=>{ try{ checkSuppReminders() }catch(_){} },30000);
  setTimeout(()=>{ try{ checkSuppReminders() }catch(_){} },2500);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ try{ checkSuppReminders() }catch(_){} } });
  /* ===== إشعار الشات =====
     لما الكابتن يبعت رسالة، الإشعار بيتبعت من السيرفر (الوركر) مش من الصفحة،
     عشان يوصل والمتدرب قافل التطبيق تمامًا. لو الصفحة نفسها هي اللي بعتت
     (يعني الكابتن موجود) الإشعار بيتبعت في نفس اللحظة. */
  /* حجز تذكير في ميعاد بالظبط على السيرفر (يوصل والتطبيق مقفول) */
  async function scheduleServer(at, title, body){
    if(!traineeMode||!activeTid) return null;
    try{
      if(typeof Notification==='undefined'||Notification.permission!=='granted') return null;
      const f=await firestore(); const u=f.auth&&f.auth.currentUser; if(!u) return null;
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.getSubscription(); if(!sub) return null;
      const tk=await u.getIdToken();
      const r=await fetch('https://csh-push.cshcoach.workers.dev/schedule',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},body:JSON.stringify({tid:activeTid,tail:sub.endpoint.slice(-24),at:Number(at),title:String(title||'تذكير'),body:String(body||'')})});
      return r.status;
    }catch(_){ return null }
  }
  window.__cshSchedule=scheduleServer;
  /* إشعار الكابتن إن المتدرب بعت رسالة — من السيرفر عشان يوصل والكابتن قافل التطبيق */
  async function notifyCoach(tid, text){
    if(!traineeMode||!tid) return null;
    try{
      const f=await firestore();
      const u=f.auth&&f.auth.currentUser; if(!u) return null;
      const tk=await u.getIdToken();
      const r=await fetch('https://csh-push.cshcoach.workers.dev/to-coach',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},body:JSON.stringify({tid:tid,text:String(text||'').slice(0,180)})});
      return r.status;
    }catch(_){ return null }
  }
  function pushNotify(tid, text){
    try{ if(typeof window.notifSend === 'function') return window.notifSend(tid, text); }catch(_){}
    return Promise.resolve(null);
  }

  /* ===== طابور الرسايل اللي ما اتبعتتش =====
     لو الإرسال فشل (نت واقف وقت التحميل الأول، أو السيرفر رفض)، الرسالة بتتحفظ
     هنا وبتتبعت لوحدها أول ما النت يرجع أو التطبيق يرجع للمقدمة — من غير أي ضغطة. */
  const MSGOUT='csh_msg_outbox_v1';
  const obRead=()=>{ try{ const a=JSON.parse(localStorage.getItem(MSGOUT)||'[]'); return Array.isArray(a)?a:[] }catch(_){ return [] } };
  const obWrite=a=>{ try{ localStorage.setItem(MSGOUT, JSON.stringify(a.slice(-60))) }catch(_){} };
  let obBusy=false;
  async function flushOutbox(){
    if(obBusy || navigator.onLine===false) return 0;
    const q=obRead(); if(!q.length) return 0;
    obBusy=true; const left=[]; let sent=0;
    try{
      for(const it of q){
        try{
          const f=await firestore();
          await f.addDoc(f.collection(f.db,'trainees',it.tid,'messages'), it.msg);
          sent++;
          if(it.notify) pushNotify(it.tid, it.msg && it.msg.text);
          else notifyCoach(it.tid, it.msg && it.msg.text);
        }catch(_){ left.push(it) }
      }
      obWrite(left);
      if(sent) status('اتبعثت '+sent+' رسالة كانت مستنية النت', true);
    } finally { obBusy=false }
    return sent;
  }
  window.__cshFlushMsgOutbox=flushOutbox;
  addEventListener('online',()=>{ setTimeout(()=>{ flushOutbox().catch(()=>{}) },1200) });
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') flushOutbox().catch(()=>{}) });
  setInterval(()=>{ try{ if(navigator.onLine!==false && obRead().length) flushOutbox().catch(()=>{}) }catch(_){} },45000);

  async function syncMessage(message){
    if(!activeTid) return false;
    try { const f=await firestore(); const remote={...message}; await f.addDoc(f.collection(f.db,'trainees',activeTid,'messages'), remote); status('تمت مزامنة الرسالة مع Firestore', true); return true; }
    catch(_){
      const q=obRead(); q.push({tid:activeTid, msg:{...message}, notify:!traineeMode, at:Date.now()}); obWrite(q);
      status('الرسالة محفوظة على الجهاز — هتتبعت لوحدها أول ما النت يرجع', false);
      return false;
    }
  }
  async function sendMessage(text){
    text = String(text||'').trim(); if(!text) return;
    if(!traineeMode && !activeTid){ status('اختار متدرب من القائمة الأول',false); return; }
    const m={text,from:role,createdAt:Date.now(),id:crypto.randomUUID ? crypto.randomUUID() : String(Date.now())};
    const rows=messages(); rows.push(m); write(key('chat',activeTid),rows); renderMessages();
    const ok=await syncMessage(m);
    if(ok){ if(traineeMode) notifyCoach(activeTid, text); else pushNotify(activeTid, text); }
  }
  function audioDataUrl(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob)})}
  async function sendAudio(blob,duration){
    if(!activeTid)return;
    const id=crypto.randomUUID?crypto.randomUUID():String(Date.now());
    let data='';
    try{data=await audioDataUrl(blob)}catch(_){}
    if(!data){status('تعذر حفظ الرسالة الصوتية',false);return}
    if(data.length>850000){status('الرسالة الصوتية طويلة؛ سجّل رسالة أقصر (حتى دقيقة)',false);return}
    const m={type:'audio',from:role,createdAt:Date.now(),id,duration:Math.round(duration),audioData:data};
    const rows=messages();rows.push(m);write(key('chat',activeTid),rows);renderMessages();await syncMessage(m);
  }
  async function deleteMessage(index){
    const rows=messages(), message=rows[index]; if(!message) return;
    if(!confirm('تمسح الرسالة؟')) return;
    rows.splice(index,1); write(key('chat',activeTid),rows); renderMessages();
    if(activeTid && message.id){
      try { const f=await firestore(); await f.deleteDoc(f.doc(f.db,'trainees',activeTid,'messages',message.id)); status('تم حذف الرسالة من Firestore',true); }
      catch(_) { status('تم حذفها محليًا؛ تعذر حذف النسخة السحابية',false); }
    }
  }
  async function syncSupplements(){
    if(!activeTid) return;
    try { const f=await firestore(); await f.setDoc(f.doc(f.db,'trainees',activeTid),{supplements:suppRows(),supplementsUpdatedAt:Date.now()},{merge:true}); status('تمت مزامنة المكملات مع Firestore', true); } catch(_){ status('المكملات محفوظة محليًا وستتزامن بعد ضبط Rules', false); }
  }
  function addSupplement(){
    const name=prompt('اسم المكمل؟'); if(!name||!name.trim()) return;
    const dose=prompt('الجرعة أو الوصف؟','حسب توجيه الكابتن') || '';
    let time=(prompt('الموعد بصيغة 24 ساعة مثل 21:30 (اختياري)؟','')||'').trim();
    const m=time.match(/^(\d{1,2})[:.](\d{2})$/); time=m&&+m[1]<24&&+m[2]<60?String(+m[1]).padStart(2,'0')+':'+m[2]:'';
    const rows=suppRows(); rows.push({name:name.trim(),dose,time,remind:false,log:{},createdAt:Date.now()}); saveSupps(rows);
  }
  async function toggleRemind(i){
    const rows=suppRows(), x=rows[i]; if(!x) return;
    if(!x.time){ status('حدد موعد للمكمل الأول (مثلًا 21:30) عشان التذكير يشتغل',false); return; }
    if(!x.remind){
      if(!('Notification' in window)){ status('المتصفح لا يدعم الإشعارات',false); return; }
      const perm=Notification.permission==='granted'?'granted':await Notification.requestPermission();
      if(perm!=='granted'){ status('لازم تسمح بالإشعارات عشان التذكير يشتغل',false); return; }
    }
    x.remind=!x.remind; saveSupps(rows); status(x.remind?'التذكير متفعّل — بييجي في ميعاده والتطبيق في الخلفية، ولو الميعاد فات والتطبيق كان مقفول هتلاقي تنبيه أول ما تفتح':'تم إيقاف التذكير',x.remind);
  }
  function coachTrainees(){
    const clients=read('csh_clients_v1',[]), links=read('csh_online_links_v1',{});
    return clients.map(c=>({name:c.name||'متدرب بدون اسم',tid:links[c.id]&&links[c.id].tid||''}));
  }
  function coachSelector(){
    const rows=coachTrainees();
    return rows.length ? '<label class="csh-tid-label">اختار المتدرب<select id="cshTraineeSelect"><option value="">اختار اسم المتدرب…</option>'+rows.map(x=>'<option value="'+esc(x.tid)+'" data-has-link="'+(x.tid?'1':'0')+'"'+(x.tid===activeTid?' selected':'')+(x.tid?'':' disabled')+'>'+esc(x.name)+(x.tid?'':' — مش مربوط أونلاين')+'</option>').join('')+'</select></label><small class="csh-picker-hint">اختار الاسم من القائمة. المتدرب غير المرتبط أونلاين يحتاج ربطه أولًا من قسم «المتدربين أونلاين».</small>' : '<div class="csh-empty">مفيش متدربين مضافين لسه.</div>';
  }
  function selectedTraineeName(){return coachTrainees().find(x=>x.tid===activeTid)?.name||'المتدرب'}
  function open(){
    try{if(traineeMode&&window.CSHT)window.CSHT('chat','open')}catch(_){}
    cancelChatCleanup(activeTid);
    const old=document.getElementById('cshFeaturesModal'); if(old){old.hidden=false;return;}
    const modal=document.createElement('div'); modal.id='cshFeaturesModal'; modal.innerHTML=`<div class="csh-feature-backdrop" data-close-feature></div><section class="csh-feature-panel" role="dialog" aria-modal="true" aria-labelledby="cshFeatureTitle"><button class="csh-feature-close" type="button" data-close-feature>×</button><h2 id="cshFeatureTitle">${traineeMode?'تواصلك مع الكابتن':'شات '+esc(selectedTraineeName())}</h2>${traineeMode?'':'<div class="csh-trainee-picker">'+coachSelector()+'</div>'}<div class="csh-feature-tabs"><button class="active" data-ftab="chat">💬 الشات</button><button data-ftab="supp">💊 المكملات</button></div><div id="cshFeatureStatus" class="csh-feature-status">${traineeMode?'رسايلك بتوصل للكابتن — ولو النت قطع بتتحفظ وتتبعت لوحدها لما يرجع':'اختار متدرب من القائمة عشان تبدأ'}</div><div id="cshFeatureChat"><div id="cshMessages" class="csh-messages"></div><div id="cshDraftPreview" class="csh-chat-preview" aria-live="polite"><span>المعاينة هتظهر هنا أثناء الكتابة</span></div><form id="cshChatForm" class="csh-chat-form"><textarea id="cshChatInput" dir="rtl" rows="3" maxlength="600" placeholder="اكتب رسالتك هنا…" autocomplete="off" spellcheck="true"></textarea><button id="cshRecordAudio" class="csh-audio-btn" type="button" title="تسجيل رسالة صوتية">🎙 تسجيل</button><button class="btn primary" type="submit">إرسال</button></form></div><div id="cshFeatureSupp" hidden><div id="cshSupplements"></div><button type="button" class="btn primary" id="cshAddSupp">＋ إضافة مكمل</button></div></section>`;
    document.body.appendChild(modal); renderMessages(); renderSupplements();
    const picker=modal.querySelector('#cshTraineeSelect');
    if(picker) picker.addEventListener('change',()=>{
      const option=picker.options[picker.selectedIndex];
      activeTid=picker.value.trim();
      if(activeTid) localStorage.setItem('csh_active_trainee',activeTid);
      renderMessages(); renderSupplements(); loadRemoteSupplements();
      const title=modal.querySelector('#cshFeatureTitle'); if(title&&!traineeMode) title.textContent='شات '+selectedTraineeName();
      status(activeTid?'تم اختيار المتدرب — تقدر تستقبل وتبعت رسائل دلوقتي':'اختار متدرب من القائمة',!!activeTid);
      if(activeTid) listenRemote();
    });
    modal.addEventListener('click', e=>{
      if(e.target.closest('[data-close-feature]')){modal.hidden=true;scheduleChatCleanup(activeTid)}
      const tab=e.target.closest('[data-ftab]'); if(tab){modal.querySelectorAll('[data-ftab]').forEach(x=>x.classList.toggle('active',x===tab)); document.getElementById('cshFeatureChat').hidden=tab.dataset.ftab!=='chat'; document.getElementById('cshFeatureSupp').hidden=tab.dataset.ftab!=='supp';}
      const done=e.target.closest('[data-supp-done]'); if(done){const rows=suppRows();const x=rows[Number(done.dataset.suppDone)];if(x){const k=dayKey();if(x.log[k])delete x.log[k];else x.log[k]=true;saveSupps(rows);}}
      const rem=e.target.closest('[data-supp-remind]'); if(rem){toggleRemind(Number(rem.dataset.suppRemind));}
      const del=e.target.closest('[data-supp-del]'); if(del){if(confirm('تمسح المكمل؟')){const rows=suppRows();rows.splice(Number(del.dataset.suppDel),1);saveSupps(rows);}}
      const msgDel=e.target.closest('[data-msg-del]'); if(msgDel){deleteMessage(Number(msgDel.dataset.msgDel));}
      if(e.target.id==='cshAddSupp')addSupplement();
    });
    const chatInput=modal.querySelector('#cshChatInput');
    const draftPreview=modal.querySelector('#cshDraftPreview');
    chatInput.addEventListener('input',()=>{const value=chatInput.value;draftPreview.innerHTML=value?esc(value):'<span>المعاينة هتظهر هنا أثناء الكتابة</span>';});
    modal.querySelector('#cshChatForm').addEventListener('submit',e=>{e.preventDefault();const input=modal.querySelector('#cshChatInput');sendMessage(input.value);input.value='';draftPreview.innerHTML='<span>المعاينة هتظهر هنا أثناء الكتابة</span>';input.focus();});
    let recorder=null,audioChunks=[],audioStarted=0;
    const audioBtn=modal.querySelector('#cshRecordAudio');
    audioBtn.addEventListener('click',async()=>{
      if(recorder&&recorder.state==='recording'){recorder.stop();audioBtn.textContent='جاري الحفظ…';audioBtn.disabled=true;return}
      if(!activeTid){status('اختار متدرب الأول قبل التسجيل',false);return}
      if(!navigator.mediaDevices||!window.MediaRecorder){status('المتصفح لا يدعم تسجيل الصوت',false);return}
      try{
        const stream=await navigator.mediaDevices.getUserMedia({audio:true});
        const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t))||'';
        audioChunks=[];audioStarted=Date.now();recorder=new MediaRecorder(stream,mime?{mimeType:mime,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000});
        recorder.ondataavailable=e=>{if(e.data&&e.data.size)audioChunks.push(e.data)};
        recorder.onstop=async()=>{clearTimeout(window.__cshAT);stream.getTracks().forEach(t=>t.stop());const blob=new Blob(audioChunks,{type:mime||'audio/webm'});const duration=(Date.now()-audioStarted)/1000;recorder=null;audioBtn.disabled=false;audioBtn.classList.remove('recording');audioBtn.textContent='🎙 تسجيل';await sendAudio(blob,duration)};
        recorder.start();window.__cshAT=setTimeout(()=>{if(recorder&&recorder.state==='recording'){audioBtn.textContent='جاري الحفظ…';audioBtn.disabled=true;recorder.stop()}},60000);audioBtn.textContent='⏹ إيقاف التسجيل';audioBtn.classList.add('recording');status('جاري التسجيل… اضغط إيقاف عند الانتهاء (حد أقصى دقيقة)',true);
      }catch(_){status('اسمح للمتصفح باستخدام الميكروفون عشان تسجل رسالة صوتية',false)}
    });
    if(activeTid){ listenRemote(); loadRemoteSupplements(); }
  }
  async function listenRemote(){
    if(!activeTid) return;
    try { const f=await firestore(); if(unsub)unsub(); const q=f.query(f.collection(f.db,'trainees',activeTid,'messages'),f.orderBy('createdAt','asc'),f.limit(100)); unsub=f.onSnapshot(q,snap=>{const remote=snap.docs.map(d=>({id:d.id,...d.data()}));if(remote.length){write(key('chat',activeTid),remote);renderMessages();status('الشات متصل بـ Firestore',true);}}); } catch(_){ status('الشات المحلي يعمل؛ تعذر الاتصال بـ Firestore',false); }
  }
  function install(){
    if(document.getElementById('cshFeaturesBtn'))return;
    const style=document.createElement('style'); style.textContent='.csh-feature-launch{position:fixed;left:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 134px);z-index:9988;border:1px solid #765b2b;background:#e2b04e;color:#1a1405;border-radius:99px;padding:10px 14px;font:700 13px Cairo,system-ui;box-shadow:0 6px 20px #0008}.csh-feature-launch:hover{filter:brightness(1.08)}#cshFeaturesModal{--pn-bg:#111a28;--pn-fg:#f4f6fb;--pn-bd:#344c70;--pn-title:#f0cc87;--pn-mut:#b4c2d6;--pn-card:#172437;--pn-cardbd:#304666;--pn-field:#0b111a;--pn-fieldfg:#fff;--pn-fieldbd:#4a6388;--pn-acc:#e2b86a;--pn-good:#77dca8;--pn-danger:#ffb2b2;--pn-donebg:#1c5b43;--pn-donefg:#e8fff3;--pn-donebd:#5fc995;--pn-mine:#3b2e16;--pn-minebd:#876a32;--pn-tabbg:#0b111a;--pn-tabfg:#cbd5e4;--pn-tabbd:#334b70;--pn-dash:#50698d;--pn-empty:#a3b3c8;--pn-ph:#93a3b8;--pn-msgs:#0e1623;--pn-minifg:#e6edf7;--pn-minibg:#1d2c44;--pn-minibd:#50698d;--pn-rec-bg:#4a1f26;--pn-rec-fg:#ffd5d5;--pn-rec-bd:#d95757;position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:16px}html[data-theme=light] #cshFeaturesModal{--pn-bg:#f7ead8;--pn-fg:#3b2108;--pn-bd:#c9a878;--pn-title:#7a4e0c;--pn-mut:#6b5337;--pn-card:#fffaf1;--pn-cardbd:#d9bf94;--pn-field:#ffffff;--pn-fieldfg:#2a1a08;--pn-fieldbd:#b99a66;--pn-acc:#8a5b12;--pn-good:#17724a;--pn-danger:#b42323;--pn-donebg:#dcf3e6;--pn-donefg:#14532d;--pn-donebd:#4fb585;--pn-mine:#fff0cf;--pn-minebd:#d9b45f;--pn-tabbg:#fffaf1;--pn-tabfg:#3b2108;--pn-tabbd:#d9bf94;--pn-dash:#b99a66;--pn-empty:#7a6548;--pn-ph:#7a6548;--pn-msgs:#fffaf1;--pn-minifg:#3b2108;--pn-minibg:#fff3dc;--pn-minibd:#c9a878;--pn-rec-bg:#ffe0e0;--pn-rec-fg:#9b2020;--pn-rec-bd:#d95757}#cshFeaturesModal[hidden]{display:none}.csh-feature-backdrop{position:absolute;inset:0;background:#000b}.csh-feature-panel{position:relative;width:min(100%,560px);max-height:min(760px,92vh);overflow:auto;background:var(--pn-bg);color:var(--pn-fg);border:1px solid var(--pn-bd);border-radius:22px;padding:20px;direction:rtl;box-shadow:0 18px 50px #0006}.csh-feature-panel h2{margin:0 0 12px;color:var(--pn-title)}.csh-trainee-picker{padding:10px 0 2px}.csh-tid-label{display:grid;gap:5px;font-size:12px;color:var(--pn-mut)}.csh-tid-label select{width:100%;background:var(--pn-field);border:1px solid var(--pn-fieldbd);color:var(--pn-fieldfg);border-radius:12px;padding:10px;direction:rtl}.csh-tid-label option:disabled{color:var(--pn-empty)}.csh-picker-hint{display:block;color:var(--pn-mut);font-size:10px;margin-top:6px}.csh-feature-close{position:absolute;left:13px;top:10px;border:0;background:none;color:var(--pn-acc);font-size:28px}.csh-id-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:8px 10px;margin-bottom:10px;border:1px dashed var(--pn-dash);border-radius:12px;font-size:11px;color:var(--pn-mut)}.csh-id-row code{unicode-bidi:isolate;direction:rtl;color:var(--pn-title);word-break:break-all}.csh-feature-tabs{display:flex;gap:8px;margin:14px 0}.csh-feature-tabs button{flex:1;padding:10px;border:1px solid var(--pn-tabbd);border-radius:12px;background:var(--pn-tabbg);color:var(--pn-tabfg)}.csh-feature-tabs button.active{background:#e2b04e;color:#17130c;border-color:#c99535;font-weight:800}.csh-feature-status{font-size:11px;color:var(--pn-mut);margin:8px 0}.csh-feature-status.good{color:var(--pn-good)}.csh-messages{display:grid;gap:8px;min-height:180px;max-height:360px;overflow:auto;padding:6px;background:var(--pn-msgs);border:1px solid var(--pn-cardbd);border-radius:12px}.csh-chat-preview{min-height:42px;margin-top:8px;padding:10px 12px;border:1px dashed var(--pn-dash);border-radius:12px;background:var(--pn-field);color:var(--pn-fieldfg);direction:rtl;unicode-bidi:plaintext;text-align:right;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;line-height:1.8}.csh-chat-preview span{color:var(--pn-ph);font-size:11px}.csh-msg{display:grid;gap:2px;max-width:84%;padding:9px 11px;border:1px solid var(--pn-cardbd);border-radius:14px;background:var(--pn-card);color:var(--pn-fg);justify-self:start;direction:rtl;text-align:right}.csh-msg.mine{justify-self:end;background:var(--pn-mine);border-color:var(--pn-minebd)}.csh-msg b{font-size:11px;color:var(--pn-title)}.csh-msg span{font-size:13px;white-space:pre-wrap;word-break:normal;overflow-wrap:anywhere;letter-spacing:normal;word-spacing:normal;unicode-bidi:isolate;direction:rtl}.csh-msg small{font-size:10px;color:var(--pn-mut)}.csh-delete-msg{border:0;background:none;color:var(--pn-danger);font:inherit;font-size:10px;cursor:pointer}.csh-empty{text-align:center;color:var(--pn-empty);padding:35px 10px}.csh-chat-form{display:flex;gap:9px;align-items:stretch;margin-top:10px}.csh-chat-form input,.csh-tid-label input{flex:1;min-width:0;background:var(--pn-field);border:1px solid var(--pn-fieldbd);color:var(--pn-fieldfg);border-radius:12px;padding:10px;direction:rtl;text-align:right;letter-spacing:normal;word-spacing:normal}.csh-tid-label+.csh-mini{margin-top:7px}.csh-supp{display:flex;align-items:center;gap:7px;margin:8px 0;padding:10px;border:1px solid var(--pn-cardbd);background:var(--pn-card);color:var(--pn-fg);border-radius:13px}.csh-supp>div{flex:1;min-width:0}.csh-supp b,.csh-supp small{display:block}.csh-supp b{color:var(--pn-fg)}.csh-supp small{font-size:11px;color:var(--pn-mut)}.csh-mini{border:1px solid var(--pn-minibd);background:var(--pn-minibg);color:var(--pn-minifg);border-radius:9px;padding:7px 9px;font:inherit;font-size:11px}.csh-mini.done{background:var(--pn-donebg);color:var(--pn-donefg);border-color:var(--pn-donebd)}.csh-mini.danger{color:var(--pn-danger)}.csh-feature-panel .btn{margin-top:12px;width:100%}#cshFeaturesModal #cshChatInput{display:block;flex:1;min-height:78px;resize:vertical;background:var(--pn-field)!important;color:var(--pn-fieldfg)!important;border:2px solid var(--pn-fieldbd)!important;border-radius:12px;padding:12px 13px;font:16px/1.8 Cairo,system-ui,sans-serif;direction:rtl!important;unicode-bidi:plaintext!important;text-align:right!important;writing-mode:horizontal-tb!important;letter-spacing:normal!important;word-spacing:normal!important;outline:none}#cshFeaturesModal #cshChatInput:focus{border-color:#c18c2e!important;box-shadow:0 0 0 3px #e2b04e44}#cshFeaturesModal #cshChatInput::placeholder{color:var(--pn-ph);opacity:1}#cshFeaturesModal .csh-chat-form .btn{align-self:stretch;width:auto;margin-top:0;padding:10px 18px}#cshFeaturesModal .csh-audio-btn{align-self:stretch;border:2px solid var(--pn-fieldbd);border-radius:12px;background:var(--pn-minibg);color:var(--pn-minifg);font:700 12px Cairo,system-ui,sans-serif;padding:8px 12px;white-space:nowrap;cursor:pointer}#cshFeaturesModal .csh-audio-btn:hover{border-color:#c18c2e}#cshFeaturesModal .csh-audio-btn.recording{background:var(--pn-rec-bg);border-color:var(--pn-rec-bd);color:var(--pn-rec-fg)}#cshFeaturesModal .csh-audio-message{display:grid;gap:5px}#cshFeaturesModal .csh-audio-message audio{width:min(280px,100%);height:38px}@media(max-width:560px){.csh-feature-launch{left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 130px);font-size:12px}}'; document.head.appendChild(style);
    const b=document.createElement('button');b.id='cshFeaturesBtn';b.className='csh-feature-launch';b.type='button';b.textContent=traineeMode?'💬 الشات والمكملات':'💬 متابعة المتدربين';b.addEventListener('click',open);document.body.appendChild(b);
    window.addEventListener('csh:push-ready',registerToken); if(window.CSHPush&&CSHPush.getToken())registerToken();
  }
  window.CSHFeatures={open,sendMessage,registerToken};
  /* ===== تنظيف هيدر المتدرب: زرار البدء كبير + باقي الأدوات في شبكة مرتبة بأسماء ===== */
  function tidyHeader(){
    if(!traineeMode) return;
    var S='html:root:root body header #cshTopActions';
    var T=[S+' #ciFab',S+' #cshAiFab',S+' #cshSocialBtn',S+' #cshFeaturesBtn',S+' .csh-followup-icon',S+' #cshAudioToggle',S+' #cshSafetyToggle',S+' #lng',S+' #thm',S+' #inst:not(.hidden)'];
    var css=
    'html:root:root body header{grid-template-areas:"logo main clock" "tools tools tools" "stat stat stat"!important}'+
    'html:root:root body header .hrow .hbtns:empty{display:none!important}'+
    'html:root:root body header .hrow .hbtns:not(:empty){grid-area:auto!important;grid-column:1/-1!important;justify-self:end!important}'+
    S+'{grid-area:tools!important;justify-self:stretch!important;width:100%!important;max-width:none!important;min-width:0!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important;margin:0!important;padding:0!important;overflow:visible!important}'+
    S+' #goFab{grid-column:1/-1!important;order:-1!important;position:relative!important;inset:auto!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;width:100%!important;height:54px!important;margin:0!important;padding:0 16px!important;border-radius:18px!important;font:800 18px Cairo,system-ui,sans-serif!important;box-shadow:0 6px 16px rgba(0,0,0,.28)!important}'+
    S+' #cshAudioTools,'+S+' #cshSafetyTools{position:relative!important;display:block!important;width:100%!important;min-width:0!important;margin:0!important}'+
    T.join(',')+'{position:relative!important;inset:auto!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;height:58px!important;min-height:58px!important;margin:0!important;padding:4px 2px!important;border-radius:16px!important;border:1px solid rgba(226,176,78,.4)!important;background:rgba(255,255,255,.1)!important;color:#f6e7cf!important;font-size:22px!important;line-height:1!important;box-shadow:none!important;opacity:1!important;transform:none!important;white-space:nowrap!important;cursor:pointer}'+
    T.join('::after,')+'::after{content:attr(data-lbl);font:700 11px/1.1 Cairo,system-ui,sans-serif;color:#ecd7b3;max-width:100%;overflow:hidden;text-overflow:ellipsis}'+
    S+' #lng,'+S+' #thm{font-size:16px!important}'+
    S+' #inst:not(.hidden){font-size:0!important}'+
    S+' #inst:not(.hidden)::before{content:"📲"!important;font-size:22px!important;line-height:1!important}'+
    S+' #ciFab[hidden]{display:none!important}'+
    S+' #ciFab{order:1}'+S+' #cshFeaturesBtn,'+S+' .csh-followup-icon{order:2}'+S+' #cshAiFab{order:3}'+S+' #cshSocialBtn{order:4}'+
    S+' #cshAudioTools{order:5}'+S+' #cshSafetyTools{order:6}'+S+' #lng{order:7}'+S+' #thm{order:8}'+S+' #inst{order:9}'+
    'html:root body #uiTop .qk{display:none!important}'+
    "html:root:root:root body header #cshTopActions{display:flex!important;flex-wrap:wrap!important}html:root:root:root body header #cshTopActions::before{content:\"\"!important;order:5;flex:0 0 100%;height:0;margin-top:-8px}html:root:root:root body header #cshTopActions #goFab{flex:0 0 100%!important}html:root:root:root body header #cshTopActions #ciFab,html:root:root:root body header #cshTopActions #cshAiFab,html:root:root:root body header #cshTopActions #cshSocialBtn,html:root:root:root body header #cshTopActions #cshFeaturesBtn{flex:1 1 0!important;width:auto!important;height:60px!important;font-size:0!important}html:root:root:root body header #cshTopActions #cshAudioTools,html:root:root:root body header #cshTopActions #cshSafetyTools{flex:1 1 0!important;width:auto!important}html:root:root:root body header #cshTopActions #lng,html:root:root:root body header #cshTopActions #thm{flex:1 1 0!important;width:auto!important}html:root:root:root body header #cshTopActions #cshAudioToggle,html:root:root:root body header #cshTopActions #lng,html:root:root:root body header #cshTopActions #thm{flex-direction:row!important;gap:7px!important;height:44px!important;min-height:44px!important;font-size:0!important}html:root:root:root body header #cshTopActions #cshAudioTools{order:6!important}html:root:root:root body header #cshTopActions #lng{order:7!important}html:root:root:root body header #cshTopActions #thm{order:8!important}html:root:root:root body header #cshTopActions #ciFab>svg,html:root:root:root body header #cshTopActions #ciFab>img,html:root:root:root body header #cshTopActions #cshFeaturesBtn>svg,html:root:root:root body header #cshTopActions #cshFeaturesBtn>img,html:root:root:root body header #cshTopActions #cshAiFab>svg,html:root:root:root body header #cshTopActions #cshAiFab>img,html:root:root:root body header #cshTopActions #cshSocialBtn>svg,html:root:root:root body header #cshTopActions #cshSocialBtn>img,html:root:root:root body header #cshTopActions #cshAudioToggle>svg,html:root:root:root body header #cshTopActions #cshAudioToggle>img,html:root:root:root body header #cshTopActions #lng>svg,html:root:root:root body header #cshTopActions #lng>img,html:root:root:root body header #cshTopActions #thm>svg,html:root:root:root body header #cshTopActions #thm>img{display:none!important}html:root:root:root body header #cshTopActions #ciFab::before{content:\"\"!important;display:block!important;flex:none;width:20px;height:20px;background:#ffc27a!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M3%2012h4l2-6%204%2012%202-6h6%27/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M3%2012h4l2-6%204%2012%202-6h6%27/%3E%3C/svg%3E\") center/contain no-repeat}html:root:root:root body header #cshTopActions #cshFeaturesBtn::before{content:\"\"!important;display:block!important;flex:none;width:20px;height:20px;background:#ffc27a!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M4%205h16v11H9l-5%204z%27/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M4%205h16v11H9l-5%204z%27/%3E%3C/svg%3E\") center/contain no-repeat}html:root:root:root body header #cshTopActions #cshAiFab::before{content:\"\"!important;display:block!important;flex:none;width:20px;height:20px;background:#ffc27a!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Crect%20x%3D%274%27%20y%3D%278%27%20width%3D%2716%27%20height%3D%2711%27%20rx%3D%273%27/%3E%3Cpath%20d%3D%27M12%208V4M9%2013h.01M15%2013h.01M9%2016h6%27/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Crect%20x%3D%274%27%20y%3D%278%27%20width%3D%2716%27%20height%3D%2711%27%20rx%3D%273%27/%3E%3Cpath%20d%3D%27M12%208V4M9%2013h.01M15%2013h.01M9%2016h6%27/%3E%3C/svg%3E\") center/contain no-repeat}html:root:root:root body header #cshTopActions #cshSocialBtn::before{content:\"\"!important;display:block!important;flex:none;width:20px;height:20px;background:#ffc27a!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M8%204h8v6a4%204%200%200%201-8%200zM8%206H4v1a4%204%200%200%200%204%204M16%206h4v1a4%204%200%200%201-4%204M12%2014v4M8%2020h8%27/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M8%204h8v6a4%204%200%200%201-8%200zM8%206H4v1a4%204%200%200%200%204%204M16%206h4v1a4%204%200%200%201-4%204M12%2014v4M8%2020h8%27/%3E%3C/svg%3E\") center/contain no-repeat}html:root:root:root body header #cshTopActions #cshAudioToggle::before{content:\"\"!important;display:block!important;flex:none;width:18px;height:18px;background:#ffc27a!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M4%209h4l5-4v14l-5-4H4zM16%209a4%204%200%200%201%200%206M19%206a8%208%200%200%201%200%2012%27/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M4%209h4l5-4v14l-5-4H4zM16%209a4%204%200%200%201%200%206M19%206a8%208%200%200%201%200%2012%27/%3E%3C/svg%3E\") center/contain no-repeat}html:root:root:root body header #cshTopActions #lng::before{content:\"\"!important;display:block!important;flex:none;width:18px;height:18px;background:#ffc27a!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Ccircle%20cx%3D%2712%27%20cy%3D%2712%27%20r%3D%279%27/%3E%3Cpath%20d%3D%27M3%2012h18M12%203c3%203%203%2015%200%2018M12%203c-3%203-3%2015%200%2018%27/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Ccircle%20cx%3D%2712%27%20cy%3D%2712%27%20r%3D%279%27/%3E%3Cpath%20d%3D%27M3%2012h18M12%203c3%203%203%2015%200%2018M12%203c-3%203-3%2015%200%2018%27/%3E%3C/svg%3E\") center/contain no-repeat}html:root:root:root body header #cshTopActions #thm::before{content:\"\"!important;display:block!important;flex:none;width:18px;height:18px;background:#ffc27a!important;-webkit-mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M20%2014.5A8.5%208.5%200%201%201%209.5%204a7%207%200%200%200%2010.5%2010.5z%27/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27black%27%20stroke-width%3D%271.5%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%3Cpath%20d%3D%27M20%2014.5A8.5%208.5%200%201%201%209.5%204a7%207%200%200%200%2010.5%2010.5z%27/%3E%3C/svg%3E\") center/contain no-repeat}html:root:root:root body header #cshTopActions button>span:has(>svg){display:none!important}html:root:root:root body header #cshTopActions #ciFab,html:root:root:root body header #cshTopActions #cshAiFab,html:root:root:root body header #cshTopActions #cshSocialBtn,html:root:root:root body header #cshTopActions #cshFeaturesBtn{gap:5px!important;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.06))!important;border-color:rgba(226,176,78,.32)!important}html:root:root:root body header #cshTopActions button::after{line-height:1.25!important;letter-spacing:0!important;overflow:visible!important;text-overflow:clip!important;white-space:nowrap!important}";
    /* تصغير تبويب الأزرار وأيقوناته */
    var R='html:root:root:root:root body header #cshTopActions';
    var ids=function(a,x){return a.map(function(i){return R+' #'+i+(x||'')}).join(',')};
    css+=R+'{gap:6px!important}'+
      R+' #goFab{height:44px!important;min-height:44px!important;font-size:15px!important;border-radius:14px!important}'+
      ids(['ciFab','cshAiFab','cshSocialBtn','cshFeaturesBtn'])+'{height:46px!important;min-height:46px!important;gap:3px!important;border-radius:12px!important;padding:3px 2px!important}'+
      ids(['cshAudioToggle','lng','thm'])+'{height:34px!important;min-height:34px!important;gap:5px!important;border-radius:11px!important;padding:2px!important}'+
      ids(['ciFab','cshAiFab','cshSocialBtn','cshFeaturesBtn','cshAudioToggle','lng','thm'],'::before')+'{width:16px!important;height:16px!important}'+
      ids(['ciFab','cshAiFab','cshSocialBtn','cshFeaturesBtn','cshAudioToggle','lng','thm'],'::after')+'{font-size:10px!important}';
    var st=document.getElementById('csh-header-clean-v1');
    if(!st){st=document.createElement('style');st.id='csh-header-clean-v1';st.textContent=css;document.body.appendChild(st)}
    var LB={ciFab:'تقييم اليوم',cshAiFab:'المساعد',cshSocialBtn:'الترتيب',cshFeaturesBtn:'الشات',cshSafetyToggle:'الحماية',cshAudioToggle:'الصوت',thm:'الوضع',inst:'تثبيت'};
    function fix(){
      var d=document.getElementById('cshTopActions'); if(!d) return;
      ['lng','thm','inst'].forEach(function(id){var b=document.getElementById(id);if(b&&b.parentNode!==d)d.appendChild(b)});
      Object.keys(LB).forEach(function(id){var b=document.getElementById(id);var t=LB[id]+(document.body.classList.contains('csh-trial')&&/^csh(AiFab|SocialBtn|FeaturesBtn)$/.test(id)?' 🔒':'');if(b&&b.getAttribute('data-lbl')!==t)b.setAttribute('data-lbl',t)});
    }
    function lang(){var b=document.getElementById('lng');if(!b)return;var t=b.textContent.indexOf('عربي')>-1?'عربي':'English';if(b.getAttribute('data-lbl')!==t)b.setAttribute('data-lbl',t)}
    var f0=fix;fix=function(){f0();lang()};
    fix();
    var pend=false;
    new MutationObserver(function(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;fix()})}).observe(document.body,{childList:true,subtree:true});
    [400,1500,4000].forEach(function(t){setTimeout(fix,t)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tidyHeader);else tidyHeader();
  runChatCleanup();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();

try{import('./csh-reminder-plan-v1.js')}catch(e){}

try{import('./csh-how-full-v2.js')}catch(e){}
