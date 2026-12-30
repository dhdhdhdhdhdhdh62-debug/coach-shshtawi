/* اختبار تسلسل هدية الإحالة على كود join.js الحقيقي، بـ Firestore مزيّف.
   بيتأكد إن: الشهور بتتزود على آخر اشتراك، السجل يتحوّل «اتسلّم»، الرسالة تتبعت،
   والطلب الواحد مش بيتحسب مرتين لو الكابتن أكّد الدفع تاني.
   التشغيل: node tests/csh-referral-credit.test.cjs */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const core = require('../coach-app/js/csh-referral-core.js');

let pass = 0;
const t = async (name, fn) => { await fn(); pass++; console.log('✓ ' + name); };

/* ---- Firestore مزيّف بالحد الأدنى اللي join.js بيستخدمه ---- */
function fakeFirestore(trainees) {
  const state = { writes: [], trainees };
  const applyPatch = (doc, patch) => {
    Object.keys(patch).forEach(k => {
      const v = patch[k];
      if (v && v.__arrayUnion) {
        doc.data[k] = Array.isArray(doc.data[k]) ? doc.data[k].concat(v.__arrayUnion) : v.__arrayUnion.slice();
      } else doc.data[k] = v;
    });
  };
  /* أي مستند في أي مجموعة: المتدربين موجودين، وأي مستند تاني (طلبات الانضمام) بيتعمل عند أول كتابة */
  const docs = [];
  trainees.forEach(t => docs.push({ col: 'trainees', id: t.id, data: t.data }));
  const find = (col, id) => docs.find(d => d.col === col && d.id === id);
  const F = {
    doc: (db, col, id) => ({ col, id }),
    collection: (db, col) => ({ col }),
    getDocs: async col => ({ docs: docs.filter(d => d.col === (col && col.col)).map(d => ({ id: d.id, data: () => d.data })) }),
    getDoc: async ref => {
      const d = find(ref.col, ref.id);
      return { exists: () => !!d, data: () => d && d.data };
    },
    updateDoc: async (ref, patch) => {
      let d = find(ref.col, ref.id);
      if (!d) { d = { col: ref.col, id: ref.id, data: {} }; docs.push(d); }
      applyPatch(d, patch);
      state.writes.push({ col: ref.col, id: ref.id, patch });
    },
    arrayUnion: v => ({ __arrayUnion: [v] })
  };
  state.docs = docs;
  return { F, db: { fake: true }, state };
}

/* ---- نحمّل join.js من غير آخر سطر (اللي بيشغّل boot) ونرجّع دواله ---- */
function loadJoin(env) {
  const src = fs.readFileSync(path.join(ROOT, 'coach-app/join.js'), 'utf8');
  const cut = src.lastIndexOf("if(document.readyState==='loading')");
  assert.ok(cut > 0, 'tail of join.js not found');
  const body = src.slice(0, cut) + '\nreturn {creditGift:creditGift,confirmPaid:confirmPaid,giftOf:giftOf,setEnv:function(f,d){F=f;db=d},setItems:function(x){items=x}};';
  const mk = new Function('window', 'document', 'localStorage', 'fetch', 'confirm', 'alert', 'setTimeout', 'console', body);
  const store = env.store || {};
  const localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  const document = {
    getElementById: () => null, addEventListener() {}, querySelector: () => null,
    createElement: () => ({ style: {}, appendChild() {} }),
    head: { appendChild() {} }, body: { appendChild() {} }, readyState: 'complete'
  };
  return mk(env.window, document, localStorage, env.fetch, () => true, () => {}, () => {}, console);
}

function makeEnv(trainees) {
  const { F, db, state } = fakeFirestore(trainees);
  const store = {};
  const pushes = [], patches = [];
  const window = {
    CSHReferral: core,
    cshStore: { patchClient: (id, patch) => { patches.push({ id, patch }); } },
    renderClients: () => {},
    cshAiGetToken: async () => 'coach-token',
    CSH_PUSH_CFG: { worker: 'https://push.test' }
  };
  const fetch = async (url, opt) => {
    pushes.push({ url, body: JSON.parse(opt.body) });
    return { json: async () => ({ ok: true, sent: 1 }) };
  };
  const api = loadJoin({ window, store, fetch });
  api.setEnv(F, db);
  return { api, state, store, pushes, patches, F, db };
}

const TODAY = core.ymd();
const referrerDoc = over => ({
  id: 'ab12cd34ef56gh78',
  data: Object.assign({
    name: 'أحمد صاحب الكود',
    clientId: 'cl_111',
    sub: { type: 'شهري', start: '2026-11-01', end: '2027-01-15', status: 'نشط' },
    referrals: []
  }, over || {})
});
const req = over => Object.assign({
  id: 'req_1', name: 'محمود الجديد', phone: '01000000000', plan: 'ربع سنوي', ref: 'CSAB12CD', payStatus: 'paid'
}, over || {});

