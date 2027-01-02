/* حماية جلسة الكابتن من تسجيل الدخول المجهول
   ------------------------------------------------------------------
   المشكلة اللي كانت بتحصل: تطبيق الكابتن وتطبيق المتدرب على نفس الدومين،
   وFirebase بيدي جلسة واحدة بس لكل أصل (origin). تطبيق المتدرب بيسجّل
   دخول مجهول (anonymous) لما مايلاقيش مستخدم، وده بيستبدل جلسة الكابتن
   المحفوظة على نفس المتصفح — فيطلب منه تسجيل دخول من جديد كل شوية.

   القاعدة هنا: قبل أي تسجيل مجهول، نشوف المخزن المحفوظ. لو فيه جلسة
   مش مجهولة (يعني الكابتن)، منسجّلش مجهول خالص ونستنى استعادة الجلسة.
   ------------------------------------------------------------------ */
(function () {
  if (window.cshAuthGuard) return;

  var PREFIX = 'firebase:authUser:';

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }

  function keyOf(apiKey, appName) { return PREFIX + apiKey + ':' + (appName || '[DEFAULT]') }

  function apiKeyOf(auth) {
    try { return (auth && auth.config && auth.config.apiKey) || '' } catch (e) { return '' }
  }
  function appNameOf(auth) {
    try { return (auth && auth.name) || '[DEFAULT]' } catch (e) { return '[DEFAULT]' }
  }

  function fromLocal(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return null;
      var o = JSON.parse(raw);
      return (o && o.uid) ? o : null;
    } catch (e) { return null }
  }

  function fromIdb(key) {
    return new Promise(function (res) {
      try {
        var rq = indexedDB.open('firebaseLocalStorageDb');
        rq.onerror = function () { res(null) };
        rq.onsuccess = function () {
          try {
            var db = rq.result;
            if (!db.objectStoreNames.contains('firebaseLocalStorage')) return res(null);
            var tx = db.transaction('firebaseLocalStorage', 'readonly');
            var g = tx.objectStore('firebaseLocalStorage').get(key);
            g.onsuccess = function () {
              var row = g.result;
              var v = row && row.value;
              res((v && v.uid) ? v : null);
            };
            g.onerror = function () { res(null) };
          } catch (e) { res(null) }
        };
      } catch (e) { res(null) }
    });
  }

  /* الجلسة المحفوظة على الجهاز: من localStorage الأول (أسرع)، وبعدين IndexedDB */
  function persisted(apiKey, appName) {
    var key = keyOf(apiKey, appName);
    var ls = fromLocal(key);
    if (ls) return Promise.resolve(ls);
    return fromIdb(key);
  }

  function waitUser(auth, ms) {
    var until = Date.now() + (ms || 0);
    return new Promise(function (res) {
      (function tick() {
        if (auth && auth.currentUser) return res(auth.currentUser);
        if (Date.now() >= until) return res((auth && auth.currentUser) || null);
        setTimeout(tick, 250);
      })();
    });
  }

  /* ensureUser: ترجع المستخدم الحالي، أو تسجّل مجهول لو مفيش جلسة محفوظة أصلًا.
     لو فيه جلسة كابتن محفوظة (مش مجهولة) → ترجع null ومنلمسش الجلسة. */
  function ensureUser(opts) {
    opts = opts || {};
    var auth = opts.auth;
    var anon = opts.signInAnonymously;
    var waitMs = opts.waitMs || 15000;
    var apiKey = opts.apiKey || apiKeyOf(auth);

    var ready = Promise.resolve();
    try {
      if (auth && typeof auth.authStateReady === 'function') {
        ready = Promise.race([auth.authStateReady().catch(function () { }), sleep(waitMs)]);
      }
    } catch (e) { }
    return ready.then(function () {
      if (auth && auth.currentUser) return auth.currentUser;
      var p = apiKey ? persisted(apiKey, appNameOf(auth)) : Promise.resolve(null);
      return p.then(function (saved) {
        if (saved && !saved.isAnonymous) {
          /* جلسة الكابتن موجودة ومش مستعادة لسه — نستناها، ومانسجّلش مجهول أبدًا */
          return waitUser(auth, waitMs);
        }
        if (auth && auth.currentUser) return auth.currentUser;
        if (!anon) return null;
        return Promise.resolve(anon(auth)).then(function (cred) {
          return (cred && cred.user) || (auth && auth.currentUser) || null;
        }).catch(function () { return null });
      });
    });
  }

  window.cshAuthGuard = {
    persisted: persisted,
    ensureUser: ensureUser,
    hasSavedCoachSession: function (apiKey, appName) {
      if (!apiKey) return Promise.resolve(false);
      return persisted(apiKey, appName).then(function (u) { return !!(u && !u.isAnonymous) });
    }
  };
})();
