/* ===== تتبع داخلي خفيف (first-party) — أرقام المسار في Firestore بتاعتنا =====
   - مفيش أي مكتبة خارجية، مفيش أي طلب بيوقف رسم الصفحة (بيتحمّل defer).
   - بيكتب عدّاد واحد لكل حدث في اليوم: offerStats/site → الحقل `<event>_<YYYY-MM-DD>`.
     (نفس المستند اللي صفحة العرض بتعدّه بالفعل، فمفيش أي قواعد Firestore جديدة.)
   - أوفلاين: الأحداث بتتخزن في localStorage وتترفع لوحدها أول ما النت يرجع.
   - مفيش أي بيانات شخصية: اسم الحدث والتاريخ وبس.
*/
(function () {
  'use strict';
  var QK = 'csh_evq_v1';
  var TZ = 'Africa/Cairo';

  function dayKey(d) {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date());
    } catch (e) {
      var x = new Date();
      return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    }
  }

  function readQ() {
    try { var v = JSON.parse(localStorage.getItem(QK) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function writeQ(q) {
    try { localStorage.setItem(QK, JSON.stringify(q.slice(-60))); } catch (e) {}
  }

  function commit(ev, day, n) {
    var cfg = window.firebaseConfig || window.FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey) return Promise.reject(new Error('no-config'));
    var docId = 'site';
    var field = ev + '_' + day;
    var name = 'projects/' + cfg.projectId + '/databases/(default)/documents/offerStats/' + docId;
    var body = { writes: [{ update: { name: name, fields: {} }, updateMask: { fieldPaths: [] },
      updateTransforms: [{ fieldPath: field, increment: { integerValue: String(n || 1) } }] }] };
    return fetch('https://firestore.googleapis.com/v1/projects/' + cfg.projectId +
      '/databases/(default)/documents:commit?key=' + encodeURIComponent(cfg.apiKey), {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { if (!r.ok) throw new Error('http' + r.status); return true; });
  }

  var flushing = false;
  function flush() {
    if (flushing || navigator.onLine === false) return;
    var q = readQ();
    if (!q.length) return;
    flushing = true;
    var rest = q.slice();
    (function step() {
      if (!rest.length) { writeQ([]); flushing = false; return; }
      var it = rest[0];
      commit(it.e, it.d, it.n).then(function () {
        rest.shift(); writeQ(rest); step();
      }, function () { flushing = false; });
    })();
  }

  window.cshTrack = function (ev, opts) {
    try {
      if (!ev) return;
      ev = String(ev).replace(/[^a-z0-9_]/gi, '').slice(0, 32);
      if (!ev) return;
      var once = !!(opts && opts.once);
      if (once) {
        var k = 'csh_ev_' + ev;
        try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) {}
      }
      var d = dayKey();
      var q = readQ(), hit = null;
      for (var i = 0; i < q.length; i++) if (q[i].e === ev && q[i].d === d) hit = q[i];
      if (hit) hit.n = (hit.n || 1) + 1; else q.push({ e: ev, d: d, n: 1 });
      writeQ(q);
      flush();
    } catch (e) {}
  };

  try { addEventListener('online', function () { setTimeout(flush, 800); }); } catch (e) {}
  try { setTimeout(flush, 3000); } catch (e) {}
})();
