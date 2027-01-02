/* Coach Shshtawy service worker — Offline-first مع تحديث آمن */
let OFFLINE_TEST = false; // للاختبار بس: بيخلي الـservice worker يخدم من الكاش كإن النت مقفول
const CACHE_NAME = 'csh-coach-2027-01-02.264';
const FONT_CACHE = 'csh-trainee-fonts-v1';
const NETWORK_TIMEOUT = 4500;

// أي طلب في التخزين المسبق لازم يكون له سقف وقت — طلب واحد معلّق بيمنع التثبيت كله،
// والعامل الجديد مايتفعّلش أبدًا (وده اللي كان بيخلي المتصفح يرجّع AbortError عند التسجيل).
function fetchT(url, ms){
  try{
    const ctl = new AbortController();
    const timer = setTimeout(() => { try { ctl.abort() } catch (_) {} }, ms || 6000);
    return fetch(new Request(url, { cache: 'reload', signal: ctl.signal }))
      .finally(() => { clearTimeout(timer) });
  }catch(_){
    return Promise.reject(new Error('fetch-timeout-unsupported'));
  }
}

/* مفيش أي importScripts ولا أي ملف من نطاق تاني هنا.
   العامل ده شغله حاجتين بس: يخدم ملفات الموقع، ويستقبل push من وركر Cloudflare (VAPID).
   أي اعتماد على CDN خارجي وقت التثبيت معناه إن التثبيت ممكن يعلّق على شبكة المستخدم،
   وده كان بيخلي register() يرجّع AbortError ومفيش عامل جديد يتفعّل خالص. */
// الملفات الأساسية اللازمة لفتح التطبيق والصفحات الرئيسية دون اتصال.
const APP_SHELL = [
  './js/csh-needs-me.js?v=6','./js/csh-absent-v1.js?v=7','./js/csh-offline-bar-v1.js?v=126','./js/csh-alerts-v1.js?v=2','./js/csh-prog-templates-v1.js?v=2','./js/csh-weekly-report-v1.js?v=9', './js/csh-numbers-v1.js?v=2','./js/csh-before-after-v1.js?v=4','./js/csh-home-merge-v1.js?v=1','./js/csh-week-board.js?v=1',
  './js/coach-home-tidy-v1.js?v=2',
  './coach-home-v3.js?v=8',
  './coach-home-v3.css?v=10',
  './coach-workbench-v1.css?v=2',
  './js/coach-client-workbench-v1.js?v=2',
  './coach-hero.jpg',
  './js/csh-packages-board.js?v=7',
  './js/csh-subs-watch-v1.js?v=1',
  './js/app-main.js?v=36',
  './js/csh-library-loc-v1.js?v=2',
  './js/csh-contrast-guard-v1.js?v=1',
  './js/phase1-training-intelligence.js?v=2',
  './js/encyclopedia-v2.js?v=27',
  './js/coach-tweaks-v1.js?v=7',
  './css/theme-consistency.css?v=3',
  './js/methods-v1.js?v=1',
  './js/csh-idb-store-v1.js?v=2','./js/csh-keep-state-v1.js?v=10',
  './js/csh-backup-policy-v1.js?v=2',
  './js/data-safety-v7.js?v=8',
  './js/coach-ops-v2.js?v=1',
  './js/trainee-progress-v1.js?v=6',
  './js/csh-weights-v1.js?v=37',
  './js/coach-insights-v1.js?v=1',
  './js/coach-insights-v2.js?v=1',
  './js/coach-v50.js?v=1',
  './js/csh-nutrition.js?v=2',
  './js/csh-diet.js?v=10',
  './js/coach-extras-v1.js?v=1',
  './js/csh-coach-explain-v1.js?v=2',
  './js/csh-coach-queue-v1.js?v=1',
  './js/showcase-v1.js?v=7',
  './js/ready-programs.js?v=12',
  './js/csh-publish-v1.js?v=6',
  './js/csh-followup-board-v1.js?v=10',
  './js/csh-shell-v1.js?v=3',
  './js/csh-sync-v1.js?v=126',
  './js/csh-saved-tabs-v1.js?v=10',
  './js/csh-client-tabs-v1.js?v=1',
  './js/coach-load-nutrition.js?v=1',
  './js/coach-stall-v1.js?v=2',
  './js/csh-embedded-sfx.js?v=1',
  './js/csh-sfx-v1.js?v=2',
  './js/csh-communication-followup-js.js?v=2',
  './js/csh-b4.js?v=4',
  './js/csh-profile-edit-v1.js?v=1',
  './js/csh-assess-open-v1.js?v=1',
  './',
  './index.html',
  './trainee.html',
  './approve-device.html',
  './exercises.js',
  '../trainee-app/exercise-explain.js?v=13',
  './real-exercise-videos.js',
  './offline-exercise-videos.js',
  './foods.js',
  './diet-plans.js','./js/csh-ready-diets.js?v=3',
  './firebase-config.js',
  '../assets/csh-auth-guard-v1.js?v=1',
  './manifest.webmanifest',
  './features.js',
  './js/csh-photo-shrink.js?v=1',
  './load-mgmt.js',
  './social.js',
  './js/csh-referral-core.js',
  './gifd.js',
  './exercise-stills.js?v=11',
  './ai-coach.js',
  './manifest.webmanifest',
  './icon-192.png',
  '../assets/logo/logo-mark.webp',
  './banner-900.jpg',
  './favicon-16.png',
  './favicon-32.png',
  './apple-touch-icon.png',
  './icon-512.png',
  '../assets/logo/logo-mark.png',
  './assets/splash-laptop.jpg',
  './assets/splash-phone.jpg',
  './join.js',
  './icon-maskable-192.png',
  './icon-maskable-512.png'
];
// Cache shared exercise photos for offline coach use.

