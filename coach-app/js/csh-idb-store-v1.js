/* ===== مخزن IndexedDB للصور والملفات الثقيلة =====
   الفكرة: localStorage سقفه ~5 ميجا وبيمتلّي بسرعة. البيانات التقيلة بتتخزن هنا في IndexedDB،
   وفي localStorage بيفضل مكانها بس (قيمة فاضية []).

   أهم شرط: الكود القديم مايتغيرش. أي حد بيعمل localStorage.getItem للمفتاح
   بياخد نفس القيمة الكاملة (من الذاكرة)، فكل الشاشات والتصدير والنسخ الاحتياطي
   شغالين زي ما هما بالظبط.

   أمان البيانات:
   1) بنكتب القيمة في IndexedDB الأول.
   2) بنقراها تاني ونقارنها حرف بحرف بالقيمة الأصلية.
   3) لو متطابقة 100% بس، ساعتها بنستبدل اللي في localStorage بـ [].
   أي فشل في أي خطوة = localStorage بيفضل زي ما هو، والتطبيق بيكمل عادي.
   لو IndexedDB مش متاح (متصفح قديم/وضع خاص) = مفيش نقل خالص، كل حاجة زي دلوقتي.

   المفاتيح: KEYS بالمفتاح الكامل، و PREFIXES لمفاتيح بتتولد بالكود (زي cshx_replies_<id>).
   أي مفتاح هنا لازم يكون بيتقرا من صفحات فيها الملف ده بس (index.html)،
   لأن أي صفحة تانية على نفس الدومين بتقرا المفتاح ده هتلاقيه [] من غير الشيم.
*/
(function () {
  'use strict';

  /* بيانات الكابتن اللي بتتقرا من index.html بس */
  var KEYS = [
    'csh_progress_photos_v1',      /* صور التقدم (كانت أول مفتاح اتنقل) */
    'csh_board_cache_v2',          /* كاش لوحة المتابعة */
    'csh_prnew_v1',                /* متابعة التمارين الجديدة */
    'csh_err_v1',                  /* سجل الأخطاء */
    'csh_clients_tomb_v1',         /* شواهد الحذف للمزامنة */
    'csh_habits_v1',               /* عادات المتدربين */
    'csh_encyclopedia_meta_v1',    /* ميتا موسوعة التمارين */
    'csh_exercise_overrides_v1',   /* تعديلات التمارين */
    'csh_exercise_media_v1',       /* صور/فيديوهات التمارين */
    'csh_diets_v1',                /* الأنظمة الغذائية */
    'csh_nutrition_v1',            /* التغذية */
    'csh_payments_v1',             /* المدفوعات */
    'csh_attendance_v1',           /* الحضور */
    'csh_custom_templates_v1',     /* القوالب */
    /* المفاتيح الكبيرة اللي كانت لسه في localStorage — بتتقرا من coach-app/index.html
       و trainee-app/index.html، والشيم بقى في الصفحتين */
    'csh_online_links_v1',         /* روابط المتدربين أونلاين (أكبر مفتاح) */
    'csh_logs_v1',                 /* سجل الأداء */
    'csh_clients_v1',              /* ملفات المتدربين (والصور الشخصية) */
    'coachShshtawyPrograms',       /* البرامج المحفوظة */
    'csh_ready_v1',                /* الجاهزية */
    'csh_measurements_v1',         /* القياسات */
    'csh-videos-stamp'             /* ختم فيديوهات التمارين */,
    /* مفاتيح بيانات لسه في localStorage — بتتقرا من index.html بس (فيه الشيم) */
    'csh_fs_trainees_v1',          /* نسخة المتدربين من Firestore */
    'csh_recycle_bin_v1'           /* سلة المحذوفات (بتتنقل مش بتتمسح) */
  ];
  var PREFIXES = ['cshx_replies_'];   /* ردود المتدربين لكل ملف */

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

  function managed(k) {
    if (KEYS.indexOf(k) >= 0) return true;
    for (var i = 0; i < PREFIXES.length; i++) if (k.indexOf(PREFIXES[i]) === 0) return true;
    return false;
  }
  /* كل المفاتيح اللي الشيم مسؤول عنها: الثابتة اللي ليها قيمة + اللي بتتولد بالكود */
  function managedKeys() {
    var out = KEYS.slice();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && managed(k) && out.indexOf(k) < 0) out.push(k);
      }
    } catch (e) {}
    return out;
  }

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

  function idbDel(k) {
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).delete(k);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    }).catch(function () { return false; });
  }

  /* 1) الذاكرة بتتغذّى فورًا من localStorage لو لسه فيه القيمة الكاملة.
         كده أول قراءة في التطبيق مش بتستنى حاجة. */
  managedKeys().forEach(function (k) {
    var lv = rawGet(k);
    if (!isStub(lv)) mem[k] = lv;
  });

  /* 2) لو localStorage بقى فيه المكان الفاضي، بنجيب القيمة الكاملة من IndexedDB. */
  function hydrate() {
    var jobs = managedKeys().filter(function (k) { return mem[k] === undefined; }).map(function (k) {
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
    var jobs = managedKeys().map(function (k) {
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

  /* 4) تعويض القراءة والكتابة والحذف على localStorage للمفاتيح دي بس. */
  try {
    localStorage.getItem = function (k) {
      if (mem[k] !== undefined && managed(k)) return mem[k];
      return origGet.call(localStorage, k);
    };
    localStorage.setItem = function (k, v) {
      if (managed(k)) {
        try { mem[k] = String(v); } catch (e) {}
        var ok = rawSet(k, String(v));
        setTimeout(function () { migrateOne(k).catch(function () {}); }, 0);
        /* إعلان لكل من يهمه: فيه كتابة حصلت على المفتاح ده (عدّاد التعديلات المعلقة،
           ومزامنة المرآة). قبل كده كانوا بيلفّوا دالة المتصفح العامة، واللف ده بيعدي
           من غير ما يشوف المفاتيح دي خالص. */
        try { document.dispatchEvent(new CustomEvent('csh:key-written', { detail: { key: k } })); } catch (e) {}
        return ok ? undefined : origSet.call(localStorage, k, v);
      }
      return origSet.call(localStorage, k, v);
    };
    /* الحذف: لازم الذاكرة والـIndexedDB يتمسحوا كمان، وإلا القيمة بترجع من الذاكرة.
       بننادي على النسخة اللي على prototype وقت الحذف (مش نسخة محفوظة) عشان أي حد
       بيلفّ removeItem (زي زرار التراجع في طبقة الأمان) يشتغل عادي. */
    localStorage.removeItem = function (k) {
      if (managed(k)) {
        try { delete mem[k]; } catch (e) {}
        idbDel('blob:' + k);
      }
      return Storage.prototype.removeItem.call(localStorage, k);
    };
  } catch (e) { stats.errors.push('patch: ' + (e && e.message)); }

  /* 5) التشغيل: hydration الأول (مفيش أي فقدان)، وبعدين النقل.
         بنبدأ فورًا وقت تحميل السكربت (هو أول سكربت في الصفحة) عشان الـhydration
         تخلص قبل ما السكربتات التانية تقرا المفاتيح. */
  var boot = function () {
    hydrate().then(function () { return migrate(); }).catch(function () {});
  };
  boot();

  window.CSHStore = {
    keys: function () { return managedKeys(); },
    status: function () { return { ok: stats.ok, moved: stats.moved, skipped: stats.skipped, errors: stats.errors.slice(), mem: Object.keys(mem) }; },
    migrate: migrate,
    hydrate: hydrate,
    available: function () { return openDb().then(function () { return true; }).catch(function () { return false; }); }
  };
})();
