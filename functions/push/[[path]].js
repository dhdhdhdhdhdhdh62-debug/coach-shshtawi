/* بروكسي الإشعارات: نفس دومين التطبيق → الوركر.
   السبب: بعض شبكات الموبايل بتمنع *.workers.dev فبيطلع للمستخدم «Failed to fetch».
   المسار /push/subscribe و /push/health بيعدّوا من هنا على دومين التطبيق. */
export async function onRequest(context) {
  const { request } = context;
  const u = new URL(request.url);
  const path = u.pathname.replace(/^\/push/, '');
  const target = 'https://csh-push.cshcoach.workers.dev' + path + u.search;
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
