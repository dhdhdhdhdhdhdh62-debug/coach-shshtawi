/* ترتيب الصفحة الرئيسية للمدرب: الأهم فوق، والنظام في "المزيد"، وسطر واحد بس لما في مشكلة.
   تصميم/ترتيب فقط: مفيش بيانات بتتغير. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  (function css() {
    if (document.getElementById('chTidyCss')) return;
    var s = document.createElement('style'); s.id = 'chTidyCss';
    s.textContent = '.ch-sys-num{font-family:Tahoma,Arial,"Segoe UI",sans-serif;font-weight:700;unicode-bidi:isolate;letter-spacing:.2px}'
      /* الكروت التقنية مكانها "المزيد" أصلاً: بنخفيها من الأول بدل ما تظهر في
         الرئيسية ثانية وبعدين تتنقل — ده كان بيحرّك الصفحة بعد ما المستخدم شافها. */
      + '#cshDataCard,#cshPushCard,#cshDailyContent{display:none!important}'
      + '#moreSheet .ch-sys-wrap #cshDataCard,#moreSheet .ch-sys-wrap #cshPushCard,#moreSheet .ch-sys-wrap #cshDailyContent{display:block!important}';
    document.head.appendChild(s);
  })();
  var ORDER = ['chHero', 'chStart', 'chKpis', 'chAlertStrip', 'chSysLine', 'cshNeeds', 'cshAbsent', 'chToday', 'cshBoard', 'chQuick', 'chActivity', 'chMoreKpis'];

  /* الرئيسية تترسم مرة واحدة: كل كارت كان بيظهر لوحده لما بياناته توصل، فالصفحة
     كانت بتكبر حتة حتة قدام المستخدم. بنستخبى لحد ما الكروت الأساسية تتكوّن،
     وبعدين نظهر — بس بحد أقصى 1.2 ثانية، وأول لمسة بتظهر على طول. */
  (function () {
    try {
      var st = document.createElement('style'); st.id = 'chWaitCss';
      st.textContent = 'html.ch-wait #page-home{visibility:hidden!important}';
      (document.head || document.documentElement).appendChild(st);
      var h = document.documentElement;
      h.classList.add('ch-wait');
      var t0 = Date.now(), done = false;
      var NEED = ['chKpis', 'cshNeeds', 'chToday', 'cshNewJoins'];
      function show() {
        if (done) return; done = true;
        try { clearInterval(iv) } catch (e) { }
        try { h.classList.remove('ch-wait') } catch (e) { }
      }
      var iv = setInterval(function () {
        var ok = NEED.every(function (id) { return document.getElementById(id) });
        if (ok || Date.now() - t0 > 1200) show();
      }, 100);
      document.addEventListener('touchstart', show, { passive: true, once: true });
      document.addEventListener('click', show, { once: true });
      setTimeout(show, 1400);
    } catch (e) { }
  })();

  /* 1) ترتيب الكروت: اللي محتاج تتصرف فيه الأول، وبعدين الإحصاءات */
  function reorder() {
    var home = $('chHome'); if (!home) return;
    var els = ORDER.map($).filter(Boolean);
    var cur = Array.prototype.filter.call(home.children, function (c) { return els.indexOf(c) > -1; });
    var same = cur.length === els.length && els.every(function (e, i) { return e.parentNode === home && cur[i] === e; });
    if (same) return;
    els.forEach(function (e) { home.appendChild(e); });
  }

  /* 2) الكروت التقنية (حماية البيانات، الإشعارات، نبضة اليوم) تتنقل لقائمة "المزيد" */
  function relocate() {
    var panel = document.querySelector('#moreSheet .more-panel'); if (!panel) return;
    var wrap = panel.querySelector('.ch-sys-wrap');
    if (!wrap) {
      wrap = document.createElement('div'); wrap.className = 'ch-sys-wrap';
      var h = document.createElement('h4'); h.textContent = 'النظام والإشعارات'; wrap.appendChild(h);
      panel.appendChild(wrap);
    }
    ['cshDataCard', 'cshPushCard', 'cshDailyContent'].forEach(function (id) {
      var e = $(id); if (e && e.parentNode !== wrap) wrap.appendChild(e);
    });
    /* زرار تثبيت التطبيق بدل الزرار اللي كان نازل في آخر الصفحة */
    var tools = panel.querySelector('.ch-sheet-tools'), ib = $('cshInstallBtn');
    if (tools) {
      var mine = tools.querySelector('[data-chp="cshInstallBtn"]'), want = !!(ib && !ib.hidden);
      if (want && !mine) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.chp = 'cshInstallBtn';
        b.textContent = 'تثبيت التطبيق على الجهاز'; b.style.gridColumn = '1 / -1'; tools.appendChild(b);
      } else if (!want && mine) mine.remove();
    }
  }

  /* 3) سطر واحد في الرئيسية، بيظهر بس لما في حاجة حقيقية تتعمل.
     المساحة ماتبقاش مشكلة قبل 70٪، والنسخة الاحتياطية بتتنبّه مرة واحدة بس،
     ولو في نسخة معروفة على الجهاز مايتكلمش خالص. */
  var NUDGE = 'csh_bk_nudge_v1';
  function mb(n) { return String(Math.round(Number(n) / 1e5) / 10) }
  function mbs(n) { var v = mb(n); return (v.indexOf('.') < 0 ? v + '.0' : v) }
  function lineFor(st) {
    var out = [];
    if (st.pct >= 70) {
      out.push({ k: st.pct >= 90 ? 'bad' : 'warn', run: 'data', act: 'راجع التخزين',
        a: 'المساحة المستخدمة ', n: st.pct + '٪', b: ' (' + mb(st.used) + ' من ' + mb(st.quota) + ' ميجا)' });
    }
    if (st.bk === 'bad' && st.has && !st.nudged) {
      out.push({ k: 'warn', run: 'backup', act: 'خد نسخة الآن', a: 'لسه مفيش نسخة احتياطية', n: '', b: '' });
    }
    return out;
  }
  function nudged() { try { return !!localStorage.getItem(NUDGE) } catch (e) { return false } }
  function problems() {
    var dc = $('cshDataCard'); if (!dc || !dc.dataset || dc.dataset.pct === undefined) return [];
    var st = { pct: Number(dc.dataset.pct) || 0, used: Number(dc.dataset.used) || 0, quota: Number(dc.dataset.quota) || 5000000,
      bk: dc.dataset.bk || 'ok', has: dc.dataset.has === '1', nudged: nudged() };
    /* الختم بيتحط لما هو يتصرف (يدوس الزرار)، مش لحظة الرسم — عشان السطر ما يومضش ويختفي */
    return lineFor(st);
  }
  /* الأرقام بخط عادي مقروء، عشان الخط المزوّق ما يخلّيش 75 تبان 70 ولا 5 تبان 0 */
  function chipEl(p) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ch-sys-chip is-' + p.k; b.dataset.run = p.run; b.dataset.act = p.act;
    var i = document.createElement('i'), s = document.createElement('span'), u = document.createElement('u');
    if (p.a) s.appendChild(document.createTextNode(p.a));
    if (p.n) { var bd = document.createElement('bdi'); bd.className = 'ch-sys-num'; bd.setAttribute('dir', 'ltr'); bd.textContent = p.n; s.appendChild(bd) }
    if (p.b) s.appendChild(document.createTextNode(p.b));
    u.textContent = p.act; b.appendChild(i); b.appendChild(s); b.appendChild(u);
    return b;
  }
  /* بيفتح ورقة النظام على كارت حماية البيانات مباشرة، من غير الاعتماد على زرار «المزيد» */
  function openDataCard() {
    relocate();
    var sheet = $('moreSheet'), card = $('cshDataCard');
    if (!sheet || !card) return;
    sheet.classList.add('open');
    card.scrollIntoView({ block: 'center' });
  }
  window.cshOpenDataCard = openDataCard;
  var lastSig = null;
  function sysLine() {
    var home = $('chHome'); if (!home) return;
    var el = $('chSysLine');
    if (!el) {
      el = document.createElement('div'); el.id = 'chSysLine'; el.className = 'ch-sys'; el.hidden = true; home.appendChild(el);
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-run]'); if (!b) return;
        var run = b.dataset.run;
        try { localStorage.setItem(NUDGE, String(Date.now())) } catch (e) { }
        if (run === 'data') { openDataCard(); }
        else if (run === 'backup') {
          var ex = document.querySelector('#cshDataCard [data-csh="export"]');
          if (ex) ex.click(); else openDataCard();
        } else {
          var pb = $('cshPushBtn');
          if (pb && !pb.disabled) pb.click(); else { var m2 = document.querySelector('nav.nav .nav-more'); if (m2) m2.click(); }
        }
      });
    }
    var list = problems(), sig = JSON.stringify(list);
    if (sig === lastSig) return; lastSig = sig;
    el.textContent = '';
    list.forEach(function (p) { el.appendChild(chipEl(p)) });
    el.hidden = !list.length;
  }

  /* 4) "فتح الكل / قفل الكل" بقت تخص التقارير وواضحة، وتحت عنوان "تقارير وأدوات" */
  function bar() {
    var b = $('hxBar'), more = $('hmMore'); if (!b || !more) return;
    /* عنوان "تقارير وأدوات" يبقى فوق أول لوحة مطوية، مش في نصها */
    var first = $('homeFollow');
    if (first && first.parentNode && more.nextElementSibling !== b) {
      first.parentNode.insertBefore(more, first); first.parentNode.insertBefore(b, first);
    } else if (more.nextElementSibling !== b) more.parentNode.insertBefore(b, more.nextSibling);
    var o = b.querySelector('[data-hx="open"]'), c = b.querySelector('[data-hx="close"]');
    if (o && o.textContent !== 'فتح كل التقارير') o.textContent = 'فتح كل التقارير';
    if (c && c.textContent !== 'قفل كل التقارير') c.textContent = 'قفل كل التقارير';
  }

  function tick() { try { reorder(); relocate(); sysLine(); bar(); } catch (e) { try { console.error('home-tidy', e); } catch (_) { } } }
  /* شاشة «الصفحة واقفة» بتظهر لو الصفحة فضلت فاضية 14 ثانية. لو التطبيق قام فعلاً
     بعدها (نت بطيء)، لازم تقفل لوحدها — مش تفضل قاعدة فوق تطبيق شغال. */
  try {
    setInterval(function () {
      var b = document.getElementById('cshStuckBox'); if (!b) return;
      if (document.getElementById('goFab') || document.querySelector('.coach-home') || document.querySelector('nav.nav')) {
        try { b.remove() } catch (e) { }
      }
    }, 1000);
  } catch (e) { }
  function boot() {
    tick(); setTimeout(tick, 300); setTimeout(tick, 900);
    setInterval(function () { if (!document.hidden) tick(); }, 1500);
    window.addEventListener('csh:needs-changed', tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else boot();
})();
