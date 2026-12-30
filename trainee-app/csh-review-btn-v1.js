/* ===== زر التقييم في آخر صفحة المتدرب =====
   زرار صغير تحت خالص في صفحة «برنامجي»، بيظهر مرة كل ٣٠ يوم (أو بعد ما يقفل
   كارت التقييم بـ«مش دلوقتي» بعد أسبوع). بيفتح نفس نظام التقييمات الموجود
   (csh-reviews-v1.js): المتدرب يكتب تقييمه، والكابتن هو اللي يوافق ينشره.
   مفيش أي كتابة بيانات من الملف ده غير اللي نظام التقييمات بيعمله. */
(function () {
  if (window.__cshRevBtn) return;
  window.__cshRevBtn = 1;

  var DAY = 86400000, EVERY = 30 * DAY, SNOOZE = 7 * DAY;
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
      '.cshRevBtnWrap{margin:16px 0 6px;padding:0}' +
      '.cshRevBtn{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:14px 16px;' +
      'border:1px dashed var(--gold,#ffa552);border-radius:16px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);' +
      'font:700 15px/1.5 Cairo,Tahoma,system-ui,sans-serif;text-align:start;cursor:pointer}' +
      '.cshRevBtn:active{transform:scale(.99)}' +
      '.cshRevBtn .cshRevIco{font-size:22px;line-height:1;flex:none}' +
      '.cshRevBtn b{display:block;font-size:15.5px}' +
      '.cshRevBtn small{display:block;font-weight:600;font-size:12px;opacity:.75;margin-top:2px}' +
      '.cshRevBtn .cshRevArrow{margin-inline-start:auto;opacity:.6;font-size:18px}';
    document.head.appendChild(s);
  }

  function remove() {
    var w = document.getElementById('cshRevBtn');
    if (w) w.remove();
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
    var prog = document.getElementById('prog');
    if (!prog) { remove(); return; }
    if (!ready()) { remove(); return; }
    if (document.getElementById('cshRevBtn')) return;
    if (document.body.classList.contains('csh-gated')) { remove(); return; }
    css();
    var w = document.createElement('div');
    w.id = 'cshRevBtn';
    w.className = 'cshRevBtnWrap';
    w.innerHTML = '<button type="button" class="cshRevBtn">' +
      '<span class="cshRevIco" aria-hidden="true">⭐</span>' +
      '<span><b>قيّم تجربتك مع الكابتن</b><small>رأيك بيوصل للكابتن على طول، وهو اللي يقرر ينشره</small></span>' +
      '<span class="cshRevArrow" aria-hidden="true">‹</span></button>';
    w.querySelector('button').addEventListener('click', open);
    prog.appendChild(w);
  }

  function tick() { try { mount(); } catch (e) {} }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 1200); });
  else setTimeout(tick, 1200);
  window.addEventListener('load', function () { setTimeout(tick, 600); });
  setInterval(tick, 15000);
})();
