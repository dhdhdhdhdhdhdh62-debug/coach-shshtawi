/* ===== تقييمات المتدربين (تطبيق الكابتن) =====
   قسم مستقل: بيقرأ مجموعة reviews من Firestore، وبيدي الكابتن زرارين لكل تقييم:
   «انشر على صفحة العرض» و«شيل من الصفحة». النشر بموافقته، مش أوتوماتيك.
   الملف مش بيلمس أي حاجة موجودة: بيضيف قسم + زرار في القائمة بس. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id) };
  var E = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var AR = function (n) { return Number(n || 0).toLocaleString('ar-EG-u-nu-latn') };
  var rows = [], ready = false, sub = null, tries = 0, busy = {};

  function css() {
    if ($('cshRevCoachCss')) return;
    var s = document.createElement('style');
    s.id = 'cshRevCoachCss';
    s.textContent =
      '#page-reviews .rv-sum{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}'
      + '#page-reviews .rv-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);font:700 12.5px/1 Cairo,sans-serif;color:var(--txt)}'
      + '#page-reviews .rv-pill b{font-size:14px}'
      + '#page-reviews .rv-list{display:grid;gap:10px}'
      + '#page-reviews .rv-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:13px 14px}'
      + '#page-reviews .rv-card.new{border-color:var(--gold)}'
      + '#page-reviews .rv-top{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap}'
      + '#page-reviews .rv-name{font:800 15px/1.4 Cairo,sans-serif;color:var(--txt)}'
      + '#page-reviews .rv-meta{font:600 12px/1.5 Cairo,sans-serif;color:var(--muted)}'
      + '#page-reviews .rv-tag{margin-inline-start:auto;font:800 11.5px/1 Cairo,sans-serif;padding:5px 9px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}'
      + '#page-reviews .rv-tag.on{background:#2f7a481f;border-color:#2f7a48;color:#2f7a48}'
      + '#page-reviews .rv-stars{color:var(--gold);font-size:17px;letter-spacing:2px;margin:6px 0 2px}'
      + '#page-reviews .rv-stars i{font-style:normal;opacity:.28}'
      + '#page-reviews .rv-text{margin:6px 0 0;font:500 14px/1.75 Cairo,sans-serif;color:var(--txt)}'
      + '#page-reviews .rv-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:11px}'
      + '#page-reviews .rv-acts .btn{min-height:40px;font-size:13px}'
      + '#page-reviews .rv-chip{display:inline-block;margin-inline-start:7px;padding:3px 8px;border-radius:999px;background:#b8651a1f;border:1px solid var(--gold);color:var(--gold2);font:800 10.5px/1.6 Cairo,sans-serif;vertical-align:middle}'
      + '#page-reviews .rv-show{margin:9px 0 0;font:700 12px/1.7 Cairo,sans-serif;color:var(--muted)}'
      + '#page-reviews .rv-show b{color:var(--txt)}'
      + '#page-reviews .rv-acts .btn.anon.on{background:#b8651a1f;border-color:var(--gold);color:var(--gold2)}'
      + '#page-reviews .rv-empty{padding:18px 14px;border:1px dashed var(--line);border-radius:16px;color:var(--muted);font:600 13.5px/1.8 Cairo,sans-serif;text-align:center}';
    document.head.appendChild(s);
  }

  function stars(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i style="' + (i <= n ? 'opacity:1' : '') + '">★</i>';
    return out;
  }
  function dateTxt(ms) {
    if (!ms) return '';
    try { return new Date(Number(ms)).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }) } catch (e) { return '' }
  }
  /* الاسم اللي صفحة العرض بتعرضه = أول كلمة بس، فالبروفة هنا بنفس الشكل */
  function firstWord(n) { var a = String(n || '').trim().split(/\s+/); return a[0] || 'متدرب' }

  function paint() {
    var box = $('cshRevList');
    if (!box) return;
    var published = rows.filter(function (r) { return r.published });
    var pending = rows.filter(function (r) { return !r.published });
    var sum = $('cshRevSum');
    if (sum) {
      var avg = published.length ? (published.reduce(function (a, r) { return a + (Number(r.stars) || 0) }, 0) / published.length) : 0;
      sum.innerHTML = '<span class="rv-pill">⭐ منشور على الصفحة <b>' + AR(published.length) + '</b></span>'
        + '<span class="rv-pill">🕒 مستني موافقتك <b>' + AR(pending.length) + '</b></span>'
        + (published.length ? '<span class="rv-pill">متوسط المنشور <b dir="ltr">' + (Math.round(avg * 10) / 10).toFixed(1) + '</b> من 5</span>' : '');
    }
    if (!rows.length) {
      box.innerHTML = '<div class="rv-empty">لسه مفيش تقييمات.<br>الكارت بيظهر للمتدرب أول ما يخلّص تمرين، وأول ما يقيّم هتلاقيه هنا.</div>';
      return;
    }
    box.innerHTML = rows.map(function (r) {
      var id = String(r.id);
      var anon = r.anon === true;
      return '<article class="rv-card' + (r.published ? '' : ' new') + '">'
        + '<div class="rv-top"><div><div class="rv-name">' + E(r.name || 'متدرب')
        + (anon ? '<span class="rv-chip">الاسم مخفي</span>' : '') + '</div>'
        + '<div class="rv-meta">' + E(dateTxt(r.updatedAt || r.createdAt)) + '</div></div>'
        + '<span class="rv-tag' + (r.published ? ' on' : '') + '">' + (r.published ? '✓ منشور' : 'مش منشور') + '</span></div>'
        + '<div class="rv-stars">' + stars(Number(r.stars) || 0) + '</div>'
        + (r.text ? '<p class="rv-text">' + E(r.text) + '</p>' : '')
        + '<p class="rv-show">على صفحة العرض هيظهر باسم: <b>' + (anon ? 'متدرب' : E(firstWord(r.name))) + '</b>'
        + (r.published ? '' : ' — لسه مش منشور') + '</p>'
        + '<div class="rv-acts">'
        + (r.published
          ? '<button class="btn" type="button" data-rv="off" data-id="' + E(id) + '">شيل من الصفحة</button>'
          : '<button class="btn primary" type="button" data-rv="on" data-id="' + E(id) + '">انشر على صفحة العرض</button>')
        + '<button class="btn anon' + (anon ? ' on' : '') + '" type="button" data-rv="anon" data-id="' + E(id) + '" aria-pressed="' + (anon ? 'true' : 'false') + '">'
        + (anon ? 'إظهار الاسم' : 'إخفاء الاسم') + '</button>'
        + '</div></article>';
    }).join('');
    [].forEach.call(box.querySelectorAll('[data-rv]'), function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-rv'), id = b.getAttribute('data-id');
        if (act === 'anon') setAnon(id, b);
        else toggle(id, act === 'on', b);
      };
    });
  }

  async function toggle(id, on, btn) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api) { toast('سجّل دخول الكابتن الأول'); return }
    if (busy[id]) return;
    busy[id] = 1;
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = on ? 'بننشر…' : 'بنشيل…';
    try {
      await S.api.updateDoc(S.api.doc(S.db, 'reviews', id), on
        ? { published: true, publishedAt: Date.now() }
        : { published: false, publishedAt: null });
      try { var row = null; for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === id) { row = rows[i]; break } } if (row) { row.published = on; publishIds(rows); row.published = !on } } catch (e) {}
      toast(on ? 'اتنشر على صفحة العرض ✓' : 'اتشال من صفحة العرض');
    } catch (e) {
      btn.disabled = false; btn.textContent = old;
      toast('مش عارف أنفّذها دلوقتي — جرّب تاني');
    }
    delete busy[id];
  }

  /* إخفاء/إظهار اسم المتدرب: بيتحفظ على التقييم نفسه (anon)،
     وصفحة العرض بتقراه وبتكتب «متدرب» بدل الاسم. بيشتغل قبل النشر وبعده. */
  async function setAnon(id, btn) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api) { toast('سجّل دخول الكابتن الأول'); return }
    var key = 'anon:' + id;
    if (busy[key]) return;
    var row = null;
    for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === id) { row = rows[i]; break } }
    if (!row) return;
    var next = row.anon !== true;
    busy[key] = 1;
    row.anon = next; paint();
    try {
      await S.api.updateDoc(S.api.doc(S.db, 'reviews', id), { anon: next, anonAt: next ? Date.now() : null });
      toast(next ? 'الاسم اتخفي — هيظهر «متدرب» على صفحة العرض' : 'الاسم هيظهر على صفحة العرض');
    } catch (e) {
      row.anon = !next; paint();
      toast('مش عارف أنفّذها دلوقتي — جرّب تاني');
    }
    delete busy[key];
  }

  /* ===== قائمة المنشور للزوار =====
     القواعد بتمنع الزائر يعدّد التقييمات، فبنكتب أرقام المنشور بس في المستند
     العام showcase/main (اللي الزائر بيقراه)، وصفحة العرض بتجيب كل واحد برقمه. */
  function publishIds(list) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) return;
    var ids = (list || []).filter(function (r) { return r && r.published }).map(function (r) { return String(r.id) }).sort();
    var key = ids.join(',');
    if (window.__cshRevPub === key) return;
    try {
      S.api.setDoc(S.api.doc(S.db, 'showcase', 'main'), { rev: JSON.stringify(ids), revAt: Date.now() }, { merge: true })
        .then(function () { window.__cshRevPub = key })
        .catch(function () {});
    } catch (e) {}
  }

  function render(list) {
    if (list) rows = list;
    rows = rows.slice().sort(function (a, b) {
      if (!!a.published !== !!b.published) return a.published ? 1 : -1;
      return (Number(b.publishedAt || b.updatedAt || b.createdAt) || 0) - (Number(a.publishedAt || a.updatedAt || a.createdAt) || 0);
    });
    paint();
  }

  function section() {
    if ($('page-reviews')) return $('page-reviews');
    var main = document.querySelector('main');
    if (!main) return null;
    css();
    var sec = document.createElement('section');
    sec.id = 'page-reviews';
    sec.className = 'hidden';
    sec.innerHTML = '<div class="sectionhead"><div><div class="eyebrow">TRAINEE REVIEWS</div><h2>تقييمات المتدربين</h2>'
      + '<div class="muted">التقييم بيوصل هنا غير منشور. انت اللي تختار اللي يظهر على صفحة العرض، وتقدر تخفي اسم المتدرب قبل النشر.</div></div></div>'
      + '<div class="rv-sum" id="cshRevSum"></div><div class="rv-list" id="cshRevList"></div>';
    main.appendChild(sec);
    navEntry();
    render();
    return sec;
  }

  /* مدخل الصفحة في «المزيد» (والشريط الجانبي لو موجود) — نفس نمط «أدوات وتقارير»
     اللي التطبيق بيستخدمه، عشان يبان في القائمة ويشتغل بالضغط. */
  function navEntry() {
    var grids = [document.querySelector('#moreSheet .more-grid'), document.getElementById('cshSide')];
    grids.forEach(function (g) {
      if (!g || g.querySelector('[data-p="reviews"]')) return;
      var k = document.createElement('button');
      k.type = 'button';
      k.dataset.p = 'reviews';
      k.innerHTML = '<i>⭐</i><span>تقييمات المتدربين</span>';
      k.addEventListener('click', function () {
        try { var ms = document.getElementById('moreSheet'); if (ms) ms.classList.remove('open') } catch (e) {}
        try { window.go('reviews') } catch (e) { console.error('[csh]', e) }
      });
      g.insertBefore(k, g.firstChild);
    });
  }

  /* ربط صفحة التقييمات بدالة التنقل الحالية */
  function hookGo() {
    if (window.__cshRevGoHooked || typeof window.go !== 'function') return;
    window.__cshRevGoHooked = true;
    var orig = window.go;
    window.go = function (page) {
      var out = orig.apply(this, arguments);
      try { if (page === 'reviews') { section(); render(); load() } } catch (e) { console.error('[csh]', e) }
      return out;
    };
  }

  function load() {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) {
      var box = $('cshRevList');
      if (box && !rows.length) box.innerHTML = '<div class="rv-empty">سجّل دخول الكابتن عشان تظهر التقييمات.</div>';
      return;
    }
    if (sub) return;
    try {
      sub = S.api.onSnapshot(S.api.collection(S.db, 'reviews'), function (snap) {
        ready = true;
        var list = snap.docs.map(function (d) { var o = d.data() || {}; o.id = d.id; return o });
        render(list);
        publishIds(list);
      }, function (err) {
        var box = $('cshRevList');
        if (box && !rows.length) box.innerHTML = '<div class="rv-empty">مش عارف أقرأ التقييمات دلوقتي (' + E((err && err.code) || 'خطأ') + ').<br>لو ده أول تشغيل، محتاج قاعدة <b>reviews</b> تتنشر في Firestore.</div>';
      });
    } catch (e) { console.warn('[csh] reviews', e) }
  }

  function boot() {
    hookGo();
    section();
    navEntry();
    load();
    if (!ready && ++tries < 40) setTimeout(boot, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400) });
  else setTimeout(boot, 400);
  setInterval(function () { if (!ready) boot() }, 3000);

  window.CSH_REVIEWS_COACH = { render: render, toggle: toggle };
})();
