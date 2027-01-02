/* ==== csh-errcatch-v1.js?v=5 ==== */
/* csh-errcatch-v1 (v4): بيسجّل أي خطأ JavaScript في التطبيق
   - محلياً في localStorage تحت csh_err_v1 (آخر 20)
   - وبيرفع لحد 10 أخطاء في الجلسة لمستند في coachBackup باسم err_<time>
   مفيش أي داتا متدربين ولا محتوى من التطبيق: الرسالة، الملف، السطر، العمود، الـstack، الوقت، الصفحة، نوع المتصفح.
   v3: لو الكتابة فشلت (زي permission-denied قبل ما الجلسة ترجع) الخطأ يفضل في الطابور ويتعاد إرساله
   لما الجلسة تبقى موجودة أو لما النت يرجع أو لما الصفحة ترجع للواجهة — بدل ما الرصد يقفل خالص.
   v4 (أمان): أي كود دخول أو توكن بيتشال أو بيتقنّع قبل ما يتسجل أو يترفع — الجزء اللي بعد #،
   وقيم الكويري، وأي سلسلة طويلة شبه توكن. كود المتدرب في اللينك (#tid) مايتسجلش أبدًا. */
(function(){
  'use strict';
  var KEY='csh_err_v1', MAX=20, CAP=10, MAX_TRY=6;
  var queue=[], sent=0, tries=0, busy=false, dead=false, authWaitUntil=0;
  /* تنقية أي سر: الجزء اللي بعد # (كود/توكن)، قيم الكويري، وأي سلسلة 20+ حرف شبه توكن أو هاش */
  function scrub(v,max){
    var s=String(v==null?'':v);
    try{
      s=s.replace(/#[^\s"'<>)]*/g,'');
      s=s.replace(/([?&][^\s&"'<>)=]{1,40})=[^\s&"'<>)]*/g,'$1=…');
      s=s.replace(/[A-Za-z0-9_\-\.]{20,}/g,function(m){return m.slice(0,3)+'…'});
    }catch(e){}
    return s.slice(0,max||400);
  }
  window.cshErrScrub=scrub;
  function save(o){
    try{
      var a=[];
      try{a=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){a=[]}
      a.push(o); if(a.length>MAX)a=a.slice(a.length-MAX);
      localStorage.setItem(KEY,JSON.stringify(a));
    }catch(e){}
  }
  function schedule(ms){
    try{setTimeout(flush,ms||4000)}catch(e){}
  }
  function flush(){
    if(busy||dead||!queue.length)return;
    if(sent>=CAP){queue=[];return}
    if(tries>=MAX_TRY){return}
    if(!navigator.onLine){schedule(8000);return}
    busy=true;
    var o=queue[0];
    var p1=import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    p1.then(function(A){
      return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js').then(function(Fs){
        return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js').then(function(AU){
          var cfg=window.FIREBASE_CONFIG||window.firebaseConfig;
          if(!cfg){dead=true;busy=false;return null}
          var app=A.getApps().length?A.getApps()[0]:A.initializeApp(cfg);
          var auth=AU.getAuth(app);
          var ready=auth.currentUser?Promise.resolve(true):(auth.authStateReady?auth.authStateReady().then(function(){return !!auth.currentUser}):Promise.resolve(!!auth.currentUser));
          return ready.then(function(ok){
            if(!ok){
              /* مفيش جلسة لسه: مانعتبرهاش فشل — نستنى ونعيد المحاولة */
              busy=false;tries++;schedule(tries<MAX_TRY?Math.min(60000,5000*tries):60000);
              return null;
            }
            var db=(typeof window.cshDb==='function')?window.cshDb(Fs,app):Fs.getFirestore(app);
            var id='err_'+Date.now()+'_'+Math.random().toString(36).slice(2,7);
            return Fs.setDoc(Fs.doc(db,'coachBackup',id),{
              kind:'error',
              at:String(o.t||''),
              msg:String(o.msg||'').slice(0,400),
              file:String(o.file||'').slice(0,200),
              line:Number(o.line)||0,
              col:Number(o.col)||0,
              stack:String(o.stack||'').slice(0,1500),
              page:String(o.page||'').slice(0,120),
              ua:String(navigator.userAgent||'').slice(0,200),
              src:'coach'
            }).then(function(){
              sent++;queue.shift();busy=false;
              if(queue.length&&sent<CAP)schedule(1200);
            },function(err){
              var code=String(err&&err.code||'');
              busy=false;tries++;
              /* permission-denied = الجلسة لسه مش جاهزة؛ ما نقفلش الرصد */
              if(code==='permission-denied'||code==='unavailable'||code==='deadline-exceeded'){
                schedule(tries<MAX_TRY?Math.min(60000,5000*tries):60000);
              }else{
                queue.shift();tries=0;
                if(queue.length)schedule(1500);
              }
            });
          });
        });
      });
    }).catch(function(){
      /* فشل تحميل مكتبات Firebase (نت مقطوع) — نعيد لاحقًا ومش نقفل الرصد */
      busy=false;tries++;schedule(tries<MAX_TRY?Math.min(60000,5000*tries):60000);
    });
  }
  function send(o){
    if(sent>=CAP&&!queue.length)return;
    if(queue.length>=CAP)queue.shift();
    queue.push(o);
    flush();
  }
  function rec(msg,file,line,col,stack,extra){
    /* مفيش أي سر في السجل: الرسالة والملف والـstack والصفحة كلهم بيتنقّوا، والصفحة بقت المسار بس من غير # */
    var o={t:new Date().toISOString(),msg:scrub(msg,400),file:scrub(file,200),line:line||0,col:col||0,
      stack:scrub(stack,1200),page:scrub(location.pathname||'',80),extra:''};
    save(o); send(o);
    /* ونفس الخطأ للـWorker كمان (سجل مستقل، بيسمح بالقراءة بتوكن من غير جلسة كابتن) */
    try{
      var W=(window.CSH_PUSH_CFG&&window.CSH_PUSH_CFG.worker)||'https://csh-push.cshcoach.workers.dev';
      fetch(String(W).replace(/\/$/,'')+'/err',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),
        signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined)}).catch(function(){});
    }catch(_e){}
  }
  window.addEventListener('error',function(e){
    try{
      if(e&&e.target&&e.target!==window){
        rec('RESOURCE: '+((e.target.currentSrc||e.target.src||e.target.href||e.target.tagName)+''),'','','','','');
        return;
      }
      rec(e&&e.message,e&&e.filename,e&&e.lineno,e&&e.colno,(e&&e.error&&e.error.stack)||'','');
    }catch(_){}
  },true);
  window.addEventListener('unhandledrejection',function(e){
    try{
      var r=(e&&e.reason)||{};
      rec('REJECT: '+((r&&(r.code||r.message))||String(r)),'','','',(r&&r.stack)||'','');
    }catch(_){}
  });
  addEventListener('online',function(){tries=0;schedule(1500)});
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&queue.length){tries=0;schedule(1500)}});
  setInterval(function(){if(queue.length&&sent<CAP){tries=0;flush()}},60000);
  window.cshErrRead=function(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]')||[];return a.map(function(o){if(!o||typeof o!=='object')return o;var c={};for(var k in o){c[k]=(k==='line'||k==='col')?o[k]:scrub(o[k],k==='stack'?1200:(k==='page'?80:(k==='file'?200:400)))}return c})}catch(e){return[]}};
  window.cshErrClear=function(){try{localStorage.removeItem(KEY)}catch(e){}};
  window.cshErrSent=function(){return {sent:sent,cap:CAP,dead:dead,queued:queue.length,tries:tries}};
  window.cshErrFlush=function(){tries=0;flush()};
})();


