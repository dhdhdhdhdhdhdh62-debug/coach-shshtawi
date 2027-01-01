/* ==== csh-clarity-v1.js?v=1 ==== */
/* وضوح تطبيق المتدرب — طبقة تحسينات خفيفة فوق التطبيق:
   1) الأزرار العايمة (أدوات / المساعد) تختفي أثناء النزول وترجع أول ما تقف أو تطلع، فمش بتغطي المحتوى.
   2) «تقريري» يفتح دايمًا: بنستخدم تقرير التطبيق، ولو مش موجود بنعرض تقرير بسيط بديل.
   3) نص توضيحي لكود الدعوة في صفحة الترتيب.
   مفيش أي حذف لأي وظيفة — كل حاجة قديمة زي ما هي. */
(function () {
  'use strict';
  if (window.__cshClarity) return;
  window.__cshClarity = 1;

  /* ===== 1) إخفاء الأزرار العايمة أثناء التمرير ===== */
  var css = document.createElement('style');
  css.id = 'cshClarityCss';
  css.textContent =
    '#cshMini,#cshAiFab{transition:transform .18s ease,opacity .18s ease}'
    + 'body.csh-fabhide #cshMini,body.csh-fabhide #cshAiFab{transform:translateY(160%)!important;opacity:0!important;pointer-events:none!important}'
    + '#cshRepSheet{position:fixed;inset:0;z-index:99990;background:#000b;display:flex;align-items:flex-end;justify-content:center}'
    + '#cshRepSheet .sh{width:100%;max-width:560px;max-height:86vh;overflow:auto;background:#F7E7D0;color:#3b2108;border-radius:20px 20px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px);direction:rtl;font:15px/1.7 Cairo,system-ui,sans-serif}'
    + '#cshRepSheet h3{margin:0 0 10px}#cshRepSheet .row{display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #e8d6bb}'
    + '#cshRepSheet .close{margin-top:12px;width:100%;padding:13px;border:0;border-radius:12px;background:#3b2108;color:#fff;font:800 15px Cairo,system-ui;cursor:pointer}'
    + '#cshInvNote{margin:8px 0 0;padding:10px 12px;border-radius:12px;background:#fff1d6;border:1px dashed #d9bf9c;color:#5a2d08;font:600 12.5px/1.7 Cairo,system-ui}';
  document.head.appendChild(css);

  var lastY = 0, ticking = false;
  function setHide(on) { document.body.classList.toggle('csh-fabhide', !!on); }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var dy = y - lastY;
      if (Math.abs(dy) < 8) return;
      if (y < 90 || dy < 0) setHide(false);
      else setHide(true);
      lastY = y;
    });
  }, { passive: true });

  /* ===== 2) تقريري ===== */
  function fallbackReport() {
    var logs = ((window.__CSH && window.__CSH.LOGS) || []).filter(function (l) { return l.kind === 'workout' && l.date; });
    var from = new Date(Date.now() - 6 * 864e5);
    var fromK = from.getFullYear() + '-' + String(from.getMonth() + 1).padStart(2, '0') + '-' + String(from.getDate()).padStart(2, '0');
    var wk = logs.filter(function (l) { return String(l.date) >= fromK; });
    var days = {}; wk.forEach(function (l) { days[l.date] = 1; });
    var best = {}, old = {};
    logs.forEach(function (l) { var m = String(l.date) >= fromK ? best : old, w = Number(l.weight) || 0; if (w > (m[l.exercise] || 0)) m[l.exercise] = w; });
    var up = Object.keys(best).filter(function (k) { return old[k] && best[k] > old[k]; })
      .map(function (k) { return '<div class="row"><span>' + esc(k) + '</span><b>+' + Math.round((best[k] - old[k]) * 100) / 100 + ' كجم</b></div>'; }).join('');
    var m = document.createElement('div');
    m.id = 'cshRepSheet';
    m.innerHTML = '<div class="sh"><h3>📊 آخر 7 أيام</h3>'
      + '<p>أيام التمرين: <b>' + Object.keys(days).length + '</b> · التمارين المسجلة: <b>' + wk.length + '</b></p>'
      + (up || '<p>سجّل أوزانك كل مرة عشان تشوف تقدمك هنا.</p>')
      + '<button type="button" class="close">تمام</button></div>';
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.close')) m.remove(); });
    document.body.appendChild(m);
  }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function openReport() {
    var before = document.querySelector('#cshExMod,#cshRepSheet');
    try { if (typeof window.__cshReport === 'function') window.__cshReport(); } catch (e) { console.error('report', e); }
    setTimeout(function () {
      var now = document.querySelector('#cshExMod,#cshRepSheet');
      if (now && now !== before && now.offsetHeight > 0) return;
      var stale = document.querySelector('#cshRepSheet'); if (stale) stale.remove();
      fallbackReport();
    }, 260);
  }
  document.addEventListener('click', function (e) {
    var row = e.target.closest && e.target.closest('#cshMiniPanel .mrow');
    if (!row) return;
    var sp = row.querySelector('span');
    if (!sp || sp.textContent.trim() !== 'تقريري') return;
    e.preventDefault(); e.stopPropagation();
    if (typeof window.__cshMiniClose === 'function') window.__cshMiniClose();
    openReport();
  }, true);

})();


