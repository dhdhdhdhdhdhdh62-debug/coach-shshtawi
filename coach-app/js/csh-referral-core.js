/* منطق الإحالة النقي — من غير شبكة ولا DOM، عشان يتختبر ويتستخدم في تطبيق الكابتن.
   وعد صفحة العرض: صاحبك اشترك في باقة الشهر ← شهر مجاني، 3 شهور ← شهرين، 6 شهور ← 3، سنة ← 6. */
(function (root) {
  'use strict';
  /* مدة الباقة بالأشهر، من اسم الخطة أو من نص الباقة */
  var PLAN_LEN = {
    'شهري': 1, 'شهر': 1, 'شهر واحد': 1,
    'ربع سنوي': 3, '3 شهور': 3, 'ثلاث شهور': 3, 'تلات شهور': 3,
    'نصف سنوي': 6, '6 شهور': 6, 'ست شهور': 6, 'نص سنة': 6,
    'سنوي': 12, 'سنة': 12, 'سنة كاملة': 12, '12 شهر': 12
  };
  function num(s) {
    var m = String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).match(/(\d{1,2})/);
    return m ? Number(m[1]) : 0;
  }
  /* عدد شهور الاشتراك اللي المتدرب الجديد دفعه */
  function planLen(plan, pkgLen) {
    var p = String(plan == null ? '' : plan).trim();
    if (PLAN_LEN[p]) return PLAN_LEN[p];
    var t = String(pkgLen == null ? '' : pkgLen);
    var n = num(t);
    if (n) return n;
    if (/سنة|سنوي/.test(t)) return 12;
    if (/شهر/.test(t)) return 1;
    return 0;
  }
  /* شهور الهدية لصاحب الكود */
  function giftMonths(len) {
    var n = Number(len) || 0;
    if (n === 1) return 1;
    if (n === 3) return 2;
    if (n === 6) return 3;
    if (n === 12) return 6;
    return 0;
  }
  function giftFor(o) {
    o = o || {};
    return giftMonths(planLen(o.plan, o.pkgLen || o.pkg || o.split));
  }
  /* تاريخ محلي بصيغة YYYY-MM-DD (نفس باقي التطبيق) */
  function ymd(d) {
    var x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function isYmd(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  /* نزوّد شهور على تاريخ، وآخر الشهر بيتقصّر لآخر يوم فيه (31 يناير + شهر = 28/29 فبراير) */
  function addMonths(iso, n) {
    if (!isYmd(iso)) return '';
    var p = iso.split('-').map(Number);
    var t = new Date(Date.UTC(p[0], p[1] - 1 + Number(n || 0), 1));
    var last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
    t.setUTCDate(Math.min(p[2], last));
    return t.toISOString().slice(0, 10);
  }
  /* الأساس: الاشتراك الساري لو لسه شغال، وإلا النهاردة. مينفعش الشهور تتبهدل في تاريخ قديم. */
  function baseEnd(end, today) {
    return isYmd(end) && end >= today ? end : today;
  }
  function nextEnd(end, today, months) {
    return addMonths(baseEnd(end, today), months);
  }
  /* سجل الإحالة اللي بيتحفظ في ملف المتدرب */
  function entry(old, o) {
    o = o || {};
    var e = Object.assign({}, old || {}, {
      name: String(o.name || (old && old.name) || '').slice(0, 40),
      plan: String(o.plan || '').slice(0, 20),
      months: Number(o.months) || 0,
      status: 'given',
      givenAt: Number(o.at) || Date.now(),
      auto: o.auto !== false
    });
    if (o.reqId) e.reqId = o.reqId;
    if (o.clientId && !e.clientId) e.clientId = o.clientId;
    if (o.end) e.end = o.end;
    if (!e.at) e.at = e.givenAt;
    return e;
  }
  var api = { planLen: planLen, giftMonths: giftMonths, giftFor: giftFor, ymd: ymd, isYmd: isYmd, addMonths: addMonths, baseEnd: baseEnd, nextEnd: nextEnd, entry: entry };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CSHReferral = api;
})(typeof window !== 'undefined' ? window : globalThis);
