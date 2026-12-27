/* مزامنة ملفات المتدربين مع السحابة — دمج فقط، مفيش استبدال.
   القاعدة: النتيجة اتحاد كل الأجهزة. جهاز ناقصه متدرب عمره ما يمسحه من جهاز تاني.
   المسح بيجي بس من حذف صريح (tombstone) وأحدث من تاريخ آخر تعديل للسجل. */
(function () {
  'use strict';
  var KEY = 'csh_clients_v1';
  var DIRTY = 'csh_clients_dirty_v1';
  var TOMBS = 'csh_clients_tomb_v1';
  var MIGRATED = 'csh_clients_migrated_v1';
  var COLLECTION = 'clients';

  function jget(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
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

    function tombWins(id, row) {
      var t = tombs[String(id)];
      if (!t) return false;
      var deletedAt = Date.parse(String(t.deletedAt || t.at || '')) || 0;
      return deletedAt > stamp(row);
    }

    Object.keys(byLocal).forEach(function (id) {
      var l = byLocal[id];
      if (tombWins(id, l)) { seen[id] = 1; return; }
      var c = byCloud[id];
      if (c && stamp(c) > stamp(l)) out.push(c);
      else out.push(l);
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
      if (!c || stamp(byLocal[id]) > stamp(c)) needUpload.push(id);
    });
    var changed = out.length !== local.length;
    if (!changed) {
      for (var i = 0; i < out.length; i++) {
        if (String(out[i].id) !== String(local[i] && local[i].id) || stamp(out[i]) !== stamp(local[i])) { changed = true; break; }
      }
    }
    return { list: out, changed: changed, needUpload: needUpload };
  }

  var busy = false;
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

  async function readCloud(ctx) {
    var fs = ctx.fs;
    var q = fs.query(fs.collection(ctx.db, COLLECTION), fs.where('ownerUid', '==', ctx.uid));
    var snap = await fs.getDocs(q);
    var rows = [], tombs = {};
    snap.forEach(function (d) {
      var x = d.data() || {};
      if (x.deleted) { tombs[d.id] = { deletedAt: x.deletedAt || x.serverUpdatedAt || 0 }; return; }
      rows.push(Object.assign({}, x, { id: d.id }));
    });
    return { rows: rows, tombs: tombs };
  }

  async function writeRow(ctx, row) {
    var fs = ctx.fs;
    var body = Object.assign({}, row, { ownerUid: ctx.uid, serverUpdatedAt: Date.now() });
    delete body.dup;
    await fs.setDoc(fs.doc(ctx.db, COLLECTION, String(row.id)), body, { merge: true });
  }

  async function sync() {
    if (busy) return { ok: false, why: 'busy' };
    busy = true;
    try {
      var ctx = await api();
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
        jset(KEY, m.list);
        try { if (typeof window.renderClients === 'function') window.renderClients(); } catch (e) {}
      }
      var upload = {};
      needUpload.concat(m.needUpload, jget(DIRTY, [])).forEach(function (id) { upload[String(id)] = 1; });
      var failed = [];
      for (var id in upload) {
        var row = m.list.filter(function (r) { return String(r.id) === String(id); })[0];
        if (!row) continue;
        try { await writeRow(ctx, row); } catch (e) { failed.push(id); }
      }
      jset(DIRTY, failed);
      if (failed.length) {
        say('اتحفظ على الجهاز بس — السحابة مردتش (' + failed.length + ' ملف). البيانات مش ضايعة.', true);
        return { ok: false, why: 'upload-failed', failed: failed, list: m.list };
      }
      say('متزامن — ' + m.list.length + ' متدرب');
      return { ok: true, count: m.list.length, list: m.list };
    } catch (e) {
      say('السحابة مردتش: ' + ((e && e.code) || (e && e.message) || 'خطأ') + ' — البيانات على الجهاز زي ما هي', true);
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
    jset(KEY, local);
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
      return { ok: false, why: 'upload-failed', error: String((e && e.message) || e) };
    }
  }

  async function removeOne(id) {
    var local = jget(KEY, []);
    jset(KEY, local.filter(function (r) { return String(r.id) !== String(id); }));
    var tombs = jget(TOMBS, {});
    tombs[String(id)] = { deletedAt: Date.now() };
    jset(TOMBS, tombs);
    try {
      var ctx = await api();
      if (!ctx) return { ok: false, why: 'signed-out' };
      var fs = ctx.fs;
      await fs.setDoc(fs.doc(ctx.db, COLLECTION, String(id)), { ownerUid: ctx.uid, deleted: true, deletedAt: Date.now(), serverUpdatedAt: Date.now() }, { merge: true });
      return { ok: true };
    } catch (e) {
      say('اتمسح من الجهاز — السحابة مردتش: ' + ((e && e.code) || 'خطأ'), true);
      return { ok: false, why: 'upload-failed' };
    }
  }

  window.CSHClientsCloud = { merge: merge, sync: sync, saveOne: saveOne, removeOne: removeOne, KEY: KEY };
})();
