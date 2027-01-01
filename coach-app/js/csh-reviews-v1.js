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
      + '#page-reviews .rv-empty{padding:18px 14px;border:1px dashed var(--line);border-radius:16px;color:var(--muted);font:600 13.5px/1.8 Cairo,sans-serif;text-align:center}'
      + '#page-reviews .rv-photos{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin:10px 0 0}'
      + '#page-reviews .rv-ph{position:relative;width:74px;height:74px;flex:none}'
      + '#page-reviews .rv-ph img{width:100%;height:100%;object-fit:cover;border-radius:12px;border:1px solid var(--line);display:block;background:var(--panel2);cursor:zoom-in}'
      + '#page-reviews .rv-ph .rv-del{position:absolute;top:-6px;inset-inline-start:-6px;width:24px;height:24px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:#a33;font:700 12px/1 Cairo,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}'
      + '#page-reviews .rv-add{width:74px;height:74px;flex:none;border:1.5px dashed var(--gold);border-radius:12px;background:var(--panel2);color:var(--gold2);font:800 10.5px/1.35 Cairo,sans-serif;cursor:pointer;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}'
      + '#page-reviews .rv-add i{font-style:normal;font-size:17px;line-height:1}'
      + '#page-reviews .rv-phint{margin:7px 0 0;font:600 11.5px/1.7 Cairo,sans-serif;color:var(--muted)}'
      + '#page-reviews .rv-addrev{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin:0 0 12px;border:1.5px dashed var(--gold);border-radius:16px;background:var(--panel2);color:var(--gold2);font:800 14.5px/1 Cairo,sans-serif;cursor:pointer}'
      + '.rvf-ov{position:fixed;inset:0;z-index:9997;background:#3b21084d;display:flex;align-items:flex-end;justify-content:center;padding:10px;overflow:auto}'
      + '.rvf-sheet{width:100%;max-width:520px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);border:1px solid var(--line,#d4b48a);border-radius:20px;padding:14px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 18px 44px #3b210833}'
      + '.rvf-hd{display:flex;align-items:center;gap:10px}'
      + '.rvf-hd h3{margin:0;font:800 17px/1.4 Cairo,sans-serif;flex:1}'
      + '.rvf-x{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:var(--panel2);color:var(--muted);font:700 16px/1 Cairo,sans-serif;cursor:pointer}'
      + '.rvf-photos{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}'
      + '.rvf-ph{position:relative;width:80px;height:80px}'
      + '.rvf-ph img{width:100%;height:100%;object-fit:cover;border-radius:12px;border:1px solid var(--line);display:block;background:var(--panel2)}'
      + '.rvf-ph button{position:absolute;top:-6px;inset-inline-start:-6px;width:24px;height:24px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:#a33;font:700 12px/1 Cairo,sans-serif;cursor:pointer;padding:0}'
      + '.rvf-addph{width:100%;min-height:46px;margin:10px 0 0;border:1.5px dashed var(--line);border-radius:14px;background:var(--panel2);color:var(--gold2);font:800 13px/1 Cairo,sans-serif;cursor:pointer}'
      + '.rvf-sheet .fld{margin:10px 0 0}'
      + '.rvf-sheet label.lb{display:block;font:800 12px/1.6 Cairo,sans-serif;color:var(--muted);margin:0 0 4px}'
      + '.rvf-sheet input[type=text],.rvf-sheet textarea{width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--panel2);color:var(--txt);border-radius:12px;padding:10px 12px;font:600 14px/1.6 Cairo,sans-serif}'
      + '.rvf-sheet textarea{min-height:60px;resize:vertical}'
      + '.rvf-stars{display:flex;gap:6px}'
      + '.rvf-stars button{flex:1;min-height:44px;border:1px solid var(--line);background:var(--panel2);color:#c2a678;border-radius:12px;font-size:22px;line-height:1;cursor:pointer}'
      + '.rvf-stars button.on{background:#ffa5522e;border-color:var(--gold);color:var(--gold2)}'
      + '.rvf-chk{display:flex;align-items:center;gap:8px;margin:11px 0 0;font:700 13px/1.5 Cairo,sans-serif;color:var(--txt)}'
      + '.rvf-chk input{width:20px;height:20px;accent-color:var(--gold)}'
      + '.rvf-hint{margin:9px 0 0;font:600 11.5px/1.7 Cairo,sans-serif;color:var(--muted)}'
      + '.rvf-save{width:100%;min-height:50px;margin-top:12px;border:0;border-radius:14px;background:linear-gradient(180deg,#ffb968,#ff963d);color:#2b1c07;font:800 16px/1 Cairo,sans-serif;cursor:pointer}'
      + '@media(min-width:761px){.rvf-ov{align-items:center}}';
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

  /* ===== الكابتن يضيف تقييم بنفسه =====
     من غير ما المتدرب يبعت حاجة: صورة (اختياري) + اسم أو «متدرب» + نجوم وجملة اختياريين.
     الصورة بتتصغّر وبيتحط عليها شعار الكابتن لوحدها، والنشر بموافقة الكابتن زي أي تقييم. */
  var addPhotos = [], addStars = 0, addBusy = false;

  function paintAddStars() {
    var box = $('rvfStars');
    if (!box) return;
    [].forEach.call(box.querySelectorAll('button'), function (b, i) {
      b.classList.toggle('on', i < addStars);
      b.setAttribute('aria-pressed', i < addStars ? 'true' : 'false');
    });
  }
  function paintAddPhotos() {
    var box = $('rvfPhotos');
    if (!box) return;
    box.innerHTML = addPhotos.map(function (src, i) {
      return '<div class="rvf-ph"><img src="' + src + '" alt=""><button type="button" data-i="' + i + '" aria-label="شيل الصورة">✕</button></div>';
    }).join('');
    [].forEach.call(box.querySelectorAll('button[data-i]'), function (b) {
      b.onclick = function () { addPhotos.splice(Number(b.getAttribute('data-i')), 1); paintAddPhotos() };
    });
  }
  function pickAddPhotos() {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.style.display = 'none';
    inp.onchange = async function () {
      var files = [].slice.call(inp.files || []);
      try { inp.remove() } catch (e) {}
      if (!files.length) return;
      toast('بنجهز الصور…');
      var total = addPhotos.reduce(function (a, x) { return a + x.length }, 0);
      for (var i = 0; i < files.length && addPhotos.length < 4; i++) {
        if (!/^image\//.test(files[i].type || '')) continue;
        try {
          var raw = await readFile(files[i]);
          var out = window.cshMarkPhoto ? await window.cshMarkPhoto(raw) : raw;
          if (total + out.length > PHOTO_BUDGET) { toast('مساحة التقييم مليت'); break }
          total += out.length; addPhotos.push(out);
        } catch (e) {}
      }
      paintAddPhotos();
    };
    document.body.appendChild(inp);
    inp.click();
  }

  function openAdd() {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    addPhotos = []; addStars = 0;
    var old = $('cshRevAdd'); if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'cshRevAdd'; ov.className = 'rvf-ov';
    ov.innerHTML = '<div class="rvf-sheet" role="dialog" aria-modal="true" aria-labelledby="rvfT">'
      + '<div class="rvf-hd"><h3 id="rvfT">تقييم جديد</h3><button type="button" class="rvf-x" id="rvfX" aria-label="إغلاق">✕</button></div>'
      + '<div class="rvf-photos" id="rvfPhotos"></div>'
      + '<button type="button" class="rvf-addph" id="rvfAddPh">📷 أضف صورة (اختياري)</button>'
      + '<div class="fld"><label class="lb" for="rvfName">اسم المتدرب</label><input type="text" id="rvfName" maxlength="40" placeholder="اختياري — لو سيبتها فاضية يظهر «متدرب»"></div>'
      + '<div class="fld"><label class="lb">النجوم (اختياري)</label><div class="rvf-stars" id="rvfStars">'
      + [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" data-s="' + i + '">★</button>' }).join('')
      + '</div></div>'
      + '<div class="fld"><label class="lb" for="rvfText">جملة قصيرة (اختياري)</label><textarea id="rvfText" maxlength="200" placeholder="مثال: التزمت 3 شهور والفرق واضح"></textarea></div>'
      + '<label class="rvf-chk"><input type="checkbox" id="rvfAnon"> إخفاء الاسم على صفحة العرض</label>'
      + '<p class="rvf-hint">الصورة بتتصغّر وبيتحط عليها شعارك لوحدها. مش بتتنشر غير لما تدوس «انشر».</p>'
      + '<button type="button" class="rvf-save" id="rvfSave">حفظ</button>'
      + '</div>';
    document.body.appendChild(ov);
    $('rvfX').onclick = function () { ov.remove() };
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove() });
    $('rvfAddPh').onclick = pickAddPhotos;
    [].forEach.call($('rvfStars').querySelectorAll('button'), function (b) {
      b.onclick = function () {
        var v = Number(b.getAttribute('data-s'));
        addStars = (addStars === v) ? 0 : v;
        paintAddStars();
      };
    });
    $('rvfSave').onclick = function () { saveAdd(this) };
    paintAddStars(); paintAddPhotos();
  }

  async function saveAdd(btn) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    if (addBusy) return;
    addBusy = true;
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = 'بنحفظ…';
    var now = Date.now();
    var payload = {
      name: String(($('rvfName') || {}).value || '').trim().slice(0, 40),
      stars: Number(addStars) || 0,
      text: String(($('rvfText') || {}).value || '').trim().slice(0, 200),
      anon: !!($('rvfAnon') && $('rvfAnon').checked),
      photos: addPhotos.slice(),
      published: false, publishedAt: null,
      byCoach: true, createdAt: now, updatedAt: now
    };
    try {
      await S.api.addDoc(S.api.collection(S.db, 'reviews'), payload);
      var f = $('cshRevAdd'); if (f) f.remove();
      toast('اتحفظ — مستني موافقتك تنشره');
    } catch (e) {
      btn.disabled = false; btn.textContent = old;
      toast('مش عارف أحفظ دلوقتي — جرّب تاني');
    }
    addBusy = false;
  }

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
        + (Number(r.stars) > 0 ? '<div class="rv-stars">' + stars(Number(r.stars)) + '</div>' : '')
        + (r.text ? '<p class="rv-text">' + E(r.text) + '</p>' : '')
        + photosBlock(r)
        + '<p class="rv-show">على صفحة العرض هيظهر باسم: <b>' + (anon ? 'متدرب' : E(firstWord(r.name))) + '</b>'
        + (r.published ? '' : ' — لسه مش منشور') + '</p>'
        + '<div class="rv-acts">'
        + (r.published
          ? '<button class="btn" type="button" data-rv="off" data-id="' + E(id) + '">شيل من الصفحة</button>'
          : '<button class="btn primary" type="button" data-rv="on" data-id="' + E(id) + '">انشر على صفحة العرض</button>')
        + '<button class="btn anon' + (anon ? ' on' : '') + '" type="button" data-rv="anon" data-id="' + E(id) + '" aria-pressed="' + (anon ? 'true' : 'false') + '">'
        + (anon ? 'إظهار الاسم' : 'إخفاء الاسم') + '</button>'
        + '<button class="btn" type="button" data-rv="reopen" data-id="' + E(id) + '">افتح له تقييم تاني</button>'
        + '</div></article>';
    }).join('');
    [].forEach.call(box.querySelectorAll('[data-rvzoom]'), function (im) {
      im.onclick = function () { zoomPhoto(im.getAttribute('data-rvzoom')) };
    });
    [].forEach.call(box.querySelectorAll('[data-rv]'), function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-rv'), id = b.getAttribute('data-id');
        if (act === 'anon') setAnon(id, b);
        else if (act === 'add') pickPhotos(id);
        else if (act === 'delp') dropPhoto(id, Number(b.getAttribute('data-i')));
        else if (act === 'reopen') reopen(id, b);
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
      try { var rw = null; for (var i2 = 0; i2 < rows.length; i2++) { if (String(rows[i2].id) === id) { rw = rows[i2]; break } } if (rw) { rw.published = on; publishIds(rows); rw.published = !on } } catch (e) {}
      toast(on ? 'اتنشر على صفحة العرض ✓' : 'اتشال من صفحة العرض');
    } catch (e) {
      btn.disabled = false; btn.textContent = old;
      toast('مش عارف أنفّذها دلوقتي — جرّب تاني');
    }
    delete busy[id];
  }

  /* إخفاء/إظهار اسم المتدرب: بيتحفظ على التقييم نفسه (anon)،
     وصفحة العرض بتقراه وبتكتب «متدرب» بدل الاسم. بيشتغل قبل النشر وبعده. */
  /* فتح تقييم تاني للمتدرب من غير ما يستنى ميعاد الحد */
  async function reopen(id, btn) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    if (busy['re:' + id]) return;
    busy['re:' + id] = 1;
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = 'بنفتح…';
    try {
      await S.api.updateDoc(S.api.doc(S.db, 'reviews', id), { reopenAt: Date.now() });
      toast('اتفتح — المتدرب يقدر يقيّم تاني من تطبيقه');
    } catch (e) {
      toast('مش عارف أفتحه دلوقتي — جرّب تاني');
    }
    btn.disabled = false; btn.textContent = old;
    delete busy['re:' + id];
  }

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

  /* ===== صور التقييم =====
     الكابتن بيضيف صور (سكرين شوت من واتس مثلًا). كل صورة بتتصغّر وبتتاخد عليها
     شارة اللوجو لوحدها قبل الحفظ، فبتظهر على صفحة العرض وهي متعلمة. */
  var MAX_PHOTOS = 6, PHOTO_BUDGET = 760000;

  function photosOf(r) {
    return (Array.isArray(r.photos) ? r.photos : []).filter(function (x) { return typeof x === 'string' && x.length > 40 });
  }

  function photosBlock(r) {
    var ph = photosOf(r), id = String(r.id);
    if (!ph.length) {
      return '<div class="rv-photos"><button class="rv-add" type="button" data-rv="add" data-id="' + E(id) + '"><i>📷</i><span>أضف صورة</span></button></div>'
        + '<p class="rv-phint">سكرين شوت من واتس أو غيره. الصورة بتاخد شعار الكابتن لوحدها قبل ما تتنشر.</p>';
    }
    var html = '<div class="rv-photos">';
    ph.forEach(function (src, i) {
      html += '<div class="rv-ph"><img src="' + E(src) + '" alt="صورة مع التقييم" data-rvzoom="' + E(src) + '">'
        + '<button class="rv-del" type="button" data-rv="delp" data-id="' + E(id) + '" data-i="' + i + '" aria-label="شيل الصورة">✕</button></div>';
    });
    if (ph.length < MAX_PHOTOS) {
      html += '<button class="rv-add" type="button" data-rv="add" data-id="' + E(id) + '"><i>＋</i><span>صورة</span></button>';
    }
    html += '</div>';
    return html;
  }

  function pickPhotos(id) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.style.display = 'none';
    inp.onchange = function () { addPhotos(id, [].slice.call(inp.files || [])); try { inp.remove() } catch (e) {} };
    document.body.appendChild(inp);
    inp.click();
  }

  function readFile(f) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(r.result) };
      r.onerror = no;
      r.readAsDataURL(f);
    });
  }

  async function addPhotos(id, files) {
    var row = null;
    for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === String(id)) { row = rows[i]; break } }
    if (!row || !files.length) return;
    var have = photosOf(row).slice(0, MAX_PHOTOS);
    var room = MAX_PHOTOS - have.length;
    if (room <= 0) { toast('الحد ' + MAX_PHOTOS + ' صور للتقييم الواحد'); return }
    files = files.slice(0, room);
    toast('بنجهز الصور…');
    var total = have.reduce(function (a, p) { return a + p.length }, 0);
    var keep = [];
    for (var j = 0; j < files.length; j++) {
      if (!/^image\//.test(files[j].type || '')) continue;
      try {
        var raw = await readFile(files[j]);
        var out = window.cshMarkPhoto ? await window.cshMarkPhoto(raw) : raw;
        if (total + out.length > PHOTO_BUDGET) { toast('مساحة التقييم مليت — شيل صورة وجرّب'); break }
        total += out.length; keep.push(out);
      } catch (e) {}
    }
    if (!keep.length) { toast('مقدرتش أقرا الصورة — جرّب تانية'); return }
    await savePhotos(id, have.concat(keep));
  }

  async function dropPhoto(id, idx) {
    var row = null;
    for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === String(id)) { row = rows[i]; break } }
    if (!row) return;
    var ph = photosOf(row).slice();
    if (!(idx >= 0 && idx < ph.length)) return;
    ph.splice(idx, 1);
    await savePhotos(id, ph);
  }

  async function savePhotos(id, arr) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    var row = null;
    for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === String(id)) { row = rows[i]; break } }
    if (!row) return;
    var before = Array.isArray(row.photos) ? row.photos.slice() : [];
    row.photos = arr; paint();
    try {
      await S.api.updateDoc(S.api.doc(S.db, 'reviews', id), { photos: arr, photosAt: Date.now() });
      toast(arr.length ? 'الصور اتحفظت ✓' : 'الصورة اتشالت');
    } catch (e) {
      row.photos = before; paint();
      toast('مش عارف أحفظ الصور دلوقتي — جرّب تاني');
    }
  }

  function zoomPhoto(src) {
    var old = $('cshRevZoom'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'cshRevZoom';
    d.style.cssText = 'position:fixed;inset:0;z-index:9998;background:#000000e0;display:flex;align-items:center;justify-content:center;padding:14px';
    d.innerHTML = '<img src="' + E(src) + '" alt="" style="max-width:100%;max-height:88vh;border-radius:12px">';
    d.onclick = function () { d.remove() };
    document.body.appendChild(d);
  }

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
      + '<div class="rv-sum" id="cshRevSum"></div>'
      + '<button type="button" class="rv-addrev" id="cshRevAddBtn">＋ أضف تقييم بنفسك</button>'
      + '<div class="rv-list" id="cshRevList"></div>';
    main.appendChild(sec);
    if ($('cshRevAddBtn')) $('cshRevAddBtn').onclick = openAdd;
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

  window.CSH_REVIEWS_COACH = { render: render, toggle: toggle, addPhotos: addPhotos, photosOf: photosOf };
})();
