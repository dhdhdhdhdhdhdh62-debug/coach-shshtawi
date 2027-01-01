/* Coach Shshtawy — تسجيل إشعارات المتدرب (Web Push عن طريق وركرنا).
 * - الإذن بيتطلب بعد ضغط المستخدم على الزر بس، مش لوحده عند التحميل.
 * - «مفعّل» ما تتقالش غير لما الاشتراك يوصل السيرفر فعلًا؛ لو السيرفر رفض، بنرمي خطأ بالسبب.
 * - المفتاح العام بس هنا. المفتاح الخاص على السيرفر ومش موجود في الكود.
 */
const CSH_PUSH_WORKER = 'https://csh-push.cshcoach.workers.dev';
/* مخزن الاشتراكات المستقل — التسجيل وفحص الحالة عليه، مش على الوركر اللي بيترفع كتير */
const CSH_STORE = 'https://csh-store.cshcoach.workers.dev';
const CSH_PUSH_VAPID = 'BAcnetzDcwj9Zt1bMiFKUb5lQU0ASjgdglhpBzXY0jDhclXqNapzFSpOF1POPErBLK1jGhy1YOmvem-SMCR_P1o';
const CSH_PUSH_KEY = 'csh_trainee_push_v1';

function pSupported(){
  return ('Notification' in window) && ('serviceWorker' in navigator) && ('PushManager' in window);
}

function pB64(s){
  var t = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  var raw = atob(t), out = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function pTail(ep){ return String(ep || '').slice(-24); }

function pTid(){
  try {
    var h = decodeURIComponent(String(location.hash || '').replace(/^#/, '').split('?')[0]);
    if (h) return h;
  } catch (e) {}
  try { return localStorage.getItem('csh_trainee_app_tid') || ''; } catch (e) { return ''; }
}

function pSaved(){
  try { return JSON.parse(localStorage.getItem(CSH_PUSH_KEY) || 'null'); } catch (e) { return null; }
}

function pSave(v){
  try { localStorage.setItem(CSH_PUSH_KEY, JSON.stringify(v || null)); } catch (e) {}
}

/* التسجيل اللي شغال على النطاق ده — من غير register() تاني لو موجود،
   لأن التسجيل بعنوان تاني لنفس النطاق بيلغي اللي شغال والمتصفح يرجّع AbortError. */
async function pRegistration(){
  if (!('serviceWorker' in navigator)) throw new Error('المتصفح ده مش بيدعم إشعارات الهاتف');
  var reg = await navigator.serviceWorker.getRegistration('./');
  if (!reg) reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  if (!reg.active){
    var w = reg.installing || reg.waiting;
    if (w){
      await new Promise(function(res){
        var done = false;
        var fin = function(){ if (done) return; done = true; res(); };
        w.addEventListener('statechange', function(){
          if (w.state === 'activated' || w.state === 'redundant') fin();
        });
        setTimeout(fin, 10000);
      });
      reg = (await navigator.serviceWorker.getRegistration('./')) || reg;
    }
  }
  if (!reg.active) throw new Error('الـservice worker مش نشط — جرّب تحديث الصفحة وأعد المحاولة');
  return reg;
}

/* اشتراك VAPID. لو فيه اشتراك قديم بمفتاح تاني بنلغيه ونسجّل من جديد. */
async function pSubscribe(reg){
  var sub = await reg.pushManager.getSubscription();
  if (sub && sub.options && sub.options.applicationServerKey){
    var u8 = new Uint8Array(sub.options.applicationServerKey), s = '';
    for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
    var cur = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (cur !== CSH_PUSH_VAPID){ try { await sub.unsubscribe(); } catch (e) {} sub = null; }
  }
  if (!sub){
    try {
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pB64(CSH_PUSH_VAPID) });
    } catch (e1){
      /* أول محاولة ساعات بتقع لو العامل لسه بيتثبت */
      await new Promise(function(z){ setTimeout(z, 1500); });
      var reg2 = await pRegistration();
      try {
        sub = await reg2.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pB64(CSH_PUSH_VAPID) });
      } catch (e2){
        throw new Error('الاشتراك فشل — ' + ((e1 && e1.name) || '') + ': ' + ((e1 && e1.message) || e1));
      }
    }
  }
  return sub;
}

