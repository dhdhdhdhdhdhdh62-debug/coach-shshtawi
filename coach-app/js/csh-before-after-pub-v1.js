/* ===== «قبل وبعد» (تطبيق الكابتن) =====
   قسم مستقل: الكابتن يضيف صورة قبل وصورة بعد، ومعاهم اسم المتدرب أو «متدرب»
   والمدة وجملة قصيرة. الصور بتتصغّر وبتتاخد عليها شارة اللوجو لوحدها، ومفيش حاجة
   بتظهر على صفحة العرض غير اللي الكابتن يوافق ينشرها.
   الملف مش بيلمس أي حاجة موجودة: بيضيف صفحة + مدخل في القائمة بس. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id) };
  var E = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var AR = function (n) { return Number(n || 0).toLocaleString('ar-EG-u-nu-latn') };
  var COL = 'beforeafter';
  var MAXLEN = 760000;      /* ميزانية نص الصورتين في المستند الواحد */
  var rows = [], sub = null, ready = false, busy = {}, tries = 0;

  function css() {
    if ($('cshBaCoachCss')) return;
    var s = document.createElement('style');
    s.id = 'cshBaCoachCss';
    s.textContent =
      '#page-beforeafter .ba-sum{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}'
      + '#page-beforeafter .ba-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);font:700 12.5px/1 Cairo,sans-serif;color:var(--txt)}'
      + '#page-beforeafter .ba-pill b{font-size:14px}'
      + '#page-beforeafter .ba-add{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin:0 0 12px;border:1.5px dashed var(--gold);border-radius:16px;background:var(--panel2);color:var(--gold2);font:800 14.5px/1 Cairo,sans-serif;cursor:pointer}'
      + '#page-beforeafter .ba-add:active{transform:scale(.99)}'
      + '#page-beforeafter .ba-list{display:grid;gap:12px}'
      + '#page-beforeafter .ba-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:11px}'
      + '#page-beforeafter .ba-card.new{border-color:var(--gold)}'
      + '#page-beforeafter .ba-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
      + '#page-beforeafter .ba-pair figure{margin:0;position:relative}'
      + '#page-beforeafter .ba-pair img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;display:block;background:var(--panel2);cursor:zoom-in}'
      + '#page-beforeafter .ba-pair figcaption{position:absolute;top:6px;inset-inline-start:6px;padding:4px 9px;border-radius:999px;background:#3b2108cc;color:#ffe9c7;font:800 11px/1.4 Cairo,sans-serif}'
      + '#page-beforeafter .ba-pair figure:last-child figcaption{background:var(--gold);color:#fff7ea}'
      + '#page-beforeafter .ba-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:9px}'
      + '#page-beforeafter .ba-name{font:800 14.5px/1.4 Cairo,sans-serif;color:var(--txt)}'
      + '#page-beforeafter .ba-dur{margin-inline-start:auto;padding:4px 9px;border-radius:999px;background:#b8651a1f;border:1px solid var(--gold);color:var(--gold2);font:800 11px/1.5 Cairo,sans-serif}'
      + '#page-beforeafter .ba-tag{font:800 11px/1 Cairo,sans-serif;padding:5px 9px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}'
      + '#page-beforeafter .ba-tag.on{background:#2f7a481f;border-color:#2f7a48;color:#2f7a48}'
      + '#page-beforeafter .ba-note{margin:8px 0 0;font:500 13.5px/1.7 Cairo,sans-serif;color:var(--txt)}'
      + '#page-beforeafter .ba-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}'
      + '#page-beforeafter .ba-acts .btn{min-height:40px;font-size:13px}'
      + '#page-beforeafter .ba-acts .btn.anon.on{background:#b8651a1f;border-color:var(--gold);color:var(--gold2)}'
      + '#page-beforeafter .ba-acts .btn.del{color:#a33}'
      + '#page-beforeafter .ba-empty{padding:18px 14px;border:1px dashed var(--line);border-radius:16px;color:var(--muted);font:600 13.5px/1.8 Cairo,sans-serif;text-align:center}'
      /* شيت الإضافة */
      + '.ba-ov{position:fixed;inset:0;z-index:9997;background:#3b21084d;display:flex;align-items:flex-end;justify-content:center;padding:10px;overflow:auto}'
      + '.ba-sheet{width:100%;max-width:520px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);border:1px solid var(--line,#d4b48a);border-radius:20px;padding:14px;box-shadow:0 18px 44px #3b210833}'
      + '.ba-sheet h3{margin:0;font:800 17px/1.4 Cairo,sans-serif;flex:1}'
      + '.ba-sheet .ba-hd{display:flex;align-items:center;gap:10px}'
      + '.ba-x{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:var(--panel2);color:var(--muted);font:700 16px/1 Cairo,sans-serif;cursor:pointer}'
      + '.ba-picks{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:12px 0 4px}'
      + '.ba-pick{display:block;border:1.5px dashed var(--line);border-radius:14px;background:var(--panel2);padding:8px;text-align:center;cursor:pointer;min-height:150px}'
      + '.ba-pick.has{border-style:solid;border-color:var(--gold)}'
      + '.ba-pick b{display:block;font:800 13px/1.4 Cairo,sans-serif;color:var(--gold2);margin-bottom:6px}'
      + '.ba-pick img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;display:block}'
      + '.ba-pick .ba-ph{display:flex;align-items:center;justify-content:center;aspect-ratio:3/4;border-radius:10px;background:var(--panel);color:var(--muted);font:800 22px/1 Cairo,sans-serif}'
      + '.ba-sheet .fld{margin:9px 0 0}'
      + '.ba-sheet label.lb{display:block;font:800 12px/1.6 Cairo,sans-serif;color:var(--muted);margin:0 0 4px}'
      + '.ba-sheet input[type=text],.ba-sheet textarea{width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--panel2);color:var(--txt);border-radius:12px;padding:10px 12px;font:600 14px/1.6 Cairo,sans-serif}'
      + '.ba-sheet textarea{min-height:60px;resize:vertical}'
      + '.ba-chk{display:flex;align-items:center;gap:8px;margin:11px 0 0;font:700 13px/1.5 Cairo,sans-serif;color:var(--txt)}'
      + '.ba-chk input{width:20px;height:20px;accent-color:var(--gold)}'
      + '.ba-hint{margin:9px 0 0;font:600 11.5px/1.7 Cairo,sans-serif;color:var(--muted)}'
      + '.ba-sheet{padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}'
      + '.ba-save{width:100%;min-height:50px;margin-top:12px;border:0;border-radius:14px;background:linear-gradient(180deg,#ffb968,#ff963d);color:#2b1c07;font:800 16px/1 Cairo,sans-serif;cursor:pointer}'
      + '.ba-save:disabled{opacity:.55;cursor:default}'
      + '@media(min-width:761px){.ba-ov{align-items:center}}';
    document.head.appendChild(s);
  }

  function dateTxt(ms) {
    if (!ms) return '';
    try { return new Date(Number(ms)).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }) } catch (e) { return '' }
  }
  function firstWord(n) { var a = String(n || '').trim().split(/\s+/); return a[0] || 'متدرب' }
  function rowOf(id) { for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === String(id)) return rows[i] } return null }

  function paint() {
    var box = $('cshBaList');
    if (!box) return;
    var pub = rows.filter(function (r) { return r.published });
    var sum = $('cshBaSum');
    if (sum) {
      sum.innerHTML = '<span class="ba-pill">✓ منشور على الصفحة <b>' + AR(pub.length) + '</b></span>'
        + '<span class="ba-pill">مستني موافقتك <b>' + AR(rows.length - pub.length) + '</b></span>';
    }
    if (!rows.length) {
      box.innerHTML = '<div class="ba-empty">لسه مفيش صور قبل وبعد.<br>اضغط «قبل وبعد جديد» وارفع صورة قبل وصورة بعد، وهما هيظهروا هنا مستنيين موافقتك.</div>';
      return;
    }
    box.innerHTML = rows.map(function (r) {
      var id = String(r.id), anon = r.anon === true;
      return '<article class="ba-card' + (r.published ? '' : ' new') + '">'
        + '<div class="ba-pair">'
        + '<figure><img src="' + E(r.before) + '" alt="قبل" data-bazoom="' + E(id) + '" data-baz="0"><figcaption>قبل</figcaption></figure>'
        + '<figure><img src="' + E(r.after) + '" alt="بعد" data-bazoom="' + E(id) + '" data-baz="1"><figcaption>بعد</figcaption></figure>'
        + '</div>'
        + '<div class="ba-foot"><span class="ba-name">' + E(anon ? 'متدرب' : (r.name || 'متدرب')) + '</span>'
        + (r.dur ? '<span class="ba-dur">' + E(r.dur) + '</span>' : '')
        + '<span class="ba-tag' + (r.published ? ' on' : '') + '">' + (r.published ? '✓ منشور' : 'مش منشور') + '</span></div>'
        + (r.note ? '<p class="ba-note">' + E(r.note) + '</p>' : '')
        + '<p class="ba-note" style="color:var(--muted);font-size:12px">على صفحة العرض هيظهر باسم: <b>' + E(anon ? 'متدرب' : firstWord(r.name)) + '</b>' + (r.published ? '' : ' — لسه مش منشور') + ' · ' + E(dateTxt(r.updatedAt || r.createdAt)) + '</p>'
        + '<div class="ba-acts">'
        + (r.published
          ? '<button class="btn" type="button" data-ba="off" data-id="' + E(id) + '">شيل من الصفحة</button>'
          : '<button class="btn primary" type="button" data-ba="on" data-id="' + E(id) + '">انشر على صفحة العرض</button>')
        + '<button class="btn anon' + (anon ? ' on' : '') + '" type="button" data-ba="anon" data-id="' + E(id) + '">' + (anon ? 'إظهار الاسم' : 'إخفاء الاسم') + '</button>'
        + '<button class="btn del" type="button" data-ba="del" data-id="' + E(id) + '">حذف</button>'
        + '</div></article>';
    }).join('');
    [].forEach.call(box.querySelectorAll('[data-ba]'), function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-ba'), id = b.getAttribute('data-id');
        if (act === 'anon') setAnon(id);
        else if (act === 'del') del(id);
        else toggle(id, act === 'on', b);
      };
    });
    [].forEach.call(box.querySelectorAll('[data-bazoom]'), function (im) {
      im.onclick = function () {
        var r = rowOf(im.getAttribute('data-bazoom'));
        if (!r) return;
        zoom(im.getAttribute('data-baz') === '1' ? r.after : r.before);
      };
    });
  }

  function zoom(src) {
    var old = $('baZoom'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'baZoom';
    d.style.cssText = 'position:fixed;inset:0;z-index:9998;background:#000000e0;display:flex;align-items:center;justify-content:center;padding:14px';
    d.innerHTML = '<img src="' + E(src) + '" alt="" style="max-width:100%;max-height:88vh;border-radius:12px">';
    d.onclick = function () { d.remove() };
    document.body.appendChild(d);
  }

  async function toggle(id, on, btn) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    if (busy[id]) return;
    busy[id] = 1;
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = on ? 'بننشر…' : 'بنشيل…';
    try {
      await S.api.updateDoc(S.api.doc(S.db, COL, id), on
        ? { published: true, publishedAt: Date.now() }
        : { published: false, publishedAt: null });
      toast(on ? 'اتنشر على صفحة العرض ✓' : 'اتشال من صفحة العرض');
    } catch (e) {
      btn.disabled = false; btn.textContent = old;
      toast('مش عارف أنفّذها دلوقتي — جرّب تاني');
    }
    delete busy[id];
  }

  async function setAnon(id) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    var row = rowOf(id); if (!row) return;
    var key = 'anon:' + id;
    if (busy[key]) return;
    var next = row.anon !== true;
    busy[key] = 1;
    row.anon = next; paint();
    try {
      await S.api.updateDoc(S.api.doc(S.db, COL, id), { anon: next, anonAt: next ? Date.now() : null });
      toast(next ? 'الاسم اتخفي — هيظهر «متدرب» على صفحة العرض' : 'الاسم هيظهر على صفحة العرض');
    } catch (e) {
      row.anon = !next; paint();
      toast('مش عارف أنفّذها دلوقتي — جرّب تاني');
    }
    delete busy[key];
  }

  async function del(id) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    if (busy['del:' + id]) return;
    if (!confirm('تحذف «قبل وبعد» ده خالص؟ مش هيترجع.')) return;
    busy['del:' + id] = 1;
    try {
      await S.api.deleteDoc(S.api.doc(S.db, COL, id));
      toast('اتحذف');
    } catch (e) {
      toast('مش عارف أحذفه دلوقتي — جرّب تاني');
    }
    delete busy['del:' + id];
  }

  /* ===== شيت الإضافة ===== */
  var draft = { before: '', after: '' };

  function readFile(f) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(r.result) };
      r.onerror = no;
      r.readAsDataURL(f);
    });
  }

  function openForm() {
    var S = window.__cshS;
    if (!S || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    draft = { before: '', after: '' };
    var old = $('baForm'); if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'baForm'; ov.className = 'ba-ov';
    ov.innerHTML = '<div class="ba-sheet" role="dialog" aria-modal="true" aria-labelledby="baFT">'
      + '<div class="ba-hd"><h3 id="baFT">قبل وبعد جديد</h3><button type="button" class="ba-x" id="baFX" aria-label="إغلاق">✕</button></div>'
      + '<div class="ba-picks">'
      + '<label class="ba-pick" id="baPickBefore"><b>قبل</b><div class="ba-ph">+</div><input type="file" accept="image/*" hidden></label>'
      + '<label class="ba-pick" id="baPickAfter"><b>بعد</b><div class="ba-ph">+</div><input type="file" accept="image/*" hidden></label>'
      + '</div>'
      + '<div class="fld"><label class="lb" for="baName">اسم المتدرب</label><input type="text" id="baName" maxlength="40" placeholder="اختياري — لو سيبتها فاضية يظهر «متدرب»"></div>'
      + '<div class="fld"><label class="lb" for="baDur">المدة</label><input type="text" id="baDur" maxlength="24" placeholder="مثال: 3 شهور"></div>'
      + '<div class="fld"><label class="lb" for="baNote">جملة قصيرة (اختياري)</label><textarea id="baNote" maxlength="120" placeholder="مثال: نزل 12 كيلو وبنى عضل"></textarea></div>'
      + '<label class="ba-chk"><input type="checkbox" id="baAnon"> إخفاء الاسم على صفحة العرض</label>'
      + '<p class="ba-hint">اللوجو بيتحط على الصورتين لوحده قبل الحفظ. مفيش حاجة بتظهر على صفحة العرض غير لما تدوس «انشر».</p>'
      + '<button type="button" class="ba-save" id="baSave" disabled>حفظ</button>'
      + '</div>';
    document.body.appendChild(ov);
    $('baFX').onclick = function () { ov.remove() };
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove() });
    ['before', 'after'].forEach(function (slot) {
      var lab = $(slot === 'before' ? 'baPickBefore' : 'baPickAfter');
      var inp = lab.querySelector('input');
      inp.onchange = async function () {
        var f = (inp.files || [])[0];
        if (!f) return;
        if (!/^image\//.test(f.type)) { toast('اختار صورة صح'); return }
        var ph = lab.querySelector('.ba-ph');
        if (ph) { ph.textContent = '…'; ph.style.fontSize = '18px' }
        try {
          var raw = await readFile(f);
          var out = window.cshMarkPhoto ? await window.cshMarkPhoto(raw) : raw;
          draft[slot] = out;
          lab.classList.add('has');
          var img = lab.querySelector('img');
          if (!img) { img = document.createElement('img'); img.alt = slot === 'before' ? 'قبل' : 'بعد'; lab.appendChild(img) }
          img.src = out;
          if (ph) ph.remove();
        } catch (e) {
          if (ph) { ph.textContent = '+'; ph.style.fontSize = '22px' }
          toast('مقدرتش أقرا الصورة — جرّب تانية');
        }
        var btn = $('baSave');
        if (btn) btn.disabled = !(draft.before && draft.after);
      };
    });
    $('baSave').onclick = function () { save(this) };
  }

  async function save(btn) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) { toast('سجّل دخول الكابتن الأول'); return }
    if (!draft.before || !draft.after) { toast('محتاج صورة قبل وصورة بعد'); return }
    var total = draft.before.length + draft.after.length;
    if (total > MAXLEN) { toast('الصورتين كبار على بعض — جرّب صور أصغر'); return }
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = 'بنحفظ…';
    var now = Date.now();
    try {
      await S.api.addDoc(S.api.collection(S.db, COL), {
        name: String(($('baName') || {}).value || '').trim().slice(0, 40),
        dur: String(($('baDur') || {}).value || '').trim().slice(0, 24),
        note: String(($('baNote') || {}).value || '').trim().slice(0, 120),
        anon: !!($('baAnon') && $('baAnon').checked),
        before: draft.before, after: draft.after,
        published: false, publishedAt: null,
        createdAt: now, updatedAt: now
      });
      var f = $('baForm'); if (f) f.remove();
      toast('اتحفظ — مستني موافقتك تنشره');
    } catch (e) {
      btn.disabled = false; btn.textContent = old;
      toast('مش عارف أحفظ دلوقتي — جرّب تاني');
    }
  }

  /* ===== الصفحة والمدخل ===== */
  function section() {
    if ($('page-beforeafter')) return $('page-beforeafter');
    var main = document.querySelector('main');
    if (!main) return null;
    css();
    var sec = document.createElement('section');
    sec.id = 'page-beforeafter';
    sec.className = 'hidden';
    sec.innerHTML = '<div class="sectionhead"><div><div class="eyebrow">BEFORE / AFTER</div><h2>قبل وبعد</h2>'
      + '<div class="muted">صورة قبل وصورة بعد لكل متدرب. الصور بتاخد شارة اللوجو لوحدها، واللي توافق تنشره بيظهر في صفحة العرض باسم المتدرب أو «متدرب».</div></div></div>'
      + '<div class="ba-sum" id="cshBaSum"></div>'
      + '<button type="button" class="ba-add" id="cshBaAdd">＋ قبل وبعد جديد</button>'
      + '<div class="ba-list" id="cshBaList"></div>';
    main.appendChild(sec);
    $('cshBaAdd').onclick = openForm;
    navEntry();
    paint();
    return sec;
  }

  function navEntry() {
    var grids = [document.querySelector('#moreSheet .more-grid'), document.getElementById('cshSide')];
    grids.forEach(function (g) {
      if (!g || g.querySelector('[data-p="beforeafter"]')) return;
      var k = document.createElement('button');
      k.type = 'button';
      k.dataset.p = 'beforeafter';
      k.innerHTML = '<i>🖼️</i><span>قبل وبعد</span>';
      k.addEventListener('click', function () {
        try { var ms = document.getElementById('moreSheet'); if (ms) ms.classList.remove('open') } catch (e) {}
        try { window.go('beforeafter') } catch (e) { console.error('[csh]', e) }
      });
      g.insertBefore(k, g.firstChild);
    });
    /* «أدوات» في الشريط واللوحة */
    var panel = document.querySelector('#cshMiniPanel .grid');
    if (panel && !panel.querySelector('[data-p="beforeafter"]')) {
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.p = 'beforeafter';
      b.innerHTML = '<i>🖼️</i><span>قبل وبعد</span>';
      b.addEventListener('click', function () {
        try { var p = document.getElementById('cshMiniPanel'); if (p) p.classList.remove('open') } catch (e) {}
        try { window.go('beforeafter') } catch (e) {}
      });
      panel.appendChild(b);
    }
  }

  function hookGo() {
    if (window.__cshBaGoHooked || typeof window.go !== 'function') return;
    window.__cshBaGoHooked = true;
    var orig = window.go;
    window.go = function (page) {
      var out = orig.apply(this, arguments);
      try { if (page === 'beforeafter') { section(); paint(); load() } } catch (e) { console.error('[csh]', e) }
      return out;
    };
  }

  function load() {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) {
      var box = $('cshBaList');
      if (box && !rows.length) box.innerHTML = '<div class="ba-empty">سجّل دخول الكابتن عشان تظهر الصور.</div>';
      return;
    }
    if (sub) return;
    try {
      sub = S.api.onSnapshot(S.api.collection(S.db, COL), function (snap) {
        ready = true;
        rows = snap.docs.map(function (d) { var o = d.data() || {}; o.id = d.id; return o });
        rows.sort(function (a, b) {
          if (!!a.published !== !!b.published) return a.published ? 1 : -1;
          return (Number(b.publishedAt || b.updatedAt || b.createdAt) || 0) - (Number(a.publishedAt || a.updatedAt || a.createdAt) || 0);
        });
        paint();
      }, function (err) {
        var box = $('cshBaList');
        if (box && !rows.length) box.innerHTML = '<div class="ba-empty">مش عارف أقرا الصور دلوقتي (' + E((err && err.code) || 'خطأ') + ').<br>محتاج قاعدة <b>beforeafter</b> تتنشر في Firestore.</div>';
      });
    } catch (e) { console.warn('[csh] beforeafter', e) }
  }

  function boot() {
    hookGo();
    section();
    navEntry();
    load();
    if (!ready && ++tries < 40) setTimeout(boot, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500) });
  else setTimeout(boot, 500);
  setInterval(function () { if (!ready) boot() }, 3000);

  window.CSH_BA_COACH = { openForm: openForm, render: function (list) { rows = list || []; paint(); }, rows: function () { return rows } };
})();
