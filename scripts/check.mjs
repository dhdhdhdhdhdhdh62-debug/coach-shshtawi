#!/usr/bin/env node
/* فحص سريع قبل أي رفع — بيمسك الأخطاء اللي وقعت قبل كده.
   الاستخدام: node scripts/check.mjs
   بيرجع كود 1 لو فيه مشكلة، فممكن يتحط في pre-push hook أو يتشغل يدوي. */
import fs from 'node:fs';
import path from 'node:path';

let bad = 0, warn = 0;
const fail = m => { console.log('❌ ' + m); bad++ };
const ok = m => console.log('✅ ' + m);
const note = m => { console.log('⚠️  ' + m); warn++ };
const read = p => fs.readFileSync(p, 'utf8');
const exists = p => fs.existsSync(p);

/* 1) نسخة البيلد متسقة في الأربع أماكن */
try {
  const v = JSON.parse(read('version.json'));
  for (const [app, dir, swName] of [['coach', 'coach-app', 'csh-coach'], ['trainee', 'trainee-app', 'csh-trainee']]) {
    const idx = read(path.join(dir, 'index.html'));
    const sw = read(path.join(dir, 'sw.js'));
    const m = idx.match(/window\.__CSH_BUILD="([^"]*)"/);
    const c = sw.match(new RegExp(swName + '-([0-9.\\-]+)'));
    if (!m) fail(`${app}: مفيش __CSH_BUILD في index.html`);
    else if (m[1] !== v[app]) fail(`${app}: __CSH_BUILD=${m[1]} وversion.json=${v[app]}`);
    else ok(`${app}: __CSH_BUILD = ${v[app]}`);
    if (!c) fail(`${app}: مفيش CACHE_NAME في sw.js`);
    else if (c[1] !== v[app]) fail(`${app}: CACHE_NAME=${c[1]} وversion.json=${v[app]}`);
  }
} catch (e) { fail('قراءة نسخ البيلد: ' + e.message) }

/* 2) روابط فيديوهات المكتبة كلها موجودة */
try {
  const src = read('trainee-app/local-video-bindings.js');
  /* الربط ممكن يكون 3 عناصر [id, name, path] أو 4 [id, name, path, still]
     ولو فيه عنصر رابع بمعنى، التمرين بيستخدم صورة ثابتة مش فيديو (still). */
  const items = [...src.matchAll(/\[(\d+),\s*"([^"]*)",\s*"([^"]*)"(\s*,\s*([^\]]*))?\]/g)];
  let missing = 0, noCover = 0, stills = 0;
  for (const [, , , p, , flag] of items) {
    const isStill = !!(flag && flag.trim() && flag.trim() !== 'false');
    if (isStill) { stills++; if (!exists(path.join('trainee-app', p + '.jpg'))) noCover++; continue }
    if (!exists(path.join('trainee-app', p + '.mp4'))) missing++;
    if (!exists(path.join('trainee-app', p + '.jpg'))) noCover++;
  }
  if (missing) fail(`فيديوهات مربوطة وملفها مش موجود: ${missing}`);
  else ok(`روابط الفيديو: ${items.length} كلهم موجودين (منهم ${stills} صورة ثابتة)`);
  if (noCover) note(`أغلفة ناقصة: ${noCover}`);
} catch (e) { fail('فحص روابط الفيديو: ' + e.message) }

/* 2b) الاحتياطي في صفحة التجربة لازم يطابق الاحتياطي في القواعد */
try {
  const rules = read('firestore.rules');
  const page = read('trainee-app/trial.html');
  const mRules = rules.match(/function trialDaysDefault\(\)[\s\S]{0,240}?data\.get\('days',\s*(\d+)\)[\s\S]{0,40}?:\s*(\d+)/);
  const mPage = page.match(/async function trialDays\(\)[\s\S]{0,400}?return (\d+);/);
  const rDefault = mRules ? Number(mRules[2]) : null;
  const pDefault = mPage ? Number(mPage[1]) : null;
  if (rDefault == null) note('مش قادر أقرا الاحتياطي من firestore.rules');
  else if (pDefault == null) note('مش قادر أقرا الاحتياطي من صفحة التجربة');
  else if (rDefault !== pDefault) fail(`احتياطي مدة التجربة مختلف: الصفحة ${pDefault} والقواعد ${rDefault}`);
  else ok(`احتياطي مدة التجربة متسق (${rDefault} يوم في الصفحة والقواعد)`);
} catch (e) { note('فحص احتياطي التجربة: ' + e.message) }

