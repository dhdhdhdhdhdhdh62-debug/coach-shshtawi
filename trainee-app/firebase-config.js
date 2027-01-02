/* إعداد Firebase للواجهة العامة — لا يحتوي على مفاتيح خادم سرية. */
const firebaseConfig = {
  apiKey: "AIzaSyAehRoeNAtfMpwiqcePoIWG5snBj-DBzOQ",
  authDomain: "coach-shshtawy.firebaseapp.com",
  projectId: "coach-shshtawy",
  storageBucket: "coach-shshtawy.firebasestorage.app",
  messagingSenderId: "770758423675",
  appId: "1:770758423675:web:75903a4bec473b35b11ede"
};

// الاسمان مدعومان لأن النسخ الحالية من الصفحتين تستخدم FIREBASE_CONFIG.
window.firebaseConfig = firebaseConfig;
window.FIREBASE_CONFIG = firebaseConfig;
window.CSH_VAPID_KEY = 'BPLB9skhXt8u3EVNPMF64z49I77VdUVfuNDtqQ3u84kzMcx5qKRU4Or-wzZJVN_ozh4oXCHDhL0zkdVTpOXMynM';

/* Firestore بكاش دائم (IndexedDB): القراءة والكتابة تشتغل أوفلاين وتتزامن لما النت يرجع.
   كل الملفات لازم تنادي cshDb بدل getFirestore عشان أول استدعاء هو اللي يفعّل الكاش. */
(function(){
  const cache=new WeakMap();
  window.cshDb=function(Fs,app){
    if(cache.has(app))return cache.get(app);
    let db;
    try{
      db=Fs.initializeFirestore(app,{localCache:Fs.persistentLocalCache({tabManager:Fs.persistentMultipleTabManager()})});
    }catch(e){
      db=Fs.getFirestore(app);
    }
    cache.set(app,db);
    return db;
  };
})();

/* التحديث في الخلفية من غير إعادة تحميل:
   بنقارن رقم نسخة الصفحة (__CSH_BUILD) برقم version.json. لو فيه نسخة أحدث، بنطلب من
   عامل الخدمة ينزّلها في الكاش بهدوء — من غير ما الصفحة اللي المستخدم واقف عليها تتبني
   من الأول. النسخة الجديدة بتخدم أول تنقّل طبيعي أو أول فتحة جديدة للتطبيق.
   السبب: إعادة التحميل التلقائية كانت بتضيّع اللي المستخدم بيكتبه في التسجيل، وبترجّعه
   لأول خطوة، وكانت بتعمل كذا لفة تحميل ورا بعض على نفس الصفحة. */
(function () {
  var VURL = '../version.json', KEY = 'csh_build_seen';
  /* تخزين دائم: من غير كده أندرويد ممكن يمسح كاش التطبيق عند نقص مساحة الجهاز */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { }); } catch (e) { }
  /* تنزيل الصفحة الجديدة في الكاش من غير مسح كاش ومن غير إلغاء تسجيل العامل:
     مسح الكاش كان بيضيّع نسخة الأوفلاين، وإلغاء التسجيل كان بيلغي اشتراك الإشعارات كمان. */
  function askSw(type, ms) {
    return new Promise(function (res) {
      try {
        if (!navigator.serviceWorker || !navigator.serviceWorker.ready) return res(false);
        navigator.serviceWorker.ready.then(function (reg) {
          var sw = navigator.serviceWorker.controller || (reg && reg.active);
          if (!sw) return res(false);
          var done = false, ch = null;
          try { ch = new MessageChannel() } catch (e) { return res(false) }
          ch.port1.onmessage = function (e) { if (done) return; done = true; res(!!(e.data && e.data.ok)) };
          try { sw.postMessage({ type: type }, [ch.port2]) } catch (e) { return res(false) }
          setTimeout(function () { if (!done) { done = true; res(false) } }, ms || 9000);
        }).catch(function () { res(false) });
      } catch (e) { res(false) }
    });
  }
  /* زر «تحديث التطبيق» في شاشة «الصفحة واقفة» (موجود في index.html): سلوكه القديم
     كان بيمسح الكاش كله ويلغي تسجيل العامل — يعني بيضيّع نسخة الأوفلاين واشتراك
     الإشعارات. بنعترض الضغطة قبل ما توصل له ونعمل تحديث آمن بدالها. ده بمزاج المستخدم بس. */
  try {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== document) {
        if (t.id === 'cshStuckFix') {
          ev.preventDefault();
          try { ev.stopImmediatePropagation(); ev.stopPropagation(); } catch (e) { }
          try { t.disabled = true; t.textContent = 'بيحدّث…' } catch (e) { }
          askSw('REFRESH_SHELL', 11000).then(function () { location.reload() }, function () { location.reload() });
          return;
        }
        t = t.parentNode;
      }
    }, true);
  } catch (e) { }

  var asked = '';
  function refreshShell(id) {
    if (asked === id) return;
    asked = id;
    try { if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return } catch (e) { return }
    askSw('REFRESH_SHELL', 15000).then(function (ok) {
      if (ok) { try { localStorage.setItem(KEY, id) } catch (e) { } }
    }, function () { });
  }
  function check() {
    if (!navigator.onLine) return;
    fetch(VURL + '?t=' + Date.now(), { cache: 'no-store', signal: (window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined) })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (j) {
        if (!j) return;
        var coach = String(j.coach || ''), trainee = String(j.trainee || '');
        if (!coach && !trainee) return;
        var id = coach + '|' + trainee;
        var built = ''; try { built = String(window.__CSH_BUILD || '') } catch (e) { built = '' }
        /* الصفحة دي مبنية بنفس النسخة المنشورة (كابتن أو متدرب) — مفيش حاجة تتعمل */
        if (built && (built === coach || built === trainee)) { try { localStorage.setItem(KEY, id) } catch (e) { } return }
        var seen = ''; try { seen = String(localStorage.getItem(KEY) || '') } catch (e) { seen = '' }
        if (seen === id) return; /* نزّلنا النسخة دي على الجهاز قبل كده */
        refreshShell(id);
      }).catch(function () { });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 2500) });
  else setTimeout(check, 2500);
  window.addEventListener('online', function () { setTimeout(check, 1500) });
})();
