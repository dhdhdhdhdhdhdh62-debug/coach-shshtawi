/* ===== سياسة النسخ الاحتياطي السحابي =====
   المشكلة القديمة: كل نسخة جديدة كانت بتاخد مكان اللي قبلها (أو تتمسح بعد ٧ أيام)،
   فلو البيانات اتخربت وحصلت نسخة جديدة، النسخة الكويسة الأخيرة بتضيع.

   السياسة الجديدة:
   1) آخر ٧ نسخ بتتحفظ كلها. النسخة الجديدة بتمسح الأقدم بس لما يكون فيه ٧ قبلها.
   2) نسخة واحدة لكل شهر ميلادي بتتحفظ للأبد (أحدث نسخة في الشهر).
   3) نسخة عدد المتدربين أو الخطط فيها صفر = مرفوضة.
   4) نسخة عددها أقل من النسخة اللي قبلها = مرفوضة (النسخ التلقائي)،
      والنسخ اليدوي بيسأل الكابتن قبل ما يكمل.

   الدوال هنا نقيّة (مفيش Firestore ولا localStorage) عشان تتختبر لوحدها.
   بتستخدمها index.html و data-safety-v7.js عشان السياسة تبقى واحدة في المكانين.
*/
(function () {
  'use strict';

  var KEEP = 7;                 /* عدد النسخ المتجددة */
  var TZ = 'Africa/Cairo';      /* الشهر بيتحسب بتوقيت مصر */

  function monthKey(at) {
    var d = new Date(Number(at) || 0);
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit' }).formatToParts(d);
      var y = '', m = '';
      p.forEach(function (x) { if (x.type === 'year') y = x.value; if (x.type === 'month') m = x.value; });
      if (y && m) return y + '-' + m;
    } catch (e) {}
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
  }

  /* عدد المتدربين والخطط (والباقي للعرض) من نفس الشكل اللي بيتخزن في النسخة */
  function countsOf(data) {
    var n = function (k) { return (data && Array.isArray(data[k])) ? data[k].length : 0 };
    return {
      clients: n('csh_clients_v1'),
      programs: n('coachShshtawyPrograms'),
      payments: n('csh_payments_v1'),
      logs: n('csh_logs_v1')
    };
  }

  /* الحارس: هل نسمح بحفظ النسخة دي؟ */
  function guard(prev, counts) {
    counts = counts || {};
    var c = Number(counts.clients) || 0, p = Number(counts.programs) || 0;
    if (c <= 0) return { ok: false, reason: 'empty', field: 'clients', msg: 'مفيش متدربين في البيانات الحالية — النسخة اترفضت ونسخك القديمة زي ما هي' };
    if (p <= 0) return { ok: false, reason: 'empty', field: 'programs', msg: 'مفيش خطط/برامج في البيانات الحالية — النسخة اترفضت ونسخك القديمة زي ما هي' };
    var pc = Number(prev && prev.clients), pp = Number(prev && prev.programs);
    if (isFinite(pc) && pc > 0 && c < pc) {
      return { ok: false, reason: 'lower', field: 'clients', msg: 'عدد المتدربين أقل من آخر نسخة (' + c + ' مقابل ' + pc + ') — النسخة اترفضت', prev: { clients: pc, programs: isFinite(pp) ? pp : null } };
    }
    if (isFinite(pp) && pp > 0 && p < pp) {
      return { ok: false, reason: 'lower', field: 'programs', msg: 'عدد الخطط أقل من آخر نسخة (' + p + ' مقابل ' + pp + ') — النسخة اترفضت', prev: { clients: isFinite(pc) ? pc : null, programs: pp } };
    }
    return { ok: true };
  }

  function norm(e) {
    if (!e || !e.gen) return null;
    return {
      gen: String(e.gen),
      parts: Number(e.parts) || 0,
      at: Number(e.at || e.updatedAt || 0) || 0,
      counts: (e.counts && typeof e.counts === 'object') ? e.counts : null
    };
  }

  /* مين يفضل ومين يتمسح: آخر ٧ + أحدث نسخة في كل شهر */
  function retain(entries, newEntry) {
    var all = [], seen = {};
    (entries || []).forEach(function (e) { var x = norm(e); if (x && !seen[x.gen]) { seen[x.gen] = 1; all.push(x) } });
    var ne = norm(newEntry);
    if (ne && !seen[ne.gen]) { seen[ne.gen] = 1; all.push(ne) }
    all.sort(function (a, b) { return (b.at - a.at) || (b.gen > a.gen ? 1 : -1) });

    var keepBy = {};
    all.slice(0, KEEP).forEach(function (e) { keepBy[e.gen] = 1 });

    var monthly = {};
    all.forEach(function (e) { var m = monthKey(e.at); if (!monthly[m]) monthly[m] = e.gen });
    Object.keys(monthly).forEach(function (m) { keepBy[monthly[m]] = 1 });

    var keep = [], drop = [];
    all.forEach(function (e) { (keepBy[e.gen] ? keep : drop).push(e) });
    return { keep: keep, drop: drop };
  }

  /* خطة كاملة لحفظ نسخة: الحارس + المين يفضل */
  function plan(prevMeta, newEntry, counts) {
    var g = guard(prevMeta && prevMeta.counts, counts);
    if (!g.ok) return { ok: false, guard: g, keep: [], drop: [] };
    /* النسخة الحالية (meta.gen) جزء من القايمة، مش بس keep */
    var prev = (prevMeta && Array.isArray(prevMeta.keep)) ? prevMeta.keep.slice() : [];
    if (prevMeta && prevMeta.gen) prev.push({ gen: prevMeta.gen, parts: prevMeta.parts, at: prevMeta.updatedAt, counts: prevMeta.counts });
    var r = retain(prev, newEntry);
    var keepOlder = r.keep.filter(function (e) { return e.gen !== String(newEntry && newEntry.gen) });
    return { ok: true, guard: g, keep: keepOlder, drop: r.drop };
  }

  /* قايمة للعرض: الأحدث الأول + علامة النسخة الشهرية */
  function list(meta) {
    if (!meta || !meta.gen) return [];
    var all = [{ gen: meta.gen, parts: meta.parts, at: meta.updatedAt, counts: meta.counts }].concat(meta.keep || []);
    var out = [], seen = {};
    all.forEach(function (e) { var x = norm(e); if (!x || seen[x.gen]) return; seen[x.gen] = 1; out.push(x) });
    out.sort(function (a, b) { return b.at - a.at });
    var byMonth = {};
    out.forEach(function (e) { var m = monthKey(e.at); if (!byMonth[m]) byMonth[m] = e.gen });
    out.forEach(function (e) {
      e.monthly = (byMonth[monthKey(e.at)] === e.gen);
      e.current = (String(meta.gen) === e.gen);
    });
    return out;
  }

  window.CSHBkPolicy = {
    KEEP: KEEP,
    monthKey: monthKey,
    countsOf: countsOf,
    guard: guard,
    retain: retain,
    plan: plan,
    list: list
  };
})();
