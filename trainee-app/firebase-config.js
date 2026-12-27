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

/* التحديث التلقائي: أي لينك قديم — حتى اللي فيه ?cb= قديم — يفتح النسخة الجديدة لوحده من غير Refresh يدوي.
   بيقارن رقم النسخة اللي في version.json بالرقم اللي المتصفح شافه آخر مرة، وبيعمل إعادة تحميل واحدة بس. */
(function () {
  var VURL = '../version.json', KEY = 'csh_build_seen', SKEY = 'csh_auto_reload_for';
  var lastInput = 0;
  try { ['keydown', 'input', 'paste', 'change'].forEach(function (ev) { document.addEventListener(ev, function () { lastInput = Date.now() }, true) }) } catch (e) { }
  function busy() {
    try {
      var a = document.activeElement;
      if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) {
        var v = (a.value != null ? String(a.value) : String(a.textContent || '')).trim();
        if (v) return true;
      }
      var ds = document.querySelectorAll('dialog[open],[role="dialog"],.fp.open,#sheet.open,.modal.open');
      for (var i = 0; i < ds.length; i++) {
        var d = ds[i];
        if (d.tagName === 'DIALOG' && !d.open) continue;
        var r = d.getBoundingClientRect(), cs = getComputedStyle(d);
        if (r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden') return true;
      }
    } catch (e) { }
    return (Date.now() - lastInput) < 60000;
  }
  /* الكاش بتاع الأبلكيشن (مش كاش الفيديوهات والخطوط) بيتفضّى قبل إعادة التحميل،
     عشان النسخة الجديدة تتحمّل فعلاً بدل ما الـservice worker يرجع النسخة القديمة من الكاش. */
  function clearShell() {
    try {
      if (!self.caches || !caches.keys) return Promise.resolve();
      return caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) {
          return k !== 'csh-exercise-videos-v1' && k !== 'csh-trainee-fonts-v1';
        }).map(function (k) { return caches.delete(k) }));
      }).catch(function () { });
    } catch (e) { return Promise.resolve() }
  }
  function go(id) {
    try { if (sessionStorage.getItem(SKEY) === id) return; sessionStorage.setItem(SKEY, id) } catch (e) { return }
    var p; try { p = new URLSearchParams(location.search) } catch (e) { return }
    p.set('v', id);
    var url = location.pathname + '?' + p.toString() + location.hash, done = false;
    function nav() { if (done) return; done = true; try { location.replace(url) } catch (e) { } }
    var t = setTimeout(nav, 1500);
    clearShell().then(function () { clearTimeout(t); nav() }, function () { clearTimeout(t); nav() });
  }
  var retry = null;
  function check() {
    if (!navigator.onLine) return;
    fetch(VURL + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null }).then(function (j) {
      if (!j) return;
      var id = String(j.trainee || '');
      if (!id) return;
      var seen = null; try { seen = localStorage.getItem(KEY) } catch (e) { return }
      if (!seen) { try { localStorage.setItem(KEY, id) } catch (e) { } return }
      if (seen === id) return;
      if (busy()) { if (!retry) retry = setTimeout(function () { retry = null; check() }, 60000); return; }
      try { localStorage.setItem(KEY, id) } catch (e) { }
      go(id);
    }).catch(function () { });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 2500) });
  else setTimeout(check, 2500);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(check, 800) });
  setInterval(function () { if (document.visibilityState === 'visible') check() }, 300000);
})();
