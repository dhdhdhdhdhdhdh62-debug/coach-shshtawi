/* ===== الحذف النهائي لمتدرب: من الجهاز ومن السحابة ومن النسخ الاحتياطية =====
   اللي بيحصل في «حذف نهائي» جوه سلة المحذوفات:
   1) بيقرا كل حاجة متعلقة بالمتدرب ويوريها للكابتن قبل أي مسح (سجلات، قياسات، عادات،
      حضور، مدفوعات، برامج، صور، رابط، بياناته في تطبيق المتدرب).
   2) بيطلب كتابة اسم المتدرب بالحرف — زرار الحذف مش بيشتغل غير لما الاسم يطابق.
   3) بيمسح: مستند المتدرب على السحابة (حذف حقيقي مش شاهد حذف)، صوره وبرامجه على السحابة،
      بياناته في تطبيق المتدرب (الرابط بيتلغي والوثائق بتتمسح)، كل مفاتيح الجهاز،
      والنسخ الاحتياطية السحابية المشفّرة (النسخة الحالية بتعيد الكتابة من غير المتدرب،
      والنسخ القديمة اللي مالهاش مفاتيح فك تشفير بتتشال لأنها مش قابلة للاسترجاع أصلاً).
   4) بعد المسح بيتأكد بنفسه: بيقرا السحابة والنسخ والجهاز تاني ويدور على المعرّف والاسم،
      ولو فيه أي أثر بيفضل موجود بيقوله للكابتن صريح بدل ما يقول «تم».
   الشاهد المحلي (csh_clients_tomb_v1) بيفضل موجود — ده مجرد معرّف ووقت، ووظيفته إن
   جهاز قديم ما يرفعش المتدرب للسحابة تاني في أول مزامنة.
*/
(function () {
  'use strict';

  var COL = 'coachBackup';
  var CL_PREFIX = 'cl_', PH_PREFIX = 'cp_', PR_PREFIX = 'pr_';
  var BK_PASS = 'cshx_bk_pass';
  var TRASH = 'csh_recycle_bin_v1';
  var TOMB = 'csh_clients_tomb_v1';
  var PH_META = 'ph_meta';
  var autoKey = function (uid) { return 'csk1:' + uid; };

  function LS() { return window.localStorage; }
  function jget(k, d) {
    try { var v = JSON.parse(LS().getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  }
  function jset(k, v) { try { LS().setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function str(v) { return v == null ? '' : String(v); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function say(m) { try { if (window.toast) window.toast(m); } catch (e) {} }

  /* ---------- سرد كل المفاتيح (بما فيها اللي في IndexedDB) ---------- */
  function allKeys() {
    var out = [], seen = {};
    function add(k) { if (k && !seen[k]) { seen[k] = 1; out.push(k); } }
    try {
      if (window.CSHStore && window.CSHStore.keys) window.CSHStore.keys().forEach(add);
    } catch (e) {}
    try { for (var i = 0; i < LS().length; i++) add(LS().key(i)); } catch (e) {}
    return out;
  }

  /* مفاتيح بتتولد بالكود وبتخص متدرب أو رابط متدرب */
  var KEY_PREFIXES = ['cshx_replies_', 'csh_photo_pull_', 'csh_nudged_', 'csh_chat_'];
  /* مفاتيح ممنوع يتلمس فيها أي حاجة هنا */
  var KEEP = {
    csh_clients_tomb_v1: 1,      /* شواهد الحذف — بتمنع رجوعه من جهاز قديم */
    csh_coach_profile_v1: 1,
    csh_online_cfg_v1: 1,
    csh_last_backup_v1: 1
  };
  /* كاش المتدربين من فايرستور: {at, map:{tid:{...}}} */
  var FS_KEY = 'csh_fs_trainees_v1';

  /* ---------- نضيف سجلات متدرب من أي شكل بيانات (مصفوفة، خريطة، أو متداخل) ----------
     بيدور جوه أي عمق: بيشيل أي عنصر معرّفه أو معرّف رابطه هو، وأي مفتاح اسمه المعرّف،
     وأي نص بيشاور عليه (زي رابط تطبيقه). dry=true بيعد بس من غير ما يغيّر حاجة. */
  function deepScrub(v, cid, tid, name) {
    var n = 0;
    var NAME = (name && String(name).trim().length >= 3) ? String(name).trim() : '';
    function hasName(o) {
      if (!NAME) return false;
      try { return JSON.stringify(o).indexOf(NAME) >= 0; } catch (e) { return false; }
    }
    function hit(o) {
      if (!o || typeof o !== 'object') return false;
      return str(o.clientId) === cid || str(o.cid) === cid || str(o.client) === cid ||
        str(o.id) === cid || (!!tid && str(o.tid) === tid);
    }
    function walk(node, depth) {
      if (node == null || depth > 8) return node;
      if (Array.isArray(node)) {
        var out = [];
        for (var i = 0; i < node.length; i++) {
          var x = node[i];
          if (x && typeof x === 'object' && !Array.isArray(x) && (hit(x) || hasName(x))) { n++; continue; }
          if (typeof x === 'string' && (x === cid || (tid && x === tid))) { n++; continue; }
          out.push(walk(x, depth + 1));
        }
        return out;
      }
      if (typeof node === 'object') {
        var o = {};
        Object.keys(node).forEach(function (k) {
          if (k === cid || (tid && k === tid)) { n++; return; }
          var val = node[k];
          if (typeof val === 'string' && (val.indexOf(cid) >= 0 || (tid && val.indexOf(tid) >= 0))) { n++; return; }
          /* كاش أو سجل جواه اسمه بالحرف (زي كاش الخطط ولوحة المتابعة) */
          if (val && typeof val === 'object' && hasName(val)) { n++; return; }
          o[k] = walk(val, depth + 1);
        });
        return o;
      }
      return node;
    }
    return { value: walk(v, 0), removed: n };
  }

  function scrubValue(key, val, cid, tid, dry, name) {
    var r = deepScrub(val, cid, tid, name);
    if (!dry && r.removed) jset(key, r.value);
    return { changed: r.removed > 0, count: r.removed };
  }

  /* سجل التغييرات: بنشيل منه اللي بيسمّي المتدرب، ونحفظ باقي السجل */
  function scrubAudit(cid, name, dry) {
    var rows = jget('csh_audit_v1', []);
    if (!Array.isArray(rows) || !rows.length) return 0;
    var out = [], n = 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var hit = r && (str(r.itemId) === cid || (name && str(r.label) === name));
      if (hit) { n++; continue; }
      out.push(r);
    }
    if (!dry && n) jset('csh_audit_v1', out);
    return n;
  }

  /* ---------- معاينة: كل اللي هيتشال ---------- */
  function preview(cid, item) {
    cid = str(cid);
    var name = str(item && item.name);
    var tid = '';
    try {
      var links = jget('csh_online_links_v1', {}) || {};
      if (links[cid] && links[cid].tid) tid = str(links[cid].tid);
    } catch (e) {}

    function count(key) {
      var v = jget(key, null);
      if (v == null) return 0;
      return scrubValue(key, v, cid, tid, true, name).count;
    }

    var p = {
      id: cid, name: name, tid: tid,
      logs: count('csh_logs_v1'),
      meas: count('csh_measurements_v1'),
      habits: count('csh_habits_v1'),
      att: count('csh_attendance_v1'),
      pays: count('csh_payments_v1'),
      progs: count('coachShshtawyPrograms'),
      photos: count('csh_progress_photos_v1'),
      ready: count('csh_ready_v1'),
      pain: count('csh_pain_v1'),
      sched: count('csh_schedule_v1'),
      diet: count('csh_diets_v1'),
      nutrition: count('csh_nutrition_v1'),
      goals: count('csh_goals_v1'),
      replies: count('cshx_replies_' + cid),
      hasLink: !!tid
    };
    p.totalLocal = p.logs + p.meas + p.habits + p.att + p.pays + p.progs + p.photos + p.ready + p.pain + p.sched + p.diet + p.nutrition + p.goals + p.replies;
    return p;
  }

  /* ---------- الجهاز: مسح فعلي ---------- */
  function purgeLocal(cid, tid, name) {
    var report = { removed: 0, keys: [] };
    /* البرامج والصور اللي بتخصه: بنسجّل شاهد حذف بتاعهم كمان، عشان أي جهاز تاني
       ما يرجّعهمش من السحابة في السحب الجاي */
    try {
      var pd = jget('csh_prog_del_v1', {}) || {};
      (jget('coachShshtawyPrograms', []) || []).forEach(function (p) {
        if (p && str(p.clientId) === cid && p.id != null) pd[str(p.id)] = Date.now();
      });
      jset('csh_prog_del_v1', pd);
      var fd = jget('csh_photo_del_v1', {}) || {};
      (jget('csh_progress_photos_v1', []) || []).forEach(function (p) {
        if (p && str(p.clientId) === cid && p.id != null) fd[str(p.id)] = Date.now();
      });
      jset('csh_photo_del_v1', fd);
    } catch (e) {}
    allKeys().forEach(function (k) {
      if (KEEP[k] || k === TOMB || k === TRASH) return;
      /* مفاتيح بتخص الرابط أو المتدرب بالاسم */
      var ownKey = false;
      for (var i = 0; i < KEY_PREFIXES.length; i++) {
        if (k.indexOf(KEY_PREFIXES[i]) === 0) {
          var tail = k.slice(KEY_PREFIXES[i].length);
          if ((tid && tail === tid) || tail === cid) ownKey = true;
        }
      }
      /* مفاتيح بتتولد باسم الرابط: csh_badges_<tid> و csh_draft_<tid> و csh_cache_v1_<tid> … */
      if (!ownKey && tid.length >= 6 && k.slice(-(tid.length + 1)) === '_' + tid) ownKey = true;
      if (ownKey) {
        try { LS().removeItem(k); report.removed++; report.keys.push(k); } catch (e) {}
        return;
      }
      var raw;
      try { raw = LS().getItem(k); } catch (e) { return; }
      if (raw == null || raw === '' || raw === '[]') return;
      var val;
      try { val = JSON.parse(raw); } catch (e) { return; }
      if (!val || typeof val !== 'object') return;
      var r = scrubValue(k, val, cid, tid, false, name);
      if (r.changed) { report.removed += r.count; report.keys.push(k + ' (' + r.count + ')'); }
    });
    var a = scrubAudit(cid, name, false);
    if (a) report.keys.push('csh_audit_v1 (' + a + ')');
    /* نأكد إنه مش راجع: شاهد حذف بمعرّف بس */
    try {
      var t = jget(TOMB, {}); if (!t || typeof t !== 'object') t = {};
      /* بنحفظ معرّف رابطه كمان: لو الزرار اتنادى تاني بعد ما الرابط اتلغى،
         بنعرف ننضف مفاتيحه وكاشاته المبنية على المعرّف ده */
      t[cid] = { deletedAt: Date.now(), purged: true, tid: tid || '' };
      jset(TOMB, t);
    } catch (e) {}
    return report;
  }

  /* ---------- السحابة ---------- */
  async function ctx() {
    var S = window.__cshS;
    if (S && S.api && S.db && S.user) return S;
    try { if (window.__cshFb) await window.__cshFb(); } catch (e) {}
    S = window.__cshS;
    return (S && S.api && S.db && S.user) ? S : null;
  }
  function deny(e) { return /permission/i.test(String((e && (e.code || e.message)) || '')); }

  async function deleteDoc(S, path) {
    var a = path.split('/');
    var ref = a.length === 2 ? S.api.doc(S.db, a[0], a[1])
      : a.length === 3 ? S.api.doc(S.db, a[0], a[1], a[2])
        : S.api.doc(S.db, a[0], a[1], a[2], a[3]);
    await S.api.deleteDoc(ref);
  }
  async function exists(S, path) {
    var a = path.split('/');
    var ref = a.length === 2 ? S.api.doc(S.db, a[0], a[1]) : S.api.doc(S.db, a[0], a[1], a[2]);
    var d = await S.api.getDoc(ref);
    return d.exists();
  }

  /* صور وبرامج المتدرب على السحابة — بنعرف معرّفاتها من الجهاز قبل المسح */
  function cloudIdsFor(cid) {
    var photos = [], progs = [];
    try {
      (jget('csh_progress_photos_v1', []) || []).forEach(function (p) {
        if (p && str(p.clientId) === cid && p.id != null) photos.push(str(p.id));
      });
    } catch (e) {}
    try {
      (jget('coachShshtawyPrograms', []) || []).forEach(function (p) {
        if (p && str(p.clientId) === cid && p.id != null) progs.push(str(p.id));
      });
    } catch (e) {}
    return { photos: photos, progs: progs };
  }

  /* بيانات المتدرب في تطبيقه: الرابط يتلغي، والوثائق اللي القواعد بتسمح بمسحها بتتمسح */
  var TRAINEE_SUBS = ['logs', 'photos', 'replies', 'messages', 'devices', 'members', 'linkAccess'];

  async function purgeTraineeCloud(S, tid, emit) {
    if (!tid) { emit({ ok: true, t: 'مفيش رابط للمتدرب — مفيش بيانات في تطبيق المتدرب' }); return; }
    var api = S.api;
    /* 1) إلغاء الرابط الأول عشان محدش يفتح حاجة أثناء المسح */
    try {
      await api.setDoc(api.doc(S.db, 'trainees', tid, 'linkAccess', 'status'),
        { enabled: false, revokedAt: Date.now(), revokedBy: 'coach' }, { merge: true });
      emit({ ok: true, t: 'الرابط اتلغى' });
    } catch (e) {
      emit({ ok: false, t: 'تعذر إلغاء الرابط: ' + ((e && e.code) || 'خطأ') });
    }
    /* 2) المجموعات الفرعية */
    var deleted = 0, blocked = 0, blockedNames = [];
    for (var i = 0; i < TRAINEE_SUBS.length; i++) {
      var sub = TRAINEE_SUBS[i];
      try {
        var snap = await api.getDocs(api.collection(S.db, 'trainees', tid, sub));
        var docs = [];
        snap.forEach(function (d) { docs.push(d.id); });
        for (var j = 0; j < docs.length; j++) {
          try { await api.deleteDoc(api.doc(S.db, 'trainees', tid, sub, docs[j])); deleted++; }
          catch (e2) { blocked++; if (blockedNames.indexOf(sub) < 0) blockedNames.push(sub); }
        }
      } catch (e3) { /* مجموعة فاضية أو ممنوعة للقراءة */ }
    }
    emit({
      ok: blocked === 0,
      t: 'بيانات تطبيق المتدرب: اتمسح ' + deleted + ' سجل' +
        (blocked ? ' • ' + blocked + ' سجل مش مسموح بمسحه من القواعد (' + blockedNames.join('، ') + ')' : '')
    });
    /* 3) مستند المتدرب نفسه بيتشال خالص. لو سيبنا مستند موجود، شاشات الكابتن
          بترجع تعمل كاش لملفه من القايمة، فبيظهر تاني في كاش الخطط ولوحة المتابعة. */
    try {
      await api.deleteDoc(api.doc(S.db, 'trainees', tid));
      var gone = await api.getDoc(api.doc(S.db, 'trainees', tid));
      emit({ ok: !gone.exists(), t: gone.exists() ? 'ملف المتدرب في تطبيق المتدرب لسه موجود' : 'ملف المتدرب في تطبيق المتدرب اتمسح' });
    } catch (e) {
      emit({ ok: false, t: 'تعذر مسح ملف المتدرب: ' + ((e && e.code) || 'خطأ') });
    }
  }

  /* ---------- النسخ الاحتياطية المشفرة ---------- */
  var te = new TextEncoder(), td = new TextDecoder();
  var b64 = function (u) { var s = ''; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  var unb64 = function (t) { return Uint8Array.from(atob(t), function (c) { return c.charCodeAt(0); }); };
  async function derive(pass, salt) {
    var m = await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 200000, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function pipe(u8, st) {
    var w = st.writable.getWriter(); w.write(u8); w.close();
    return new Uint8Array(await new Response(st.readable).arrayBuffer());
  }
  async function seal(text, pass) {
    var body = te.encode(text), z = 0;
    if (typeof CompressionStream !== 'undefined') {
      try { body = await pipe(body, new CompressionStream('gzip')); z = 1; } catch (e) { body = te.encode(text); z = 0; }
    }
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    var key = await derive(pass, salt);
    var ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, body));
    return { z: z, salt: b64(salt), iv: b64(iv), data: b64(ct) };
  }
  async function unseal(m, data, pass) {
    var key = await derive(pass, unb64(m.salt));
    var body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(m.iv) }, key, unb64(data)));
    if (m.z) body = await pipe(body, new DecompressionStream('gzip'));
    return td.decode(body);
  }

  function passes(S) {
    var out = [];
    if (S && S.user && S.user.uid) out.push(autoKey(S.user.uid));
    var saved = '';
    try { saved = LS().getItem(BK_PASS) || ''; } catch (e) {}
    if (saved && out.indexOf(saved) < 0) out.push(saved);
    return out;
  }

  async function readParts(S, gen, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var d = await S.api.getDoc(S.api.doc(S.db, COL, 'p_' + gen + '_' + i));
      if (!d.exists()) return null;
      out.push(d.data().d);
    }
    return out.join('');
  }

  async function writeParts(S, gen, sealed) {
    var CH = 600000, parts = [];
    for (var i = 0; i < sealed.data.length; i += CH) parts.push(sealed.data.slice(i, i + CH));
    for (var j = 0; j < parts.length; j++) {
      await S.api.setDoc(S.api.doc(S.db, COL, 'p_' + gen + '_' + j), { d: parts[j], gen: gen, i: j });
    }
    return parts.length;
  }

  async function dropParts(S, gen, n) {
    var lim = (Number(n) || 0) + 3;
    for (var i = 0; i < lim; i++) {
      try { await S.api.deleteDoc(S.api.doc(S.db, COL, 'p_' + gen + '_' + i)); } catch (e) {}
    }
  }

  /* تنضيف حمولة نسخة واحدة: بترجع عدد اللي اتشال */
  function scrubPayload(data, cid, tid, name) {
    var n = 0;
    Object.keys(data || {}).forEach(function (k) {
      /* مفاتيح بتخص رابطه (csh_badges_<tid>، csh_draft_<tid>، csh_chat_<tid> …) */
      if (tid.length >= 6 && k.slice(-(tid.length + 1)) === '_' + tid) { delete data[k]; n++; return; }
      var v = data[k];
      if (v == null) return;
      if (typeof v === 'string') {
        if (v.indexOf(cid) >= 0) { delete data[k]; n++; }   /* نص خام — بيتشال بالكامل */
        return;
      }
      var r = deepScrub(v, cid, tid, name);
      if (r.removed) { n += r.removed; data[k] = r.value; }
    });
    if (name) {
      Object.keys(data || {}).forEach(function (k) {
        if (k === 'csh_audit_v1' && Array.isArray(data[k])) {
          data[k] = data[k].filter(function (r) { return !(r && str(r.label) === name); });
        }
      });
    }
    return n;
  }

  /* نسخة المتدرب من النسخ الاحتياطية: الحالية بتتعاد كتابتها، والقديمة بتتشال */
  async function purgeBackups(S, cid, tid, name, emit) {
    var api = S.api;
    var metaRef = api.doc(S.db, COL, 'meta');
    var ms = await api.getDoc(metaRef);
    if (!ms.exists()) { emit({ ok: true, t: 'مفيش نسخ احتياطية سحابية — مفيش حاجة تتنضف' }); return; }
    var m = ms.data() || {};
    var pws = passes(S);
    if (!pws.length) { emit({ ok: false, t: 'مش قادر أوصل لمفتاح النسخة — مفيش حساب كابتن مسجل' }); return; }

    var oldGens = [];
    if (m.gen) oldGens.push({ gen: m.gen, parts: Number(m.parts) || 0, at: Number(m.updatedAt) || 0, counts: m.counts || null, cur: true, salt: m.salt, iv: m.iv, z: m.z, auto: m.auto === true });
    (Array.isArray(m.keep) ? m.keep : []).forEach(function (k) {
      if (k && k.gen && !oldGens.some(function (x) { return x.gen === k.gen })) {
        oldGens.push({ gen: k.gen, parts: Number(k.parts) || 0, at: Number(k.at) || 0, counts: k.counts || null, pinned: !!k.pinned, salt: k.salt, iv: k.iv, z: k.z, auto: k.auto === true });
      }
    });

    var newMeta = null, scrubbedCount = 0, rewritten = 0;
    /* 1) النسخة الحالية: نقراها ونعيد كتابتها من غير المتدرب */
    if (m.gen) {
      var body = await readParts(S, m.gen, Number(m.parts) || 0);
      var txt = null, used = null;
      for (var p = 0; p < pws.length && txt == null; p++) {
        try { txt = await unseal(m, body, pws[p]); used = pws[p]; } catch (e) {}
      }
      if (txt == null) {
        emit({ ok: false, t: 'النسخة السحابية الحالية مقفولة بمفتاح مش موجود على الجهاز ده — ما اتنضفتش' });
      } else {
        var obj = JSON.parse(txt) || {};
        var n = scrubPayload(obj.data || {}, cid, tid, name);
        scrubbedCount += n;
        if (n) {
          var sealed = await seal(JSON.stringify(obj), used);
          var gen = 'g' + Date.now().toString(36) + 'a';
          var parts = await writeParts(S, gen, sealed);
          /* نقراها تاني ونتأكد قبل ما نلمس القديمة */
          var back = await readParts(S, gen, parts);
          var chk = await unseal({ z: sealed.z, salt: sealed.salt, iv: sealed.iv }, back, used);
          if (chk.indexOf(cid) >= 0) throw new Error('backup-verify-failed');
          newMeta = {
            v: 1, gen: gen, parts: parts, z: sealed.z, salt: sealed.salt, iv: sealed.iv,
            updatedAt: Number(m.updatedAt) || Date.now(), device: m.device, size: sealed.data.length,
            auto: m.auto === true, counts: (window.CSHBkPolicy ? window.CSHBkPolicy.countsOf(obj.data) : null),
            dropNote: 'اتنضف بعد حذف نهائي لمتدرب', keep: []
          };
          rewritten++;
        }
      }
    }
    /* 2) النسخ القديمة: اللي ليها مفاتيحها بتتنضف وتفضل في القايمة (تاريخ سليم مايتمسحش)،
          واللي مالهاش مفاتيح مش قابلة للاسترجاع أصلاً — دي بس اللي بتتشال */
    var removedOld = 0, keptOld = 0, keepNew = [];
    for (var g = 0; g < oldGens.length; g++) {
      var og = oldGens[g];
      if (og.cur) continue;                   /* الحالية بتتعالج فوق */
      var kb = await readParts(S, og.gen, og.parts);
      var kt = null, ku = null;
      if (og.salt && og.iv && kb) {
        for (var q2 = 0; q2 < pws.length && kt == null; q2++) {
          try { kt = await unseal(og, kb, pws[q2]); ku = pws[q2]; } catch (e) {}
        }
      }
      if (kt == null) { await dropParts(S, og.gen, og.parts); removedOld++; continue; }
      var kobj = null;
      try { kobj = JSON.parse(kt) || {}; } catch (e) { kobj = null; }
      if (!kobj) { await dropParts(S, og.gen, og.parts); removedOld++; continue; }
      var kn = scrubPayload(kobj.data || {}, cid, tid, name);
      if (!kn) { keepNew.push(og); keptOld++; continue; }
      var ksealed = await seal(JSON.stringify(kobj), ku);
      var kgen = 'g' + Date.now().toString(36) + 'k' + g;
      var kparts = await writeParts(S, kgen, ksealed);
      var kback = await readParts(S, kgen, kparts);
      var kchk = null;
      try { kchk = await unseal({ z: ksealed.z, salt: ksealed.salt, iv: ksealed.iv }, kback, ku); } catch (e) { kchk = null; }
      if (kchk == null || kchk.indexOf(cid) >= 0) { keepNew.push(og); keptOld++; continue; }
      keepNew.push({ gen: kgen, parts: kparts, at: og.at, counts: og.counts, z: ksealed.z, salt: ksealed.salt, iv: ksealed.iv, auto: og.auto === true, pinned: !!og.pinned });
      await dropParts(S, og.gen, og.parts);
      keptOld++;
    }
    if (newMeta) {
      newMeta.keep = keepNew;
      await api.setDoc(metaRef, newMeta);
      await dropParts(S, m.gen, m.parts);
      emit({ ok: true, t: 'النسخة السحابية الحالية اتعادت كتابتها من غيره (' + scrubbedCount + ' سجل اتشال)' });
    } else {
      try { await api.setDoc(metaRef, { keep: keepNew }, { merge: true }); } catch (e) {}
      emit({ ok: true, t: 'النسخة الحالية مفيهاش أثر ليه' });
    }
    if (keptOld) {
      emit({ ok: true, t: keptOld + ' نسخة قديمة قابلة للاسترجاع اتنضفت وفضلت في القايمة' });
    }
    if (removedOld) {
      emit({ ok: true, t: removedOld + ' نسخة قديمة اتشالت (مش قابلة للاسترجاع — مفاتيح فك تشفيرها مش محفوظة)' });
    }
    /* 3) نسخة صور التقدم المشفرة */
    try {
      var pm = await api.getDoc(api.doc(S.db, COL, PH_META));
      if (pm.exists()) {
        var md = pm.data() || {};
        var pbody = await readParts(S, md.gen, Number(md.parts) || 0);
        var ptxt = null, ppass = null;
        for (var q = 0; q < pws.length && ptxt == null; q++) {
          try { ptxt = await unseal(md, pbody, pws[q]); ppass = pws[q]; } catch (e) {}
        }
        if (ptxt == null) {
          emit({ ok: false, t: 'نسخة صور التقدم مقفولة بمفتاح مش موجود — ما اتنضفتش' });
        } else {
          var parr = JSON.parse(ptxt) || [];
          var keepP = parr.filter(function (x) { return !(x && str(x.clientId) === cid); });
          var pn = parr.length - keepP.length;
          if (pn) {
            var psealed = await seal(JSON.stringify(keepP), ppass);
            var pgen = 'pg' + Date.now().toString(36);
            var pparts = [];
            for (var ii = 0; ii < psealed.data.length; ii += 600000) pparts.push(psealed.data.slice(ii, ii + 600000));
            for (var jj = 0; jj < pparts.length; jj++) {
              await api.setDoc(api.doc(S.db, COL, 'ph_' + pgen + '_' + jj), { d: pparts[jj], gen: pgen, i: jj });
            }
            await api.setDoc(api.doc(S.db, COL, PH_META), {
              gen: pgen, parts: pparts.length, z: psealed.z, salt: psealed.salt, iv: psealed.iv,
              at: Number(md.at) || Date.now(), size: JSON.stringify(keepP).length, count: keepP.length, prev: null
            });
            for (var kk2 = 0; kk2 < (Number(md.parts) || 0) + 2; kk2++) {
              try { await api.deleteDoc(api.doc(S.db, COL, 'ph_' + md.gen + '_' + kk2)); } catch (e) {}
            }
            if (md.prev && md.prev.gen) {
              for (var kk3 = 0; kk3 < (Number(md.prev.parts) || 0) + 2; kk3++) {
                try { await api.deleteDoc(api.doc(S.db, COL, 'ph_' + md.prev.gen + '_' + kk3)); } catch (e) {}
              }
            }
            emit({ ok: true, t: 'نسخة صور التقدم اتعادت كتابتها (' + pn + ' صورة اتشالت)' });
          } else {
            emit({ ok: true, t: 'مفيش صور ليه في نسخة الصور' });
          }
        }
      }
    } catch (e) {
      emit({ ok: false, t: 'نسخة صور التقدم: ' + ((e && e.code) || (e && e.message) || 'خطأ') });
    }

    /* 3) كنس أخير: أي جيل قديم لسه موجود (حتى اللي مش مسجل في الميتا) بيتشال،
          عشان مايفضلش أي بلوك مشفّر فيه بيانات المتدرب. الجيل الحالي بس هو اللي بيفضل. */
    try {
      var keepP = newMeta ? newMeta.gen : m.gen;
      var keepPh = null;
      try {
        var pmx = await api.getDoc(api.doc(S.db, COL, PH_META));
        if (pmx.exists()) keepPh = (pmx.data() || {}).gen;
      } catch (e2) {}
      var all = await api.getDocs(api.collection(S.db, COL));
      var kills = [], errs = 0;
      all.forEach(function (d) {
        var id = d.id;
        if (id.indexOf('p_') === 0) {
          var g1 = id.slice(2, id.lastIndexOf('_'));
          if (g1 !== keepP) kills.push(id);
        } else if (id.indexOf('ph_') === 0 && id !== PH_META) {
          var g2 = id.slice(3, id.lastIndexOf('_'));
          if (g2 !== keepPh) kills.push(id);
        } else if (id.indexOf('err_') === 0) {
          /* سجلات أخطاء التطبيق ممكن يكون فيها اسمه أو معرّفه جوه نص الخطأ */
          var txt2 = '';
          try { txt2 = JSON.stringify(d.data() || {}); } catch (e) {}
          if (txt2.indexOf(cid) >= 0 || (name && txt2.indexOf(name) >= 0)) { kills.push(id); errs++; }
        }
      });
      for (var z = 0; z < kills.length; z++) { try { await api.deleteDoc(api.doc(S.db, COL, kills[z])); } catch (e3) {} }
      if (kills.length) emit({ ok: true, t: 'اتشال ' + kills.length + ' بلوك نسخة قديمة متبقي' + (errs ? ' (منهم ' + errs + ' سجل خطأ فيه اسمه)' : '') });
    } catch (e) {
      emit({ ok: false, t: 'كنس النسخ القديمة: ' + ((e && e.code) || 'خطأ') });
    }
  }

  /* ---------- التحقق بعد المسح ---------- */
  async function verify(S, cid, tid, name) {
    var bad = [];
    /* الجهاز */
    allKeys().forEach(function (k) {
      if (KEEP[k]) return;
      var raw; try { raw = LS().getItem(k); } catch (e) { return; }
      if (!raw) return;
      if (raw.indexOf(cid) >= 0 && k !== TOMB && k !== TRASH) {
        /* المفاتيح اللي فيها المعرّف لازم تكون شواهد أو سجل حذف */
        bad.push('الجهاز: ' + k);
      }
    });
    if (!S) { bad.push('مش قادر أتحقق من السحابة (مفيش حساب)'); return bad; }
    /* مستند المتدرب */
    try {
      var dc = await S.api.getDoc(S.api.doc(S.db, COL, CL_PREFIX + cid));
      if (dc.exists()) {
        var dv = dc.data() || {};
        if (dv.name || dv.phone || !dv.deleted) bad.push('السحابة: مستند المتدرب لسه فيه بيانات');
      }
    } catch (e) { bad.push('السحابة: تعذر التحقق من مستند المتدرب'); }
    /* النسخة الحالية */
    try {
      var ms = await S.api.getDoc(S.api.doc(S.db, COL, 'meta'));
      if (ms.exists()) {
        var m = ms.data(), body = await readParts(S, m.gen, Number(m.parts) || 0), txt = null;
        var pws = passes(S);
        for (var i = 0; i < pws.length && txt == null; i++) {
          try { txt = await unseal(m, body, pws[i]); } catch (e) {}
        }
        if (txt) {
          var dd = {};
          try { dd = JSON.parse(txt).data || {}; } catch (e) {}
          var cl2 = Array.isArray(dd.csh_clients_v1) ? dd.csh_clients_v1 : [];
          for (var z4 = 0; z4 < cl2.length; z4++) {
            if (cl2[z4] && str(cl2[z4].id) === cid) { bad.push('النسخة السحابية الحالية: ملف المتدرب لسه موجود'); break; }
          }
        }
      }
    } catch (e) { bad.push('النسخة السحابية: تعذر التحقق'); }
    /* نسخة صور التقدم */
    try {
      var pm = await S.api.getDoc(S.api.doc(S.db, COL, PH_META));
      if (pm.exists()) {
        var md = pm.data(), pb = await readParts(S, md.gen, Number(md.parts) || 0), ptxt = null;
        var ppw = passes(S);
        for (var q = 0; q < ppw.length && ptxt == null; q++) {
          try { ptxt = await unseal(md, pb, ppw[q]); } catch (e) {}
        }
        if (ptxt && ptxt.indexOf(cid) >= 0) bad.push('نسخة صور التقدم: لسه فيه أثر');
      }
    } catch (e) {}
    /* أي بلوك نسخة قديم متبقي */
    try {
      var all = await S.api.getDocs(S.api.collection(S.db, COL));
      var keepG = null, keepPh = null, keepGens = {};
      try {
        var mx = await S.api.getDoc(S.api.doc(S.db, COL, 'meta'));
        if (mx.exists()) {
          var mm = mx.data() || {};
          keepG = mm.gen;
          if (keepG) keepGens[String(keepG)] = 1;
          (Array.isArray(mm.keep) ? mm.keep : []).forEach(function (k) { if (k && k.gen) keepGens[String(k.gen)] = 1; });
        }
        var px = await S.api.getDoc(S.api.doc(S.db, COL, PH_META));
        if (px.exists()) keepPh = (px.data() || {}).gen;
      } catch (e) {}
      var left = 0, errLeft = 0;
      all.forEach(function (d) {
        var id = d.id;
        if (id.indexOf('p_') === 0 && !keepGens[id.slice(2, id.lastIndexOf('_'))]) left++;
        if (id.indexOf('ph_') === 0 && id !== PH_META && id.slice(3, id.lastIndexOf('_')) !== keepPh) left++;
        if (id.indexOf('err_') === 0) {
          var t3 = ''; try { t3 = JSON.stringify(d.data() || {}); } catch (e) {}
          if (t3.indexOf(cid) >= 0 || (name && t3.indexOf(name) >= 0)) errLeft++;
        }
      });
      if (left) bad.push('السحابة: ' + left + ' بلوك نسخة قديم لسه موجود');
      if (errLeft) bad.push('السحابة: ' + errLeft + ' سجل خطأ فيه اسمه');
    } catch (e) {}
    /* بيانات تطبيق المتدرب */
    if (tid) {
      try {
        var d = await S.api.getDoc(S.api.doc(S.db, 'trainees', tid));
        if (d.exists()) bad.push('تطبيق المتدرب: ملفه لسه موجود');
      } catch (e) {}
    }
    return bad;
  }

  /* ---------- المرآة coachData/{uid} ---------- */
  async function purgeMirror(S, cid, tid, name) {
    /* الكتابة المحلية بتعمل المزامنة لوحدها، بس بنستدعيها بصراحة ونستنى */
    try {
      if (window.CSH_SYNC && window.CSH_SYNC.push) await window.CSH_SYNC.push();
    } catch (e) {}
    try {
      var d = await S.api.getDoc(S.api.doc(S.db, 'coachData', S.user.uid));
      if (!d.exists()) return { ok: true, t: 'مرآة الجهاز فاضية' };
      var stores = (d.data() || {}).stores || {};
      var hit = [];
      for (var k in stores) {
        var pack = stores[k];
        if (!pack || !pack.b64) continue;
        try {
          var bin = atob(pack.b64), arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          var st = new Blob([arr]).stream().pipeThrough(new DecompressionStream('gzip'));
          var txt = await new Response(st).text();
          if (txt.indexOf(cid) >= 0) hit.push(k);
        } catch (e) {}
      }
      if (!hit.length) return { ok: true, t: 'مرآة السحابة اتنضفت' };
      return { ok: false, t: 'مرآة السحابة لسه فيها أثر في: ' + hit.join('، ') };
    } catch (e) {
      return { ok: false, t: 'مرآة السحابة: ' + ((e && e.code) || 'تعذر التحقق') };
    }
  }

  /* ---------- المسح الكامل ---------- */
  async function run(cid, item, onStep) {
    cid = str(cid);
    var name = str(item && item.name);
    var steps = [];
    function step(ok, t) { steps.push({ ok: !!ok, t: t }); try { onStep && onStep(steps[steps.length - 1]); } catch (e) {} }

    try { window.__cshPurgeLock = true; } catch (e) {}
    var S = await ctx();
    var tid = '';
    try { var lk = jget('csh_online_links_v1', {}) || {}; if (lk[cid] && lk[cid].tid) tid = str(lk[cid].tid); } catch (e) {}
    if (!tid) { try { var tb = jget(TOMB, {}) || {}; if (tb[cid] && tb[cid].tid) tid = str(tb[cid].tid); } catch (e) {} }
    var ids = cloudIdsFor(cid);

    /* 1) السحابة: مستند المتدرب وصوره وبرامجه */
    if (!S) {
      step(false, 'مفيش حساب كابتن مسجل — السحابة والنسخ ما اتنضفوش');
    } else {
      try {
        /* بنستبدل المستند كله بشاهد حذف بمعرّف بس: الاسم والرقم والملاحظات والصورة بيختفوا،
           والشاهد بيمنع أي جهاز قديم يرفع المتدرب تاني في أول مزامنة. */
        await S.api.setDoc(S.api.doc(S.db, COL, CL_PREFIX + cid),
          { kind: 'client', ownerUid: S.user.uid, deleted: true, purged: true, deletedAt: Date.now() });
        var d0 = await S.api.getDoc(S.api.doc(S.db, COL, CL_PREFIX + cid));
        var dd = d0.exists() ? (d0.data() || {}) : {};
        var okDoc = !d0.exists() || (!dd.name && !dd.phone && dd.purged === true);
        step(okDoc, okDoc ? 'مستند المتدرب على السحابة اتفشّى (شاهد حذف بمعرّف بس)' : 'مستند المتدرب لسه فيه بيانات');
      } catch (e) {
        step(false, 'مستند المتدرب: ' + ((e && e.code) || 'خطأ'));
      }
      var ph = 0, pr = 0;
      for (var i = 0; i < ids.photos.length; i++) {
        try { await deleteDoc(S, COL + '/' + PH_PREFIX + ids.photos[i]); ph++; } catch (e) {}
      }
      for (var j = 0; j < ids.progs.length; j++) {
        try { await deleteDoc(S, COL + '/' + PR_PREFIX + ids.progs[j]); pr++; } catch (e) {}
      }
      if (ids.photos.length || ids.progs.length) {
        step(true, 'على السحابة: ' + ph + ' صورة و' + pr + ' برنامج اتمسحوا');
      }
      await purgeTraineeCloud(S, tid, function (x) { step(x.ok, x.t); });
    }

    /* 2) النسخ الاحتياطية */
    if (S) {
      try { await purgeBackups(S, cid, tid, name, function (x) { step(x.ok, x.t); }); }
      catch (e) { step(false, 'النسخ الاحتياطية: ' + ((e && e.message) || 'خطأ')); }
    }

    /* 3) الجهاز */
    var loc = purgeLocal(cid, tid, name);
    step(true, 'الجهاز: ' + loc.removed + ' سجل اتمسح من ' + loc.keys.length + ' مكان');

    /* 4) سلة المحذوفات */
    try {
      var rows = (window.cshPruneTrash ? window.cshPruneTrash() : jget(TRASH, [])) || [];
      var out = rows.filter(function (r) { return !(r && r.item && str(r.item.id) === cid); });
      if (window.cshWriteList) window.cshWriteList(TRASH, out); else jset(TRASH, out);
      step(true, 'اتشال من سلة المحذوفات');
    } catch (e) {}

    /* 5) مرآة السحابة (coachData) */
    if (S) {
      var mir = await purgeMirror(S, cid, tid, name);
      step(mir.ok, mir.t);
    }

    /* 6) التحقق */
    var bad = await verify(S, cid, tid, name);
    step(bad.length === 0, bad.length ? 'لسه فيه أثر: ' + bad.join(' • ') : 'التحقق: مفيش أي أثر في أي مكان');

    /* 7) سجل التغييرات */
    try {
      if (window.cshRecord) window.cshRecord('purge', 'trainee', { id: cid, name: name }, 'حذف نهائي لمتدرب');
    } catch (e) {}
    try { if (window.renderClients) window.renderClients(); } catch (e) {}
    try { if (window.refreshClientSelectors) window.refreshClientSelectors(); } catch (e) {}
    try { if (window.cshOpenTrash) window.cshOpenTrash(); } catch (e) {}

    try { window.__cshPurgeLock = false; } catch (e) {}
    return { ok: bad.length === 0, steps: steps, leftovers: bad, local: loc, name: name, id: cid };
  }

  /* ---------- الواجهة ---------- */
  var CSS = '' +
    '.cshpu-mask{position:fixed;inset:0;background:#0009;z-index:20000;display:flex;align-items:flex-end;justify-content:center;padding:0}' +
    '@media(min-width:640px){.cshpu-mask{align-items:center;padding:20px}}' +
    '.cshpu-sheet{background:#fffaf1;color:#3b2108;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px 16px 20px;font:14px Cairo,system-ui,sans-serif;direction:rtl;box-shadow:0 -8px 40px #0004}' +
    '@media(min-width:640px){.cshpu-sheet{border-radius:20px}}' +
    '.cshpu-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}' +
    '.cshpu-h h3{margin:0;font-size:17px}' +
    '.cshpu-x{border:0;background:#f0e3cd;color:#7a5a24;width:32px;height:32px;border-radius:50%;font-size:19px;line-height:1;cursor:pointer}' +
    '.cshpu-warn{background:#fdeceb;border:1px solid #e6a9a4;color:#9b2c22;border-radius:12px;padding:9px 11px;font-weight:700;font-size:12.5px;margin:8px 0}' +
    '.cshpu-list{list-style:none;margin:8px 0;padding:0;display:grid;gap:5px}' +
    '.cshpu-list li{display:flex;justify-content:space-between;gap:8px;background:#fbf6ea;border:1px solid #efe4cf;border-radius:10px;padding:7px 10px;font-size:12.5px}' +
    '.cshpu-list li b{color:#8a4a12}' +
    '.cshpu-in{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d9c3a0;border-radius:12px;background:#fff;color:#3b2108;font:inherit;margin-top:6px}' +
    '.cshpu-lbl{font-size:12.5px;font-weight:700;margin-top:12px;display:block}' +
    '.cshpu-acts{display:flex;gap:8px;margin-top:14px}' +
    '.cshpu-btn{flex:1;border:1px solid #d9c3a0;background:#fff;color:#5a4222;border-radius:12px;padding:11px;font:700 13.5px Cairo,system-ui;cursor:pointer}' +
    '.cshpu-btn.go{background:#9b2c22;border-color:#9b2c22;color:#fff}' +
    '.cshpu-btn:disabled{opacity:.45;cursor:not-allowed}' +
    '.cshpu-steps{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px;font-size:12.5px}' +
    '.cshpu-steps li{display:flex;gap:7px;align-items:flex-start;background:#fbf6ea;border-radius:9px;padding:6px 9px}' +
    '.cshpu-steps li.no{background:#fdeceb;color:#9b2c22}' +
    '.cshpu-note{font-size:11.5px;color:#8a7b5f;line-height:1.6;margin-top:8px}';

  function css() {
    if (document.getElementById('cshpu-css')) return;
    var s = document.createElement('style'); s.id = 'cshpu-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function close() {
    var d = document.getElementById('cshpuModal');
    if (d && d.parentNode) d.parentNode.removeChild(d);
  }

  function open(entry) {
    if (entry && entry.entity === 'program') return openProgram(entry);
    var item = entry && entry.item ? entry.item : entry;
    if (!item || item.id == null) { say('مش لاقي بيانات المتدرب في السلة'); return; }
    var cid = str(item.id);
    var p = preview(cid, item);
    css();
    /* سلة المحذوفات نفسها بتتشال من ورا شاشة التأكيد (كانت بتغطيها) */
    try { if (window.cshClosePanel) window.cshClosePanel(); } catch (e) {}
    close();
    var rows = [];
    function row(lbl, n) { if (n) rows.push('<li><span>' + esc(lbl) + '</span><b>' + n + '</b></li>'); }
    row('سجلات تمرين وأكل وعادات', p.logs + p.habits);
    row('قياسات وأوزان', p.meas);
    row('حضور', p.att);
    row('مدفوعات', p.pays);
    row('برامج باسمه', p.progs);
    row('صور تقدم', p.photos);
    row('جاهزية وألم وجدول', p.ready + p.pain + p.sched);
    row('نظام غذائي وتغذية وأهداف', p.diet + p.nutrition + p.goals);
    row('ردود ورسايل محفوظة', p.replies);
    if (p.hasLink) rows.push('<li><span>رابطه في تطبيق المتدرب + سجلاته هناك</span><b>موجود</b></li>');
    if (!rows.length) rows.push('<li><span>مفيش سجلات محفوظة على الجهاز</span><b>0</b></li>');

    var d = document.createElement('div');
    d.id = 'cshpuModal'; d.className = 'cshpu-mask';
    d.innerHTML = '<div class="cshpu-sheet" role="dialog" aria-modal="true" aria-label="حذف نهائي">' +
      '<div class="cshpu-h"><h3>حذف نهائي — ' + esc(p.name || 'متدرب') + '</h3><button class="cshpu-x" type="button" data-pu-x>×</button></div>' +
      '<div class="cshpu-warn">ده مسح نهائي: من السحابة، ومن كل النسخ الاحتياطية، ومن الجهاز. مش بيرجع تاني ومفيش استعادة.</div>' +
      '<div style="font-size:12.5px;font-weight:700;margin:6px 0">هيتشال:</div>' +
      '<ul class="cshpu-list">' + rows.join('') + '</ul>' +
      '<label class="cshpu-lbl" for="cshpuName">اكتب اسم المتدرب «' + esc(p.name) + '» لتأكيد الحذف</label>' +
      '<input class="cshpu-in" id="cshpuName" autocomplete="off" placeholder="' + esc(p.name) + '">' +
      '<div class="cshpu-acts"><button class="cshpu-btn" type="button" data-pu-x>إلغاء</button>' +
      '<button class="cshpu-btn go" type="button" data-pu-go disabled>حذف نهائي</button></div>' +
      '<div id="cshpuProg"></div>' +
      '<div class="cshpu-note">النسخ الاحتياطية القديمة (اللي مفاتيح فك تشفيرها مش محفوظة) بتتشال بالكامل عشان يختفي منها. الشاهد اللي بيمنع رجوعه من جهاز قديم بيفضل بمعرّف بس من غير أي بيانات.</div>' +
      '</div>';
    document.body.appendChild(d);

    var input = d.querySelector('#cshpuName'), go = d.querySelector('[data-pu-go]');
    function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
    input.addEventListener('input', function () {
      go.disabled = norm(input.value) !== norm(p.name);
    });
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-pu-x]')) { close(); return; }
      if (e.target.closest('[data-pu-go]')) {
        if (go.disabled) return;
        go.disabled = true; input.disabled = true;
        go.textContent = 'بيمسح…';
        var prog = d.querySelector('#cshpuProg');
        prog.innerHTML = '<ul class="cshpu-steps" id="cshpuSteps"></ul>';
        var list = d.querySelector('#cshpuSteps');
        run(cid, item, function (s) {
          var li = document.createElement('li');
          if (!s.ok) li.className = 'no';
          li.innerHTML = '<span>' + (s.ok ? '✓' : '✕') + '</span><span>' + esc(s.t) + '</span>';
          list.appendChild(li);
          try { list.scrollIntoView({ block: 'nearest' }); } catch (e2) {}
        }).then(function (res) {
          go.textContent = res.ok ? 'اتمسح' : 'خلص مع ملاحظات';
          var end = document.createElement('div');
          end.className = res.ok ? 'cshpu-warn' : 'cshpu-warn';
          end.style.background = res.ok ? '#eef7f0' : '#fdeceb';
          end.style.borderColor = res.ok ? '#a9d3b4' : '#e6a9a4';
          end.style.color = res.ok ? '#1f6b32' : '#9b2c22';
          end.textContent = res.ok
            ? 'تم الحذف النهائي — مفيش أي أثر في السحابة ولا في النسخ ولا على الجهاز.'
            : 'الحذف خلص، بس فيه حاجات محتاجة انتباه (فوق).';
          d.querySelector('.cshpu-sheet').appendChild(end);
          var b = document.createElement('button');
          b.className = 'cshpu-btn'; b.type = 'button'; b.textContent = 'تمام';
          b.style.marginTop = '10px';
          b.addEventListener('click', close);
          d.querySelector('.cshpu-sheet').appendChild(b);
          try { if (window.cshOpenTrash) window.cshOpenTrash(); } catch (e3) {}
          try { if (window.renderClients) window.renderClients(); } catch (e4) {}
        }).catch(function (e) {
          go.textContent = 'حذف نهائي';
          var end = document.createElement('div');
          end.className = 'cshpu-warn';
          end.textContent = 'وقفت في النص: ' + ((e && e.message) || 'خطأ') + ' — جرّب تاني.';
          d.querySelector('.cshpu-sheet').appendChild(end);
          go.disabled = false; input.disabled = false;
        });
      }
    });
  }


  /* ================= الحذف النهائي لبرنامج =================
     نفس فكرة المتدرب: برنامج في السلة بيتشال من السحابة (pr_) ومن النسخ الاحتياطية
     ومن الجهاز، وبيتسجل شاهد حذف عشان مايرجعش من السحابة في أول سحب. */

  function previewProgram(pid, item) {
    pid = str(pid);
    var progs = jget('coachShshtawyPrograms', []) || [];
    var row = null;
    for (var i = 0; i < progs.length; i++) { if (progs[i] && str(progs[i].id) === pid) { row = progs[i]; break; } }
    var name = str((row && row.name) || (item && item.name));
    var items = (row && Array.isArray(row.items)) ? row.items.length : 0;
    var clientId = row ? str(row.clientId) : '';
    var cname = '';
    if (clientId) {
      var cl = jget('csh_clients_v1', []) || [];
      for (var j = 0; j < cl.length; j++) { if (cl[j] && str(cl[j].id) === clientId) { cname = str(cl[j].name); break; } }
    }
    return { id: pid, name: name, items: items, clientId: clientId, clientName: cname };
  }

  /* تنضيف البرنامج من حمولة نسخة واحدة */
  function scrubProgramPayload(data, pid, name) {
    var n = 0;
    function txt(o) { try { return JSON.stringify(o); } catch (e) { return ''; } }
    Object.keys(data || {}).forEach(function (k) {
      var v = data[k];
      if (v && !Array.isArray(v) && typeof v === 'object' && Object.prototype.hasOwnProperty.call(v, pid)) {
        /* شواهد الحذف (csh_prog_del_v1 وغيره) مفتاحها معرّف البرنامج — بتتشال من النسخة */
        delete v[pid]; n++;
        return;
      }
      if (!Array.isArray(v)) return;
      var out = [];
      for (var i = 0; i < v.length; i++) {
        var x = v[i];
        var drop = false;
        if (x && typeof x === 'object' && str(x.id) === pid) drop = true;
        if (!drop && k === 'coachShshtawyPrograms' && name && x && typeof x === 'object' && txt(x).indexOf(name) >= 0) drop = true;
        if (drop) n++; else out.push(x);
      }
      data[k] = out;
    });
    return n;
  }

  /* إعادة كتابة النسخة الحالية بعد تنضيفها + كنس أي جيل قديم */
  async function rewriteCurrentGen(S, scrubFn, note, emit) {
    var api = S.api;
    var metaRef = api.doc(S.db, COL, 'meta');
    var ms = await api.getDoc(metaRef);
    if (!ms.exists()) { emit({ ok: true, t: 'مفيش نسخ احتياطية سحابية — مفيش حاجة تتنضف' }); return; }
    var m = ms.data() || {};
    var pws = passes(S);
    if (!pws.length) { emit({ ok: false, t: 'مش قادر أوصل لمفتاح النسخة — مفيش حساب كابتن مسجل' }); return; }
    var body = await readParts(S, m.gen, Number(m.parts) || 0);
    var txt = null, used = null;
    for (var p = 0; p < pws.length && txt == null; p++) {
      try { txt = await unseal(m, body, pws[p]); used = pws[p]; } catch (e) {}
    }
    if (txt == null) { emit({ ok: false, t: 'النسخة السحابية الحالية مقفولة بمفتاح مش موجود — ما اتنضفتش' }); return; }
    var obj = JSON.parse(txt) || {};
    var n = scrubFn(obj.data || {});
    if (!n) { emit({ ok: true, t: 'النسخة الحالية مفيهوش' }); }
    else {
      var sealed = await seal(JSON.stringify(obj), used);
      var gen = 'g' + Date.now().toString(36) + 'b';
      var parts = await writeParts(S, gen, sealed);
      var back = await readParts(S, gen, parts);
      var chk = await unseal({ z: sealed.z, salt: sealed.salt, iv: sealed.iv }, back, used);
      if (scrubFn(JSON.parse(chk).data || {}) !== 0) throw new Error('backup-verify-failed');
      await api.setDoc(metaRef, {
        v: 1, gen: gen, parts: parts, z: sealed.z, salt: sealed.salt, iv: sealed.iv,
        updatedAt: Number(m.updatedAt) || Date.now(), device: m.device, size: sealed.data.length,
        auto: m.auto === true, counts: (window.CSHBkPolicy ? window.CSHBkPolicy.countsOf(obj.data) : null),
        dropNote: note, keep: (Array.isArray(m.keep) ? m.keep : [])
      });
      await dropParts(S, m.gen, m.parts);
      emit({ ok: true, t: 'النسخة السحابية الحالية اتعادت كتابتها (' + n + ' سجل اتشال)' });
    }
    /* النسخ القديمة: اللي مفيهاش مفاتيحها مش قابلة للاسترجاع — تتمسح.
       واللي فيها مفاتيحها بتتنضف هي كمان وبتفضل في القايمة (مايتحذفش تاريخ سليم). */
    try {
      var mx = await api.getDoc(metaRef);
      var m2 = mx.exists() ? (mx.data() || {}) : {};
      var keepIn = Array.isArray(m2.keep) ? m2.keep.slice() : [];
      var keepOut = [], killed = 0, cleaned = 0;
      for (var ki = 0; ki < keepIn.length; ki++) {
        var k = keepIn[ki] || {};
        if (!k.gen || String(k.gen) === String(m2.gen)) continue;
        var kparts = Number(k.parts) || 0;
        var kbody = await readParts(S, k.gen, kparts);
        var ktxt = null, kused = null;
        if (k.salt && k.iv && kbody) {
          for (var kp = 0; kp < pws.length && ktxt == null; kp++) {
            try { ktxt = await unseal(k, kbody, pws[kp]); kused = pws[kp]; } catch (e) {}
          }
        }
        if (ktxt == null) {
          await dropParts(S, k.gen, kparts);
          killed++;
          continue;
        }
        var kobj = null;
        try { kobj = JSON.parse(ktxt) || {}; } catch (e) { kobj = null; }
        if (!kobj) { keepOut.push(k); continue; }
        var kn = scrubFn(kobj.data || {});
        if (!kn) { keepOut.push(k); continue; }
        var ksealed = await seal(JSON.stringify(kobj), kused);
        var kgen = 'g' + Date.now().toString(36) + 'k' + ki;
        var kpartsN = await writeParts(S, kgen, ksealed);
        var kback = await readParts(S, kgen, kpartsN);
        var kchk = null;
        try { kchk = await unseal({ z: ksealed.z, salt: ksealed.salt, iv: ksealed.iv }, kback, kused); } catch (e) { kchk = null; }
        if (kchk == null || scrubFn((JSON.parse(kchk) || {}).data || {}) !== 0) { keepOut.push(k); continue; }
        keepOut.push({ gen: kgen, parts: kpartsN, at: Number(k.at) || 0, counts: k.counts || null,
          z: ksealed.z, salt: ksealed.salt, iv: ksealed.iv, auto: k.auto === true, pinned: !!k.pinned });
        await dropParts(S, k.gen, kparts);
        cleaned++;
      }
      /* كنس أجزاء يتيمة لأجيال مش في القايمة ولا الجيل الحالي */
      var liveGen = {};
      if (m2.gen) liveGen[String(m2.gen)] = 1;
      keepOut.forEach(function (e) { liveGen[String(e.gen)] = 1; });
      var all = await api.getDocs(api.collection(S.db, COL));
      var ids = [];
      all.forEach(function (d) { ids.push(d.id); });
      for (var i = 0; i < ids.length; i++) {
        var id = ids[i];
        if (id.indexOf('p_') !== 0) continue;
        var gid = id.slice(2, id.lastIndexOf('_'));
        if (!liveGen[gid]) { try { await api.deleteDoc(api.doc(S.db, COL, id)); killed++; } catch (e) {} }
      }
      await api.setDoc(metaRef, { keep: keepOut }, { merge: true });
      if (cleaned) emit({ ok: true, t: 'اتنضفت ' + cleaned + ' نسخة قديمة قابلة للاسترجاع' });
      if (killed) emit({ ok: true, t: 'اتشالت ' + killed + ' نسخة قديمة مش قابلة للاسترجاع' });
    } catch (e) {}
  }

  async function runProgram(pid, item, onStep) {
    pid = str(pid);
    var p = previewProgram(pid, item);
    var name = p.name;
    var steps = [];
    function step(ok, t) { steps.push({ ok: !!ok, t: t }); try { onStep && onStep(steps[steps.length - 1]); } catch (e) {} }
    try { window.__cshPurgeLock = true; } catch (e) {}
    var S = await ctx();
    if (!S) {
      step(false, 'مفيش حساب كابتن مسجل — السحابة والنسخ ما اتنضفوش');
    } else {
      try {
        await S.api.deleteDoc(S.api.doc(S.db, COL, PR_PREFIX + pid));
        var d = await S.api.getDoc(S.api.doc(S.db, COL, PR_PREFIX + pid));
        step(!d.exists(), d.exists() ? 'نسخة البرنامج على السحابة لسه موجودة' : 'نسخة البرنامج على السحابة اتمسحت');
      } catch (e) { step(false, 'نسخة البرنامج على السحابة: ' + ((e && e.code) || 'خطأ')); }
      try {
        await rewriteCurrentGen(S, function (data) { return scrubProgramPayload(data, pid, name); }, 'اتنضف بعد حذف نهائي لبرنامج', function (x) { step(x && x.ok, (x && x.t) || 'النسخ الاحتياطية: تم'); });
      } catch (e) { step(false, 'النسخ الاحتياطية: ' + ((e && e.message) || 'خطأ')); }
    }
    var n = 0;
    try {
      var list = jget('coachShshtawyPrograms', []) || [];
      var keep = list.filter(function (x) { return !(x && str(x.id) === pid); });
      n = list.length - keep.length;
      jset('coachShshtawyPrograms', keep);
    } catch (e) {}
    try { var del = jget('csh_prog_del_v1', {}) || {}; del[pid] = Date.now(); jset('csh_prog_del_v1', del); } catch (e) {}
    try { var dp = jget('csh_deleted_programs_v1', {}) || {}; dp[pid] = Date.now(); jset('csh_deleted_programs_v1', dp); } catch (e) {}
    step(true, 'الجهاز: البرنامج اتمسح (' + n + ' سجل)');
    try {
      var rows = (window.cshPruneTrash ? window.cshPruneTrash() : jget(TRASH, [])) || [];
      var out = rows.filter(function (r) { return !(r && r.item && str(r.item.id) === pid); });
      if (window.cshWriteList) window.cshWriteList(TRASH, out); else jset(TRASH, out);
      step(true, 'اتشال من سلة المحذوفات');
    } catch (e) {}
    /* التحقق */
    var bad = [];
    if (S) {
      try {
        var d2 = await S.api.getDoc(S.api.doc(S.db, COL, PR_PREFIX + pid));
        if (d2.exists()) bad.push('السحابة: نسخة البرنامج لسه موجودة');
      } catch (e) {}
      try {
        var mx2 = await S.api.getDoc(S.api.doc(S.db, COL, 'meta'));
        if (mx2.exists()) {
          var md2 = mx2.data();
          var b2 = await readParts(S, md2.gen, Number(md2.parts) || 0);
          var t2 = null;
          var pw2 = passes(S);
          for (var q = 0; q < pw2.length && t2 == null; q++) { try { t2 = await unseal(md2, b2, pw2[q]); } catch (e) {} }
          if (t2) {
            /* بنقارن المحتوى الحقيقي: وجود البرنامج نفسه في القايمة، مش مجرد معرّفه
               (شاهد الحذف csh_prog_del_v1 بيحمل المعرّف عمدًا عشان مايرجعش) */
            var d2 = {};
            try { d2 = JSON.parse(t2).data || {}; } catch (e) {}
            var arr2 = Array.isArray(d2.coachShshtawyPrograms) ? d2.coachShshtawyPrograms : [];
            for (var z3 = 0; z3 < arr2.length; z3++) {
              if (arr2[z3] && str(arr2[z3].id) === pid) { bad.push('النسخة السحابية الحالية: البرنامج لسه موجود'); break; }
            }
          }
        }
      } catch (e) {}
    }
    try {
      var l2 = jget('coachShshtawyPrograms', []) || [];
      if (l2.some(function (x) { return x && str(x.id) === pid; })) bad.push('الجهاز: البرنامج لسه موجود');
    } catch (e) {}
    step(bad.length === 0, bad.length ? 'لسه فيه أثر: ' + bad.join(' • ') : 'التحقق: مفيش أي أثر في أي مكان');
    try { if (window.cshRecord) window.cshRecord('purge', 'program', { id: pid, name: name }, 'حذف نهائي لبرنامج'); } catch (e) {}
    try { if (window.renderSaved) window.renderSaved(); } catch (e) {}
    try { if (window.cshOpenTrash) window.cshOpenTrash(); } catch (e) {}
    try { window.__cshPurgeLock = false; } catch (e) {}
    return { ok: bad.length === 0, steps: steps, leftovers: bad, name: name, id: pid, kind: 'program' };
  }

  function openProgram(entry) {
    var item = entry && entry.item ? entry.item : entry;
    var pid = str(item && item.id);
    var p = previewProgram(pid, item);
    css();
    try { if (window.cshClosePanel) window.cshClosePanel(); } catch (e) {}
    close();
    var rows = [];
    rows.push('<li><span>نسخة البرنامج على السحابة</span><b>هتتمسح</b></li>');
    if (p.items) rows.push('<li><span>تمارينه</span><b>' + p.items + '</b></li>');
    if (p.clientName) rows.push('<li><span>مربوط بالمتدرب</span><b>' + esc(p.clientName) + '</b></li>');
    rows.push('<li><span>نسخة الجهاز + النسخ الاحتياطية</span><b>هتتنضف</b></li>');
    var d = document.createElement('div');
    d.id = 'cshpuModal'; d.className = 'cshpu-mask';
    d.innerHTML = '<div class="cshpu-sheet" role="dialog" aria-modal="true" aria-label="حذف نهائي">' +
      '<div class="cshpu-h"><h3>حذف نهائي — ' + esc(p.name || 'برنامج') + '</h3><button class="cshpu-x" type="button" data-pu-x>×</button></div>' +
      '<div class="cshpu-warn">ده مسح نهائي للبرنامج: من السحابة، ومن النسخ الاحتياطية، ومن الجهاز. مش بيرجع تاني.</div>' +
      '<div style="font-size:12.5px;font-weight:700;margin:6px 0">هيتشال:</div>' +
      '<ul class="cshpu-list">' + rows.join('') + '</ul>' +
      '<label class="cshpu-lbl" for="cshpuName">اكتب اسم البرنامج «' + esc(p.name) + '» لتأكيد الحذف</label>' +
      '<input class="cshpu-in" id="cshpuName" autocomplete="off" placeholder="' + esc(p.name) + '">' +
      '<div class="cshpu-acts"><button class="cshpu-btn" type="button" data-pu-x>إلغاء</button>' +
      '<button class="cshpu-btn go" type="button" data-pu-go disabled>حذف نهائي</button></div>' +
      '<div id="cshpuProg"></div></div>';
    document.body.appendChild(d);
    var input = d.querySelector('#cshpuName'), go = d.querySelector('[data-pu-go]');
    function norm2(x) { return String(x || '').replace(/\s+/g, ' ').trim(); }
    input.addEventListener('input', function () { go.disabled = norm2(input.value) !== norm2(p.name); });
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-pu-x]')) { close(); return; }
      if (!e.target.closest('[data-pu-go]') || go.disabled) return;
      go.disabled = true; input.disabled = true; go.textContent = 'بيمسح…';
      var prog = d.querySelector('#cshpuProg');
      prog.innerHTML = '<ul class="cshpu-steps" id="cshpuSteps"></ul>';
      var list = d.querySelector('#cshpuSteps');
      runProgram(pid, item, function (st) {
        var li = document.createElement('li');
        if (!st.ok) li.className = 'no';
        li.innerHTML = '<span>' + (st.ok ? '✓' : '✕') + '</span><span>' + esc(st.t) + '</span>';
        list.appendChild(li);
      }).then(function (res) {
        go.textContent = res.ok ? 'اتمسح' : 'خلص مع ملاحظات';
        var end = document.createElement('div');
        end.className = 'cshpu-warn';
        end.style.background = res.ok ? '#eef7f0' : '#fdeceb';
        end.style.borderColor = res.ok ? '#a9d3b4' : '#e6a9a4';
        end.style.color = res.ok ? '#1f6b32' : '#9b2c22';
        end.textContent = res.ok ? 'تم الحذف النهائي — مفيش أي أثر في السحابة ولا في النسخ ولا على الجهاز.' : 'الحذف خلص، بس فيه حاجات محتاجة انتباه (فوق).';
        d.querySelector('.cshpu-sheet').appendChild(end);
        var btn = document.createElement('button');
        btn.className = 'cshpu-btn'; btn.type = 'button'; btn.textContent = 'تمام'; btn.style.marginTop = '10px';
        btn.addEventListener('click', close);
        d.querySelector('.cshpu-sheet').appendChild(btn);
        try { if (window.cshOpenTrash) window.cshOpenTrash(); } catch (e3) {}
      }).catch(function (err) {
        go.textContent = 'حذف نهائي'; go.disabled = false; input.disabled = false;
        var end2 = document.createElement('div');
        end2.className = 'cshpu-warn';
        end2.textContent = 'وقفت في النص: ' + ((err && err.message) || 'خطأ');
        d.querySelector('.cshpu-sheet').appendChild(end2);
      });
    });
  }

  /* مسح محلي بس — بينادي عليه أي جهاز لما يشوف شاهد «حذف نهائي» في السحابة،
     عشان النسخ اللي على الأجهزة التانية تتنضف لوحدها */
  function localOnly(cid, name) {
    cid = str(cid);
    var tid = '';
    try { var lk = jget('csh_online_links_v1', {}) || {}; if (lk[cid] && lk[cid].tid) tid = str(lk[cid].tid); } catch (e) {}
    var r = purgeLocal(cid, tid, str(name));
    try { if (window.renderClients) window.renderClients(); } catch (e) {}
    try { if (window.refreshClientSelectors) window.refreshClientSelectors(); } catch (e) {}
    return r;
  }

  window.CSHPurge = { open: open, run: run, runProgram: runProgram, preview: preview, previewProgram: previewProgram, scrubValue: scrubValue, localOnly: localOnly };
})();
