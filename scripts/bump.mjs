#!/usr/bin/env node
/* يزوّد رقم البيلد في كل مكان مع بعض: version.json + __CSH_BUILD + CACHE_NAME
   + نسخ اللودرين (csh-lazy-v1.js / csh-bundle-d-v1.js) عشان الكاش القديم ما يعلّقش شغل.
   الاستخدام: node scripts/bump.mjs [coach|trainee] */
import fs from 'node:fs';

const which = process.argv[2] === 'trainee' ? 'trainee' : 'coach';
const read = p => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s);

const v = JSON.parse(read('version.json'));
const cur = String(v[which] || '2026-12-31.0');
const [base, n] = cur.split('.');
const next = `${base}.${Number(n || 0) + 1}`;
v[which] = next;
write('version.json', JSON.stringify(v, null, 2) + '\n');

const bumpFile = (p, from, to) => {
  if (!fs.existsSync(p)) return false;
  const s = read(p);
  if (!s.includes(from)) return false;
  write(p, s.split(from).join(to));
  return true;
};

// __CSH_BUILD في الهيدر لازم يتغيّر مع كل بيلد — بالقيمة الجديدة مباشرة، مش بالبحث عن القديمة
const bumpMarker = p => {
  if (!fs.existsSync(p)) { console.warn('تحذير: الملف مش موجود: ' + p); return false; }
  const s = read(p);
  const fixed = s.replace(/window\.__CSH_BUILD="[^"]*"/, `window.__CSH_BUILD="${next}"`);
  if (fixed === s) { console.warn('تحذير: مفيش window.__CSH_BUILD في ' + p); return false; }
  write(p, fixed);
  return true;
};

const bumpQuery = (p, name) => {
  if (!fs.existsSync(p)) return false;
  const s = read(p);
  const re = new RegExp(`${name.replace('.', '\\.')}\\?v=(\\d+)`, 'g');
  const out = s.replace(re, (m, d) => `${name}?v=${Number(d) + 1}`);
  if (out !== s) { write(p, out); return true }
  return false;
};

if (which === 'coach') {
  bumpMarker('coach-app/index.html');
  bumpFile('coach-app/sw.js', cur, next);
  bumpFile('coach-app/sw.js', `csh-coach-${cur}`, `csh-coach-${next}`);
  // نسخ اللودرين: أي رفع بيغيّرها عشان خريطة الموديولات الجديدة توصل
  for (const f of ['coach-app/js/csh-lazy-v1.js', 'coach-app/js/csh-bundle-d-v1.js']) {
    const s = read(f);
    write(f, s);
  }
  bumpQuery('coach-app/index.html', 'csh-bundle-d-v1.js');
  bumpQuery('coach-app/sw.js', 'csh-bundle-d-v1.js');
  bumpQuery('coach-app/index.html', 'csh-reviews-v1.js');
  bumpQuery('trainee-app/index.html', 'csh-reviews-v1.js');
  // ملفات المزامنة والأخطاء: تتغير نسختها مع كل بيلد عشان الكاش ما يخدمش نسخة قديمة
  ['exercises.js', 'csh-ar-names-v1.js'].forEach(function (n) {
    bumpQuery('coach-app/index.html', n);
  });
  ['exercises.js'].forEach(function (n) {
    bumpQuery('trainee-app/index.html', n);
  });
  ['csh-sync-v1.js', 'csh-clients-cloud-v1.js', 'csh-offline-bar-v1.js', 'csh-errcatch-v1.js'].forEach(function (n) {
    bumpQuery('coach-app/index.html', n);
    bumpQuery('coach-app/sw.js', n);
  });
} else {
  bumpFile('trainee-app/sw.js', `csh-trainee-${cur}`, `csh-trainee-${next}`);
  // __CSH_BUILD في صفحة المتدرب لازم يتغيّر مع كل بيلد، وإلا الصفحة تفضل تقول رقم قديم
  bumpMarker('trainee-app/index.html');
  bumpQuery('trainee-app/index.html', 'csh-reviews-v1.js');
  ['t-bundle-a-v1.js'].forEach(function (n) {
    bumpQuery('trainee-app/index.html', n);
    bumpQuery('trainee-app/sw.js', n);
  });
}

console.log(`${which} -> ${next}`);