// Animated exercise media shipped with the app; available without network.
APP_SHELL.push(...[172,173,176,177,178,179,180,181,184,187,188,191,192,193,194,195,196,199,202,204,207,208,209,212,213,216,218,220,222,223,225,227,228,229,233,235,236,237,238,239,246,247,248,250,252,253,254,258,259,261,262,264,266,267,268,275,277,278,282,283,284,288,292,293,294,295,296,297,299,302,303,304,306,309,310,314,315,316,318,319,403,405,407,408,409,410,415,416,417,420,421,424,425,427,428,429,430,431,432,434].map(id => '../trainee-app/assets/motion-v2/' + id + '.svg'));

/* ملفات بيحمّلها التطبيق مع أول فتحة (سكربتات الشات والمكتبة والصور والفيديوهات والستايلات)
   وكانت بتتخزّن بس بعد ما الصفحة تستخدمها — فلو النت قطع بعد أول فتحة كانت تنقص.
   ضفناها للتخزين المسبق عشان فتحة واحدة تكفي للأوفلاين. */
APP_SHELL.push(
  './../assets/csh-msg-v1.js?v=2',
  './../assets/fonts/cairo-arabic.woff2',
  './../assets/fonts/cairo-latin.woff2',
  './req-home.js?v=4',
  './../assets/logo/logo-mark.png',
  './coach-hero.jpg',
  './coach-theme-cream.css?v=1',
  './csh-look.css?v=2',
  './assets/startup/startup-750x1334.jpg?v=4',
  './assets/startup/startup-828x1792.jpg?v=4',
  './assets/startup/startup-1125x2436.jpg?v=4',
  './assets/startup/startup-1170x2532.jpg?v=4',
  './assets/startup/startup-1179x2556.jpg?v=4',
  './assets/startup/startup-1242x2688.jpg?v=4',
  './assets/startup/startup-1284x2778.jpg?v=4',
  './assets/startup/startup-1290x2796.jpg?v=4',
  './assets/startup/startup-1206x2622.jpg?v=4',
  './assets/startup/startup-1320x2868.jpg?v=4',
  './../assets/csh-brand-lockup.css?v=3',
  './js/csh-errcatch-v1.js?v=130',
  './js/csh-latin-nums-v1.js?v=2',
  './../trainee-app/local-video-bindings.js?v=11',
  './js/csh-used-count-v1.js?v=2',
  './js/csh-bundle-a-v1.js?v=2',
  './js/csh-ar-names-v1.js?v=10',
  './js/csh-lib-focus-v1.js?v=5',
  './js/csh-bundle-b-v1.js?v=1',
  './js/csh-growth-v1.js?v=5',
  './js/csh-bundle-c-v1.js?v=3',
  './coach-nav-v2.js?v=20',
  '../csh-community-v1.js?v=4',
  './push-config.js?v=3',
  './push-web.js?v=13',
  './js/csh-clients-cloud-v1.js?v=130',
  './js/csh-photo-cloud-v1.js?v=2',
  './push-state-v1.js?v=11',
  './js/csh-bundle-d-v1.js?v=147',
  './js/csh-reviews-v1.js?v=20',
  './js/csh-photo-mark-v1.js?v=1',
  './js/csh-before-after-pub-v1.js?v=1',
  './js/csh-dot-v1.js?v=2'
);

