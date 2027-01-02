/* ===== مجتمع ششتاوي — ملف واحد للتطبيقين (المتدرب والكابتن) =====
   نفس الشكل ونفس البيانات. الفرق بس إن الكابتن بيمسح أي بوست أو تعليق.
   - البوست بيظهر فورًا، مفيش مراجعة.
   - الصورة اختيارية (نص / صورة / الاتنين).
   - المشترك اللي اشتراكه خلص يقرا بس.
   - الاحتفاظ: الكابتن بيحذف الأقدم بعد 300 بوست، وتطبيق المتدرب بينضف أي بوست أقدم من 45 يوم.
*/
(function () {
  'use strict';
  if (window.__cshCommunity) return;
  window.__cshCommunity = 1;

  var MODE = window.CSH_COMMUNITY_MODE || 'trainee';       // 'coach' | 'trainee'
  var MAX_KEEP = 300;
  var OLD_DAYS = 45;
  var MAX_TEXT = 140;
  var MAX_CMT = 300;
  var IMG_MAX_CHARS = 170000;   // ~125 كيلو بايت بعد الضغط
  var WORKER = 'https://csh-push.cshcoach.workers.dev';
  var APP_URL = 'https://coach-shshtawy.pages.dev/trainee-app/';
  var COACH_URL = 'https://coach-shshtawy.pages.dev/coach-app/';
  var FBV = '10.12.2';

  var S = { fb: null, user: null, tid: '', name: '', canPost: true, posts: [], last: null, done: false, filter: '', seen: 0 };
  var KINDS = { gym: 'الجيم', food: 'الأكل', progress: 'تقدمي' };

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) { return String(Number(n) || 0); }
  function ago(ts) {
    var d = Math.max(0, Date.now() - Number(ts || 0)), m = Math.floor(d / 60000);
    if (m < 1) return 'دلوقتي';
    if (m < 60) return 'منذ ' + m + ' دقيقة';
    var h = Math.floor(m / 60);
    if (h < 24) return 'منذ ' + h + ' ساعة';
    var dd = Math.floor(h / 24);
    if (dd === 1) return 'امبارح';
    if (dd < 30) return 'منذ ' + dd + ' يوم';
    return 'منذ ' + Math.floor(dd / 30) + ' شهر';
  }
  function cmtLabel(n) {
    n = Number(n) || 0;
    if (n === 0) return 'تعليقات';
    if (n === 1) return '1 تعليق';
    if (n === 2) return '2 تعليقين';
    return num(n) + ' تعليقات';
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- كاش آخر بوستات على الجهاز (المجتمع يفتح فورًا قبل أي شبكة) ---------- */
  var CK = 'csh_cm_feed_v1';
  function cacheGet() {
    try {
      var r = localStorage.getItem(CK); if (!r) return null;
      var o = JSON.parse(r);
      if (!o || !Array.isArray(o.p) || !o.p.length) return null;
      if (Date.now() - Number(o.at || 0) > 7 * 86400000) return null;
      return o.p;
    } catch (e) { return null; }
  }
  function cacheSet(list) {
    try {
      var budget = 240000, out = [];
      for (var i = 0; i < list.length && i < 10; i++) {
        var p = list[i], img = String(p.img || '');
        if (img.length > 90000 || img.length > budget) img = '';
        budget -= img.length;
        out.push({ id: p.id, tid: p.tid, uid: p.uid, name: p.name, text: p.text, kind: p.kind, img: img, ts: p.ts, likes: p.likes || [], nComments: p.nComments || 0 });
      }
      localStorage.setItem(CK, JSON.stringify({ at: Date.now(), p: out }));
    } catch (e) {}
  }
  /* أي طلب شبكة له سقف وقت — مفيش «بنجيب…» بلا نهاية */
  function withTimeout(p, ms, tag) {
    return new Promise(function (res, rej) {
      var done = false;
      var t = setTimeout(function () { if (done) return; done = true; rej(new Error(tag || 'timeout')); }, ms);
      p.then(function (v) { if (done) return; done = true; clearTimeout(t); res(v); },
             function (e) { if (done) return; done = true; clearTimeout(t); rej(e); });
    });
  }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('cmCss')) return;
    var s = document.createElement('style'); s.id = 'cmCss';
    s.textContent = [
      '.cm{--c-card:#f7e7d0;--c-ink:#3b2108;--c-mut:#7a5a3a;--c-line:#d4b48a;--c-soft:#fff6;--c-gold:#e2b04e;--c-gold2:#f0c97a;--c-acc:#ff963d;--c-tag:#ffe9cc;--c-bad:#9b2c22;--c-badbg:#fdeceb;padding:12px 14px 26px;font-family:\'IBM Plex Sans Arabic\',system-ui,Tahoma,sans-serif;color:var(--c-ink)}',
      'html:not([data-theme="light"]) .cm{--c-card:#0d1626;--c-ink:#eef2f8;--c-mut:#93a1b8;--c-line:#22304a;--c-soft:#ffffff10;--c-gold:#e2b04e;--c-gold2:#f0c97a;--c-acc:#ff963d;--c-tag:#16233b;--c-bad:#ff8a8a;--c-badbg:#2a1414}',
      '.cm *{box-sizing:border-box}',
      '.cm-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px}',
      '.cm-top h2{margin:0;font-family:Changa,system-ui,sans-serif;font-size:23px;font-weight:800;color:var(--c-ink);letter-spacing:-.2px}',
      '.cm-top p{margin:2px 0 0;font-size:12.5px;color:var(--c-mut);max-width:210px;line-height:1.45}',
      '.cm-new{font-family:Changa,system-ui,sans-serif;font-weight:700;font-size:13.5px;color:#3b2108;background:linear-gradient(180deg,var(--c-gold2),var(--c-gold));border:1px solid #c9963c;border-radius:99px;padding:9px 15px;box-shadow:0 6px 16px #e2b04e44;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;cursor:pointer}',
      '.cm-chips{display:flex;gap:7px;margin:11px 0 12px;flex-wrap:wrap}',
      '.cm-chip{font-family:inherit;font-size:12.5px;font-weight:600;color:#5c3a18;background:var(--c-card);border:1px solid var(--c-line);border-radius:99px;padding:6px 14px;cursor:pointer}',
      'html:not([data-theme="light"]) .cm-chip{color:var(--c-ink)}',
      '.cm-chip.on{background:#3b2410;color:#ffe9cc;border-color:#3b2410}',
      'html:not([data-theme="light"]) .cm-chip.on{background:var(--c-gold);color:#1a1405;border-color:var(--c-gold)}',
      '.cm-post{background:var(--c-card);border:1px solid var(--c-line);border-radius:20px;padding:10px;box-shadow:0 8px 22px #5c3a1814;margin-bottom:12px;position:relative}',
      '.cm-ph{display:flex;align-items:center;gap:9px;margin:1px 2px 9px}',
      '.cm-av{width:36px;height:36px;border-radius:50%;background:linear-gradient(160deg,var(--c-gold2),var(--c-gold));color:#3b2108;display:grid;place-items:center;font-weight:800;font-size:15px;flex:none;border:1px solid #c9963c}',
      '.cm-av.coach{background:linear-gradient(160deg,#5c3a18,#3b2410);color:#f0c97a}',
      '.cm-who{flex:1;min-width:0}.cm-who b{display:block;font-size:13.5px;font-weight:700;line-height:1.3;color:var(--c-ink)}',
      '.cm-who small{color:var(--c-mut);font-size:11.5px}',
      '.cm-tag{font-size:10.5px;font-weight:700;color:#8a5a12;background:var(--c-tag);border:1px solid #e2b04e88;border-radius:99px;padding:2px 8px}',
      'html:not([data-theme="light"]) .cm-tag{color:var(--c-gold2)}',
      '.cm-img{width:100%;max-height:420px;object-fit:cover;border-radius:14px;display:block;background:#e4cdb1}',
      '.cm-cap{font-size:13.5px;margin:9px 3px 4px;line-height:1.55;color:var(--c-ink);white-space:pre-wrap;word-break:break-word}',
      '.cm-acts{display:flex;align-items:center;gap:6px;margin:4px 1px 0;padding-top:6px;border-top:1px solid var(--c-line)}',
      '.cm-act{display:inline-flex;align-items:center;gap:6px;font-family:inherit;font-size:12.5px;font-weight:600;color:#5c3a18;background:var(--c-soft);border:1px solid var(--c-line);border-radius:99px;padding:6px 12px;cursor:pointer}',
      'html:not([data-theme="light"]) .cm-act{color:var(--c-ink)}',
      '.cm-act svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.cm-act.liked{background:#ffe1c6;border-color:#f2a45c;color:#8a3d00}.cm-act.liked svg{fill:#ff963d;stroke:#e07020}',
      '.cm-dots{width:30px;height:30px;border-radius:50%;background:var(--c-soft);border:1px solid var(--c-line);display:grid;place-items:center;cursor:pointer;flex:none}',
      '.cm-dots svg{width:16px;height:16px;stroke:#5c3a18;fill:none;stroke-width:2.4;stroke-linecap:round}',
      'html:not([data-theme="light"]) .cm-dots svg{stroke:var(--c-ink)}',
      '.cm-foot{font-size:11px;color:var(--c-mut);text-align:center;margin:6px 4px 0;line-height:1.6}',
      '.cm-more{display:block;margin:6px auto 0;font-family:inherit;font-size:12.5px;font-weight:700;color:#5c3a18;background:var(--c-card);border:1px solid var(--c-line);border-radius:99px;padding:9px 20px;cursor:pointer}',
      'html:not([data-theme="light"]) .cm-more{color:var(--c-ink)}',
      '.cm-empty{background:var(--c-card);border:1px dashed var(--c-line);border-radius:18px;padding:26px 16px;text-align:center;color:var(--c-mut);font-size:13px;line-height:1.7}',
      '.cm-lock{display:flex;gap:8px;align-items:flex-start;background:#ffe9cc88;border:1px solid #e2b04e77;border-radius:14px;padding:10px 12px;font-size:12px;color:#6b4a2f;line-height:1.55;margin-bottom:12px}',
      'html:not([data-theme="light"]) .cm-lock{background:#3a2a12;color:#f0c97a;border-color:#7a5a36}',
      '.cm-sheet{position:fixed;inset:0;z-index:99950;background:#0006;display:flex;align-items:flex-end;justify-content:center}',
      '.cm-sheet.in{opacity:1}',
      '.cm-card2{background:#f7e7d0;color:#3b2108;width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 16px);box-shadow:0 -14px 40px #3b21084d;font-family:\'IBM Plex Sans Arabic\',system-ui,Tahoma,sans-serif}',
      'html:not([data-theme="light"]) .cm-card2{background:#0d1626;color:#eef2f8}',
      '.cm-grip{width:44px;height:4px;border-radius:99px;background:#d4b48a;margin:2px auto 10px}',
      '.cm-card2 h3{margin:0 0 10px;font-family:Changa,system-ui,sans-serif;font-size:16px;display:flex;align-items:center;gap:8px}',
      '.cm-x{margin-inline-start:auto;width:30px;height:30px;border-radius:50%;border:1px solid #d4b48a;background:#fff6;display:grid;place-items:center;cursor:pointer}',
      '.cm-x svg{width:14px;height:14px;stroke:#5c3a18;fill:none;stroke-width:2.4;stroke-linecap:round}',
      '.cm-pick{width:100%;border:1px dashed #d4b48a;border-radius:16px;background:#fff6;color:#7a5a3a;font-family:inherit;font-size:13px;font-weight:600;padding:18px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}',
      '.cm-prev{position:relative;margin-bottom:10px}.cm-prev img{width:100%;max-height:300px;object-fit:cover;border-radius:16px;display:block}',
      '.cm-prev .rm{position:absolute;top:8px;left:8px;background:#3b2410cc;color:#ffe9cc;border:1px solid #ffe9cc44;border-radius:99px;font-size:11.5px;font-weight:700;padding:5px 11px;cursor:pointer}',
      '.cm-ta{width:100%;min-height:76px;border:1px solid #d4b48a;border-radius:16px;background:#fff8;color:#3b2108;font-family:inherit;font-size:13.5px;padding:11px 13px;resize:vertical;line-height:1.6}',
      'html:not([data-theme="light"]) .cm-ta{background:#16233b;color:#eef2f8;border-color:#22304a}',
      '.cm-cnt{text-align:left;font-size:11px;color:#9b7a55;margin:3px 2px 10px;direction:ltr}',
      '.cm-lbl{font-size:11.5px;font-weight:700;color:#7a5a3a;margin:8px 0 6px}',
      'html:not([data-theme="light"]) .cm-lbl{color:#93a1b8}',
      '.cm-pub{width:100%;margin-top:12px;border:1px solid #c9963c;border-radius:16px;background:linear-gradient(180deg,#f0c97a,#e2b04e);color:#3b2108;font-family:Changa,system-ui,sans-serif;font-weight:800;font-size:16px;padding:13px;cursor:pointer;box-shadow:0 8px 20px #e2b04e55}',
      '.cm-pub[disabled]{opacity:.55;box-shadow:none}',
      '.cm-note{display:flex;gap:8px;background:#ffe9cc88;border:1px solid #e2b04e77;border-radius:14px;padding:9px 11px;font-size:11.5px;color:#6b4a2f;line-height:1.5;margin-top:10px}',
      'html:not([data-theme="light"]) .cm-note{background:#3a2a12;color:#f0c97a;border-color:#7a5a36}',
      '.cm-cmt{display:flex;gap:9px;margin:0 0 10px}',
      '.cm-cmt .cm-av{width:32px;height:32px;font-size:13px}',
      '.cm-cbody{flex:1;background:#fff8;border:1px solid #d4b48a;border-radius:14px;padding:8px 11px;position:relative}',
      'html:not([data-theme="light"]) .cm-cbody{background:#16233b;border-color:#22304a}',
      '.cm-cbody b{font-size:12.5px}.cm-cbody p{margin:1px 0 0;font-size:12.8px;line-height:1.5;word-break:break-word}.cm-cbody small{font-size:10.5px;color:#8a6a48}',
      '.cm-cbody.coach{background:#fff4e2;border-color:#e2b04e}',
      'html:not([data-theme="light"]) .cm-cbody.coach{background:#1b2436;border-color:#7a5a36}',
      '.cm-cbody.cm-hasdots{padding-left:40px}',
      '.cm-cdots{position:absolute;top:5px;left:5px;width:28px;height:28px;border-radius:50%;background:var(--c-soft);border:1px solid var(--c-line);display:grid;place-items:center;cursor:pointer;padding:0}',
      '.cm-cdots svg{width:15px;height:15px;stroke:#5c3a18;fill:none;stroke-width:2.4;stroke-linecap:round}',
      'html:not([data-theme="light"]) .cm-cdots svg{stroke:var(--c-ink)}',
      '.cm-cin{display:flex;gap:8px;align-items:center;margin-top:8px}',
      '.cm-cin input{flex:1;border:1px solid #d4b48a;border-radius:99px;background:#fff8;color:#3b2108;font-family:inherit;font-size:13px;padding:10px 15px}',
      'html:not([data-theme="light"]) .cm-cin input{background:#16233b;color:#eef2f8;border-color:#22304a}',
      '.cm-send{width:42px;height:42px;border-radius:50%;border:1px solid #c9963c;background:linear-gradient(180deg,#f0c97a,#e2b04e);display:grid;place-items:center;cursor:pointer;flex:none}',
      '.cm-send svg{width:18px;height:18px;stroke:#3b2108;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '.cm-menu{position:fixed;inset:0;z-index:99960;background:#0006;display:flex;align-items:flex-end;justify-content:center}',
      '.cm-mbtn{width:100%;display:flex;align-items:center;gap:10px;border-radius:14px;padding:13px 14px;font-family:Changa,system-ui,sans-serif;font-weight:700;font-size:14px;border:1px solid #d4b48a;background:#fff8;color:#3b2108;margin-bottom:9px;cursor:pointer}',
      '.cm-mbtn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '.cm-mbtn.danger{background:#fdeceb;border-color:#e8a9a2;color:#9b2c22}',
      '.cm-mbtn.ghost{background:transparent;color:#7a5a3a;justify-content:center}',
      '.cm-badge{position:absolute;top:2px;inset-inline-end:2px;width:9px;height:9px;border-radius:50%;background:#ff5a3c;border:1.5px solid #3b2410}',
      '.cm-kids{margin:2px 0 10px 26px;padding-inline-start:10px;border-inline-start:2px solid #e2b04e66}',
      '.cm-cmt.cm-reply .cm-av{width:26px;height:26px;font-size:11px}',
      '.cm-cmt.cm-reply{margin-bottom:8px}',
      '.cm-to{display:inline-block;font-size:10.5px;font-weight:700;color:#8a5a12;background:#ffe9cc;border:1px solid #e2b04e66;border-radius:99px;padding:0 7px;margin-inline-start:6px}',
      'html:not([data-theme="light"]) .cm-to{background:#3a2a12;color:#f0c97a;border-color:#7a5a36}',
      '.cm-cacts{display:flex;align-items:center;gap:8px;margin-top:4px}',
      '.cm-cacts small{font-size:10.5px;color:#8a6a48;margin-inline-start:auto}',
      '.cm-clike,.cm-creply{display:inline-flex;align-items:center;gap:4px;font-family:inherit;font-size:11.5px;font-weight:700;color:#7a5a3a;background:transparent;border:0;padding:2px 2px;cursor:pointer}',
      '.cm-clike span{min-width:8px}',
      '.cm-clike.on{color:#c2410c}',
      '.cm-clike svg,.cm-creply svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.cm-clike.on svg{fill:#ff963d;stroke:#e07020}',
      '.cm-rep{display:flex;align-items:center;gap:7px;background:#ffe9cc;border:1px solid #e2b04e77;border-radius:12px;padding:5px 9px;margin:0 0 6px;font-size:11.5px;font-weight:700;color:#6b4a2f}',
      'html:not([data-theme="light"]) .cm-rep{background:#3a2a12;color:#f0c97a;border-color:#7a5a36}',
      '.cm-rep b{font-weight:800}',
      '.cm-rep button{margin-inline-start:auto;border:0;background:transparent;font-size:15px;line-height:1;color:#8a5a12;cursor:pointer;padding:0 2px}',
      '@media(min-width:761px){.cm{max-width:760px;margin:0 auto}}',
      /* شريط التابات: 7 تابات + زرار الإضافة. الأيقونة فوق والاسم تحت، والخط بيصغر مع عرض الشاشة
         عشان كل اسم يبان كامل من غير قص على أي موبايل. */
      'html:root body nav#tabs{display:flex!important;gap:1px!important;padding:5px 4px!important;left:4px!important;right:4px!important;max-width:min(560px,calc(100vw - 8px))!important;justify-content:space-between!important}',
      'html:root body nav#tabs button[data-t],html:root body nav#tabs button:not([data-t]){position:relative!important;flex:1 1 0!important;min-width:0!important;width:auto!important;padding:0 1px!important;flex-direction:column!important;gap:1px!important;height:47px!important;border-radius:14px!important}',
      'html:root body nav#tabs button span{font-size:min(10px,2.55vw)!important;line-height:1.15!important;white-space:nowrap!important;overflow:visible!important;display:block!important;letter-spacing:-.2px!important}',
      'html:root body nav#tabs button svg{width:18px!important;height:18px!important}'
    ].join('\n');
    (document.body || document.head).appendChild(s);
  }

  /* ---------- Firebase ---------- */
  function fb() {
    if (S.fb) return Promise.resolve(S.fb);
    return Promise.all([
      import('https://www.gstatic.com/firebasejs/' + FBV + '/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/' + FBV + '/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/' + FBV + '/firebase-firestore.js')
    ]).then(function (m) {
      var appM = m[0], authM = m[1], F = m[2];
      var app = appM.getApps()[0];
      if (!app) app = appM.initializeApp(window.firebaseConfig || window.FIREBASE_CONFIG);
      var auth = authM.getAuth(app);
      var db = (window.cshDb ? window.cshDb(F, app) : F.getFirestore(app));
      S.fb = { app: app, auth: auth, db: db, F: F, A: authM };
      return S.fb;
    });
  }

  function waitUser(f) {
    if (f.auth.currentUser) return Promise.resolve(f.auth.currentUser);
    return new Promise(function (res) {
      var done = false;
      var off = f.A.onAuthStateChanged(f.auth, function (u) {
        if (u && !done) { done = true; try { off(); } catch (e) {} res(u); }
      });
      setTimeout(function () { if (!done) { done = true; try { off(); } catch (e) {} res(f.auth.currentUser); } }, 9000);
    });
  }

  function myTid() {
    if (MODE === 'coach') return 'coach';
    var t = '';
    try { t = localStorage.getItem('csh_tid') || localStorage.getItem('csh_trainee_app_tid') || ''; } catch (e) {}
    if (!t) { try { var m = document.cookie.match(/(?:^|; )csh_tid=([a-z0-9]{16,40})/); t = m ? m[1] : ''; } catch (e) {} }
    if (!t) { try { t = String(location.hash || '').replace(/^#/, '').split('?')[0]; } catch (e) {} }
    return t;
  }

  function myName(u) {
    try {
      var n = localStorage.getItem('csh_name') || localStorage.getItem('csh_trainee_name') || '';
      if (n) return n;
    } catch (e) {}
    var d = document.getElementById('hello');
    if (d) {
      var t = String(d.textContent || '').replace(/^(أهلًا بيك|اهلا بيك|أهلا بيك)/, '').trim();
      if (t && t.length < 30) return t;
    }
    return '';
  }

  /* المشترك بيقدر ينشر؟ (نفس منطق الصلاحيات: الاشتراك مفتوح + مش موقوف) */
  function checkSub(f, tid) {
    if (MODE === 'coach') return Promise.resolve({ ok: true, name: 'الكابتن ششتاوي' });
    if (!tid) return Promise.resolve({ ok: true, name: '' });
    return f.F.getDoc(f.F.doc(f.db, 'trainees', tid)).then(function (d) {
      var v = d.exists() ? (d.data() || {}) : {};
      var nm = String(v.name || v.fullName || '').trim().slice(0, 40);
      var now = Date.now();
      if (v.frozen === true) return { ok: false, name: nm };
      if (v.trial === true) {
        var days = Number(v.trialDays || 15) || 15;
        var st = Number(v.trialStartedAt || 0);
        if (st && now > st + days * 86400000) return { ok: false, name: nm };
      }
      if (v.subEndTs) {
        var end = Number(v.subEndTs) || 0;
        if (end && now > end + 3 * 86400000) return { ok: false, name: nm };
      }
      return { ok: true, name: nm };
    }).catch(function () { return { ok: true, name: '' }; });
  }

  /* ---------- الضغط ---------- */
  function shrink(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        try {
          var max = 1000, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
          if (!w || !h) { URL.revokeObjectURL(url); return rej(new Error('bad-image')); }
          if (w > h && w > max) { h = Math.round(h * max / w); w = max; }
          else if (h >= w && h > max) { w = Math.round(w * max / h); h = max; }
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(im, 0, 0, w, h);
          URL.revokeObjectURL(url);
          var q = 0.72, d = c.toDataURL('image/jpeg', q);
          while (d.length > IMG_MAX_CHARS && q > 0.34) { q -= 0.08; d = c.toDataURL('image/jpeg', q); }
          if (d.length > IMG_MAX_CHARS) {
            var c2 = document.createElement('canvas');
            var sc = Math.sqrt(IMG_MAX_CHARS / d.length) * 0.95;
            c2.width = Math.max(240, Math.round(w * sc)); c2.height = Math.max(240, Math.round(h * sc));
            c2.getContext('2d').drawImage(im, 0, 0, c2.width, c2.height);
            d = c2.toDataURL('image/jpeg', 0.66);
          }
          res(d);
        } catch (e) { try { URL.revokeObjectURL(url); } catch (_) {} rej(e); }
      };
      im.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} rej(new Error('bad-image')); };
      im.src = url;
    });
  }

  /* ---------- الرسم ---------- */
  function host() { return document.getElementById(MODE === 'coach' ? 'cshCommunityHost' : 'community'); }

  function shell(h) {
    h.innerHTML =
      '<div class="cm">' +
        '<div class="cm-top"><div><h2>مجتمع ششتاوي</h2><p>' + (MODE === 'coach' ? 'نفس البوستات اللي في تطبيق المتدربين.' : 'شوف تمرين الشباب وأكلهم، وانشر انت كمان.') + '</p></div>' +
        '<button class="cm-new" type="button"><svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:#3b2108;fill:none;stroke-width:2.4;stroke-linecap:round"><path d="M12 5v14M5 12h14"/></svg>منشور جديد</button></div>' +
        '<div class="cm-chips"><button class="cm-chip on" type="button" data-k="">الكل</button><button class="cm-chip" type="button" data-k="gym">الجيم</button><button class="cm-chip" type="button" data-k="food">الأكل</button></div>' +
        '<div id="cmLock"></div><div id="cmFeed"><div class="cm-empty">' + (navigator.onLine === false ? 'مفيش نت دلوقتي — البوستات هتظهر أول ما النت يرجع.' : 'بنجيب البوستات…') + '</div></div>' +
        '<button class="cm-more" type="button" id="cmMore" style="display:none">شوف الأقدم</button>' +
      '</div>';
    $('.cm-new', h).onclick = function () { openComposer(); };
    var chips = h.querySelectorAll('.cm-chip');
    [].forEach.call(chips, function (b) {
      b.onclick = function () {
        [].forEach.call(chips, function (x) { x.classList.toggle('on', x === b); });
        S.filter = b.getAttribute('data-k') || '';
        paint();
      };
    });
    $('#cmMore', h).onclick = function () { loadMore(); };
  }

  function postHTML(p) {
    var liked = (p.likes || []).indexOf(S.user ? S.user.uid : '') >= 0;
    var mine = p.uid === (S.user ? S.user.uid : '');
    var isCoachPost = p.tid === 'coach';
    var av = (String(p.name || '؟').trim().charAt(0) || '؟');
    return '<article class="cm-post" data-id="' + esc(p.id) + '">' +
      '<div class="cm-ph">' +
        '<span class="cm-av' + (isCoachPost ? ' coach' : '') + '">' + esc(av) + '</span>' +
        '<div class="cm-who"><b>' + esc(p.name || (isCoachPost ? 'الكابتن ششتاوي' : 'متدرب')) + '</b><small>' + ago(p.ts) + (p.kind && KINDS[p.kind] ? ' · ' + KINDS[p.kind] : '') + '</small></div>' +
        (isCoachPost ? '<span class="cm-tag">الكابتن</span>' : (mine ? '' : '<span class="cm-tag">مشترك</span>')) +
        (MODE === 'coach' ? '<button class="cm-dots" type="button" aria-label="خيارات"><svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg></button>' : '') +
      '</div>' +
      (p.img ? '<img class="cm-img" src="' + p.img + '" alt="" loading="lazy">' : '') +
      (p.text ? '<p class="cm-cap">' + esc(p.text) + '</p>' : '') +
      '<div class="cm-acts">' +
        '<button class="cm-act like' + (liked ? ' liked' : '') + '" type="button"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z"/></svg><span>' + num((p.likes || []).length) + '</span></button>' +
        '<button class="cm-act cmts" type="button"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4Z"/></svg><span>' + cmtLabel(p.nComments || 0) + '</span></button>' +
      '</div></article>';
  }

  addEventListener('offline', function () { try { paint() } catch (e) {} });
  addEventListener('online', function () { try { paint() } catch (e) {} });

  function paint() {
    var h = host(); if (!h) return;
    var feed = $('#cmFeed', h); if (!feed) return;
    var list = S.posts.filter(function (p) { return !S.filter || p.kind === S.filter; });
    if (!list.length) {
      feed.innerHTML = '<div class="cm-empty">' + (S.done ? 'مفيش بوستات لسه.<br>ابدأ انت وانشر أول صورة من الجيم أو الأكل.' : (navigator.onLine === false ? 'مفيش نت دلوقتي — البوستات هتظهر أول ما النت يرجع.' : (S.err || 'بنجيب البوستات…'))) + '</div>' +
        (S.err && navigator.onLine !== false ? '<button class="cm-more" type="button" id="cmRetry">جرّب تاني</button>' : '');
      var rb = $('#cmRetry', h);
      if (rb) rb.onclick = function () { S.err = ''; paint(); fetchFeed(); };
    } else {
      feed.innerHTML = list.map(postHTML).join('');
      [].forEach.call(feed.querySelectorAll('.cm-post'), function (el) {
        var id = el.getAttribute('data-id');
        var p = S.posts.filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        var lk = el.querySelector('.like');
        if (lk) lk.onclick = function () { toggleLike(p, lk); };
        var cm = el.querySelector('.cmts');
        if (cm) cm.onclick = function () { openComments(p); };
        var dots = el.querySelector('.cm-dots');
        if (dots) dots.onclick = function () { openMenu(p); };
        var img = el.querySelector('.cm-img');
        if (img) img.onclick = function () { openComments(p); };
      });
    }
    var more = $('#cmMore', h);
    if (more) more.style.display = (S.done || S.posts.length < 10) ? 'none' : 'block';
    var lock = $('#cmLock', h);
    if (lock) lock.innerHTML = S.canPost ? '' : '<div class="cm-lock"><svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:#8a5a12;fill:none;stroke-width:1.9;flex:none;margin-top:2px"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>اشتراكك واقف — تقدر تقرا المجتمع بس. جدد اشتراكك عشان تنشر وتعلّق.</span></div>';
    var nb = $('.cm-new', h);
    if (nb) nb.style.display = S.canPost ? '' : 'none';
  }

  /* ---------- البيانات ---------- */
  function docToPost(d) {
    var v = d.data() || {};
    return {
      id: d.id, tid: v.tid || '', uid: v.uid || '', name: v.name || '', text: v.text || '',
      kind: v.kind || '', img: v.img || '', ts: Number(v.ts || 0),
      likes: Array.isArray(v.likes) ? v.likes : [], nComments: Number(v.nComments || 0)
    };
  }

  function load() {
    var f = S.fb, F = f.F;
    var q = F.query(F.collection(f.db, 'community'), F.orderBy('ts', 'desc'), F.limit(10));
    return F.getDocs(q).then(function (snap) {
      S.posts = snap.docs.map(docToPost);
      S.last = snap.docs.length ? snap.docs[snap.docs.length - 1] : null;
      S.done = snap.docs.length < 10;
      return true;
    });
  }

  /* جلب البوستات بسقف وقت + حفظها على الجهاز عشان الفتحة الجاية تبقى فورية */
  function fetchFeed() {
    return withTimeout(load(), 11000, 'cm-slow').then(function () {
      S.err = '';
      cacheSet(S.posts);
      paint();
      return true;
    }).catch(function (e) {
      var code = String((e && (e.code || e.message)) || '');
      /* القراءة اترفضت والعضوية مش مسجلة على الجهاز ده؟ نسجلها ونحاول مرة تانية */
      if (/permission|insufficient/i.test(code) && S.ensureMember && !S.memRetry) {
        S.memRetry = 1;
        return S.ensureMember().then(function () { return fetchFeed(); });
      }
      S.err = (code === 'cm-slow') ? 'النت بطيء والبوستات مجتش — جرّب تاني.' : errText(e);
      paint();
      return false;
    });
  }

  function loadMore() {
    var f = S.fb, F = f.F;
    if (!S.last) return Promise.resolve();
    var q = F.query(F.collection(f.db, 'community'), F.orderBy('ts', 'desc'), F.startAfter(S.last), F.limit(10));
    var btn = document.getElementById('cmMore');
    if (btn) { btn.disabled = true; btn.textContent = 'بنجيب…'; }
    return F.getDocs(q).then(function (snap) {
      var more = snap.docs.map(docToPost);
      S.posts = S.posts.concat(more.filter(function (p) { return !S.posts.some(function (x) { return x.id === p.id; }); }));
      S.last = snap.docs.length ? snap.docs[snap.docs.length - 1] : S.last;
      if (snap.docs.length < 10) S.done = true;
      paint();
      if (btn) { btn.disabled = false; btn.textContent = 'شوف الأقدم'; }
    }).catch(function () { if (btn) { btn.disabled = false; btn.textContent = 'شوف الأقدم'; } });
  }

  function toggleLike(p, btn) {
    if (!S.canPost) { toast('اشتراكك واقف — جدد عشان تتفاعل'); return; }
    var f = S.fb, F = f.F, uid = S.user.uid;
    var liked = (p.likes || []).indexOf(uid) >= 0;
    var ref = F.doc(f.db, 'community', p.id);
    if (btn) btn.classList.toggle('liked', !liked);
    var n = (p.likes || []).length + (liked ? -1 : 1);
    var span = btn && btn.querySelector('span');
    if (span) span.textContent = num(n);
    F.updateDoc(ref, { likes: liked ? F.arrayRemove(uid) : F.arrayUnion(uid) }).then(function () {
      p.likes = liked ? (p.likes || []).filter(function (x) { return x !== uid; }) : (p.likes || []).concat([uid]);
      if (!liked) { try { notifyPostLike(p); } catch (e) {} }
    }).catch(function () {
      if (btn) btn.classList.toggle('liked', liked);
      if (span) span.textContent = num((p.likes || []).length);
      toast('مش قادر أسجل اللايك — جرّب تاني');
    });
  }

  /* ---------- النوافذ ---------- */
  function overlay(html) {
    var w = document.createElement('div');
    w.className = 'cm-sheet';
    w.innerHTML = '<div class="cm-card2"><div class="cm-grip"></div>' + html + '</div>';
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
    function close() { try { w.remove(); } catch (e) {} }
    w.close = close;
    document.body.appendChild(w);
    return w;
  }

  function openComposer() {
    if (!S.canPost) { toast('اشتراكك واقف — جدد عشان تنشر'); return; }
    var img = '';
    var w = overlay(
      '<h3>منشور جديد<button class="cm-x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></h3>' +
      '<div id="cmPrev"></div>' +
      '<input id="cmFile" type="file" accept="image/*" hidden>' +
      '<button class="cm-pick" type="button" id="cmPick"><svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:#7a5a3a;fill:none;stroke-width:1.9"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>ضيف صورة (اختياري)</button>' +
      '<div class="cm-lbl">اكتب حاجة</div>' +
      '<textarea class="cm-ta" id="cmText" maxlength="' + MAX_TEXT + '" placeholder="مثال: رقم جديد في البنش النهاردة"></textarea>' +
      '<div class="cm-cnt" id="cmCnt">0 / ' + MAX_TEXT + '</div>' +
      '<div class="cm-lbl">نوع المنشور</div>' +
      '<div class="cm-chips" style="margin:0">' +
        '<button class="cm-chip on" type="button" data-k="">عام</button>' +
        '<button class="cm-chip" type="button" data-k="gym">الجيم</button>' +
        '<button class="cm-chip" type="button" data-k="food">الأكل</button>' +
        '<button class="cm-chip" type="button" data-k="progress">تقدمي</button>' +
      '</div>' +
      '<div class="cm-note"><svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:#8a5a12;fill:none;stroke-width:1.9;flex:none;margin-top:2px"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>اللي هيشوفه: المشتركين في مجتمع ششتاوي بس.</span></div>' +
      '<button class="cm-pub" type="button" id="cmPub">انشر</button>'
    );
    var kind = '';
    var textEl = $('#cmText', w), cntEl = $('#cmCnt', w), prev = $('#cmPrev', w), pick = $('#cmPick', w);
    var chips = w.querySelectorAll('.cm-chip');
    [].forEach.call(chips, function (b) {
      b.onclick = function () {
        [].forEach.call(chips, function (x) { x.classList.toggle('on', x === b); });
        kind = b.getAttribute('data-k') || '';
      };
    });
    textEl.oninput = function () { cntEl.textContent = String(textEl.value.length) + ' / ' + MAX_TEXT; };
    $('.cm-x', w).onclick = function () { w.close(); };
    pick.onclick = function () { $('#cmFile', w).click(); };
    $('#cmFile', w).onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      pick.textContent = 'بنجهز الصورة…';
      shrink(file).then(function (d) {
        img = d;
        prev.innerHTML = '<div class="cm-prev"><img src="' + d + '" alt=""><button class="rm" type="button">تغيير الصورة</button></div>';
        prev.querySelector('.rm').onclick = function () {
          img = ''; prev.innerHTML = ''; pick.style.display = '';
        };
        pick.style.display = 'none';
      }).catch(function () { pick.textContent = 'الصورة مش مقبولة — جرّب صورة تانية'; });
    };
    $('#cmPub', w).onclick = function () {
      var btn = this, txt = String(textEl.value || '').trim();
      if (!txt && !img) { toast('اكتب حاجة أو ضيف صورة'); return; }
      btn.disabled = true; btn.textContent = 'بنشر…';
      publish({ text: txt.slice(0, MAX_TEXT), img: img, kind: kind }).then(function () {
        w.close(); toast('اتنشر ✓');
      }).catch(function (err) {
        btn.disabled = false; btn.textContent = 'انشر';
        toast(errText(err));
      });
    };
  }

  function publish(o) {
    var f = S.fb, F = f.F;
    var data = {
      tid: MODE === 'coach' ? 'coach' : S.tid,
      uid: S.user.uid,
      name: MODE === 'coach' ? 'الكابتن ششتاوي' : (S.name || 'متدرب'),
      text: o.text || '',
      kind: o.kind || '',
      img: o.img || '',
      ts: Date.now(),
      likes: [],
      nComments: 0
    };
    return F.addDoc(F.collection(f.db, 'community'), data).then(function (ref) {
      S.posts.unshift({
        id: ref.id, tid: data.tid, uid: data.uid, name: data.name, text: data.text,
        kind: data.kind, img: data.img, ts: data.ts, likes: [], nComments: 0
      });
      S.done = false;
      paint();
      if (MODE === 'coach') notifyCoachPost(data);
      else notifyTid('coach', 'بوست جديد من ' + who(), short(data.text || '') || 'بوست صورة جديد في المجتمع');
      return ref.id;
    });
  }

  function openComments(p) {
    var f = S.fb, F = f.F;
    var w = overlay(
      '<h3>' + esc(p.name || 'البوست') + '<button class="cm-x" type="button"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></h3>' +
      (p.text ? '<p class="cm-cap" style="margin:0 0 10px">' + esc(p.text) + '</p>' : '') +
      '<div id="cmList"><div class="cm-empty">بنجيب التعليقات…</div></div>' +
      (S.canPost ? '<div id="cmRep" class="cm-rep" hidden></div>' +
        '<div class="cm-cin"><input id="cmIn" maxlength="' + MAX_CMT + '" placeholder="اكتب تعليق…"><button class="cm-send" type="button" id="cmSend"><svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-3-6-7-2Z"/></svg></button></div>'
        : '<div class="cm-lock" style="margin:8px 0 0"><span>اشتراكك واقف — تقدر تقرا التعليقات بس.</span></div>')
    );
    $('.cm-x', w).onclick = function () { w.close(); };
    var list = $('#cmList', w);
    var replyTo = null;
    var repEl = $('#cmRep', w);

    function setReply(c) {
      replyTo = c;
      if (!repEl) return;
      if (!c) { repEl.hidden = true; repEl.innerHTML = ''; return; }
      repEl.hidden = false;
      repEl.innerHTML = 'بترد على <b>' + esc(c.name || 'متدرب') + '</b><button type="button" aria-label="إلغاء الرد">×</button>';
      repEl.querySelector('button').onclick = function () { setReply(null); };
      var inp = $('#cmIn', w);
      if (inp) { inp.placeholder = 'اكتب رد على ' + (c.name || 'متدرب') + '…'; try { inp.focus(); } catch (e) {} }
    }

    function cOne(c, isReply) {
      var isC = c.tid === 'coach';
      var liked = (c.likes || []).indexOf(S.user ? S.user.uid : '') >= 0;
      var n = (c.likes || []).length;
      return '<div class="cm-cmt' + (isReply ? ' cm-reply' : '') + '" data-id="' + esc(c.id) + '">' +
        '<span class="cm-av' + (isC ? ' coach' : '') + '">' + esc(String(c.name || '؟').charAt(0)) + '</span>' +
        '<div class="cm-cbody' + (isC ? ' coach' : '') + (MODE === 'coach' ? ' cm-hasdots' : '') + '">' +
          '<b>' + esc(c.name || 'متدرب') + '</b>' +
          (isReply && c.toName ? '<span class="cm-to">رد على ' + esc(c.toName) + '</span>' : '') +
          '<p>' + esc(c.text || '') + '</p>' +
          '<div class="cm-cacts">' +
            '<button class="cm-clike' + (liked ? ' on' : '') + '" type="button" aria-label="لايك">' +
              '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z"/></svg><span>' + (n ? num(n) : '') + '</span></button>' +
            (S.canPost ? '<button class="cm-creply" type="button">رد</button>' : '') +
            '<small>' + ago(c.ts) + '</small>' +
          '</div>' +
          (MODE === 'coach' ? '<button class="cm-cdots" type="button" aria-label="خيارات"><svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg></button>' : '') +
        '</div></div>';
    }

    function paintComments(docs) {
      if (!docs.length) { list.innerHTML = '<div class="cm-empty" style="padding:14px">مفيش تعليقات لسه — كن أول واحد.</div>'; return; }
      var all = docs.map(function (d) { var v = d.data() || {}; v.id = d.id; return v; });
      var byId = {};
      all.forEach(function (c) { byId[c.id] = c; });
      /* الرد على رد بيتعرض تحت صاحب السلسلة نفسه (مستويين بس)، ومكتوب فوقه بيرد على مين */
      function rootOf(c) {
        var cur = c, guard = 0;
        while (cur.parentId && byId[cur.parentId] && guard++ < 60) cur = byId[cur.parentId];
        return cur.id;
      }
      var groups = {}, order = [];
      all.forEach(function (c) {
        var r = rootOf(c);
        if (!groups[r]) { groups[r] = []; order.push(r); }
        groups[r].push(c);
      });
      list.innerHTML = order.map(function (rid) {
        var g = groups[rid] || [];
        if (!g.length) return '';
        var head = g[0], rest = g.slice(1);
        return cOne(head, false) + (rest.length ? '<div class="cm-kids">' + rest.map(function (k) { return cOne(k, true); }).join('') + '</div>' : '');
      }).join('');
      if (MODE === 'coach') {
        [].forEach.call(list.querySelectorAll('.cm-cmt'), function (el) {
          var b = el.querySelector('.cm-cdots');
          if (b) b.onclick = function () { openCommentMenu(p, el.getAttribute('data-id'), w, paintComments); };
        });
      }
      [].forEach.call(list.querySelectorAll('.cm-cmt'), function (el) {
        var id = el.getAttribute('data-id'), c = byId[id];
        if (!c) return;
        var lk = el.querySelector('.cm-clike');
        if (lk) lk.onclick = function () { toggleCommentLike(p, c, lk); };
        var rp = el.querySelector('.cm-creply');
        if (rp) rp.onclick = function () { setReply(c); };
      });
    }

    function fetchC() {
      return F.getDocs(F.query(F.collection(f.db, 'community', p.id, 'comments'), F.orderBy('ts', 'asc'), F.limit(100)))
        .then(function (snap) { paintComments(snap.docs); return snap.docs; })
        .catch(function () { list.innerHTML = '<div class="cm-empty" style="padding:14px">مش قادر أجيب التعليقات — جرّب تاني.</div>'; });
    }
    fetchC();
    var send = $('#cmSend', w), inp = $('#cmIn', w);
    if (send) send.onclick = function () {
      var t = String(inp.value || '').trim();
      if (!t) return;
      send.disabled = true;
      var parent = replyTo;
      F.addDoc(F.collection(f.db, 'community', p.id, 'comments'), {
        tid: MODE === 'coach' ? 'coach' : S.tid,
        uid: S.user.uid,
        name: MODE === 'coach' ? 'الكابتن ششتاوي' : (S.name || 'متدرب'),
        text: t.slice(0, MAX_CMT),
        ts: Date.now(),
        likes: [],
        parentId: parent ? parent.id : '',
        toUid: parent ? (parent.uid || '') : '',
        toName: parent ? (parent.name || '') : ''
      }).then(function () {
        inp.value = ''; send.disabled = false;
        setReply(null);
        if (inp) inp.placeholder = 'اكتب تعليق…';
        F.updateDoc(F.doc(f.db, 'community', p.id), { nComments: F.increment(1) }).catch(function () {});
        p.nComments = Number(p.nComments || 0) + 1;
        paint();
        fetchC();
        notifyCommentFlow(p, parent, t);
      }).catch(function (err) { send.disabled = false; toast(errText(err)); });
    };
  }

  /* لايك على تعليق: بيتخزن جوه التعليق نفسه، وصاحب التعليق بيجيله إشعار (مش الكابتن، اللايك مش نشر) */
  function toggleCommentLike(p, c, btn) {
    var f = S.fb, F = f.F, me = S.user ? S.user.uid : '';
    if (!me) return;
    var liked = (c.likes || []).indexOf(me) >= 0;
    var ref = F.doc(f.db, 'community', p.id, 'comments', c.id);
    c.likes = liked ? (c.likes || []).filter(function (x) { return x !== me; }) : (c.likes || []).concat([me]);
    if (btn) {
      btn.classList.toggle('on', !liked);
      var sp = btn.querySelector('span');
      if (sp) sp.textContent = c.likes.length ? num(c.likes.length) : '';
    }
    F.updateDoc(ref, liked ? { likes: F.arrayRemove(me) } : { likes: F.arrayUnion(me) }).catch(function () {
      c.likes = liked ? (c.likes || []).concat([me]) : (c.likes || []).filter(function (x) { return x !== me; });
      if (btn) { btn.classList.toggle('on', liked); var s2 = btn.querySelector('span'); if (s2) s2.textContent = c.likes.length ? num(c.likes.length) : ''; }
      toast('اللايك مش راضي يتحفظ — جرّب تاني');
    });
    if (!liked && c.uid && c.uid !== me && c.tid && c.tid !== 'coach') {
      notifyTid(c.tid, 'إعجاب بتعليقك', (MODE === 'coach' ? 'الكابتن ششتاوي' : (S.name || 'متدرب')) + ' عمل لايك على تعليقك: ' + String(c.text || '').slice(0, 80));
    }
  }

  function openMenu(p) {
    var w = overlay(
      '<h3>بوست ' + esc(p.name || '') + '</h3>' +
      '<button class="cm-mbtn danger" type="button" id="cmDel"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>حذف البوست</button>' +
      '<button class="cm-mbtn" type="button" id="cmCmts"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4Z"/></svg>التعليقات (حذف تعليق)</button>' +
      '<button class="cm-mbtn ghost" type="button" id="cmCancel">إلغاء</button>'
    );
    $('#cmCancel', w).onclick = function () { w.close(); };
    $('#cmCmts', w).onclick = function () { w.close(); openComments(p); };
    $('#cmDel', w).onclick = function () { delPost(p, w); };
  }

  function delPost(p, w) {
    var f = S.fb, F = f.F;
    if (!confirm('تحذف البوست ده؟ هيتشال من عند كل المتدربين.')) return;
    var ref = F.doc(f.db, 'community', p.id);
    F.getDocs(F.collection(f.db, 'community', p.id, 'comments')).then(function (snap) {
      return Promise.all(snap.docs.map(function (d) { return F.deleteDoc(d.ref).catch(function () {}); }));
    }).catch(function () {}).then(function () {
      return F.deleteDoc(ref);
    }).then(function () {
      dropPost(p, w);
    }).catch(function (err) { toast(errText(err)); });
  }

  function openCommentMenu(p, cid, parentW, repaint) {
    var w = overlay(
      '<h3>تعليق<button class="cm-x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></h3>' +
      '<button class="cm-mbtn danger" type="button" id="cmCmtDel"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>حذف التعليق</button>' +
      '<button class="cm-mbtn ghost" type="button" id="cmCmtCancel">إلغاء</button>'
    );
    $('.cm-x', w).onclick = function () { w.close(); };
    $('#cmCmtCancel', w).onclick = function () { w.close(); };
    $('#cmCmtDel', w).onclick = function () { w.close(); delComment(p, cid, parentW, repaint); };
  }

  /* البوست بيتشال من الشاشة على طول، وبعدين بنقرا القائمة من السيرفر تاني
     عشان مايفضلش ظاهر حاجة اتحذفت */
  function dropPost(p, w) {
    S.posts = S.posts.filter(function (x) { return x.id !== p.id; });
    if (w) w.close();
    var h = host();
    if (h) {
      var el = h.querySelector('.cm-post[data-id="' + p.id + '"]');
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    paint();
    toast('اتحذف');
    load().then(function () { paint(); }).catch(function () {});
  }

  function delComment(p, cid, w, repaint) {
    var f = S.fb, F = f.F;
    if (!confirm('تحذف التعليق ده؟')) return;
    F.deleteDoc(F.doc(f.db, 'community', p.id, 'comments', cid)).then(function () {
      F.updateDoc(F.doc(f.db, 'community', p.id), { nComments: F.increment(-1) }).catch(function () {});
      p.nComments = Math.max(0, Number(p.nComments || 0) - 1);
      paint();
      F.getDocs(F.query(F.collection(f.db, 'community', p.id, 'comments'), F.orderBy('ts', 'asc'), F.limit(100)))
        .then(function (snap) { repaint(snap.docs); }).catch(function () {});
      toast('اتحذف');
    }).catch(function (err) { toast(errText(err)); });
  }

  /* ---------- إشعارات ---------- */
  function token() {
    try { return S.user ? S.user.getIdToken() : Promise.resolve(''); } catch (e) { return Promise.resolve(''); }
  }
  function post(url, body) {
    return token().then(function (t) {
      if (!t) return null;
      return fetch(WORKER + url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t },
        body: JSON.stringify(body || {})
      }).then(function (r) { return r.json().catch(function () { return null; }); }).catch(function () { return null; });
    });
  }
  /* كل الإشعارات بتخرج من هنا. to='coach' بيروح لأجهزة الكابتن، وغير كده لصاحب tid. */
  function notifyTid(tid, title, body) {
    tid = String(tid || '');
    if (!tid) return Promise.resolve(null);
    if (tid === 'coach') return post('/community-push', { to: 'coach', title: title, body: body, url: COACH_URL })
      .then(function (r) { if (!r || r.ok !== true) return post('/to-coach', { tid: S.tid, name: S.name || 'متدرب', text: title + ': ' + body }); return r; })
      .catch(function () {});
    return post('/community-notify', { tid: tid, title: title, body: body, url: APP_URL }).catch(function () {});
  }
  function who() { return MODE === 'coach' ? 'الكابتن ششتاوي' : (S.name || 'متدرب'); }
  function short(t) { return String(t || '').replace(/\s+/g, ' ').trim().slice(0, 120); }

  /* بوست جديد من متدرب → الكابتن. بوست الكابتن مش بيبلّغ نفسه. */
  function notifyCoachPost(d) { /* الكابتن كتب: مفيش إشعار لنفسه */ }

  /* تعليق أو رد جديد: بنبلّغ صاحب التعليق اللي اترد عليه، وصاحب البوست، والكابتن لو اللي كتب متدرب */
  function notifyCommentFlow(p, parent, txt) {
    var me = S.user ? S.user.uid : '';
    var body = short(txt);
    var sent = [];
    function once(tid, title, text) {
      tid = String(tid || '');
      if (!tid || sent.indexOf(tid + '|' + title) >= 0) return;
      sent.push(tid + '|' + title);
      notifyTid(tid, title, text);
    }
    if (parent) {
      if (parent.uid && parent.uid !== me && parent.tid && parent.tid !== 'coach') once(parent.tid, 'رد على تعليقك', who() + ': ' + body);
      if (p.uid && p.uid !== me && p.tid && p.tid !== 'coach' && p.tid !== parent.tid) once(p.tid, 'رد جديد على بوستك', who() + ': ' + body);
    } else if (p.uid && p.uid !== me && p.tid && p.tid !== 'coach') {
      once(p.tid, 'تعليق جديد على بوستك', who() + ': ' + body);
    }
    if (MODE === 'trainee') {
      notifyTid('coach', parent ? ('رد جديد من ' + who()) : ('تعليق جديد من ' + who()), body + (p.text ? (' — على بوست: ' + short(p.text).slice(0, 60)) : ''));
    }
  }

  /* لايك على بوست → صاحب البوست (لو مش هو اللي عمل اللايك) */
  function notifyPostLike(p) {
    var me = S.user ? S.user.uid : '';
    if (!p.uid || p.uid === me || !p.tid || p.tid === 'coach') return;
    notifyTid(p.tid, 'إعجاب ببوستك', who() + ' عمل لايك على بوستك');
  }

  /* ---------- نضافة المجتمع ---------- */
  function prune() {
    var f = S.fb, F = f.F;
    if (MODE === 'coach') {
      /* مرة واحدة كل 24 ساعة بدل كل فتحة: استعلام العدّ كان بيترفض (429) مع كل تحميل */
      try { if (Date.now() - Number(localStorage.getItem('csh_community_prune_at') || 0) < 86400000) return Promise.resolve(null); } catch (e) {}
      return F.getDocs(F.query(F.collection(f.db, 'community'), F.orderBy('ts', 'asc'), F.limit(MAX_KEEP + 20))).then(function (snap) {
        try { localStorage.setItem('csh_community_prune_at', String(Date.now())); } catch (e) {}
        if (snap.size <= MAX_KEEP) return null;
        return F.getDocs(F.query(F.collection(f.db, 'community'), F.orderBy('ts', 'asc'), F.limit(20))).then(function (snap) {
          return Promise.all(snap.docs.map(function (d) { return F.deleteDoc(d.ref).catch(function () {}); }));
        });
      }).catch(function () {});
    }
    var cut = Date.now() - OLD_DAYS * 86400000;
    return F.getDocs(F.query(F.collection(f.db, 'community'), F.where('ts', '<', cut), F.limit(5))).then(function (snap) {
      return Promise.all(snap.docs.map(function (d) { return F.deleteDoc(d.ref).catch(function () {}); }));
    }).catch(function () {});
  }

  /* ---------- أدوات صغيرة ---------- */
  function toast(m) {
    try { if (typeof window.toast === 'function') return window.toast(m); } catch (e) {}
    var t = document.getElementById('cmToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'cmToast';
      t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:99970;background:#3b2410;color:#ffe9cc;border-radius:99px;padding:10px 18px;font:700 13px system-ui,Tahoma;box-shadow:0 8px 24px #0006;max-width:88vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = m; t.style.opacity = '1';
    clearTimeout(t._h); t._h = setTimeout(function () { t.style.opacity = '0'; }, 2600);
  }
  function errText(e) {
    var c = String((e && (e.code || e.message)) || '');
    if (/permission|insufficient/i.test(c)) return 'المجتمع لسه بيتفعّل — جرّب تاني بعد شوية';
    if (/offline|unavailable|network|timeout/i.test(c)) return 'النت واقف — جرّب لما يرجع';
    return 'حصلت مشكلة — جرّب تاني';
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    var h = host(); if (!h) return;
    if (S.started) { if (S.stale) { S.stale = false; refresh(); } return; }
    S.started = true;
    css(); shell(h);
    /* 1) اعرض آخر بوستات محفوظة على الجهاز فورًا — قبل أي شبكة */
    var cached = cacheGet();
    if (cached) { S.posts = cached; S.done = cached.length < 10; paint(); }
    /* 2) وبعدين هات الجديد في الخلفية */
    fb().then(function (f) {
      return waitUser(f).then(function (u) {
        S.user = u;
        if (!u) { S.err = 'محتاج تكون فاتح التطبيق بحسابك عشان تشوف المجتمع.'; paint(); return; }
        S.tid = myTid();
        S.name = MODE === 'coach' ? 'الكابتن ششتاوي' : myName();
        /* العضوية تتسجل مرة واحدة لكل حساب على الجهاز — مش كل فتحة */
        var ensureMember = function () {
          return f.F.setDoc(f.F.doc(f.db, 'communityMembers', u.uid), { tid: S.tid || '', ts: Date.now() }, { merge: true })
            .then(function () { store('csh_cm_mem', u.uid); }).catch(function () {});
        };
        S.ensureMember = ensureMember; S.memRetry = 0;
        var mem = (MODE === 'coach' || store('csh_cm_mem') === u.uid) ? Promise.resolve() : ensureMember();
        /* الاشتراك والبوستات في نفس الوقت — مش واحد ورا التاني */
        var subP = checkSub(f, S.tid).then(function (sub) {
          S.canPost = !!(sub && sub.ok);
          if (sub && sub.name) S.name = sub.name;
        }).catch(function () {});
        var feedP = mem.then(function () { return fetchFeed(); });
        return Promise.all([subP, feedP]).then(function () {
          paint();
          var newest = S.posts.length ? S.posts[0].ts : 0;
          S.seen = Number(store('csh_cm_seen') || 0);
          if (newest > S.seen) store('csh_cm_seen', String(newest));
          dot(false);
          try { prune(); } catch (e) {}
        });
      });
    }).catch(function (err) {
      S.err = errText(err);
      paint();
    });
  }

  function refresh() {
    if (!S.started) return boot();
    if (!S.user) return;
    fetchFeed();
  }

  /* نقطة حمرا على تاب المجتمع لو فيه بوستات جديدة */
  function dot(on) {
    var b = document.querySelector('#tabs button[data-t="community"]') || document.querySelector('[data-p="community"]');
    if (!b) return;
    var d = b.querySelector('.cm-badge');
    if (on && !d) { d = document.createElement('i'); d.className = 'cm-badge'; b.appendChild(d); }
    if (!on && d) d.remove();
  }
  function checkNew() {
    if (MODE === 'coach') return;
    fb().then(function (f) {
      var F = f.F;
      var ready = Promise.resolve();
      /* أول مرة: نسجل العضوية عشان القراءة تتسمح، وبعد كده بنفتكرها على الجهاز */
      if (!store('csh_cm_mem')) {
        ready = waitUser(f).then(function (u) {
          if (!u) throw new Error('no-user');
          var t = myTid();
          return F.setDoc(F.doc(f.db, 'communityMembers', u.uid), { tid: t || '', ts: Date.now() }, { merge: true })
            .then(function () { store('csh_cm_mem', u.uid); });
        });
      }
      return ready.then(function () {
        return F.getDocs(F.query(F.collection(f.db, 'community'), F.orderBy('ts', 'desc'), F.limit(1)));
      }).then(function (snap) {
        var ts = snap.docs.length ? Number((snap.docs[0].data() || {}).ts || 0) : 0;
        var seen = Number(store('csh_cm_seen') || 0);
        if (ts > seen) dot(true); else dot(false);
      });
    }).catch(function () {});
  }

  window.CSHCommunity = {
    boot: boot,
    refresh: refresh,
    checkNew: checkNew,
    markStale: function () { S.stale = true; }
  };

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    var h = host();
    if (!h || h.classList.contains('hidden')) return;
    if (S.started) refresh();
  });

  try {
    var _h = host();
    if (_h && window.MutationObserver) {
      new MutationObserver(function () { if (!_h.classList.contains('hidden')) boot(); })
        .observe(_h, { attributes: true, attributeFilter: ['class'] });
    }
  } catch (e) {}

  if (document.body) { try { css(); } catch (e) {} } else { document.addEventListener('DOMContentLoaded', function () { try { css(); } catch (e) {} }); }

  setTimeout(function () {
    var h = host();
    if (h && !h.classList.contains('hidden')) boot();
    else checkNew();
  }, 3500);
})();
