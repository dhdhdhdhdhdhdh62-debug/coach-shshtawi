/* Coach Shshtawy service worker — Offline-first مع تحديث آمن */
const CACHE_NAME = 'csh-trainee-2027-01-02.141';
let OFFLINE_TEST = false; // للاختبار بس: بيخدم من الكاش كإن النت مقفول
const META_CACHE = 'csh-trainee-meta-v1';   // وقت آخر فحص تحديث لكل ملف
const REVALIDATE_MS = 10 * 60 * 1000;       // لا نعيد فحص نفس الملف أكثر من مرة كل 10 دقائق
const FONT_CACHE = 'csh-trainee-fonts-v1';
const FB_VERSION = '10.12.2';
const NETWORK_TIMEOUT = 4500;

// FCM يعمل داخل Service Worker مستقل عن كود الصفحة.
try {
  importScripts(
    `https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-app-compat.js`,
    `https://www.gstatic.com/firebasejs/${FB_VERSION}/firebase-messaging-compat.js`
  );
  firebase.initializeApp({
    apiKey: 'AIzaSyAehRoeNAtfMpwiqcePoIWG5snBj-DBzOQ',
    authDomain: 'coach-shshtawy.firebaseapp.com',
    projectId: 'coach-shshtawy',
    storageBucket: 'coach-shshtawy.firebasestorage.app',
    messagingSenderId: '770758423675',
    appId: '1:770758423675:web:75903a4bec473b35b11ede'
  });
  const cshMessaging = firebase.messaging();
  cshMessaging.onBackgroundMessage(payload => {
    const notification = payload.notification || {};
    const data = payload.data || {};
    return self.registration.showNotification(
      notification.title || data.title || 'Coach Shshtawy',
      {
        body: notification.body || data.body || 'عندك تحديث جديد في التطبيق.',
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: data.tag || 'coach-shshtawy-update',
        data: { url: data.url || './' }
      }
    );
  });
} catch (_) {
  // يظل التطبيق يعمل حتى لو لم تُحمّل مكتبة FCM.
}

// الملفات الأساسية اللازمة لفتح التطبيق والصفحات الرئيسية دون اتصال.
const APP_SHELL = [
  './csh-followup-v1.js?v=1',
  './csh-install-v1.js?v=2',
  './../assets/csh-msg-v1.js?v=2',
  '../assets/fonts/cairo-arabic.woff2',
  '../assets/fonts/cairo-latin.woff2',
  '../coach-app/js/csh-idb-store-v1.js?v=3',
  './csh-more.js?v=1',
  './t-bundle-b-v1.js?v=1',
  './progress-v1.js?v=2',
  './csh-followup-v1.js?v=1',
  './csh-install-v1.js?v=2',
  '../csh-community-v1.js?v=6',
  './onboarding.js?v=1',
  './',
  './index.html',
  './trainee.html',
  './exercises.js',
  './csh-drop-v1.js?v=5',
  './csh-swap-v1.js?v=1',
  './local-video-bindings.js?v=7',
  './exercise-details.js?v=4',
  './csh-track.js?v=8',
  './assets/mqt.js?v=1',
  './assets/sfx.js?v=1',
  './assets/dhikr-rest.js?v=1',
  './exercise-stills.js?v=11',
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  './exercise-animations.js', "./real-exercise-videos.js",
  "./gifd.js",
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  "./offline-exercise-videos.js",
  './foods.js',
  './my-foods.js?v=1',
  './extras.js?v=1',
  './diet-plans.js',
  './exercise-explain.js?v=10',
  './exercise-explain.js?v=5',
  './firebase-config.js',
  '../assets/csh-auth-guard-v1.js?v=1',
  './trainee.webmanifest',
  './push.js?v=2',
  './features.js',
  './csh-weekly-nudge-v1.js?v=1',
  './load-mgmt.js',
  './social.js',
  './ai-coach.js?v=2',
  './icon-192.png',
  './banner-900.jpg',
  '../assets/logo/logo-mark.webp',
  './favicon-16.png',
  './favicon-32.png',
  './apple-touch-icon.png',
  './icon-512.png',
  '../assets/logo/logo-mark.png','../assets/csh-brand-lockup.css',
  './assets/splash-laptop.webp',
  './assets/splash-phone.webp',
  './icon-maskable-192.png',
  './icon-maskable-512.png'
];