const FIREBASE_ENTRY = [];  /* مفيش ملفات من نطاق تاني في التخزين المسبق */

const STATIC_DESTINATIONS = new Set([
  'document', 'script', 'style', 'image', 'font', 'manifest', 'worker', 'audio'
]);

function isSameOrigin(url) {
  return url.origin === self.location.origin;
}

function isStaticRequest(request) {
  return request.method === 'GET' && STATIC_DESTINATIONS.has(request.destination);
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('network-timeout')), ms);
    promise.then(
      value => { clearTimeout(timer); resolve(value); },
      error => { clearTimeout(timer); reject(error); }
    );
  });
}

async function putIfValid(cache, request, response) {
  if (response && (response.ok || response.type === 'opaque')) {
    /* الرد اللي جه من تحويل بيتخزّن بعد ما تتشال منه علامة الـredirect،
       لأن المتصفح بيرفضه لو رجع للـnavigation وهو لسه معلّم كده. */
    const clean = plainResponse(response);
    await cache.put(request, clean.clone());
    return clean;
  }
  return response;
}

async function cacheFirebase(cache, url, seen = new Set()) {
  if (seen.has(url)) return;
  seen.add(url);

  try {
    const request = new Request(url, { cache: 'reload' });
    const response = await fetchT(url, 6000);
    if (!response.ok) return;
    await cache.put(request, response.clone());

    // Firebase modules import ملفات أخرى من نفس النطاق؛ خزّنها أيضًا.
    const source = await response.text();
    const imports = [];
    const importPattern = /(?:from|import)\s*["'](https:\/\/www\.gstatic\.com\/firebasejs\/[^"']+\.js)["']/g;
    let match;
    while ((match = importPattern.exec(source))) imports.push(match[1]);
    await Promise.all(imports.map(importUrl => cacheFirebase(cache, importUrl, seen)));
  } catch (_) {
    // فشل تخزين مكتبة خارجية لا يجب أن يمنع تثبيت التطبيق.
  }
}

/* ===== نسخة الأوفلاين المضمونة =====
   صفحة التطبيق نفسها بتتحفظ في كاش منفصل عمره ما بيتمسح مع تحديث العامل،
   فحتى لو النسخة الجديدة لسه بتنزّل ملفاتها، التطبيق بيفتح أوفلاين بالصفحة المحفوظة. */
