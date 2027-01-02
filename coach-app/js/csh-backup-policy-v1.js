/* ===== سياسة النسخ الاحتياطي السحابي =====
   المشكلة القديمة: كل نسخة جديدة كانت بتاخد مكان اللي قبلها (أو تتمسح بعد 7 أيام)،
   فلو البيانات اتخربت وحصلت نسخة جديدة، النسخة الكويسة الأخيرة بتضيع.

   السياسة الجديدة:
   1) آخر 7 نسخ بتتحفظ كلها. النسخة الجديدة بتمسح الأقدم بس لما يكون فيه 7 قبلها.
   2) نسخة واحدة لكل شهر ميلادي بتتحفظ للأبد (أحدث نسخة في الشهر).
   3) الحماية مش بوقف النسخ: النسخ التلقائي بيكمل دايمًا. لو عدد المتدربين أو الخطط
      قل عن النسخة اللي قبلها، النسخة اللي قبلها بتتثبت (pinned) فمش بتتمسح أبدًا،
      والكارت بيقول إن النسخة الجديدة فيها أقل. النسخ اليدوي بيسأل الكابتن قبل ما يكمل.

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

  /* تقييم النسخة الجديدة مقابل اللي قبلها: هل الأعداد قلت؟ (مش رفض — تقييم) */
  function assess(prev, counts) {
    counts = counts || {};
    var c = Number(counts.clients) || 0, p = Number(counts.programs) || 0;
    var pc = Number(prev && prev.clients), pp = Number(prev && prev.programs);
    if (isFinite(pc) && pc > 0 && c < pc) {
      return { dropped: true, field: 'clients', prev: pc, now: c,
        msg: 'النسخة دي فيها ' + c + ' متدرب بدل ' + pc + ' — النسخة اللي قبلها اتثبتت ومش هتتمسح' };
    }
    if (isFinite(pp) && pp > 0 && p < pp) {
      return { dropped: true, field: 'programs', prev: pp, now: p,
        msg: 'النسخة دي فيها ' + p + ' خطة بدل ' + pp + ' — النسخة اللي قبلها اتثبتت ومش هتتمسح' };
    }
    if (c <= 0 || p <= 0) {
      return { dropped: false, empty: true,
        msg: 'النسخة دي فيها ' + (c <= 0 ? 'صفر متدربين' : 'صفر خطط') + ' — النسخ القديمة محفوظة زي ما هي' };
    }
    return { dropped: false };
  }

  function norm(e) {
    if (!e || !e.gen) return null;
    /* z/salt/iv/auto بتاعة كل نسخة بقت بتتحفظ معاها، عشان أي نسخة تبقى قابلة
       للاسترجاع لوحدها — قبل كده كان بيتحفظ بتاع النسخة الأخيرة بس */
    return {
      gen: String(e.gen),
      parts: Number(e.parts) || 0,
      at: Number(e.at || e.updatedAt || 0) || 0,
      counts: (e.counts && typeof e.counts === 'object') ? e.counts : null,
      pinned: !!e.pinned,
      z: (e.z === 0 || e.z === 1) ? e.z : undefined,
      salt: e.salt || '',
      iv: e.iv || '',
      auto: e.auto === true
    };
  }

  /* مين يفضل ومين يتمسح: آخر 7 + أحدث نسخة في كل شهر */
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

    /* المثبتة بتفضل للأبد — دي النسخة اللي قبل نسخة فيها أعداد أقل */
    all.forEach(function (e) { if (e.pinned) keepBy[e.gen] = 1 });

    var keep = [], drop = [];
    all.forEach(function (e) { (keepBy[e.gen] ? keep : drop).push(e) });
    return { keep: keep, drop: drop };
  }

  /* خطة كاملة لحفظ نسخة: تقييم + تثبيت + مين يفضل */
  function plan(prevMeta, newEntry, counts) {
    var a = assess(prevMeta && prevMeta.counts, counts);
    /* النسخة الحالية (meta.gen) جزء من القايمة، مش بس keep.
       ولو الأعداد قلت، هي اللي بتتثبت عشان ما تتمسحش في أي دورة. */
    var prev = (prevMeta && Array.isArray(prevMeta.keep)) ? prevMeta.keep.slice() : [];
    if (prevMeta && prevMeta.gen) {
      prev.push({ gen: prevMeta.gen, parts: prevMeta.parts, at: prevMeta.updatedAt,
        counts: prevMeta.counts, pinned: !!a.dropped || false,
        z: prevMeta.z, salt: prevMeta.salt, iv: prevMeta.iv, auto: prevMeta.auto === true });
    }
    var r = retain(prev, newEntry);
    var keepOlder = r.keep.filter(function (e) { return e.gen !== String(newEntry && newEntry.gen) });
    return { ok: true, dropped: !!a.dropped, empty: !!a.empty, note: a.msg || '', keep: keepOlder, drop: r.drop };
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
      e.pinned = !!e.pinned;
    });
    return out;
  }

  window.CSHBkPolicy = {
    KEEP: KEEP,
    monthKey: monthKey,
    countsOf: countsOf,
    assess: assess,
    retain: retain,
    plan: plan,
    list: list
  };
})();