/* ==== csh-reviews-v1.js?v=1 ==== */
/* ===== كارت تقييم المتدرب =====
   بيظهر بعد ما المتدرب يخلّص تمرين النهارده، مرة واحدة كل 30 يوم.
   التقييم بيوصل للكابتن غير منشور، وهو اللي يوافق ينشره على صفحة العرض.
   الكارت ملف مستقل: مش بيلمس أي حاجة في التطبيق، وممكن يتقفل في أي وقت
   من غير ما يوقف التمرين. */
(function () {
  'use strict';
  var DAY = 86400000, EVERY = 30 * DAY, SNOOZE = 7 * DAY;
  var K_AT = 'csh_review_at', K_SNOOZE = 'csh_review_snooze', K_DRAFT = 'csh_review_draft';
  var $ = function (id) { return document.getElementById(id) };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function num(k) { try { return Number(localStorage.getItem(k)) || 0 } catch (e) { return 0 } }
  function stamp(k, v) { try { localStorage.setItem(k, String(v)) } catch (e) {} }
  function toastMsg(m) { try { if (typeof window.toast === 'function') return window.toast(m) } catch (e) {} }

  /* ===== التصميم ===== */
  function css() {
    if ($('cshRevCss')) return;
    var s = document.createElement('style');
    s.id = 'cshRevCss';
    s.textContent =
      '.cshr-ov{position:fixed;inset:0;z-index:99997;background:#3b21084d;display:flex;align-items:flex-end;justify-content:center;padding:12px;animation:cshr-in .22s ease}'
      + '.cshr-box{width:100%;max-width:460px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);border:1px solid var(--line,#d4b48a);border-radius:22px;padding:16px 16px 14px;box-shadow:0 18px 44px #3b210833;font-family:Cairo,Tahoma,system-ui,sans-serif}'
      + '.cshr-hd{display:flex;align-items:flex-start;gap:10px}'
      + '.cshr-hd h3{margin:0;font-size:18px;font-weight:800;line-height:1.4;flex:1}'
      + '.cshr-x{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#d4b48a);background:var(--panel2,#efd8b8);color:var(--mut,#7a5a3a);font:700 17px/1 Cairo,sans-serif;cursor:pointer}'
      + '.cshr-sub{margin:6px 0 0;font-size:13px;line-height:1.75;color:var(--mut,#7a5a3a)}'
      + '.cshr-stars{display:flex;gap:6px;justify-content:center;margin:14px 0 4px}'
      + '.cshr-stars button{flex:1;max-width:62px;min-height:52px;border:1px solid var(--line,#d4b48a);background:var(--panel2,#efd8b8);color:#c2a678;border-radius:14px;font-size:26px;line-height:1;cursor:pointer;transition:transform .1s}'
      + '.cshr-stars button:active{transform:scale(.95)}'
      + '.cshr-stars button.on{background:#ffa5522e;border-color:var(--gold,#ffa552);color:var(--gold2,#8a4a12)}'
      + '.cshr-stars button.on i{font-style:normal}'
      + '.cshr-word{text-align:center;font-size:13px;font-weight:700;color:var(--gold2,#8a4a12);min-height:18px;margin-bottom:6px}'
      + '.cshr-ta{width:100%;box-sizing:border-box;min-height:64px;resize:vertical;border:1px solid var(--line,#d4b48a);background:#fffdf8;color:var(--txt,#3b2108);border-radius:14px;padding:10px 12px;font:500 14px/1.7 Cairo,Tahoma,sans-serif}'
      + '.cshr-ta:focus{outline:2px solid var(--gold,#ffa552);outline-offset:1px}'
      + '.cshr-cnt{text-align:left;font-size:11px;color:var(--mut,#7a5a3a);margin:4px 2px 0}'
      + '.cshr-bt{display:flex;gap:8px;margin-top:12px;align-items:center}'
      + '.cshr-go{flex:1;min-height:48px;border:0;border-radius:14px;background:linear-gradient(180deg,#ffb968,#ff963d);color:#2b1c07;font:800 16px/1 Cairo,sans-serif;cursor:pointer}'
      + '.cshr-go:disabled{opacity:.5;cursor:default}'
      + '.cshr-skip{border:0;background:none;color:var(--mut,#7a5a3a);font:700 13px/1 Cairo,sans-serif;padding:12px 6px;cursor:pointer}'
      + '.cshr-note{margin:10px 0 0;font-size:11.5px;line-height:1.7;color:var(--mut,#7a5a3a);text-align:center}'
      + '@keyframes cshr-in{from{opacity:0}to{opacity:1}}'
      + '@media(min-width:761px){.cshr-ov{align-items:center}}'
      + '@media(prefers-reduced-motion:reduce){.cshr-ov{animation:none}}';
    document.head.appendChild(s);
  }

  var WORDS = { 1: 'مش حلو', 2: 'مقبول', 3: 'كويس', 4: 'حلو جدًا', 5: 'ممتاز' };
  var stars = 0, name = '';

  function paintStars() {
    var row = $('cshrStars');
    if (!row) return;
    [].forEach.call(row.querySelectorAll('button'), function (b, i) {
      b.classList.toggle('on', i < stars);
      b.setAttribute('aria-pressed', i < stars ? 'true' : 'false');
    });
    var w = $('cshrWord'); if (w) w.textContent = stars ? WORDS[stars] : '';
    var go = $('cshrGo'); if (go) go.disabled = !stars;
  }

  function build() {
    css();
    var old = $('cshRev'); if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'cshRev'; ov.className = 'cshr-ov';
    ov.innerHTML =
      '<div class="cshr-box" role="dialog" aria-modal="true" aria-labelledby="cshrT">'
      + '<div class="cshr-hd"><h3 id="cshrT">قيّم تجربتك مع الكابتن</h3>'
      + '<button type="button" class="cshr-x" id="cshrX" aria-label="إغلاق">✕</button></div>'
      + '<p class="cshr-sub">رأيك اختياري خالص. لو كتبت جملة، بتساعد اللي لسه بيفكر يبدأ.</p>'
      + '<div class="cshr-stars" id="cshrStars" role="group" aria-label="تقييمك من 5">'
      + [1, 2, 3, 4, 5].map(function (i) {
        return '<button type="button" data-v="' + i + '" aria-label="' + i + ' من 5"><i>★</i></button>';
      }).join('')
      + '</div>'
      + '<div class="cshr-word" id="cshrWord"></div>'
      + '<textarea class="cshr-ta" id="cshrTa" maxlength="200" placeholder="اكتب جملة قصيرة… (اختياري)"></textarea>'
      + '<div class="cshr-cnt" id="cshrCnt" dir="ltr"></div>'
      + '<div class="cshr-bt"><button type="button" class="cshr-go" id="cshrGo" disabled>ابعت تقييمي</button>'
      + '<button type="button" class="cshr-skip" id="cshrSkip">مش دلوقتي</button></div>'
      + '<p class="cshr-note">الكابتن بيشوف تقييمك الأول، ومش بينشر غير اللي يوافق عليه.</p>'
      + '</div>';
    document.body.appendChild(ov);

    $('cshrStars').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      stars = Number(b.dataset.v) || 0; paintStars();
    });
    $('cshrTa').addEventListener('input', function () {
      var t = $('cshrCnt'); if (t) t.textContent = this.value.length ? this.value.length + ' / 200' : '';
    });
    $('cshrX').onclick = $('cshrSkip').onclick = function () { hide(true) };
    $('cshrGo').onclick = send;
    ov.addEventListener('click', function (e) { if (e.target === ov) hide(true) });
    document.addEventListener('keydown', onKey);
    paintStars();
    try { $('cshrTa').focus({ preventScroll: true }) } catch (e) {}
  }
  function onKey(e) { if (e.key === 'Escape') hide(true) }

  function hide(snooze) {
    var ov = $('cshRev');
    if (ov) ov.remove();
    document.removeEventListener('keydown', onKey);
    if (snooze) stamp(K_SNOOZE, Date.now());
  }

  /* ===== الحفظ ===== */
  function tidNow() {
    try { var c = window.__CSH; if (c && c.tid) return String(c.tid) } catch (e) {}
    try {
      var h = (location.hash || '').slice(1).trim();
      if (/^[a-z0-9]{16,40}$/.test(h)) return h;
      var s = localStorage.getItem('csh_tid') || '';
      if (/^[a-z0-9]{16,40}$/.test(s)) return s;
    } catch (e) {}
    return '';
  }
  function nameNow() {
    if (name) return name;
    try { var t = window.__CSH && window.__CSH.T; if (t && t.name) return String(t.name) } catch (e) {}
    return '';
  }

  async function fb() {
    var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
    var m = await Promise.all([
      import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')
    ]);
    var App = m[0], Au = m[1], F = m[2];
    var app = (App.getApps && App.getApps().length) ? App.getApp() : App.initializeApp(window.firebaseConfig || window.FIREBASE_CONFIG);
    var auth = Au.getAuth(app);
    if (!auth.currentUser) {
      try { await Au.signInAnonymously(auth) } catch (e) {}
    }
    var db = window.cshDb ? window.cshDb(F, app) : F.getFirestore(app);
    return { F: F, db: db, auth: auth };
  }

  async function send() {
    var tid = tidNow();
    if (!stars) { toastMsg('اختار النجوم الأول'); return }
    if (!tid) { toastMsg('افتح التطبيق من لينك الكابتن الأول'); return }
    var go = $('cshrGo'); if (go) { go.disabled = true; go.textContent = 'بنبعت…' }
    var text = '';
    try { text = String($('cshrTa').value || '').replace(/\s+/g, ' ').trim().slice(0, 200) } catch (e) {}
    var now = Date.now();
    try {
      var c = await fb();
      var uid = (c.auth.currentUser && c.auth.currentUser.uid) || '';
      if (!uid) throw new Error('no-auth');
      var ref = c.F.doc(c.db, 'reviews', tid);
      var snap = null;
      try { snap = await c.F.getDoc(ref) } catch (e) {}
      var payload = {
        tid: tid, name: String(nameNow() || '').slice(0, 40), stars: stars, text: text,
        createdAt: (snap && snap.exists() && Number(snap.data().createdAt)) || now,
        updatedAt: now, published: false, uid: uid
      };
      if (snap && snap.exists()) {
        /* تقييم جديد بيرجع غير منشور، حتى لو القديم كان منشور */
        payload.publishedAt = null;
        await c.F.setDoc(ref, payload, { merge: true });
      } else {
        payload.publishedAt = null;
        await c.F.setDoc(ref, payload);
      }
      stamp(K_AT, now);
      try { localStorage.removeItem(K_DRAFT) } catch (e) {}
      hide(false);
      toastMsg('وصل تقييمك للكابتن، شكرًا 💛');
    } catch (e) {
      /* مفيش نت أو القواعد لسه ما اتنشرتش: منضيّعش كلامه */
      try { localStorage.setItem(K_DRAFT, JSON.stringify({ stars: stars, text: text, at: now })) } catch (x) {}
      if (go) { go.disabled = false; go.textContent = 'ابعت تقييمي' }
      toastMsg('مقدرناش نبعته دلوقتي — كلامك محفوظ وجرّب تاني');
    }
  }

  /* ===== متى يظهر ===== */
  function snoozed() { return Date.now() - num(K_SNOOZE) < SNOOZE }
  function recentLocal() { return Date.now() - num(K_AT) < EVERY }

  /* يظهر بعد ما يقفل تقييم الحصة (لو ظاهر)، عشان مفيش اتنين فوق بعض */
  function ask() {
    if (snoozed() || recentLocal()) return;
    var waitFor = 0;
    (function tick() {
      if (document.getElementById('cshRev')) return;
      var busy = document.getElementById('rate');
      if (busy && waitFor < 120) { waitFor++; setTimeout(tick, 1000); return }
      show();
    })();
  }

  function show(opts) {
    opts = opts || {};
    if (opts.name) name = String(opts.name);
    if (document.getElementById('cshRev')) return;
    if (opts.force) { build(); return }
    /* بنسأل السيرفر الأول قبل ما نطلع الكارت، عشان لو قيّم من جهاز تاني ما يطلعش ويختفي */
    var tid = tidNow();
    if (!tid) { build(); return }
    fb().then(function (c) {
      return c.F.getDoc(c.F.doc(c.db, 'reviews', tid));
    }).then(function (snap) {
      if (snap && snap.exists()) {
        var at = Number(snap.data().updatedAt) || 0;
        if (at && Date.now() - at < EVERY) { stamp(K_AT, at); return }
      }
      build();
    }).catch(function () { build() });
  }

  window.CSH_REVIEWS = { ask: ask, show: show, hide: function () { hide(false) }, _stars: function (n) { stars = n; paintStars() } };
})();


