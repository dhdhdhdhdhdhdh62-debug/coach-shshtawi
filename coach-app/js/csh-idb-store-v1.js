/* ===== مخزن IndexedDB للصور والملفات الثقيلة =====
   الفكرة: localStorage سقفه ~5 ميجا وبيمتلّي بسرعة. الصور بتتخزن هنا في IndexedDB،
   وفي localStorage بيفضل مكانها بس (قيمة فاضية []).

   أهم شرط: الكود القديم مايتغيرش. أي حد بيعمل localStorage.getItem للمفتاح
   بياخد نفس القيمة الكاملة (من الذاكرة)، فكل الشاشات والتصدير والنسخ الاحتياطي
   شغالين زي ما هما بالظبط.

   أمان البيانات:
   1) بنكتب الصور في IndexedDB الأول.
   2) بنقراها تاني ونقارنها حرف بحرف بالقيمة الأصلية.
   3) لو متطابقة 100% بس، ساعتها بنستبدل اللي في localStorage بـ [].
   أي فشل في أي خطوة = localStorage بيفضل زي ما هو، والتطبيق بيكمل عادي.
   لو IndexedDB مش متاح (متصفح قديم/وضع خاص) = مفيش نقل خالص، كل حاجة زي دلوقتي.
*/
(function () {
  'use strict';

  var KEYS = ['csh_progress_photos_v1'];
  var DB = 'csh_coach_store';
  var STORE = 'kv';
  var VER = 1;
  var STUB = '[]';

  var mem = {};        /* المفتاح -> القيمة الكاملة (نص JSON) */
  var dbPromise = null;
  var migrating = false;
  var stats = { ok: false, moved: {}, skipped: {}, errors: [] };

  var origGet = Storage.prototype.getItem;
  var origSet = Storage.prototype.setItem;

  function rawGet(k) { try { return origGet.call(localStorage, k); } catch (e) { return null; } }
  function rawSet(k, v) { try { origSet.call(localStorage, k, v); return true; } catch (e) { return false; } }
  function isStub(v) { return v === null || v === '' || v === STUB; }

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      try {
        if (!window.indexedDB) return reject(new Error('no-indexeddb'));
        var q = indexedDB.open(DB, VER);
        q.onupgradeneeded = function () {
          var d = q.result;
          try { if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE); } catch (e) {}
        };
        q.onsuccess = function () { resolve(q.result); };
        q.onerror = function () { reject(q.error || new Error('idb-open')); };
        q.onblocked = function () { reject(new Error('idb-blocked')); };
        setTimeout(function () { reject(new Error('idb-timeout')); }, 8000);
      } catch (e) { reject(e); }
    });
    dbPromise.catch(function () { dbPromise = null; });
    return dbPromise;
  }

  function idbGet(k) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          var r = db.transaction(STORE, 'readonly').objectStore(STORE).get(k);
          r.onsuccess = function () { resolve(r.result); };
          r.onerror = function () { reject(r.error); };
        } catch (e) { reject(e); }
      });
    });
  }

  function idbPut(k, v) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(v, k);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { reject(tx.error); };
          tx.onabort = function () { reject(tx.error || new Error('tx-abort')); };
        } catch (e) { reject(e); }
      });
    });
  }

  /* 1) الذاكرة بتتغذّى فورًا من localStorage لو لسه فيه القيمة الكاملة.
         كده أول قراءة في التطبيق مش بتستنى حاجة. */
  KEYS.forEach(function (k) {
    var lv = rawGet(k);
    if (!isStub(lv)) mem[k] = lv;
  });

  /* 2) لو localStorage بقى فيه المكان الفاضي، بنجيب القيمة الكاملة من IndexedDB. */
  function hydrate() {
    var jobs = KEYS.filter(function (k) { return mem[k] === undefined; }).map(function (k) {
      return idbGet('blob:' + k).then(function (v) {
        if (typeof v === 'string' && v.length) {
          mem[k] = v;
          try { document.dispatchEvent(new CustomEvent('csh:store-hydrated', { detail: { key: k } })); } catch (e) {}
        }
      }).catch(function () {});
    });
    return Promise.all(jobs);
  }

  /* 3) النقل: اكتب → اقرا → قارن → وبعدين بس اختصر localStorage. */
  function migrateOne(k) {
    var lv = rawGet(k);
    if (isStub(lv)) return Promise.resolve('already');
    return idbPut('blob:' + k, lv).then(function () {
      return idbGet('blob:' + k);
    }).then(function (back) {
      if (back !== lv) throw new Error('verify-mismatch');
      if (!rawSet(k, STUB)) throw new Error('shrink-failed');
      stats.moved[k] = lv.length;
      return 'moved';
    });
  }

  function migrate() {
    if (migrating) return Promise.resolve(stats);
    migrating = true;
    var jobs = KEYS.map(function (k) {
      return migrateOne(k).then(function (r) {
        if (r === 'already') stats.skipped[k] = 1;
      }).catch(function (e) {
        stats.errors.push(k + ': ' + (e && e.message ? e.message : e));
      });
    });
    return Promise.all(jobs).then(function () {
      migrating = false;
      stats.ok = stats.errors.length === 0;
      try {
        window.dispatchEvent(new CustomEvent('csh:store-migrated', { detail: { ok: stats.ok, moved: stats.moved, errors: stats.errors } }));
      } catch (e) {}
      return stats;
    });
  }

  /* 4) تعويض القراءة والكتابة على localStorage لهذه المفاتيح بس. */
  try {
    localStorage.getItem = function (k) {
      if (mem[k] !== undefined && KEYS.indexOf(k) >= 0) return mem[k];
      return origGet.call(localStorage, k);
    };
    localStorage.setItem = function (k, v) {
      if (KEYS.indexOf(k) >= 0) {
        try { mem[k] = String(v); } catch (e) {}
        var ok = rawSet(k, String(v));
        setTimeout(function () { migrateOne(k).catch(function () {}); }, 0);
        return ok ? undefined : origSet.call(localStorage, k, v);
      }
      return origSet.call(localStorage, k, v);
    };
  } catch (e) { stats.errors.push('patch: ' + (e && e.message)); }

  /* 5) التشغيل: hydration الأول (مفيش أي فقدان)، وبعدين النقل. */
  var boot = function () {
    hydrate().then(function () { return migrate(); }).catch(function () {});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.CSHStore = {
    keys: KEYS.slice(),
    status: function () { return { ok: stats.ok, moved: stats.moved, skipped: stats.skipped, errors: stats.errors.slice(), mem: Object.keys(mem) }; },
    migrate: migrate,
    hydrate: hydrate,
    available: function () { return openDb().then(function () { return true; }).catch(function () { return false; }); }
  };
})();
