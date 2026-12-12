/* النسخة القديمة اتنقلت لـ coach-app/ — الملف ده بيمسح الكاش القديم ويلغي نفسه. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('csh-root-')) await caches.delete(key);
    }
    const scope = self.registration.scope;
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) {
      const path = client.url.split(/[?#]/)[0];
      if (path === scope || path === scope + 'index.html') client.navigate(client.url).catch(() => {});
    }
  })());
});