/* ==== csh-review-btn-v1.js?v=2 ==== */
/* ===== زر التقييم في آخر صفحة المتدرب =====
   زرار صغير تحت خالص في صفحة «برنامجي»، بيظهر مرة كل 30 يوم (أو بعد ما يقفل
   كارت التقييم بـ«مش دلوقتي» بعد أسبوع). بيفتح نفس نظام التقييمات الموجود
   (csh-reviews-v1.js): المتدرب يكتب تقييمه، والكابتن هو اللي يوافق ينشره.
   مفيش أي كتابة بيانات من الملف ده غير اللي نظام التقييمات بيعمله. */
(function () {
  if (window.__cshRevBtn) return;
  window.__cshRevBtn = 1;

  var DAY = 86400000, EVERY = 30 * DAY, SNOOZE = 7 * DAY;
  var K_AT = 'csh_review_at', K_SNOOZE = 'csh_review_snooze';

  function num(k) { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return 0; } }
  function ready() {
    var now = Date.now();
    if (now - num(K_AT) < EVERY) return false;
    if (now - num(K_SNOOZE) < SNOOZE) return false;
    return true;
  }

  function css() {
    if (document.getElementById('cshRevBtnCss')) return;
    var s = document.createElement('style');
    s.id = 'cshRevBtnCss';
    s.textContent =
      'body.cshRevOn main{padding-bottom:76px!important}' +
      '.cshRevBar{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 76px);z-index:9994;' +
      'display:flex;align-items:center;gap:10px;padding:10px 12px;box-sizing:border-box;' +
      'border:1px solid var(--gold,#ffa552);border-radius:16px;background:var(--panel,#f7e7d0);color:var(--txt,#3b2108);' +
      'box-shadow:0 10px 28px #3b210840;font:700 14px/1.4 Cairo,Tahoma,system-ui,sans-serif}' +
      '.cshRevBar .cshRevGo{flex:1;min-width:0;display:flex;align-items:center;gap:8px;border:0;background:none;' +
      'color:inherit;font:inherit;text-align:start;cursor:pointer;padding:4px 2px}' +
      '.cshRevBar .cshRevGo b{display:block;font-size:14.5px}' +
      '.cshRevBar .cshRevGo small{display:block;font-weight:600;font-size:11.5px;opacity:.75;margin-top:1px}' +
      '.cshRevBar .cshRevIco{font-size:20px;flex:none}' +
      '.cshRevBar .cshRevSkip{flex:none;border:1px solid var(--line,#d4b48a);background:var(--panel2,#efd8b8);' +
      'color:var(--mut,#7a5a3a);font:700 12px/1 Cairo,sans-serif;border-radius:99px;padding:9px 12px;cursor:pointer}' +
      '@media(prefers-reduced-motion:no-preference){.cshRevBar{animation:cshRevIn .25s ease}}' +
      '@keyframes cshRevIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}';
    document.head.appendChild(s);
  }

  function remove() {
    var w = document.getElementById('cshRevBtn');
    if (w) w.remove();
    try { document.body.classList.remove('cshRevOn'); } catch (e) {}
  }

  function open() {
    try {
      if (window.CSH_REVIEWS && typeof window.CSH_REVIEWS.show === 'function') {
        window.CSH_REVIEWS.show({ force: true });
        return;
      }
    } catch (e) {}
    try { if (typeof window.toast === 'function') window.toast('التقييم مش جاهز دلوقتي — جرب تاني بعد شوية'); } catch (e) {}
  }

  function mount() {
    if (!ready()) { remove(); return; }
    if (document.getElementById('cshRevBtn')) return;
    if (document.body.classList.contains('csh-gated')) { remove(); return; }
    if (document.getElementById('cshRev')) { remove(); return; }
    css();
    var w = document.createElement('div');
    w.id = 'cshRevBtn';
    w.className = 'cshRevBar';
    w.setAttribute('role', 'region');
    w.setAttribute('aria-label', 'تقييم التجربة');
    w.innerHTML = '<button type="button" class="cshRevGo">' +
      '<span class="cshRevIco" aria-hidden="true">⭐</span>' +
      '<span><b>قيّم تجربتك مع الكابتن</b><small>رأيك بيوصل للكابتن على طول</small></span></button>' +
      '<button type="button" class="cshRevSkip">مش دلوقتي</button>';
    w.querySelector('.cshRevGo').addEventListener('click', open);
    w.querySelector('.cshRevSkip').addEventListener('click', function () {
      try { localStorage.setItem(K_SNOOZE, String(Date.now())); } catch (e) {}
      remove();
    });
    document.body.appendChild(w);
    document.body.classList.add('cshRevOn');
  }

  function tick() { try { mount(); } catch (e) {} }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 1200); });
  else setTimeout(tick, 1200);
  window.addEventListener('load', function () { setTimeout(tick, 600); });
  setInterval(tick, 5000);
})();