const KEEP_CACHE = 'csh-shell-keep-v1';
function isRootDoc(request) {
  try {
    const p = new URL(request.url).pathname.replace(/index\.html$/i, '');
    return p === new URL(self.registration.scope).pathname;
  } catch (_) { return false; }
}
async function storeDoc(response) {
  try {
    const clean = plainResponse(response);
    if (!clean || !clean.ok) return false;
    const body = await clean.clone().arrayBuffer();
    const headers = clean.headers;
    const cache = await caches.open(CACHE_NAME);
    const keep = await caches.open(KEEP_CACHE);
    for (const key of ['./', './index.html']) {
      await cache.put(new Request(key), new Response(body, { status: 200, headers: headers }));
      await keep.put(new Request(key), new Response(body, { status: 200, headers: headers }));
    }
    return true;
  } catch (_) { return false; }
}
async function ensureDoc() {
  try {
    const cache = await caches.open(CACHE_NAME);
    if (await cache.match('./', { ignoreSearch: true })) return true;
    const keep = await caches.open(KEEP_CACHE);
    const hit = await keep.match('./', { ignoreSearch: true });
    if (hit) return await storeDoc(hit);
  } catch (_) {}
  return false;
}
async function primeDoc() {
  try {
    const res = await withTimeout(fetch(new Request('./', { cache: 'reload' })), 12000);
    if (res && res.ok && await storeDoc(res)) return true;
  } catch (_) {}
  return await ensureDoc();
}
function offlinePage() {
  const html = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>الكابتن ششتاوي</title>'
    + '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0c0b09;color:#f3e2c7;font:16px/1.8 system-ui;text-align:center;padding:24px">'
    + '<div><div style="font-size:19px;font-weight:800;color:#d7ad62;margin-bottom:8px">التطبيق لسه بيجهّز نسخته للأوفلاين</div>'
    + '<p style="margin:0 0 14px">افتح التطبيق مرة والنت شغال وسيبه شوية لحد ما يخلص، وبعدها هيفتح من غير نت.</p>'
    + '<button onclick="location.reload()" style="padding:12px 22px;border:0;border-radius:12px;background:#c9a24a;color:#1b1408;font:inherit;font-weight:700">إعادة المحاولة</button></div>';
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
async function navigationFallback(request) {
  const tryCaches = [CACHE_NAME, KEEP_CACHE];
  try {
    for (const k of await caches.keys()) {
      if (tryCaches.indexOf(k) === -1 && k !== 'csh-exercise-videos-v1' && k !== 'csh-assets-v1' && k !== 'csh-trainee-fonts-v1') tryCaches.push(k);
    }
  } catch (_) {}
  for (const name of tryCaches) {
    let c = null;
    try { c = await caches.open(name); } catch (_) { continue; }
    for (const key of ['./', './index.html']) {
      try { const hit = await c.match(key, { ignoreSearch: true }); if (hit) return plainResponse(hit); } catch (_) {}
    }
    try { const hit = await c.match(request, { ignoreSearch: true }); if (hit) return plainResponse(hit); } catch (_) {}
  }
  return offlinePage();
}

async function precache() {
  const cache = await caches.open(CACHE_NAME);
  let done = 0, failed = 0;
  await Promise.all(APP_SHELL.map(async path => {
    try {
      /* الملف اللي متخزّن خلاص ما بنعيد تحميله — كده التخزين بيكمّل من حيث وقف
         بدل ما يبدأ من الأول كل مرة (وده اللي كان بيخليه يتقطع عند مهلة التثبيت). */
      const req = new Request(path);
      if (await cache.match(req)) { done++; return; }
      const response = await fetchT(path, 6000);
      await putIfValid(cache, new Request(path, { cache: 'reload' }), response);
      done++;
    } catch (_) {
      // بعض الملفات الاختيارية قد لا تكون موجودة في كل نسخة منشورة.
      failed++;
    }
  }));
  try { self.__cshPrecacheLeft = APP_SHELL.length - done; } catch (_) {}
  /* العلم اللي التطبيق بيقراه عشان يقول «جاهز» أو «لسه بينزّل».
     قبل كده كان بيتكتب لو كل ملفات APP_SHELL نجحت — وأي ملف اختياري مش موجود في
     النسخة المنشورة (87 من القايمة) كان بيمنع العلم للأبد، فالتطبيق يفضل يقول
     «لسه بينزّل» وهو جاهز. دلوقتي العلم بيتكتب لما ملفات الأساس بس تكون موجودة،
     والناقص الحقيقي بيتسجل في __cshPrecacheMissing عشان الرسالة تبقى صادقة. */
  const coreFiles = ['./index.html', './exercises.js', './firebase-config.js', './gifd.js'];
  const coreMissing = [];
  for (const url of coreFiles) {
    try { if (!(await cache.match(url))) coreMissing.push(url); } catch (_) { coreMissing.push(url); }
  }
  try { self.__cshPrecacheMissing = coreMissing; } catch (_) {}
  try { if (!coreMissing.length) await cache.put(new Request('./__precache_ok'), new Response(String(Date.now()))); } catch (_) {}

  const seen = new Set();
  await Promise.all(FIREBASE_ENTRY.map(url => cacheFirebase(cache, url, seen)));

  // التخزين المسبق محاولة مش شرط: أي ملف ناقص أو مش موجود مايقعدش العامل الجديد من التثبيت.
  // (قبل كده كان بيرمي خطأ لو ملف أساسي ناقص، وده كان ممكن يوقف التثبيت كله.)
  if (coreMissing.length) console.warn('precache-core-missing', coreMissing.join(','));
}

const CORE_SHELL = ['./', './index.html', './exercises.js', './firebase-config.js', './gifd.js',
  './js/app-main.js?v=27', './coach-home-v3.js?v=8', './coach-home-v3.css?v=10',
  './js/csh-shell-v1.js?v=3', './icon-192.png', '../assets/logo/logo-mark.png?v=2',
  '../assets/fonts/cairo-arabic.woff2', '../assets/fonts/cairo-latin.woff2'];
async function precacheCore() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(CORE_SHELL.map(async path => {
    try { await putIfValid(cache, new Request(path, { cache: 'reload' }), await fetchT(path, 8000)); } catch (_) {}
  }));
}
self.addEventListener('install', event => {
  /* أول حاجة: صفحة التطبيق نفسها في الكاش المضمون — من غيرها مفيش أوفلاين خالص.
     بعدها الأساسيات بسقف وقت، والباقي بيكمل في الخلفية بعد التفعيل. */
  self.skipWaiting();
  event.waitUntil((async () => {
    try { await withTimeout(primeDoc(), 14000); } catch (_) {}
    const cap = new Promise(resolve => setTimeout(resolve, 20000));
    try { await Promise.race([precacheCore().catch(() => {}), cap]); } catch (_) {}
  })());
});

