/* ملخص أسبوع المتدرب + تنبيه «لسه ما سجلتش النهاردة»
   - ملخص أسبوعي مختصر في تاب «برنامجي»: التمارين، أيام التسجيل، التزام الأكل، الوزن، وتقييم الأسبوع.
   - تنبيه مسائي لو المتدرب ما سجلش لا تمرين ولا أكل في يومه:
     ١) بطاقة في تاب «عاداتي» تظهر بعد العصر وبتتقفل بزر ✕.
     ٢) إشعار محجوز على السيرفر الساعة ٩ بالليل، وبيتلغي لو المتدرب سجل قبل ميعاده
        (العامل بيقرا العلامة اللي بنكتبها هنا في الكاش قبل ما يعرض الإشعار).
   كل حاجة هنا اختيارية: لو أي جزء مش متاح، الباقي بيكمل من غير أخطاء. */
(function(){
  'use strict';

  var DAY_CACHE = 'csh-day-v1';
  var DAY_KEY   = '/__csh_day';
  var BOOK_KEY  = 'csh_nudge_book_v1';
  var HIDE_KEY  = 'csh_nudge_hide_v1';
  var WEEK_OPEN = 'csh_wksum_open_v1';
  var NUDGE_HOUR = 21;   /* ٩ بالليل بتوقيت القاهرة */
  var CARD_HOUR  = 17;   /* البطاقة بتظهر من ٥ العصر */
  var TZ = 'Africa/Cairo';

  function pad(n){ return (n < 10 ? '0' : '') + n; }

  /* ===== الوقت بتوقيت القاهرة (التطبيق كله متظبط على القاهرة) ===== */
  function cairoParts(ms){
    try{
      var p = new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',
        hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date(ms));
      var g = function(k){ var x = p.filter(function(v){ return v.type === k })[0]; return x ? x.value : '' };
      var ymd = g('year') + '-' + g('month') + '-' + g('day');
      if(/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return {ymd:ymd, hour:Number(g('hour')) % 24, min:Number(g('minute'))};
    }catch(e){}
    var d = new Date(ms);
    return {ymd:d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()), hour:d.getHours(), min:d.getMinutes()};
  }
  function cairoOffset(ms){
    try{
      var p = new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour12:false,year:'numeric',month:'2-digit',
        day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(ms));
      var g = function(k){ var x = p.filter(function(v){ return v.type === k })[0]; return x ? Number(x.value) : 0 };
      var asUTC = Date.UTC(g('year'), g('month')-1, g('day'), g('hour') % 24, g('minute'), g('second'));
      return asUTC - ms;
    }catch(e){ return 0 }
  }
  /* وقت ميعاد معروف (يوم + ساعة) بتوقيت القاهرة، بالمللي ثانية */
  function cairoAt(ymd, hour){
    var p = String(ymd).split('-').map(Number);
    if(p.length !== 3 || !p[0]) return 0;
    var guess = Date.UTC(p[0], p[1]-1, p[2], hour, 0, 0);
    var off = cairoOffset(guess);
    var t = guess - off;
    var off2 = cairoOffset(t);
    if(off2 !== off) t = guess - off2;
    return t;
  }

  /* ===== بيانات المتدرب من التطبيق نفسه ===== */
  function T(){ try{ return (window.__CSH && window.__CSH.T) || null }catch(e){ return null } }
  function LOGS(){ try{ var L = window.__CSH && window.__CSH.LOGS; return Array.isArray(L) ? L : [] }catch(e){ return [] } }
  function todayYmd(){
    try{ if(window.__CSH && typeof window.__CSH.today === 'function') return window.__CSH.today() }catch(e){}
    return cairoParts(Date.now()).ymd;
  }
  function foodMap(){ try{ return (window.foodDayMap && window.foodDayMap()) || null }catch(e){ return null } }
  function hasExercises(){
    var t = T(), p = t && t.program;
    return !!(p && Array.isArray(p.items) && p.items.length);
  }
  function subOk(){
    var t = T(), s = t && t.sub;
    if(!s || !/^\d{4}-\d{2}-\d{2}$/.test(String(s.end || ''))) return true;
    return String(s.end) >= todayYmd();
  }
  function hasNutrition(){
    try{
      var t = T();
      if(t && t.nutrition && Array.isArray(t.nutrition.meals) && t.nutrition.meals.length) return true;
      if(typeof window.selfPlan === 'function'){ var sp = window.selfPlan(); if(sp && Array.isArray(sp.meals) && sp.meals.length) return true }
    }catch(e){}
    return false;
  }
  /* يوم تمرين حسب أيام التذكير اللي الكابتن ظبطها (0 = الأحد … 6 = السبت) */
  function trainDay(){
    try{
      var t = T(), d = t && t.reminderDays;
      if(!Array.isArray(d) || !d.length) return true;
      var idx = new Date(todayYmd() + 'T00:00:00Z').getUTCDay();
      return d.indexOf(idx) >= 0;
    }catch(e){ return true }
  }
  /* إيه اللي ناقص تسجيله النهاردة: تمرين (لو النهاردة يوم تمرين) و/أو أكل (لو له نظام) */
  function missing(){
    var w = hasExercises() && trainDay() && !workoutToday();
    var f = hasNutrition() && !foodToday();
    return {w:w, f:f};
  }
  function workoutToday(){
    var d = todayYmd();
    return LOGS().some(function(l){ return l && !l.deleted && l.kind === 'workout' && String(l.date||'') === d });
  }
  function foodToday(){
    var d = todayYmd(), m = foodMap();
    if(m && m[d]) return true;
    return LOGS().some(function(l){ return l && !l.deleted && l.kind === 'habit' && String(l.date||'') === d && (l.food || l.ml) });
  }

  /* ===== علامة اليوم في الكاش: العامل بيقراها قبل ما يعرض تذكير «ما سجلتش» ===== */
  function writeFlag(){
    try{
      if(!('caches' in window)) return;
      var body = JSON.stringify({d:todayYmd(), w:workoutToday(), f:foodToday(), at:Date.now()});
      caches.open(DAY_CACHE).then(function(c){
        return c.put(DAY_KEY, new Response(body, {headers:{'content-type':'application/json','cache-control':'no-store'}}));
      }).catch(function(){});
    }catch(e){}
  }

  /* ===== حجز إشعار المساء (مرة واحدة في اليوم لكل جهاز) ===== */
  /* نص التنبيه على حسب اللي ناقص فعلًا، عشان ما نقولش حاجة غلط */
  function nudgeText(kind){
    if(kind === 'w') return {title:'لسه ما سجلتش تمرين النهاردة', body:'تمرينك لسه مش متسجل. افتح التطبيق وسجل جولاتك، دقيقتين وخلاص 💪'};
    if(kind === 'f') return {title:'لسه ما سجلتش أكلك النهاردة', body:'أكلك لسه مش متسجل. افتح التطبيق وسجل وجباتك، دقيقتين وخلاص 💪'};
    return {title:'لسه ما سجلتش النهاردة', body:'لا تمرين ولا أكل النهاردة. افتح التطبيق وسجل يومك، دقيقتين وخلاص 💪'};
  }
  function kindOf(m){
    if(m.w && m.f) return 'both';
    if(m.w) return 'w';
    if(m.f) return 'f';
    return '';
  }
  function bookNudge(){
    try{
      if(!subOk()) return;
      if(typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      if(typeof window.__cshSchedule !== 'function') return;
      var kind = kindOf(missing());
      if(!kind) return;
      var d = todayYmd();
      var at = cairoAt(d, NUDGE_HOUR);
      if(!(at - Date.now() > 8 * 60000)) return;
      var last = '';
      try{ last = localStorage.getItem(BOOK_KEY) || '' }catch(e){}
      if(last === d + '|' + kind) return;          /* محجوز خلاص بنفس الحالة */
      try{ localStorage.setItem(BOOK_KEY, d + '|' + kind) }catch(e){}
      var clear = function(){ try{ if((localStorage.getItem(BOOK_KEY)||'') === d + '|' + kind) localStorage.removeItem(BOOK_KEY) }catch(e){} };
      var t = nudgeText(kind);
      Promise.resolve(window.__cshSchedule(at, t.title, t.body))
        .then(function(st){ if(st !== 200 && st !== 201) clear(); })
        .catch(clear);
    }catch(e){}
  }

  /* ===== ملخص الأسبوع ===== */
  function weekStartYmd(){
    var p = todayYmd().split('-').map(Number);
    if(p.length !== 3 || !p[0]) return todayYmd();
    var d = new Date(Date.UTC(p[0], p[1]-1, p[2]));
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 1) % 7));   /* الأسبوع بيبدأ السبت */
    return d.toISOString().slice(0, 10);
  }
  function weekData(){
    var ws = weekStartYmd(), td = todayYmd(), L = LOGS();
    var wdays = {}, logged = {};
    L.forEach(function(l){
      if(!l || l.deleted) return;
      var d = String(l.date || '');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < ws || d > td) return;
      if(l.kind === 'workout'){ wdays[d] = 1; logged[d] = 1 }
      else if(l.kind === 'habit' || l.kind === 'body'){ logged[d] = 1 }
    });
    if(workoutToday()){ wdays[td] = 1; logged[td] = 1 }
    var goodDays = 0, foodDays = 0, m = foodMap();
    if(m){ Object.keys(m).forEach(function(d){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < ws || d > td || !m[d]) return;
      foodDays++; logged[d] = 1;
      if(m[d] === 'good') goodDays++;
    }) }
    var p = (T() && T().program) || {};
    var planned = Array.isArray(p.days) ? p.days.length : 0;
    /* الوزن: آخر قياس، والفرق عن قياس قبله بفاصل ٥ أيام على الأقل */
    var bodies = L.filter(function(l){ return l && !l.deleted && l.kind === 'body' && Number(l.weight) > 0 && /^\d{4}-\d{2}-\d{2}$/.test(String(l.date||'')) })
      .map(function(l){ return {d:String(l.date), w:Number(l.weight), ms:Number(l.createdAt) || Date.parse(l.date) || 0} })
      .sort(function(a,b){ return a.d.localeCompare(b.d) || a.ms - b.ms });
    var wnow = null, dw = null;
    if(bodies.length){
      var last = bodies[bodies.length-1];
      wnow = last.w;
      for(var i = bodies.length-2; i >= 0; i--){
        if((Date.parse(last.d) - Date.parse(bodies[i].d)) >= 5 * 864e5){ dw = Math.round((last.w - bodies[i].w) * 10) / 10; break }
      }
    }
    var assess = L.some(function(l){ return l && !l.deleted && l.kind === 'weekly' && String(l.week||'') === ws });
    var done = Object.keys(wdays).length;
    var loggedN = Object.keys(logged).length;
    return {ws:ws, td:td, done:done, planned:planned, loggedN:loggedN, foodDays:foodDays, goodDays:goodDays,
      wnow:wnow, dw:dw, assess:assess};
  }
  function num(n){ return String(Math.round(n * 10) / 10) }
  function weekCard(){
    var d = weekData();
    var bits = [];
    bits.push(d.planned ? (d.done + ' من ' + d.planned + ' تمارين') : (d.done + ' تمرين'));
    if(d.dw !== null && d.dw !== undefined){
      bits.push(d.dw < 0 ? ('وزنك نزل ' + num(Math.abs(d.dw)) + ' كجم') : (d.dw > 0 ? ('وزنك زاد ' + num(d.dw) + ' كجم') : 'وزنك ثابت'));
    }
    var rows = '';
    rows += '<div class="cshWkRow"><span>التمارين</span><b>' + (d.planned ? (d.done + ' من ' + d.planned) : d.done) + '</b></div>';
    rows += '<div class="cshWkRow"><span>أيام فيها تسجيل</span><b>' + d.loggedN + ' من 7</b></div>';
    rows += '<div class="cshWkRow"><span>التزام الأكل</span><b>' + (d.foodDays ? (d.goodDays + ' يوم كامل من ' + d.foodDays) : 'لسه مفيش') + '</b></div>';
    rows += '<div class="cshWkRow"><span>الوزن</span><b>' + (d.wnow !== null
      ? (num(d.wnow) + ' كجم' + (d.dw === null ? '' : (d.dw < 0 ? (' (نزل ' + num(Math.abs(d.dw)) + ')') : (d.dw > 0 ? (' (زاد ' + num(d.dw) + ')') : ' (ثابت)'))))
      : 'لسه مسجلتش وزن') + '</b></div>';
    rows += '<div class="cshWkRow"><span>تقييم الأسبوع</span><b>' + (d.assess ? 'اتسجل ✓' : 'لسه') + '</b></div>';
    var open = false;
    try{ open = localStorage.getItem(WEEK_OPEN) === '1' }catch(e){}
    return '<details id="cshWkSum" class="cshWkSum"' + (open ? ' open' : '') + '>'
      + '<summary><b>📊 ملخص أسبوعك</b><span>' + bits.join(' • ') + '</span></summary>'
      + '<div class="cshWkBody">' + rows
      + '<small>الأسبوع من السبت للجمعة، والأرقام من سجلك في التطبيق.</small></div></details>';
  }
  var LASTWEEK = '';
  function hookWeek(el){
    if(!el || el.__cshWk) return;
    el.__cshWk = 1;
    el.addEventListener('toggle', function(){ try{ localStorage.setItem(WEEK_OPEN, el.open ? '1' : '0') }catch(e){} });
  }
  function injectWeek(){
    try{
      var prog = document.getElementById('prog');
      if(!prog) return;
      if(!prog.querySelector('.tbar') && !prog.querySelector('.days') && !prog.querySelector('.ex')) return;  /* البرنامج لسه بيتجهز */
      var html = weekCard();
      var old = document.getElementById('cshWkSum');
      if(old){
        /* بنغيّر البطاقة بس لو الأرقام اتغيرت، عشان ما تتقفلش وهي مفتوحة */
        if(LASTWEEK !== html){ old.outerHTML = html; LASTWEEK = html; }
        hookWeek(document.getElementById('cshWkSum'));
        return;
      }
      prog.insertAdjacentHTML('afterbegin', html);
      LASTWEEK = html;
      hookWeek(document.getElementById('cshWkSum'));
    }catch(e){}
  }

  /* ===== بطاقة «لسه ما سجلتش النهاردة» في تاب عاداتي ===== */
  function nudgeCard(){
    try{
      if(!subOk()) return '';
      if(cairoParts(Date.now()).hour < CARD_HOUR) return '';
      var m = missing();
      if(!m.w && !m.f) return '';
      var d = todayYmd(), hid = '';
      try{ hid = localStorage.getItem(HIDE_KEY) || '' }catch(e){}
      if(hid === d) return '';
      var t = nudgeText(kindOf(m));
      var line = (m.w && m.f)
        ? 'مفيش تمرين ولا أكل متسجلين النهاردة. سجل واحد منهم على الأقل قبل ما اليوم يخلص.'
        : (m.w ? 'تمرينك لسه مش متسجل النهاردة. سجل جولاتك قبل ما اليوم يخلص.'
               : 'أكلك لسه مش متسجل النهاردة. سجل وجباتك قبل ما اليوم يخلص.');
      var btns = (m.w ? '<button type="button" class="btn" data-nudge-go="prog">سجل تمرينك</button>' : '')
        + (m.f ? '<button type="button" class="btn" data-nudge-go="food">سجل أكلك</button>' : '');
      return '<section class="ex cshNudge" id="cshNudge">'
        + '<div class="hl"><b>' + t.title + '</b><button type="button" class="mini" data-nudge-x="1" aria-label="إخفاء التنبيه">✕</button></div>'
        + '<p class="tip" style="margin:4px 0 10px">' + line + '</p>'
        + '<div class="cshNudgeBtns">' + btns + '</div></section>';
    }catch(e){ return '' }
  }
  function injectNudge(){
    try{
      var host = document.getElementById('habits');
      if(!host) return;
      var old = document.getElementById('cshNudge');
      var html = nudgeCard();
      if(!html){ if(old) old.remove(); return }
      if(old) return;
      if(!host.children.length) return;
      host.insertAdjacentHTML('afterbegin', html);
    }catch(e){}
  }

  /* ===== التنسيق (فاتح وغامق، بنفس متغيرات التطبيق) ===== */
  function css(){
    if(document.getElementById('cshWkCss')) return;
    var st = document.createElement('style');
    st.id = 'cshWkCss';
    st.textContent = ''
      + '#cshWkSum{margin:10px 12px;border:1px solid var(--line,#22304a);border-radius:16px;background:var(--panel,#0d1626);overflow:hidden}'
      + '#cshWkSum>summary{list-style:none;cursor:pointer;padding:12px 14px;display:flex;flex-direction:column;gap:3px}'
      + '#cshWkSum>summary::-webkit-details-marker{display:none}'
      + '#cshWkSum>summary b{font:800 14px Cairo,system-ui,sans-serif;color:var(--gold2,#f0c97a)}'
      + '#cshWkSum>summary span{font:700 12px Cairo,system-ui,sans-serif;color:var(--mut,#93a1b8)}'
      + '#cshWkSum .cshWkBody{padding:0 14px 12px}'
      + '#cshWkSum .cshWkRow{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-top:1px dashed var(--line,#22304a);font:700 12.5px Cairo,system-ui,sans-serif}'
      + '#cshWkSum .cshWkRow:first-child{border-top:0}'
      + '#cshWkSum .cshWkRow span{color:var(--mut,#93a1b8)}'
      + '#cshWkSum .cshWkRow b{color:var(--txt,#eef2f8)}'
      + '#cshWkSum .cshWkBody small{display:block;margin-top:8px;font:600 11px Cairo,system-ui,sans-serif;color:var(--mut,#93a1b8)}'
      + '#cshNudge .hl{display:flex;align-items:center;justify-content:space-between;gap:8px}'
      + '#cshNudge .cshNudgeBtns{display:flex;gap:8px;flex-wrap:wrap}'
      + '#cshNudge .cshNudgeBtns .btn{flex:1 1 45%;margin:0}'
      + 'html[data-theme=light] #cshWkSum{background:#fff8ea;border-color:#c99535}'
      + 'html[data-theme=light] #cshWkSum>summary b{color:#7a4e0c}'
      + 'html[data-theme=light] #cshWkSum>summary span,html[data-theme=light] #cshWkSum .cshWkRow span{color:#6e5335}'
      + 'html[data-theme=light] #cshWkSum .cshWkRow b{color:#3b2108}'
      + 'html[data-theme=light] #cshWkSum .cshWkRow{border-top-color:#c9953555}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* ===== أزرار البطاقة ===== */
  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    var x = t.closest('[data-nudge-x]');
    if(x){ try{ localStorage.setItem(HIDE_KEY, todayYmd()) }catch(_){} var c = document.getElementById('cshNudge'); if(c) c.remove(); return }
    var go = t.closest('[data-nudge-go]');
    if(go){
      var want = go.getAttribute('data-nudge-go');
      var btn = document.querySelector('#tabs button[data-t="' + want + '"]');
      if(btn) btn.click();
      return;
    }
  });

  /* ===== التشغيل: بنلفّ رسم التابات عشان البطاقات تدخل مع كل رسمة ===== */
  function wrap(name){
    try{
      var orig = window[name];
      if(typeof orig !== 'function' || orig.__cshWk) return;
      var w = function(){
        var r = orig.apply(this, arguments);
        try{ if(name === 'renderProg') injectWeek(); else injectNudge(); }catch(e){}
        return r;
      };
      w.__cshWk = 1;
      window[name] = w;
    }catch(e){}
  }
  function sync(){
    writeFlag();
    try{ css() }catch(e){}
    injectWeek();
    injectNudge();
    bookNudge();
  }

  function boot(){
    wrap('renderProg');
    wrap('renderHabits');
    sync();
    setTimeout(sync, 1200);
    setTimeout(sync, 4000);
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') sync() });
    setInterval(function(){ try{ if(document.visibilityState === 'visible') sync() }catch(e){} }, 90000);
    /* أي حفظ جديد (تمرين/أكل/وزن) بيحدّث العلامة والبطاقات فورًا */
    try{
      var save = window.__save;
      if(typeof save === 'function' && !save.__cshWk){
        var w = function(){ var r = save.apply(this, arguments); try{ setTimeout(sync, 400) }catch(e){} return r };
        w.__cshWk = 1;
        window.__save = w;
      }
    }catch(e){}
  }

  window.CSHWeekly = {sync:sync, weekData:weekData, bookNudge:bookNudge};
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
