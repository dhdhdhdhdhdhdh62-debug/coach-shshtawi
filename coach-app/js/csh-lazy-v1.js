/* csh-lazy-v1 — تأجيل تحميل سكريبتات الصفحات لحد أول ما الصفحة تتفتح، وتأجيل صوت التطبيق
   المضمّن (base64) لحد أول تفاعل من المستخدم. مفيش أي ميزة بتتشال: كل ملف بيتحمّل مرة
   واحدة أول ما الصفحة اللي محتاجاه تتفتح، وبعدها الصفحة بتترسم تاني زي ما كانت. */
(function () {
  'use strict';

  var S = {
    explain: '../trainee-app/exercise-explain.js?v=13',
    details: '../trainee-app/exercise-details.js?v=4',
    enc: 'js/encyclopedia-v2.js?v=22',
    coachExplain: 'js/csh-coach-explain-v1.js?v=4',
    libGroups: 'js/csh-library-groups-v1.js?v=5',
    readyProg: 'js/ready-programs.js?v=11',
    showcase: 'js/showcase-v1.js?v=11',
    bAcc: 'js/csh-builder-accordion-v1.js?v=14',
    coachTweaks: 'js/coach-tweaks-v1.js?v=4',
    methods: 'js/methods-v1.js?v=1',
    foods: 'foods.js',
    dietPlans: 'diet-plans.js',
    readyDiets: 'js/csh-ready-diets.js?v=3',
    nutrition: 'js/csh-nutrition.js?v=2',
    diet: 'js/csh-diet.js?v=11',
    trprog: 'js/trainee-progress-v1.js?v=10',
    phase1: 'js/phase1-training-intelligence.js?v=4',
    loadmgmt: 'load-mgmt.js?v=3',
    savedTabs: 'js/csh-saved-tabs-v1.js?v=7',
    publish: 'js/csh-publish-v1.js?v=6',
    trialAdmin: 'trial-admin.js?v=5',
    weekBoard: 'js/csh-week-board.js?v=1',
    commFollow: 'js/csh-communication-followup-js.js?v=1',
    clientsTotal: 'js/csh-clients-total-v1.js?v=3',
    clientExport: 'js/csh-client-export.js?v=1',
    clientWorkbench: './js/coach-client-workbench-v1.js?v=6',
    sfx: 'js/csh-embedded-sfx.js?v=1'
  };

  /* الملفات اللي لازم تتحمّل كـ module */
  var MODULES = { trialAdmin: 1 };

  /* صفحة → الملفات اللي بتخدمها (بنفس ترتيب التحميل الأصلي) */
  var MAP = {
    library: ['explain', 'enc', 'details', 'coachExplain', 'libGroups'],
    builder: ['enc', 'readyProg', 'coachTweaks', 'showcase', 'publish', 'bAcc'],
    saved: ['enc', 'readyProg', 'coachTweaks', 'showcase', 'savedTabs', 'publish'],
    methods: ['enc', 'methods'],
    nutrition: ['foods', 'dietPlans', 'readyDiets', 'enc', 'nutrition', 'diet'],
    progress: ['phase1', 'trprog'],
    trprog: ['phase1', 'trprog'],
    dashboard: ['phase1', 'trprog'],
    'client-profile': ['phase1', 'clientExport', 'clientWorkbench', 'trprog', 'clientsTotal'],
    clients: ['clientExport', 'clientWorkbench', 'clientsTotal'],
    loadmgmt: ['enc', 'loadmgmt'],
    intelligence: ['phase1', 'enc'],
    trainee: ['explain', 'enc'],
    trials: ['trialAdmin'],
    schedule: ['weekBoard'],
    communication: ['commFollow']
  };
  /* صفحات محتاجة مكتبة التمارين (exercises.js) تبقى موجودة قبلها */
  var NEEDS_EX = { library: 1, builder: 1, saved: 1, intelligence: 1, trainee: 1 };

  var loaded = {}, pending = {}, busy = {};

  function allLoaded(page) {
    var list = MAP[page] || [];
    for (var i = 0; i < list.length; i++) { if (!loaded[S[list[i]]]) return false; }
    return true;
  }

  /* حقن سكريبت: أي DOMContentLoaded بيتسجّل جوه الملف بيشتغل فورًا بعد تحميله،
     لأن الحدث الأصلي حصل خلاص قبل كده. */
  function inject(src, isModule, done) {
    var s = document.createElement('script');
    var orig = document.addEventListener, cap = [];
    document.addEventListener = function (t, fn, o) {
      if (t === 'DOMContentLoaded') { if (typeof fn === 'function') cap.push(fn); return; }
      return orig.call(document, t, fn, o);
    };
    s.async = false;
    if (isModule) s.type = 'module';
    s.src = src;
    function finish(ok) {
      document.addEventListener = orig;
      if (!ok) { try { console.error('[csh-lazy] failed to load', src); } catch (e) {} }
      for (var i = 0; i < cap.length; i++) {
        try { cap[i].call(document, { type: 'DOMContentLoaded' }); }
        catch (e) { try { console.error('[csh-lazy]', src, e); } catch (e2) {} }
      }
      loaded[src] = 1;
      var w = pending[src];
      delete pending[src];
      if (w) { for (var j = 0; j < w.length; j++) { try { w[j](); } catch (e) {} } }
      if (done) done();
    }
    s.onload = function () { finish(true); };
    s.onerror = function () { finish(false); };
    document.head.appendChild(s);
  }

  function loadScript(key, cb) {
    var src = S[key];
    if (!src) { if (cb) cb(); return; }
    if (loaded[src]) { if (cb) cb(); return; }
    if (pending[src]) { if (cb) pending[src].push(cb); return; }
    pending[src] = cb ? [cb] : [];
    inject(src, !!MODULES[key], null);
  }

  function ensure(page, cb) {
    var list = (MAP[page] || []).slice();
    var i = 0;
    function next() {
      if (i >= list.length) { if (cb) cb(); return; }
      loadScript(list[i++], next);
    }
    if (NEEDS_EX[page] && typeof window.cshEnsureExercises === 'function') {
      var pr = null;
      try { pr = window.cshEnsureExercises(); } catch (e) { pr = null; }
      if (pr && typeof pr.then === 'function') { pr.then(next, next); return; }
    }
    next();
  }

  /* مؤشر صغير وسط الشاشة وقت أول تحميل لصفحة */
  var pillEl = null, pillT = null;
  function pill(show) {
    if (show) {
      if (pillT) return;
      pillT = setTimeout(function () {
        pillT = 1;
        var d = document.createElement('div');
        d.id = 'cshLazyPill';
        d.textContent = 'بيتحمّل…';
        d.style.cssText = 'position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:99998;' +
          'background:#1b1408;color:#f0cc87;border:1px solid #d4a443;border-radius:999px;padding:9px 18px;' +
          'font:600 13px/1 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35);' +
          'pointer-events:none';
        try { document.body.appendChild(d); pillEl = d; } catch (e) {}
      }, 220);
    } else {
      if (pillT && pillT !== 1) clearTimeout(pillT);
      pillT = null;
      if (pillEl && pillEl.parentNode) pillEl.parentNode.removeChild(pillEl);
      pillEl = null;
    }
  }

  var REFRESH = {};

  function refresh(page) {
    var fns = REFRESH[page];
    if (!fns) return;
    for (var i = 0; i < fns.length; i++) {
      var f = window[fns[i]];
      if (typeof f === 'function') {
        try { f(); } catch (e) { try { console.error('[csh-lazy] refresh', fns[i], e); } catch (e2) {} }
      }
    }
  }

  /* إصلاح تبويب التشريح اللي كان بيتظبط بمؤقّت من أول تحميل */
  function encFix() {
    if (!window.CSH_ENC) return;
    var n = 0;
    var t = setInterval(function () {
      try {
        if (typeof window.CSH_ENC.cardTab === 'function' && document.querySelector('.xc-tab[data-t="anat"].on')) {
          window.CSH_ENC.cardTab('alts');
        }
      } catch (e) {}
      if (++n > 40) clearInterval(t);
    }, 400);
  }

  function open(page) {
    if (busy[page]) return;
    busy[page] = 1;
    pill(true);
    ensure(page, function () {
      delete busy[page];
      pill(false);
      try { if (typeof window.go === 'function') window.go(page); }
      catch (e) { try { console.error('[csh-lazy] go', page, e); } catch (e2) {} }
      refresh(page);
      if (page === 'library' || page === 'trainee') encFix();
    });
  }

  /* الشبكة الأولى: أي تنقل بيمر من go() بيتأجل لحد ما سكريبتات الصفحة توصل */
  var prevGo = window.go;
  if (typeof prevGo === 'function') {
    window.go = function (page) {
      if (page && MAP[page] && !allLoaded(page)) {
        if (!busy[page]) open(page);
        return;
      }
      return prevGo.apply(this, arguments);
    };
  }

  /* شبكة تانية: أي صفحة بتظهر بأي طريقة تانية (رابط، hash، زرار جوه صفحة) */
  function audit() {
    var secs = document.querySelectorAll('section[id^="page-"]');
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].offsetParent !== null) {
        var p = secs[i].id.slice(5);
        if (MAP[p] && !allLoaded(p) && !busy[p]) open(p);
        return;
      }
    }
  }
  document.addEventListener('click', function () { setTimeout(audit, 90); }, true);
  window.addEventListener('hashchange', function () { setTimeout(audit, 90); });
  window.addEventListener('popstate', function () { setTimeout(audit, 90); });
  setTimeout(audit, 1200);

  /* صوت التطبيق المضمّن: بيتحمّل عند أول تفاعل حقيقي من المستخدم */
  var sfxArmed = false;
  function armSfx() {
    if (sfxArmed) return;
    sfxArmed = true;
    var evs = ['pointerdown', 'touchstart', 'keydown', 'click'];
    function once() {
      for (var i = 0; i < evs.length; i++) window.removeEventListener(evs[i], once, true);
      loadScript('sfx', null);
    }
    for (var i = 0; i < evs.length; i++) window.addEventListener(evs[i], once, true);
  }
  armSfx();

  window.CSH_LAZY = { ensure: ensure, loaded: loaded, map: MAP, files: S };
})();
