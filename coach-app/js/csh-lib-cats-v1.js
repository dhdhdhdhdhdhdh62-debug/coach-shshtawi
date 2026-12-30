/* أقسام المكتبة: كل التمارين / حديد وقوة / إطالة / تسخين / كارديو / عام.
   التصنيف جاي من دالة cshExCat (قسم التمرين + كلمات واضحة في الاسم)، وأي حاجة
   مش واضحة بتقع في «عام» من غير تخمين. الفلتر بيخفي الكروت بس — مفيش أي تغيير في البيانات. */
(function () {
  'use strict';
  if (window.__cshLibCats) return;
  window.__cshLibCats = 1;
  var KEY = 'csh_lib_cat', ORDER = ['all', 'strength', 'stretch', 'warmup', 'cardio', 'general'];

  function label(k) { return (window.CSH_CAT_LABEL || {})[k] || k }
  function cur() { try { return localStorage.getItem(KEY) || 'all' } catch (e) { return 'all' } }
  function setCur(v) { try { localStorage.setItem(KEY, v) } catch (e) {} }

  function cards() {
    var host = document.getElementById('exerciseList');
    return host ? [].slice.call(host.querySelectorAll('article.exc')) : [];
  }
  function countBy() {
    var st = window.CSH_LIB_STATS;
    if (st && st.by) return st.by;
    var n = { all: 0 };
    cards().forEach(function (c) {
      var k = c.getAttribute('data-cat') || 'general';
      n[k] = (n[k] || 0) + 1; n.all++;
    });
    return n;
  }
  function apply() {
    var sel = cur();
    /* الفلترة بتحصل في الداتا نفسها (applyFilters) عشان العدّاد والنتايج يبقوا صح */
    window.CSH_LIB_CAT = sel;
    if (window.__cshLibCatLast !== sel) {
      window.__cshLibCatLast = sel;
      try { if (typeof renderExercises === 'function') renderExercises() } catch (e) {}
    }
    var bar = document.getElementById('cshLibCats');
    if (bar) {
      [].slice.call(bar.querySelectorAll('button')).forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-cat') === sel));
      });
    }
  }
  function paint() {
    var host = document.getElementById('page-library') || document;
    if (!document.getElementById('cshLibCats')) {
      var bar = document.createElement('div');
      bar.id = 'cshLibCats';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', 'أقسام المكتبة');
      var anchor = document.getElementById('cshLibGroups') || document.getElementById('exerciseList');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
      else host.appendChild(bar);
      bar.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button[data-cat]');
        if (!b) return;
        setCur(b.getAttribute('data-cat'));
        window.__cshLibCatLast = null;
        apply();
      });
    }
    var bar2 = document.getElementById('cshLibCats');
    if (!bar2) return;
    var n = countBy();
    if (!n.all) { bar2.style.display = 'none'; return }
    bar2.style.display = '';
    var html = ORDER.map(function (k) {
      var v = k === 'all' ? n.all : (n[k] || 0);
      return '<button type="button" data-cat="' + k + '" aria-pressed="' + (k === cur()) + '">' + label(k) + ' <b>' + v + '</b></button>';
    }).join('');
    if (bar2.innerHTML !== html) bar2.innerHTML = html;
    apply();
  }
  function css() {
    if (document.getElementById('cshLibCatsCss')) return;
    var st = document.createElement('style');
    st.id = 'cshLibCatsCss';
    st.textContent =
      '#cshLibCats{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px;width:100%}' +
      '#cshLibCats button{border:1px solid #d8bc98;background:#fffcf4;color:#7d4a12;border-radius:999px;' +
      'padding:7px 11px;font:700 12.5px Changa,Tahoma,system-ui;cursor:pointer;min-height:34px}' +
      '#cshLibCats button b{font-weight:800;opacity:.75;margin-inline-start:4px}' +
      '#cshLibCats button[aria-pressed="true"]{background:#f7e3bb;border-color:#d8a84e;color:#5c3208}' +
      'html:not([data-theme=light]) #cshLibCats button{background:#152030;border-color:#3a4a5e;color:#e2bd58}' +
      'html:not([data-theme=light]) #cshLibCats button[aria-pressed="true"]{background:#1d2a3d;border-color:#d8a84e}';
    document.head.appendChild(st);
  }
  function boot() {
    window.CSH_LIB_CAT = cur();
    var host = document.getElementById('exerciseList');
    if (!host) { setTimeout(boot, 800); return }
    css(); paint();
    new MutationObserver(function () { setTimeout(paint, 30) }).observe(host, { childList: true });
    setInterval(paint, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 1200) });
  else setTimeout(boot, 1200);
})();