/* ==== csh-xclose-v1.js?v=2 ==== */
/* ===== زر إغلاق موحّد =====
   أي حاجة بتتفتح وبتغطي الشاشة (شيت، بوب أب، لوحة، معاينة صورة) لازم يبقى فيها
   طريقة إغلاق ظاهرة. الملف ده بيدوّر على الطبقات اللي بتتفتح وبيحطّ لها ✕ في
   فوق يمين ثابت، ولو الطبقة أصلًا فيها زر إغلاق بيسيبها زي ما هي.
   الإغلاق بيستخدم نفس طريقة التطبيق: زر الإغلاق بتاعه، وبعده Escape، وبعده
   الضغط على الخلفية، وكآخر حل يخفي الطبقة. مش بيلمس أي بيانات. */
(function () {
  if (window.__cshXClose) return;
  window.__cshXClose = 1;

  var SKIP = {
    cshSplash: 1, toast: 1, rt: 1, tabs: 1, sync: 1, goFab: 1, cshMini: 1,
    cshFeaturesBtn: 1, cshAudioTools: 1, updBar: 1, cshNetStatus: 1,
    cshXBtn: 1, cshAiFab: 1, cshAiFab2: 1, cshSocialBtn: 1, cshFitOpen: 1,
    cshMiniBtn: 1, cshTrialBar: 1, tabExit: 1, cshRenewBar: 1
  };
  var CLOSE_RE = /(إغلاق|اغلاق|close|✕|✖|×|^x$|csh-x|cshr-x|\.x\b|btn-close|sheet-close)/i;

  function css() {
    if (document.getElementById('cshXCloseCss')) return;
    var s = document.createElement('style');
    s.id = 'cshXCloseCss';
    s.textContent =
      '.cshXBtn{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:10px;z-index:2147483000;' +
      'width:42px;height:42px;min-width:42px;border-radius:50%;border:1px solid #ffffff66;background:#3b2108ee;' +
      'color:#fff;font:700 20px/1 system-ui,Tahoma,sans-serif;display:grid;place-items:center;cursor:pointer;' +
      'padding:0;pointer-events:auto!important;box-shadow:0 6px 18px #00000059;-webkit-tap-highlight-color:transparent}' +
      '.cshXBtn:active{transform:scale(.94)}' +
      '@media(max-width:380px){.cshXBtn{width:38px;height:38px;min-width:38px;font-size:18px}}';
    document.head.appendChild(s);
  }

  function shown(el) {
    if (!el || !el.isConnected) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    if (Number(cs.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    return r.width >= innerWidth * 0.5 && r.height >= innerHeight * 0.4;
  }

  function isOverlay(el) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (el.id && SKIP[el.id]) return false;
    if (el.classList && (el.classList.contains('cshXSkip') || el.classList.contains('cshXBtn'))) return false;
    if (el.hasAttribute('data-csh-nox')) return false;
    var cs = getComputedStyle(el);
    if (cs.position !== 'fixed') return false;
    var z = parseInt(cs.zIndex, 10) || 0;
    if (z < 900) return false;
    return shown(el);
  }

  function closeControl(ov) {
    var list = ov.querySelectorAll('button,a,[role="button"]');
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b.offsetParent) continue;
      var t = (b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '') + ' ' + (b.className || '') + ' ' + (b.id || '');
      if (CLOSE_RE.test(t)) return b;
    }
    return null;
  }

  function forceHide(ov) {
    try { ov.style.display = 'none'; } catch (e) {}
    try { document.body.classList.remove('lock', 'no-scroll', 'modal-open'); } catch (e) {}
    try {
      if (document.body.style.overflow === 'hidden') document.body.style.overflow = '';
      if (document.documentElement.style.overflow === 'hidden') document.documentElement.style.overflow = '';
    } catch (e) {}
  }

  function closeOv(ov) {
    var btn = closeControl(ov);
    if (btn) { try { btn.click(); return; } catch (e) {} }
    try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true })); } catch (e) {}
    try { document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape', keyCode: 27, bubbles: true })); } catch (e) {}
    setTimeout(function () {
      if (!shown(ov)) return;
      try { ov.click(); } catch (e) {}
      setTimeout(function () {
        if (!shown(ov)) return;
        forceHide(ov);
      }, 200);
    }, 80);
  }

  function addX(ov) {
    if (ov.querySelector('.cshXBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cshXBtn';
    b.setAttribute('aria-label', 'إغلاق');
    b.title = 'إغلاق';
    b.textContent = '✕';
    b.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      closeOv(ov);
    };
    ov.appendChild(b);
  }

  function candidates() {
    var out = [];
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) out.push(kids[i]);
    var sel = '[id*="Sheet"],[id*="sheet"],[id*="Modal"],[id*="modal"],[id*="Overlay"],[id*="Over"],[id*="Pop"],[id*="Ov"],[class*="overlay"],[class*="sheet"],[class*="modal"],[class*="popup"]';
    var more = document.querySelectorAll(sel);
    for (var j = 0; j < more.length && j < 120; j++) out.push(more[j]);
    return out;
  }

  function scan() {
    css();
    var list = candidates();
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!isOverlay(el)) continue;
      if (el.querySelector('.cshXBtn')) continue;
      if (closeControl(el)) continue;
      addX(el);
    }
  }

  var timer = null;
  function soon(ms) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; try { scan(); } catch (e) {} }, ms || 150);
  }

  try {
    new MutationObserver(function () { soon(200); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  document.addEventListener('click', function () { soon(180); }, true);
  document.addEventListener('visibilitychange', function () { soon(300); });
  window.addEventListener('load', function () { soon(100); });
  setTimeout(function () { soon(50); }, 600);
  setInterval(function () { try { scan(); } catch (e) {} }, 4000);
})();


/* ==== csh-nav-memory-v1.js?v=2 ==== */
/* ===== رجوع لمكانك =====
   لما تفتح صفحة فرعية (زي «طلبات المتدربين») وترجع، بترجع لنفس التبويب اللي كنت
   فيه ونفس مكان السكرول — مش للرئيسية. وكمان زرار الرجوع في الموبايل بيعمل نفس
   الحاجة، لأنه بيمشي في نفس تاريخ التنقل.
   الملف مش بيغيّر أي بيانات، بس بيفتكر آخر صفحة/تاب ومكان السكرول في sessionStorage. */
(function () {
  if (window.__cshNavMem) return;
  window.__cshNavMem = 1;

  var path = location.pathname;
  var app = /\/coach-app\//i.test(path) ? 'coach' : (/\/trainee-app\//i.test(path) ? 'trainee' : '');
  if (!app) return;

  var K = 'csh_nav_' + app;
  var K_LEAVE = 'csh_nav_leave_' + app;
  var isSub = /\.html?$/i.test(path) && !/\/index\.html?$/i.test(path);

  function read() { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function write(o) { try { sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function flag(v) { try { if (v) sessionStorage.setItem(K_LEAVE, '1'); else sessionStorage.removeItem(K_LEAVE); } catch (e) {} }
  function flagged() { try { return sessionStorage.getItem(K_LEAVE) === '1'; } catch (e) { return false; } }

  /* ---------- الصفحات الفرعية: زرار الرجوع يرجّع بالتاريخ لو ممكن ---------- */
  if (isSub) {
    function wire() {
      var list = document.querySelectorAll('a.back,a[data-back],.back,[data-csh-back]');
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (el.__cshBack) continue;
        el.__cshBack = 1;
        el.addEventListener('click', function (e) {
          try {
            if (history.length > 1 && document.referrer && document.referrer.indexOf(location.host) >= 0) {
              e.preventDefault();
              history.back();
            }
          } catch (x) {}
        }, true);
      }
    }
    /* لو الصفحة ملهاش زرار رجوع أصلًا، نحطّ واحد واضح فوق يمين */
    function ensureBtn() {
      if (document.querySelector('a.back,a[data-back],.back,[data-csh-back]')) return;
      if (document.getElementById('cshSubBack')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'cshSubBack';
      b.textContent = '✕ رجوع';
      b.setAttribute('aria-label', 'رجوع');
      b.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);right:10px;z-index:99990;' +
        'padding:9px 14px;border-radius:99px;border:1px solid #ffffff55;background:#3b2108ee;color:#fff;' +
        'font:700 14px/1 system-ui,Tahoma,sans-serif;cursor:pointer;box-shadow:0 6px 18px #00000059';
      b.onclick = function () {
        try { if (history.length > 1) { history.back(); return; } } catch (e) {}
        location.href = './';
      };
      document.body.appendChild(b);
    }
    function boot() {
      wire();
      setTimeout(function () { wire(); ensureBtn(); }, 900);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
    return;
  }

  /* ---------- التطبيق نفسه ---------- */
  var page = 'home';

  function save() {
    write({ page: page, y: Math.round(window.pageYOffset || document.documentElement.scrollTop || 0), at: Date.now() });
  }

  /* تتبّع التنقّل داخل التطبيق (الكابتن: go(page) — المتدرب: التبويبات) */
  function hook() {
    if (typeof window.go === 'function' && !window.go.__cshNav) {
      var orig = window.go;
      var wrapped = function (p) {
        var r = orig.apply(this, arguments);
        try {
          if (p && p !== page) { page = p; save(); }
        } catch (e) {}
        return r;
      };
      wrapped.__cshNav = 1;
      try { window.go = wrapped; } catch (e) {}
    }
  }
  hook();
  setInterval(hook, 1200);

  var st = null;
  try { st = read(); } catch (e) {}
  if (st && st.page) page = st.page;

  var t = null;
  window.addEventListener('scroll', function () {
    if (t) return;
    t = setTimeout(function () { t = null; save(); }, 500);
  }, { passive: true });

  /* الخروج لصفحة تانية: علّم إننا راجعين لنفس المكان */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/\.html?(\?|#|$)/i.test(href)) return;
    if (/^https?:/i.test(href) && href.indexOf(location.host) < 0) return;
    save();
    flag(true);
  }, true);

  /* هل جينا من صفحة فرعية جوه نفس التطبيق؟ (بيغطي أي طريقة تنقّل) */
  function cameFromSub() {
    try {
      var r = document.referrer || '';
      if (!r || r.indexOf(location.host) < 0) return false;
      var u = new URL(r);
      if (u.pathname.indexOf('/' + app + '-app/') < 0) return false;
      return /\.html?$/i.test(u.pathname) && !/\/index\.html?$/i.test(u.pathname);
    } catch (e) { return false; }
  }

  /* الرجوع: استرجع نفس الصفحة ومكان السكرول */
  function restore() {
    var fromSub = cameFromSub();
    if (!flagged() && !fromSub) return;
    flag(false);
    var s = read();
    if (!s) return;
    if (s.page && s.page !== page) {
      page = s.page;
      try { if (typeof window.go === 'function') window.go(s.page); } catch (e) {}
    }
    var y = Number(s.y) || 0;
    if (!y) return;
    [60, 260, 700, 1400].forEach(function (ms) {
      setTimeout(function () { try { window.scrollTo(0, y); } catch (e) {} }, ms);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(restore, 200); });
  else setTimeout(restore, 200);
})();


/* ==== csh-visible-guard-v1.js?v=1 ==== */
/* ===== حماية من الصفحة البيضا =====
   أي عنصر جوه التاب الظاهر لازم يبان. لو حصل إن عنصر فضل على opacity منخفضة
   (حركة ما كملتش، أو مراقب ما اشتغلش)، الملف ده بيرجّعه ظاهر على طول.
   بيشتغل: وقت فتح أي تاب، وقت الرجوع للتطبيق، وبعد ثانية ونص كأمان.
   مش بيلمس العناصر المخفية بقصد ([hidden] أو aria-hidden أو display:none). */
(function () {
  if (window.__cshVisGuard) return;
  window.__cshVisGuard = 1;

  var SEL = 'main#prog,main#food,main#habits,main#hist,main#body,main#photos,main[id^="page-"],[id^="page-"]';

  function visibles() {
    var out = [];
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.classList.contains('hidden')) continue;
      var cs = getComputedStyle(m);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      out.push(m);
    }
    return out;
  }

  function fix(root) {
    if (!root) return 0;
    var nodes = [root];
    var kids = root.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) nodes.push(kids[i]);
    var n = 0;
    for (var j = 0; j < nodes.length; j++) {
      var e = nodes[j];
      if (e.nodeType !== 1) continue;
      if (e.hasAttribute('hidden')) continue;
      if (e.getAttribute('aria-hidden') === 'true') continue;
      var cs = getComputedStyle(e);
      if (cs.display === 'none') continue;
      var op = parseFloat(cs.opacity);
      if (!isNaN(op) && op < 0.15) {
        e.style.setProperty('opacity', '1', 'important');
        e.style.setProperty('animation', 'none', 'important');
        if (cs.transform && cs.transform !== 'none') e.style.setProperty('transform', 'none', 'important');
        n++;
      }
    }
    return n;
  }

  function run() {
    try {
      var list = visibles();
      for (var i = 0; i < list.length; i++) fix(list[i]);
    } catch (e) {}
  }

  function soon() {
    setTimeout(run, 60);
    setTimeout(run, 400);
    setTimeout(run, 1600);
  }

  /* تبديل التابات/الصفحات */
  try {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t && t.nodeType === 1 && (t.tagName === 'MAIN' || t.tagName === 'SECTION')) { soon(); return; }
      }
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
  } catch (e) {}

  /* الرجوع للتطبيق أو إعادة الرسم */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') soon(); });
  window.addEventListener('pageshow', function () { soon(); });
  window.addEventListener('focus', function () { setTimeout(run, 200); });
  window.addEventListener('load', function () { soon(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon);
  else soon();
  setTimeout(run, 2000);
  setTimeout(run, 5000);
})();


/* ==== csh-state-keep-v1.js?v=1 ==== */
/* ===== التطبيق يفضل مكانه =====
   لما المستخدم يبدّل لتطبيق تاني ويرجع (أو الموبايل يقتل الصفحة من الذاكرة)،
   بيرجع لنفس المكان: نفس التبويب/الصفحة، نفس موضع السكرول، ونفس الشيت المفتوح
   لو كان فاتح واحد.
   - مش بيعمل reload ولا إعادة رسم كاملة لما الصفحة ترجع للواجهة.
   - الحالة بتتحفظ في sessionStorage (بتفضل مع التبديل، وبتتمسح مع قفل التاب).
   - الاسترجاع بس لو الحالة حديثة (30 دقيقة) ولو إحنا فعلاً راجعين لنفس التطبيق. */
(function () {
  if (window.__cshStateKeep) return;
  window.__cshStateKeep = 1;

  var path = location.pathname;
  var app = /\/coach-app\//i.test(path) ? 'coach' : (/\/trainee-app\//i.test(path) ? 'trainee' : '');
  if (!app) return;
  if (/\.html?$/i.test(path) && !/\/index\.html?$/i.test(path)) return; /* الصفحات الفرعية مش محتاجة */

  var K = 'csh_state_' + app;
  var MAX_AGE = 30 * 60 * 1000;

  function read() { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function write(o) { try { sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }

  function currentPage() {
    /* الكابتن: #page-x ظاهر — المتدرب: main ظاهر */
    var sec = document.querySelector('main > section:not(.hidden)');
    if (sec && sec.id && sec.id.indexOf('page-') === 0) return sec.id.slice(5);
    var mains = document.querySelectorAll('main#prog,main#food,main#habits,main#hist,main#body,main#photos');
    for (var i = 0; i < mains.length; i++) if (!mains[i].classList.contains('hidden')) return mains[i].id;
    return '';
  }

  function openOverlay() {
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el.id || el.id === 'toast' || el.id === 'cshSplash') continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed') continue;
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var r = el.getBoundingClientRect();
      if (r.width >= innerWidth * 0.5 && r.height >= innerHeight * 0.35) return el.id;
    }
    return '';
  }

  /* آخر عنصر اتضغط قبل ما شيت يفتح — بنستخدمه عشان نرجّع نفس الشيت */
  var lastClick = null, lastClickAt = 0;
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button,a,[role="button"],[data-a],[data-t],[data-x]') : null;
    if (!t) return;
    lastClick = t;
    lastClickAt = Date.now();
  }, true);

  function selOf(el) {
    if (!el) return '';
    if (el.id) return '#' + CSS.escape(el.id);
    var parts = [];
    var node = el;
    for (var d = 0; d < 4 && node && node.nodeType === 1; d++) {
      var s = node.tagName.toLowerCase();
      if (node.id) { parts.unshift('#' + CSS.escape(node.id)); break; }
      var cls = (node.className || '').toString().trim().split(/\s+/).filter(Boolean)[0];
      if (cls) s += '.' + CSS.escape(cls);
      var attrs = ['data-a', 'data-t', 'data-x', 'data-csh'];
      for (var i = 0; i < attrs.length; i++) if (node.getAttribute && node.getAttribute(attrs[i])) s += '[' + attrs[i] + '="' + node.getAttribute(attrs[i]) + '"]';
      parts.unshift(s);
      node = node.parentElement;
    }
    return parts.join(' > ');
  }

  var saveT = null;
  function save(force) {
    var ov = openOverlay();
    var st = {
      page: currentPage(),
      y: Math.round(window.pageYOffset || document.documentElement.scrollTop || 0),
      ov: ov,
      opener: (ov && lastClick && Date.now() - lastClickAt < 60000) ? selOf(lastClick) : '',
      at: Date.now()
    };
    write(st);
  }
  function saveSoon() { if (saveT) return; saveT = setTimeout(function () { saveT = null; try { save(); } catch (e) {} }, 300); }

  window.addEventListener('scroll', saveSoon, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(true); });
  window.addEventListener('pagehide', function () { save(true); });
  window.addEventListener('beforeunload', function () { save(true); });
  setInterval(function () { if (document.visibilityState === 'visible') save(); }, 4000);

  /* ---------- الاسترجاع ---------- */
  function restore() {
    var st = read();
    if (!st || !st.at || Date.now() - st.at > MAX_AGE) return;
    var go = 0;
    /* الصفحة/التبويب */
    try {
      if (st.page) {
        if (app === 'coach' && typeof window.go === 'function') {
          var shown = document.querySelector('main > section:not(.hidden)');
          if (!shown || shown.id !== 'page-' + st.page) window.go(st.page);
        } else if (app === 'trainee') {
          var btn = document.querySelector('#tabs button[data-t="' + st.page + '"]');
          if (btn && !btn.classList.contains('on')) btn.click();
        }
      }
    } catch (e) {}
    /* الشيت المفتوح */
    try {
      if (st.ov && st.opener && !document.getElementById(st.ov)) {
        var op = document.querySelector(st.opener);
        if (op) setTimeout(function () { try { op.click(); } catch (e) {} }, 500);
      }
    } catch (e) {}
    /* السكرول — بنثبّته كذا مرة لأن الصفحة بترسم بعدين */
    var y = Number(st.y) || 0;
    if (!y) return;
    [120, 420, 900, 1600].forEach(function (ms) { setTimeout(function () { try { window.scrollTo(0, y); } catch (e) {} }, ms); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(restore, 250); });
  else setTimeout(restore, 250);
})();