// Animated exercise media shipped with the app; available without network.
APP_SHELL.push(...[172,173,176,177,178,179,180,181,184,187,188,191,192,193,194,195,196,199,202,204,207,208,209,212,213,216,218,220,222,223,225,227,228,229,233,235,236,237,238,239,246,247,248,250,252,253,254,258,259,261,262,264,266,267,268,275,277,278,282,283,284,288,292,293,294,295,296,297,299,302,303,304,306,309,310,314,315,316,318,319,403,405,407,408,409,410,415,416,417,420,421,424,425,427,428,429,430,431,432,434].map(id => './assets/motion-v2/' + id + '.svg'));

const FIREBASE_ENTRY = [
  'firebase-app.js',
  'firebase-auth.js',
  'firebase-firestore.js',
  'firebase-storage.js'
].map(file => `https://www.gstatic.com/firebasejs/${FB_VERSION}/${file}`);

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
    await cache.put(request, response.clone());
  }
  return response;
}

async function cacheFirebase(cache, url, seen = new Set()) {
  if (seen.has(url)) return;
  seen.add(url);

  try {
    const request = new Request(url, { cache: 'reload' });
    const response = await fetch(request);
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
  /* أهم خطوتين: صفحة التطبيق نفسها، قبل أي ملف تاني — عشان أوفلاين يشتغل بأسرع ما يمكن. */
  for (const page of ['./', './index.html']) {
    try {
      const req = new Request(page, { cache: 'reload' });
      const res = await fetch(req);
      await putIfValid(cache, req, res);
    } catch (_) {}
  }
  const LIGHT = APP_SHELL.filter(p => !/assets\/(still|motion-v2)\/|assets\/\d+\.webp/.test(p));
  /* بنتخطى المتخزّن خلاص ونحدّث الحالة، عشان الفتحة البطيئة تكمّل في التفعيل اللي بعده
     بدل ما تبدأ من الصفر وتقطع عند المهلة — وده اللي كان بيخلي الأوفلاين يشتغل مرة ويفشل مرة. */
  let done = 0;
  await Promise.all(LIGHT.map(async path => {
    try {
      if (await cache.match(new Request(path))) { done++; return; }
      const request = new Request(path, { cache: 'reload' });
      const response = await fetch(request);
      await putIfValid(cache, request, response);
      done++;
    } catch (_) {
      // بعض الملفات الاختيارية قد لا تكون موجودة في كل نسخة منشورة.
    }
  }));
  try {
    const total = LIGHT.length + 2;
    if (done + 2 >= total) await cache.put(new Request('./__precache_ok'), new Response(String(Date.now())));
    self.__cshLeft = Math.max(0, LIGHT.length - done);
  } catch (_) {}

  const seen = new Set();
  await Promise.all(FIREBASE_ENTRY.map(url => cacheFirebase(cache, url, seen)));

  // لو ملف أساسي ما نزلش، فشّل التثبيت: النسخة القديمة تفضل شغالة والمتصفح يعيد المحاولة.
  const core = ['./index.html', './exercises.js', './firebase-config.js', './gifd.js', ...FIREBASE_ENTRY];
  for (const url of core) {
    if (!(await cache.match(url))) throw new Error('precache-missing: ' + url);
  }
}

self.addEventListener('install', event => {
  /* أول حاجة: صفحة التطبيق نفسها في الكاش المضمون — من غيرها مفيش أوفلاين خالص.
     بعدها التخزين المسبق محاولة مش شرط: ملف ناقص أو شبكة بطيئة مايمنعوش تفعيل العامل الجديد. */
  self.skipWaiting();
  event.waitUntil((async () => {
    try { await withTimeout(primeDoc(), 14000); } catch (_) {}
    const cap = new Promise(resolve => setTimeout(resolve, 45000));
    try { await Promise.race([precache().catch(() => {}), cap]); } catch (_) {}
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
  if (event.data && event.data.type === 'CSH_PRECACHE_STATE') {
    event.waitUntil((async () => {
      let ok = false;
      try { const c = await caches.open(CACHE_NAME); ok = !!(await c.match('./__precache_ok')); } catch (_) {}
      try { if (event.source) event.source.postMessage({ type: 'CSH_PRECACHE_STATE', done: ok, left: Number(self.__cshLeft) || 0 }); } catch (_) {}
    })());
    return;
  }
  if (event.data && event.data.type === 'CHECK_UPDATES') event.waitUntil(checkUpdates());
});

// أي ملف صفحة أو كود اترفع من جديد يتحدّث في الكاش، حتى من غير تغيير رقم النسخة.
let checking = null;
let lastCheck = 0;
function checkUpdates() {
  if (Date.now() - lastCheck < 5 * 60 * 1000) return Promise.resolve();
  lastCheck = Date.now();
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
  event.waitUntil((async () => { try { const c = await caches.open(CACHE_NAME); if (!(await c.match('./__precache_ok'))) { const cap=new Promise(r=>setTimeout(r,30000)); await Promise.race([precache().catch(()=>{}), cap]); } } catch (_) {} })());
  event.waitUntil((async () => {
    /* نتأكد إن صفحة التطبيق موجودة في الكاش الجديد قبل ما نمسح القديم */
    try { await ensureDoc(); } catch (_) {}
    const keys = await caches.keys();
    const old = keys.filter(key => key.startsWith('csh-trainee-') && key !== CACHE_NAME && key !== FONT_CACHE && key !== META_CACHE);
    await Promise.all(old.map(key => caches.delete(key)));
    // صور اتبدلت: امسح النسخ القديمة المحفوظة للأوفلاين
    const saved = await caches.open('csh-exercise-videos-v1');
    const changed = /\/assets\/(still\/)?(5|16|110|192|405|42|44|47|48|51|52|54|58|60|61|64|65|68|70|71|76|77|78|83|85|86|87|89|96|97|98|99|101|102|104|105|109|111|113|116|117|119|124|127|128|132|135|137|139|144|145|155|159|161|168|169|170|401|402|411|412|413|414|418|419|438|439|440|441|442|443|444|172|282|180|173|409|408|403|3|181|410|303|41|39|8|125|84|56|258|196|4|445|222|223|225|227|228|229|231|233|235|236|237|238|239|246|247|248|250|252|253|254|258|259|261|262|264|266|267|268|288|292|293|296|309|310|314|315|316|318|319|403|404|405|406|408|409|410|437|445|446|447|448|449)b?\.(jpg|webp)$/;
    for (const r of await saved.keys()) if (changed.test(r.url)) await saved.delete(r);
    await self.clients.claim();
    /* نسخة جديدة اتركبت: أي صفحة مفتوحة تتحمّل مرة واحدة على البناء الجديد */
    if (old.length) {
      try {
        const cs = await self.clients.matchAll({ type: 'window' });
        cs.forEach(c => {
          /* اللي فتح نفسه بتحديث صريح (?v=) يبقى على النسخة الجديدة خلاص —
             إعادة تحميله تاني كانت بتعمل تحميل مزدوج من غير داعي. */
          try { if (new URL(c.url).searchParams.has('v')) return; } catch (_) {}
          try { c.navigate(c.url).catch(() => {}) } catch (_) {}
        });
      } catch (_) {}
    }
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

function navRequest(request) {
  try {
    const u = new URL(request.url);
    if (/\/index\.html$/i.test(u.pathname)) {
      u.pathname = u.pathname.replace(/index\.html$/i, '');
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
  /* لو الصفحة طالبة تحديث صريح (?v=نسخة) لازم نقراها من الشبكة، مش من الكاش:
     الكاش بيتطابق مع تجاهل البحث، فكان التحديث يرجّع نفس الصفحة القديمة ويفضل
     المتدرب على نسخة قديمة للأبد. */
  try {
    const u = new URL(request.url);
    if (u.searchParams.has('v')) return await networkFirstNavigation(request);
  } catch (_) {}
  const bg = deferBg(event);
  const req = navRequest(request);
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) {
    bg(revalidate(req));
    return cached;
  }
  try {
    const fresh = plainResponse(await withTimeout(fetch(req), NETWORK_TIMEOUT));
    if (fresh && fresh.ok) {
      bg(cache.put(req, fresh.clone()));
      /* كل فتحة ناجحة بتحدّث نسخة الأوفلاين المضمونة كمان */
      if (isRootDoc(req)) { try { storeDoc(fresh.clone()); } catch (_) {} }
    }
    return fresh;
  } catch (_) {
    return navigationFallback(req);
  }
}

// السبب الجذري للبطء: كل فتح للتطبيق كان يعيد تحميل index.html (426KB) و gifd.js (1.3MB) وكل ملف ثابت من الشبكة
// حتى لو لم يتغير، فتتزاحم مع تحميل الصفحة على النت الضعيف. الآن: نُظهر النسخة المخزنة فورًا، ونفحص التحديث
// بطلب شرطي (If-None-Match → 304 بدون جسم) وبحد أقصى مرة كل REVALIDATE_MS لكل ملف.
async function dueForRevalidate(url) {
  try {
    const meta = await caches.open(META_CACHE);
    const hit = await meta.match(url);
    if (hit) {
      const t = Number(await hit.text());
      if (t && Date.now() - t < REVALIDATE_MS) return false;
    }
    await meta.put(url, new Response(String(Date.now())));
  } catch (_) {}
  return true;
}

function deferBg(event) {
  let resolve;
  const p = new Promise(r => { resolve = r; });
  event.waitUntil(p);
  return work => { Promise.resolve(work).then(resolve, resolve); };
}

async function revalidate(request) {
  if (!(await dueForRevalidate(request.url))) return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await fetch(new Request(request.url, { cache: 'no-cache', credentials: 'same-origin' }));
    if (response && response.ok) await putIfValid(cache, request, response);
  } catch (_) {}
  return null;
}

async function staleWhileRevalidate(request, event) {
  const bg = deferBg(event);
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) {
    bg(revalidate(request));   // في الخلفية، ومحدود بمرة كل 10 دقائق
    return cached;
  }
  // غير مخزّن: نحمّله مع مهلة حتى لا يتعلّق على نت ضعيف.
  try {
    const fresh = await withTimeout(fetch(request), NETWORK_TIMEOUT * 3);
    if (fresh && fresh.ok) await putIfValid(cache, request, fresh);
    return fresh;
  } catch (_) {
    return Response.error();
  }
}

self.addEventListener('fetch', event => {
  /* وضع اختبار الأوفلاين: كل حاجة من الكاش بس، وأي حاجة مش متخزّنة بترجع فشل —
     نفس اللي بيحصل والنت مقفول بالظبط. */
  if (OFFLINE_TEST) {
    const u0 = new URL(event.request.url);
    event.respondWith((async () => {
      try {
        const c = await caches.open(CACHE_NAME);
        const hit = (await c.match(event.request, { ignoreSearch: true })) || (await c.match(u0.pathname, { ignoreSearch: true }));
        return hit || Response.error();
      } catch (_) { return Response.error(); }
    })());
    return;
  }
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

  /* صفحات HTML: الشبكة أولًا. الكاش للطوارئ وقت الأوفلاين بس */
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
      const cached = await cache.match(request);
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
      const cached = await cache.match(request);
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
      /* مش محفوظ: نجيبه ونسجله أوفلاين تلقائيًا بعد أول تشغيل */
      try {
        const fresh = await fetch(request);
        if (fresh && (fresh.ok || fresh.status === 206)) {
          try {
            if (!request.headers.get('range')) { cache.put(request.url, fresh.clone()); }
            else { fetch(request.url).then(r => { if (r && r.ok) cache.put(request.url, r.clone()); }).catch(() => {}); }
          } catch (_) {}
        }
        return fresh;
      } catch (_) { return Response.error(); }
    })());
    return;
  }

  if (!isSameOrigin(url)) return;

  // صفحة العرض التسويقية (/offer/) دايمًا من الشبكة، عشان الزائر يشوف آخر نسخة.
  if (url.pathname.includes('/trainee-app/offer/')) return;

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(fastNavigation(request, event));
    return;
  }

  // الصور: الكاش أولًا من غير فحص تحديث في الخلفية (أخف بكتير)، وبتتجدد مع رقم نسخة الكاش.
  if (url.origin === self.location.origin && /\.(jpe?g|webp|png|svg|gif)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(request);
      if (hit) return hit;
      try {
        const r = await fetch(request);
        if (r.ok) return putIfValid(cache, request, r);
        return (await caches.match(request.url)) || r;
      } catch (_) { return (await caches.match(request.url)) || Response.error(); }
    })());
    return;
  }

  // ملفات JavaScript/CSS والصور تُعرض من الكاش فورًا مع تحديث خلفي.
  if (isStaticRequest(request)) {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});


