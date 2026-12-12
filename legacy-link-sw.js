/* يخلّي لينكات المتدربين القديمة (trainee.html#TOKEN) تفتح من غير نت. */
const CACHE = 'csh-legacy-link-v1';
const PAGE = './trainee.html';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(PAGE);
    const refresh = fetch(PAGE, { cache: 'no-cache' }).then(async r => {
      if (r.ok) await cache.put(PAGE, r.clone());
      return r;
    });
    event.waitUntil(refresh.catch(() => {}));
    return cached || refresh;
  })());
});
