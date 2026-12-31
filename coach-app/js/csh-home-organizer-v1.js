/* تنظيم الرئيسية: أهم حاجة فوق + أقسام بتتفتح وتتقفل + نقل غير المستعجل لصفحة «أدوات وتقارير».
   مفيش حذف لأي حاجة: كل بلوك بيتنقل زي ما هو بنفس الـid والوظيفة، وكل حاجة بتتقفل بتفتح. */
(function () {
  'use strict';

  var OPEN_KEY = 'csh_home_open_v1';
  var ARCHIVE = 'page-archive', HOST = 'archiveHost';

  /* الأقسام اللي تفضل في الرئيسية (كل واحد بيبقى زرار يفتح ويقفل، والافتراضي مقفول) */
  var HOME = [
    { id: 'cshNeeds', title: 'محتاج انتباهك', count: 'paren' },
    { id: 'cshAbsent', title: 'غايبين', count: 'paren' },
    { id: 'cshNewJoins', title: '📝 طلبات جديدة', count: 'rows' },
    { id: 'chToday', title: 'حصص اليوم', count: 'rows' },
    { id: 'chQuick', title: 'اختصارات سريعة', count: null }
  ];

  /* ترتيب الرئيسية من فوق لتحت: الأرقام، ثم اللي محتاج تصرف النهاردة */
  var HOME_ORDER = ['chKpis', 'chAlertStrip', 'cshNeeds', 'cshAbsent', 'cshNewJoins',
    'chToday', 'cshBoard', 'chQuick'];

  /* البلوكات اللي بتتنقل لصفحة الأدوات (نقل بس، مفيش حذف). اللي بيبدأ بنقطة = كلاس */
  var MOVE = ['hxBar', 'hmMore', 'chActivity', 'cshFollowBoard', 'homeScore', 'homeExtra',
    'homeLN', 'homeExtra2', 'homeExtra3', 'homeExtra4', 'cshRefs', 'cshRenew', 'homeFollow',
    'cshStallW', 'chMoreKpis', 'chStart', 'chSysLine',
    '.home-weekpanel', '.home-main-grid', '.home-kpis', '.home-priority'];

  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
  function isOpen(id) { return store(OPEN_KEY, {})[id] === true }
  function norm(s) { return String(s).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)) }) }

  function find(sel) {
    return sel.charAt(0) === '.' ? document.querySelector(sel) : document.getElementById(sel);
  }

  function parseCount(el, mode) {
    if (!mode) return null;
    var t = (el.textContent || '').replace(/\s+/g, ' ');
    if (mode === 'paren') {
      var m = /\(([0-90-9]+)\)/.exec(t);
      return m ? norm(m[1]) : null;
    }
    var rows = el.querySelectorAll('.nm-row, .ab-row, .ch-today-item, .ch-today-row, .nj-row, .home-list > *').length;
    return String(rows);
  }

  /* ---------- صفحة الأدوات ---------- */
  function ensurePage() {
    var p = document.getElementById(ARCHIVE);
    if (p) return p;
    var main = document.querySelector('main');
    if (!main) return null;
    p = document.createElement('section');
    p.id = ARCHIVE;
    p.className = 'hidden';
    var head = document.createElement('div');
    head.className = 'sectionhead';
    var h2 = document.createElement('h2');
    h2.textContent = '📦 أدوات وتقارير';
    head.appendChild(h2);
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'btn';
    back.textContent = 'رجوع للرئيسية';
    back.onclick = function () { if (window.go) window.go('home') };
    head.appendChild(back);
    p.appendChild(head);
    var sub = document.createElement('p');
    sub.className = 'muted';
    sub.style.cssText = 'margin:0 0 10px;font-size:13.5px';
    sub.textContent = 'كل التقارير والأدوات اللي مش محتاجة تتصرف كل يوم. نفس الشكل والوظيفة زي الأول.';
    p.appendChild(sub);
    var host = document.createElement('div');
    host.id = HOST;
    p.appendChild(host);
    main.appendChild(p);
    return p;
  }

  function openArchive(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    try { document.body.classList.remove('cshToolsOpen') } catch (_) { }
    if (window.go) window.go('archive');
  }

  function ensureNav() {
    /* وصلة في الشريط القديم (مخفي على الموبايل بس بيستخدمها الشريط الجديد) */
    var nav = document.querySelector('nav.nav');
    if (nav && !nav.querySelector('[data-page="archive"]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-page', 'archive');
      b.textContent = '📦 أدوات وتقارير';
      b.onclick = openArchive;
      nav.appendChild(b);
    }
    /* وخانة جوه لوحة «أدوات» نفسها اللي بيفتحها الكابتن من الشريط */
    var grids = [document.querySelector('#cshMiniPanel .grid'),
      document.querySelector('#moreSheet .more-grid'),
      document.getElementById('cshSide')];
    grids.forEach(function (g) {
      if (!g || g.querySelector('[data-p="archive"]')) return;
      var k = document.createElement('button');
      k.type = 'button';
      k.dataset.p = 'archive';
      k.innerHTML = '<i>📦</i><span>أدوات وتقارير</span>';
      k.addEventListener('click', openArchive);
      g.insertBefore(k, g.firstChild);
    });
  }

  /* ---------- النقل ---------- */
  function moveAll() {
    if (!ensurePage()) return;
    var host = document.getElementById(HOST);
    if (!host) return;
    MOVE.forEach(function (sel) {
      var el = find(sel);
      if (el && el.parentNode !== host) host.appendChild(el);
    });
  }

  /* ---------- ترتيب الرئيسية ---------- */
  function orderHome() {
    var ch = document.getElementById('chHome');
    if (!ch) return;
    var want = HOME_ORDER.map(function (id) { return document.getElementById(id) }).filter(Boolean);
    want.forEach(function (el, i) {
      if (ch.children[i] !== el) ch.insertBefore(el, ch.children[i] || null);
    });
    var foot = document.querySelector('#page-home > .home-footer');
    if (foot && foot.previousElementSibling !== ch && foot.parentNode === ch.parentNode) {
      ch.parentNode.appendChild(foot);
    }
  }

  /* ---------- الأقسام القابلة للطي ---------- */
  var CSS = [
    '.csh-sec-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 2px;background:none;border:0;color:inherit;font-family:inherit;font-size:17px;font-weight:800;text-align:start;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    '.csh-sec-btn:focus-visible{outline:3px solid #D9822B;outline-offset:3px;border-radius:10px}',
    '.csh-sec-t{flex:1;min-width:0}',
    '.csh-sec-n{font-style:normal;min-width:28px;height:28px;padding:0 9px;border-radius:99px;display:inline-grid;place-items:center;font-size:13.5px;background:rgba(217,130,43,.16);font-weight:800}',
    '.csh-sec-chev{flex:0 0 auto;font-size:14px;opacity:.75;transition:transform .18s ease}',
    '.csh-sec-btn[aria-expanded="true"] .csh-sec-chev{transform:rotate(180deg)}',
    '#page-archive{padding-top:calc(env(safe-area-inset-top,0px) + 76px)!important}',
    '#page-archive .sectionhead{position:relative;z-index:1}',
    '.csh-sec[data-csh-empty]{display:none!important}',
    '[data-csh-hide]{display:none!important}',
    '[data-csh-hdr]{display:none!important}'
  ].join('');

  function injectCss() {
    var s = document.getElementById('cshSecCss');
    if (!s) {
      s = document.createElement('style');
      s.id = 'cshSecCss';
      document.head.appendChild(s);
    }
    if (s.textContent !== CSS) s.textContent = CSS;
  }

  function isEmpty(el, btn) {
    var t = '';
    Array.prototype.forEach.call(el.children, function (c) {
      if (c === btn || c.hasAttribute('data-csh-hdr')) return;
      t += (c.textContent || '');
    });
    return t.replace(/\s+/g, '').length === 0 && !el.querySelector('input,select,textarea,canvas,img,svg');
  }

  function apply(el, btn, open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    Array.prototype.forEach.call(el.children, function (c) {
      if (c === btn) return;
      if (open) c.removeAttribute('data-csh-hide');
      else c.setAttribute('data-csh-hide', '1');
    });
  }

  function toggle(ev) {
    var btn = ev.currentTarget;
    var el = document.getElementById(btn.getAttribute('aria-controls'));
    if (!el) return;
    var open = btn.getAttribute('aria-expanded') !== 'true';
    apply(el, btn, open);
    var o = store(OPEN_KEY, {});
    o[el.id] = open;
    save(OPEN_KEY, o);
  }

  function build(cfg) {
    var el = document.getElementById(cfg.id);
    if (!el) return;
    el.classList.add('csh-sec');

    var btn = el.querySelector(':scope > .csh-sec-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'csh-sec-btn';
      btn.setAttribute('aria-controls', cfg.id);
      el.insertBefore(btn, el.firstChild);
    }
    if (!btn.__cshWired) {
      btn.__cshWired = 1;
      btn.addEventListener('click', toggle);
    }

    /* رأس القسم الأصلي بيتخفي، والزرار بيبقى هو الرأس */
    var hdr = el.querySelector(':scope > h3, :scope > h4, :scope > .home-panel-head, :scope > .ch-card-h, :scope > .ab-head, :scope > .sectionhead');
    if (hdr) hdr.setAttribute('data-csh-hdr', '1');

    var n = parseCount(hdr || el, cfg.count);
    if (btn.getAttribute('data-n') !== String(n) || !btn.firstChild) {
      btn.innerHTML = '';
      var t = document.createElement('span');
      t.className = 'csh-sec-t';
      t.textContent = cfg.title;
      btn.appendChild(t);
      if (n !== null && n !== '') {
        var em = document.createElement('em');
        em.className = 'csh-sec-n';
        em.textContent = n;
        btn.appendChild(em);
      }
      var chev = document.createElement('span');
      chev.className = 'csh-sec-chev';
      chev.setAttribute('aria-hidden', 'true');
      chev.textContent = '▾';
      btn.appendChild(chev);
      btn.setAttribute('data-n', String(n));
    }
    if (isEmpty(el, btn)) el.setAttribute('data-csh-empty', '1');
    else el.removeAttribute('data-csh-empty');
    apply(el, btn, isOpen(cfg.id));
  }

  /* موديولات الرئيسية بتعمل render كل 4 ثواني وبتعيد بناء نفس الـHTML، فالصفحة بتهتز.
     بنمنع الكتابة لو الناتج نفسه — مفيش وميض، والأرقام بس اللي بتتغيّر لما تتغيّر فعلًا. */
  function guardInner(id) {
    var el = document.getElementById(id);
    if (!el || el.__cshGuard) return;
    el.__cshGuard = 1;
    var d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    if (!d || !d.set) return;
    Object.defineProperty(el, 'innerHTML', {
      configurable: true,
      get: function () { return d.get.call(this) },
      set: function (v) {
        var str = String(v);
        if (this.__cshLast === str) return;
        this.__cshLast = str;
        d.set.call(this, str);
      }
    });
  }

  function run() {
    injectCss();
    hookRender();
    watchNav();
    moveAll();
    ensureNav();
    orderHome();
    ['cshNeeds', 'cshAbsent', 'cshToday', 'cshNewJoins', 'chQuick', 'cshBoard', 'chActivity', 'cshFollowBoard'].forEach(guardInner);
    HOME.forEach(build);
  }

  /* مفيش مراقبة DOM هنا: المراقبة كانت بتعمل حلقة (نظبط الترتيب ← موديول يعيد التركيب ← نظبط تاني)
     وده كان سبب الهزة والوميض. بنربط بدالة الرندر نفسها بدل كده. */
  function hookRender() {
    var f = window.renderHomeDashboard;
    if (typeof f === 'function' && !f.__org) {
      window.renderHomeDashboard = function () {
        var r = f.apply(this, arguments);
        setTimeout(run, 80); setTimeout(run, 600);
        return r;
      };
      window.renderHomeDashboard.__org = 1;
    }
  }

  /* لوحة «أدوات» نفسها بتتبني من موديول التنقل، فبنرجع نضيف الخانة لو اتعملت من جديد */
  var navT = 0;
  function watchNav() {
    if (watchNav.on) return;
    watchNav.on = 1;
    new MutationObserver(function () {
      clearTimeout(navT);
      navT = setTimeout(ensureNav, 200);
    }).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    hookRender();
    watchNav();
    run();
    setTimeout(run, 400);
    setTimeout(run, 1200);
    setTimeout(run, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* أي تنقل للرئيسية أو للأدوات: نعيد التطبيق من غير ما نلمس حالة المستخدم */
  var oldGo = window.go;
  if (typeof oldGo === 'function' && !oldGo.__org) {
    window.go = function (p) {
      var r = oldGo.apply(this, arguments);
      if (p === 'home' || p === 'archive') { setTimeout(run, 60); setTimeout(run, 500); setTimeout(run, 1500); }
      return r;
    };
    window.go.__org = 1;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') setTimeout(run, 400);
  });
})();
