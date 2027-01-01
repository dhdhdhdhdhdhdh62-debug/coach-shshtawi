/* ===== زر التقييم في آخر صفحة المتدرب =====
   زرار صغير تحت خالص في صفحة «برنامجي»، بيظهر مرة كل 30 يوم (أو بعد ما يقفل
   كارت التقييم بـ«مش دلوقتي» بعد أسبوع). بيفتح نفس نظام التقييمات الموجود
   (csh-reviews-v1.js): المتدرب يكتب تقييمه، والكابتن هو اللي يوافق ينشره.
   مفيش أي كتابة بيانات من الملف ده غير اللي نظام التقييمات بيعمله. */
(function () {
  if (window.__cshRevBtn) return;
  window.__cshRevBtn = 1;

  var DAY = 86400000, EVERY = 15 * DAY, SNOOZE = 7 * DAY;   /* مرتين في الشهر */
  var K_AT = 'csh_review_at', K_SNOOZE = 'csh_review_snooze';

  function num(k) { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return 0; } }
  function ready() {
    var now = Date.now();
    if (now - num(K_AT) < EVERY) return false;
    if (now - num(K_SNOOZE) < SNOOZE) return false;
    return true;
  }

  function css() {
    if (document.getElementById('cshRevBtnCss')) return;
    var s = document.createElement('style');
    s.id = 'cshRevBtnCss';
    s.textContent =
      'body.cshRevOn main{padding-bottom:76px!important}' +
      '.cshRevBar{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 76px);z-index:9994;' +
      'display:flex;align-items:center;gap:10px;padding:10px 12px;box-sizing:border-box;' +
      'border:1px solid var(--gold,#ffa552);border-radius:16px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);' +
      'box-shadow:0 10px 28px #3b210840;font:700 14px/1.4 Cairo,Tahoma,system-ui,sans-serif}' +
      '.cshRevBar .cshRevGo{flex:1;min-width:0;display:flex;align-items:center;gap:8px;border:0;background:none;' +
      'color:inherit;font:inherit;text-align:start;cursor:pointer;padding:4px 2px}' +
      '.cshRevBar .cshRevGo b{display:block;font-size:14.5px}' +
      '.cshRevBar .cshRevGo small{display:block;font-weight:600;font-size:11.5px;opacity:.75;margin-top:1px}' +
      '.cshRevBar .cshRevIco{font-size:20px;flex:none}' +
      '.cshRevBar .cshRevSkip{flex:none;border:1px solid var(--line,#d4b48a);background:var(--panel2,#efd8b8);' +
      'color:var(--mut,#7a5a3a);font:700 12px/1 Cairo,sans-serif;border-radius:99px;padding:9px 12px;cursor:pointer}' +
      '@media(prefers-reduced-motion:no-preference){.cshRevBar{animation:cshRevIn .25s ease}}' +
      '@keyframes cshRevIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}';
    document.head.appendChild(s);
  }

  function remove() {
    var w = document.getElementById('cshRevBtn');
    if (w) w.remove();
    try { document.body.classList.remove('cshRevOn'); } catch (e) {}
  }

  function open() {
    try {
      if (window.CSH_REVIEWS && typeof window.CSH_REVIEWS.show === 'function') {
        window.CSH_REVIEWS.show({ force: true });
        return;
      }
    } catch (e) {}
    try { if (typeof window.toast === 'function') window.toast('التقييم مش جاهز دلوقتي — جرب تاني بعد شوية'); } catch (e) {}
  }

  function mount() {
    if (!ready()) { remove(); return; }
    if (document.getElementById('cshRevBtn')) return;
    if (document.body.classList.contains('csh-gated')) { remove(); return; }
    if (document.getElementById('cshRev')) { remove(); return; }
    css();
    var w = document.createElement('div');
    w.id = 'cshRevBtn';
    w.className = 'cshRevBar';
    w.setAttribute('role', 'region');
    w.setAttribute('aria-label', 'تقييم التجربة');
    w.innerHTML = '<button type="button" class="cshRevGo">' +
      '<span class="cshRevIco" aria-hidden="true">⭐</span>' +
      '<span><b>قيّم تجربتك مع الكابتن</b><small>رأيك بيوصل للكابتن على طول</small></span></button>' +
      '<button type="button" class="cshRevSkip">مش دلوقتي</button>';
    w.querySelector('.cshRevGo').addEventListener('click', open);
    w.querySelector('.cshRevSkip').addEventListener('click', function () {
      try { localStorage.setItem(K_SNOOZE, String(Date.now())); } catch (e) {}
      remove();
    });
    document.body.appendChild(w);
    document.body.classList.add('cshRevOn');
  }

  function tick() { try { mount(); } catch (e) {} }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 1200); });
  else setTimeout(tick, 1200);
  window.addEventListener('load', function () { setTimeout(tick, 600); });
  setInterval(tick, 5000);
})();
