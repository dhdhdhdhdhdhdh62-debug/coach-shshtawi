/* اختبارات منطق الإحالة: شهور الهدية + إضافة الشهور على الاشتراك.
   التشغيل: node tests/csh-referrals.test.cjs */
const assert = require('assert');
const R = require('../coach-app/js/csh-referral-core.js');

let pass = 0;
function t(name, fn) { fn(); pass++; console.log('✓ ' + name); }

/* ---- شهور الهدية زي ما صفحة العرض بتوعد بالظبط ---- */
t('شهري ← شهر مجاني', () => assert.strictEqual(R.giftFor({ plan: 'شهري' }), 1));
t('ربع سنوي (3 شهور) ← شهرين', () => assert.strictEqual(R.giftFor({ plan: 'ربع سنوي' }), 2));
t('نصف سنوي (6 شهور) ← 3 شهور', () => assert.strictEqual(R.giftFor({ plan: 'نصف سنوي' }), 3));
t('سنوي ← 6 شهور', () => assert.strictEqual(R.giftFor({ plan: 'سنوي' }), 6));
t('باقة بنص «3 شهور» من غير خطة معروفة', () => assert.strictEqual(R.giftFor({ plan: 'باقة', pkgLen: '3 شهور' }), 2));
t('باقة «سنة كاملة»', () => assert.strictEqual(R.giftFor({ plan: '', pkgLen: 'سنة كاملة' }), 6));
t('تجربة مجانية ملهاش هدية', () => assert.strictEqual(R.giftFor({ plan: 'تجريبي' }), 0));
t('نظام تمرين بس ملهوش هدية', () => assert.strictEqual(R.giftFor({ plan: 'نظام تمرين بس' }), 0));
t('جلسات ملهاش هدية', () => assert.strictEqual(R.giftFor({ plan: 'جلسات' }), 0));
t('أرقام عربية في نص الباقة', () => assert.strictEqual(R.giftFor({ plan: '', pkgLen: '٦ شهور' }), 3));

/* ---- إضافة الشهور ---- */
t('شهر على تاريخ بسيط', () => assert.strictEqual(R.addMonths('2026-12-30', 1), '2027-01-30'));
t('شهرين على 31 يناير = آخر فبراير', () => assert.strictEqual(R.addMonths('2027-01-31', 1), '2027-02-28'));
t('سنة كبيسة: 31 يناير + شهر = 29 فبراير', () => assert.strictEqual(R.addMonths('2028-01-31', 1), '2028-02-29'));
t('6 شهور على 15 مارس', () => assert.strictEqual(R.addMonths('2026-03-15', 6), '2026-09-15'));
t('12 شهر على 29 فبراير', () => assert.strictEqual(R.addMonths('2028-02-29', 12), '2029-02-28'));
t('تاريخ غلط بيرجع فاضي', () => assert.strictEqual(R.addMonths('', 3), ''));

/* ---- الأساس: اشتراك ساري ولا من النهاردة ---- */
t('اشتراك ساري: الشهور تتزود على نهايته', () => assert.strictEqual(R.nextEnd('2027-02-10', '2026-12-30', 2), '2027-04-10'));
t('اشتراك خلص: الشهور تبدأ من النهاردة', () => assert.strictEqual(R.nextEnd('2026-11-01', '2026-12-30', 1), '2027-01-30'));
t('مفيش تاريخ خالص: من النهاردة', () => assert.strictEqual(R.nextEnd('', '2026-12-30', 3), '2027-03-30'));
t('بينتهي النهاردة: يتزود عادي', () => assert.strictEqual(R.nextEnd('2026-12-30', '2026-12-30', 1), '2027-01-30'));

/* ---- سجل الإحالة ---- */
t('سجل جديد: مستحق ← اتسلّم', () => {
  const e = R.entry({ name: 'محمد', at: 100, reqId: 'req1', status: 'pending' }, { months: 2, at: 500, end: '2027-04-10', plan: 'ربع سنوي' });
  assert.strictEqual(e.status, 'given');
  assert.strictEqual(e.months, 2);
  assert.strictEqual(e.end, '2027-04-10');
  assert.strictEqual(e.reqId, 'req1');
  assert.strictEqual(e.at, 100);
  assert.strictEqual(e.auto, true);
});

/* ---- تسلسل كامل: 4 إحالات على اشتراك واحد ---- */
t('4 إحالات ورا بعض على اشتراك واحد', () => {
  let end = '2026-12-30';
  const today = '2026-12-30';
  end = R.nextEnd(end, today, R.giftFor({ plan: 'شهري' }));       // 1
  end = R.nextEnd(end, today, R.giftFor({ plan: 'ربع سنوي' }));   // 2
  end = R.nextEnd(end, today, R.giftFor({ plan: 'نصف سنوي' }));   // 3
  end = R.nextEnd(end, today, R.giftFor({ plan: 'سنوي' }));       // 6
  assert.strictEqual(end, '2027-12-30');
});

console.log('\n' + pass + ' اختبار عدّوا');