/* 2c) ممنوع .hasAny() على قيمة مش keys() — لازم keys().hasAny([...]) */
try {
  const targets = ['firestore.rules', 'docs/RULES-NEXT-AR.md', 'docs/قواعد-التجربة-والاشتراك.md'];
  let hits = [];
  for (const f of targets) {
    if (!exists(f)) continue;
    const s = read(f);
    const re = /\.get\([^)\n]{0,80}\)\.hasAny\(/g;
    let m;
    while ((m = re.exec(s))) hits.push(f + ': ' + m[0].slice(0, 70));
  }
  if (hits.length) fail('hasAny() على قيمة مش keys(): ' + hits.join(' | ') + ' — الصح keys().hasAny([\'field\'])');
  else ok('كل استخدامات hasAny على keys()');
} catch (e) { fail('فحص hasAny: ' + e.message) }

/* 3) الحفظ عند المتدرب: ممنوع accessor على window.__save (كان بيسبب استدعاء ذاتي) */
for (const f of ['trainee-app/t-bundle-a-v1.js', 'trainee-app/csh-drop-v1.js']) {
  if (!exists(f)) continue;
  const s = read(f);
  if (/Object\.defineProperty\(\s*window\s*,\s*['"]__save['"]/.test(s)) fail(`${f}: فيه defineProperty على __save (خطر استدعاء ذاتي)`);
  else ok(`${f}: مفيش accessor على __save`);
}

/* 4) window.toast لازم يكون دالة */
try {
  const idx = read('trainee-app/index.html');
  if (!/window\.toast\s*=\s*toast/.test(idx)) fail('trainee-app/index.html: مفيش window.toast=toast (كان بيرجّع عنصر الصفحة)');
  else ok('window.toast مربوط بالدالة');
} catch (e) { fail('فحص toast: ' + e.message) }

/* 5) ممنوع أرقام عربية-هندية في نص الواجهة (بنسيب دوال التحويل) */
try {
  const files = ['coach-app/index.html', 'trainee-app/index.html', 'trainee-app/trial.html', 'coach-app/offer.html'];
  let hits = 0;
  for (const f of files) {
    if (!exists(f)) continue;
    const s = read(f);
    const re = /[\u0660-\u0669]/g;
    let m;
    while ((m = re.exec(s))) {
      const around = s.slice(Math.max(0, m.index - 60), m.index + 20);
      if (/replace\(|indexOf\(|charCodeAt|٠١٢٣٤٥٦٧٨٩/.test(around)) continue;
      hits++;
    }
  }
  if (hits) fail(`أرقام عربية-هندية في نص الواجهة: ${hits}`);
  else ok('مفيش أرقام عربية-هندية في نص الواجهة');
} catch (e) { fail('فحص الأرقام: ' + e.message) }

/* 6) ملفات الكود اللي بنعدّلها بتتحلل كـ JS سليم */
try {
  const { execFileSync } = await import('node:child_process');
  const files = ['trainee-app/t-bundle-a-v1.js', 'trainee-app/csh-more.js', 'trainee-app/csh-reviews-v1.js',
                 'coach-app/js/csh-sync-v1.js', 'coach-app/js/csh-clients-cloud-v1.js', 'coach-app/js/csh-offline-bar-v1.js',
                 'coach-app/js/csh-errcatch-v1.js', 'coach-app/js/csh-reviews-v1.js'];
  let broken = 0;
  for (const f of files) {
    if (!exists(f)) continue;
    try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
    catch (e) { fail(`${f}: خطأ صياغة`); broken++; }
  }
  if (!broken) ok('كل ملفات JS المهمة سليمة الصياغة');
} catch (e) { note('تعذّر فحص الصياغة: ' + e.message) }

console.log(`\n${bad ? '❌' : '✅'} النتيجة: ${bad} مشكلة، ${warn} تحذير.`);
process.exit(bad ? 1 : 0);