/* ==== csh-back.js?v=5 ==== */
/* زرار ✕ للنوافذ + زرار الرجوع يقفل النافذة أو يرجع للرئيسية بدل ما يخرج */
(function(){
'use strict';
const SEL='#cshAudioTools,#cshSafetyTools,#cshAudioPanel,#cshSafetyPanel,#cshAiModal,.csh-modal,#cshFeaturesModal,#cshHistoryModal,#cshPkgSheet,#cshRenewSheet,#cshSocialOv,#encModal,#hx2Modal,#lmSheetHost>*,#moreSheet,#onlineSheet,#cshB4Sheet,#cshObSheet,.rate-ov,#cshPrintSheet';
const seen=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>.05&&r.width>40&&r.height>40&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
const open=()=>[...document.querySelectorAll(SEL)].filter(seen);
const own=el=>[...el.querySelectorAll('button,[role=button]')].find(b=>!b.classList.contains('csh-x')&&(/^(✕|×|✖|إغلاق|اغلاق|إلغاء|قفل)$/.test(b.textContent.trim())||/إغلاق|close/i.test(b.getAttribute('aria-label')||'')||b.hasAttribute('data-close')));
function close(el){
  const b=own(el);if(b){b.click();if(!el.isConnected||!seen(el))return}
  if(el.classList.contains('open')||el.classList.contains('show'))el.classList.remove('open','show');
  else if(el.parentElement===document.body||el.parentElement.id==='lmSheetHost')el.remove();
  if(el.isConnected&&seen(el)){el.classList.add('hidden');setTimeout(()=>el.classList.remove('hidden'),400)}
}
function addX(){
  open().forEach(el=>{
    if(own(el)||el.querySelector('.csh-x'))return;
    const r=el.getBoundingClientRect(),full=r.width>innerWidth*.9&&r.height>innerHeight*.9;
    const box=full&&el.firstElementChild||el;
    const x=document.createElement('button');x.type='button';x.className='csh-x';x.textContent='✕';x.setAttribute('aria-label','إغلاق');
    x.style.cssText='float:left;position:sticky;top:0;z-index:5;width:36px;height:36px;min-width:36px;padding:0;margin:0 0 6px;border-radius:50%;border:1px solid #b8862f;background:#fff;color:#3b2108;font-size:18px;line-height:1;cursor:pointer';
    x.onclick=e=>{e.preventDefault();e.stopPropagation();close(el)};
    box.prepend(x);
  });
}
setInterval(()=>{if(!document.hidden)addX()},1500);
/* الرجوع */
const coach=()=>typeof window.go==='function'&&!!document.getElementById('page-home');
const arm=()=>{if(!(history.state&&history.state.cshBack))try{history.pushState({csh:1,cshBack:1},'')}catch(e){}};
addEventListener('pointerdown',arm,true);
let warned=0;
addEventListener('popstate',e=>{
  const top=open().pop();
  if(top){e.stopImmediatePropagation();close(top);arm();return}
  if(coach()){
    const h=document.getElementById('page-home');
    if(h.classList.contains('hidden')){window.go('home');scrollTo(0,0);arm();return}
  }else{
    const p=document.getElementById('prog');
    if(p&&p.classList.contains('hidden')){setTimeout(arm,0);return}
  }
  if(Date.now()-warned>4000){warned=Date.now();const t=document.createElement('div');t.textContent='دوس رجوع تاني للخروج';t.style.cssText='position:fixed;bottom:110px;left:50%;transform:translateX(-50%);z-index:2147483000;background:#3b2108;color:#fff;padding:10px 18px;border-radius:999px;font:14px Cairo,sans-serif;white-space:nowrap';document.body.appendChild(t);setTimeout(()=>t.remove(),2500)}
});
})();


