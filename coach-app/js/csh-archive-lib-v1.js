/* ===== مكتبة برامج الكابتن + أرشفة المتدربين =====
   1) أي برنامج الكابتن بيحفظه لمتدرب بيتحفظ كمان نسخة في مكتبته («برامجي»)، ويقدر
      يطبّقها على أي متدرب تاني بضغطة. حذف المتدرب — عادي أو نهائي — مش بيلمس المكتبة.
   2) زرار «أرشفة» على ملف المتدرب بيشيله من القايمة ويسيب كل بياناته زي ما هي
      (البرنامج، السجلات، القياسات، الرابط، الاشتراك، الصور)، وقسم «الأرشيف» جوه
      «أدوات» بيرجّعه بكل حاجة. الأرشفة يدوية بس — مفيش أرشفة تلقائية.
*/
(function () {
  'use strict';

  var LIB = 'csh_prog_library_v1';
  var ARCH = 'csh_archived_v1';
  var CLIENTS = 'csh_clients_v1';

  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(m) { try { if (window.toast) window.toast(m); } catch (e) {} }
  function str(v) { return v == null ? '' : String(v); }

  /* ---------- قايمة المتدربين: المؤرشف برة القايمة ---------- */
  function archivedMap() { var m = jget(ARCH, {}); return (m && typeof m === 'object') ? m : {}; }
  function isArchived(id) { var m = archivedMap(); return !!m[str(id)]; }
  function rawClients() { var a = jget(CLIENTS, []); return Array.isArray(a) ? a : []; }

  /* ---------- المكتبة ---------- */
  function lib() { var a = jget(LIB, []); return Array.isArray(a) ? a : []; }
  function sig(p) {
    try {
      var items = (p.items || []).map(function (x) { return [x.id, x.sets, x.reps, x.rest, x.load, x.day, x.superset || ''].join('|'); }).join(';');
      return str(p.name) + '::' + str(p.goal) + '::' + str(p.level) + '::' + items + '::' + str((p.days || []).length);
    } catch (e) { return str(p && p.name); }
  }
  function saveToLibrary(p) {
    if (!p || !Array.isArray(p.items) || !p.items.length) return false;
    var list = lib(), s = sig(p);
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].sig === s) {
        list[i].savedAt = Date.now();
        list[i].name = p.name || list[i].name;
        jset(LIB, list);
        return false;
      }
    }
    list.unshift({
      id: 'lib_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      name: p.name || 'برنامج', goal: p.goal || '', level: p.level || '', notes: p.notes || '',
      items: JSON.parse(JSON.stringify(p.items)), days: p.days || null, muscles: p.muscles || [],
      sig: s, savedAt: Date.now()
    });
    jset(LIB, list.slice(0, 200));
    return true;
  }

  /* أي حفظ لبرنامج في التطبيق بيتحفظ في المكتبة كمان */
  function hookSave() {
    var orig = window.saveProgram;
    if (typeof orig !== 'function' || orig.__cshLib) return;
    var w = function () {
      var before = (function () { try { return JSON.parse(localStorage.getItem('coachShshtawyPrograms') || '[]'); } catch (e) { return []; } })();
      var r = orig.apply(this, arguments);
      setTimeout(function () {
        try {
          var after = JSON.parse(localStorage.getItem('coachShshtawyPrograms') || '[]');
          if (!Array.isArray(after)) return;
          var bIds = {};
          (before || []).forEach(function (x) { if (x && x.id != null) bIds[str(x.id)] = JSON.stringify(x); });
          after.forEach(function (x) {
            if (!x || x.id == null) return;
            var now = JSON.stringify(x);
            if (bIds[str(x.id)] !== now) saveToLibrary(x);
          });
          renderArchiveButton();
        } catch (e) {}
      }, 300);
      return r;
    };
    w.__cshLib = 1;
    window.saveProgram = w;
  }

  /* تطبيق برنامج من المكتبة على متدرب */
  function applyTo(cid) {
    var list = lib();
    if (!list.length) { say('المكتبة فاضية'); return; }
    var cl = rawClients().filter(function (c) { return c && !c.archived; });
    if (!cl.length) { say('مفيش متدربين'); return; }
    var opts = cl.map(function (c, i) { return (i + 1) + ') ' + str(c.name); }).join('\n');
    var pick = prompt('اختار رقم المتدرب اللي هياخد البرنامج:\n' + opts, '1');
    if (pick === null) return;
    var idx = Number(pick) - 1;
    if (!(idx >= 0 && idx < cl.length)) { say('اختيار غير صحيح'); return; }
    var target = cl[idx];
    var progs = lib().map(function (x) { return x; });
    var popts = progs.map(function (x, i) { return (i + 1) + ') ' + str(x.name) + ' (' + ((x.items || []).length) + ' تمرين)'; }).join('\n');
    var pick2 = prompt('اختار رقم البرنامج:\n' + popts, '1');
    if (pick2 === null) return;
    var pi = Number(pick2) - 1;
    if (!(pi >= 0 && pi < progs.length)) { say('اختيار غير صحيح'); return; }
    var src = progs[pi];
    var all = (function () { try { return JSON.parse(localStorage.getItem('coachShshtawyPrograms') || '[]'); } catch (e) { return []; } })();
    if (!Array.isArray(all)) all = [];
    var row = {
      id: Date.now(), name: str(src.name), clientId: str(target.id), goal: src.goal || '', level: src.level || '',
      notes: src.notes || '', muscles: src.muscles || [], items: JSON.parse(JSON.stringify(src.items || [])),
      days: src.days || null, created: new Date().toLocaleDateString('ar-EG-u-nu-latn'), updated: new Date().toLocaleDateString('ar-EG-u-nu-latn')
    };
    all.unshift(row);
    if (jset('coachShshtawyPrograms', all)) {
      try { window.renderSaved && window.renderSaved(); } catch (e) {}
      try { window.renderClients && window.renderClients(); } catch (e) {}
      say('البرنامج اتنسخ لـ ' + str(target.name));
    } else say('مساحة الجهاز مش كافية');
  }

  /* ---------- شاشة المكتبة ---------- */
  function libModal() {
    var rows = lib();
    var d = document.getElementById('cshLibModal');
    if (d) d.remove();
    d = document.createElement('div');
    d.id = 'cshLibModal';
    d.style.cssText = 'position:fixed;inset:0;background:#000a;z-index:21000;display:flex;align-items:flex-end;justify-content:center';
    d.innerHTML = '<div style="background:#fffaf1;color:#3b2108;width:100%;max-width:560px;max-height:90vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 22px;font:14px Cairo,system-ui,sans-serif;direction:rtl">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">📚 برامجي — مكتبة البرامج</b><button type="button" data-lib-x style="border:0;background:#f0e3cd;color:#7a5a24;width:32px;height:32px;border-radius:50%;font-size:18px">×</button></div>'
      + '<div style="font-size:12.5px;color:#8a7b5f;margin-bottom:10px">كل برنامج بتحفظه لمتدرب بيتحفظ هنا كمان. من هنا تطبّقه على أي متدرب بضغطة، وحذف المتدرب مش بيأثر على النسخة دي.</div>'
      + (rows.length ? rows.map(function (x) {
        return '<div style="border:1px solid #efe4cf;background:#fbf6ea;border-radius:12px;padding:9px 10px;margin-bottom:7px">'
          + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>' + esc(x.name) + '</b><span style="font-size:11.5px;color:#8a7b5f">' + ((x.items || []).length) + ' تمرين' + ((x.days && x.days.length) ? ' • ' + x.days.length + ' أيام' : '') + '</span></div>'
          + '<div style="display:flex;gap:6px;margin-top:7px"><button type="button" data-lib-apply="' + esc(x.id) + '" style="flex:1;border:0;background:#8a4a12;color:#fff;border-radius:10px;padding:8px;font:700 12.5px Cairo">طبّق على متدرب</button>'
          + '<button type="button" data-lib-del="' + esc(x.id) + '" style="border:1px solid #e6a9a4;background:#fff;color:#9b2c22;border-radius:10px;padding:8px 10px;font:700 12.5px Cairo">حذف</button></div></div>';
      }).join('') : '<div style="padding:18px;text-align:center;color:#8a7b5f;border:1px dashed #d9c3a0;border-radius:12px">لسه مفيش برامج في المكتبة. أي برنامج تحفظه لمتدرب هيظهر هنا.</div>')
      + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-lib-x]')) { d.remove(); return; }
      var ap = e.target.closest('[data-lib-apply]');
      if (ap) { var l = lib(); var row = l.filter(function (x) { return x.id === ap.getAttribute('data-lib-apply'); })[0]; if (row) { d.remove(); applyFrom(row); } return; }
      var dl = e.target.closest('[data-lib-del]');
      if (dl) {
        if (!confirm('تشيل البرنامج من المكتبة؟ (النسخ اللي عند المتدربين مش هتتمسح)')) return;
        var id = dl.getAttribute('data-lib-del');
        jset(LIB, lib().filter(function (x) { return x.id !== id; }));
        libModal();
      }
    });
  }

  function applyFrom(src) {
    var cl = rawClients().filter(function (c) { return c && !c.archived; });
    if (!cl.length) { say('مفيش متدربين'); return; }
    var d = document.getElementById('cshLibPick');
    if (d) d.remove();
    d = document.createElement('div');
    d.id = 'cshLibPick';
    d.style.cssText = 'position:fixed;inset:0;background:#000a;z-index:21500;display:flex;align-items:flex-end;justify-content:center';
    d.innerHTML = '<div style="background:#fffaf1;color:#3b2108;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 22px;font:14px Cairo,system-ui,sans-serif;direction:rtl">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:16px">طبّق «' + esc(src.name) + '» على</b><button type="button" data-pick-x style="border:0;background:#f0e3cd;color:#7a5a24;width:30px;height:30px;border-radius:50%;font-size:17px">×</button></div>'
      + cl.map(function (c) { return '<button type="button" data-pick="' + esc(c.id) + '" style="display:block;width:100%;text-align:right;border:1px solid #efe4cf;background:#fbf6ea;border-radius:11px;padding:10px;margin-bottom:6px;font:700 13px Cairo;color:#3b2108">' + esc(c.name) + '</button>'; }).join('')
      + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-pick-x]')) { d.remove(); return; }
      var b = e.target.closest('[data-pick]');
      if (!b) return;
      var cid = b.getAttribute('data-pick');
      d.remove();
      copyTo(src, cid);
    });
  }

  function copyTo(src, cid) {
    var all = (function () { try { return JSON.parse(localStorage.getItem('coachShshtawyPrograms') || '[]'); } catch (e) { return []; } })();
    if (!Array.isArray(all)) all = [];
    var name = str(src.name);
    var row = {
      id: Date.now(), name: name, clientId: str(cid), goal: src.goal || '', level: src.level || '',
      notes: src.notes || '', muscles: src.muscles || [], items: JSON.parse(JSON.stringify(src.items || [])),
      days: src.days || null, created: new Date().toLocaleDateString('ar-EG-u-nu-latn'), updated: new Date().toLocaleDateString('ar-EG-u-nu-latn')
    };
    all.unshift(row);
    if (!jset('coachShshtawyPrograms', all)) { say('مساحة الجهاز مش كافية'); return; }
    var c = rawClients().filter(function (x) { return str(x.id) === str(cid); })[0];
    try { window.renderSaved && window.renderSaved(); } catch (e) {}
    try { window.renderClients && window.renderClients(); } catch (e) {}
    say('«' + name + '» اتحفظ لـ ' + str((c && c.name) || 'المتدرب'));
  }

  /* ---------- أرشفة ---------- */
  function archiveClient(cid) {
    var list = rawClients();
    var row = null;
    for (var i = 0; i < list.length; i++) if (list[i] && str(list[i].id) === str(cid)) { row = list[i]; break; }
    if (!row) { say('ملف المتدرب مش موجود'); return; }
    if (!confirm('أرشفة «' + str(row.name) + '»؟ هيطلع من قايمة المتدربين، وكل بياناته (البرنامج، السجلات، القياسات، الرابط، الاشتراك) بتفضل زي ما هي، وترجّعه من «أدوات» → «الأرشيف».')) return;
    var m = archivedMap();
    m[str(cid)] = { at: Date.now(), name: str(row.name) };
    jset(ARCH, m);
    /* شارات السجلات الجديدة ميتحسبش */
    try {
      var nc = jget('cshx_new_logs_v1', {}) || {};
      if (nc[str(cid)]) { delete nc[str(cid)]; jset('cshx_new_logs_v1', nc); }
    } catch (e) {}
    try { if (window.markSeen) window.markSeen(cid); } catch (e) {}
    try { window.renderClients && window.renderClients(); } catch (e) {}
    try { window.refreshClientSelectors && window.refreshClientSelectors(); } catch (e) {}
    say('«' + str(row.name) + '» اتأرشف — بياناته كلها زي ما هي');
  }

  function unarchive(cid) {
    var m = archivedMap();
    if (!m[str(cid)]) return;
    delete m[str(cid)];
    jset(ARCH, m);
    try { window.renderClients && window.renderClients(); } catch (e) {}
    try { window.refreshClientSelectors && window.refreshClientSelectors(); } catch (e) {}
    say('المتدرب رجع لقايمة المتدربين بكل بياناته');
  }

  function archiveModal() {
    var m = archivedMap();
    var ids = Object.keys(m);
    var list = rawClients();
    var byId = {};
    list.forEach(function (c) { if (c) byId[str(c.id)] = c; });
    var d = document.getElementById('cshArchModal');
    if (d) d.remove();
    d = document.createElement('div');
    d.id = 'cshArchModal';
    d.style.cssText = 'position:fixed;inset:0;background:#000a;z-index:21000;display:flex;align-items:flex-end;justify-content:center';
    d.innerHTML = '<div style="background:#fffaf1;color:#3b2108;width:100%;max-width:560px;max-height:90vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 22px;font:14px Cairo,system-ui,sans-serif;direction:rtl">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">🗄️ الأرشيف (' + ids.length + ')</b><button type="button" data-arch-x style="border:0;background:#f0e3cd;color:#7a5a24;width:32px;height:32px;border-radius:50%;font-size:18px">×</button></div>'
      + '<div style="font-size:12.5px;color:#8a7b5f;margin-bottom:10px">المتدرب المؤرشف مش في القايمة، وكل بياناته محفوظة. رجّعه في أي وقت.</div>'
      + (ids.length ? ids.map(function (id) {
        var rec = m[id] || {}, row = byId[id] || null;
        var nm = str((row && row.name) || rec.name || 'متدرب');
        var when = rec.at ? new Date(rec.at).toLocaleDateString('ar-EG-u-nu-latn') : '';
        return '<div style="border:1px solid #efe4cf;background:#fbf6ea;border-radius:12px;padding:9px 10px;margin-bottom:7px;display:flex;justify-content:space-between;gap:8px;align-items:center">'
          + '<div><b>' + esc(nm) + '</b><div style="font-size:11.5px;color:#8a7b5f">' + (when ? 'اتأرشف في ' + esc(when) : '') + (row ? ' • الاشتراك: ' + esc(str(row.membershipStatus || '—')) : '') + '</div></div>'
          + '<button type="button" data-arch-back="' + esc(id) + '" style="border:0;background:#8a4a12;color:#fff;border-radius:10px;padding:8px 12px;font:700 12.5px Cairo">استرجاع</button></div>';
      }).join('') : '<div style="padding:18px;text-align:center;color:#8a7b5f;border:1px dashed #d9c3a0;border-radius:12px">مفيش متدربين مؤرشفين.</div>')
      + '</div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-arch-x]')) { d.remove(); return; }
      var b = e.target.closest('[data-arch-back]');
      if (b) { unarchive(b.getAttribute('data-arch-back')); d.remove(); archiveModal(); }
    });
  }

  /* ---------- زرار الأرشفة على كارت المتدرب ---------- */
  function renderArchiveButton() {
    try {
      var cards = document.querySelectorAll('#clientList .client-card');
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        if (card.querySelector('[data-arch-btn]')) continue;
        var id = card.getAttribute('data-client-id');
        if (!id) continue;
        var actions = card.querySelector('.actions');
        if (!actions) continue;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.setAttribute('data-arch-btn', id);
        b.textContent = 'أرشفة';
        b.addEventListener('click', function () { archiveClient(this.getAttribute('data-arch-btn')); });
        actions.appendChild(b);
      }
    } catch (e) {}
  }

  /* ---------- الأزرار جوه «أدوات» ---------- */
  function injectTools() {
    try {
      var panel = document.getElementById('cshMiniPanel');
      if (!panel) return;
      var grid = panel.querySelector('.grid');
      if (!grid || grid.querySelector('#cshLibBtn')) return;
      var mk = function (id, label, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.id = id;
        b.textContent = label;
        b.addEventListener('click', function () { try { panel.classList.add('hidden'); } catch (e) {} fn(); });
        return b;
      };
      grid.appendChild(mk('cshLibBtn', '📚 برامجي', libModal));
      grid.appendChild(mk('cshArchBtn', '🗄️ الأرشيف', archiveModal));
    } catch (e) {}
  }

  function boot() {
    hookSave();
    setInterval(hookSave, 2000);
    setInterval(function () { renderArchiveButton(); injectTools(); }, 1200);
    renderArchiveButton(); injectTools();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.CSHLib = { save: saveToLibrary, list: lib, open: libModal, apply: applyFrom };
  window.CSHArchive = { archive: archiveClient, restore: unarchive, open: archiveModal, isArchived: isArchived, map: archivedMap };
})();
