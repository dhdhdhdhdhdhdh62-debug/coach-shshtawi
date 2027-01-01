/* ===== متابعة المتدرب: ملخص أسبوعي + تنبيه لو ما سجلش + تنبيه قرب انتهاء الاشتراك =====
   - بيقرا من بيانات التطبيق نفسها (window.__CSH): مفيش أي قراءة زيادة من السيرفر.
   - الإشعارات بتتحجز على /schedule الموجود في الوركر — من غير أي لمس للوركر.
   - كل تنبيه مرة واحدة في اليوم، والتنبيه اللي وقته عدّى ما بيتبعتش متأخر.
   - تنبيه «لسه ما سجلتش» بيتحجز في الفترة 6 لـ 9 بالليل بس، عشان ما يوصلش
     لمتدرب سجل تمرينه الصبح. */
(function () {
  'use strict';
  var DAY = 86400000;
  var W = 'https://csh-push.cshcoach.workers.dev';
  var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var NUDGE_FROM = 18, NUDGE_AT = 21;      /* من 6 م لـ 9 م: نحدد تنبيه 9 م */
  var SUB_FROM = 9, SUB_AT = 17;           /* تنبيه الاشتراك 5 م */
  var WEEK_FROM = 12, WEEK_AT = 18;        /* ملخص الأسبوع يوم الجمعة 6 م */

  function tidOf() {
    try {
      var h = decodeURIComponent(String(location.hash || '').replace(/^#/, '').split('?')[0]);
      if (h) return h;
    } catch (e) {}
    try { return localStorage.getItem('csh_trainee_app_tid') || ''; } catch (e) { return ''; }
  }

  /* ===== إشعار الكابتن أول ما المتدرب يسجل تمرينه أو أكله =====
     بنلف دالة الحفظ بتاعة التطبيق (window.__save) عشان ما نلمسش صفحة التطبيق.
     النداء بيروح لـ /to-coach الموجود في الوركر بتوكن Firebase (حساب مجهول زي باقي التطبيق). */
  var PING_AUTH = null;
  function pingAuth() {
    if (PING_AUTH) return PING_AUTH;
    PING_AUTH = (async function () {
      var cfg = window.FIREBASE_CONFIG || window.firebaseConfig;
      if (!cfg || !cfg.apiKey) return null;
      var A = await import(FB + 'firebase-app.js'), Au = await import(FB + 'firebase-auth.js');
      var apps = [];
      try { apps = A.getApps() || []; } catch (e) { apps = []; }
      var app = null, i;
      for (i = 0; i < apps.length; i++) { if (apps[i] && apps[i].name === 'cshReminder') { app = apps[i]; break; } }
      if (!app) app = A.initializeApp(cfg, 'cshFollow');
      var auth = Au.getAuth(app);
      if (!auth.currentUser) { try { await Au.signInAnonymously(auth); } catch (e) { return null; } }
      return auth;
    })().catch(function () { return null; });
    return PING_AUTH;
  }

  function pingCoach(kind) {
    try {
      if (kind !== 'workout' && kind !== 'food') return;
      var gap = kind === 'workout' ? 3600000 : 7200000;   /* تمرين: مرة كل ساعة، أكل: كل ساعتين */
      var key = 'csh_ping_' + kind, last = 0;
      try { last = Number(localStorage.getItem(key)) || 0; } catch (e) {}
      if (Date.now() - last < gap) return;
      var tid = tidOf();
      if (!tid) return;
      pingAuth().then(function (auth) {
        if (!auth || !auth.currentUser) return;
        try { localStorage.setItem(key, String(Date.now())); } catch (e) {}
        auth.currentUser.getIdToken().then(function (tk) {
          var t = T();
          return fetch(W + '/to-coach', {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk },
            body: JSON.stringify({
              tid: tid,
              text: kind === 'workout' ? 'سجل تمرين النهارده ✅' : 'سجل أكله النهارده 🍽️',
              name: (t && t.name) ? String(t.name).slice(0, 40) : ''
            })
          });
        }).catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }

  /* بنلف دالة الحفظ مرة واحدة، وبنعيد اللف لو التطبيق حطّها من جديد. */
  function hookSave() {
    try {
      var orig = window.__save;
      if (typeof orig !== 'function' || orig.__cshPingHook) return;
      var wrapped = function (data, onFail) {
        try {
          if (data && data.kind === 'workout') pingCoach('workout');
          else if (data && data.kind === 'habit' && (data.food || data.prot)) pingCoach('food');
        } catch (e) {}
        return orig.apply(this, arguments);
      };
      wrapped.__cshPingHook = 1;
      window.__save = wrapped;
    } catch (e) {}
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function T() { try { return (window.__CSH && window.__CSH.T) || null; } catch (e) { return null; } }
  function LOGS() { try { var a = window.__CSH && window.__CSH.LOGS; return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function todayYmd() {
    try { var t = window.__CSH && window.__CSH.today && window.__CSH.today(); if (/^\d{4}-\d{2}-\d{2}$/.test(String(t))) return String(t); } catch (e) {}
    var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function ymd(v) { var s = String(v == null ? '' : v); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
  function dayNum(s) { var p = s.split('-'); return Date.UTC(+p[0], (+p[1]) - 1, +p[2]) / DAY; }
  function weekStart() {
    var n = dayNum(todayYmd());
    var dow = (new Date(n * DAY).getUTCDay() + 1) % 7;   /* السبت = 0 */
    return new Date((n - dow) * DAY).toISOString().slice(0, 10);
  }
  function fmtDate(s) {
    try { return new Date(dayNum(s) * DAY).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) { return s; }
  }
  function n1(v) { return (Math.round(v * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 }); }
  /* عربي مظبوط: يوم/يومين/أيام — تمرين/تمرينين/تمارين */
  function daysWord(n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : n + ' أيام'; }
  function exWord(n) { return n === 1 ? 'تمرين واحد' : n === 2 ? 'تمرينين' : n + ' تمارين'; }

  /* أيام البرنامج اللي فيها تمارين — ده المخطط الأسبوعي */
  function plannedDays(t) {
    var p = t && t.program;
    if (!p) return 0;
    var seen = {}, n = 0;
    if (Array.isArray(p.items)) p.items.forEach(function (it) { var d = Number(it.day) || 0; if (!seen[d]) { seen[d] = 1; n++; } });
    if (!n && Array.isArray(p.days)) n = p.days.length;
    return Math.min(7, n);
  }

  function weekStats() {
    var t = T(); if (!t) return null;
    var ws = weekStart(), today = todayYmd(), logs = LOGS();
    var days = {}, last = '';
    logs.forEach(function (l) {
      if (l.kind !== 'workout') return;
      var dt = ymd(l.date); if (!dt) return;
      if (dt >= ws && dt <= today) days[dt] = 1;
      if (dt > last) last = dt;
    });
    var done = Object.keys(days).length, planned = plannedDays(t);
    var bodies = [];
    logs.forEach(function (l) {
      if (l.kind !== 'body' || !(Number(l.weight) > 0)) return;
      var ms = Number(l.createdAt) || 0;
      var dt = ymd(l.date);
      var at = ms || (dt ? dayNum(dt) * DAY : 0);
      if (at) bodies.push({ at: at, w: Number(l.weight) });
    });
    bodies.sort(function (a, b) { return b.at - a.at; });
    var wnow = bodies.length ? bodies[0].w : null, dw = null;
    if (bodies.length > 1) {
      var prev = null, i;
      for (i = 1; i < bodies.length; i++) { if (bodies[0].at - bodies[i].at >= 5 * DAY) { prev = bodies[i]; break; } }
      if (!prev) { var old = bodies[bodies.length - 1]; if (bodies[0].at - old.at >= 5 * DAY) prev = old; }
      if (prev) dw = Math.round((wnow - prev.w) * 10) / 10;
    }
    return { done: done, planned: planned, pct: planned ? Math.min(100, Math.round(done / planned * 100)) : null,
             wnow: wnow, dw: dw, last: last, ws: ws };
  }

  /* سجّل حاجة النهارده؟ (تمرين أو أكل/مية أو وزن) */
  function loggedToday() {
    var today = todayYmd();
    return LOGS().some(function (l) {
      if (ymd(l.date) !== today) return false;
      return l.kind === 'workout' || l.kind === 'habit' || l.kind === 'body' || l.kind === 'ready' || l.kind === 'dayclose';
    });
  }

  function subLeft() {
    var t = T(); if (!t || t.trial) return null;
    var end = ymd(t.sub && t.sub.end);
    if (!end) return null;
    var left = dayNum(end) - dayNum(todayYmd());
    if (left < 0 || left > 7) return null;
    return { end: end, left: left };
  }

  /* ===== حجز الإشعارات ===== */
  function atClock(h) { var d = new Date(); d.setHours(h, 0, 0, 0); return d.getTime(); }
  function canPush() {
    try { return typeof Notification !== 'undefined' && Notification.permission === 'granted' && typeof window.__cshSchedule === 'function'; } catch (e) { return false; }
  }
  function onceADay(kind, at, title, body) {
    var key = 'csh_fu_' + kind + '_' + todayYmd();
    try { if (localStorage.getItem(key) === '1') return; } catch (e) {}
    if (!canPush()) return;
    if (!(at > Date.now() + 60000)) return;
    try { localStorage.setItem(key, '1'); } catch (e) {}
    try { window.__cshSchedule(at, title, body); } catch (e) {}
  }

  var CSS = '#cshFuTop{margin:10px 12px 0;display:flex;flex-direction:column;gap:8px}'
    + '#cshFuTop:empty{margin:0}'
    + '#cshFuBot{margin:10px 12px 18px}'
    + '#cshFuTop .fuBar{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:12px;'
    + 'border:1px solid var(--gold,#e2b04e);background:var(--panel2,#111d33);color:var(--txt,#eef2f8);'
    + 'font:700 13px/1.5 Cairo,system-ui,Tahoma,sans-serif}'
    + '#cshFuTop .fuBar.warn{border-color:#c98a2a;background:#2a2113;color:#ffe6bd}'
    + '#cshFuTop .fuBar .fuI{flex:0 0 auto;font-size:16px;line-height:1.2}'
    + '#cshFuTop .fuBar .fuB{flex:1 1 auto;min-width:0}'
    + '#cshFuTop .fuBar b{font-weight:800;color:var(--gold2,#f0c97a)}'
    + '#cshFuTop .fuBar button{flex:0 0 auto;border:0;border-radius:9px;background:var(--gold,#e2b04e);color:#1b1408;'
    + 'font:800 12px/1 Cairo,system-ui,Tahoma,sans-serif;padding:8px 10px;cursor:pointer}'
    + '#cshFuBot .fuCard{border:1px solid var(--line,#22304a);border-radius:14px;background:var(--panel2,#111d33);'
    + 'color:var(--txt,#eef2f8);padding:12px 12px 10px;font-family:Cairo,system-ui,Tahoma,sans-serif}'
    + '#cshFuBot .fuHead{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px}'
    + '#cshFuBot .fuHead b{font-size:14px;font-weight:800;color:var(--gold2,#f0c97a)}'
    + '#cshFuBot .fuHead span{font-size:11px;color:var(--mut,#93a1b8);font-weight:700}'
    + '#cshFuBot .fuGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}'
    + '#cshFuBot .fuGrid>div{background:rgba(255,255,255,.04);border-radius:10px;padding:8px 6px;text-align:center}'
    + '#cshFuBot .fuGrid b{display:block;font-size:17px;font-weight:800;color:var(--gold,#e2b04e);direction:ltr}'
    + '#cshFuBot .fuGrid b span,#cshFuBot .fuGrid b em{font-size:11px;font-style:normal;color:var(--mut,#93a1b8);font-weight:700}'
    + '#cshFuBot .fuGrid small{display:block;margin-top:3px;font-size:10.5px;font-weight:700;color:var(--mut,#93a1b8);line-height:1.35}'
    + '#cshFuBot .fuNote{margin:9px 0 0;font-size:11.5px;font-weight:700;color:var(--mut,#93a1b8);line-height:1.5}'
    + 'html[data-theme=light] #cshFuBot .fuGrid>div{background:rgba(0,0,0,.04)}';

  function css() {
    if (document.getElementById('cshFuCss')) return;
    var s = document.createElement('style');
    s.id = 'cshFuCss'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function bar(cls, icon, html, btnLabel, btnGo) {
    return '<div class="fuBar ' + cls + '"><span class="fuI">' + icon + '</span><span class="fuB">' + html + '</span>'
      + (btnLabel ? '<button type="button" data-go="' + esc(btnGo) + '">' + esc(btnLabel) + '</button>' : '') + '</div>';
  }

  function weekCard(s) {
    var pct = s.pct == null ? '—' : (s.pct + '%');
    var w = s.wnow == null ? '—' : n1(s.wnow);
    var wsub = s.wnow == null
      ? '<small>سجّل وزنك</small>'
      : '<small>' + (s.dw == null ? 'كجم'
          : '<bdi dir="ltr">' + (s.dw === 0 ? '0' : (s.dw > 0 ? '+' : '−') + n1(Math.abs(s.dw))) + '</bdi> كجم') + '</small>';
    var note;
    if (!s.planned) note = 'البرنامج لسه ما وصلش — أول ما الكابتن يبعته هنحسب التزامك.';
    else if (s.done === 0) note = 'لسه ما سجلتش تمرين الأسبوع ده. ابدأ بيوم واحد والباقي ييجي لوحده.';
    else if (s.done >= s.planned) note = 'أسبوع كامل 💪 كده الالتزام 100%. كمّل بنفس الروتين.';
    else note = 'فاضل ' + exWord(s.planned - s.done) + ' تكمل به الأسبوع.';
    return '<div class="fuCard"><div class="fuHead"><b>📊 ملخص أسبوعك</b><span>من السبت لليوم</span></div>'
      + '<div class="fuGrid">'
      + '<div><b>' + s.done + '<span>/' + (s.planned || '—') + '</span></b><small>تمارين الأسبوع</small></div>'
      + '<div><b>' + pct + '</b><small>الالتزام</small></div>'
      + '<div><b>' + w + '</b>' + wsub + '</div>'
      + '</div><p class="fuNote">' + esc(note) + '</p></div>';
  }

  /* شريط تنبيه فوق (بس لما يكون فيه حاجة مستعجلة)، وبطاقة الملخص تحت التمارين
     عشان ما تزحّمش التمارين على المتدرب. */
  function slot(id, first) {
    var prog = document.getElementById('prog');
    if (!prog) return null;
    var el = document.getElementById(id);
    if (!el || el.parentNode !== prog) {
      el = document.createElement('div');
      el.id = id;
      if (first) prog.insertBefore(el, prog.firstChild); else prog.appendChild(el);
      el.__h = '';
    }
    return el;
  }

  function render() {
    try {
      var prog = document.getElementById('prog');
      var t = T();
      if (!prog || !t) return;
      css();
      var s = weekStats(), sub = subLeft(), logged = loggedToday(), hour = new Date().getHours();

      var top = slot('cshFuTop', true), bot = slot('cshFuBot', false);
      var bars = '';
      if (!logged && hour >= 19) bars += bar('', '📝', 'لسه ما سجلتش تمرين ولا أكل النهارده. دقيقة وتسجله.', 'سجّل', 'prog');
      if (top && top.__h !== bars) { top.innerHTML = bars; top.__h = bars; }
      var card = (s && (s.done || s.planned || s.wnow != null)) ? weekCard(s) : '';
      if (bot && bot.__h !== card) { bot.innerHTML = card; bot.__h = card; }

      /* حجز الإشعارات */
      if (sub && hour >= SUB_FROM) onceADay('sub', atClock(SUB_AT), '⏳ اشتراكك بينتهي قريب',
        (sub.left === 0 ? 'اشتراكك بينتهي النهارده.' : 'فاضل ' + daysWord(sub.left) + ' على آخر اشتراكك.') + ' كلّم الكابتن عشان تجدد.');
      if (!logged && hour >= NUDGE_FROM) onceADay('nudge', atClock(NUDGE_AT), '📝 لسه ما سجلتش النهارده',
        'سجّل تمرينك وأكلك قبل ما اليوم يخلص — دقيقة واحدة.');
      if (new Date().getDay() === 5 && hour >= WEEK_FROM && s) onceADay('week', atClock(WEEK_AT), '📊 ملخص أسبوعك جاهز',
        'تمارينك: ' + s.done + '/' + (s.planned || '—') + ' • التزام ' + (s.pct == null ? '—' : s.pct + '%') + '. افتح التطبيق وشوفه.');
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#cshFuTop [data-go]');
    if (!b) return;
    var go = b.getAttribute('data-go');
    e.preventDefault();
    if (go === 'wa') { try { window.open('https://wa.me/201211066612?text=' + encodeURIComponent('عايز أجدد اشتراكي يا كابتن'), '_blank'); } catch (x) {} return; }
    try { var tb = document.querySelector('#tabs [data-t="prog"]'); if (tb) tb.click(); } catch (x) {}
  });

  function tick() { render(); }

  function boot() {
    css();
    hookSave();
    setInterval(hookSave, 5000);
    tick();
    try {
      var prog = document.getElementById('prog');
      if (prog && window.MutationObserver) new MutationObserver(function () { tick(); }).observe(prog, { childList: true });
    } catch (e) {}
    setInterval(tick, 20000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') tick(); });
    window.addEventListener('csh:program', function () { setTimeout(tick, 300); });
  }

  window.CSHFollow = { refresh: tick };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 1200); });
  else setTimeout(boot, 1200);
})();
