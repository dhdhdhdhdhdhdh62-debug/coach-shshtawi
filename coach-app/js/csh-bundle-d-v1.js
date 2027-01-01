/* ==== csh-desktop-layout-v1.js ==== */
/* لاب توب: الصفحات الطويلة تبقى عمود بعرض معقول، وكروت البرامج تاخد عرض الشاشة في شبكة.
   الفون زي ما هو — كله جوه @media(min-width:1000px). */
(function(){
  'use strict';
  if(document.getElementById('cshDesktopCss'))return;
  var s=document.createElement('style');s.id='cshDesktopCss';
  s.textContent=
    '@media(max-width:999px){'+
      '#cshSavedGroups .saveditem .actions{display:flex!important;flex-wrap:nowrap!important;gap:6px!important;align-items:center}'+
      '#cshSavedGroups .saveditem .actions .btn{flex:1 1 0!important;min-width:0!important;padding:8px 2px!important;font-size:12px!important;white-space:nowrap}'+
      '#cshSavedGroups .saveditem{display:flex!important;flex-direction:column;gap:8px}'+
    '}'+
    '@media(min-width:1000px){'+
      '#page-saved,#page-builder{max-width:1120px;margin-inline:auto;padding-inline:10px}'+
      '#page-builder .builder{display:block}'+
      '#cshSavedGroups .cshGrpBody{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px;align-items:start}'+
      '#cshSavedGroups .cshGrpBody[hidden]{display:none!important}'+
      '#cshSavedGroups .cshGrpBody .saveditem{margin-bottom:0;height:100%;display:flex;flex-direction:column;justify-content:space-between;gap:10px}'+
      '#cshSavedGroups .saveditem .actions{display:flex;gap:6px;flex-wrap:wrap}'+
      '#cshSavedGroups .saveditem .actions .btn{flex:1 1 auto;min-width:74px}'+
      '#cshSavedGroups .cshGrpEmpty{grid-column:1/-1}'+
      '#page-builder details.csh-acc{max-width:none}'+
      '#cshSaveBar{inset-inline-start:auto!important;inset-inline-end:24px!important;bottom:24px!important;top:auto!important;width:auto!important}'+
      '#cshSaveBar button{flex:0 0 auto!important;padding:9px 14px!important}'+
    '}';
  document.head.appendChild(s);
})();


/* ==== csh-pages-fold-v1.js ==== */
/* صفحات المدرب الطويلة: كل بلوك .panel ليه عنوان بيتقفل ويتفتح زي صفحة تصميم البرامج.
   أول بلوك بيفضل مفتوح، والباقي مقفول، والحالة بتتفتكر لكل صفحة. */