// الصفحة تعرض للمستخدم خيار التحديث؛ لذلك لا نستبدل النسخة الحالية تلقائيًا.
self.addEventListener('message', event => {
  /* الصفحة نفسها بتطلب من العامل إنه يحفظ نسختها في الكاش بعد ما تفتح —
     عشان الفتحة الجاية تبقى من الكاش على طول، حتى أول مرة بعد التثبيت.
     بنقرا من كاش المتصفح (force-cache) فمفيش أي تحميل زيادة على نت المستخدم. */
  if (event.data && event.data.type === 'STORE_PAGE') {
    event.waitUntil((async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        const url = String(event.data.url || './');
        const res = await fetch(new Request(url, { cache: 'force-cache' }));
        if (res && res.ok) {
          await cache.put(new Request(url, { cache: 'reload' }), res.clone());
          try { if (isRootDoc(new Request(url))) await storeDoc(res.clone()); } catch (_) {}
        }
      } catch (_) {}
    })());
  }

  /* الصفحة بتطلب ده قبل إعادة التحميل بعد تحديث: نزّل الصفحة الجديدة واحفظها،
     بدل ما الصفحة تمسح الكاش كله (وده اللي كان بيضيّع نسخة الأوفلاين). */
  if (event.data && event.data.type === 'REFRESH_SHELL') {
    event.waitUntil((async () => {
      let ok = false;
      try { ok = await primeDoc(); } catch (_) {}
      try { if (event.ports && event.ports[0]) event.ports[0].postMessage({ ok: ok }); } catch (_) {}
    })());
  }

  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'CSH_NET_OFF') { OFFLINE_TEST = !!event.data.on; return; }
  if (event.data && event.data.type === 'CHECK_UPDATES') event.waitUntil(checkUpdates());
  if (event.data && event.data.type === 'PRECACHE_TOPUP') event.waitUntil(precache().catch(() => {}));
  if (event.data && event.data.type === 'CSH_PRECACHE_STATE') {
    event.waitUntil((async () => {
      let ok = false;
      try { const c = await caches.open(CACHE_NAME); ok = !!(await c.match('./__precache_ok')); } catch (_) {}
      try { if (event.source) event.source.postMessage({ type: 'CSH_PRECACHE_STATE', done: ok, left: Number(self.__cshPrecacheLeft) || 0 }); } catch (_) {}
    })());
    return;
  }
});

// أي ملف صفحة أو كود اترفع من جديد يتحدّث في الكاش، حتى من غير تغيير رقم النسخة.
let checking = null;
function checkUpdates() {
  if (!checking) checking = (async () => {
    const cache = await caches.open(CACHE_NAME);
    let changed = false;
    for (const request of await cache.keys()) {
      const url = new URL(request.url);
      if (url.origin !== self.location.origin || !/(\/|\.html|\.js)$/.test(url.pathname)) continue;
      try {
        const fresh = await fetch(request.url, { cache: 'no-cache' });
        if (!fresh.ok) continue;
        const old = await cache.match(request);
        const [a, b] = await Promise.all([old.arrayBuffer(), fresh.clone().arrayBuffer()]);
        const x = new Uint8Array(a), y = new Uint8Array(b);
        if (x.length === y.length && x.every((v, i) => v === y[i])) continue;
        await cache.put(request, fresh);
        changed = true;
      } catch (_) {
        // أوفلاين: سيب النسخة المحفوظة زي ما هي.
      }
    }
    if (changed) {
      const pages = await self.clients.matchAll({ type: 'window' });
      pages.filter(c => c.url.startsWith(self.registration.scope))
        .forEach(c => c.postMessage({ type: 'CONTENT_UPDATED' }));
    }
  })().finally(() => { checking = null; });
  return checking;
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    /* نتأكد إن صفحة التطبيق موجودة في الكاش الجديد قبل ما نمسح القديم */
    try { await ensureDoc(); } catch (_) {}
    const keys = await caches.keys();
    const old = keys.filter(key => key.startsWith('csh-coach-') && key !== CACHE_NAME);
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
    /* كمال التخزين في الخلفية — بس لو الكاش جديد/فاضي. قبل كده كان بيعيد تحميل كل الملفات
       مع كل تحديث للعامل، وده اللي كان بيخلّي الصفحة تحس إنها بتعمل refresh على نت ضعيف. */
    try {
      const cc = await caches.open(CACHE_NAME);
      const have = await cc.keys();
      /* بنكمّل الناقص في كل تفعيل (مش بس لما الكاش فاضي): الملفات المتخزّنة بتتخطى،
         فالتكلفة صفر لو مفيش ناقص، ولو التثبيت اتقطع عند المهلة بيكمّل من هنا. */
      if (have.length < APP_SHELL.length) await precache();
    } catch (_) {}
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const scope = self.registration.scope;
  const target = new URL(
    event.notification.data && event.notification.data.url || './',
    scope
  ).href;
  event.waitUntil((async () => {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const targetInScope = target.startsWith(scope);
    const existing = targetInScope ? clients.find(client => client.url.startsWith(scope)) : null;
    if (existing) {
      await existing.focus();
      if ('navigate' in existing && existing.url !== target) await existing.navigate(target);
      return;
    }
    await self.clients.openWindow(target);
  })());
});

