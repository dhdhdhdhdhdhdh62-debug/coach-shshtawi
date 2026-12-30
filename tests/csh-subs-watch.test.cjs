const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

/* ===== ١) تصنيف الاشتراكات في التطبيق ===== */
const source = fs.readFileSync(new URL('../coach-app/js/csh-subs-watch-v1.js', `file://${__filename}`), 'utf8');
const store = {};
const sandbox = {
  window: {},
  document: {
    readyState: 'loading',
    addEventListener() {},
    getElementById() { return null; },
    createElement() { return { style: {}, addEventListener() {}, setAttribute() {} }; }
  },
  localStorage: {
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem(k, v) { store[k] = String(v); }
  },
  setTimeout() { return 0; },
  console, Date, Intl, JSON, Math, String, Number, Array, Object, isFinite, RegExp, Promise
};
sandbox.window = sandbox;
vm.runInNewContext(source, sandbox);
const { classify, leftText, cairoToday } = sandbox.CSHSubsWatch;

const clients = [
  { id: 'a', name: 'أحمد محمود', membershipStatus: 'نشط', membershipEnd: '2027-02-05' },   /* 37 يوم */
  { id: 'b', name: 'سارة إبراهيم', membershipStatus: 'نشط', membershipEnd: '2027-01-01' }, /* 2 يوم */
  { id: 'c', name: 'محمود السيد', membershipStatus: 'نشط', membershipEnd: '2026-12-17' },  /* -13 */
  { id: 'd', name: 'محمد الششتاوي', membershipStatus: 'منتهي', membershipEnd: '2027-01-15' },
  { id: 'e', name: 'كريم عبد الله', membershipStatus: 'نشط' },
  { id: 'f', name: 'سيف', membershipEnd: '' },
  { id: 'g', name: 'هشام رمضان', membershipStatus: 'نشط', membershipEnd: '2027-05-26' },
  { id: 'h', name: 'على الحد', membershipStatus: 'نشط', membershipEnd: '2027-01-06' }      /* 7 أيام */
];
const today = '2026-12-30';
const d = classify(clients, today);

test('المنتهي: تاريخ فات، أو حالة «منتهي»', () => {
  assert.deepEqual(Array.from(d.expired, x => x.c.id), ['d', 'c']);   /* الأقرب لليوم الأول */
});
test('قرب يخلص: من ٠ لـ ٧ أيام بس، مرتب بالأقرب', () => {
  assert.deepEqual(Array.from(d.soon, x => x.c.id), ['b', 'h']);
  assert.deepEqual(Array.from(d.soon, x => x.left), [2, 7]);
});
test('مفيش تاريخ: اللي مالوش تاريخ انتهاء خالص', () => {
  assert.deepEqual(Array.from(d.noDate, x => x.c.id), ['f', 'e']);
});
test('الساري: الباقي', () => {
  assert.deepEqual(Array.from(d.active, x => x.c.id), ['a', 'g']);
});
test('نص الأيام للمتدرب', () => {
  assert.equal(leftText(0), 'بينتهي النهاردة');
  assert.equal(leftText(3), 'باقي 3 يوم');
  assert.equal(leftText(-2), 'منتهي منذ 2 يوم');
  assert.equal(leftText(null), 'مفيش تاريخ');
});
test('تاريخ النهاردة بتوقيت القاهرة شكله صح', () => {
  assert.match(cairoToday(), /^\d{4}-\d{2}-\d{2}$/);
});

/* ===== ٢) منطق التذكير في العامل ===== */
const worker = fs.readFileSync(new URL('../worker/csh-push.js', `file://${__filename}`), 'utf8');
const start = worker.indexOf('function subsDue(');
const end = worker.indexOf('async function subsReminders(');
assert.ok(start > 0 && end > start, 'subsDue مش موجود في العامل');
const subsDue = vm.runInNewContext(`(${worker.slice(start, end).replace(/^function subsDue/, 'function')})`, {});

const watched = [
  { id: 'b', name: 'سارة إبراهيم', end: '2027-01-06' },   /* بعد ٧ أيام */
  { id: 'x', name: 'حد تاني', end: '2026-12-30' },        /* النهاردة */
  { id: 'y', name: 'خلص امبارح', end: '2026-12-29' },     /* -1 */
  { id: 'z', name: 'بعيد', end: '2027-03-01' },           /* مش مستحق */
  { id: 'bad', name: 'تاريخ غلط', end: '6/1/2027' }
];
const due = subsDue(watched, '2026-12-30');

test('العامل يبعت تذكير عند ٧ أيام، ويوم الانتهاء، وبعدها بيوم', () => {
  assert.deepEqual(Array.from(due, x => x.id + ':' + x.k), ['b:w7', 'x:d0', 'y:m1']);
});
test('مفيش تذكير لتاريخ بعيد ولا لتاريخ مكتوب غلط', () => {
  assert.equal(due.some(x => x.id === 'z' || x.id === 'bad'), false);
});
test('كل تذكير فيه اسم المتدرب في نص الرسالة', () => {
  assert.match(due[0].body, /سارة إبراهيم/);
  assert.match(due[1].body, /النهاردة/);
  assert.match(due[2].body, /امبارح/);
});
