/* Service worker قديم على الجذر: بيتخلّص من نفسه وينقل الجهاز لتطبيق الكابتن المعزول /coach-app/.
   مفيش كاش هنا عشان ما يتعارضش مع كاش coach-app و trainee-app (نفس النطاق). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try { await self.registration.unregister(); } catch (_) {}
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const scope = new URL('./', self.registration.scope);
    for (const c of clients) {
      const u = new URL(c.url);
      if (u.pathname === scope.pathname || u.pathname === scope.pathname + 'index.html') {
        const to = new URL('coach-app/', scope); to.search = u.search; to.hash = u.hash;
        try { await c.navigate(to.href); } catch (_) {}
      }
    }
  })());
});
