/* Coach Shshtawi service worker — Offline-first مع تحديث آمن */
const CACHE_NAME = 'csh-trainee-v73';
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
      notification.title || data.title || 'Coach Shshtawi',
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
  './',
  './index.html',
  './trainee.html',
  './exercises.js',
  './assets/mm.js?v=1',
  './assets/mqt.js?v=1',
  './assets/sfx.js?v=1',
  './exercise-animations.js', "./real-exercise-videos.js",
  "./gifd.js",
  './assets/gif/1.webp',
  './assets/gif/2.webp',
  './assets/gif/11.webp',
  './assets/gif/12.webp',
  './assets/gif/17.webp',
  './assets/gif/18.webp',
  './assets/gif/24.webp',
  './assets/gif/40.webp',
  './assets/gif/46.webp',
  './assets/gif/53.webp',
  './assets/gif/56.webp',
  './assets/gif/57.webp',
  './assets/gif/62.webp',
  './assets/gif/82.webp',
  './assets/gif/91.webp',
  './assets/gif/92.webp',
  './assets/gif/95.webp',
  './assets/gif/107.webp',
  './assets/gif/110.webp',
  './assets/gif/118.webp',
  './assets/gif/121.webp',
  './assets/gif/125.webp',
  './assets/gif/130.webp',
  './assets/gif/133.webp',
  './assets/gif/134.webp',
  './assets/gif/136.webp',
  './assets/gif/138.webp',
  './assets/gif/142.webp',
  './assets/gif/149.webp',
  './assets/gif/151.webp',
  './assets/gif/154.webp',
  './assets/gif/156.webp',
  './assets/gif/162.webp',
  './assets/gif/165.webp',
  './assets/gif/166.webp',
  './assets/gif/184.webp',
  './assets/gif/187.webp',
  './assets/gif/192.webp',
  './assets/gif/202.webp',
  './assets/gif/207.webp',
  './assets/gif/214.webp',
  './assets/gif/218.webp',
  './assets/gif/222.webp',
  './assets/gif/225.webp',
  './assets/gif/228.webp',
  './assets/gif/229.webp',
  './assets/gif/233.webp',
  './assets/gif/235.webp',
  './assets/gif/237.webp',
  './assets/gif/248.webp',
  './assets/gif/250.webp',
  './assets/gif/252.webp',
  './assets/gif/253.webp',
  './assets/gif/254.webp',
  './assets/gif/259.webp',
  './assets/gif/261.webp',
  './assets/gif/264.webp',
  './assets/gif/266.webp',
  './assets/gif/267.webp',
  './assets/gif/268.webp',
  './assets/gif/288.webp',
  './assets/gif/292.webp',
  './assets/gif/293.webp',
  './assets/gif/296.webp',
  './assets/gif/320.webp',
  "./offline-exercise-videos.js",
  './foods.js',
  './my-foods.js?v=1',
  './extras.js?v=1',
  './diet-plans.js',
  './firebase-config.js',
  './trainee.webmanifest',
  './push.js',
  './features.js',
  './load-mgmt.js',
  './social.js',
  './ai-coach.js',
  './icon-192.png',
  './icon-512.png',
  './logo-mark.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png'
];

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

async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(APP_SHELL.map(async path => {
    try {
      const request = new Request(path, { cache: 'reload' });
      const response = await fetch(request);
      await putIfValid(cache, request, response);
    } catch (_) {
      // بعض الملفات الاختيارية قد لا تكون موجودة في كل نسخة منشورة.
    }
  }));

  const seen = new Set();
  await Promise.all(FIREBASE_ENTRY.map(url => cacheFirebase(cache, url, seen)));

  // لو ملف أساسي ما نزلش، فشّل التثبيت: النسخة القديمة تفضل شغالة والمتصفح يعيد المحاولة.
  const core = ['./index.html', './exercises.js', './firebase-config.js', './gifd.js', ...FIREBASE_ENTRY];
  for (const url of core) {
    if (!(await cache.match(url))) throw new Error('precache-missing: ' + url);
  }
}

self.addEventListener('install', event => {
  event.waitUntil(precache());
});

// الصفحة تعرض للمستخدم خيار التحديث؛ لذلك لا نستبدل النسخة الحالية تلقائيًا.
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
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
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('csh-trainee-') && key !== CACHE_NAME && key !== FONT_CACHE && key !== META_CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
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

async function navigationFallback(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;

  const path = new URL(request.url).pathname.toLowerCase();
  const page = './index.html';
  return (await cache.match(page)) || Response.error();
}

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

async function fastNavigation(request, event) {
  // افتح النسخة المخزنة فورًا (مهم في الجيم والنت ضعيف) وحدّثها في الخلفية بطلب شرطي محدود.
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) {
    revalidate(cache, request, event);
    return cached;
  }
  // أول زيارة لهذه الصفحة: شبكة بمهلة، وبعدها نرجع لقشرة التطبيق المخزنة بدل الانتظار بلا نهاية.
  try {
    const fresh = await withTimeout(fetch(request), NETWORK_TIMEOUT);
    if (fresh && fresh.ok) event.waitUntil(cache.put(request, fresh.clone()));
    return fresh;
  } catch (_) {
    return navigationFallback(request);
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

async function revalidate(cache, request, event) {
  if (!(await dueForRevalidate(request.url))) return null;
  const job = fetch(new Request(request.url, { cache: 'no-cache', credentials: 'same-origin' }))
    .then(response => {
      if (response && response.ok) return putIfValid(cache, request, response);
      return response;
    }).catch(() => null);
  event.waitUntil(job);
  return job;
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) {
    revalidate(cache, request, event);   // في الخلفية، ومحدود بمرة كل 10 دقائق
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
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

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
