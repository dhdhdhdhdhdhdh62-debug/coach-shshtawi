/* ترتيب الصفحة الرئيسية للمدرب: الأهم فوق، والنظام في "المزيد"، وسطر واحد بس لما في مشكلة.
   تصميم/ترتيب فقط: مفيش بيانات بتتغير. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ORDER = ['chHero', 'chStart', 'chKpis', 'chAlertStrip', 'chSysLine', 'cshNeeds', 'cshAbsent', 'chToday', 'cshBoard', 'chQuick', 'chActivity', 'chMoreKpis'];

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

  /* 3) سطر واحد في الرئيسية، بيظهر بس لما في مشكلة */
  function problems() {
    var out = [];
    var dc = $('cshDataCard'), pill = dc && dc.querySelector('.csh-pill');
    if (pill && /\b(bad|warn)\b/.test(pill.className)) {
      var dot = dc.querySelector('.csh-dot'), row = dc.querySelector('.csh-row span:last-child'), sub = dc.querySelector('.csh-sub');
      var backupOk = dot && dot.classList.contains('ok');
      out.push({ k: /\bbad\b/.test(pill.className) ? 'bad' : 'warn', run: 'backup', act: backupOk ? 'افتح' : 'نسخة الآن',
        txt: backupOk ? (sub ? sub.textContent.split(' • ')[0].split(' — ')[0] : 'مساحة التخزين قربت تخلص') : (row ? row.textContent : 'النسخة الاحتياطية تحتاج انتباه') });
    }
    return out;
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
        if (run === 'backup') {
          var ex = document.querySelector('#cshDataCard [data-csh="export"]');
          if (b.dataset.act === 'افتح') { openDataCard(); } else if (ex) ex.click();
        } else {
          var pb = $('cshPushBtn');
          if (pb && !pb.disabled) pb.click(); else { var m2 = document.querySelector('nav.nav .nav-more'); if (m2) m2.click(); }
        }
      });
    }
    var list = problems(), sig = JSON.stringify(list);
    if (sig === lastSig) return; lastSig = sig;
    el.textContent = '';
    list.forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ch-sys-chip is-' + p.k; b.dataset.run = p.run; b.dataset.act = p.act;
      var i = document.createElement('i'), s = document.createElement('span'), u = document.createElement('u');
      s.textContent = p.txt; u.textContent = p.act; b.appendChild(i); b.appendChild(s); b.appendChild(u); el.appendChild(b);
    });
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
  function boot() {
    tick(); setTimeout(tick, 300); setTimeout(tick, 900);
    setInterval(function () { if (!document.hidden) tick(); }, 1500);
    window.addEventListener('csh:needs-changed', tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else boot();
})();