(function(){
  'use strict';
  var PAGES=['clients','nutrition','progress','methods'];
  var KEY='cshPagesFold1';
  function state(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
  function remember(p,i,v){try{var s=state();s[p+':'+i]=v;localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function known(p,i){var s=state();return s[p+':'+i]}
  function css(){
    if(document.getElementById('cshFoldCss'))return;
    var st=document.createElement('style');st.id='cshFoldCss';
    st.textContent=
      'html body details.csh-fold{background:rgba(255,252,244,.72)!important;border:1px solid rgb(216,188,152)!important;border-radius:16px!important;margin:10px 0;padding:0!important;overflow:hidden}'+
      'html body details.csh-fold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:14px;min-height:48px;font-weight:800;font-size:15px;line-height:1.3;color:#8a4a12}'+
      'details.csh-fold>summary::-webkit-details-marker{display:none}'+
      'details.csh-fold>summary .csh-fold-i{margin-inline-start:auto;font-style:normal;opacity:.7;transition:transform .18s}'+
      'details.csh-fold[open]>summary .csh-fold-i{transform:rotate(180deg)}'+
      'details.csh-fold[open]{border-color:#d8a84e!important;border-inline-start:3px solid #d8a84e!important;background:rgba(255,252,244,.95)!important}'+
      'details.csh-fold[open]>summary{border-bottom:1px solid rgb(216,188,152)}'+
      'details.csh-fold>.panel{border:0!important;margin:0!important;box-shadow:none!important;background:transparent!important}'+
      'details.csh-fold>.panel>h3{display:none!important}'+
      'html:not([data-theme=light]) details.csh-fold{background:#0f1720!important;border-color:#26313f!important}'+
      'html:not([data-theme=light]) details.csh-fold>summary{color:#e2bd58}'+
      'html:not([data-theme=light]) details.csh-fold[open]{background:#121c27!important;border-color:#3a4a5e!important}';
    document.head.appendChild(st);
  }
  function fold(page){
    var sec=document.getElementById('page-'+page);
    if(!sec)return;
    var panels=[].slice.call(sec.querySelectorAll('.panel')).filter(function(p){
      if(!p.firstElementChild||!/^H3$/i.test(p.firstElementChild.tagName))return false;
      var par=p.parentElement;
      return !(par&&par.classList&&par.classList.contains('panel'));
    });
    if(!panels.length)return;
    panels.forEach(function(p,idx){
      if(p.closest('details.csh-fold'))return;
      var label=String(p.firstElementChild.textContent||'').replace(/\s+/g,' ').trim();
      var d=document.createElement('details');
      d.className='csh-fold';
      var st=known(page,idx);
      var open=st!==undefined?!!st:idx===0;
      if(open)d.open=true;
      var s=document.createElement('summary');
      s.innerHTML='<span class="csh-fold-t"></span><i class="csh-fold-i" aria-hidden="true">⌄</i>';
      s.querySelector('.csh-fold-t').textContent=label;
      d.appendChild(s);
      p.parentNode.insertBefore(d,p);
      d.appendChild(p);
      d.addEventListener('toggle',function(){remember(page,idx,d.open)});
    });
  }
  function run(){
    css();
    PAGES.forEach(fold);
  }
  function boot(){
    run();
    document.addEventListener('click',function(){setTimeout(run,400);setTimeout(run,1200)},true);
    setInterval(run,2000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


/* ==== csh-errview-v1.js ==== */
/* csh-errview-v1: بانل «آخر الأخطاء» في تطبيق الكابتن.
   - بيقرا csh_err_v1 من المتصفح (آخر 20 خطأ) — وقت ما حد يدوس الزرار بس.
   - مفيش أي قراءة في الخلفية، ومفيش أي داتا متدربين ولا محتوى من التطبيق.
   - بيعرض: الرسالة، الملف، السطر، العمود، الوقت، الصفحة، والـstack، وزرار «انسخ». */
(function(){
  'use strict';
  var KEY='csh_err_v1';
  var btnId='cshErrOpen', panelId='cshErrPanel';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function read(){
    try{ if(typeof window.cshErrRead==='function'){var a=window.cshErrRead();return Array.isArray(a)?a:[]} }catch(e){}
    try{ var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[] }catch(e){ return [] }
  }
  function line(e){
    var t=e&&e.t?String(e.t):'';
    try{ t=new Date(e.t).toLocaleString('ar-EG-u-nu-latn',{hour12:false}) }catch(_){}
    return (e&&e.msg)||'(بدون رسالة)';
  }
  function asText(list){
    var out=['أخطاء تطبيق الكابتن — '+list.length+' خطأ',''];
    list.forEach(function(e,i){
      out.push('#'+(i+1));
      out.push('الوقت: '+(e.t||''));
      out.push('الرسالة: '+(e.msg||''));
      out.push('الملف: '+(e.file||'-'));
      out.push('السطر: '+(e.line||0)+'  العمود: '+(e.col||0));
      out.push('الصفحة: '+(e.page||'-'));
      if(e.extra)out.push('تفاصيل: '+e.extra);
      out.push('Stack:');
      out.push((e.stack||'-'));
      out.push('');
    });
    return out.join('\n');
  }
  function css(){
    if(document.getElementById('cshErrCss'))return;
    var s=document.createElement('style');s.id='cshErrCss';
    s.textContent='#cshErrOpen{margin-top:8px}#cshErrPanel{position:fixed;inset:0;z-index:99999;background:#0b1220f2;display:none;overflow:auto;padding:16px;font:14px system-ui,Tahoma,Arial;color:#eef2f8}'+
      '#cshErrPanel.on{display:block}#cshErrPanel .box{max-width:760px;margin:0 auto;background:#131c2c;border:1px solid #2a3a59;border-radius:14px;padding:14px}'+
      '#cshErrPanel h3{margin:0 0 8px;color:#e2b04e}#cshErrPanel .row{border:1px solid #2a3a59;border-radius:10px;padding:10px;margin:10px 0;background:#0f1726}'+
      '#cshErrPanel .row b{color:#ffb4a2}#cshErrPanel pre{white-space:pre-wrap;word-break:break-word;font-size:12px;color:#9fb0c9;margin:6px 0 0}'+
      '#cshErrPanel .bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#cshErrPanel button{background:#e2b04e;color:#1a1405;border:0;border-radius:10px;padding:9px 14px;font:700 14px system-ui,Tahoma,Arial;cursor:pointer}'+
      '#cshErrPanel button.ghost{background:#22304a;color:#eef2f8}#cshErrPanel .muted{color:#93a1b8;font-size:12px}';
    document.head.appendChild(s);
  }
  function render(){
    var list=read();
    var p=document.getElementById(panelId);
    var body=list.length?list.map(function(e,i){
      return '<div class="row"><b>#'+(i+1)+' — '+esc(line(e))+'</b>'+
        '<div class="muted">الوقت: '+esc(e.t||'-')+' · الصفحة: '+esc(e.page||'-')+'</div>'+
        '<div class="muted">الملف: '+esc(e.file||'-')+' · السطر: '+esc(e.line||0)+' · العمود: '+esc(e.col||0)+'</div>'+
        (e.extra?'<div class="muted">تفاصيل: '+esc(e.extra)+'</div>':'')+
        '<pre>'+esc(e.stack||'-')+'</pre></div>';
    }).join(''):'<p class="muted">مفيش أخطاء مسجّلة على الجهاز ده.</p>';
    p.querySelector('.body').innerHTML=body;
    p.dataset.text=asText(list);
  }
  function open(){
    css();
    var p=document.getElementById(panelId);
    if(!p){
      p=document.createElement('div');p.id=panelId;
      p.innerHTML='<div class="box"><h3>آخر الأخطاء (على الجهاز ده)</h3><div class="muted">الرسالة، الملف، السطر، العمود، الوقت، الصفحة، والـstack. مفيش أي داتا متدربين.</div>'+
        '<div class="bar"><button type="button" data-a="copy">انسخ الكل</button><button type="button" class="ghost" data-a="reload">تحديث</button><button type="button" class="ghost" data-a="clear">امسح السجل</button><button type="button" class="ghost" data-a="close">إغلاق</button></div>'+
        '<div class="body"></div></div>';
      p.addEventListener('click',function(ev){
        var a=ev.target&&ev.target.getAttribute&&ev.target.getAttribute('data-a');
        if(!a)return;
        if(a==='close'){p.classList.remove('on');return}
        if(a==='reload'){render();return}
        if(a==='clear'){try{if(typeof window.cshErrClear==='function')window.cshErrClear();else localStorage.removeItem(KEY)}catch(e){}render();return}
        if(a==='copy'){
          var txt=p.dataset.text||'';
          var done=function(ok){var b=ev.target;b.textContent=ok?'اتنسخ ✓':'مقدرتش أنسخ';setTimeout(function(){b.textContent='انسخ الكل'},1800)};
          try{
            if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){done(true)},function(){fallback()})}
            else fallback();
          }catch(e){fallback()}
          function fallback(){
            try{
              var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
              var ok=document.execCommand('copy');document.body.removeChild(ta);done(ok);
            }catch(e){done(false)}
          }
        }
      });
      document.body.appendChild(p);
    }
    render();p.classList.add('on');
  }
  function place(){
    var panel=document.getElementById('cshSafetyPanel');
    if(panel&&!document.getElementById(btnId)){
      var b=document.createElement('button');b.id=btnId;b.type='button';b.textContent='🐞 آخر الأخطاء';
      b.onclick=open;panel.appendChild(b);
      var n=document.createElement('div');n.className='muted';n.style.cssText='font-size:12px;opacity:.8;margin-top:6px';
      n.textContent='بيفتح السجل وقت ما تدوس بس — مفيش قراءة في الخلفية.';panel.appendChild(n);
      return true;
    }
    return false;
  }
  var tries=0;
  var t=setInterval(function(){
    tries++;
    if(place()||tries>40)clearInterval(t);
  },500);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!document.getElementById(btnId))place()});
  window.cshErrOpen=open;
})();


/* ==== csh-lazy-v1.js ==== */
/* csh-lazy-v1 — تأجيل تحميل سكريبتات الصفحات لحد أول ما الصفحة تتفتح، وتأجيل صوت التطبيق
   المضمّن (base64) لحد أول تفاعل من المستخدم. مفيش أي ميزة بتتشال: كل ملف بيتحمّل مرة
   واحدة أول ما الصفحة اللي محتاجاه تتفتح، وبعدها الصفحة بتترسم تاني زي ما كانت. */
(function () {
  'use strict';

  var S = {
    explain: '../trainee-app/exercise-explain.js?v=13',
    details: '../trainee-app/exercise-details.js?v=4',
    enc: 'js/encyclopedia-v2.js?v=27',
    coachExplain: 'js/csh-coach-explain-v1.js?v=4',
    libGroups: 'js/csh-library-groups-v1.js?v=5',
    libLoc: 'js/csh-library-loc-v1.js?v=2',
    readyProg: 'js/ready-programs.js?v=12',
    showcase: 'js/showcase-v1.js?v=13',
    bAcc: 'js/csh-builder-accordion-v1.js?v=14',
    coachTweaks: 'js/coach-tweaks-v1.js?v=7',
    methods: 'js/methods-v1.js?v=1',
    nutrition: 'js/csh-nutrition.js?v=2',
    diet: 'js/csh-diet.js?v=12',
    trprog: 'js/trainee-progress-v1.js?v=10',
    phase1: 'js/phase1-training-intelligence.js?v=4',
    loadmgmt: 'load-mgmt.js?v=4',
    savedTabs: 'js/csh-saved-tabs-v1.js?v=10',
    publish: 'js/csh-publish-v1.js?v=7',
    trialAdmin: 'trial-admin.js?v=5',
    weekBoard: 'js/csh-week-board.js?v=1',
    commFollow: 'js/csh-communication-followup-js.js?v=2',
    
    clientExport: 'js/csh-client-export.js?v=1',
    clientWorkbench: './js/coach-client-workbench-v1.js?v=6',
    sfx: 'js/csh-embedded-sfx.js?v=1'
  };

  /* الملفات اللي لازم تتحمّل كـ module */
  var MODULES = { trialAdmin: 1 };

  /* صفحة → الملفات اللي بتخدمها (بنفس ترتيب التحميل الأصلي) */
  var MAP = {
    library: ['libLoc', 'explain', 'enc', 'details', 'coachExplain', 'libGroups'],
    builder: ['enc', 'libLoc', 'readyProg', 'coachTweaks', 'showcase', 'publish', 'bAcc'],
    saved: ['enc', 'readyProg', 'coachTweaks', 'showcase', 'savedTabs', 'publish'],
    methods: ['enc', 'methods'],
    nutrition: ['enc', 'nutrition', 'diet'],
    progress: ['phase1', 'trprog'],
    trprog: ['phase1', 'trprog'],
    dashboard: ['phase1', 'trprog'],
    'client-profile': ['phase1', 'clientExport', 'clientWorkbench', 'trprog'],
    clients: ['clientExport', 'clientWorkbench'],
    loadmgmt: ['enc', 'loadmgmt'],
    intelligence: ['phase1', 'enc'],
    trainee: ['explain', 'enc'],
    trials: ['trialAdmin'],
    schedule: ['weekBoard'],
    communication: ['commFollow']
  };
  /* صفحات محتاجة مكتبة التمارين (exercises.js) تبقى موجودة قبلها */
  var NEEDS_EX = { library: 1, builder: 1, saved: 1, intelligence: 1, trainee: 1 };

  var loaded = {}, pending = {}, busy = {};

  function allLoaded(page) {
    var list = MAP[page] || [];
    for (var i = 0; i < list.length; i++) { if (!loaded[S[list[i]]]) return false; }
    return true;
  }

  /* حقن سكريبت: أي DOMContentLoaded بيتسجّل جوه الملف بيشتغل فورًا بعد تحميله،
     لأن الحدث الأصلي حصل خلاص قبل كده. */
  function inject(src, isModule, done) {
    var s = document.createElement('script');
    var orig = document.addEventListener, cap = [];
    document.addEventListener = function (t, fn, o) {
      if (t === 'DOMContentLoaded') { if (typeof fn === 'function') cap.push(fn); return; }
      return orig.call(document, t, fn, o);
    };
    s.async = false;
    if (isModule) s.type = 'module';
    s.src = src;
    function finish(ok) {
      document.addEventListener = orig;
      if (!ok) { try { console.error('[csh-lazy] failed to load', src); } catch (e) {} }
      for (var i = 0; i < cap.length; i++) {
        try { cap[i].call(document, { type: 'DOMContentLoaded' }); }
        catch (e) { try { console.error('[csh-lazy]', src, e); } catch (e2) {} }
      }
      loaded[src] = 1;
      var w = pending[src];
      delete pending[src];
      if (w) { for (var j = 0; j < w.length; j++) { try { w[j](); } catch (e) {} } }
      if (done) done();
    }
    s.onload = function () { finish(true); };
    s.onerror = function () { finish(false); };
    document.head.appendChild(s);
  }

  function loadScript(key, cb) {
    var src = S[key];
    if (!src) { if (cb) cb(); return; }
    if (loaded[src]) { if (cb) cb(); return; }
    if (pending[src]) { if (cb) pending[src].push(cb); return; }
    pending[src] = cb ? [cb] : [];
    inject(src, !!MODULES[key], null);
  }

  function ensure(page, cb) {
    var list = (MAP[page] || []).slice();
    var i = 0;
    function next() {
      if (i >= list.length) { if (cb) cb(); return; }
      loadScript(list[i++], next);
    }
    if (NEEDS_EX[page] && typeof window.cshEnsureExercises === 'function') {
      var pr = null;
      try { pr = window.cshEnsureExercises(); } catch (e) { pr = null; }
      if (pr && typeof pr.then === 'function') { pr.then(next, next); return; }
    }
    next();
  }

  /* مؤشر صغير وسط الشاشة وقت أول تحميل لصفحة */
  var pillEl = null, pillT = null;
  function pill(show) {
    if (show) {
      if (pillT) return;
      pillT = setTimeout(function () {
        pillT = 1;
        var d = document.createElement('div');
        d.id = 'cshLazyPill';
        d.textContent = 'بيتحمّل…';
        d.style.cssText = 'position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:99998;' +
          'background:#1b1408;color:#f0cc87;border:1px solid #d4a443;border-radius:999px;padding:9px 18px;' +
          'font:600 13px/1 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35);' +
          'pointer-events:none';
        try { document.body.appendChild(d); pillEl = d; } catch (e) {}
      }, 220);
    } else {
      if (pillT && pillT !== 1) clearTimeout(pillT);
      pillT = null;
      if (pillEl && pillEl.parentNode) pillEl.parentNode.removeChild(pillEl);
      pillEl = null;
    }
  }

  var REFRESH = {};

  function refresh(page) {
    var fns = REFRESH[page];
    if (!fns) return;
    for (var i = 0; i < fns.length; i++) {
      var f = window[fns[i]];
      if (typeof f === 'function') {
        try { f(); } catch (e) { try { console.error('[csh-lazy] refresh', fns[i], e); } catch (e2) {} }
      }
    }
  }

  /* إصلاح تبويب التشريح اللي كان بيتظبط بمؤقّت من أول تحميل */
  function encFix() {
    if (!window.CSH_ENC) return;
    var n = 0;
    var t = setInterval(function () {
      try {
        if (typeof window.CSH_ENC.cardTab === 'function' && document.querySelector('.xc-tab[data-t="anat"].on')) {
          window.CSH_ENC.cardTab('alts');
        }
      } catch (e) {}
      if (++n > 40) clearInterval(t);
    }, 400);
  }

  function open(page) {
    if (busy[page]) return;
    busy[page] = 1;
    pill(true);
    ensure(page, function () {
      delete busy[page];
      pill(false);
      try { if (typeof window.go === 'function') window.go(page); }
      catch (e) { try { console.error('[csh-lazy] go', page, e); } catch (e2) {} }
      refresh(page);
      if (page === 'library' || page === 'trainee') encFix();
    });
  }

  /* الشبكة الأولى: أي تنقل بيمر من go() بيتأجل لحد ما سكريبتات الصفحة توصل */
  var prevGo = window.go;
  if (typeof prevGo === 'function') {
    window.go = function (page) {
      if (page && MAP[page] && !allLoaded(page)) {
        if (!busy[page]) open(page);
        return;
      }
      return prevGo.apply(this, arguments);
    };
  }

  /* شبكة تانية: أي صفحة بتظهر بأي طريقة تانية (رابط، hash، زرار جوه صفحة) */
  function audit() {
    var secs = document.querySelectorAll('section[id^="page-"]');
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].offsetParent !== null) {
        var p = secs[i].id.slice(5);
        if (MAP[p] && !allLoaded(p) && !busy[p]) open(p);
        return;
      }
    }
  }
  document.addEventListener('click', function () { setTimeout(audit, 90); }, true);
  window.addEventListener('hashchange', function () { setTimeout(audit, 90); });
  window.addEventListener('popstate', function () { setTimeout(audit, 90); });
  setTimeout(audit, 1200);

  /* صوت التطبيق المضمّن: بيتحمّل عند أول تفاعل حقيقي من المستخدم */
  var sfxArmed = false;
  function armSfx() {
    if (sfxArmed) return;
    sfxArmed = true;
    var evs = ['pointerdown', 'touchstart', 'keydown', 'click'];
    function once() {
      for (var i = 0; i < evs.length; i++) window.removeEventListener(evs[i], once, true);
      loadScript('sfx', null);
    }
    for (var i = 0; i < evs.length; i++) window.addEventListener(evs[i], once, true);
  }
  armSfx();

  window.CSH_LAZY = { ensure: ensure, loaded: loaded, map: MAP, files: S };
})();


