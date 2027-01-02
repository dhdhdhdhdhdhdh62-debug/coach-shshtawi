/* ===== «ثبّت التطبيق على شاشتك» =====
   - أندرويد/كروم: بيستخدم نافذة التثبيت الرسمية (beforeinstallprompt).
   - آيفون/آيباد: آبل مش بتدعم الزرار، فبنشرح خطوات «إضافة إلى الشاشة الرئيسية».
   - لو التطبيق متثبت أصلًا (شغال standalone) الزرار مابيظهرش خالص.
   - الزرار بيقعد فوق شريط التابات، وفيه ✕ بيأجّله 30 يوم. */
(function () {
  if (window.__cshInstall) return;
  window.__cshInstall = 1;

  var K_SNOOZE = 'csh_install_snooze';
  /* آيفون: الإشعارات مش بتشتغل غير بعد التثبيت — بنشرحها مرة واحدة أول ما يدخل. */
  var K_TIP = 'csh_ios_notif_tip_v1';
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
  function tipSeen() {
    try { return localStorage.getItem(K_TIP) === '1'; } catch (e) { return false; }
  }
  function tipSeenSet() {
    try { localStorage.setItem(K_TIP, '1'); } catch (e) {}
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
      '.cshInsCard .cshLead{margin:0 0 10px;font:700 13px/1.7 Cairo,Tahoma,system-ui,sans-serif;color:inherit;opacity:.92}' +
      '.cshInsCard ol.cshSteps{margin:0 0 10px;padding:0;list-style:none}' +
      '.cshInsCard ol.cshSteps li{display:flex;gap:10px;align-items:center;margin:0 0 9px;font:700 13.5px/1.6 Cairo,Tahoma,system-ui,sans-serif}' +
      '.cshInsCard .cshPic{flex:0 0 auto;width:46px;height:46px;border-radius:13px;border:1px solid #c9a878;background:#fff;' +
      'display:flex;align-items:center;justify-content:center}' +
      '.cshInsCard .cshPic svg{width:26px;height:26px;display:block}' +
      '.cshInsCard .cshNote{margin:0 0 12px;font:600 12.5px/1.7 Cairo,Tahoma,system-ui,sans-serif;color:inherit;opacity:.78}' +
      '.cshInsCard .cshLater{width:100%;min-height:42px;margin-top:8px;border:1px solid #c9a878;border-radius:12px;' +
      'background:transparent;color:inherit;font:700 13px/1 Cairo,Tahoma,system-ui,sans-serif;cursor:pointer}' +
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
    go.textContent = isIOS() ? 'ثبّت التطبيق عشان الإشعارات توصلك' : 'ثبّت التطبيق على شاشتك';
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
    var icShare = '<svg viewBox="0 0 24 24" fill="none" stroke="#b8651a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M6.5 12v7.5a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5V12"/></svg>';
    var icAdd = '<svg viewBox="0 0 24 24" fill="none" stroke="#b8651a" stroke-width="2" stroke-linecap="round">' +
      '<rect x="3" y="3" width="18" height="18" rx="4.5"/><path d="M12 8.2v7.6M8.2 12h7.6"/></svg>';
    var icDone = '<svg viewBox="0 0 24 24" fill="none" stroke="#b8651a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M4 12.5l5 5L20 6.5"/></svg>';
    var html = '<div class="cshInsCard"><h3>' + (ios ? 'خطوتين وتوصلك الإشعارات' : 'ثبّت التطبيق على شاشتك') + '</h3>' +
      (ios
        ? '<p class="cshLead">على الآيفون، الإشعارات (التمرين، الأكل، والاشتراك) <b>مش بتشتغل غير لما تضيف التطبيق على الشاشة الرئيسية</b>. دقيقة واحدة وخلاص.</p>' +
          '<ol class="cshSteps">' +
          '<li><span class="cshPic">' + icShare + '</span><span>اضغط زرار <b>المشاركة</b> في شريط سفاري تحت.</span></li>' +
          '<li><span class="cshPic">' + icAdd + '</span><span>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</span></li>' +
          '<li><span class="cshPic">' + icDone + '</span><span>اضغط <b>«إضافة»</b>، وبعد كده افتح التطبيق من الأيقونة اللي على شاشتك.</span></li></ol>' +
          '<p class="cshNote">مهم: افتح التطبيق من الأيقونة (مش من لينك واتساب)، وبعدها فعّل الإشعارات من جوه التطبيق.</p>'
        : '<ol><li>افتح التطبيق من <b>كروم</b> (مش من لينك واتساب).</li>' +
          '<li>اضغط زرار <b>⋮</b> فوق يمين.</li>' +
          '<li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>' +
          '<p style="margin:0 0 12px">لو الزرار مش ظاهر، جرّب تحديث الصفحة مرة وارجع للخطوات.</p>') +
      '<button class="cshInsOk" type="button">تمام</button>' +
      (ios ? '<button class="cshLater" type="button">هيّألي بعدين</button>' : '') +
      '</div>';
    sheet.innerHTML = html;
    document.body.appendChild(sheet);
    function close() {
      if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet);
      sheet = null;
    }
    sheet.querySelector('.cshInsOk').onclick = close;
    var later = sheet.querySelector('.cshLater');
    if (later) later.onclick = function () { tipSeenSet(); snooze(); close(); };
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close() });
  }
  /* بنستخدمها من بطاقة الإشعارات: «إزاي أضيفه؟» بيفتح نفس خطوات التثبيت */
  window.cshInstallSteps = steps;

  window.addEventListener('beforeinstallprompt', function (e) {
    try { e.preventDefault() } catch (_) {}
    deferred = e;
    setTimeout(show, 1200);
  });
  window.addEventListener('appinstalled', function () { deferred = null; hide(); });

  function boot() {
    if (standalone() || inFrame()) return;
    if (deferred) { show(); return; }
    /* آيفون: مفيش beforeinstallprompt خالص — أول مرة بنشرح الخطوات بالصور بنفسنا،
       وبعد كده الزرار بس. */
    if (isIOS()) {
      if (!tipSeen()) { setTimeout(function () { tipSeenSet(); steps(); }, 1800); return; }
      setTimeout(show, 2500);
      return;
    }
    /* أندرويد/كروم: بنستنى حدث التثبيت شوية، ولو مجاش بنعرض الخطوات برضه */
    setTimeout(function () { if (!deferred) show(); }, 6000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 1500) });
  else setTimeout(boot, 1500);
})();
