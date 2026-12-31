/* ===== «استخدموا المنصة» جنب كارت المتدربين =====
   التعريف المستخدم: المتدرب بيتحسب «استخدم المنصة» لو عنده سجل تمرين واحد على الأقل
   في trainees/{tid}/logs (يعني سجّل حصة فعلًا من تطبيق المتدرب) — مش مجرد إن ملفه
   موجود أو إنه فتح التطبيق مرة.
   الرقم بيتحسب من Firestore نفسه، بيتخزن 15 دقيقة عشان ميتكررش القراءة كل فتحة،
   وبيتحدّث لوحده. بالضغط على السطر تطلع قايمة مين استخدم ومين لأ. */
(function () {
  if (window.__cshUsedCount) return;
  window.__cshUsedCount = 1;

  var TTL = 15 * 60 * 1000;
  var CACHE = 'csh_used_count_v1';
  var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var M = null;

  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  async function mods() {
    if (M) return M;
    var A = await import(FB + 'firebase-app.js');
    var F = await import(FB + 'firebase-firestore.js');
    var Au = await import(FB + 'firebase-auth.js');
    var app = A.getApps().filter(function (a) { return a.name === '[DEFAULT]'; })[0] || A.initializeApp(window.FIREBASE_CONFIG || window.firebaseConfig);
    var db = (window.cshDb ? window.cshDb(F, app) : F.getFirestore(app));
    M = { F: F, db: db, Au: Au, auth: Au.getAuth(app) };
    return M;
  }

  function people() {
    var links = ls('csh_online_links_v1', {}) || {};
    var clients = ls('csh_clients_v1', []) || [];
    var out = [];
    Object.keys(links).forEach(function (cid) {
      var l = links[cid];
      if (!l || !l.tid) return;
      var c = null;
      for (var i = 0; i < clients.length; i++) if (String(clients[i].id) === String(cid)) { c = clients[i]; break; }
      out.push({ cid: String(cid), tid: String(l.tid), name: (c && (c.name || c.n)) || ('متدرب ' + cid) });
    });
    return out;
  }

  async function compute() {
    var m = await mods();
    var list = people();
    var used = [], not = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var ok = false;
      try {
        var snap = await m.F.getDocs(m.F.query(m.F.collection(m.db, 'trainees', p.tid, 'logs'), m.F.limit(1)));
        ok = !snap.empty;
      } catch (e) { ok = false; }
      (ok ? used : not).push(p);
    }
    return { used: used, not: not, total: list.length, at: Date.now() };
  }

  function card() {
    var el = document.getElementById('homeClients');
    if (!el) return null;
    var kpi = el.closest('.home-kpi') || el.parentElement;
    return kpi || null;
  }

  function line(data) {
    var k = card();
    if (!k) return;
    /* مفيش متدربين مربوطين = مفيش رقم نعرضه (أحسن من «0 من 0») */
    if (!data || !data.total) { var old = document.getElementById('cshUsedLine'); if (old) old.remove(); return; }
    var box = document.getElementById('cshUsedLine');
    if (!box) {
      box = document.createElement('div');
      box.id = 'cshUsedLine';
      box.style.cssText = 'margin-top:6px;font:700 12px/1.5 Cairo,system-ui,sans-serif;color:var(--gold2,#f0cc87);cursor:pointer;text-decoration:underline dotted';
      box.setAttribute('role', 'button');
      box.tabIndex = 0;
      k.appendChild(box);
      box.addEventListener('click', function () { sheet(data); });
    }
    box.textContent = 'استخدموا المنصة: ' + data.used.length + ' من ' + data.total;
    box.dataset.used = String(data.used.length);
  }

  function sheet(data) {
    var old = document.getElementById('cshUsedSheet');
    if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'cshUsedSheet';
    d.style.cssText = 'position:fixed;inset:0;z-index:99996;background:#000000a8;display:flex;align-items:flex-end;justify-content:center';
    var row = function (p, ok) {
      return '<div style="display:flex;justify-content:space-between;gap:8px;padding:9px 2px;border-bottom:1px solid #00000012">' +
        '<span style="font-weight:700">' + esc(p.name) + '</span><span style="color:' + (ok ? '#1f7a3f' : '#a33') + ';font-weight:800">' + (ok ? 'استخدم' : 'لسه') + '</span></div>';
    };
    d.innerHTML = '<div style="width:100%;max-width:520px;max-height:80vh;overflow:auto;background:#f7e7d0;color:#3b2108;border-radius:20px 20px 0 0;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 16px);box-sizing:border-box;font-family:Cairo,system-ui,sans-serif">' +
      '<div style="display:flex;align-items:center;gap:10px"><b style="flex:1;font-size:16px">استخدموا المنصة: ' + data.used.length + ' من ' + data.total + '</b>' +
      '<button type="button" id="cshUsedX" aria-label="إغلاق" style="width:36px;height:36px;border-radius:50%;border:1px solid #d4b48a;background:#efd8b8;font:700 17px/1 Cairo,sans-serif">✕</button></div>' +
      '<p style="font-size:12px;line-height:1.7;opacity:.75;margin:6px 0 10px">التعريف: عنده سجل تمرين واحد على الأقل في التطبيق.</p>' +
      '<div style="font-weight:800;margin:6px 0 2px">استخدموا (' + data.used.length + ')</div>' + (data.used.map(function (p) { return row(p, true); }).join('') || '<div style="opacity:.6;font-size:13px">مفيش حد لسه</div>') +
      '<div style="font-weight:800;margin:14px 0 2px">لسه ما استخدموش (' + data.not.length + ')</div>' + (data.not.map(function (p) { return row(p, false); }).join('') || '<div style="opacity:.6;font-size:13px">كلهم استخدموا 🎉</div>') +
      '</div>';
    document.body.appendChild(d);
    d.querySelector('#cshUsedX').onclick = function () { d.remove(); };
    d.addEventListener('click', function (e) { if (e.target === d) d.remove(); });
  }

  async function run(force) {
    var c = ls(CACHE, null);
    if (!force && c && Date.now() - Number(c.at || 0) < TTL) { line(c); return; }
    try {
      var data = await compute();
      lsSet(CACHE, data);
      line(data);
    } catch (e) {
      /* من غير تسجيل دخول أو من غير نت: منلمسش الكارت */
    }
  }

  function boot() {
    var tries = 0;
    (function tick() {
      if (document.getElementById('homeClients')) { run(false); return; }
      if (tries++ > 40) return;
      setTimeout(tick, 500);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('cshx-backup', function () { run(true); });
  setInterval(function () { if (document.getElementById('homeClients')) run(false); }, TTL);
})();
