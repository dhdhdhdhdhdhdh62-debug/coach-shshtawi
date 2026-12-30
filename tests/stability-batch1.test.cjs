/* اختبارات إصلاحات دفعة الاستقرار الأولى.
   التشغيل: node tests/stability-batch1.test.cjs
   (سكربت عادي مش node:test، عشان الملفات دي بتشتغل في المتصفح وبنحاكي أقل حاجة محتاجاها
    من window/document/localStorage، والسكربت بيقفل بنفسه في الآخر.)
   كل اختبار بيطبع PASS أو FAIL، وخروج بكود 1 لو فيه أي فشل. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
let failures = 0;

function ok(name, cond, extra) {
  if (cond) { console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name + (extra ? '  (' + extra + ')' : '')); }
}

function makeStore(init) {
  const data = Object.assign({}, init || {});
  return {
    _data: data,
    getItem(k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem(k, v) { data[k] = String(v); },
    removeItem(k) { delete data[k]; },
    key(i) { return Object.keys(data)[i] || null; },
    get length() { return Object.keys(data).length; }
  };
}

function loadFile(rel, opts) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const store = makeStore((opts && opts.store) || {});
  const listeners = {};
  const sandbox = {
    console, JSON, Math, Date, Number, String, Object, Array, Promise, Error, RegExp, isFinite,
    parseInt, parseFloat,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    Blob: class {}, Response: class {},
    CompressionStream: class {}, DecompressionStream: class {},
    localStorage: store,
    Storage: function Storage() {},
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = (o || {}).detail; } },
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0,
    addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); },
    navigator: { onLine: true },
    document: {
      readyState: 'complete',
      addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); },
      dispatchEvent: () => true,
      getElementById: () => null,
      createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
      querySelector: () => null,
      querySelectorAll: () => [],
      body: { appendChild() {} }
    },
    caches: { keys: async () => [] }
  };
  sandbox.Storage.prototype.setItem = function (k, v) { sandbox.localStorage.setItem(k, v); };
  sandbox.Storage.prototype.getItem = function (k) { return sandbox.localStorage.getItem(k); };
  sandbox.Storage.prototype.removeItem = function (k) { sandbox.localStorage.removeItem(k); };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, {
    filename: rel,
    importModuleDynamically: async () => { throw new Error('no-network-in-tests'); }
  });
  return { sandbox, store };
}

const DAY = 24 * 3600 * 1000;

/* ---- ١) شواهد الحذف والاستعادة ---- */
{
  const { sandbox, store } = loadFile('coach-app/js/csh-clients-cloud-v1.js', {
    store: { csh_clients_tomb_v1: JSON.stringify({ cl_1: { deletedAt: Date.now() } }) }
  });
  const api = sandbox.CSHClientsCloud;
  const row = { id: 'cl_1', name: 'أحمد', updated: new Date().toISOString() };

  ok('شاهد حذف جديد بيشيل السجل من الدمج',
    api.merge([row], [], { cl_1: { deletedAt: Date.now() } }, {}).list.length === 0);

  ok('شاهد حذف أقدم من ٩٠ يوم مابيشيلش السجل',
    api.merge([row], [], { cl_1: { deletedAt: Date.now() - 91 * DAY } }, {}).list.length === 1);

  ok('الاستعادة بتمسح شاهد الحذف',
    api.clearTomb('cl_1') === true &&
    !JSON.parse(store.getItem('csh_clients_tomb_v1')).cl_1);

  ok('السجل المسترجع بيفضل بعد مسح الشاهد',
    api.merge([row], [], JSON.parse(store.getItem('csh_clients_tomb_v1')), {}).list.length === 1);
}

/* ---- ٢) الاستعادة من النسخة السحابية مش بتكتب فوق مخزن فيه بيانات ---- */
{
  const { sandbox } = loadFile('coach-app/js/csh-sync-v1.js', { store: { csh_clients_v1: '[]' } });
  const hasLocal = sandbox.__cshHasLocal;
  ok('مكان فاضي ومن غير مخزن = فاضي فعلًا', hasLocal('csh_clients_v1') === false);
  sandbox.CSHStore = { status: () => ({ mem: ['csh_clients_v1'] }), hydrate: async () => {} };
  ok('مفتاح ليه بيانات في المخزن الداخلي = مش فاضي', hasLocal('csh_clients_v1') === true);
  sandbox.localStorage.setItem('coachShshtawyPrograms', JSON.stringify([{ id: 1 }]));
  ok('مفتاح مكتوب عادي = مش فاضي', hasLocal('coachShshtawyPrograms') === true);
}

/* ---- ٤) ربط حدث الكتابة: المتصفح بيطلق، والملفات التانية بتسمع ---- */
{
  const idb = fs.readFileSync(path.join(ROOT, 'coach-app/js/csh-idb-store-v1.js'), 'utf8');
  const sync = fs.readFileSync(path.join(ROOT, 'coach-app/js/csh-sync-v1.js'), 'utf8');
  const idx = fs.readFileSync(path.join(ROOT, 'coach-app/index.html'), 'utf8');
  ok('مخزن التطبيق بيطلق csh:key-written', idb.indexOf("dispatchEvent(new CustomEvent('csh:key-written'") > -1);
  ok('مزامنة المرآة بتسمع الحدث', sync.indexOf("addEventListener('csh:key-written'") > -1);
  ok('عدّاد التعديلات في الرئيسية بيسمع الحدث', idx.indexOf("addEventListener('csh:key-written'") > -1);
}


/* ---- ٣) الدمج على مستوى الحقل ---- */
{
  const { sandbox } = loadFile('coach-app/js/csh-clients-cloud-v1.js');
  const api = sandbox.CSHClientsCloud;
  const t1 = 1000, t2 = 2000, t3 = 3000;
  const local = { id: 'cl_9', name: 'سامي', weight: '80', notes: 'قديم', updated: new Date(t2).toISOString(), f: { weight: t2, name: t1 } };
  const cloud = { id: 'cl_9', name: 'سامي', weight: '70', notes: 'جديد', updated: new Date(t3).toISOString(), f: { notes: t3, name: t1 } };
  const out = api.merge([local], [cloud], {}, {}).list[0];
  ok('الوزن الأحدث من الجهاز بيكسب', out.weight === '80');
  ok('الملاحظات الأحدث من السحابة بتكسب', out.notes === 'جديد');
  ok('بصمة الحقول بتتحفظ بعد الدمج', !!out.f && out.f.weight === t2 && out.f.notes === t3);

  const oldLocal = { id: 'cl_8', name: 'أ', updated: new Date(t2).toISOString() };
  const oldCloud = { id: 'cl_8', name: 'ب', updated: new Date(t3).toISOString() };
  ok('السجلات القديمة من غير بصمة بتشتغل زي الأول',
    api.merge([oldLocal], [oldCloud], {}, {}).list[0].name === 'ب');

  const up = api.merge([local], [cloud], {}, {}).needUpload;
  ok('الحقل الأحدث عند الجهاز بيتبعت للسحابة', up.indexOf('cl_9') > -1);
}

console.log('');
if (failures) { console.log('فشل ' + failures + ' اختبار'); process.exit(1); }
console.log('كل الاختبارات نجحت');
process.exit(0);
