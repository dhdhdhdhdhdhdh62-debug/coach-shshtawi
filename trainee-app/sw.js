/* Coach Shshtawi service worker — Offline-first مع تحديث آمن */
const CACHE_NAME = 'csh-trainee-v90';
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
  './csh-more.js?v=1',
  './progress-v1.js?v=2',
  './onboarding.js?v=1',
  './',
  './index.html',
  './trainee.html',
  './exercises.js',
  './assets/mm.js?v=1',
  './assets/mqt.js?v=1',
  './assets/sfx.js?v=1',
  './exercise-stills.js?v=2',
  './assets/still/1.jpg',
  './assets/still/1b.jpg',
  './assets/still/2.jpg',
  './assets/still/2b.jpg',
  './assets/still/11.jpg',
  './assets/still/11b.jpg',
  './assets/still/12.jpg',
  './assets/still/12b.jpg',
  './assets/still/17.jpg',
  './assets/still/17b.jpg',
  './assets/still/18.jpg',
  './assets/still/18b.jpg',
  './assets/still/24.jpg',
  './assets/still/24b.jpg',
  './assets/still/40.jpg',
  './assets/still/40b.jpg',
  './assets/still/46.jpg',
  './assets/still/46b.jpg',
  './assets/still/53.jpg',
  './assets/still/53b.jpg',
  './assets/still/56.jpg',
  './assets/still/56b.jpg',
  './assets/still/57.jpg',
  './assets/still/57b.jpg',
  './assets/still/62.jpg',
  './assets/still/62b.jpg',
  './assets/still/82.jpg',
  './assets/still/82b.jpg',
  './assets/still/91.jpg',
  './assets/still/91b.jpg',
  './assets/still/92.jpg',
  './assets/still/92b.jpg',
  './assets/still/95.jpg',
  './assets/still/95b.jpg',
  './assets/still/107.jpg',
  './assets/still/107b.jpg',
  './assets/still/110.jpg',
  './assets/still/110b.jpg',
  './assets/still/118.jpg',
  './assets/still/118b.jpg',
  './assets/still/121.jpg',
  './assets/still/121b.jpg',
  './assets/still/125.jpg',
  './assets/still/125b.jpg',
  './assets/still/130.jpg',
  './assets/still/130b.jpg',
  './assets/still/133.jpg',
  './assets/still/133b.jpg',
  './assets/still/134.jpg',
  './assets/still/134b.jpg',
  './assets/still/136.jpg',
  './assets/still/136b.jpg',
  './assets/still/138.jpg',
  './assets/still/138b.jpg',
  './assets/still/142.jpg',
  './assets/still/142b.jpg',
  './assets/still/149.jpg',
  './assets/still/149b.jpg',
  './assets/still/151.jpg',
  './assets/still/151b.jpg',
  './assets/still/154.jpg',
  './assets/still/154b.jpg',
  './assets/still/156.jpg',
  './assets/still/156b.jpg',
  './assets/still/162.jpg',
  './assets/still/162b.jpg',
  './assets/still/165.jpg',
  './assets/still/165b.jpg',
  './assets/still/166.jpg',
  './assets/still/166b.jpg',
  './assets/still/184.jpg',
  './assets/still/184b.jpg',
  './assets/still/187.jpg',
  './assets/still/187b.jpg',
  './assets/still/192.jpg',
  './assets/still/192b.jpg',
  './assets/still/202.jpg',
  './assets/still/202b.jpg',
  './assets/still/207.jpg',
  './assets/still/207b.jpg',
  './assets/still/214.jpg',
  './assets/still/214b.jpg',
  './assets/still/218.jpg',
  './assets/still/218b.jpg',
  './assets/still/222.jpg',
  './assets/still/222b.jpg',
  './assets/still/225.jpg',
  './assets/still/225b.jpg',
  './assets/still/228.jpg',
  './assets/still/228b.jpg',
  './assets/still/229.jpg',
  './assets/still/229b.jpg',
  './assets/still/233.jpg',
  './assets/still/233b.jpg',
  './assets/still/235.jpg',
  './assets/still/235b.jpg',
  './assets/still/237.jpg',
  './assets/still/237b.jpg',
  './assets/still/248.jpg',
  './assets/still/248b.jpg',
  './assets/still/250.jpg',
  './assets/still/250b.jpg',
  './assets/still/252.jpg',
  './assets/still/252b.jpg',
  './assets/still/253.jpg',
  './assets/still/253b.jpg',
  './assets/still/254.jpg',
  './assets/still/254b.jpg',
  './assets/still/259.jpg',
  './assets/still/259b.jpg',
  './assets/still/261.jpg',
  './assets/still/261b.jpg',
  './assets/still/264.jpg',
  './assets/still/264b.jpg',
  './assets/still/266.jpg',
  './assets/still/266b.jpg',
  './assets/still/267.jpg',
  './assets/still/267b.jpg',
  './assets/still/268.jpg',
  './assets/still/268b.jpg',
  './assets/still/288.jpg',
  './assets/still/288b.jpg',
  './assets/still/292.jpg',
  './assets/still/292b.jpg',
  './assets/still/293.jpg',
  './assets/still/293b.jpg',
  './assets/still/296.jpg',
  './assets/still/296b.jpg',
  './assets/still/320.jpg',
  './assets/still/320b.jpg',
  './exercise-animations.js', "./real-exercise-videos.js",
  "./gifd.js",
  './assets/1.webp',
  './assets/2.webp',
  './assets/11.webp',
  './assets/12.webp',
  './assets/17.webp',
  './assets/18.webp',
  './assets/24.webp',
  './assets/40.webp',
  './assets/46.webp',
  './assets/53.webp',
  './assets/56.webp',
  './assets/57.webp',
  './assets/62.webp',
  './assets/82.webp',
  './assets/91.webp',
  './assets/92.webp',
  './assets/95.webp',
  './assets/107.webp',
  './assets/110.webp',
  './assets/118.webp',
  './assets/121.webp',
  './assets/125.webp',
  './assets/130.webp',
  './assets/133.webp',
  './assets/134.webp',
  './assets/136.webp',
  './assets/138.webp',
  './assets/142.webp',
  './assets/149.webp',
  './assets/151.webp',
  './assets/154.webp',
  './assets/156.webp',
  './assets/162.webp',
  './assets/165.webp',
  './assets/166.webp',
  './assets/184.webp',
  './assets/187.webp',
  './assets/192.webp',
  './assets/202.webp',
  './assets/207.webp',
  './assets/214.webp',
  './assets/218.webp',
  './assets/222.webp',
  './assets/225.webp',
  './assets/228.webp',
  './assets/229.webp',
  './assets/233.webp',
  './assets/235.webp',
  './assets/237.webp',
  './assets/248.webp',
  './assets/250.webp',
  './assets/252.webp',
  './assets/253.webp',
  './assets/254.webp',
  './assets/259.webp',
  './assets/261.webp',
  './assets/264.webp',
  './assets/266.webp',
  './assets/267.webp',
  './assets/268.webp',
  './assets/288.webp',
  './assets/292.webp',
  './assets/293.webp',
  './assets/296.webp',
  './assets/320.webp',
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
  './icon-maskable-512.png',
  './assets/exercise-svg/24/frame-0.svg',
  './assets/exercise-svg/24/frame-1.svg',
  './assets/exercise-svg/24/frame-2.svg',
  './assets/exercise-svg/41/frame-0.svg',
  './assets/exercise-svg/41/frame-1.svg',
  './assets/exercise-svg/41/frame-2.svg',
  './assets/exercise-svg/53/frame-0.svg',
  './assets/exercise-svg/53/frame-1.svg',
  './assets/exercise-svg/53/frame-2.svg',
  './assets/exercise-svg/68/frame-0.svg',
  './assets/exercise-svg/68/frame-1.svg',
  './assets/exercise-svg/68/frame-2.svg',
  './assets/exercise-svg/70/frame-0.svg',
  './assets/exercise-svg/70/frame-1.svg',
  './assets/exercise-svg/70/frame-2.svg',
  './assets/exercise-svg/71/frame-0.svg',
  './assets/exercise-svg/71/frame-1.svg',
  './assets/exercise-svg/71/frame-2.svg',
  './assets/exercise-svg/102/frame-0.svg',
  './assets/exercise-svg/102/frame-1.svg',
  './assets/exercise-svg/102/frame-2.svg',
  './assets/exercise-svg/104/frame-0.svg',
  './assets/exercise-svg/104/frame-1.svg',
  './assets/exercise-svg/104/frame-2.svg',
  './assets/exercise-svg/107/frame-0.svg',
  './assets/exercise-svg/107/frame-1.svg',
  './assets/exercise-svg/107/frame-2.svg',
  './assets/exercise-svg/110/frame-0.svg',
  './assets/exercise-svg/110/frame-1.svg',
  './assets/exercise-svg/110/frame-2.svg',
  './assets/exercise-svg/113/frame-0.svg',
  './assets/exercise-svg/113/frame-1.svg',
  './assets/exercise-svg/113/frame-2.svg',
  './assets/exercise-svg/159/frame-0.svg',
  './assets/exercise-svg/159/frame-1.svg',
  './assets/exercise-svg/159/frame-2.svg',
  './assets/exercise-svg/172/frame-0.svg',
  './assets/exercise-svg/172/frame-1.svg',
  './assets/exercise-svg/172/frame-2.svg',
  './assets/exercise-svg/181/frame-0.svg',
  './assets/exercise-svg/181/frame-1.svg',
  './assets/exercise-svg/181/frame-2.svg',
  './assets/exercise-svg/192/frame-0.svg',
  './assets/exercise-svg/192/frame-1.svg',
  './assets/exercise-svg/192/frame-2.svg',
  './assets/exercise-svg/196/frame-0.svg',
  './assets/exercise-svg/196/frame-1.svg',
  './assets/exercise-svg/196/frame-2.svg',
  './assets/exercise-svg/199/frame-0.svg',
  './assets/exercise-svg/199/frame-1.svg',
  './assets/exercise-svg/199/frame-2.svg',
  './assets/exercise-svg/202/frame-0.svg',
  './assets/exercise-svg/202/frame-1.svg',
  './assets/exercise-svg/202/frame-2.svg',
  './assets/exercise-svg/204/frame-0.svg',
  './assets/exercise-svg/204/frame-1.svg',
  './assets/exercise-svg/204/frame-2.svg',
  './assets/exercise-svg/216/frame-0.svg',
  './assets/exercise-svg/216/frame-1.svg',
  './assets/exercise-svg/216/frame-2.svg',
  './assets/exercise-svg/223/frame-0.svg',
  './assets/exercise-svg/223/frame-1.svg',
  './assets/exercise-svg/223/frame-2.svg',
  './assets/exercise-svg/238/frame-0.svg',
  './assets/exercise-svg/238/frame-1.svg',
  './assets/exercise-svg/238/frame-2.svg',
  './assets/exercise-svg/250/frame-0.svg',
  './assets/exercise-svg/250/frame-1.svg',
  './assets/exercise-svg/250/frame-2.svg',
  './assets/exercise-svg/259/frame-0.svg',
  './assets/exercise-svg/259/frame-1.svg',
  './assets/exercise-svg/259/frame-2.svg',
  './assets/exercise-svg/267/frame-0.svg',
  './assets/exercise-svg/267/frame-1.svg',
  './assets/exercise-svg/267/frame-2.svg',
  './assets/exercise-svg/295/frame-0.svg',
  './assets/exercise-svg/295/frame-1.svg',
  './assets/exercise-svg/295/frame-2.svg',
  './assets/exercise-svg/309/frame-0.svg',
  './assets/exercise-svg/309/frame-1.svg',
  './assets/exercise-svg/309/frame-2.svg',
  './assets/exercise-svg/315/frame-0.svg',
  './assets/exercise-svg/315/frame-1.svg',
  './assets/exercise-svg/315/frame-2.svg',
  './assets/exercise-svg/403/frame-0.svg',
  './assets/exercise-svg/403/frame-1.svg',
  './assets/exercise-svg/403/frame-2.svg',
  './assets/exercise-svg/411/frame-0.svg',
  './assets/exercise-svg/411/frame-1.svg',
  './assets/exercise-svg/411/frame-2.svg',
  './assets/exercise-svg/429/frame-0.svg',
  './assets/exercise-svg/429/frame-1.svg',
  './assets/exercise-svg/429/frame-2.svg',
  './assets/exercise-svg/430/frame-0.svg',
  './assets/exercise-svg/430/frame-1.svg',
  './assets/exercise-svg/430/frame-2.svg',
  './assets/exercise-svg/220/frame-0.svg',
  './assets/exercise-svg/220/frame-1.svg',
  './assets/exercise-svg/220/frame-2.svg',
  './assets/exercise-svg/35/frame-0.svg',
  './assets/exercise-svg/35/frame-1.svg',
  './assets/exercise-svg/35/frame-2.svg',
  './assets/exercise-svg/161/frame-0.svg',
  './assets/exercise-svg/161/frame-1.svg',
  './assets/exercise-svg/161/frame-2.svg',
  './assets/exercise-svg/87/frame-0.svg',
  './assets/exercise-svg/87/frame-1.svg',
  './assets/exercise-svg/87/frame-2.svg',
  './assets/exercise-svg/137/frame-0.svg',
  './assets/exercise-svg/137/frame-1.svg',
  './assets/exercise-svg/137/frame-2.svg',
  './assets/exercise-svg/421/frame-0.svg',
  './assets/exercise-svg/421/frame-1.svg',
  './assets/exercise-svg/421/frame-2.svg',
  './assets/exercise-svg/282/frame-0.svg',
  './assets/exercise-svg/282/frame-1.svg',
  './assets/exercise-svg/282/frame-2.svg',
  './assets/exercise-svg/85/frame-0.svg',
  './assets/exercise-svg/85/frame-1.svg',
  './assets/exercise-svg/85/frame-2.svg',
  './assets/exercise-svg/233/frame-0.svg',
  './assets/exercise-svg/233/frame-1.svg',
  './assets/exercise-svg/233/frame-2.svg',
  './assets/exercise-svg/144/frame-0.svg',
  './assets/exercise-svg/144/frame-1.svg',
  './assets/exercise-svg/144/frame-2.svg',
  './assets/exercise-svg/76/frame-0.svg',
  './assets/exercise-svg/76/frame-1.svg',
  './assets/exercise-svg/76/frame-2.svg',
  './assets/exercise-svg/427/frame-0.svg',
  './assets/exercise-svg/427/frame-1.svg',
  './assets/exercise-svg/427/frame-2.svg',
  './assets/exercise-svg/318/frame-0.svg',
  './assets/exercise-svg/318/frame-1.svg',
  './assets/exercise-svg/318/frame-2.svg',
  './assets/exercise-svg/195/frame-0.svg',
  './assets/exercise-svg/195/frame-1.svg',
  './assets/exercise-svg/195/frame-2.svg',
  './assets/exercise-svg/56/frame-0.svg',
  './assets/exercise-svg/56/frame-1.svg',
  './assets/exercise-svg/56/frame-2.svg',
  './assets/exercise-svg/418/frame-0.svg',
  './assets/exercise-svg/418/frame-1.svg',
  './assets/exercise-svg/418/frame-2.svg',
  './assets/exercise-svg/154/frame-0.svg',
  './assets/exercise-svg/154/frame-1.svg',
  './assets/exercise-svg/154/frame-2.svg',
  './assets/exercise-svg/428/frame-0.svg',
  './assets/exercise-svg/428/frame-1.svg',
  './assets/exercise-svg/428/frame-2.svg',
  './assets/exercise-svg/82/frame-0.svg',
  './assets/exercise-svg/82/frame-1.svg',
  './assets/exercise-svg/82/frame-2.svg',
  './assets/exercise-svg/425/frame-0.svg',
  './assets/exercise-svg/425/frame-1.svg',
  './assets/exercise-svg/425/frame-2.svg',
  './assets/exercise-svg/11/frame-0.svg',
  './assets/exercise-svg/11/frame-1.svg',
  './assets/exercise-svg/11/frame-2.svg',
  './assets/exercise-svg/15/frame-0.svg',
  './assets/exercise-svg/15/frame-1.svg',
  './assets/exercise-svg/15/frame-2.svg',
  './assets/exercise-svg/20/frame-0.svg',
  './assets/exercise-svg/20/frame-1.svg',
  './assets/exercise-svg/20/frame-2.svg',
  './assets/exercise-svg/28/frame-0.svg',
  './assets/exercise-svg/28/frame-1.svg',
  './assets/exercise-svg/28/frame-2.svg',
  './assets/exercise-svg/39/frame-0.svg',
  './assets/exercise-svg/39/frame-1.svg',
  './assets/exercise-svg/39/frame-2.svg',
  './assets/exercise-svg/44/frame-0.svg',
  './assets/exercise-svg/44/frame-1.svg',
  './assets/exercise-svg/44/frame-2.svg',
  './assets/exercise-svg/48/frame-0.svg',
  './assets/exercise-svg/48/frame-1.svg',
  './assets/exercise-svg/48/frame-2.svg',
  './assets/exercise-svg/50/frame-0.svg',
  './assets/exercise-svg/50/frame-1.svg',
  './assets/exercise-svg/50/frame-2.svg',
  './assets/exercise-svg/51/frame-0.svg',
  './assets/exercise-svg/51/frame-1.svg',
  './assets/exercise-svg/51/frame-2.svg',
  './assets/exercise-svg/54/frame-0.svg',
  './assets/exercise-svg/54/frame-1.svg',
  './assets/exercise-svg/54/frame-2.svg',
  './assets/exercise-svg/73/frame-0.svg',
  './assets/exercise-svg/73/frame-1.svg',
  './assets/exercise-svg/73/frame-2.svg',
  './assets/exercise-svg/86/frame-0.svg',
  './assets/exercise-svg/86/frame-1.svg',
  './assets/exercise-svg/86/frame-2.svg',
  './assets/exercise-svg/92/frame-0.svg',
  './assets/exercise-svg/92/frame-1.svg',
  './assets/exercise-svg/92/frame-2.svg',
  './assets/exercise-svg/95/frame-0.svg',
  './assets/exercise-svg/95/frame-1.svg',
  './assets/exercise-svg/95/frame-2.svg',
  './assets/exercise-svg/96/frame-0.svg',
  './assets/exercise-svg/96/frame-1.svg',
  './assets/exercise-svg/96/frame-2.svg',
  './assets/exercise-svg/111/frame-0.svg',
  './assets/exercise-svg/111/frame-1.svg',
  './assets/exercise-svg/111/frame-2.svg',
  './assets/exercise-svg/125/frame-0.svg',
  './assets/exercise-svg/125/frame-1.svg',
  './assets/exercise-svg/125/frame-2.svg',
  './assets/exercise-svg/127/frame-0.svg',
  './assets/exercise-svg/127/frame-1.svg',
  './assets/exercise-svg/127/frame-2.svg',
  './assets/exercise-svg/130/frame-0.svg',
  './assets/exercise-svg/130/frame-1.svg',
  './assets/exercise-svg/130/frame-2.svg',
  './assets/exercise-svg/135/frame-0.svg',
  './assets/exercise-svg/135/frame-1.svg',
  './assets/exercise-svg/135/frame-2.svg',
  './assets/exercise-svg/138/frame-0.svg',
  './assets/exercise-svg/138/frame-1.svg',
  './assets/exercise-svg/138/frame-2.svg',
  './assets/exercise-svg/142/frame-0.svg',
  './assets/exercise-svg/142/frame-1.svg',
  './assets/exercise-svg/142/frame-2.svg',
  './assets/exercise-svg/145/frame-0.svg',
  './assets/exercise-svg/145/frame-1.svg',
  './assets/exercise-svg/145/frame-2.svg',
  './assets/exercise-svg/155/frame-0.svg',
  './assets/exercise-svg/155/frame-1.svg',
  './assets/exercise-svg/155/frame-2.svg',
  './assets/exercise-svg/156/frame-0.svg',
  './assets/exercise-svg/156/frame-1.svg',
  './assets/exercise-svg/156/frame-2.svg',
  './assets/exercise-svg/173/frame-0.svg',
  './assets/exercise-svg/173/frame-1.svg',
  './assets/exercise-svg/173/frame-2.svg',
  './assets/exercise-svg/188/frame-0.svg',
  './assets/exercise-svg/188/frame-1.svg',
  './assets/exercise-svg/188/frame-2.svg',
  './assets/exercise-svg/194/frame-0.svg',
  './assets/exercise-svg/194/frame-1.svg',
  './assets/exercise-svg/194/frame-2.svg',
  './assets/exercise-svg/225/frame-0.svg',
  './assets/exercise-svg/225/frame-1.svg',
  './assets/exercise-svg/225/frame-2.svg',
  './assets/exercise-svg/227/frame-0.svg',
  './assets/exercise-svg/227/frame-1.svg',
  './assets/exercise-svg/227/frame-2.svg',
  './assets/exercise-svg/228/frame-0.svg',
  './assets/exercise-svg/228/frame-1.svg',
  './assets/exercise-svg/228/frame-2.svg',
  './assets/exercise-svg/229/frame-0.svg',
  './assets/exercise-svg/229/frame-1.svg',
  './assets/exercise-svg/229/frame-2.svg',
  './assets/exercise-svg/248/frame-0.svg',
  './assets/exercise-svg/248/frame-1.svg',
  './assets/exercise-svg/248/frame-2.svg',
  './assets/exercise-svg/253/frame-0.svg',
  './assets/exercise-svg/253/frame-1.svg',
  './assets/exercise-svg/253/frame-2.svg',
  './assets/exercise-svg/254/frame-0.svg',
  './assets/exercise-svg/254/frame-1.svg',
  './assets/exercise-svg/254/frame-2.svg',
  './assets/exercise-svg/266/frame-0.svg',
  './assets/exercise-svg/266/frame-1.svg',
  './assets/exercise-svg/266/frame-2.svg',
  './assets/exercise-svg/275/frame-0.svg',
  './assets/exercise-svg/275/frame-1.svg',
  './assets/exercise-svg/275/frame-2.svg',
  './assets/exercise-svg/277/frame-0.svg',
  './assets/exercise-svg/277/frame-1.svg',
  './assets/exercise-svg/277/frame-2.svg',
  './assets/exercise-svg/278/frame-0.svg',
  './assets/exercise-svg/278/frame-1.svg',
  './assets/exercise-svg/278/frame-2.svg',
  './assets/exercise-svg/288/frame-0.svg',
  './assets/exercise-svg/288/frame-1.svg',
  './assets/exercise-svg/288/frame-2.svg',
  './assets/exercise-svg/293/frame-0.svg',
  './assets/exercise-svg/293/frame-1.svg',
  './assets/exercise-svg/293/frame-2.svg',
  './assets/exercise-svg/294/frame-0.svg',
  './assets/exercise-svg/294/frame-1.svg',
  './assets/exercise-svg/294/frame-2.svg',
  './assets/exercise-svg/296/frame-0.svg',
  './assets/exercise-svg/296/frame-1.svg',
  './assets/exercise-svg/296/frame-2.svg',
  './assets/exercise-svg/297/frame-0.svg',
  './assets/exercise-svg/297/frame-1.svg',
  './assets/exercise-svg/297/frame-2.svg',
  './assets/exercise-svg/405/frame-0.svg',
  './assets/exercise-svg/405/frame-1.svg',
  './assets/exercise-svg/405/frame-2.svg',
  './assets/exercise-svg/412/frame-0.svg',
  './assets/exercise-svg/412/frame-1.svg',
  './assets/exercise-svg/412/frame-2.svg',
  './assets/exercise-svg/415/frame-0.svg',
  './assets/exercise-svg/415/frame-1.svg',
  './assets/exercise-svg/415/frame-2.svg',
  './assets/exercise-svg/1/frame-0.svg',
  './assets/exercise-svg/1/frame-1.svg',
  './assets/exercise-svg/1/frame-2.svg',
  './assets/exercise-svg/5/frame-0.svg',
  './assets/exercise-svg/5/frame-1.svg',
  './assets/exercise-svg/5/frame-2.svg',
  './assets/exercise-svg/6/frame-0.svg',
  './assets/exercise-svg/6/frame-1.svg',
  './assets/exercise-svg/6/frame-2.svg',
  './assets/exercise-svg/42/frame-0.svg',
  './assets/exercise-svg/42/frame-1.svg',
  './assets/exercise-svg/42/frame-2.svg',
  './assets/exercise-svg/63/frame-0.svg',
  './assets/exercise-svg/63/frame-1.svg',
  './assets/exercise-svg/63/frame-2.svg',
  './assets/exercise-svg/97/frame-0.svg',
  './assets/exercise-svg/97/frame-1.svg',
  './assets/exercise-svg/97/frame-2.svg',
  './assets/exercise-svg/136/frame-0.svg',
  './assets/exercise-svg/136/frame-1.svg',
  './assets/exercise-svg/136/frame-2.svg',
  './assets/exercise-svg/193/frame-0.svg',
  './assets/exercise-svg/193/frame-1.svg',
  './assets/exercise-svg/193/frame-2.svg',
  './assets/exercise-svg/314/frame-0.svg',
  './assets/exercise-svg/314/frame-1.svg',
  './assets/exercise-svg/314/frame-2.svg',
  './assets/exercise-svg/2/frame-0.svg',
  './assets/exercise-svg/2/frame-1.svg',
  './assets/exercise-svg/2/frame-2.svg',
  './assets/exercise-svg/4/frame-0.svg',
  './assets/exercise-svg/4/frame-1.svg',
  './assets/exercise-svg/4/frame-2.svg',
  './assets/exercise-svg/29/frame-0.svg',
  './assets/exercise-svg/29/frame-1.svg',
  './assets/exercise-svg/29/frame-2.svg',
  './assets/exercise-svg/84/frame-0.svg',
  './assets/exercise-svg/84/frame-1.svg',
  './assets/exercise-svg/84/frame-2.svg',
  './assets/exercise-svg/132/frame-0.svg',
  './assets/exercise-svg/132/frame-1.svg',
  './assets/exercise-svg/132/frame-2.svg',
  './assets/exercise-svg/191/frame-0.svg',
  './assets/exercise-svg/191/frame-1.svg',
  './assets/exercise-svg/191/frame-2.svg',
  './assets/exercise-svg/207/frame-0.svg',
  './assets/exercise-svg/207/frame-1.svg',
  './assets/exercise-svg/207/frame-2.svg',
  './assets/exercise-svg/212/frame-0.svg',
  './assets/exercise-svg/212/frame-1.svg',
  './assets/exercise-svg/212/frame-2.svg',
  './assets/exercise-svg/413/frame-0.svg',
  './assets/exercise-svg/413/frame-1.svg',
  './assets/exercise-svg/413/frame-2.svg',
  './assets/exercise-svg/10/frame-0.svg',
  './assets/exercise-svg/10/frame-1.svg',
  './assets/exercise-svg/10/frame-2.svg',
  './assets/exercise-svg/151/frame-0.svg',
  './assets/exercise-svg/151/frame-1.svg',
  './assets/exercise-svg/151/frame-2.svg',
  './assets/exercise-svg/264/frame-0.svg',
  './assets/exercise-svg/264/frame-1.svg',
  './assets/exercise-svg/264/frame-2.svg',
  './assets/exercise-svg/77/frame-0.svg',
  './assets/exercise-svg/77/frame-1.svg',
  './assets/exercise-svg/77/frame-2.svg',
  './assets/exercise-svg/119/frame-0.svg',
  './assets/exercise-svg/119/frame-1.svg',
  './assets/exercise-svg/119/frame-2.svg',
  './assets/exercise-svg/7/frame-0.svg',
  './assets/exercise-svg/7/frame-1.svg',
  './assets/exercise-svg/7/frame-2.svg',
  './assets/exercise-svg/13/frame-0.svg',
  './assets/exercise-svg/13/frame-1.svg',
  './assets/exercise-svg/13/frame-2.svg',
  './assets/exercise-svg/16/frame-0.svg',
  './assets/exercise-svg/16/frame-1.svg',
  './assets/exercise-svg/16/frame-2.svg',
  './assets/exercise-svg/47/frame-0.svg',
  './assets/exercise-svg/47/frame-1.svg',
  './assets/exercise-svg/47/frame-2.svg',
  './assets/exercise-svg/98/frame-0.svg',
  './assets/exercise-svg/98/frame-1.svg',
  './assets/exercise-svg/98/frame-2.svg',
  './assets/exercise-svg/109/frame-0.svg',
  './assets/exercise-svg/109/frame-1.svg',
  './assets/exercise-svg/109/frame-2.svg',
  './assets/exercise-svg/116/frame-0.svg',
  './assets/exercise-svg/116/frame-1.svg',
  './assets/exercise-svg/116/frame-2.svg',
  './assets/exercise-svg/117/frame-0.svg',
  './assets/exercise-svg/117/frame-1.svg',
  './assets/exercise-svg/117/frame-2.svg',
  './assets/exercise-svg/134/frame-0.svg',
  './assets/exercise-svg/134/frame-1.svg',
  './assets/exercise-svg/134/frame-2.svg',
  './assets/exercise-svg/187/frame-0.svg',
  './assets/exercise-svg/187/frame-1.svg',
  './assets/exercise-svg/187/frame-2.svg',
  './assets/exercise-svg/209/frame-0.svg',
  './assets/exercise-svg/209/frame-1.svg',
  './assets/exercise-svg/209/frame-2.svg',
  './assets/exercise-svg/222/frame-0.svg',
  './assets/exercise-svg/222/frame-1.svg',
  './assets/exercise-svg/222/frame-2.svg',
  './assets/exercise-svg/252/frame-0.svg',
  './assets/exercise-svg/252/frame-1.svg',
  './assets/exercise-svg/252/frame-2.svg',
  './assets/exercise-svg/316/frame-0.svg',
  './assets/exercise-svg/316/frame-1.svg',
  './assets/exercise-svg/316/frame-2.svg',
  './assets/exercise-svg/409/frame-0.svg',
  './assets/exercise-svg/409/frame-1.svg',
  './assets/exercise-svg/409/frame-2.svg',
];