/* ==== csh-home-organizer-v1.js ==== */
/* تنظيم الرئيسية: أهم حاجة فوق + أقسام بتتفتح وتتقفل + نقل غير المستعجل لصفحة «أدوات وتقارير».
   مفيش حذف لأي حاجة: كل بلوك بيتنقل زي ما هو بنفس الـid والوظيفة، وكل حاجة بتتقفل بتفتح. */
(function () {
  'use strict';

  var OPEN_KEY = 'csh_home_open_v1';
  var ARCHIVE = 'page-archive', HOST = 'archiveHost';

  /* الأقسام اللي تفضل في الرئيسية (كل واحد بيبقى زرار يفتح ويقفل، والافتراضي مقفول) */
  var HOME = [
    { id: 'cshNeeds', title: 'محتاج انتباهك', count: 'paren' },
    { id: 'cshAbsent', title: 'غايبين', count: 'paren' },
    { id: 'cshNewJoins', title: '📝 طلبات جديدة', count: 'rows' },
    { id: 'chToday', title: 'حصص اليوم', count: 'rows' },
    { id: 'chQuick', title: 'اختصارات سريعة', count: null }
  ];

  /* ترتيب الرئيسية من فوق لتحت: الأرقام، ثم اللي محتاج تصرف النهاردة */
  var HOME_ORDER = ['chKpis', 'chAlertStrip', 'cshNeeds', 'cshAbsent', 'cshNewJoins',
    'chToday', 'cshBoard', 'chQuick'];

  /* البلوكات اللي بتتنقل لصفحة الأدوات (نقل بس، مفيش حذف). اللي بيبدأ بنقطة = كلاس */
  var MOVE = ['hxBar', 'hmMore', 'chActivity', 'cshFollowBoard', 'homeScore', 'homeExtra',
    'homeLN', 'homeExtra2', 'homeExtra3', 'homeExtra4', 'cshRefs', 'cshRenew', 'homeFollow',
    'cshStallW', 'chMoreKpis', 'chStart', 'chSysLine',
    '.home-weekpanel', '.home-main-grid', '.home-kpis', '.home-priority'];

  function store(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
  function isOpen(id) { return store(OPEN_KEY, {})[id] === true }
  function norm(s) { return String(s).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)) }) }

  function find(sel) {
    return sel.charAt(0) === '.' ? document.querySelector(sel) : document.getElementById(sel);
  }

  function parseCount(el, mode) {
    if (!mode) return null;
    var t = (el.textContent || '').replace(/\s+/g, ' ');
    if (mode === 'paren') {
      var m = /\(([0-90-9]+)\)/.exec(t);
      return m ? norm(m[1]) : null;
    }
    var rows = el.querySelectorAll('.nm-row, .ab-row, .ch-today-item, .ch-today-row, .nj-row, .home-list > *').length;
    return String(rows);
  }

  /* ---------- صفحة الأدوات ---------- */
  function ensurePage() {
    var p = document.getElementById(ARCHIVE);
    if (p) return p;
    var main = document.querySelector('main');
    if (!main) return null;
    p = document.createElement('section');
    p.id = ARCHIVE;
    p.className = 'hidden';
    var head = document.createElement('div');
    head.className = 'sectionhead';
    var h2 = document.createElement('h2');
    h2.textContent = '📦 أدوات وتقارير';
    head.appendChild(h2);
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'btn';
    back.textContent = 'رجوع للرئيسية';
    back.onclick = function () { if (window.go) window.go('home') };
    head.appendChild(back);
    p.appendChild(head);
    var sub = document.createElement('p');
    sub.className = 'muted';
    sub.style.cssText = 'margin:0 0 10px;font-size:13.5px';
    sub.textContent = 'كل التقارير والأدوات اللي مش محتاجة تتصرف كل يوم. نفس الشكل والوظيفة زي الأول.';
    p.appendChild(sub);
    var host = document.createElement('div');
    host.id = HOST;
    p.appendChild(host);
    main.appendChild(p);
    return p;
  }

  function openArchive(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    try { document.body.classList.remove('cshToolsOpen') } catch (_) { }
    if (window.go) window.go('archive');
  }

  function ensureNav() {
    /* وصلة في الشريط القديم (مخفي على الموبايل بس بيستخدمها الشريط الجديد) */
    var nav = document.querySelector('nav.nav');
    if (nav && !nav.querySelector('[data-page="archive"]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-page', 'archive');
      b.textContent = '📦 أدوات وتقارير';
      b.onclick = openArchive;
      nav.appendChild(b);
    }
    /* وخانة جوه لوحة «أدوات» نفسها اللي بيفتحها الكابتن من الشريط */
    var grids = [document.querySelector('#cshMiniPanel .grid'),
      document.querySelector('#moreSheet .more-grid'),
      document.getElementById('cshSide')];
    grids.forEach(function (g) {
      if (!g || g.querySelector('[data-p="archive"]')) return;
      var k = document.createElement('button');
      k.type = 'button';
      k.dataset.p = 'archive';
      k.innerHTML = '<i>📦</i><span>أدوات وتقارير</span>';
      k.addEventListener('click', openArchive);
      g.insertBefore(k, g.firstChild);
    });
  }

  /* ---------- النقل ---------- */
  function moveAll() {
    if (!ensurePage()) return;
    var host = document.getElementById(HOST);
    if (!host) return;
    MOVE.forEach(function (sel) {
      var el = find(sel);
      if (el && el.parentNode !== host) host.appendChild(el);
    });
  }

  /* ---------- ترتيب الرئيسية ---------- */
  function orderHome() {
    var ch = document.getElementById('chHome');
    if (!ch) return;
    var want = HOME_ORDER.map(function (id) { return document.getElementById(id) }).filter(Boolean);
    want.forEach(function (el, i) {
      if (ch.children[i] !== el) ch.insertBefore(el, ch.children[i] || null);
    });
    var foot = document.querySelector('#page-home > .home-footer');
    if (foot && foot.previousElementSibling !== ch && foot.parentNode === ch.parentNode) {
      ch.parentNode.appendChild(foot);
    }
  }

  /* ---------- الأقسام القابلة للطي ---------- */
  var CSS = [
    '.csh-sec-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 2px;background:none;border:0;color:inherit;font-family:inherit;font-size:17px;font-weight:800;text-align:start;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    '.csh-sec-btn:focus-visible{outline:3px solid #D9822B;outline-offset:3px;border-radius:10px}',
    '.csh-sec-t{flex:1;min-width:0}',
    '.csh-sec-n{font-style:normal;min-width:28px;height:28px;padding:0 9px;border-radius:99px;display:inline-grid;place-items:center;font-size:13.5px;background:rgba(217,130,43,.16);font-weight:800}',
    '.csh-sec-chev{flex:0 0 auto;font-size:14px;opacity:.75;transition:transform .18s ease}',
    '.csh-sec-btn[aria-expanded="true"] .csh-sec-chev{transform:rotate(180deg)}',
    '#page-archive{padding-top:calc(env(safe-area-inset-top,0px) + 76px)!important}',
    '#page-archive .sectionhead{position:relative;z-index:1}',
    '.csh-sec[data-csh-empty]{display:none!important}',
    '[data-csh-hide]{display:none!important}',
    '[data-csh-hdr]{display:none!important}'
  ].join('');

  function injectCss() {
    var s = document.getElementById('cshSecCss');
    if (!s) {
      s = document.createElement('style');
      s.id = 'cshSecCss';
      document.head.appendChild(s);
    }
    if (s.textContent !== CSS) s.textContent = CSS;
  }

  function isEmpty(el, btn) {
    var t = '';
    Array.prototype.forEach.call(el.children, function (c) {
      if (c === btn || c.hasAttribute('data-csh-hdr')) return;
      t += (c.textContent || '');
    });
    return t.replace(/\s+/g, '').length === 0 && !el.querySelector('input,select,textarea,canvas,img,svg');
  }

  function apply(el, btn, open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    Array.prototype.forEach.call(el.children, function (c) {
      if (c === btn) return;
      if (open) c.removeAttribute('data-csh-hide');
      else c.setAttribute('data-csh-hide', '1');
    });
  }

  function toggle(ev) {
    var btn = ev.currentTarget;
    var el = document.getElementById(btn.getAttribute('aria-controls'));
    if (!el) return;
    var open = btn.getAttribute('aria-expanded') !== 'true';
    apply(el, btn, open);
    var o = store(OPEN_KEY, {});
    o[el.id] = open;
    save(OPEN_KEY, o);
  }

  function build(cfg) {
    var el = document.getElementById(cfg.id);
    if (!el) return;
    el.classList.add('csh-sec');

    var btn = el.querySelector(':scope > .csh-sec-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'csh-sec-btn';
      btn.setAttribute('aria-controls', cfg.id);
      el.insertBefore(btn, el.firstChild);
    }
    if (!btn.__cshWired) {
      btn.__cshWired = 1;
      btn.addEventListener('click', toggle);
    }

    /* رأس القسم الأصلي بيتخفي، والزرار بيبقى هو الرأس */
    var hdr = el.querySelector(':scope > h3, :scope > h4, :scope > .home-panel-head, :scope > .ch-card-h, :scope > .ab-head, :scope > .sectionhead');
    if (hdr) hdr.setAttribute('data-csh-hdr', '1');

    var n = parseCount(hdr || el, cfg.count);
    if (btn.getAttribute('data-n') !== String(n) || !btn.firstChild) {
      btn.innerHTML = '';
      var t = document.createElement('span');
      t.className = 'csh-sec-t';
      t.textContent = cfg.title;
      btn.appendChild(t);
      if (n !== null && n !== '') {
        var em = document.createElement('em');
        em.className = 'csh-sec-n';
        em.textContent = n;
        btn.appendChild(em);
      }
      var chev = document.createElement('span');
      chev.className = 'csh-sec-chev';
      chev.setAttribute('aria-hidden', 'true');
      chev.textContent = '▾';
      btn.appendChild(chev);
      btn.setAttribute('data-n', String(n));
    }
    if (isEmpty(el, btn)) el.setAttribute('data-csh-empty', '1');
    else el.removeAttribute('data-csh-empty');
    apply(el, btn, isOpen(cfg.id));
  }

  /* موديولات الرئيسية بتعمل render كل 4 ثواني وبتعيد بناء نفس الـHTML، فالصفحة بتهتز.
     بنمنع الكتابة لو الناتج نفسه — مفيش وميض، والأرقام بس اللي بتتغيّر لما تتغيّر فعلًا. */
  function guardInner(id) {
    var el = document.getElementById(id);
    if (!el || el.__cshGuard) return;
    el.__cshGuard = 1;
    var d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    if (!d || !d.set) return;
    Object.defineProperty(el, 'innerHTML', {
      configurable: true,
      get: function () { return d.get.call(this) },
      set: function (v) {
        var str = String(v);
        if (this.__cshLast === str) return;
        this.__cshLast = str;
        d.set.call(this, str);
      }
    });
  }

  function run() {
    injectCss();
    hookRender();
    watchNav();
    moveAll();
    ensureNav();
    orderHome();
    ['cshNeeds', 'cshAbsent', 'cshToday', 'cshNewJoins', 'chQuick', 'cshBoard', 'chActivity', 'cshFollowBoard'].forEach(guardInner);
    HOME.forEach(build);
  }

  /* مفيش مراقبة DOM هنا: المراقبة كانت بتعمل حلقة (نظبط الترتيب ← موديول يعيد التركيب ← نظبط تاني)
     وده كان سبب الهزة والوميض. بنربط بدالة الرندر نفسها بدل كده. */
  function hookRender() {
    var f = window.renderHomeDashboard;
    if (typeof f === 'function' && !f.__org) {
      window.renderHomeDashboard = function () {
        var r = f.apply(this, arguments);
        setTimeout(run, 80); setTimeout(run, 600);
        return r;
      };
      window.renderHomeDashboard.__org = 1;
    }
  }

  /* لوحة «أدوات» نفسها بتتبني من موديول التنقل، فبنرجع نضيف الخانة لو اتعملت من جديد */
  var navT = 0;
  function watchNav() {
    if (watchNav.on) return;
    watchNav.on = 1;
    new MutationObserver(function () {
      clearTimeout(navT);
      navT = setTimeout(ensureNav, 200);
    }).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    hookRender();
    watchNav();
    run();
    setTimeout(run, 400);
    setTimeout(run, 1200);
    setTimeout(run, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* أي تنقل للرئيسية أو للأدوات: نعيد التطبيق من غير ما نلمس حالة المستخدم */
  var oldGo = window.go;
  if (typeof oldGo === 'function' && !oldGo.__org) {
    window.go = function (p) {
      var r = oldGo.apply(this, arguments);
      if (p === 'home' || p === 'archive') { setTimeout(run, 60); setTimeout(run, 500); setTimeout(run, 1500); }
      return r;
    };
    window.go.__org = 1;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') setTimeout(run, 400);
  });
})();


