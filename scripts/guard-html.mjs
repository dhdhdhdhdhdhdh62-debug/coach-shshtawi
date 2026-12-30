#!/usr/bin/env node
/*
 حارس الصفحات: بيتأكد إن كل صفحة HTML في المشروع جسمها موجود وفيه العناصر الأساسية.
 بيشتغل قبل أي رفع (pre-push) وبعد النشر على الموقع الحي (--live).
 الاستخدام:
   node scripts/guard-html.mjs            فحص الملفات في المستودع
   node scripts/guard-html.mjs --live     فحص النسخة المنشورة على coach-shshtawy.pages.dev
   node scripts/guard-html.mjs --file X   فحص ملف واحد (للتجربة)
*/
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const BASE = 'https://coach-shshtawy.pages.dev';
const args = process.argv.slice(2);
const live = args.includes('--live');
const oneFile = (() => { const i = args.indexOf('--file'); return i >= 0 ? args[i + 1] : null; })();

/* الصفحات المهمة: العناصر اللي من غيرها الصفحة تبقى فاضية أو مكسورة */
const REQUIRED = {
  'coach-app/index.html': ['id="page-home"', 'id="page-builder"', 'id="page-library"', 'id="page-clients"', 'id="builderChoices"'],
  'trainee-app/index.html': ['id="prog"', 'id="tabs"', 'id="msg"', 'id="toast"', 'id="food"', 'id="habits"'],
};
/* صفحات صغيرة مسموح إنها من غير جسم (ملفات تحقق/تحويل) */
const SKIP = new Set(['google2a1ea90781a0cfff.html']); /* ملف تحقق نصي، مش صفحة */

function checkText(name, text) {
  const missing = [];
  if (!/<body[\s>]/i.test(text)) missing.push('<body>');
  for (const m of REQUIRED[name] || []) if (!text.includes(m)) missing.push(m);
  if (text.length < 800) missing.push('محتوى الصفحة (أقل من 800 حرف)');
  /* الصفحات المهمة بس لازم تقفل صح؛ صفحات تانية المتصفح بيتسامح معاها */
  if (REQUIRED[name] && !/<\/html>\s*$/i.test(text.trim())) missing.push('</html> في الآخر');
  return missing;
}

async function liveCheck() {
  const pages = Object.keys(REQUIRED);
  let failed = 0;
  for (const p of pages) {
    const url = BASE + '/' + p.replace('index.html', '');
    try {
      const r = await fetch(url + '?guard=' + Date.now(), { headers: { 'cache-control': 'no-cache' } });
      const t = await r.text();
      const missing = checkText(p, t);
      if (missing.length) { failed++; console.log('✗ ' + url + ' — ناقص: ' + missing.join(' ، ')); }
      else console.log('✓ ' + url + ' (' + t.length + ' حرف)');
    } catch (e) {
      failed++; console.log('✗ ' + url + ' — تعذر الجلب: ' + (e && e.message));
    }
  }
  if (failed) { console.log('\nالحارس: ' + failed + ' صفحة ناقصة على الموقع الحي'); process.exit(1); }
  console.log('\nالحارس: كل الصفحات سليمة على الموقع الحي');
}

function repoCheck() {
  const files = (oneFile ? [oneFile] : execSync("git ls-files '*.html'", { encoding: 'utf8' }).trim().split('\n').filter(Boolean)).filter(f => !SKIP.has(f));
  let failed = 0;
  for (const f of files) {
    let text;
    try { text = readFileSync(f, 'utf8'); } catch (e) { failed++; console.log('✗ ' + f + ' — مقروش'); continue; }
    const missing = checkText(f, text);
    if (missing.length) { failed++; console.log('✗ ' + f + ' — ناقص: ' + missing.join(' ، ')); }
  }
  if (failed) { console.log('\nالحارس: ' + failed + ' صفحة ناقصة — الرفع اتوقف. صلّح الصفحة الأول.'); process.exit(1); }
  console.log('الحارس: ' + files.length + ' صفحة سليمة');
}

if (live) await liveCheck(); else repoCheck();