// Animated exercise media shipped with the app; available without network.
APP_SHELL.push('./assets/1.webp', './assets/2.webp', './assets/11.webp', './assets/12.webp', './assets/17.webp', './assets/18.webp', './assets/24.webp', './assets/40.webp', './assets/46.webp', './assets/53.webp', './assets/56.webp', './assets/57.webp', './assets/62.webp', './assets/82.webp', './assets/91.webp', './assets/92.webp', './assets/95.webp', './assets/107.webp', './assets/110.webp', './assets/118.webp', './assets/121.webp', './assets/125.webp', './assets/130.webp', './assets/133.webp', './assets/134.webp', './assets/136.webp', './assets/138.webp', './assets/142.webp', './assets/149.webp', './assets/151.webp', './assets/154.webp', './assets/156.webp', './assets/162.webp', './assets/165.webp', './assets/166.webp', './assets/184.webp', './assets/187.webp', './assets/192.webp', './assets/202.webp', './assets/207.webp', './assets/214.webp', './assets/218.webp', './assets/222.webp', './assets/225.webp', './assets/228.webp', './assets/229.webp', './assets/233.webp', './assets/235.webp', './assets/237.webp', './assets/248.webp', './assets/250.webp', './assets/252.webp', './assets/253.webp', './assets/254.webp', './assets/259.webp', './assets/261.webp', './assets/264.webp', './assets/266.webp', './assets/267.webp', './assets/268.webp', './assets/288.webp', './assets/292.webp', './assets/293.webp', './assets/296.webp', './assets/320.webp');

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
  event.waitUntil(precache().then(() => self.skipWaiting()));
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

  // صفحة العرض التسويقية (/offer/) دايمًا من الشبكة، عشان الزائر يشوف آخر نسخة.
  if (url.pathname.includes('/trainee-app/offer/')) return;

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(fastNavigation(request, event));
    return;
  }

  // ملفات JavaScript/CSS والصور تُعرض من الكاش فورًا مع تحديث خلفي.
  if (isStaticRequest(request)) {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});
