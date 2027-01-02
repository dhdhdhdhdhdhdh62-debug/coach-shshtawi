/* ===== كارت تقييم المتدرب =====
   بيظهر بعد ما المتدرب يخلّص تمرين النهارده، مرة واحدة كل 30 يوم.
   التقييم بيوصل للكابتن غير منشور، وهو اللي يوافق ينشره على صفحة العرض.
   الكارت ملف مستقل: مش بيلمس أي حاجة في التطبيق، وممكن يتقفل في أي وقت
   من غير ما يوقف التمرين. */
(function () {
  'use strict';
  var DAY = 86400000, EVERY = 15 * DAY, SNOOZE = 7 * DAY;   /* مرتين في الشهر */
  var K_AT = 'csh_review_at', K_SNOOZE = 'csh_review_snooze', K_DRAFT = 'csh_review_draft';
  var $ = function (id) { return document.getElementById(id) };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function num(k) { try { return Number(localStorage.getItem(k)) || 0 } catch (e) { return 0 } }
  function stamp(k, v) { try { localStorage.setItem(k, String(v)) } catch (e) {} }
  function toastMsg(m) { try { if (typeof window.toast === 'function') return window.toast(m) } catch (e) {} }

  /* ===== التصميم ===== */
  function css() {
    if ($('cshRevCss')) return;
    var s = document.createElement('style');
    s.id = 'cshRevCss';
    s.textContent =
      '.cshr-ov{position:fixed;inset:0;z-index:99997;background:#3b21084d;display:flex;align-items:flex-end;justify-content:center;padding:12px;animation:cshr-in .22s ease}'
      + '.cshr-box{width:100%;max-width:460px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);border:1px solid var(--line,#d4b48a);border-radius:22px;padding:16px 16px 14px;box-shadow:0 18px 44px #3b210833;font-family:Cairo,Tahoma,system-ui,sans-serif}'
      + '.cshr-hd{display:flex;align-items:flex-start;gap:10px}'
      + '.cshr-hd h3{margin:0;font-size:18px;font-weight:800;line-height:1.4;flex:1}'
      + '.cshr-x{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#d4b48a);background:var(--panel2,#efd8b8);color:var(--mut,#7a5a3a);font:700 17px/1 Cairo,sans-serif;cursor:pointer}'
      + '.cshr-sub{margin:6px 0 0;font-size:13px;line-height:1.75;color:var(--mut,#7a5a3a)}'
      + '.cshr-stars{display:flex;gap:6px;justify-content:center;margin:14px 0 4px}'
      + '.cshr-stars button{flex:1;max-width:62px;min-height:52px;border:1px solid var(--line,#d4b48a);background:var(--panel2,#efd8b8);color:#c2a678;border-radius:14px;font-size:26px;line-height:1;cursor:pointer;transition:transform .1s}'
      + '.cshr-stars button:active{transform:scale(.95)}'
      + '.cshr-stars button.on{background:#ffa5522e;border-color:var(--gold,#ffa552);color:var(--gold2,#8a4a12)}'
      + '.cshr-stars button.on i{font-style:normal}'
      + '.cshr-word{text-align:center;font-size:13px;font-weight:700;color:var(--gold2,#8a4a12);min-height:18px;margin-bottom:6px}'
      + '.cshr-ta{width:100%;box-sizing:border-box;min-height:64px;resize:vertical;border:1px solid var(--line,#d4b48a);background:var(--panel2,#fffdf8);color:var(--txt,#3b2108);border-radius:14px;padding:10px 12px;font:500 14px/1.7 Cairo,Tahoma,sans-serif}'
      + '.cshr-ta:focus{outline:2px solid var(--gold,#ffa552);outline-offset:1px}'
      + '.cshr-cnt{text-align:left;font-size:11px;color:var(--mut,#7a5a3a);margin:4px 2px 0}'
      + '.cshr-bt{display:flex;gap:8px;margin-top:12px;align-items:center}'
      + '.cshr-go{flex:1;min-height:48px;border:0;border-radius:14px;background:linear-gradient(180deg,#ffb968,#ff963d);color:#2b1c07;font:800 16px/1 Cairo,sans-serif;cursor:pointer}'
      + '.cshr-go:disabled{opacity:.5;cursor:default}'
      + '.cshr-skip{border:0;background:none;color:var(--mut,#7a5a3a);font:700 13px/1 Cairo,sans-serif;padding:12px 6px;cursor:pointer}'
      + '.cshr-note{margin:10px 0 0;font-size:11.5px;line-height:1.7;color:var(--mut,#7a5a3a);text-align:center}'
      + '@keyframes cshr-in{from{opacity:0}to{opacity:1}}'
      + '@media(min-width:761px){.cshr-ov{align-items:center}}'
      + '@media(prefers-reduced-motion:reduce){.cshr-ov{animation:none}}';
    document.head.appendChild(s);
  }

  var WORDS = { 1: 'مش حلو', 2: 'مقبول', 3: 'كويس', 4: 'حلو جدًا', 5: 'ممتاز' };
  var stars = 0, name = '';

  function paintStars() {
    var row = $('cshrStars');
    if (!row) return;
    [].forEach.call(row.querySelectorAll('button'), function (b, i) {
      b.classList.toggle('on', i < stars);
      b.setAttribute('aria-pressed', i < stars ? 'true' : 'false');
    });
    var w = $('cshrWord'); if (w) w.textContent = stars ? WORDS[stars] : '';
    var go = $('cshrGo'); if (go) go.disabled = !stars;
  }

  function build() {
    if (window.__cshTakeScreen && !window.__cshTakeScreen('review')) { setTimeout(function () { try { ask() } catch (e) {} }, 5000); return }
    css();
    var old = $('cshRev'); if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'cshRev'; ov.className = 'cshr-ov';
    ov.innerHTML =
      '<div class="cshr-box" role="dialog" aria-modal="true" aria-labelledby="cshrT">'
      + '<div class="cshr-hd"><h3 id="cshrT">قيّم تجربتك مع الكابتن</h3>'
      + '<button type="button" class="cshr-x" id="cshrX" aria-label="إغلاق">✕</button></div>'
      + '<p class="cshr-sub">رأيك اختياري خالص. لو كتبت جملة، بتساعد اللي لسه بيفكر يبدأ.</p>'
      + '<div class="cshr-stars" id="cshrStars" role="group" aria-label="تقييمك من 5">'
      + [1, 2, 3, 4, 5].map(function (i) {
        return '<button type="button" data-v="' + i + '" aria-label="' + i + ' من 5"><i>★</i></button>';
      }).join('')
      + '</div>'
      + '<div class="cshr-word" id="cshrWord"></div>'
      + '<textarea class="cshr-ta" id="cshrTa" maxlength="200" placeholder="اكتب جملة قصيرة… (اختياري)"></textarea>'
      + '<div class="cshr-cnt" id="cshrCnt" dir="ltr"></div>'
      + '<div class="cshr-bt"><button type="button" class="cshr-go" id="cshrGo" disabled>ابعت تقييمي</button>'
      + '<button type="button" class="cshr-skip" id="cshrSkip">مش دلوقتي</button></div>'
      + '<p class="cshr-note">الكابتن بيشوف تقييمك الأول، ومش بينشر غير اللي يوافق عليه.</p>'
      + '</div>';
    document.body.appendChild(ov);

    $('cshrStars').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      stars = Number(b.dataset.v) || 0; paintStars();
    });
    $('cshrTa').addEventListener('input', function () {
      var t = $('cshrCnt'); if (t) t.textContent = this.value.length ? this.value.length + ' / 200' : '';
    });
    $('cshrX').onclick = $('cshrSkip').onclick = function () { hide(true) };
    $('cshrGo').onclick = send;
    ov.addEventListener('click', function (e) { if (e.target === ov) hide(true) });
    document.addEventListener('keydown', onKey);
    paintStars();
    try { $('cshrTa').focus({ preventScroll: true }) } catch (e) {}
  }
  function onKey(e) { if (e.key === 'Escape') hide(true) }

  function hide(snooze) {
    var ov = $('cshRev');
    if (ov) ov.remove();
    if (window.__cshFreeScreen) window.__cshFreeScreen('review');
    document.removeEventListener('keydown', onKey);
    if (snooze) stamp(K_SNOOZE, Date.now());
  }

  /* ===== الحفظ ===== */
  function tidNow() {
    try { var c = window.__CSH; if (c && c.tid) return String(c.tid) } catch (e) {}
    try {
      var h = (location.hash || '').slice(1).trim();
      if (/^[a-z0-9]{16,40}$/.test(h)) return h;
      var s = localStorage.getItem('csh_tid') || '';
      if (/^[a-z0-9]{16,40}$/.test(s)) return s;
    } catch (e) {}
    return '';
  }
  function nameNow() {
    if (name) return name;
    try { var t = window.__CSH && window.__CSH.T; if (t && t.name) return String(t.name) } catch (e) {}
    return '';
  }

  async function fb() {
    var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
    var m = await Promise.all([
      import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')
    ]);
    var App = m[0], Au = m[1], F = m[2];
    var app = (App.getApps && App.getApps().length) ? App.getApp() : App.initializeApp(window.firebaseConfig || window.FIREBASE_CONFIG);
    var auth = Au.getAuth(app);
    if (!auth.currentUser) {
      /* منسجّلش مجهول لو فيه جلسة كابتن محفوظة على نفس المتصفح */
      try { if (window.cshAuthGuard) await window.cshAuthGuard.ensureUser({ auth: auth, signInAnonymously: Au.signInAnonymously, waitMs: 8000 }); else await Au.signInAnonymously(auth) } catch (e) {}
    }
    var db = window.cshDb ? window.cshDb(F, app) : F.getFirestore(app);
    return { F: F, db: db, auth: auth };
  }

  async function send() {
    var tid = tidNow();
    if (!stars) { toastMsg('اختار النجوم الأول'); return }
    if (!tid) { toastMsg('افتح التطبيق من لينك الكابتن الأول'); return }
    var go = $('cshrGo'); if (go) { go.disabled = true; go.textContent = 'بنبعت…' }
    var text = '';
    try { text = String($('cshrTa').value || '').replace(/\s+/g, ' ').trim().slice(0, 200) } catch (e) {}
    var now = Date.now();
    try {
      var c = await fb();
      var uid = (c.auth.currentUser && c.auth.currentUser.uid) || '';
      if (!uid) throw new Error('no-auth');
      var ref = c.F.doc(c.db, 'reviews', tid);
      var snap = null;
      try { snap = await c.F.getDoc(ref) } catch (e) {}
      var payload = {
        tid: tid, name: String(nameNow() || '').slice(0, 40), stars: stars, text: text,
        createdAt: (snap && snap.exists() && Number(snap.data().createdAt)) || now,
        updatedAt: now, published: false, uid: uid
      };
      if (snap && snap.exists()) {
        /* تقييم جديد بيرجع غير منشور، حتى لو القديم كان منشور */
        payload.publishedAt = null;
        await c.F.setDoc(ref, payload, { merge: true });
      } else {
        payload.publishedAt = null;
        await c.F.setDoc(ref, payload);
      }
      stamp(K_AT, now);
      try { localStorage.removeItem(K_DRAFT) } catch (e) {}
      hide(false);
      toastMsg('وصل تقييمك للكابتن، شكرًا 💛');
    } catch (e) {
      /* مفيش نت أو القواعد لسه ما اتنشرتش: منضيّعش كلامه */
      try { localStorage.setItem(K_DRAFT, JSON.stringify({ stars: stars, text: text, at: now })) } catch (x) {}
      if (go) { go.disabled = false; go.textContent = 'ابعت تقييمي' }
      toastMsg('مقدرناش نبعته دلوقتي — كلامك محفوظ وجرّب تاني');
    }
  }

  /* ===== متى يظهر ===== */
  function snoozed() { return Date.now() - num(K_SNOOZE) < SNOOZE }
  function recentLocal() { return Date.now() - num(K_AT) < EVERY }

  /* يظهر بعد ما يقفل تقييم الحصة (لو ظاهر)، عشان مفيش اتنين فوق بعض */
  function ask() {
    if (snoozed()) return;   /* الحد بيتقرا من السيرفر جوه show() عشان زرار الكابتن يفتحه */
    var waitFor = 0;
    (function tick() {
      if (document.getElementById('cshRev')) return;
      var busy = document.getElementById('rate') || (window.__cshScreen && window.__cshScreen.owner && window.__cshScreen.owner !== 'review');
      if (busy && waitFor < 120) { waitFor++; setTimeout(tick, 1000); return }
      show();
    })();
  }

  function show(opts) {
    opts = opts || {};
    if (opts.name) name = String(opts.name);
    if (document.getElementById('cshRev')) return;
    if (opts.force) { build(); return }
    /* بنسأل السيرفر الأول قبل ما نطلع الكارت، عشان لو قيّم من جهاز تاني ما يطلعش ويختفي */
    var tid = tidNow();
    if (!tid) { build(); return }
    fb().then(function (c) {
      return c.F.getDoc(c.F.doc(c.db, 'reviews', tid));
    }).then(function (snap) {
      if (snap && snap.exists()) {
        var d = snap.data() || {};
        var at = Number(d.updatedAt) || 0;
        var reopened = Number(d.reopenAt) || 0;
        /* الحد: مرتين في الشهر — إلا لو الكابتن فتحله تقييم بزرار من تطبيقه */
        if (at && Date.now() - at < EVERY && !(reopened && reopened >= at)) { stamp(K_AT, at); return }
      }
      build();
    }).catch(function () { build() });
  }

  window.CSH_REVIEWS = { ask: ask, show: show, hide: function () { hide(false) }, _stars: function (n) { stars = n; paintStars() } };

  /* ===== التشغيل التلقائي =====
     الصفحة الجديدة مش بتنادي الكارت بنفسها، فبنسأل لوحده: يظهر بعد ما المتدرب
     يسجّل تمرين النهارده (وفيه لوج بتاريخ النهارده). لو مفيش، مفيش كارت. */
  function hasToday() {
    try {
      var c = window.__CSH; if (!c) return false;
      var L = c.LOGS || [];
      var t = (typeof c.today === 'function') ? String(c.today()) : new Date().toISOString().slice(0, 10);
      for (var i = 0; i < L.length; i++) { if (L[i] && L[i].date === t && L[i].kind !== 'habit') return true }
    } catch (e) { console.error('[csh]', e) }
    return false;
  }
  function boot() {
    if (document.getElementById('cshRev')) return true;
    if (!hasToday()) return false;
    try { ask() } catch (e) { console.error('[csh]', e) }
    return true;
  }
  var boots = 0;
  function startBoot() {
    setTimeout(boot, 1500);
    var t = setInterval(function () {
      boots++;
      if (boot() || boots > 20) clearInterval(t);
    }, 15000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startBoot);
  else startBoot();
})();