/* (navigationFallback اتنقلت فوق مع باقي دوال الأوفلاين) */

async function networkFirstNavigation(request) {
  try {
    const response = await withTimeout(fetch(request), NETWORK_TIMEOUT);
    if (response && response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
      return response;
    }
    throw new Error(`navigation-${response ? response.status : 'failed'}`);
  } catch (_) {
    return navigationFallback(request);
  }
}

function deferBg(event) {
  let resolve;
  const p = new Promise(r => { resolve = r; });
  event.waitUntil(p);
  return work => { Promise.resolve(work).then(resolve, resolve); };
}

/* ===== صفحات /index.html =====
   لو الرابط جاي بصيغة /folder/index.html، بنعامله كإنه صفحة المجلد /folder/ —
   وبنشيل علامة الـredirect من الرد قبل ما نرجّعه للـnavigation.
   السبب: المتصفح بيرفض رد redirected جاي من service worker للـnavigation،
   وده اللي كان بيطلّع «لا يمكن الوصول إلى الموقع / ERR_FAILED» عند الرجوع. */
function navRequest(request) {
  try {
    const u = new URL(request.url);
    if (!isSameOrigin(u)) return request;
    let changed = false;
    if (/\/index\.html$/i.test(u.pathname)) {
      u.pathname = u.pathname.replace(/index\.html$/i, '');
      changed = true;
    } else if (/\.html?$/i.test(u.pathname)) {
      /* نفس المشكلة مع أي صفحة بتتنشر بصيغة /x.html: السيرفر بيعمل تحويل
         للعنوان من غير .html، فالطلب لازم يبقى على العنوان النضيف. */
      u.pathname = u.pathname.replace(/\.html?$/i, '');
      changed = true;
    }
    if (changed) {
      return new Request(u.href, { headers: request.headers, credentials: 'same-origin', mode: 'same-origin' });
    }
  } catch (_) {}
  return request;
}
function plainResponse(res) {
  if (!res || !res.redirected) return res;
  try {
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers });
  } catch (_) { return res; }
}

async function fastNavigation(request, event) {
  const bg = deferBg(event);
  // افتح النسخة المخزنة فورًا وحدّثها في الخلفية (بدل انتظار تحميل 2MB من الشبكة).
  const req = navRequest(request);
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req, { ignoreSearch: true });
  const refresh = fetch(req).then(response => {
    const clean = plainResponse(response);
    if (clean && clean.ok) {
      try { cache.put(req, clean.clone()); } catch (_) {}
      /* كل فتحة ناجحة بتحدّث نسخة الأوفلاين المضمونة كمان */
      if (isRootDoc(req)) { try { storeDoc(clean.clone()); } catch (_) {} }
    }
    return clean;
  }).catch(() => null);
  bg(refresh);
  if (cached) return plainResponse(cached);
  const fresh = await refresh;
  return fresh || navigationFallback(req);
}

