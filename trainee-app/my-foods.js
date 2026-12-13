/* ضيف أكلك + تصنيف التكلفة (للميزانية الاقتصادية)
   - أي صنف تضيفه بيتحفظ على الجهاز، وبيتضاف لمكتبة الأكل (FOODS) تحت تصنيف «أصنافي».
   - فبيظهر في: البحث عن أكلة، «اختار أكلك»، واقتراحات «كمّل يومك».
   - window.CSH_TIER(food) بترجّع 1 رخيص / 2 متوسط / 3 غالي. */
(function () {
  'use strict';
  var KEY = 'csh_myfoods_v1', CAT = 'أصنافي', BASE_ID = 9001;

  function load() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function save(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 150))); return true; }
    catch (e) { return false; }
  }

  var CHEAP = /فول|عدس|لوبيا|حمص|بيض|أرز|ارز|مكرونة|مكرونه|عيش بلدي|بطاطس|بطاطا|شوفان|طعمية|طعميه|فلافل|كشري|ترمس|فاصوليا|بسلة|بسله|زبادي|لبن|قريش|موز|كبدة|كبده|دقيق|نشا|سردين/;
  var PRICEY = /سلمون|ستيك|لحم|كباب|كفتة|كفته|جمبري|كابوريا|استاكوزا|فيليه|سمك|لوز|كاجو|فستق|بندق|عين جمل|مكسرات|بروتين بار|واي|whey|زبدة فول|ديك رومي|بسطرمة|مكملات|جبنة رومي|جبنة شيدر|موتزاريلا|أفوكادو|افوكادو|توت|زيت زيتون/;

  window.CSH_TIER = function (f) {
    if (!f) return 2;
    if (f.eco === true) return 1;
    var n = String(f.name || '');
    if (f.cat === 'مكملات' || PRICEY.test(n)) return 3;
    if (f.cat === 'خضار' || CHEAP.test(n)) return 1;
    return 2;
  };

  function inject() {
    if (typeof FOODS === 'undefined') return false;
    if (typeof FOOD_CATS !== 'undefined' && FOOD_CATS.indexOf(CAT) < 0) FOOD_CATS.push(CAT);
    var mine = load();
    mine.forEach(function (m) {
      if (FOODS.some(function (f) { return f.id === m.id; })) return;
      FOODS.push({ id: m.id, cat: CAT, name: m.name, unit: 'جرام', kcal: m.kcal, p: m.p, c: m.c, f: m.f,
        eco: !!m.eco, mine: true, note: 'صنف أضفته بنفسك؛ القيم لكل ١٠٠ جم.' });
    });
    window.CSH_MYFOOD_IDS = mine.map(function (m) { return m.id; });
    return true;
  }
  inject();

  var num = function (v) {
    var x = parseFloat(String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٫،,]/g, '.'));
    return isFinite(x) && x >= 0 ? x : NaN;
  };

  function css() {
    if (document.getElementById('myFoodsCss')) return;
    var st = document.createElement('style'); st.id = 'myFoodsCss';
    st.textContent =
      '#myFoodsOv{position:fixed;inset:0;z-index:100000;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);direction:rtl}' +
      '#myFoodsOv.open{display:flex}' +
      '#myFoodsOv .mf{width:min(100%,560px);max-height:90vh;overflow:auto;box-sizing:border-box;background:var(--panel,#fff8ed);color:var(--txt,#3b2108);border:1px solid var(--gold,#e2b04e);border-radius:18px 18px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px);font-family:Cairo,system-ui,sans-serif}' +
      '#myFoodsOv h3{margin:0 0 4px;font-size:17px;color:var(--gold2,#8a4a12)}' +
      '#myFoodsOv .sub{margin:0 0 12px;font-size:12.5px;color:var(--mut,#7a5a3a);line-height:1.6}' +
      '#myFoodsOv label{display:block;font-size:12.5px;margin:10px 0 4px;color:var(--mut,#7a5a3a)}' +
      '#myFoodsOv input[type=text]{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:1px solid var(--line,#d4b48a);background:var(--panel2,#efd8b8);color:var(--txt,#3b2108);font:600 15px Cairo,system-ui,sans-serif}' +
      '#myFoodsOv .g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}' +
      '#myFoodsOv .g4 label{margin:10px 0 4px;font-size:11.5px;text-align:center}' +
      '#myFoodsOv .g4 input{text-align:center;padding:10px 4px}' +
      '#myFoodsOv .eco{display:flex;align-items:center;gap:8px;margin:14px 0 4px;font-size:13.5px;color:var(--txt,#3b2108)}' +
      '#myFoodsOv .eco input{width:18px;height:18px}' +
      '#myFoodsOv .err{min-height:18px;margin-top:8px;font-size:12.5px;color:var(--bad,#b5382b)}' +
      '#myFoodsOv .row{display:flex;gap:8px;margin-top:10px}' +
      '#myFoodsOv .row button{flex:1;padding:12px;border-radius:12px;border:1px solid var(--gold,#e2b04e);font:800 15px Cairo,system-ui,sans-serif;cursor:pointer}' +
      '#myFoodsOv .ok{background:var(--gold,#e2b04e);color:#17130c}' +
      '#myFoodsOv .no{background:transparent;color:var(--txt,#3b2108)}' +
      '.mf-add{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;margin:8px 0;padding:10px 12px;border-radius:12px;border:1px dashed var(--gold,#e2b04e);background:transparent;color:var(--gold2,#8a4a12);font:800 14px Cairo,system-ui,sans-serif;cursor:pointer}';
    document.head.appendChild(st);
  }

  function ov() {
    var o = document.getElementById('myFoodsOv'); if (o) return o;
    css();
    o = document.createElement('div'); o.id = 'myFoodsOv';
    o.innerHTML =
      '<div class="mf" role="dialog" aria-modal="true" aria-labelledby="mfT">' +
      '<h3 id="mfT">ضيف أكلك</h3>' +
      '<p class="sub">اكتب القيم من ملصق المنتج (لكل ١٠٠ جم). الصنف هيظهر في البحث وفي «اختار أكلك» وفي اقتراحات «كمّل يومك».</p>' +
      '<label for="mfN">اسم الصنف (مثال: زبادي يوناني دومتي)</label><input id="mfN" type="text" maxlength="60" autocomplete="off">' +
      '<div class="g4">' +
      '<div><label for="mfK">سعرات</label><input id="mfK" type="text" inputmode="decimal" autocomplete="off"></div>' +
      '<div><label for="mfP">بروتين</label><input id="mfP" type="text" inputmode="decimal" autocomplete="off"></div>' +
      '<div><label for="mfC">كارب</label><input id="mfC" type="text" inputmode="decimal" autocomplete="off"></div>' +
      '<div><label for="mfF">دهون</label><input id="mfF" type="text" inputmode="decimal" autocomplete="off"></div></div>' +
      '<label class="eco"><input id="mfE" type="checkbox"> صنف اقتصادي (يظهر في اقتراحات الميزانية)</label>' +
      '<div class="err" id="mfErr" role="alert"></div>' +
      '<div class="row"><button type="button" class="no" id="mfX">إلغاء</button><button type="button" class="ok" id="mfS">حفظ الصنف</button></div></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    o.querySelector('#mfX').onclick = close;
    o.querySelector('#mfS').onclick = submit;
    return o;
  }
  function $(id) { return document.getElementById(id); }
  function close() { var o = $('myFoodsOv'); if (o) o.classList.remove('open'); }
  function open() {
    var o = ov(); ['mfN', 'mfK', 'mfP', 'mfC', 'mfF'].forEach(function (i) { $(i).value = ''; });
    $('mfE').checked = false; $('mfErr').textContent = ''; o.classList.add('open');
    setTimeout(function () { try { $('mfN').focus(); } catch (e) {} }, 60);
  }

  function refresh() {
    ['pkQ', 'xfQ'].forEach(function (id) {
      var el = $(id); if (el) try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    });
    try { window.dispatchEvent(new CustomEvent('csh-myfoods-changed')); } catch (e) {}
  }

  function submit() {
    var name = $('mfN').value.replace(/\s+/g, ' ').trim(),
      k = num($('mfK').value), p = num($('mfP').value), c = num($('mfC').value), f = num($('mfF').value),
      err = $('mfErr');
    if (name.length < 2) { err.textContent = 'اكتب اسم الصنف.'; return; }
    if (isNaN(k) || k > 900) { err.textContent = 'السعرات لازم تكون رقم من 0 لـ 900 لكل ١٠٠ جم.'; return; }
    if (isNaN(p)) p = 0; if (isNaN(c)) c = 0; if (isNaN(f)) f = 0;
    if (p > 100 || c > 100 || f > 100 || p + c + f > 105) { err.textContent = 'القيم غريبة: مجموع البروتين والكارب والدهون لكل ١٠٠ جم مينفعش يعدّي ١٠٠.'; return; }
    if (typeof FOODS !== 'undefined' && FOODS.some(function (x) { return x.name === name && !x.mine; })) {
      err.textContent = 'الصنف ده موجود في المكتبة بنفس الاسم. غيّر الاسم لو ده منتج مختلف (الماركة مثلًا).'; return;
    }
    var a = load(), ex = a.filter(function (m) { return m.name === name; })[0];
    var id = ex ? ex.id : BASE_ID + a.reduce(function (mx, m) { return Math.max(mx, m.id - BASE_ID + 1); }, 0);
    var rec = { id: id, name: name, kcal: k, p: p, c: c, f: f, eco: $('mfE').checked };
    a = a.filter(function (m) { return m.id !== id; }); a.push(rec);
    if (!save(a)) { err.textContent = 'تعذر الحفظ على الجهاز (المساحة ممتلئة؟).'; return; }
    var cur = typeof FOODS !== 'undefined' ? FOODS.filter(function (x) { return x.id === id; })[0] : null;
    if (cur) { cur.kcal = k; cur.p = p; cur.c = c; cur.f = f; cur.eco = rec.eco; }
    else inject();
    window.CSH_MYFOOD_IDS = a.map(function (m) { return m.id; });
    close(); refresh();
    try { if (typeof toast === 'function') toast('اتضاف «' + name + '» ✓'); } catch (e) {}
  }

  /* زر «ضيف أكلك» جوه شاشة «اختار أكلك» وشاشة إضافة أكلة */
  function mount() {
    var pk = $('pkList');
    if (pk && !document.getElementById('mfAddPk')) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'mfAddPk'; b.className = 'mf-add';
      b.textContent = '＋ ضيف أكلك (صنف مش في المكتبة)'; b.onclick = open;
      css(); pk.parentNode.insertBefore(b, pk);
    }
    var my = $('xfMy');
    if (my && !document.getElementById('mfAddX')) {
      var b2 = document.createElement('button'); b2.type = 'button'; b2.id = 'mfAddX'; b2.className = 'mf-add';
      b2.textContent = '＋ ضيف أكلك للمكتبة'; b2.onclick = open;
      css(); my.parentNode.insertBefore(b2, my);
    }
  }
  var pend = false;
  new MutationObserver(function () {
    if (pend) return; pend = true;
    requestAnimationFrame(function () { pend = false; mount(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.CSH_MYFOODS_OPEN = open;
})();
