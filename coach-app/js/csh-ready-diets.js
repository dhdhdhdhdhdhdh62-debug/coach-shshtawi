/* أنظمة جاهزة: خمس أنظمة من diet-plans.js تتبعت للمتدرب زي ما هي
   بترسم لوحة فوق محرر النظام، وبتستخدم نفس طريق الإرسال الموجود: window.cshOnline.sendNutrition */
(function () {
  function $(i) { return document.getElementById(i) }
  function say(m) { try { typeof toast === 'function' ? toast(m) : alert(m) } catch (e) { } }
  function plans() { return Array.isArray(window.CSH_PLANS) ? window.CSH_PLANS : [] }
  function cid() { var e = $('nutClient'); return e ? e.value : '' }
  function clientName(id) {
    try {
      var a = JSON.parse(localStorage.getItem('csh_clients_v1') || '[]') || [];
      var c = a.filter(function (x) { return x && x.id === id })[0];
      return c ? (c.name || 'متدرب') : '';
    } catch (e) { return '' }
  }
  function nAr(n) { return String(n == null ? '' : n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d] }) }
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }

  function payloadFor(p) {
    return { v: 2, sentAt: Date.now(), plan: p.name, target: p.target, meals: p.meals };
  }

  async function send(p) {
    var id = cid();
    if (!id) { say('اختار متدرب الأول من فوق'); return }
    var O = window.cshOnline;
    if (!O || !O.sendNutrition) { say('الإرسال الأونلاين مش متاح في الصفحة دي'); return }
    var nm = clientName(id);
    if (!confirm('أبعت نظام «' + p.name + '» لـ ' + (nm || 'المتدرب') + '؟ هيظهر عنده فورًا.')) return;
    try {
      var r = await O.sendNutrition(id, payloadFor(p));
      if (r && r.ok) {
        /* نعلّم إن النظام اتبعت زي ما محرر النظام بيعمل، عشان شاشة المتدرب تعرف إنه جديد */
        try {
          var KEY = 'csh_diets_v1', o = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
          var tg = p.target ? [p.target.kcal, p.target.protein, p.target.carbs, p.target.fat].join('|') : '';
          o[id] = o[id] || {};
          o[id].sentAt = Date.now(); o[id].sentTarget = tg; o[id].readyPlan = p.name;
          localStorage.setItem(KEY, JSON.stringify(o));
        } catch (e) { }
        say(r.created ? 'اتبعت ✓ — اتعمل للمتدرب رابط جديد، ابعته له من «إرسال الرابط»' : 'اتبعت النظام للمتدرب ✓');
        paint();
      } else {
        var why = { config: 'لسه محتاج تضبط Firebase من «المتدربين أونلاين».', offline: 'مفيش نت دلوقتي.', login: 'سجّل دخول الكابتن الأول.' };
        say((r && why[r.reason]) || 'مقدرتش أبعت — جرّب تاني');
      }
    } catch (e) { say('حصلت مشكلة في الإرسال') }
  }

  /* ===== تحويل النظام الجاهز لموديل المصمم: صنف = {fid, qty, alts} ===== */
  function norm(x) {
    return String(x == null ? '' : x).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, '').replace(/^ال/, '').trim().toLowerCase();
  }
  function findFood(name) {
    var F = window.FOODS || [], n = norm(name);
    if (!n) return null;
    var hit = F.filter(function (f) { return norm(f.name) === n })[0];
    if (hit) return hit;
    hit = F.filter(function (f) { var fn = norm(f.name); return fn && (fn.indexOf(n) > -1 || n.indexOf(fn) > -1) })[0];
    return hit || null;
  }
  function mapPlan(p) {
    var unmapped = [];
    var meals = (p.meals || []).map(function (m) {
      var items = [];
      (m.items || []).forEach(function (it) {
        var f = findFood(it.n);
        if (!f) { unmapped.push(String(it.n || '')); return }
        var uw = Number(f.uw) || 0, qty;
        if (it.g) qty = uw > 0 ? Math.round((Number(it.g) / uw) * 100) / 100 : Number(it.g);
        else if (it.q && String(it.u || '') === String(f.unit || '')) qty = Number(it.q);
        else if (it.q) qty = Number(it.q);
        else qty = uw > 0 ? 1 : 100;
        var alts = (it.alts || []).map(function (a) {
          var af = findFood(a.n); if (!af) return null;
          var auw = Number(af.uw) || 0;
          var aq = a.q ? Number(a.q) : (auw > 0 ? 1 : 100);
          return { fid: af.id, qty: aq };
        }).filter(Boolean);
        items.push({ fid: f.id, qty: qty, alts: alts });
      });
      return { id: 'm' + Math.random().toString(36).slice(2, 8), name: m.name || 'وجبة', items: items };
    });
    return { meals: meals, unmapped: unmapped };
  }
  function openInDesigner(p) {
    var id = cid();
    if (!id) { say('اختار متدرب الأول من فوق'); return }
    if (!window.FOODS || !window.FOODS.length) { say('مكتبة الأكل مش محمّلة في الصفحة دي'); return }
    var m = mapPlan(p);
    var KEY = 'csh_diets_v1', o = {};
    try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) { o = {} }
    var prev = o[id] || {};
    o[id] = {
      meals: m.meals, week: prev.week || null, rest: prev.rest || null,
      cut: prev.cut != null ? prev.cut : 30, ram: prev.ram || null,
      planTg: p.target || null, readyPlan: p.name,
      updated: new Date().toISOString(), upd: Date.now(),
      sentAt: prev.sentAt || 0, sentTarget: prev.sentTarget || ''
    };
    try { localStorage.setItem(KEY, JSON.stringify(o)) } catch (e) { say('تعذّر الحفظ'); return }
    var n = m.meals.reduce(function (a, x) { return a + x.items.length }, 0);
    if (m.unmapped.length) say('اتفتح في المصمم بـ ' + nAr(n) + ' صنف — أصناف مش في المكتبة: ' + m.unmapped.slice(0, 4).join('، '));
    else say('اتفتح في المصمم ✓');
    try { if (window.go) window.go('nutrition') } catch (e) { }
    try { if (window.CSH_DIET && window.CSH_DIET.load) setTimeout(function () { window.CSH_DIET.load() }, 60) } catch (e) { }
  }

  function row(p) {
    var r = el('div', 'rd-row');
    var info = el('div', 'rd-info');
    info.appendChild(el('b', '', p.name));
    info.appendChild(el('small', '', nAr(p.kcal) + ' كالوري' + (p.goal ? ' • ' + p.goal : '')));
    if (p.desc) info.appendChild(el('small', 'rd-desc', p.desc));
    var macros = [];
    if (p.target) {
      if (p.target.protein) macros.push('بروتين ' + nAr(p.target.protein));
      if (p.target.carbs) macros.push('كارب ' + nAr(p.target.carbs));
      if (p.target.fat) macros.push('دهون ' + nAr(p.target.fat));
    }
    if (macros.length) info.appendChild(el('small', 'rd-mac', macros.join(' • ')));
    if (Array.isArray(p.meals)) info.appendChild(el('small', 'rd-mac', nAr(p.meals.length) + ' وجبات'));
    r.appendChild(info);
    var b = el('button', 'btn primary rd-send', 'إرسال للمتدرب'); b.type = 'button';
    b.onclick = function () { send(p) };
    var b2 = el('button', 'btn rd-open', 'افتح في المصمم'); b2.type = 'button';
    b2.onclick = function () { openInDesigner(p) };
    var acts = el('div', 'rd-acts'); acts.appendChild(b2); acts.appendChild(b);
    r.appendChild(acts);
    return r;
  }

  function paint() {
    var box = $('readyDiets'); if (!box) return;
    var list = box.querySelector('#rdList'); if (!list) return;
    var P = plans();
    var who = $('nutClient') ? cid() : '';
    var nm = who ? clientName(who) : '';
    var sub = box.querySelector('#rdSub');
    if (sub) sub.textContent = nm ? ('هيتبعت لـ ' + nm) : 'اختار متدرب من فوق الأول، وبعدين ابعت.';
    list.textContent = '';
    if (!P.length) { list.appendChild(el('p', 'muted', 'الأنظمة الجاهزة مش محمّلة في الصفحة دي.')); return }
    P.forEach(function (p) { list.appendChild(row(p)) });
  }

  function mount() {
    var panel = $('dietPanel');
    if (!panel || $('readyDiets')) return;
    var box = el('div', 'panel'); box.id = 'readyDiets';
    box.innerHTML = '<h3>🍽️ أنظمة جاهزة</h3>'
      + '<div class="muted" id="rdSub" style="font-size:12.5px;margin-bottom:8px">اختار متدرب من فوق الأول، وبعدين ابعت.</div>'
      + '<div id="rdList"></div>';
    panel.parentNode.insertBefore(box, panel);
    paint();
    var sel = $('nutClient');
    if (sel) sel.addEventListener('change', paint);
    setInterval(paint, 5000);
  }

  var css = document.createElement('style');
  css.textContent = '#readyDiets{margin-top:14px}'
    + '#readyDiets .rd-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-top:1px solid var(--line);padding:9px 0}'
    + '#readyDiets .rd-row:first-child{border-top:0}'
    + '#readyDiets .rd-info{flex:1 1 220px;min-width:0}'
    + '#readyDiets .rd-info b{display:block;font-size:15px;font-weight:800}'
    + '#readyDiets .rd-info small{display:block;font-size:12.5px;opacity:.85;margin-top:2px}'
    + '#readyDiets .rd-info .rd-mac{opacity:.65}'
    + '#readyDiets .rd-info .rd-desc{opacity:.75;font-size:12px}'
    + '#readyDiets .rd-acts{display:flex;gap:6px;flex:none;flex-wrap:wrap}'
    + '#readyDiets .rd-send{flex:none;font-size:13px;padding:8px 14px}'
    + '#readyDiets .rd-open{flex:none;font-size:13px;padding:8px 14px}';
  document.head.appendChild(css);

  window.cshReadyDiets = { paint: paint, plans: plans, mapPlan: mapPlan, openInDesigner: openInDesigner };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  /* المحرر بيتبني بعد كده في بعض الأحيان، فبنحاول تاني كام مرة */
  var tries = 0;
  var t = setInterval(function () { if ($('readyDiets') || tries++ > 20) { clearInterval(t); return } mount() }, 500);
})();