async function pSend(sub){
  var r = await fetch(CSH_STORE + '/subscribe', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sub: sub.toJSON(), ua: navigator.userAgent, role: 'trainee', tid: pTid() })
  });
  if (!r.ok) throw new Error('السيرفر رد ' + r.status + ' — الاشتراك ما اتسجلش، جرّب تاني');
  return true;
}

/* الاشتراك الميت (خدمة الإشعارات بترفضه 410) مايتصلحش بإعادة تسجيل نفس الرابط.
   بنشيله ونعمل اشتراك جديد، ونبلّغ السيرفر بالجديد. */
async function pRepair(){
  var sub = await currentSub();
  if(!sub) return false;
  var j = null;
  try{
    var h = await fetch(CSH_STORE + '/health?k=' + encodeURIComponent(pTail(sub.endpoint)), { cache: 'no-store' });
    j = h.ok ? await h.json() : null;
  }catch(e){ return false; }
  if(!(j && j.ok === true && j.gone === true)) return false;
  try{ await sub.unsubscribe(); }catch(e){}
  var reg = await pRegistration();
  var fresh = await pSubscribe(reg);
  await pSend(fresh);
  pSave({ at: Date.now(), ep: pTail(fresh.endpoint), tid: pTid() });
  window.dispatchEvent(new CustomEvent('csh:push-ready', { detail: { ep: pTail(fresh.endpoint), repaired: true } }));
  return true;
}

async function enable(){
  if (!pSupported()) throw new Error('المتصفح ده مش بيدعم إشعارات الهاتف');
  var p = (typeof Notification !== 'undefined') ? Notification.permission : 'denied';
  if (p !== 'granted'){
    p = await Notification.requestPermission();
    if (p !== 'granted'){
      throw new Error(p === 'denied'
        ? 'الإذن مرفوض — فعّله من إعدادات المتصفح للصفحة دي'
        : 'المتصفح مردش السماح');
    }
  }
  var reg = await pRegistration();
  /* لو السيرفر شايف الاشتراك الحالي ميت، منسجّلوش تاني — بنعمل واحد جديد */
  try{
    var oldSub = await reg.pushManager.getSubscription();
    if(oldSub){
      var hh = await fetch(CSH_STORE + '/health?k=' + encodeURIComponent(pTail(oldSub.endpoint)), { cache: 'no-store' });
      var jj = hh.ok ? await hh.json() : null;
      if(jj && jj.ok === true && jj.gone === true){ try{ await oldSub.unsubscribe(); }catch(e){} }
    }
  }catch(e){}
  var sub = await pSubscribe(reg);
  await pSend(sub);
  pSave({ at: Date.now(), ep: pTail(sub.endpoint), tid: pTid() });
  window.dispatchEvent(new CustomEvent('csh:push-ready', { detail: { ep: pTail(sub.endpoint) } }));
  return true;
}

async function currentSub(){
  if (!pSupported()) return null;
  try {
    var reg = await navigator.serviceWorker.getRegistration('./');
    if (!reg || !reg.pushManager) return null;
    return await reg.pushManager.getSubscription();
  } catch (e) { return null; }
}

window.CSHPush = {
  enable: enable,
  getToken: function(){ var s = pSaved(); return (s && s.ep) || ''; },
  getEnabledAt: function(){ var s = pSaved(); return (s && s.at) ? new Date(s.at).toISOString() : ''; },
  isSupported: pSupported,
  currentSub: currentSub,
  repair: pRepair,
  tid: pTid
};

window.addEventListener('csh:enable-push', function(){
  enable().catch(function(error){
    window.dispatchEvent(new CustomEvent('csh:push-error', { detail: { error: error } }));
  });
});

/* تصحيح ذاتي: لو الإذن ممنوح والاشتراك مش مسجّل عند السيرفر (اشتراك اتجدد أو اتغيّر)، بنسجّله.
   من غير ما نطلب إذن هنا — الإذن بيتطلب من الزر بس. */
try {
  if (pSupported() && Notification.permission === 'granted'){
    setTimeout(function(){ enable().catch(function(){}); }, 2500);
    /* فحص ذاتي: اشتراك ميت عند خدمة الإشعارات بيتبدل بواحد جديد من غير ما المتدرب يعمل حاجة */
    setTimeout(function(){ pRepair().catch(function(){}); }, 5000);
  }
} catch (e) {}