/* رسائل المتدرب عربي بسيط من غير أكواد زي [permission-denied]. الكود بيفضل مسجّل
   في csh_lasterr لو احتجناه في الفحص، بس مايظهرش للمتدرب. */
(function(){
  function wrap(){
    try{
      var t = window.toast;
      if(typeof t !== 'function' || t.__cshClean) return;
      var w = function(m){
        try{ m = String(m == null ? '' : m).replace(/\s*\[[A-Za-z0-9._\-]{2,40}\]\s*$/, '') }catch(e){}
        var args = [].slice.call(arguments); args[0] = m;
        return t.apply(this, args);
      };
      w.__cshClean = true;
      try{ window.toast = w }catch(e){}
    }catch(e){}
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(wrap, 0) });
  else setTimeout(wrap, 0);
  setTimeout(wrap, 2500);
})();

/* مفيش أي كود إنجليزي في وش المتدرب: بنشيل أي حاجة زي [permission-denied]
   من رسايل التطبيق نفسها (المكان اللي بيعرض فيه الرسايل) ومن شرايط الحفظ. */
(function(){
  var RE = /\[\s*[A-Za-z][A-Za-z0-9._\/\-]{1,40}\s*\]/g;
  var IDS = ['cshMsgTop', 'cshSaveErr', 'cshOutbox'];
  function clean(node){
    try{
      if(!node || node.nodeType !== 3) return;
      var v = node.nodeValue;
      if(!v || v.indexOf('[') < 0) return;
      var n = v.replace(RE, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+$/,'');
      if(n !== v) node.nodeValue = n;
    }catch(e){}
  }
  function sweep(root){
    try{
      if(!root) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
      while((n = w.nextNode())) clean(n);
    }catch(e){}
  }
  function all(){
    for(var i = 0; i < IDS.length; i++){
      var el = document.getElementById(IDS[i]);
      if(el) sweep(el);
    }
  }
  var _aT=null;
  function _aSoon(){ if(_aT) return; _aT=setTimeout(function(){ _aT=null; try{ all(); }catch(e){} }, 700); }
  try{
    new MutationObserver(_aSoon).observe(document.body, {childList: true, subtree: true, characterData: true});
  }catch(e){}
  setInterval(all, 4000);
})();