/* ==== Web Push من سيرفرنا (VAPID) — من غير المستمع ده الإشعار بيتمسح بصمت ====
   نفس نمط coach-app/sw.js بس بمسارات وأيقونات تطبيق المتدرب.
   الرسالة ممكن تيجي معبّاة في الـpush نفسه، ولو فاضية بنجيب آخر رسالة محفوظة عند الوركر. */
const CSH_PUSH_WORKER = 'https://csh-push.cshcoach.workers.dev';
const CSH_STORE = 'https://csh-store.cshcoach.workers.dev';
/* يوم المتدرب: التطبيق بيكتب علامة في الكاش فيها إذا سجل تمرين أو أكل النهاردة،
   وتذكير «لسه ما سجلتش النهاردة» بيتلغي لو العلامة دي اتحدثت قبل ميعاد الإشعار. */
const CSH_DAY_CACHE = 'csh-day-v1';
const CSH_DAY_KEY = '/__csh_day';
function cshCairoYmd(){
  try{
    const p = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const g = k => { const x = p.find(v => v.type === k); return x ? x.value : '' };
    const s = g('year') + '-' + g('month') + '-' + g('day');
    if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  }catch(e){}
  return new Date().toISOString().slice(0,10);
}
async function cshDayFlag(){
  try{
    const c = await caches.open(CSH_DAY_CACHE);
    const hit = await c.match(CSH_DAY_KEY);
    if(!hit) return null;
    const f = await hit.json();
    return (f && f.d === cshCairoYmd()) ? f : null;
  }catch(e){ return null }
}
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
    let d = null;
    try { d = event.data ? event.data.json() : null; } catch (e) { d = null; }
    let k = '';
    try {
      const sub = await self.registration.pushManager.getSubscription();
      k = String((sub && sub.endpoint) || '').slice(-24);
    } catch (e) {}
    if (!d || !d.title) {
      try {
        if (k) {
          const r = await pushFetch('/last?k=' + encodeURIComponent(k), { cache: 'no-store' });
          if (r.ok) d = await r.json();
        }
      } catch (e) {}
    }
    /* تنبيه «لسه ما سجلتش» بيتلغي لو المتدرب سجل اللي التنبيه بيتكلم عنه قبل ميعاده */
    const pTitle = String((d && d.title) || '');
    if (pTitle.indexOf('ما سجلتش') >= 0) {
      const dayF = await cshDayFlag();
      if (dayF) {
        const wOnly = pTitle.indexOf('تمرين') >= 0;
        const fOnly = pTitle.indexOf('أكل') >= 0;
        if ((wOnly && dayF.w) || (fOnly && dayF.f) || (!wOnly && !fOnly && (dayF.w || dayF.f))) return;
      }
    }
    const title = (d && d.title) || 'الكابتن ششتاوي';
    const body = (d && d.body) || 'فيه تحديث جديد على التطبيق.';
    /* بلّغ السيرفر إن الإشعار وصل فعلًا واتعرض على الجهاز */
    try { if (k) await pushFetch('/seen?k=' + encodeURIComponent(k), { cache: 'no-store' }); } catch (e) {}
    await self.registration.showNotification(title, {
      body: body,
      tag: (d && d.tag) || 'csh-trainee-push',
      renotify: true,
      /* صوت الإشعار: من غير silent، ومعاه اهتزاز — أندرويد بيشغّل نغمة الإشعار العادية */
      silent: false,
      vibrate: [300, 120, 300],
      requireInteraction: false,
      icon: './icon-192.png',
      badge: './icon-192.png',
      data: { url: (d && d.url) || './' }
    });
  })());
});

