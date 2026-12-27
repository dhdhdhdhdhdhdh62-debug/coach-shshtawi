/* Coach Shshtawy — service worker للإشعارات (Web Push حقيقي).
   بيستقبل «طرقة» من السيرفر (من غير حمولة)، ويسأل السيرفر عن آخر طلب مشوفتوش،
   ويعرض الاسم والبرنامج والمبلغ. مفيش بيانات في الإشعار نفسه، فمفيش تشفير حمولة. */
'use strict';
var WORKER = self.CSH_PUSH_WORKER || 'https://csh-push.cshcoach.workers.dev';   /* يتحدد لما يتختار الاستضافة */

function epKey(sub){
  /* مفتاح قصير ثابت للمشترك: آخر 24 حرف من الـendpoint، كفاية للربط ومش سر */
  var e = String(sub && sub.endpoint || '');
  return e.slice(-24);
}

async function lastFor(sub){
  if(!WORKER) return null;
  try{
    var r = await fetch(WORKER.replace(/\/$/,'') + '/last?k=' + encodeURIComponent(epKey(sub)), {cache:'no-store'});
    if(!r.ok) return null;
    return await r.json();
  }catch(e){ return null; }
}

self.addEventListener('push', function(event){
  event.waitUntil((async function(){
    var sub = await self.registration.pushManager.getSubscription();
    var d = null;
    try { d = event.data ? event.data.json() : null; } catch(e){ d = null; }
    if(!d || !d.title) d = await lastFor(sub);
    var title = (d && d.title) || 'الكابتن ششتاوي';
    var body  = (d && d.body)  || 'فيه طلب جديد على التطبيق — افتح «طلبات».';
    await self.registration.showNotification(title, {
      body: body,
      tag: (d && d.tag) || 'csh-request',
      renotify: true,
      icon: '../coach-app/icon-192.png',
      badge: '../coach-app/icon-192.png',
      data: { url: (d && d.url) || '../coach-app/requests.html' }
    });
  })());
});

self.addEventListener('notificationclick', function(event){
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || '../coach-app/requests.html';
  event.waitUntil((async function(){
    var all = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    for(var i=0;i<all.length;i++){
      var c = all[i];
      if(c.url.indexOf('requests.html')>=0){ try{ await c.focus(); }catch(e){} return; }
    }
    try{ await self.clients.openWindow(url); }catch(e){}
  })());
});
