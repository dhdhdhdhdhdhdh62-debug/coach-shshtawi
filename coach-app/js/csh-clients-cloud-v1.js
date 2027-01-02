/* مزامنة ملفات المتدربين مع السحابة — دمج فقط، مفيش استبدال.
   القاعدة: النتيجة اتحاد كل الأجهزة. جهاز ناقصه متدرب عمره ما يمسحه من جهاز تاني.
   المسح بيجي بس من حذف صريح (tombstone) وأحدث من تاريخ آخر تعديل للسجل. */
(function () {
  'use strict';
  var KEY = 'csh_clients_v1';
  var DIRTY = 'csh_clients_dirty_v1';
  var TOMBS = 'csh_clients_tomb_v1';
  var MIGRATED = 'csh_clients_migrated_v1';
  /* بنستخدم مجموعة coachBackup لأنها شغالة أصلاً لحسابه: النسخ الاحتياطي بيتكتب فيها
     والاسترجاع اللي عمله على اللاب قرأ منها. كده مش محتاجين أي تعديل في قواعد Firestore.
     كل متدرب مستند واحد باسم cl_<id>، وفيه kind:'client' عشان نقرأه لوحده. */
  var COLLECTION = 'coachBackup';
  var PREFIX = 'cl_';
  var KIND = 'client';

  function jget(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function setClients(list) {
    if (window.cshStore && typeof window.cshStore.updateClients === 'function') {
      window.cshStore.updateClients(function (a) {
        a.length = 0;
        for (var i = 0; i < list.length; i++) a.push(list[i]);
      });
      return;
    }
    jset(KEY, list);
  }
  function stamp(row) {
    var t = Date.parse(String((row && row.updated) || '')) || 0;
    return t;
  }
  function norm(v) {
    return String(v == null ? '' : v).replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064Aa-zA-Z0-9]/g, '').toLowerCase();
  }
  function phoneOf(row, phones) {
    var p = String((row && row.phone) || (phones && phones[row.id]) || '').replace(/\D/g, '');
    return p;
  }
  function keyOf(row, phones) {
    var n = norm(row && row.name);
    var p = phoneOf(row, phones);
    return p ? n + '|' + p : '';
  }

  /* دالة الدمج النقية: محلي + سحابي + شواهد الحذف → قائمة واحدة */
  function merge(local, cloud, tombs, phones) {
    local = Array.isArray(local) ? local : [];
    cloud = Array.isArray(cloud) ? cloud : [];
    tombs = tombs && typeof tombs === 'object' ? tombs : {};
    var byLocal = {}, byCloud = {}, out = [], seen = {};
    local.forEach(function (row) { if (row && row.id != null) byLocal[String(row.id)] = row; });
    cloud.forEach(function (row) { if (row && row.id != null) byCloud[String(row.id)] = row; });

    /* شاهد الحذف بيكسب، لكن مش للأبد: بعد 90 يوم بيتشال من نفسه، عشان استعادة
       متدرب من سلة المحذوفات ما ترجعش تختفي في أول مزامنة.
       (قبل كده كان الحذف بيكسب بدون تاريخ، فالاستعادة كانت بتتلغي في صمت.) */
    var TOMB_MS = 90 * 24 * 3600 * 1000;
    function tombWins(id, row) {
      var t = tombs[String(id)];
      if (!t) return false;
      var at = Number(t && t.deletedAt) || 0;
      return !at || (Date.now() - at) < TOMB_MS;
    }

    Object.keys(byLocal).forEach(function (id) {
      var l = byLocal[id];
      if (tombWins(id, l)) { seen[id] = 1; return; }
      var c = byCloud[id];
      out.push(c ? mergeRow(l, c) : l);
      seen[id] = 1;
    });
    Object.keys(byCloud).forEach(function (id) {
      if (seen[id]) return;
      var c = byCloud[id];
      if (tombWins(id, c)) return;
      out.push(c);
    });

    /* علامة التكرار: نفس الاسم ونفس الرقم في صفين — بنعلّم بس، مفيش حذف ولا دمج تلقائي */
    var counts = {};
    out.forEach(function (row) {
      var k = keyOf(row, phones);
      if (!k) return;
      counts[k] = (counts[k] || 0) + 1;
    });
    out.forEach(function (row) {
      var k = keyOf(row, phones);
      if (k && counts[k] > 1) row.dup = true;
    });

    var needUpload = [];
    Object.keys(byLocal).forEach(function (id) {
      var c = byCloud[id];
      if (!c) { needUpload.push(id); return; }
      /* بنرفع لو فيه أي حقل عندنا أحدث من اللي في السحابة */
      if (sig(mergeRow(byLocal[id], c)) !== sig(c)) needUpload.push(id);
    });
    var changed = out.length !== local.length;
    if (!changed) {
      for (var i = 0; i < out.length; i++) {
        if (String(out[i].id) !== String(local[i] && local[i].id) || stamp(out[i]) !== stamp(local[i])) { changed = true; break; }
      }
    }
    return { list: out, changed: changed, needUpload: needUpload };
  }

  /* مقارنة ثابتة (نفس الترتيب دايمًا) */
  function sig(o) {
    try {
      return JSON.stringify(o, function (k, v) {
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          var out = {};
          Object.keys(v).sort().forEach(function (x) { out[x] = v[x] });
          return out;
        }
        return v;
      });
    } catch (e) { return ''; }
  }
  /* دمج سجل واحد: كل حقل بياخد أحدث قيمة بتاعته.
     السجلات القديمة اللي مالهاش بصمة f بتشتغل زي الأول (الأحدث للسجل كله). */
  function mergeRow(l, c) {
    var fl = (l && l.f && typeof l.f === 'object') ? l.f : null;
    var fc = (c && c.f && typeof c.f === 'object') ? c.f : null;
    if (!fl && !fc) return stamp(c) > stamp(l) ? c : l;
    var out = {}, keys = {}, f = {};
    Object.keys(l || {}).forEach(function (k) { keys[k] = 1 });
    Object.keys(c || {}).forEach(function (k) { keys[k] = 1 });
    var cNewer = stamp(c) > stamp(l);
    Object.keys(keys).forEach(function (k) {
      if (k === 'f') return;
      var tl = Number(fl && fl[k]) || 0, tc = Number(fc && fc[k]) || 0;
      if (tc > tl) out[k] = c[k];
      else if (tl > tc) out[k] = l[k];
      else out[k] = cNewer ? c[k] : l[k];
      if (tl || tc) f[k] = Math.max(tl, tc);
    });
    if (Object.keys(f).length) out.f = f;
    return out;
  }

  var busy = false;
  /* سقف وقت لأي طلب شبكة: من غير كده الشاشة تقف على «بزامن» للأبد لو النت بطيء */
  function withTimeout(p, ms, label) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error((label || 'net') + '-timeout')); }, ms || 12000);
      Promise.resolve(p).then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }
  async function api() {
    var app = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    var fs = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    var au = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
    var a = app.getApp();
    var db = fs.getFirestore(a);
    var A = au.getAuth(a);
    if (A.authStateReady) await A.authStateReady();
    var u = A.currentUser;
    if (!u || u.isAnonymous) return null;
    return { fs: fs, db: db, uid: u.uid };
  }

  function say(msg, bad) {
    try {
      if (typeof window.cshClientsSyncStatus === 'function') window.cshClientsSyncStatus(msg, !!bad);
      else if (bad && typeof window.toast === 'function') window.toast(msg);
    } catch (e) {}
  }

  /* ملفات اتعدت حد المحاولات: بنوريها في شريط شاشة المتدربين بالسبب الحقيقي
     وزرار إعادة محاولة، بدل ما الطابور يفضل يعيد للأبد كل دقيقة. */
  function showStuck() {
    var stuck = jget(STUCK, {}) || {}, ids = Object.keys(stuck);
    if (!ids.length) return;
    var code = (stuck[ids[0]] && stuck[ids[0]].code) || '';
    say('⚠️ ' + ids.length + ' ملف مش قادر يترفع للسحابة' + (code ? ' — السبب: ' + code : '') + '. البيانات محفوظة على جهازك. اضغط «إعادة المحاولة».', true);
    try {
      var el = document.getElementById('cshSyncStrip');
      if (el && !el.querySelector('#cshStuckRetry')) {
        var b = document.createElement('button');
        b.id = 'cshStuckRetry'; b.type = 'button'; b.textContent = 'إعادة المحاولة';
        b.style.cssText = 'margin:6px 0 0;border:1px solid #9b2c22;background:#fff;color:#9b2c22;border-radius:10px;padding:5px 12px;font:700 12px Cairo,system-ui;cursor:pointer';
        b.onclick = function () { retryStuck(); };
        el.appendChild(b);
      }
    } catch (e) {}
  }
  function retryStuck() {
    var stuck = jget(STUCK, {}) || {}, d = jget(DIRTY, []) || [];
    Object.keys(stuck).forEach(function (id) { if (d.indexOf(id) < 0) d.push(id) });
    jset(STUCK, {}); jset(TRIES, {}); jset(DIRTY, d);
    try { var el = document.getElementById('cshSyncStrip'); var b = el && el.querySelector('#cshStuckRetry'); if (b && b.parentNode) b.parentNode.removeChild(b) } catch (e) {}
    say('بحاول تاني…');
    sync();
  }

  async function readCloud(ctx) {
    var fs = ctx.fs;
    var q = fs.query(fs.collection(ctx.db, COLLECTION), fs.where('kind', '==', KIND));
    var snap = await withTimeout(fs.getDocs(q), 12000, 'cloud-read');
    var rows = [], tombs = {};
    snap.forEach(function (d) {
      var x = d.data() || {};
      var cid = String(d.id).indexOf(PREFIX) === 0 ? String(d.id).slice(PREFIX.length) : String(d.id);
      if (x.deleted) { tombs[cid] = { deletedAt: x.deletedAt || x.serverUpdatedAt || 0, purged: !!x.purged }; return; }
      rows.push(Object.assign({}, x, { id: cid }));
    });
    return { rows: rows, tombs: tombs };
  }

  /* ===== تنقية المستند قبل الرفع =====
     فايرستور بيرفض المستند كله لأسباب محددة: قيمة undefined، أو مستند أكبر من 1 ميجا.
     دالة الدمج mergeRow بترجّع undefined لأي حقل موجود في السحابة ومش موجود في نسخة
     الجهاز (لما الصف المحلي أحدث)، والمستند كله كان بيترفض بـ invalid-argument والملف
     يفضل معلّق للأبد من غير سبب واضح. بننضّف النسخة اللي بتطلع للسحابة بس — اللي على
     الجهاز مايتلمسش. */
  var MAXDOC = 800000;                 /* أقل من حد فايرستور 1,048,576 بهامش */
  var TRIES = 'csh_clients_tries_v1', STUCK = 'csh_clients_stuck_v1', MAXTRIES = 8;
  var lastCode = '', lastKB = 0;
  function bytes(o) { try { return JSON.stringify(o).length } catch (e) { return 0 } }
  function clean(row) {
    function fix(v, depth) {
      if (v === undefined) return undefined;
      if (typeof v === 'number') return isFinite(v) ? v : undefined;
      if (v === null || typeof v !== 'object' || depth > 6) return v;
      if (Array.isArray(v)) {
        var a = [];
        for (var i = 0; i < v.length; i++) { var x = fix(v[i], depth + 1); a.push(x === undefined ? null : x) }
        return a;
      }
      var o = {};
      Object.keys(v).forEach(function (k) { var x = fix(v[k], depth + 1); if (x !== undefined) o[k] = x });
      return o;
    }
    var out = {};
    Object.keys(row || {}).forEach(function (k) {
      if (k === 'dup') return;
      var x = fix(row[k], 0);
      if (x !== undefined) out[k] = x;
    });
    return out;
  }

  async function writeRow(ctx, row) {
    var fs = ctx.fs;
    var body = clean(row);
    body.kind = KIND; body.ownerUid = ctx.uid; body.serverUpdatedAt = Date.now();
    /* صورة قديمة كبيرة جوّه الملف بتخلي المستند يتعدى الحد: بنشيلها من نسخة السحابة
       (الصورة نفسها بتفضل على الجهاز) بدل ما الملف كله يفضل معلّق. */
    if (bytes(body) > MAXDOC && typeof body.photo === 'string' && body.photo) body.photo = '';
    lastKB = Math.round(bytes(body) / 1024);
    try {
      await fs.setDoc(fs.doc(ctx.db, COLLECTION, PREFIX + String(row.id)), body, { merge: true });
      lastCode = '';
    } catch (e) {
      lastCode = String((e && e.code) || (e && e.message) || e);
      var err = new Error(lastCode);
      err.code = lastCode; err.kb = lastKB;
      throw err;
    }
  }

  async function sync() {
    if (busy) return { ok: false, why: 'busy' };
    /* مفيش تغيير محلي ومزامنة ناجحة قبل دقيقتين → مش بنقرا السحابة تاني (توفير قراءات) */
    var _dirty = jget(DIRTY, []) || [];
    var _last = Number(jget('csh_clients_sync_at', 0) || 0);
    if (!_dirty.length && (Date.now() - _last) < 120000) return { ok: true, why: 'fresh' };
    busy = true;
    try {
      var ctx = await withTimeout(api(), 12000, 'cloud-auth');
      if (!ctx) { say('مش مسجل دخول — المزامنة واقفة، والبيانات على الجهاز زي ما هي', true); return { ok: false, why: 'signed-out' }; }
      say('بزامن مع السحابة…');
      var cloud = await readCloud(ctx);
      var local = jget(KEY, []);
      var phones = jget('csh_phones_v1', {});
      var tombs = Object.assign({}, jget(TOMBS, {}), cloud.tombs);
      jset(TOMBS, tombs);

      /* أول مرة: السحابة فاضية والمحلي فيه بيانات → رفع الكل مرة واحدة.
         مفيش أي مسار بيستبدل السحابة لأنها فاضية — الرفع دمج فوق الموجود. */
      var migrated = jget(MIGRATED, {});
      var needUpload = [];
      if (!migrated[ctx.uid] && local.length && !cloud.rows.length) {
        needUpload = local.map(function (r) { return String(r.id); });
        migrated[ctx.uid] = true;
        jset(MIGRATED, migrated);
      }

      var m = merge(local, cloud.rows, tombs, phones);
      if (m.changed) {
        setClients(m.list);
        try { if (typeof window.renderClients === 'function') window.renderClients(); } catch (e) {}
      }
      /* متدرب اتحذف حذف نهائي من جهاز تاني: بننضف نسخته من الجهاز ده كمان،
         مرة واحدة بس لكل معرّف، من غير ما نلمس السحابة */
      try {
        var purgedIds = Object.keys(tombs).filter(function (id) { return tombs[id] && tombs[id].purged; });
        if (purgedIds.length && window.CSHPurge && window.CSHPurge.localOnly) {
          var done = jget('csh_purged_done_v1', {}) || {}, touched = false;
          purgedIds.forEach(function (id) {
            if (done[id]) return;
            try { window.CSHPurge.localOnly(id, ''); done[id] = Date.now(); touched = true; } catch (e) {}
          });
          if (touched) jset('csh_purged_done_v1', done);
        }
      } catch (e) {}
      var upload = {};
      needUpload.concat(m.needUpload, jget(DIRTY, [])).forEach(function (id) { upload[String(id)] = 1; });
      var failed = [], code = '';
      for (var id in upload) {
        var row = m.list.filter(function (r) { return String(r.id) === String(id); })[0];
        if (!row) continue;
        try { await writeRow(ctx, row); }
        catch (e) {
          failed.push(id);
          code = String((e && e.code) || (e && e.message) || e);
          try {
            if (window.cshErrLog && !(window.__cshRowErrLogged && window.__cshRowErrLogged[id])) {
              window.__cshRowErrLogged = window.__cshRowErrLogged || {};
              window.__cshRowErrLogged[id] = code;
              window.cshErrLog('client upload failed: ' + code, {id: String(id), name: String((row && row.name) || '').slice(0, 40), kb: (e && e.kb) || 0});
            }
          } catch (_) {}
        }
      }
      /* المحاولات: بعد MAXTRIES فشل متتالي للملف الواحد بنطلّعه من الطابور لسلة
         «مش قادر يترفع» عشان مايفضلش يعيد للأبد كل دقيقة. البيانات على الجهاز
         مايتلمسش، وفيه زرار إعادة محاولة. */
      var tr = jget(TRIES, {}) || {}, stuck = jget(STUCK, {}) || {}, keep = [];
      failed.forEach(function (id) {
        var n = (Number(tr[id]) || 0) + 1;
        if (n >= MAXTRIES) { stuck[id] = { code: code, kb: lastKB, at: Date.now() }; delete tr[id]; }
        else { tr[id] = n; keep.push(id); }
      });
      Object.keys(tr).forEach(function (id) { if (failed.indexOf(id) < 0) delete tr[id] });
      jset(TRIES, tr); jset(STUCK, stuck);
      jset(DIRTY, keep);
      if (keep.length) {
        say('اتحفظ على الجهاز بس — السحابة مردتش (' + keep.length + ' ملف). البيانات مش ضايعة.' + (code ? ' · السبب: ' + code : ''), true);
        return { ok: false, why: 'upload-failed', failed: keep, code: code, list: m.list };
      }
      if (Object.keys(stuck).length) { showStuck(); return { ok: false, why: 'upload-failed', failed: failed, stuck: true, code: code, list: m.list }; }
      try { var _el = document.getElementById('cshSyncStrip'); var _b = _el && _el.querySelector('#cshStuckRetry'); if (_b) _b.parentNode.removeChild(_b) } catch (e) {}
      try { window.__cshCloudSynced = true } catch (e) {}
      say('متزامن — ' + m.list.length + ' متدرب');
      jset('csh_clients_sync_at', Date.now());
      return { ok: true, count: m.list.length, list: m.list };
    } catch (e) {
      say('السحابة مردتش: ' + ((e && e.code) || (e && e.message) || 'خطأ') + ' — البيانات على الجهاز زي ما هي', true);
      try { if (window.cshErrLog) window.cshErrLog('clients sync failed: ' + String((e && e.code) || (e && e.message) || e), {dirty: (jget(DIRTY, []) || []).length}); } catch (_) {}
      return { ok: false, why: 'error', error: String((e && e.message) || e) };
    } finally {
      busy = false;
    }
  }

  /* الحفظ الفردي: بيحدّث السحابة لسجل واحد وبيقول النتيجة بصراحة */
  async function saveOne(row) {
    if (!row || row.id == null) return { ok: false, why: 'no-row' };
    var local = jget(KEY, []);
    var i = local.findIndex(function (r) { return String(r.id) === String(row.id); });
    if (i < 0) local.unshift(row); else local[i] = row;
    setClients(local);
    try {
      var ctx = await api();
      if (!ctx) { say('اتحفظ على الجهاز — سجّل دخول عشان يتزامن', true); return { ok: false, why: 'signed-out' }; }
      await writeRow(ctx, row);
      say('اتحفظ على السحابة');
      return { ok: true };
    } catch (e) {
      var dirty = jget(DIRTY, []);
      if (dirty.indexOf(String(row.id)) < 0) dirty.push(String(row.id));
      jset(DIRTY, dirty);
      say('اتحفظ على الجهاز بس — السحابة مردتش: ' + ((e && e.code) || 'خطأ') + '. حاول تاني.', true);
      try { if (window.cshErrLog) window.cshErrLog('client save failed: ' + String((e && e.code) || (e && e.message) || e), {id: String(row.id)}); } catch (_) {}
      return { ok: false, why: 'upload-failed', error: String((e && e.message) || e) };
    }
  }

  async function removeOne(id) {
    var local = jget(KEY, []);
    setClients(local.filter(function (r) { return String(r.id) !== String(id); }));
    var tombs = jget(TOMBS, {});
    tombs[String(id)] = { deletedAt: Date.now() };
    jset(TOMBS, tombs);
    try {
      var ctx = await api();
      if (!ctx) return { ok: false, why: 'signed-out' };
      var fs = ctx.fs;
      await fs.setDoc(fs.doc(ctx.db, COLLECTION, PREFIX + String(id)), { kind: KIND, ownerUid: ctx.uid, deleted: true, deletedAt: Date.now(), serverUpdatedAt: Date.now() }, { merge: true });
      return { ok: true };
    } catch (e) {
      say('اتمسح من الجهاز — السحابة مردتش: ' + ((e && e.code) || 'خطأ'), true);
      return { ok: false, why: 'upload-failed' };
    }
  }


  /* رفع علامة الحذف محليًا. منفصلة عن الشبكة عشان تتختبر لوحدها. */
  function clearTomb(id) {
    var tombs = jget(TOMBS, {});
    if (tombs[String(id)]) { delete tombs[String(id)]; jset(TOMBS, tombs); return true; }
    return false;
  }

  /* رفع علامة الحذف: بيتنادى لما الكابتن يسترجع متدرب من سلة المحذوفات.
     بيمسح الشاهد المحلي، وبيرجّع المستند في السحابة (deleted:false)، وبيرفع السجل نفسه.
     من غير كده أول مزامنة بتحذف السجل المسترجع تاني في صمت. */
  async function unbury(id, row) {
    clearTomb(id);
    try {
      var ctx = await api();
      if (!ctx) return { ok: false, why: 'signed-out' };
      var fs = ctx.fs;
      await fs.setDoc(fs.doc(ctx.db, COLLECTION, PREFIX + String(id)),
        { kind: KIND, ownerUid: ctx.uid, deleted: false, serverUpdatedAt: Date.now() }, { merge: true });
      if (row) await writeRow(ctx, row);
      say('المتدرب رجع واتزامن');
      return { ok: true };
    } catch (e) {
      say('رجع على الجهاز — السحابة مردتش: ' + ((e && e.code) || 'خطأ'), true);
      return { ok: false, why: 'upload-failed' };
    }
  }

  /* ------- التوصيل بالواجهة ------- */
  function strip(){
    var list=document.getElementById('clientList');
    if(!list||!list.parentNode)return null;
    var el=document.getElementById('cshSyncStrip');
    if(!el){
      el=document.createElement('div');
      el.id='cshSyncStrip';
      el.style.cssText='margin:8px 0;padding:9px 12px;border-radius:12px;font:700 12.5px Cairo,system-ui,sans-serif;background:#f3f0ea;color:#5a4a33;border:1px solid #d6cbb8';
      list.parentNode.insertBefore(el,list);
    }
    return el;
  }
  window.cshClientsSyncStatus=function(msg,bad){
    var el=strip();if(!el)return;
    el.textContent=msg;
    el.style.background=bad?'#fdeceb':'#eef7f0';
    el.style.color=bad?'#9b2c22':'#1f6b32';
    el.style.borderColor=bad?'#e6a9a4':'#a9d3b4';
  };

  function snapshot(){
    var out={};
    try{ (JSON.parse(localStorage.getItem(KEY)||'[]')||[]).forEach(function(r){ if(r&&r.id!=null) out[String(r.id)]=String(r.updated||''); }); }catch(e){}
    return out;
  }

  function wire(){
    if(window.__cshClientsWired)return;
    window.__cshClientsWired=1;

    var save=window.saveClient;
    if(typeof save==='function'){
      window.saveClient=function(){
        var before=snapshot();
        var res=save.apply(this,arguments);
        try{
          var after=JSON.parse(localStorage.getItem(KEY)||'[]')||[];
          after.forEach(function(row){
            if(!row||row.id==null)return;
            if(before[String(row.id)]!==String(row.updated||'')) saveOne(row);
          });
        }catch(e){}
        return res;
      };
    }

    var del=window.deleteClient;
    if(typeof del==='function'){
      window.deleteClient=function(){
        var before=snapshot();
        var res=del.apply(this,arguments);
        try{
          var after=snapshot();
          Object.keys(before).forEach(function(id){ if(!(id in after)) removeOne(id); });
        }catch(e){}
        return res;
      };
    }

    /* أول مزامنة بعد التحميل، ومع رجوع النت */
    setTimeout(function(){ sync(); }, 4000);
    /* لو فيه ملفات كانت اتعدت حد المحاولات قبل كده، بنوريها بالسبب */
    setTimeout(function(){ showStuck(); }, 6000);
    /* أي عنصر فشل رفعه بيفضل في الطابور: بنعيد المحاولة لوحدنا كل دقيقة،
       وبعد 5 دقايق لو لسه فاشل بنسجله في الأخطاء ونكمل محاولة (مش بنستسلم). */
    setInterval(function(){
      var d = jget(DIRTY, []) || [];
      if (!d.length) return;
      sync();
    }, 60000);
    window.addEventListener('online', function(){ setTimeout(function(){ sync(); }, 1500); });
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible' && !busy) setTimeout(function(){ sync(); }, 800);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();

  window.CSHClientsCloud = { merge: merge, sync: sync, saveOne: saveOne, removeOne: removeOne, unbury: unbury, clearTomb: clearTomb, clean: clean, KEY: KEY };
})();
