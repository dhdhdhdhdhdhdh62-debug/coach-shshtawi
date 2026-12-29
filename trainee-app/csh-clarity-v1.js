/* وضوح تطبيق المتدرب — طبقة تحسينات خفيفة فوق التطبيق:
   ١) الأزرار العايمة (أدوات / المساعد) تختفي أثناء النزول وترجع أول ما تقف أو تطلع، فمش بتغطي المحتوى.
   ٢) «تقريري» يفتح دايمًا: بنستخدم تقرير التطبيق، ولو مش موجود بنعرض تقرير بسيط بديل.
   ٣) نص توضيحي لكود الدعوة في صفحة الترتيب.
   مفيش أي حذف لأي وظيفة — كل حاجة قديمة زي ما هي. */
(function () {
  'use strict';
  if (window.__cshClarity) return;
  window.__cshClarity = 1;

  /* ===== ١) إخفاء الأزرار العايمة أثناء التمرير ===== */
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

  /* ===== ٢) تقريري ===== */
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
    m.innerHTML = '<div class="sh"><h3>📊 آخر ٧ أيام</h3>'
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