/* ==== onboarding.js?v=1 ==== */
/* تسهيلات المتدرب الجديد: جولة، «تعمل إيه النهارده»، زرار «؟»، تبويبات واضحة، حجم الخط، قاموس */
(function () {
  'use strict';
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  function C() { return window.__CSH || {}; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function $(s, r) { return (r || document).querySelector(s); }
  function curTab() { var b = $('#tabs button.on'); return b ? b.getAttribute('data-t') : 'prog'; }
  function goTab(t) { var b = $('#tabs button[data-t="' + t + '"]'); if (b) b.click(); }

  /* ---------- 6) القاموس ---------- */
  var GLOSS = [
    ['RIR', 'عدد التكرارات اللي كنت تقدر تعملها كمان قبل ما تفشل. RIR 2 يعني وقفت وفاضل في ظهرك تكرارتين.'],
    ['RPE', 'تقييمك لصعوبة الست من 1 لـ 10. 10 يعني مفيش ولا تكرار كمان، و8 يعني فاضل تكرارتين تقريبًا.'],
    ['1RM', 'أقصى وزن تقدر ترفعه مرة واحدة بس. الكابتن بيحسب منه الأوزان اللي بتتمرن بيها.'],
    ['دروب ست', 'تخلّص الست لحد ما تتعب، وبعدين تقلل الوزن بسرعة وتكمل تكرارات تانية من غير راحة.'],
    ['سوبر ست', 'تمرينين ورا بعض من غير راحة بينهم، غالبًا لعضلتين متقابلتين زي الباي والتراي.'],
    ['فشل عضلي', 'اللحظة اللي مش بتقدر فيها تعمل تكرار تاني بشكل صحيح.'],
    ['ست إحماء', 'ست خفيف قبل الأوزان الحقيقية، تسخّن بيه العضلة والمفصل.'],
    ['إحماء', 'تحريك خفيف قبل التمرين يجهّز العضلات والمفاصل ويقلل خطر الإصابة.'],
    ['تقدم تدريجي', 'تزوّد الوزن أو التكرارات شوية شوية من تمرينة للتانية، وده أهم سر للتطور.'],
    ['تقدّم تدريجي', 'تزوّد الوزن أو التكرارات شوية شوية من تمرينة للتانية، وده أهم سر للتطور.'],
    ['تمبو', 'سرعة النزول والطلوع في التكرار. مثلًا 3 ثواني نزول يعني تنزّل ببطء وتتحكم في الوزن.']
  ];
  var GMAP = {};
  GLOSS.forEach(function (g) { GMAP[g[0].toLowerCase()] = g[1]; });
  var GLOSS_LIST = [
    ['ست (Set)', 'مجموعة تكرارات ورا بعض، زي 3 ست × 10 تكرارات.'],
    ['تكرار (Rep)', 'مرة واحدة تعمل فيها الحركة كاملة من أولها لآخرها.'],
    ['RIR', GMAP['rir']], ['RPE', GMAP['rpe']], ['1RM', GMAP['1rm']],
    ['دروب ست', GMAP['دروب ست']], ['سوبر ست', GMAP['سوبر ست']],
    ['ست إحماء', GMAP['ست إحماء']], ['فشل عضلي', GMAP['فشل عضلي']],
    ['تقدّم تدريجي', GMAP['تقدم تدريجي']], ['تمبو', GMAP['تمبو']]
  ];
  var TERM_RE = new RegExp('(^|[^A-Za-z0-9\\u0600-\\u06FF])(' +
    GLOSS.map(function (g) { return g[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); })
      .sort(function (a, b) { return b.length - a.length; }).join('|') +
    ')(?![A-Za-z0-9])', 'i');
  var SCOPE = '.ex .tip, .ex .note, .ex .mexp, .ex .meta, .mexp, .sug, .coachbox, .lx, .tip, .note';

  function wrapIn(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || p.closest('.gl,script,style,textarea,input,button,select,a')) continue;
      if (TERM_RE.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach(function (node) {
      var txt = node.nodeValue, m = TERM_RE.exec(txt);
      if (!m) return;
      var start = m.index + m[1].length, term = m[2];
      var frag = document.createDocumentFragment();
      frag.appendChild(document.createTextNode(txt.slice(0, start)));
      var s = el('span', 'gl', term);
      s.setAttribute('data-g', term.toLowerCase());
      s.setAttribute('role', 'button');
      s.setAttribute('tabindex', '0');
      frag.appendChild(s);
      frag.appendChild(document.createTextNode(txt.slice(start + term.length)));
      node.parentNode.replaceChild(frag, node);
    });
  }
  var glTimer = 0;
  function scanGloss() {
    clearTimeout(glTimer);
    glTimer = setTimeout(function () {
      document.querySelectorAll(SCOPE).forEach(function (r) {
        if (r.closest('#cshObSheet')) return;
        try { wrapIn(r); } catch (e) {}
      });
    }, 250);
  }

  /* ---------- نافذة سفلية مشتركة ---------- */
  var sheet;
  /* قفل شاشة واحد: يمنع إن أكتر من كارت يطلع فوق بعض في أول فتح */
  var SCREEN = window.__cshScreen = window.__cshScreen || { owner: null, at: 0 };
  function takeScreen(who) { if (SCREEN.owner && Date.now() - SCREEN.at < 90000) return false; SCREEN.owner = who; SCREEN.at = Date.now(); return true; }
  function freeScreen(who) { if (!who || SCREEN.owner === who) { SCREEN.owner = null; SCREEN.at = 0; } }
  window.__cshTakeScreen = takeScreen; window.__cshFreeScreen = freeScreen;
  function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } if (SCREEN.owner === 'cheer' || SCREEN.owner === 'tour') freeScreen(SCREEN.owner); }
  function openSheet(build) {
    closeSheet();
    sheet = el('div', 'ob-back'); sheet.id = 'cshObSheet';
    var box = el('div', 'ob-sheet'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    sheet.appendChild(box);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
    build(box);
    document.body.appendChild(sheet);
  }
  function closeBtn(box) {
    var b = el('button', 'ob-x', 'تمام'); b.type = 'button'; b.onclick = closeSheet; box.appendChild(b);
  }
  function showTerm(key) {
    var d = GMAP[key]; if (!d) return;
    var label = key;
    GLOSS.forEach(function (g) { if (g[0].toLowerCase() === key) label = g[0]; });
    openSheet(function (box) {
      box.appendChild(el('h3', '', label));
      box.appendChild(el('p', '', d));
      var more = el('button', 'ob-link', 'كل المصطلحات'); more.type = 'button'; more.onclick = showGlossary; box.appendChild(more);
      closeBtn(box);
    });
  }
  function showGlossary() {
    openSheet(function (box) {
      box.appendChild(el('h3', '', '📖 قاموس التمرين'));
      var inp = el('input'); inp.type = 'search'; inp.placeholder = 'دوّر على مصطلح…'; inp.setAttribute('aria-label', 'بحث في القاموس');
      box.appendChild(inp);
      var list = el('div', 'ob-list'); box.appendChild(list);
      function draw() {
        var q = inp.value.trim().toLowerCase(); list.textContent = '';
        GLOSS_LIST.forEach(function (g) {
          if (q && g[0].toLowerCase().indexOf(q) < 0 && g[1].indexOf(q) < 0) return;
          var it = el('div', 'ob-it'); it.appendChild(el('b', '', g[0])); it.appendChild(el('span', '', g[1])); list.appendChild(it);
        });
        if (!list.firstChild) list.appendChild(el('p', 'ob-mut', 'مفيش مصطلح بالاسم ده.'));
      }
      inp.addEventListener('input', draw); draw();
      closeBtn(box);
    });
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('.gl'); if (g) { e.preventDefault(); showTerm(g.getAttribute('data-g')); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('gl')) { e.preventDefault(); showTerm(e.target.getAttribute('data-g')); }
  });

  /* ---------- 3) زرار «؟» حسب التبويب ---------- */
  var HELP = {
    prog: ['برنامجي', 'هنا تمارين النهارده. افتح التمرين، سجّل الوزن والتكرارات لكل ست، وبعدين دوس ✓.'],
    food: ['نظامي', 'وجبات يومك. علّم على كل وجبة بعد ما تاكلها عشان تتابع التزامك.'],
    habits: ['عاداتي', 'سجّل المية والنوم والأكل بسرعة كل يوم. العادات الصغيرة هي اللي بتفرق.'],
    hist: ['سجلّي', 'تاريخ كل تمارينك وأرقامك، وتقدر تشوف تقدمك من أسبوع لأسبوع.'],
    body: ['قياساتي', 'سجّل وزنك ومقاساتك مرة في الأسبوع من نفس الوقت عشان المقارنة تبقى دقيقة.'],
    photos: ['صوري', 'صور التقدم بتوريك اللي الميزان مش بيوريه. صوّر من نفس المكان والإضاءة كل كام أسبوع.']
  };
  function showHelp() {
    var t = curTab(), h = HELP[t] || HELP.prog;
    openSheet(function (box) {
      box.appendChild(el('h3', '', '❓ ' + h[0]));
      box.appendChild(el('p', '', h[1]));
      var fs = el('div', 'ob-fs'); fs.appendChild(el('b', '', 'حجم الخط'));
      var row = el('div', 'ob-row');
      [['0', 'عادي'], ['1', 'كبير'], ['2', 'أكبر']].forEach(function (o) {
        var b = el('button', 'ob-chip' + (fsLevel() === o[0] ? ' on' : ''), o[1]); b.type = 'button';
        b.onclick = function () { setFs(o[0]); row.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); };
        row.appendChild(b);
      });
      fs.appendChild(row); box.appendChild(fs);
      var g = el('button', 'ob-link', '📖 قاموس التمرين (RIR، دروب ست…)'); g.type = 'button'; g.onclick = showGlossary; box.appendChild(g);
      var tr = el('button', 'ob-link', '🔁 شوف الجولة التعريفية تاني'); tr.type = 'button'; tr.onclick = function () { closeSheet(); startTour(true); }; box.appendChild(tr);
      closeBtn(box);
    });
  }
  function addHelpBtn() {
    if ($('#cshHelpBtn')) return;
    var host = $('.hbtns'); if (!host) return;
    var b = el('button', 'mini', '؟'); b.type = 'button'; b.id = 'cshHelpBtn'; b.setAttribute('aria-label', 'مساعدة');
    b.style.fontWeight = '800'; b.onclick = showHelp; host.insertBefore(b, host.firstChild);
  }

  /* ---------- 5) حجم الخط ---------- */
  function fsLevel() { var v = LS.get('csh_fs'); return v === '1' || v === '2' ? v : '0'; }
  function setFs(v) { LS.set('csh_fs', v); applyFs(); }
  function applyFs() { document.documentElement.setAttribute('data-fs', fsLevel()); }

  /* ---------- 2) «تعمل إيه النهارده» ---------- */
  function day() { try { return C().today(); } catch (e) { return ''; } }
  function workoutDone() {
    var t = day(); return (C().LOGS || []).some(function (l) { return l.date === t && !l.deleted && (!l.kind || l.kind === 'workout'); });
  }
  function habitsDone() {
    var t = day(); return (C().LOGS || []).some(function (l) { return l.date === t && !l.deleted && l.kind === 'habit'; });
  }
  function foodDone() {
    var t = day(); if (!t) return false;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('csh_meals_') === 0 && k.indexOf('_' + t) > 0) {
          var o = JSON.parse(localStorage.getItem(k) || '{}') || {};
          if (Object.keys(o).length) return true;
        }
      }
    } catch (e) {}
    return false;
  }
  var STEPS = [
    ['prog', '🏋️', 'تمرينك', workoutDone],
    ['food', '🍽️', 'أكلك', foodDone],
    ['habits', '✅', 'عاداتك', habitsDone]
  ];
  function drawToday() {
    var host = $('#cshToday'), tab = curTab(), T = C().T;
    if (!T || !day()) { if (host) host.hidden = true; return; }
    if (!host) {
      host = el('section', 'ob-today'); host.id = 'cshToday';
      var anchor = $('#prog'); if (!anchor || !anchor.parentNode) return;
      anchor.parentNode.insertBefore(host, anchor);
    }
    host.hidden = tab !== 'prog';
    var states = STEPS.map(function (s) { var d = false; try { d = !!s[3](); } catch (e) {} return d; });
    var sig = states.join() + day();
    if (host.getAttribute('data-s') === sig) return;
    host.setAttribute('data-s', sig); host.textContent = '';
    var done = states.filter(Boolean).length;
    host.appendChild(el('b', 'ob-th', done === 3 ? '🎉 خلّصت كل حاجة النهارده!' : 'تعمل إيه النهارده؟ (' + done + '/3)'));
    var row = el('div', 'ob-steps');
    STEPS.forEach(function (s, i) {
      var b = el('button', 'ob-step' + (states[i] ? ' done' : ''));
      b.type = 'button'; b.appendChild(el('i', '', states[i] ? '✓' : s[1])); b.appendChild(el('span', '', s[2]));
      b.onclick = function () { goTab(s[0]); };
      row.appendChild(b);
    });
    host.appendChild(row);
    cheer();
  }
  /* رسالة تشجيع بعد أول تمرينة */
  function cheer() {
    if (LS.get('csh_ob_cheer') === '1') return;
    var days = {}; (C().LOGS || []).forEach(function (l) { if (l.date && !l.deleted && (!l.kind || l.kind === 'workout')) days[l.date] = 1; });
    if (!Object.keys(days).length) return;
    if (!takeScreen('cheer')) { setTimeout(cheer, 5000); return; }
    LS.set('csh_ob_cheer', '1');
    openSheet(function (box) {
      box.appendChild(el('h3', '', '💪 أول تمرينة خلصتها!'));
      box.appendChild(el('p', '', 'أصعب خطوة هي البداية وإنت عملتها. كمّل الأسبوع ده بانتظام، ودي اللي بتحدد النتيجة.'));
      closeBtn(box);
    });
  }

  /* ---------- 1) الجولة التعريفية (خطوتين) ---------- */
  var TOUR = [
    { sel: '#tabs', title: 'تنقّل بين الأقسام', text: 'من الشريط اللي تحت: برنامجي، نظامي، عاداتي، سجلّي، قياساتي، وصوري.' },
    { sel: '#cshHelpBtn', title: 'محتاج مساعدة؟', text: 'زرار «؟» بيشرحلك أي صفحة إنت فيها، وفيه قاموس للمصطلحات وتكبير الخط. وأي كلمة تحتها خط منقّط دوس عليها تفهم معناها.' }
  ];
  var tourI = 0, tourEl = null;
  function endTour() { if (tourEl) { tourEl.remove(); tourEl = null; } document.querySelectorAll('.ob-hl').forEach(function (e) { e.classList.remove('ob-hl'); }); LS.set('csh_ob_tour_v1', '1'); freeScreen('tour'); }
  function startTour(force) {
    if (!force && LS.get('csh_ob_tour_v1') === '1') return;
    if (!$('#tabs') || $('#tabs').classList.contains('hidden')) return;
    if (!takeScreen('tour')) { setTimeout(function () { startTour(force); }, 5000); return; }
    tourI = 0; stepTour();
  }
  function stepTour() {
    document.querySelectorAll('.ob-hl').forEach(function (e) { e.classList.remove('ob-hl'); });
    if (tourEl) tourEl.remove();
    var s = TOUR[tourI]; if (!s) { endTour(); return; }
    var target = $(s.sel); if (target) { target.classList.add('ob-hl'); }
    tourEl = el('div', 'ob-tour');
    var card = el('div', 'ob-tcard');
    card.appendChild(el('small', 'ob-mut', (tourI + 1) + ' / ' + TOUR.length));
    card.appendChild(el('h3', '', s.title)); card.appendChild(el('p', '', s.text));
    var row = el('div', 'ob-row');
    var skip = el('button', 'ob-chip', 'تخطّي'); skip.type = 'button'; skip.onclick = endTour;
    var next = el('button', 'ob-chip on', tourI === TOUR.length - 1 ? 'يلا نبدأ' : 'التالي'); next.type = 'button';
    next.onclick = function () { tourI++; stepTour(); };
    row.appendChild(skip); row.appendChild(next); card.appendChild(row);
    tourEl.appendChild(card); document.body.appendChild(tourEl);
  }

  /* ---------- 4) تبويبات أوضح + ستايل ---------- */
  var css = '' +
    '#tabs button span{display:block!important;white-space:nowrap;font-size:12px!important;font-weight:700;color:inherit}' +
    '#tabs button svg{width:24px!important;height:24px!important}' +
    '#tabs button.on{color:var(--gold2)!important;box-shadow:inset 0 -3px 0 var(--gold)}' +
    'html[data-fs="1"] body{zoom:1.12}html[data-fs="2"] body{zoom:1.25}' +
    '.gl{border-bottom:1.5px dotted var(--gold);cursor:help;color:inherit}' +
    '.ob-back{position:fixed;inset:0;z-index:99998;background:#000a;display:flex;align-items:flex-end;justify-content:center}' +
    '.ob-sheet{width:100%;max-width:560px;max-height:85vh;overflow:auto;background:var(--panel);color:var(--txt);border:1px solid var(--line);border-radius:20px 20px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box}' +
    '.ob-sheet h3,.ob-tcard h3{margin:0 0 8px;font-size:18px;color:var(--gold2)}.ob-sheet p,.ob-tcard p{margin:0 0 12px;line-height:1.8;font-size:15px}' +
    '.ob-x,.ob-link{display:block;width:100%;margin-top:10px;padding:12px;border-radius:12px;font:inherit;font-weight:700;font-size:15px;cursor:pointer}' +
    '.ob-x{background:var(--gold);color:#1a1405;border:0}.ob-link{background:transparent;color:var(--gold2);border:1px solid var(--line)}' +
    '.ob-row{display:flex;gap:8px}.ob-chip{flex:1;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:var(--txt);font:inherit;font-weight:700;cursor:pointer}.ob-chip.on{background:var(--gold);color:#1a1405;border-color:var(--gold)}' +
    '.ob-fs{margin:6px 0 4px}.ob-fs b{display:block;margin-bottom:6px;font-size:14px}' +
    '.ob-list{margin-top:10px}.ob-it{padding:10px 0;border-bottom:1px solid var(--line)}.ob-it b{display:block;color:var(--gold2);margin-bottom:2px}.ob-it span,.ob-mut{color:var(--mut);font-size:13.5px;line-height:1.7}' +
    '.ob-today{margin:10px 12px;padding:12px;border:1px solid var(--line);border-radius:16px;background:var(--panel)}.ob-th{display:block;margin-bottom:10px;color:var(--gold2);font-size:15px}' +
    '.ob-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ob-step{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:14px;border:1px solid var(--line);background:var(--panel2);color:var(--txt);font:inherit;font-size:13px;font-weight:700;cursor:pointer}' +
    '.ob-step i{font-style:normal;font-size:22px}.ob-step.done{border-color:var(--ok);color:var(--ok)}' +
    '.ob-tour{position:fixed;inset:0;z-index:99997;background:#0008;display:flex;align-items:flex-end;justify-content:center;pointer-events:none}.ob-tcard{pointer-events:auto;width:100%;max-width:560px;margin:0 0 calc(86px + env(safe-area-inset-bottom,0px));background:var(--panel);color:var(--txt);border:1px solid var(--gold);border-radius:18px;padding:16px;box-sizing:border-box}' +
    '.ob-hl{position:relative;z-index:99998!important;outline:3px solid var(--gold);outline-offset:3px;border-radius:12px;animation:obp 1.2s ease-in-out infinite}@keyframes obp{50%{outline-color:transparent}}';
  var st = el('style'); st.textContent = css; document.head.appendChild(st);
  applyFs();

  /* ---------- تشغيل ---------- */
  function tick() { addHelpBtn(); drawToday(); scanGloss(); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#tabs button')) setTimeout(tick, 60); });
  new MutationObserver(function () { clearTimeout(tick._t); tick._t = setTimeout(tick, 200); })
    .observe(document.body, { childList: true, subtree: true });
  var tries = 0, boot = setInterval(function () {
    tick(); tries++;
    var ready = $('#tabs') && !$('#tabs').classList.contains('hidden') && C().T;
    if (ready) { clearInterval(boot); setTimeout(function () { startTour(false); }, 800); }
    else if (tries > 60) clearInterval(boot);
  }, 500);
})();