async function staleWhileRevalidate(request, event) {
  const bg = deferBg(event);
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });

  const refresh = fetch(request).then(response => {
    if (response && response.ok) return putIfValid(cache, request, response);
    return response;
  }).catch(() => null);

  // حدّث الكاش في الخلفية، لكن أعد النسخة المخزنة فورًا إن وجدت.
  bg(refresh);
  return cached || (await refresh) || Response.error();
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  /* صور /assets/ (اللوجو) بره نطاق العامل، فالصفحة اللي هو مسيطر عليها بيجيله طلباتها كلها.
     بنخدمها من كاش مشترك (csh-assets-v1) — اللوجو نفسه ملف واحد، مفيش أي نسخة تانية. */
  if (url.origin === self.location.origin && url.pathname.indexOf('/assets/') === 0) {
    event.respondWith((async () => {
      const ac = await caches.open('csh-assets-v1');
      const hit = (await ac.match(request, { ignoreSearch: true })) || (await ac.match(url.pathname, { ignoreSearch: true }));
      if (hit) return hit;
      try {
        const res = await fetch(request);
        if (res && res.ok) { try { await ac.put(url.pathname, res.clone()) } catch (_) {} }
        return res;
      } catch (_) {
        return Response.error();
      }
    })());
    return;
  }

  /* صفحات HTML: الشبكة أولًا. الكاش للطوارئ وقت الأوفلاين بس — عشان مفيش نسخة قديمة تتقدم */
  const isHtml = request.mode === 'navigate'
    || (request.headers.get('accept') || '').indexOf('text/html') > -1
    || /\.html$/i.test(url.pathname)
    || url.pathname.endsWith('/');
  /* صفحات HTML: الكاش أولًا — الصفحة المحفوظة تفتح فورًا على أي نت، والتحديث بيحصل
     في الخلفية بطلب شرطي (مرة كل 10 دقايق لكل ملف). الشبكة بقت الخطة البديلة بس
     لما مفيش نسخة محفوظة أصلًا. قبل كده كانت «الشبكة أولًا بمهلة 6 ثواني»، ودي كانت
     سبب إن التطبيق يقف على «بيتحمل» كل فتحة على نت ضعيف. */
  if (url.origin === self.location.origin && isHtml) {
    event.respondWith(fastNavigation(request, event));
    return;
  }

  // مكتبات Firebase ثابتة الإصدار: الكاش أولًا ثم الشبكة.
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      /* الملف ممكن يتطلب بـ?v= ويتخزن من غيره (أو العكس) — بنطابق من غير الكويري
         عشان الصور والستايلات تطلع أوفلاين مهما اختلف رقم النسخة. */
      const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(request));
      if (cached) return cached;
      try {
        const response = await fetch(request);
        return putIfValid(cache, request, response);
      } catch (_) {
        return Response.error();
      }
    })());
    return;
  }

  // خط Cairo: يُحفظ بعد أول تحميل ويستمر حتى بعد إعادة تشغيل التطبيق.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith((async () => {
      const cache = await caches.open(FONT_CACHE);
      /* الملف ممكن يتطلب بـ?v= ويتخزن من غيره (أو العكس) — بنطابق من غير الكويري
         عشان الصور والستايلات تطلع أوفلاين مهما اختلف رقم النسخة. */
      const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(request));
      if (cached) return cached;
      try {
        const response = await fetch(request);
        return putIfValid(cache, request, response);
      } catch (_) {
        return Response.error();
      }
    })());
    return;
  }

  /* صور التمارين (أغلفة الفيديوهات) بتتقرا من نفس مخزن الفيديوهات، فبتشتغل أوفلاين
     زي تطبيق المتدرب. أول ما تتحمل مرة على النت بتتحفظ وبتتخدم من الجهاز بعد كده. */
  if (request.destination === 'image' || /\.(jpe?g|png|webp)(?:$|\?)/i.test(url.href)) {
    const isExerciseMedia = url.origin === self.location.origin &&
      (/\/assets\//.test(url.pathname));
    if (isExerciseMedia) {
      event.respondWith((async () => {
        const cache = await caches.open('csh-exercise-videos-v1');
        const cached = await cache.match(request.url, { ignoreSearch: true });
        if (cached) return cached;
        if (OFFLINE_TEST) return Response.error();
        try {
          const res = await fetch(request);
          if (res && res.ok) { try { await cache.put(request.url, res.clone()) } catch (_) {} }
          return res;
        } catch (_) {
          return Response.error();
        }
      })());
      return;
    }
  }

  // Exercise videos downloaded by the user are served from device storage, including Range requests.
  if (request.destination === 'video' || /\.(mp4|webm|mov)(?:$|\?)/i.test(url.href) || url.hostname === 'ymove.app' || url.href.startsWith('https://laurentwu.github.io/open-exercises-dataset/media/')) {
    event.respondWith((async () => {
      const cache = await caches.open('csh-exercise-videos-v1');
      const cached = await cache.match(request.url);
      if (cached) {
        const m = /bytes=(\d*)-(\d*)/.exec(request.headers.get('range') || '');
        if (!m || (!m[1] && !m[2]) || cached.type === 'opaque') return cached;
        const blob = await cached.blob();
        const start = m[1] ? Number(m[1]) : Math.max(0, blob.size - Number(m[2]));
        const end = m[1] && m[2] ? Math.min(Number(m[2]), blob.size - 1) : blob.size - 1;
        if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } });
        return new Response(blob.slice(start, end + 1), { status: 206, headers: {
          'Content-Type': cached.headers.get('Content-Type') || 'video/mp4',
          'Content-Range': 'bytes ' + start + '-' + end + '/' + blob.size,
          'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
      }
      if (OFFLINE_TEST) return Response.error();
      return fetch(request);
    })());
    return;
  }

  if (!isSameOrigin(url)) return;

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(fastNavigation(request, event));
    return;
  }

  // ملفات JavaScript/CSS والصور تُعرض من الكاش فورًا مع تحديث خلفي.
  if (isStaticRequest(request)) {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});
