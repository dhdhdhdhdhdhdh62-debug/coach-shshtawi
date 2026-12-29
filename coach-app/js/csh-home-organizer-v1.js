/* تنظيم الرئيسية: أقسام بتتفتح وتتقفل + نقل الحاجات غير المستعجلة لصفحة «الأدوات».
   مفيش حذف لأي حاجة: كل بلوك بيتنقل زي ما هو بنفس الـid والوظيفة، وكل حاجة بتتقفل بتفتح. */
(function () {
  'use strict';

  var OPEN_KEY = 'csh_home_open_v1';
  var MOVE_KEY = 'csh_home_moved_v1';

  /* الأقسام اللي تفضل في الرئيسية، بالترتيب. count = دالة بترجع رقم للعدّاد (أو null) */
  var HOME = [
    { id: 'cshNeeds', title: 'محتاج انتباهك', count: fromTitle },
    { id: 'cshAbsent', title: 'غايبين', count: fromTitle },
    { id: 'chToday', title: 'حصص اليوم', count: countRows },
    { id: 'cshNewJoins', title: 'طلبات جديدة', count: countRows },
    { id: 'chQuick', title: 'اختصارات سريعة', count: null }
  ];

  /* البلوكات اللي بتتنقل لصفحة الأدوات (مفيش حذف، نقل بس) */
  var MOVE = ['chActivity', 'cshFollowBoard', 'homeScore', 'homeExtra', 'homeLN',
    'homeExtra2', 'homeExtra3', 'homeExtra4', 'cshRefs', 'cshRenew', 'homeFollow',
    'hmMore', 'hxBar', 'chMoreKpis', 'cshStallW'];

  var ARCHIVE_ID = 'page-archive', HOST_ID = 'archiveHost';

  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
  function isOpen(id) { return store(OPEN_KEY, {})[id] === true }

  function fromTitle(el) {
    var h = el.querySelector('h3,h4');
    if (!h) return null;
    var m = /\(([0-9٠-٩]+)\)/.exec(h.textContent || '');
    if (!m) return null;
    return String(m[1]).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d) });
  }
  function countRows(el) {
    var n = el.querySelectorAll('.home-list > *, li, .ch-today-item, .ch-today-row').length;
    return n > 0 ? n : null;
  }

  /* ---------- صفحة الأدوات ---------- */
  function ensurePage() {
    var p = document.getElementById(ARCHIVE_ID);
    if (p) return p;
    var main = document.querySelector('main');
    if (!main) return null;
    p = document.createElement('section');
    p.id = ARCHIVE_ID;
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
    var host = document.createElement('div');
    host.id = HOST_ID;
    p.appendChild(host);
    main.appendChild(p);
    return p;
  }

  function ensureNav() {
    var nav = document.querySelector('.nav');
    if (!nav || nav.querySelector('[data-page="archive"]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-page', 'archive');
    b.textContent = '📦 أدوات وتقارير';
    b.onclick = function () { if (window.go) window.go('archive') };
    nav.appendChild(b);
  }

  /* ---------- النقل ---------- */
  function moveAll() {
    var page = ensurePage();
    if (!page) return;
    var host = document.getElementById(HOST_ID);
    if (!host) return;
    var moved = 0;
    MOVE.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode !== host) { host.appendChild(el); moved++; }
    });
    if (moved) save(MOVE_KEY, true);
  }

  /* ---------- الأقسام القابلة للطي ---------- */
  var CSS = [
    '.csh-sec-wrap{margin:0}',
    '.csh-sec-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 4px;background:none;border:0;color:inherit;font-family:inherit;font-size:17px;font-weight:800;text-align:start;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    '.csh-sec-btn:focus-visible{outline:3px solid #D9822B;outline-offset:3px;border-radius:10px}',
    '.csh-sec-t{flex:1;min-width:0}',
    '.csh-sec-n{font-style:normal;min-width:28px;height:28px;padding:0 9px;border-radius:99px;display:inline-grid;place-items:center;font-size:13.5px;background:rgba(217,130,43,.16);font-weight:800}',
    '.csh-sec-chev{flex:0 0 auto;font-size:14px;opacity:.75;transition:transform .18s ease}',
    '.csh-sec-btn[aria-expanded="true"] .csh-sec-chev{transform:rotate(180deg)}',
    '.csh-sec-body[hidden]{display:none}',
    '.csh-sec > h3:first-child,.csh-sec > h4:first-child{display:none}',
    '.csh-sec[hidden]{display:none!important}'
  ].join('');
  function injectCss() {
    if (document.getElementById('cshSecCss')) return;
    var s = document.createElement('style');
    s.id = 'cshSecCss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function build(cfg) {
    var el = document.getElementById(cfg.id);
    if (!el) return;
    var body = el;
    el.classList.add('csh-sec');
    /* الزرار بيتحط قبل البلوك نفسه (مفيش wrapper) عشان تخطيط الصفحة ما يتغيّرش */
    var btn = el.previousElementSibling;
    if (!(btn && btn.classList && btn.classList.contains('csh-sec-btn') && btn.getAttribute('data-for') === cfg.id)) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'csh-sec-btn';
      btn.setAttribute('data-for', cfg.id);
      var t = document.createElement('span');
      t.className = 'csh-sec-t';
      t.textContent = cfg.title;
      btn.appendChild(t);
      var n = cfg.count ? cfg.count(el) : null;
      if (n) {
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
      btn.setAttribute('aria-controls', cfg.id);
      el.parentNode.insertBefore(btn, el);
      btn.addEventListener('click', function () {
        var v = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', v ? 'true' : 'false');
        body.hidden = !v;
        var o = store(OPEN_KEY, {});
        o[cfg.id] = v;
        save(OPEN_KEY, o);
      });
    }
    var open = isOpen(cfg.id);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.hidden = !open;
  }

  function run() {
    injectCss();
    moveAll();
    ensureNav();
    HOME.forEach(build);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  setTimeout(run, 1200);
  setTimeout(run, 4000);

  /* أي تنقل للرئيسية أو ريفريش داخلي: نعيد التطبيق من غير ما نلمس حالة المستخدم */
  var oldGo = window.go;
  if (typeof oldGo === 'function' && !oldGo.__org) {
    window.go = function (p) {
      var r = oldGo.apply(this, arguments);
      if (p === 'home' || p === 'archive') setTimeout(run, 60);
      return r;
    };
    window.go.__org = 1;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') setTimeout(run, 400);
  });
})();