/* ==== progress-v1.js?v=2 ==== */
/* تطوري + تذكير كل أسبوعين */
(function(){
const $=id=>document.getElementById(id),E=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const logs=()=>(window.__CSH&&window.__CSH.LOGS)||[],day=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5);
let A=0,B=0;
function compare(){
 const h=$('hist');if(!h||$('pvCard'))return;
 const l=logs().filter(x=>x.kind==='workout'&&x.date&&x.exercise).sort((a,b)=>a.date.localeCompare(b.date));
 if(!l.length)return;
 const W={};l.forEach(x=>{const n=Math.floor((day(x.date)-day(l[0].date))/7)+1,o=W[n]||(W[n]={});o[x.exercise]=Math.max(o[x.exercise]||0,Number(x.weight)||0)});
 const ws=Object.keys(W).map(Number);
 if(!W[B])B=ws[ws.length-1];if(!W[A])A=ws[ws.length-2]||ws[0];
 const sel=(id,v)=>'<select id="'+id+'" style="flex:1">'+ws.map(n=>'<option value="'+n+'"'+(n===v?' selected':'')+'>أسبوع '+n+'</option>').join('')+'</select>';
 const rows=Object.keys(W[B]).filter(k=>k in W[A]).map(k=>{const d=Math.round((W[B][k]-W[A][k])*10)/10;return '<div style="padding:6px 0">'+E(k)+': '+W[A][k]+' ← '+W[B][k]+' كجم '+(d>0?'▲':d<0?'▼':'=')+'</div>'}).join('');
 const c=document.createElement('details');c.id='pvCard';c.open=true;c.style.margin='12px 0';
 c.innerHTML='<summary><b>📈 تطوري أسبوع بأسبوع</b></summary><div style="display:flex;gap:8px;margin:8px 0">'+sel('pvA',A)+sel('pvB',B)+'</div>'+(rows||'<div class="empty">مفيش تمارين مشتركة.</div>');
 c.onchange=()=>{A=+$('pvA').value;B=+$('pvB').value;c.remove();compare()};
 h.prepend(c);
}
const lastPhoto=()=>new Promise(ok=>{try{const r=indexedDB.open('csh_photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onerror=()=>ok(0);
 r.onsuccess=()=>{const q=r.result.transaction('p').objectStore('p').getAll();q.onsuccess=()=>ok(Math.max(0,...q.result.map(x=>x.ts||0)));q.onerror=()=>ok(0)}}catch(e){ok(0)}});
async function remind(){
 const tabs=$('tabs');if(!tabs||tabs.classList.contains('hidden')||!logs().length)return;
 const now=Date.now(),need=[];
 if(!logs().some(x=>x.kind==='body'&&x.weight&&now/864e5-day(x.date)<14))need.push(['body','وزنك']);
 if(now-await lastPhoto()>14*864e5)need.push(['photos','صورة جديدة']);
 let b=$('pvRemind');
 if(!need.length){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='pvRemind';b.style.cssText='margin:10px;padding:12px;border:1px solid #d4a443;border-radius:12px';tabs.after(b)}
 const key=need.map(n=>n[0]).join();if(b.dataset.k===key)return;b.dataset.k=key;
 b.innerHTML='⏰ ميعاد المتابعة: سجّل '+need.map(n=>n[1]).join(' و')+' <div></div>';
 need.forEach(n=>{const t=document.createElement('button');t.type='button';t.className='btn';t.textContent=n[1];
  t.onclick=()=>{const x=document.querySelector('#tabs [data-t="'+n[0]+'"]')||document.querySelector('#tabs [data-t="body"]');if(x)x.click()};b.lastChild.append(t)});
}
const h=$('hist');if(h){new MutationObserver(compare).observe(h,{childList:true});compare()}
setTimeout(remind,4000);setInterval(remind,30000);
/* قفل التجربة المجانية: بعد المدة أو بعد 3 أيام تمرين */
function trial(){
 const T=window.__CSH&&window.__CSH.T;if(!T)return;
 let over=false;
 if(T.trialEnds){const today=window.__CSH.today(),from=new Date(T.trialStart-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  const days=new Set(logs().filter(x=>x.kind==='workout'&&x.date>=from&&x.date<today).map(x=>x.date));
  over=Date.now()>T.trialEnds||days.size>=(T.trialSessions||3)}
 let o=$('pvLock');
 if(!over){if(o)o.remove();return}
 if(o)return;
 o=document.createElement('div');o.id='pvLock';o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#0d1526;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center';
 o.innerHTML='<h2>التجربة المجانية خلصت</h2><p>عجبك التمرين؟ اشترك وكمّل، وسجلاتك زي ما هي.</p><a href="https://wa.me/201211066612?text='+encodeURIComponent('خلصت التجربة وعايز أشترك يا كابتن')+'" style="background:#d4a443;color:#111;padding:14px 28px;border-radius:12px;font-weight:700;text-decoration:none">اشترك على واتساب</a>';
 document.body.append(o);
}
setInterval(trial,2000);
})();

/* ===== قفل الشاشة على كارت «أول خطوة/أول حصة» وكارت المشاركة (prCard) =====
   القفل المشترك (window.__cshScreen) كان بيحمي الجولة والتعريف والتقييم بس.
   كارت المشاركة (prCard) وكارت «أول خطوة» بيطلعوا من غير قفل، فكانوا بيطلعوا فوق
   الجولة أو التقييم في أول فتح. هنا بياخدوا نفس القفل: يطلع واحد بس، والباقي يستنى
   لما اللي قبله يتقفل، وبعدها يظهر عادي. */
(function(){
  'use strict';
  if(!window.__cshTakeScreen || !window.__cshFreeScreen) return;
  var OWN = 'prcard';
  var waiting = null, watcher = null;

  function visible(el){
    try{
      if(!el || !el.isConnected) return false;
      var cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0;
    }catch(e){ return false; }
  }
  function show(el){ try{ el.style.removeProperty('display') }catch(e){} }
  function hide(el){ try{ el.style.setProperty('display','none','important') }catch(e){} }

  function releaseIfGone(){
    if(!document.getElementById('prCard') && window.__cshScreen && window.__cshScreen.owner === OWN){
      window.__cshFreeScreen(OWN);
    }
  }

  function gate(){
    var el = document.getElementById('prCard');
    if(!el) { releaseIfGone(); return; }
    if(el.getAttribute('data-csh-gate') === 'shown') return;

    /* لسه حد تاني على الشاشة؟ نخبيه ونستنى */
    if(!window.__cshTakeScreen(OWN)){
      if(el.getAttribute('data-csh-gate') !== 'waiting'){
        el.setAttribute('data-csh-gate','waiting');
        hide(el);
      }
      if(!watcher){
        watcher = setInterval(function(){
          var card = document.getElementById('prCard');
          if(!card){ clearInterval(watcher); watcher = null; releaseIfGone(); return; }
          if(!window.__cshScreen || !window.__cshScreen.owner || window.__cshScreen.owner === OWN){
            clearInterval(watcher); watcher = null;
            if(window.__cshTakeScreen(OWN)){
              card.setAttribute('data-csh-gate','shown');
              show(card);
            }
          }
        }, 700);
      }
      return;
    }
    el.setAttribute('data-csh-gate','shown');
    show(el);
  }

  function scan(){
    if(waiting){ clearTimeout(waiting); }
    waiting = setTimeout(gate, 120);
  }
  try{
    new MutationObserver(scan).observe(document.documentElement, {childList:true, subtree:true});
  }catch(e){}
  setInterval(gate, 1200);
})();
