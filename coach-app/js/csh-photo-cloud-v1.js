/* ===== نسخ احتياطي سحابي لصور التقدم اللي الكابتن بيضيفها بنفسه =====
   صور المتدرب نفسه مرفوعة أصلاً على السحابة تحت ملفه، فمش محتاجة حاجة.
   الصور اللي الكابتن بيرفعها من لوحة التطور كانت على الجهاز بس، ولو الموبايل ضاع تروح.

   الطريقة: مستند واحد لكل صورة في نفس مجموعة النسخ الاحتياطي (coachBackup) باسم cp_<id>،
   ومقفولة على حساب الكابتن بقواعد Firestore زي باقي النسخ. الرفع في الخلفية، صورة صورة،
   من غير ما يعطّل الشاشة، واللي فشل يتبعت تاني بعد شوية أو لما النت يرجع.

   التكلفة: الصورة بعد التصغير حوالي 90 كيلو، والمجاني فيه 1 جيجا. */
(function () {
  'use strict';
  var KEY = 'csh_progress_photos_v1';
  var COLLECTION = 'coachBackup';
  var PREFIX = 'cp_';
  var KIND = 'coachPhoto';
  var busy = false;

  function jget(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function isCoachPhoto(p) { return !!p && p.id != null && p.source !== 'trainee' && typeof p.data === 'string'; }
  var DEL = 'csh_photo_del_v1';
  function deleted(id) { var m = jget(DEL, {}); return !!(m && m[String(id)]); }
  function markDeleted(id) { var m = jget(DEL, {}); if (!m || typeof m !== 'object') m = {}; m[String(id)] = Date.now(); jset(DEL, m); }

  function fs() {
    return Promise.all([
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js'),
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js')
    ]).then(function (m) {
      var app = m[0].getApp();
      var db = (window.cshDb ? window.cshDb(m[1], app) : m[1].getFirestore(app));
      var auth = m[2].getAuth(app);
      var ready = auth.currentUser ? Promise.resolve(true) : (auth.authStateReady ? auth.authStateReady().then(function () { return !!auth.currentUser }) : Promise.resolve(!!auth.currentUser));
      return ready.then(function (ok) {
        if (!ok || !auth.currentUser || auth.currentUser.isAnonymous) return null;
        return { Fs: m[1], db: db, uid: auth.currentUser.uid };
      });
    });
  }

  /* رفع اللي لسه ما اترفعش، واحدة واحدة */
  function pushPending() {
    if (busy || navigator.onLine === false) return Promise.resolve(0);
    busy = true;
    return fs().then(function (ctx) {
      if (!ctx) return 0;
      var list = jget(KEY, []);
      if (!Array.isArray(list)) return 0;
      var todo = list.filter(function (p) { return isCoachPhoto(p) && !p.up; }).slice(0, 5);
      if (!todo.length) return 0;
      var i = 0;
      function step() {
        if (i >= todo.length) return 0;
        var p = todo[i++];
        var body = { kind: KIND, ownerUid: ctx.uid, clientId: p.clientId || '', date: p.date || '', label: p.label || '', data: p.data, at: Date.now() };
        return ctx.Fs.setDoc(ctx.Fs.doc(ctx.db, COLLECTION, PREFIX + String(p.id)), body, { merge: true })
          .then(function () {
            var all = jget(KEY, []);
            var row = (all || []).filter(function (x) { return x && String(x.id) === String(p.id) })[0];
            if (row) { row.up = Date.now(); jset(KEY, all); }
            return step();
          }, function () { return step(); });
      }
      return step();
    }).catch(function () { return 0; }).then(function (n) { busy = false; return n; });
  }

  /* سحب اللي موجود على السحابة ومش موجود على الجهاز */
  function pullAll() {
    if (navigator.onLine === false) return Promise.resolve(0);
    return fs().then(function (ctx) {
      if (!ctx) return 0;
      var q = ctx.Fs.query(ctx.Fs.collection(ctx.db, COLLECTION), ctx.Fs.where('kind', '==', KIND));
      return ctx.Fs.getDocs(q).then(function (snap) {
        var list = jget(KEY, []);
        if (!Array.isArray(list)) list = [];
        var have = {};
        list.forEach(function (p) { if (p && p.id != null) have[String(p.id)] = 1; });
        var added = 0;
        snap.forEach(function (d) {
          var x = d.data() || {};
          var id = String(d.id).indexOf(PREFIX) === 0 ? String(d.id).slice(PREFIX.length) : String(d.id);
          if (have[id] || deleted(id) || typeof x.data !== 'string') return;
          list.unshift({ id: id, clientId: x.clientId || '', date: x.date || '', label: x.label || 'صورة تقدم', data: x.data, up: Number(x.at) || Date.now() });
          added++;
        });
        if (added) jset(KEY, list);
        return added;
      });
    }).catch(function () { return 0; });
  }

  /* أي حفظ لصور من الكابتن: نرفع بعده في الخلفية */
  function wire() {
    var orig = window.saveProgressPhotos;
    var del = window.deleteProgressPhoto;
    if (typeof del === 'function' && !del.__cshPhotoCloud) {
      window.deleteProgressPhoto = function (id) { markDeleted(id); return del.apply(this, arguments); };
      window.deleteProgressPhoto.__cshPhotoCloud = 1;
    }
    if (typeof orig === 'function' && !orig.__cshPhotoCloud) {
      window.saveProgressPhotos = function () {
        var r = orig.apply(this, arguments);
        setTimeout(function () { pushPending().catch(function () {}); }, 4000);
        return r;
      };
      window.saveProgressPhotos.__cshPhotoCloud = 1;
    }
  }

  /* ===== نفس الفكرة للبرامج المحفوظة =====
     الاسترجاع من نسخة المتدرب كان بيتكتب على الجهاز بس. بقى كل برنامج بيتنسخ في
     coachBackup باسم pr_<id>، فأي جهاز يدخل بحساب الكابتن يرجّعه. */
  var PKEY = 'coachShshtawyPrograms', PDEL = 'csh_prog_del_v1', PKIND = 'coachProgram', PPREFIX = 'pr_';
  function pget() { var a = jget(PKEY, []); return Array.isArray(a) ? a : []; }
  function pdeleted(id) { var m = jget(PDEL, {}); return !!(m && m[String(id)]); }
  function markProgDeleted(id) { var m = jget(PDEL, {}); if (!m || typeof m !== 'object') m = {}; m[String(id)] = Date.now(); jset(PDEL, m); }

  function pushPrograms() {
    if (busy || navigator.onLine === false) return Promise.resolve(0);
    busy = true;
    return fs().then(function (ctx) {
      if (!ctx) return 0;
      var list = pget().filter(function (p) { return p && p.id != null && !p.up; }).slice(0, 6);
      if (!list.length) return 0;
      var i = 0;
      function step() {
        if (i >= list.length) return 0;
        var p = list[i++];
        var body = { kind: PKIND, ownerUid: ctx.uid, pid: String(p.id), name: p.name || '', clientId: p.clientId || '',
          goal: p.goal || '', level: p.level || '', notes: p.notes || '', items: p.items || [], days: p.days || null, at: Date.now() };
        return ctx.Fs.setDoc(ctx.Fs.doc(ctx.db, COLLECTION, PPREFIX + String(p.id)), body, { merge: true })
          .then(function () {
            var all = pget(); var row = all.filter(function (x) { return x && String(x.id) === String(p.id) })[0];
            if (row) { row.up = Date.now(); jset(PKEY, all); }
            return step();
          }, function () { return step(); });
      }
      return step();
    }).catch(function () { return 0; }).then(function (n) { busy = false; return n; });
  }

  function pullPrograms() {
    if (navigator.onLine === false) return Promise.resolve(0);
    return fs().then(function (ctx) {
      if (!ctx) return 0;
      var q = ctx.Fs.query(ctx.Fs.collection(ctx.db, COLLECTION), ctx.Fs.where('kind', '==', PKIND));
      return ctx.Fs.getDocs(q).then(function (snap) {
        var list = pget(), have = {};
        list.forEach(function (p) { if (p && p.id != null) have[String(p.id)] = 1; });
        var added = 0;
        snap.forEach(function (d) {
          var x = d.data() || {};
          var id = String(d.id).indexOf(PPREFIX) === 0 ? String(d.id).slice(PPREFIX.length) : String(d.id);
          if (have[id] || pdeleted(id)) return;
          list.unshift({ id: id, name: x.name || 'برنامج', clientId: x.clientId || '', goal: x.goal || '', level: x.level || '',
            notes: x.notes || '', items: Array.isArray(x.items) ? x.items : [], days: x.days || null, up: Number(x.at) || Date.now() });
          added++;
        });
        if (added) { jset(PKEY, list); try { window.cshDedupePrograms && window.cshDedupePrograms() } catch (e) {} try { window.renderSaved && window.renderSaved() } catch (e) {} }
        return added;
      });
    }).catch(function () { return 0; });
  }

  /* حذف برنامج بيسجّل شاهد حذف، فمابيرجعش من السحابة */
  function wirePrograms() {
    var del = window.deleteProgram;
    if (typeof del === 'function' && !del.__cshProgCloud) {
      window.deleteProgram = function (id) { markProgDeleted(id); return del.apply(this, arguments); };
      window.deleteProgram.__cshProgCloud = 1;
    }
  }

  window.cshProgramCloud = { push: pushPrograms, pull: pullPrograms };
  window.cshPhotoCloud = { push: pushPending, pull: pullAll };
  function boot2() {
    wire(); wirePrograms();
    setTimeout(pushPending, 12000); setTimeout(pushPrograms, 14000);
    setTimeout(function () { pullAll().catch(function () {}); }, 16000);
    setTimeout(function () { pullPrograms().catch(function () {}); }, 18000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot2); else boot2();
  window.addEventListener('online', function () { setTimeout(function () { pushPending().catch(function () {}); pullAll().catch(function () {}); pushPrograms().catch(function () {}); pullPrograms().catch(function () {}); }, 4000); });
  setInterval(function () { if (document.visibilityState === 'visible') { pushPending().catch(function () {}); pushPrograms().catch(function () {}); } }, 180000);
})();
