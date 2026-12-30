/* ===== «ثبّت التطبيق على شاشتك» =====
   - أندرويد/كروم: بيستخدم نافذة التثبيت الرسمية (beforeinstallprompt).
   - آيفون/آيباد: آبل مش بتدعم الزرار، فبنشرح خطوات «إضافة إلى الشاشة الرئيسية».
   - لو التطبيق متثبت أصلًا (شغال standalone) الزرار مابيظهرش خالص.
   - الزرار بيقعد فوق شريط التابات، وفيه ✕ بيأجّله ٣٠ يوم. */
(function () {
  if (window.__cshInstall) return;
  window.__cshInstall = 1;

  var K_SNOOZE = 'csh_install_snooze';
  var DAY = 86400000;
  var deferred = null, bar = null, sheet = null;

  function standalone() {
    try {
      if (window.navigator.standalone) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
    } catch (e) {}
    return false;
  }
  function snoozed() {
    try { return Date.now() - (Number(localStorage.getItem(K_SNOOZE)) || 0) < 30 * DAY; } catch (e) { return false; }
  }
  function snooze() {
    try { localStorage.setItem(K_SNOOZE, String(Date.now())); } catch (e) {}
    hide();
  }
  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return /Macintosh/.test(ua) && 'ontouchend' in document;
  }
  function inFrame() { try { return window.top !== window.self } catch (e) { return true } }

  function css() {
    if (document.getElementById('cshInstallCss')) return;
    var s = document.createElement('style');
    s.id = 'cshInstallCss';
    s.textContent =
      '.cshInsBar{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 76px);z-index:9993;' +
      'display:flex;align-items:center;gap:8px;padding:9px 10px;box-sizing:border-box;border-radius:14px;' +
      'border:1px solid var(--gold,#ffa552);background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);' +
      'box-shadow:0 10px 26px #3b210840;font:700 13.5px/1.35 Cairo,Tahoma,system-ui,sans-serif}' +
      '.cshInsBar .cshInsGo{flex:1 1 auto;min-height:38px;border:0;border-radius:10px;background:var(--gold,#ffa552);' +
      'color:#231607;font:800 14px/1 Cairo,Tahoma,system-ui,sans-serif;cursor:pointer;padding:0 12px}' +
      '.cshInsBar .cshInsX{flex:0 0 auto;width:34px;height:34px;border-radius:50%;border:1px solid #c9a878;' +
      'background:transparent;color:inherit;font:700 17px/1 system-ui;cursor:pointer}' +
      '.cshInsSheet{position:fixed;inset:0;z-index:9999;background:#0008;display:flex;align-items:flex-end;justify-content:center}' +
      '.cshInsCard{width:100%;max-width:520px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);' +
      'border-radius:18px 18px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px));' +
      'box-shadow:0 -10px 30px #0005;font:600 14px/1.7 Cairo,Tahoma,system-ui,sans-serif;direction:rtl}' +
      '.cshInsCard h3{margin:0 0 8px;font:800 17px/1.3 Cairo,Tahoma,system-ui,sans-serif}' +
      '.cshInsCard ol{margin:0 0 12px;padding-inline-start:20px}' +
      '.cshInsCard li{margin:0 0 6px}' +
      '.cshInsCard b{font-weight:800}' +
      '.cshInsCard .cshInsOk{width:100%;min-height:44px;border:0;border-radius:12px;background:var(--gold,#ffa552);' +
      'color:#231607;font:800 15px/1 Cairo,Tahoma,system-ui,sans-serif;cursor:pointer}' +
      'body.cshInsOn main{padding-bottom:76px!important}';
    document.head.appendChild(s);
  }

  function hide() {
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    bar = null;
    document.body.classList.remove('cshInsOn');
  }

  function show() {
    if (bar || standalone() || snoozed() || inFrame()) return;
    css();
    bar = document.createElement('div');
    bar.className = 'cshInsBar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'تثبيت التطبيق');
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'cshInsGo';
    go.textContent = 'ثبّت التطبيق على شاشتك';
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'cshInsX';
    x.setAttribute('aria-label', 'مش دلوقتي');
    x.textContent = '✕';
    bar.appendChild(go);
    bar.appendChild(x);
    document.body.appendChild(bar);
    document.body.classList.add('cshInsOn');

    go.onclick = function () {
      if (deferred && deferred.prompt) {
        var p = deferred;
        deferred = null;
        try { p.prompt() } catch (e) {}
        if (p.userChoice && p.userChoice.then) {
          p.userChoice.then(function (c) {
            if (c && c.outcome === 'accepted') { hide(); return; }
            snooze();
          }, snooze);
        } else { hide(); }
        return;
      }
      steps();
    };
    x.onclick = snooze;
  }

  function steps() {
    if (sheet) return;
    css();
    sheet = document.createElement('div');
    sheet.className = 'cshInsSheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    var ios = isIOS();
    var html = '<div class="cshInsCard"><h3>ثبّت التطبيق على شاشتك</h3>' +
      (ios
        ? '<ol><li>اضغط زرار <b>المشاركة</b> ⤴ في شريط سفاري تحت.</li>' +
          '<li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>' +
          '<li>اضغط <b>«إضافة»</b> فوق. هتلاقي أيقونة التطبيق على شاشتك.</li></ol>' +
          '<p style="margin:0 0 12px">بعد كده افتح التطبيق من الأيقونة، هيشتغل لوحده من غير شريط المتصفح.</p>'
        : '<ol><li>افتح التطبيق من <b>كروم</b> (مش من لينك واتساب).</li>' +
          '<li>اضغط زرار <b>⋮</b> فوق يمين.</li>' +
          '<li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>' +
          '<p style="margin:0 0 12px">لو الزرار مش ظاهر، جرّب تحديث الصفحة مرة وارجع للخطوات.</p>') +
      '<button class="cshInsOk" type="button">تمام</button></div>';
    sheet.innerHTML = html;
    document.body.appendChild(sheet);
    function close() {
      if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet);
      sheet = null;
    }
    sheet.querySelector('.cshInsOk').onclick = close;
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close() });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    try { e.preventDefault() } catch (_) {}
    deferred = e;
    setTimeout(show, 1200);
  });
  window.addEventListener('appinstalled', function () { deferred = null; hide(); });

  function boot() {
    if (standalone() || inFrame()) return;
    if (deferred) { show(); return; }
    /* آيفون: مفيش beforeinstallprompt خالص — بنعرض الزرار بالخطوات */
    if (isIOS()) { setTimeout(show, 2500); return; }
    /* أندرويد/كروم: بنستنى حدث التثبيت شوية، ولو مجاش بنعرض الخطوات برضه */
    setTimeout(function () { if (!deferred) show(); }, 6000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 1500) });
  else setTimeout(boot, 1500);
})();
