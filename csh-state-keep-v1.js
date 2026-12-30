/* ===== التطبيق يفضل مكانه =====
   لما المستخدم يبدّل لتطبيق تاني ويرجع (أو الموبايل يقتل الصفحة من الذاكرة)،
   بيرجع لنفس المكان: نفس التبويب/الصفحة، نفس موضع السكرول، ونفس الشيت المفتوح
   لو كان فاتح واحد.
   - مش بيعمل reload ولا إعادة رسم كاملة لما الصفحة ترجع للواجهة.
   - الحالة بتتحفظ في sessionStorage (بتفضل مع التبديل، وبتتمسح مع قفل التاب).
   - الاسترجاع بس لو الحالة حديثة (٣٠ دقيقة) ولو إحنا فعلاً راجعين لنفس التطبيق. */
(function () {
  if (window.__cshStateKeep) return;
  window.__cshStateKeep = 1;

  var path = location.pathname;
  var app = /\/coach-app\//i.test(path) ? 'coach' : (/\/trainee-app\//i.test(path) ? 'trainee' : '');
  if (!app) return;
  if (/\.html?$/i.test(path) && !/\/index\.html?$/i.test(path)) return; /* الصفحات الفرعية مش محتاجة */

  var K = 'csh_state_' + app;
  var MAX_AGE = 30 * 60 * 1000;

  function read() { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function write(o) { try { sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }

  function currentPage() {
    /* الكابتن: #page-x ظاهر — المتدرب: main ظاهر */
    var sec = document.querySelector('main > section:not(.hidden)');
    if (sec && sec.id && sec.id.indexOf('page-') === 0) return sec.id.slice(5);
    var mains = document.querySelectorAll('main#prog,main#food,main#habits,main#hist,main#body,main#photos');
    for (var i = 0; i < mains.length; i++) if (!mains[i].classList.contains('hidden')) return mains[i].id;
    return '';
  }

  function openOverlay() {
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el.id || el.id === 'toast' || el.id === 'cshSplash') continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed') continue;
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var r = el.getBoundingClientRect();
      if (r.width >= innerWidth * 0.5 && r.height >= innerHeight * 0.35) return el.id;
    }
    return '';
  }

  /* آخر عنصر اتضغط قبل ما شيت يفتح — بنستخدمه عشان نرجّع نفس الشيت */
  var lastClick = null, lastClickAt = 0;
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button,a,[role="button"],[data-a],[data-t],[data-x]') : null;
    if (!t) return;
    lastClick = t;
    lastClickAt = Date.now();
  }, true);

  function selOf(el) {
    if (!el) return '';
    if (el.id) return '#' + CSS.escape(el.id);
    var parts = [];
    var node = el;
    for (var d = 0; d < 4 && node && node.nodeType === 1; d++) {
      var s = node.tagName.toLowerCase();
      if (node.id) { parts.unshift('#' + CSS.escape(node.id)); break; }
      var cls = (node.className || '').toString().trim().split(/\s+/).filter(Boolean)[0];
      if (cls) s += '.' + CSS.escape(cls);
      var attrs = ['data-a', 'data-t', 'data-x', 'data-csh'];
      for (var i = 0; i < attrs.length; i++) if (node.getAttribute && node.getAttribute(attrs[i])) s += '[' + attrs[i] + '="' + node.getAttribute(attrs[i]) + '"]';
      parts.unshift(s);
      node = node.parentElement;
    }
    return parts.join(' > ');
  }

  var saveT = null;
  function save(force) {
    var ov = openOverlay();
    var st = {
      page: currentPage(),
      y: Math.round(window.pageYOffset || document.documentElement.scrollTop || 0),
      ov: ov,
      opener: (ov && lastClick && Date.now() - lastClickAt < 60000) ? selOf(lastClick) : '',
      at: Date.now()
    };
    write(st);
  }
  function saveSoon() { if (saveT) return; saveT = setTimeout(function () { saveT = null; try { save(); } catch (e) {} }, 300); }

  window.addEventListener('scroll', saveSoon, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(true); });
  window.addEventListener('pagehide', function () { save(true); });
  window.addEventListener('beforeunload', function () { save(true); });
  setInterval(function () { if (document.visibilityState === 'visible') save(); }, 4000);

  /* ---------- الاسترجاع ---------- */
  function restore() {
    var st = read();
    if (!st || !st.at || Date.now() - st.at > MAX_AGE) return;
    var go = 0;
    /* الصفحة/التبويب */
    try {
      if (st.page) {
        if (app === 'coach' && typeof window.go === 'function') {
          var shown = document.querySelector('main > section:not(.hidden)');
          if (!shown || shown.id !== 'page-' + st.page) window.go(st.page);
        } else if (app === 'trainee') {
          var btn = document.querySelector('#tabs button[data-t="' + st.page + '"]');
          if (btn && !btn.classList.contains('on')) btn.click();
        }
      }
    } catch (e) {}
    /* الشيت المفتوح */
    try {
      if (st.ov && st.opener && !document.getElementById(st.ov)) {
        var op = document.querySelector(st.opener);
        if (op) setTimeout(function () { try { op.click(); } catch (e) {} }, 500);
      }
    } catch (e) {}
    /* السكرول — بنثبّته كذا مرة لأن الصفحة بترسم بعدين */
    var y = Number(st.y) || 0;
    if (!y) return;
    [120, 420, 900, 1600].forEach(function (ms) { setTimeout(function () { try { window.scrollTo(0, y); } catch (e) {} }, ms); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(restore, 250); });
  else setTimeout(restore, 250);
})();
