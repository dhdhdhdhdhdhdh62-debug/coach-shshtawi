/* بروكسي مخزن الإشعارات (csh-store) على دومين التطبيق.
   السبب: الوركر ما يقدرش يعمل fetch لوركر تاني على نفس النطاق (workers.dev) — Cloudflare بترفضها.
   من هنا (pages.dev) الطلب بيعدي عادي، فالوركر الكبير يقدر يقرا الاشتراكات من المخزن المستقل. */
export async function onRequest(context) {
  const { request } = context;
  const u = new URL(request.url);
  const path = u.pathname.replace(/^\/store/, '');
  const target = 'https://csh-store.cshcoach.workers.dev' + path + u.search;
  const init = {
    method: request.method,
    headers: { 'content-type': request.headers.get('content-type') || 'application/json' }
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') init.body = await request.text();
  const r = await fetch(target, init);
  return new Response(r.body, {
    status: r.status,
    headers: {
      'content-type': r.headers.get('content-type') || 'application/json',
      'cache-control': 'no-store'
    }
  });
}