/* ==== Web Push من سيرفرنا (VAPID) — لازم يكون فيه مستمع push وإلا الإشعار بيتمسح بصمت ==== */
const CSH_PUSH_WORKER = 'https://csh-push.cshcoach.workers.dev';
const CSH_STORE = 'https://csh-store.cshcoach.workers.dev';
/* بنجرب المخزن المستقل الأول، وبعده الوركر — عشان رفعات csh-push ما توقفش الإشعارات */
async function pushFetch(path, opts){
  const list = [CSH_STORE, CSH_PUSH_WORKER];
  let last = null;
  for(const b of list){
    try{ const r = await fetch(b + path, opts); if(r && r.ok) return r; last = r; }catch(e){ last = e; }
  }
  if(last && last.status) return last;
  throw last || new Error('push-unreachable');
}
self.addEventListener('push', event => {
  event.waitUntil((async () => {
    /* الإشعار بيصحّي العامل والتطبيق مقفول: نستغلها إننا ننزّل نسخة جديدة
       من التطبيق في الخلفية، فلما الكابتن يفتح يلاقيها جاهزة بدل القديمة. */
    try { await self.registration.update(); } catch (e) {}
    let d = null;
    try { d = event.data ? event.data.json() : null; } catch (e) { d = null; }
    if (!d || !d.title) {
      try {
        const sub = await self.registration.pushManager.getSubscription();
        const k = String(sub && sub.endpoint || '').slice(-24);
        if (k) {
          const r = await pushFetch('/last?k=' + encodeURIComponent(k), { cache: 'no-store' });
          if (r.ok) d = await r.json();
        }
      } catch (e) {}
    }
    const title = (d && d.title) || 'الكابتن ششتاوي';
    const body = (d && d.body) || 'فيه تحديث جديد على التطبيق.';
    /* بلّغ السيرفر إن الإشعار وصل فعلًا — الكارت ما يقولش «شغالة» غير لما ده يحصل */
    try{
      const sub2 = await self.registration.pushManager.getSubscription();
      const kk = String(sub2 && sub2.endpoint || '').slice(-24);
      if(kk) await pushFetch('/seen?k=' + encodeURIComponent(kk), {cache:'no-store'});
    }catch(e){}
    /* التطبيق مفتوح؟ نقطة على مكان الإشعار بدل صوت (المستخدم طلب كده) */
    try{
      const cs = await self.clients.matchAll({type:'window', includeUncontrolled:true});
      for(const c of cs){ try{ c.postMessage({type:'csh-push', title:title, body:body, url:(d && d.url) || './'}); }catch(e){} }
    }catch(e){}
    await self.registration.showNotification(title, {
      body: body,
      tag: (d && d.tag) || 'csh-push',
      renotify: true,
      /* صوت الإشعار: من غير silent، ومعاه اهتزاز — أندرويد بيشغّل نغمة الإشعار العادية.
         لو الموبايل في وضع صامت أو إشعارات الموقع متظبطة «صامت»، النظام هو اللي بيمنع الصوت. */
      silent: false,
      vibrate: [300, 120, 300],
      requireInteraction: false,
      icon: './icon-192.png',
      badge: './icon-192.png',
      data: { url: (d && d.url) || './' }
    });
    // إشعار وصل فعلًا: نسجّل «seen» عند الوركر عشان نتأكد إن الهاندلر اشتغل على التليفون
    try {
      const sub = await self.registration.pushManager.getSubscription();
      const k = String((sub && sub.endpoint) || '').slice(-24);
      if (k) await pushFetch('/last?k=' + encodeURIComponent(k), { cache: 'no-store' });
    } catch (e) {}
  })());
});
