/* ===== رجوع لمكانك =====
   لما تفتح صفحة فرعية (زي «طلبات المتدربين») وترجع، بترجع لنفس التبويب اللي كنت
   فيه ونفس مكان السكرول — مش للرئيسية. وكمان زرار الرجوع في الموبايل بيعمل نفس
   الحاجة، لأنه بيمشي في نفس تاريخ التنقل.
   الملف مش بيغيّر أي بيانات، بس بيفتكر آخر صفحة/تاب ومكان السكرول في sessionStorage. */
(function () {
  if (window.__cshNavMem) return;
  window.__cshNavMem = 1;

  var path = location.pathname;
  var app = /\/coach-app\//i.test(path) ? 'coach' : (/\/trainee-app\//i.test(path) ? 'trainee' : '');
  if (!app) return;

  var K = 'csh_nav_' + app;
  var K_LEAVE = 'csh_nav_leave_' + app;
  var isSub = /\.html?$/i.test(path) && !/\/index\.html?$/i.test(path);

  function read() { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function write(o) { try { sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function flag(v) { try { if (v) sessionStorage.setItem(K_LEAVE, '1'); else sessionStorage.removeItem(K_LEAVE); } catch (e) {} }
  function flagged() { try { return sessionStorage.getItem(K_LEAVE) === '1'; } catch (e) { return false; } }

  /* ---------- الصفحات الفرعية: زرار الرجوع يرجّع بالتاريخ لو ممكن ---------- */
  if (isSub) {
    function wire() {
      var list = document.querySelectorAll('a.back,a[data-back],.back,[data-csh-back]');
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el.__cshBack) continue;
        el.__cshBack = 1;
        el.addEventListener('click', function (e) {
          try {
            if (history.length > 1 && document.referrer && document.referrer.indexOf(location.host) >= 0) {
              e.preventDefault();
              history.back();
            }
          } catch (x) {}
        }, true);
      }
    }
    /* لو الصفحة ملهاش زرار رجوع أصلًا، نحطّ واحد واضح فوق يمين */
    function ensureBtn() {
      if (document.querySelector('a.back,a[data-back],.back,[data-csh-back]')) return;
      if (document.getElementById('cshSubBack')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'cshSubBack';
      b.textContent = '✕ رجوع';
      b.setAttribute('aria-label', 'رجوع');
      b.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:10px;z-index:99990;' +
        'padding:9px 14px;border-radius:99px;border:1px solid #ffffff55;background:#3b2108ee;color:#fff;' +
        'font:700 14px/1 system-ui,Tahoma,sans-serif;cursor:pointer;box-shadow:0 6px 18px #00000059';
      b.onclick = function () {
        try { if (history.length > 1) { history.back(); return; } } catch (e) {}
        location.href = './';
      };
      document.body.appendChild(b);
    }
    function boot() {
      wire();
      setTimeout(function () { wire(); ensureBtn(); }, 900);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
    return;
  }

  /* ---------- التطبيق نفسه ---------- */
  var page = 'home';

  function save() {
    write({ page: page, y: Math.round(window.pageYOffset || document.documentElement.scrollTop || 0), at: Date.now() });
  }

  /* تتبّع التنقّل داخل التطبيق (الكابتن: go(page) — المتدرب: التبويبات) */
  function hook() {
    if (typeof window.go === 'function' && !window.go.__cshNav) {
      var orig = window.go;
      var wrapped = function (p) {
        var r = orig.apply(this, arguments);
        try {
          if (p && p !== page) { page = p; save(); }
        } catch (e) {}
        return r;
      };
      wrapped.__cshNav = 1;
      try { window.go = wrapped; } catch (e) {}
    }
  }
  hook();
  setInterval(hook, 1200);

  var st = null;
  try { st = read(); } catch (e) {}
  if (st && st.page) page = st.page;

  var t = null;
  window.addEventListener('scroll', function () {
    if (t) return;
    t = setTimeout(function () { t = null; save(); }, 500);
  }, { passive: true });

  /* الخروج لصفحة تانية: علّم إننا راجعين لنفس المكان */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/\.html?(\?|#|$)/i.test(href)) return;
    if (/^https?:/i.test(href) && href.indexOf(location.host) < 0) return;
    save();
    flag(true);
  }, true);

  /* هل جينا من صفحة فرعية جوه نفس التطبيق؟ (بيغطي أي طريقة تنقّل) */
  function cameFromSub() {
    try {
      var r = document.referrer || '';
      if (!r || r.indexOf(location.host) < 0) return false;
      var u = new URL(r);
      if (u.pathname.indexOf('/' + app + '-app/') < 0) return false;
      return /\.html?$/i.test(u.pathname) && !/\/index\.html?$/i.test(u.pathname);
    } catch (e) { return false; }
  }

  /* الرجوع: استرجع نفس الصفحة ومكان السكرول */
  function restore() {
    var fromSub = cameFromSub();
    if (!flagged() && !fromSub) return;
    flag(false);
    var s = read();
    if (!s) return;
    if (s.page && s.page !== page) {
      page = s.page;
      try { if (typeof window.go === 'function') window.go(s.page); } catch (e) {}
    }
    var y = Number(s.y) || 0;
    if (!y) return;
    [60, 260, 700, 1400].forEach(function (ms) {
      setTimeout(function () { try { window.scrollTo(0, y); } catch (e) {} }, ms);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(restore, 200); });
  else setTimeout(restore, 200);
})();
