/* ===== زر إغلاق موحّد =====
   أي حاجة بتتفتح وبتغطي الشاشة (شيت، بوب أب، لوحة، معاينة صورة) لازم يبقى فيها
   طريقة إغلاق ظاهرة. الملف ده بيدوّر على الطبقات اللي بتتفتح وبيحطّ لها ✕ في
   فوق يمين ثابت، ولو الطبقة أصلًا فيها زر إغلاق بيسيبها زي ما هي.
   الإغلاق بيستخدم نفس طريقة التطبيق: زر الإغلاق بتاعه، وبعده Escape، وبعده
   الضغط على الخلفية، وكآخر حل يخفي الطبقة. مش بيلمس أي بيانات. */
(function () {
  if (window.__cshXClose) return;
  window.__cshXClose = 1;

  var SKIP = {
    cshSplash: 1, toast: 1, rt: 1, tabs: 1, sync: 1, goFab: 1, cshMini: 1,
    cshFeaturesBtn: 1, cshAudioTools: 1, updBar: 1, cshNetStatus: 1,
    cshXBtn: 1, cshAiFab: 1, cshAiFab2: 1, cshSocialBtn: 1, cshFitOpen: 1,
    cshMiniBtn: 1, cshTrialBar: 1, tabExit: 1, cshRenewBar: 1
  };
  var CLOSE_RE = /(إغلاق|اغلاق|close|✕|✖|×|^x$|csh-x|cshr-x|\.x\b|btn-close|sheet-close)/i;

  function css() {
    if (document.getElementById('cshXCloseCss')) return;
    var s = document.createElement('style');
    s.id = 'cshXCloseCss';
    s.textContent =
      '.cshXBtn{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:10px;z-index:2147483000;' +
      'width:42px;height:42px;min-width:42px;border-radius:50%;border:1px solid #ffffff66;background:#3b2108ee;' +
      'color:#fff;font:700 20px/1 system-ui,Tahoma,sans-serif;display:grid;place-items:center;cursor:pointer;' +
      'padding:0;pointer-events:auto!important;box-shadow:0 6px 18px #00000059;-webkit-tap-highlight-color:transparent}' +
      '.cshXBtn:active{transform:scale(.94)}' +
      '@media(max-width:380px){.cshXBtn{width:38px;height:38px;min-width:38px;font-size:18px}}';
    document.head.appendChild(s);
  }

  function shown(el) {
    if (!el || !el.isConnected) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    if (Number(cs.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    return r.width >= innerWidth * 0.5 && r.height >= innerHeight * 0.4;
  }

  function isOverlay(el) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (el.id && SKIP[el.id]) return false;
    if (el.classList && (el.classList.contains('cshXSkip') || el.classList.contains('cshXBtn'))) return false;
    if (el.hasAttribute('data-csh-nox')) return false;
    var cs = getComputedStyle(el);
    if (cs.position !== 'fixed') return false;
    var z = parseInt(cs.zIndex, 10) || 0;
    if (z < 900) return false;
    return shown(el);
  }

  function closeControl(ov) {
    var list = ov.querySelectorAll('button,a,[role="button"]');
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b.offsetParent) continue;
      var t = (b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '') + ' ' + (b.className || '') + ' ' + (b.id || '');
      if (CLOSE_RE.test(t)) return b;
    }
    return null;
  }

  function forceHide(ov) {
    try { ov.style.display = 'none'; } catch (e) {}
    try { document.body.classList.remove('lock', 'no-scroll', 'modal-open'); } catch (e) {}
    try {
      if (document.body.style.overflow === 'hidden') document.body.style.overflow = '';
      if (document.documentElement.style.overflow === 'hidden') document.documentElement.style.overflow = '';
    } catch (e) {}
  }

  function closeOv(ov) {
    var btn = closeControl(ov);
    if (btn) { try { btn.click(); return; } catch (e) {} }
    try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true })); } catch (e) {}
    try { document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape', keyCode: 27, bubbles: true })); } catch (e) {}
    setTimeout(function () {
      if (!shown(ov)) return;
      try { ov.click(); } catch (e) {}
      setTimeout(function () {
        if (!shown(ov)) return;
        forceHide(ov);
      }, 200);
    }, 80);
  }

  function addX(ov) {
    if (ov.querySelector('.cshXBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cshXBtn';
    b.setAttribute('aria-label', 'إغلاق');
    b.title = 'إغلاق';
    b.textContent = '✕';
    b.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      closeOv(ov);
    };
    ov.appendChild(b);
  }

  function candidates() {
    var out = [];
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) out.push(kids[i]);
    var sel = '[id*="Sheet"],[id*="sheet"],[id*="Modal"],[id*="modal"],[id*="Overlay"],[id*="Over"],[id*="Pop"],[id*="Ov"],[class*="overlay"],[class*="sheet"],[class*="modal"],[class*="popup"]';
    var more = document.querySelectorAll(sel);
    for (var j = 0; j < more.length && j < 120; j++) out.push(more[j]);
    return out;
  }

  function scan() {
    css();
    var list = candidates();
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!isOverlay(el)) continue;
      if (el.querySelector('.cshXBtn')) continue;
      if (closeControl(el)) continue;
      addX(el);
    }
  }

  var timer = null;
  function soon(ms) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; try { scan(); } catch (e) {} }, ms || 150);
  }

  try {
    new MutationObserver(function () { soon(200); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  document.addEventListener('click', function () { soon(180); }, true);
  document.addEventListener('visibilitychange', function () { soon(300); });
  window.addEventListener('load', function () { soon(100); });
  setTimeout(function () { soon(50); }, 600);
  setInterval(function () { try { scan(); } catch (e) {} }, 4000);
})();
