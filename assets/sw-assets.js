/* عامل صغير لنطاق /assets/ بس.
   السبب: عامر التطبيقين مسجّلين على /coach-app/ و/trainee-app/، فمش بيقدروا يخدموا طلبات /assets/،
   وكان اللوجو بيطلع مقطوع أوفلاين. اللوجو ملف واحد بس — مفيش أي نسخة تانية هنا. */
const CACHE = 'csh-assets-v1';
const CORE = ['/assets/logo/logo-mark.png'];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async u => {
      try {
        if (await cache.match(u, { ignoreSearch: true })) return;
        const res = await fetch(u, { cache: 'reload' });
        if (res && res.ok) await cache.put(u, res.clone());
      } catch (_) {}
    }));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k.startsWith('csh-assets-') && k !== CACHE).map(k => caches.delete(k)));
    } catch (_) {}
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  let url;
  try { url = new URL(event.request.url) } catch (_) { return }
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith('/assets/')) return;
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = (await cache.match(event.request, { ignoreSearch: true })) || (await cache.match(url.pathname, { ignoreSearch: true }));
    if (hit) return hit;
    try {
      const res = await fetch(event.request);
      if (res && res.ok) { try { await cache.put(url.pathname, res.clone()) } catch (_) {} }
      return res;
    } catch (_) {
      return Response.error();
    }
  })());
});