(async () => {
  await t('تأكيد الدفع: شهرين على اشتراك ساري', async () => {
    const ref = referrerDoc();
    const env = makeEnv([ref]);
    const res = await env.api.creditGift(req());
    assert.strictEqual(res.name, 'أحمد صاحب الكود');
    assert.strictEqual(res.months, 2);
    assert.strictEqual(ref.data.sub.end, '2027-03-15', 'الشهور تتزود على 15 يناير مش على النهاردة');
    assert.strictEqual(ref.data.sub.status, 'نشط');
    const e = ref.data.referrals[0];
    assert.strictEqual(e.status, 'given');
    assert.strictEqual(e.months, 2);
    assert.strictEqual(e.reqId, 'req_1');
    assert.strictEqual(e.auto, true);
    assert.strictEqual(ref.data.giftLog.length, 1);
    assert.strictEqual(ref.data.giftLog[0].months, 2);
    assert.strictEqual(env.pushes.length, 1, 'رسالة واحدة للمتدرب');
    assert.strictEqual(env.pushes[0].body.tid, 'ab12cd34ef56gh78');
    assert.ok(/شهرين/.test(env.pushes[0].body.body), 'نص الرسالة فيه الشهور');
    assert.strictEqual(env.pushes[0].body.title.indexOf('🎁'), 0);
    assert.strictEqual(env.patches[0].patch.membershipEnd, '2027-03-15', 'قايمة الكابتن على الجهاز اتحدّثت');
  });

  await t('تأكيد مكرر: مش بيتضاعف', async () => {
    const ref = referrerDoc();
    const env = makeEnv([ref]);
    await env.api.creditGift(req());
    const after = ref.data.sub.end;
    const res2 = await env.api.creditGift(req());
    assert.strictEqual(res2.dup, true);
    assert.strictEqual(ref.data.sub.end, after);
    assert.strictEqual(ref.data.giftLog.length, 1);
    assert.strictEqual(env.pushes.length, 1, 'مفيش رسالة تانية');
  });

  await t('سجل مستحق قديم: بيتحدّث مش بيتكرر', async () => {
    const ref = referrerDoc({ referrals: [{ name: 'محمود الجديد', at: 111, reqId: 'req_1', plan: 'ربع سنوي', status: 'pending' }] });
    const env = makeEnv([ref]);
    const res = await env.api.creditGift(req());
    assert.strictEqual(res.dup, undefined);
    assert.strictEqual(ref.data.referrals.length, 1, 'سجل واحد بس');
    assert.strictEqual(ref.data.referrals[0].status, 'given');
    assert.strictEqual(ref.data.referrals[0].at, 111, 'وقت الإحالة الأصلي محفوظ');
  });

  await t('اشتراك منتهي: الشهور من النهاردة', async () => {
    const ref = referrerDoc({ sub: { type: 'شهري', start: '2026-01-01', end: '2026-02-01', status: 'منتهي' } });
    const env = makeEnv([ref]);
    await env.api.creditGift(req({ plan: 'سنوي' }));
    assert.strictEqual(ref.data.sub.end, core.addMonths(TODAY, 6));
  });

  await t('مفيش اشتراك: يتعمل من النهاردة', async () => {
    const ref = referrerDoc({ sub: undefined });
    const env = makeEnv([ref]);
    await env.api.creditGift(req({ plan: 'شهري' }));
    assert.strictEqual(ref.data.sub.end, core.addMonths(TODAY, 1));
    assert.strictEqual(ref.data.sub.start, TODAY);
  });

  await t('خطة من غير هدية: مفيش أي تغيير', async () => {
    const ref = referrerDoc();
    const env = makeEnv([ref]);
    const res = await env.api.creditGift(req({ plan: 'تجريبي' }));
    assert.strictEqual(res.skip, true);
    assert.strictEqual(ref.data.sub.end, '2027-01-15');
    assert.strictEqual(env.pushes.length, 0);
  });

  await t('كود غلط: مفيش كتابة', async () => {
    const ref = referrerDoc();
    const env = makeEnv([ref]);
    const res = await env.api.creditGift(req({ ref: 'CSZZZZZZ' }));
    assert.ok(res.err && /مش مطابق/.test(res.err));
    assert.strictEqual(env.state.writes.length, 0);
  });

  await t('باقة 6 شهور: 3 شهور هدية', async () => {
    const ref = referrerDoc();
    const env = makeEnv([ref]);
    const res = await env.api.creditGift(req({ plan: 'باقة', pkgLen: '6 شهور' }));
    assert.strictEqual(res.months, 3);
  });

  await t('confirmPaid: الدفع والهدية مع بعض', async () => {
    const ref = referrerDoc();
    const env = makeEnv([ref]);
    env.api.setItems([req()]);
    await env.api.confirmPaid('req_1');
    assert.strictEqual(ref.data.sub.end, '2027-03-15');
    assert.strictEqual(env.pushes.length, 1);
  });

  await t('مفيش clientId: السحابة بس', async () => {
    const ref = referrerDoc({ clientId: undefined });
    const env = makeEnv([ref]);
    await env.api.creditGift(req());
    assert.strictEqual(ref.data.sub.end, '2027-03-15');
    assert.strictEqual(env.patches.length, 0);
  });

  console.log('\n' + pass + ' اختبار عدّوا');
})().catch(e => { console.error('\n✗ فشل:', e && e.message); process.exit(1); });