/* ==== تحديث تلقائي من غير ما الكابتن يدوس حاجة ====
   - بيفحص نسخة جديدة أول ما التطبيق يفتح، وكل 10 دقايق وهو مفتوح.
   - لو لقى نسخة جديدة بيستنى لحد ما الشاشة تبقى مستقرة (مفيش كتابة ولا نافذة مفتوحة)
     وبعدين يفعّلها ويعمل إعادة تحميل واحدة.
   - بيخفي شريط «فيه نسخة جديدة» لأن مفيش داعي يطلب من المستخدم يدوس. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var applied = false, lastAct = Date.now(), ticks = 0;
  ['click', 'keydown', 'input', 'scroll', 'touchstart'].forEach(function (e) {
    addEventListener(e, function () { lastAct = Date.now(); }, { passive: true });
  });
  function busy() {
    try {
      if (document.visibilityState !== 'visible') return true;
      var ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return true;
      if (document.querySelector('dialog[open],[role=dialog]:not([hidden]),.ob-back,#logSheet,.sheet,.modal')) return true;
      if (document.body.classList.contains('csh-busy')) return true;
      return (Date.now() - lastAct) < 4000;
    } catch (e) { return false }
  }
  function apply(reg) {
    if (applied) return;
    try {
      var last = Number(sessionStorage.getItem('csh_autoupd_at') || 0);
      if (Date.now() - last < 90000) return;      /* إعادة تحميل واحدة كل دقيقة ونص بالكتير */
      sessionStorage.setItem('csh_autoupd_at', String(Date.now()));
    } catch (e) {}
    applied = true;
    try { if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
    setTimeout(function () { location.reload(); }, 900);
  }
  function check() {
    if (applied || ticks > 200) return;
    ticks++;
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return;
      try { reg.update().catch(function () {}); } catch (e) {}
      if (reg.waiting && navigator.serviceWorker.controller) {
        if (busy()) setTimeout(check, 6000); else apply(reg);
      }
    }).catch(function () {});
  }
  navigator.serviceWorker.ready.then(function (reg) {
    try {
      reg.addEventListener('updatefound', function () {
        var n = reg.installing; if (!n) return;
        n.addEventListener('statechange', function () {
          if (n.state === 'installed' && navigator.serviceWorker.controller) setTimeout(check, 1200);
        });
      });
    } catch (e) {}
    setTimeout(check, 3500);
    setInterval(check, 600000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(check, 1500) });
    addEventListener('online', function () { setTimeout(check, 1500) });
  }).catch(function () {});
  /* شريط «فيه نسخة جديدة» مش محتاجينه */
  try {
    new MutationObserver(function () {
      var b = document.getElementById('updBar');
      if (b && b.style.display !== 'none') b.style.display = 'none';
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();