/* ==== مؤقتات الصفحة: الراحة والمكملات ====
   الصفحة بتسلّم العامل وقت النهاية، والعامل ينبّه في الميعاد حتى لو الصفحة اتجمّدت في الخلفية.
   لو الصفحة نبّهت الأول، نفس الـtag بيمنع تكرار الإشعار. */
let cshRestT = null, cshSuppT = null;
self.addEventListener('message', event => {
  const d = (event && event.data) || {};
  try{
    if(d.type === 'csh-arm-rest'){
      const ms = Number(d.endAt) - Date.now();
      if(cshRestT){ clearTimeout(cshRestT); cshRestT = null; }
      if(!(ms > 0) || ms > 3*3600*1000) return;
      cshRestT = setTimeout(() => {
        cshRestT = null;
        self.registration.showNotification('خلصت الراحة 💪', {
          body: String(d.body || 'يلا للجولة الجاية').slice(0,120),
          tag: 'csh-rest-done', renotify: true, vibrate: [200,100,200],
          icon: './icon-192.png', badge: './icon-192.png', data: { url: './' }
        }).catch(() => {});
      }, ms);
      return;
    }
    if(d.type === 'csh-cancel-rest'){
      if(cshRestT){ clearTimeout(cshRestT); cshRestT = null; }
      return;
    }
    if(d.type === 'csh-arm-supp'){
      const ms = Number(d.endAt) - Date.now();
      if(cshSuppT){ clearTimeout(cshSuppT); cshSuppT = null; }
      if(!(ms > 0) || ms > 6*3600*1000) return;
      cshSuppT = setTimeout(() => {
        cshSuppT = null;
        const nm = String(d.name || '').slice(0,60);
        self.registration.showNotification('💊 تذكير المكمل', {
          body: ('ميعاد ' + nm + (d.dose ? (' — ' + String(d.dose).slice(0,60)) : '')).slice(0,140),
          tag: 'supp-' + nm, renotify: true, vibrate: [180,80,180],
          icon: './icon-192.png', badge: './icon-192.png', data: { url: './' }
        }).catch(() => {});
      }, ms);
    }
  }catch(e){}
});
