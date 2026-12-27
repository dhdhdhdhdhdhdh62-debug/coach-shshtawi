/* عامل خدمة قديم (نسخة سابقة من تطبيق الكابتن) — اتقفل.
   مبقى بيتسجل من أي صفحة، وبنسيبه هنا عشان أي موبايل لسه فيه النسخة القديمة
   يتشال منها: بنمسح الكاشات القديمة، وبنلغي التسجيل نفسه، وبنعمل تحديث للصفحات المفتوحة.
   مفيش fetch هنا خالص، فمفيش أي ملف بيتطلب. */
const OLD_CACHES = ['csh-coach-v128-clean1', 'csh-trainee-fonts-v1', 'csh-legacy-link-v1'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      const names = await caches.keys();
      await Promise.all(names.map(function (n) {
        /* بنمسح كاشات النسخة القديمة، وأي كاش اسمه بيبدأ بـ csh-coach- من غير ما نلمس الحالي */
        if (OLD_CACHES.indexOf(n) > -1 || /^csh-coach-v1\d\d-/.test(n)) {
          return caches.delete(n);
        }
        return Promise.resolve(false);
      }));
    } catch (err) { }
    try { await self.registration.unregister(); } catch (err) { }
    try {
      const cs = await self.clients.matchAll({ type: 'window' });
      cs.forEach(function (c) { try { c.navigate(c.url); } catch (err) { } });
    } catch (err) { }
  })());
});
