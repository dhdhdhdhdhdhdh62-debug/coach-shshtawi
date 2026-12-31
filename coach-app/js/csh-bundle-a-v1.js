/* ==== csh-devices-v1.js ==== */
/* csh-devices-v1: قفل رابط المتدرب على أجهزة معيّنة.
   - القايمة في trainees/{tid}/devices/{uid} — الكابتن وحده يكتبها (قواعد Firestore).
   - الجهاز اللي مش في القايمة بيتقفل عليه الرابط ويقول للمتدرب يكلّم الكابتن.
   - كل الدوال هنا عالمية (window) عشان تطبيق الكابتن يستدعيها من الكارت.
   مفيش أي مكتبة خارجية ومفيش أي خدمة مدفوعة. */
(function(){
  'use strict';
  function S(){ return window.__cshS || null; }
  function api(){ var s=S(); return s && s.api ? s.api : null; }
  function db(){ var s=S(); return s && s.db ? s.db : null; }
  function note(m){ try{ (typeof window.toast==='function') ? window.toast(m) : console.warn(m); }catch(e){} }
  function withTimeout(p,ms,label){ return new Promise(function(res,rej){ var t=setTimeout(function(){rej(new Error((label||'net')+'-timeout'))},ms||12000); Promise.resolve(p).then(function(v){clearTimeout(t);res(v)},function(e){clearTimeout(t);rej(e)}) }); }
  function esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}) }

  /* اسم مقروء للجهاز بدل سطر المتصفح الطويل */
  function devShort(ua){
    var s=String(ua||'').replace(/^جهاز\s*\|\s*/,''),os='',br='';
    if(/iPhone/i.test(s))os='آيفون';else if(/iPad/i.test(s))os='آيباد';else if(/Android/i.test(s))os='أندرويد';
    else if(/Windows/i.test(s))os='ويندوز';else if(/Macintosh|Mac OS/i.test(s))os='ماك';else if(/Linux/i.test(s))os='لينكس';
    if(/Edg\//i.test(s))br='Edge';else if(/Chrome\//i.test(s))br='كروم';else if(/Firefox\//i.test(s))br='فايرفوكس';else if(/Safari\//i.test(s))br='سفاري';
    if(!os&&!br)return s?('جهاز '+s.slice(0,22)):'جهاز';
    return [os,br].filter(Boolean).join(' • ');
  }

  /* طلبات الأجهزة الجديدة (الجهاز بيسجّل نفسه في accessRequests، والكابتن بس يقراها) */
  window.syncDevices = async function(){
    var A=api(); if(!A||!db())return;
    try{
      var snap=await withTimeout(A.getDocs(A.collection(db(),'accessRequests')),12000,'devices');
      var m={};
      snap.forEach(function(d){
        var x=d.data()||{}; if(!x.tid)return;
        var e=m[x.tid]||(m[x.tid]={pend:[],last:0});
        e.pend.push({uid:String(x.uid||''),at:Number(x.requestedAt)||0,platform:String(x.platform||'')});
        e.last=Math.max(e.last,Number(x.requestedAt)||0);
      });
      window.__cshDevices=m;
      try{ window.renderClients&&window.renderClients(); }catch(e){}
    }catch(e){ console.warn('devices',e&&e.code||e); }
  };

  async function loadDevices(tid){
    var A=api(),D=db(); if(!A||!D)return {allowed:[],pend:[],locked:false};
    var res=await Promise.all([
      withTimeout(A.getDocs(A.collection(D,'trainees',tid,'devices')),12000,'devices').catch(function(){return {forEach:function(){}}}),
      withTimeout(A.getDoc(A.doc(D,'trainees',tid,'linkAccess','status')),12000,'devices').catch(function(){return null})
    ]);
    var dv=res[0],st=res[1],allowed=[];
    try{ dv.forEach(function(d){ var x=d.data()||{}; allowed.push({uid:d.id,at:Number(x.addedAt)||0,label:String(x.label||x.platform||'')}); }); }catch(e){}
    var pend=(((window.__cshDevices||{})[tid]||{}).pend||[]).slice();
    var locked=!!(st&&st.exists&&st.exists()&&st.data().enabled===true&&st.data().devicesOnly===true);
    window.__cshDevData=window.__cshDevData||{};
    window.__cshDevData[tid]={allowed:allowed,pend:pend,locked:locked};
    return window.__cshDevData[tid];
  }

  function panelHTML(tid,d){
    var allowed=(d&&d.allowed)||[];
    var pend=((d&&d.pend)||[]).filter(function(p){return p.uid&&!allowed.some(function(a){return a.uid===p.uid})});
    var btn='border:1px solid var(--line);background:var(--panel2,#efd8b8);color:var(--txt);border-radius:10px;padding:6px 9px;font:700 11.5px Cairo,system-ui;cursor:pointer';
    var okBtn='border:0;background:linear-gradient(135deg,var(--gold2,#f0cc87),var(--gold,#d7ad62));color:#211600;border-radius:10px;padding:6px 10px;font:800 11.5px Cairo,system-ui;cursor:pointer';
    function row(inner){ return '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px dashed var(--line)">'+inner+'</div>'; }
    function lbl(t,sub){ return '<div style="min-width:0"><div style="font:700 12.5px Cairo,system-ui;overflow-wrap:anywhere">'+esc(t)+'</div>'+(sub?'<div style="font:600 11px Cairo,system-ui;color:var(--muted)">'+esc(sub)+'</div>':'')+'</div>'; }
    var aRows=allowed.map(function(a){
      return row(lbl(devShort(a.label), a.at?('اتضاف '+new Date(a.at).toLocaleDateString('ar-EG-u-nu-latn')):'مسموح')
        +'<button type="button" style="'+btn+'" onclick="cshDevRemove(\''+tid+'\',\''+esc(a.uid)+'\')">✕ إزالة</button>');
    }).join('');
    var pRows=pend.map(function(p){
      var safe=devShort(p.platform).replace(/'/g,'');
      return row(lbl(devShort(p.platform), 'طالب يدخل'+(p.at?' • '+new Date(p.at).toLocaleDateString('ar-EG-u-nu-latn'):''))
        +'<button type="button" style="'+okBtn+'" onclick="cshDevAllow(\''+tid+'\',\''+esc(p.uid)+'\',\''+esc(safe)+'\')">✓ اسمح</button>');
    }).join('');
    return '<div style="margin-top:8px;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--panel)">'
      +'<div style="font:800 12.5px Cairo,system-ui;margin-bottom:2px">📱 أجهزة الرابط</div>'
      +'<div style="font:600 11.5px Cairo,system-ui;color:var(--muted);margin-bottom:6px">'+(d&&d.locked?'مقفول على '+allowed.length+' جهاز — أي جهاز تاني مايفتحش':'مفتوح لأي جهاز يفتح الرابط')+'</div>'
      +(aRows||'<div style="font:600 12px Cairo,system-ui;color:var(--muted);padding:5px 0">مفيش أجهزة مسموحة لسه</div>')
      +(pRows?'<div style="font:800 12px Cairo,system-ui;margin:9px 0 2px">طلبات جديدة</div>'+pRows:'')
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
      +(d&&d.locked
        ? '<button type="button" style="'+btn+'" onclick="cshLinkAccess(\''+tid+'\',\'open\')">🔓 افتح لأي جهاز</button>'
        : '<button type="button" style="'+okBtn+'" onclick="cshLinkAccess(\''+tid+'\',\'lock\')">🔒 اقفل على الأجهزة دي</button>')
      +'</div></div>';
  }

  async function paint(tid){
    var box=document.querySelector('[data-devpanel="'+tid+'"]'); if(!box)return;
    box.innerHTML='<div style="font:600 12px Cairo,system-ui;color:var(--muted);padding:8px 0">بتحميل الأجهزة…</div>';
    try{ var d=await loadDevices(tid); box.innerHTML=panelHTML(tid,d); }
    catch(e){ box.innerHTML='<div style="font:600 12px Cairo,system-ui;color:var(--muted);padding:8px 0">تعذر تحميل الأجهزة — جرّب تاني</div>'; }
  }

  window.cshDevPanel=function(tid){
    var box=document.querySelector('[data-devpanel="'+tid+'"]'); if(!box)return;
    if(!box.hidden){ box.hidden=true; box.innerHTML=''; return; }
    box.hidden=false; paint(tid);
  };

  window.cshDevAllow=async function(tid,uid,label){
    var A=api(),D=db(); if(!A||!D)return;
    try{
      await A.setDoc(A.doc(D,'trainees',tid,'devices',uid),{uid:uid,addedAt:Date.now(),label:String(label||'').slice(0,120),addedBy:'coach'},{merge:true});
      try{ await A.deleteDoc(A.doc(D,'accessRequests',tid+'_'+uid)); }catch(_){}
      if(window.__cshDevices&&window.__cshDevices[tid])window.__cshDevices[tid].pend=(window.__cshDevices[tid].pend||[]).filter(function(p){return p.uid!==uid});
      note('تم السماح للجهاز');
      paint(tid);
    }catch(e){ note('تعذر السماح للجهاز: '+((e&&e.code)||'خطأ')); }
  };

  window.cshDevRemove=async function(tid,uid){
    var A=api(),D=db(); if(!A||!D)return;
    if(!confirm('الجهاز ده هيتشال من القايمة، وهيتقفل عليه الرابط. نكمّل؟'))return;
    try{
      try{ await A.deleteDoc(A.doc(D,'trainees',tid,'devices',uid)); }catch(_){}
      try{ await A.deleteDoc(A.doc(D,'trainees',tid,'members',uid)); }catch(_){}
      try{ await A.deleteDoc(A.doc(D,'accessRequests',tid+'_'+uid)); }catch(_){}
      note('الجهاز اتشال من القايمة');
      paint(tid);
    }catch(e){ note('تعذر إزالة الجهاز: '+((e&&e.code)||'خطأ')); }
  };

  /* قفل الرابط: بنسجّل كل جهاز معروف قبل ما نقفل (members + الطلبات + القايمة الحالية)
     عشان مفيش جهاز شغّال يتقفل عليه بالغلط. */
  window.cshLinkAccess=async function(tid,mode){
    var A=api(),D=db(); if(!A||!D||!tid)return;
    if(mode==='lock'){
      var uids={};
      try{
        var ms=await withTimeout(A.getDocs(A.collection(D,'trainees',tid,'members')),12000,'members');
        ms.forEach(function(d){ var x=d.data()||{}; uids[d.id]={label:'جهاز مسجّل قبل كده',at:Number(x.addedAt)||0}; });
      }catch(e){}
      (((window.__cshDevices||{})[tid]||{}).pend||[]).forEach(function(p){ if(p.uid&&!uids[p.uid])uids[p.uid]={label:devShort(p.platform),at:p.at}; });
      try{ var cur=await loadDevices(tid); (cur.allowed||[]).forEach(function(a){ if(a.uid)uids[a.uid]={label:a.label,at:a.at}; }); }catch(e){}
      var ids=Object.keys(uids);
      if(!ids.length){ note('لسه مفيش جهاز معروف للمتدرب ده — خليه يفتح الرابط مرة، وبعدها اقفله على أجهزته'); return; }
      if(!confirm('هنقفل الرابط على '+ids.length+' جهاز معروف. أي جهاز تاني مش هيفتح، وهيقول للمتدرب يكلّمك. نكمّل؟'))return;
      try{
        var b=A.writeBatch(D);
        ids.forEach(function(uid){ b.set(A.doc(D,'trainees',tid,'devices',uid),{uid:uid,addedAt:Number(uids[uid].at)||Date.now(),label:String(uids[uid].label||'').slice(0,120),addedBy:'coach'},{merge:true}); });
        await b.commit();
        await A.setDoc(A.doc(D,'trainees',tid,'linkAccess','status'),{enabled:true,devicesOnly:true,approvedAt:Date.now(),approvedBy:'coach'},{merge:true});
        note('الرابط بقى مقفول على '+ids.length+' جهاز');
        paint(tid);
      }catch(e){ note('تعذر قفل الرابط: '+((e&&e.code)||'خطأ')); }
      return;
    }
    if(!confirm('هنفتح الرابط لأي جهاز يفتحه. الأجهزة المسجلة تفضل زي ما هي، وتقدر تقفله تاني في أي وقت. نكمّل؟'))return;
    try{
      await A.setDoc(A.doc(D,'trainees',tid,'linkAccess','status'),{enabled:true,devicesOnly:false,approvedAt:Date.now(),approvedBy:'coach'},{merge:true});
      note('الرابط مفتوح لأي جهاز');
      paint(tid);
    }catch(e){ note('تعذر فتح الرابط: '+((e&&e.code)||'خطأ')); }
  };

  /* أول ما الكابتن يسجّل دخوله، بنجيب عدد الطلبات الجديدة لعرضها في الكارت */
  var tries=0;
  var t=setInterval(function(){
    tries++;
    if(window.__cshS&&window.__cshS.user&&api()){ clearInterval(t); window.syncDevices(); }
    else if(tries>60)clearInterval(t);
  },3000);
})();


/* ==== csh-reviews-v1.js ==== */
/* ===== تقييمات المتدربين (تطبيق الكابتن) =====
   قسم مستقل: بيقرأ مجموعة reviews من Firestore، وبيدي الكابتن زرارين لكل تقييم:
   «انشر على صفحة العرض» و«شيل من الصفحة». النشر بموافقته، مش أوتوماتيك.
   الملف مش بيلمس أي حاجة موجودة: بيضيف قسم + زرار في القائمة بس. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id) };
  var E = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var AR = function (n) { return Number(n || 0).toLocaleString('ar-EG-u-nu-latn') };
  var rows = [], ready = false, sub = null, tries = 0, busy = {};

  function css() {
    if ($('cshRevCoachCss')) return;
    var s = document.createElement('style');
    s.id = 'cshRevCoachCss';
    s.textContent =
      '#page-reviews .rv-sum{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}'
      + '#page-reviews .rv-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);font:700 12.5px/1 Cairo,sans-serif;color:var(--txt)}'
      + '#page-reviews .rv-pill b{font-size:14px}'
      + '#page-reviews .rv-list{display:grid;gap:10px}'
      + '#page-reviews .rv-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:13px 14px}'
      + '#page-reviews .rv-card.new{border-color:var(--gold)}'
      + '#page-reviews .rv-top{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap}'
      + '#page-reviews .rv-name{font:800 15px/1.4 Cairo,sans-serif;color:var(--txt)}'
      + '#page-reviews .rv-meta{font:600 12px/1.5 Cairo,sans-serif;color:var(--muted)}'
      + '#page-reviews .rv-tag{margin-inline-start:auto;font:800 11.5px/1 Cairo,sans-serif;padding:5px 9px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}'
      + '#page-reviews .rv-tag.on{background:#2f7a481f;border-color:#2f7a48;color:#2f7a48}'
      + '#page-reviews .rv-stars{color:var(--gold);font-size:17px;letter-spacing:2px;margin:6px 0 2px}'
      + '#page-reviews .rv-stars i{font-style:normal;opacity:.28}'
      + '#page-reviews .rv-text{margin:6px 0 0;font:500 14px/1.75 Cairo,sans-serif;color:var(--txt)}'
      + '#page-reviews .rv-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:11px}'
      + '#page-reviews .rv-acts .btn{min-height:40px;font-size:13px}'
      + '#page-reviews .rv-empty{padding:18px 14px;border:1px dashed var(--line);border-radius:16px;color:var(--muted);font:600 13.5px/1.8 Cairo,sans-serif;text-align:center}';
    document.head.appendChild(s);
  }

  function stars(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i style="' + (i <= n ? 'opacity:1' : '') + '">★</i>';
    return out;
  }
  function dateTxt(ms) {
    if (!ms) return '';
    try { return new Date(Number(ms)).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }) } catch (e) { return '' }
  }

  function paint() {
    var box = $('cshRevList');
    if (!box) return;
    var published = rows.filter(function (r) { return r.published });
    var pending = rows.filter(function (r) { return !r.published });
    var sum = $('cshRevSum');
    if (sum) {
      var avg = published.length ? (published.reduce(function (a, r) { return a + (Number(r.stars) || 0) }, 0) / published.length) : 0;
      sum.innerHTML = '<span class="rv-pill">⭐ منشور على الصفحة <b>' + AR(published.length) + '</b></span>'
        + '<span class="rv-pill">🕒 مستني موافقتك <b>' + AR(pending.length) + '</b></span>'
        + (published.length ? '<span class="rv-pill">متوسط المنشور <b dir="ltr">' + (Math.round(avg * 10) / 10).toFixed(1) + '</b> من 5</span>' : '');
    }
    if (!rows.length) {
      box.innerHTML = '<div class="rv-empty">لسه مفيش تقييمات.<br>الكارت بيظهر للمتدرب أول ما يخلّص تمرين، وأول ما يقيّم هتلاقيه هنا.</div>';
      return;
    }
    box.innerHTML = rows.map(function (r) {
      var id = String(r.id);
      return '<article class="rv-card' + (r.published ? '' : ' new') + '">'
        + '<div class="rv-top"><div><div class="rv-name">' + E(r.name || 'متدرب') + '</div>'
        + '<div class="rv-meta">' + E(dateTxt(r.updatedAt || r.createdAt)) + '</div></div>'
        + '<span class="rv-tag' + (r.published ? ' on' : '') + '">' + (r.published ? '✓ منشور' : 'مش منشور') + '</span></div>'
        + '<div class="rv-stars">' + stars(Number(r.stars) || 0) + '</div>'
        + (r.text ? '<p class="rv-text">' + E(r.text) + '</p>' : '')
        + '<div class="rv-acts">'
        + (r.published
          ? '<button class="btn" type="button" data-rv="off" data-id="' + E(id) + '">شيل من الصفحة</button>'
          : '<button class="btn primary" type="button" data-rv="on" data-id="' + E(id) + '">انشر على صفحة العرض</button>')
        + '</div></article>';
    }).join('');
    [].forEach.call(box.querySelectorAll('[data-rv]'), function (b) {
      b.onclick = function () { toggle(b.getAttribute('data-id'), b.getAttribute('data-rv') === 'on', b) };
    });
  }

  async function toggle(id, on, btn) {
    var S = window.__cshS;
    if (!S || !S.db || !S.api) { toast('سجّل دخول الكابتن الأول'); return }
    if (busy[id]) return;
    busy[id] = 1;
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = on ? 'بننشر…' : 'بنشيل…';
    try {
      await S.api.updateDoc(S.api.doc(S.db, 'reviews', id), on
        ? { published: true, publishedAt: Date.now() }
        : { published: false, publishedAt: null });
      toast(on ? 'اتنشر على صفحة العرض ✓' : 'اتشال من صفحة العرض');
    } catch (e) {
      btn.disabled = false; btn.textContent = old;
      toast('مش عارف أنفّذها دلوقتي — جرّب تاني');
    }
    delete busy[id];
  }

  function render(list) {
    if (list) rows = list;
    rows = rows.slice().sort(function (a, b) {
      if (!!a.published !== !!b.published) return a.published ? 1 : -1;
      return (Number(b.publishedAt || b.updatedAt || b.createdAt) || 0) - (Number(a.publishedAt || a.updatedAt || a.createdAt) || 0);
    });
    paint();
  }

  function section() {
    if ($('page-reviews')) return $('page-reviews');
    var main = document.querySelector('main');
    if (!main) return null;
    css();
    var sec = document.createElement('section');
    sec.id = 'page-reviews';
    sec.className = 'hidden';
    sec.innerHTML = '<div class="sectionhead"><div><div class="eyebrow">TRAINEE REVIEWS</div><h2>تقييمات المتدربين</h2>'
      + '<div class="muted">التقييم بيوصل هنا غير منشور. انت اللي تختار اللي يظهر على صفحة العرض.</div></div></div>'
      + '<div class="rv-sum" id="cshRevSum"></div><div class="rv-list" id="cshRevList"></div>';
    main.appendChild(sec);
    /* زرار في القائمة الأصلية — الشريط السفلي و«أدوات» بيقروا منه */
    var nav = document.querySelector('nav.nav');
    if (nav && !nav.querySelector('button[data-page="reviews"]')) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-page', 'reviews'); b.textContent = '⭐ تقييمات المتدربين';
      b.onclick = function () { try { window.go('reviews') } catch (e) {} };
      nav.appendChild(b);
    }
    render();
    return sec;
  }

  /* ربط صفحة التقييمات بدالة التنقل الحالية */
  function hookGo() {
    if (window.__cshRevGoHooked || typeof window.go !== 'function') return;
    window.__cshRevGoHooked = true;
    var orig = window.go;
    window.go = function (page) {
      var out = orig.apply(this, arguments);
      try { if (page === 'reviews') { section(); render(); load() } } catch (e) { console.error('[csh]', e) }
      return out;
    };
  }

  function load() {
    var S = window.__cshS;
    if (!S || !S.db || !S.api || !S.user) {
      var box = $('cshRevList');
      if (box && !rows.length) box.innerHTML = '<div class="rv-empty">سجّل دخول الكابتن عشان تظهر التقييمات.</div>';
      return;
    }
    if (sub) return;
    try {
      sub = S.api.onSnapshot(S.api.collection(S.db, 'reviews'), function (snap) {
        ready = true;
        render(snap.docs.map(function (d) { var o = d.data() || {}; o.id = d.id; return o }));
      }, function (err) {
        var box = $('cshRevList');
        if (box && !rows.length) box.innerHTML = '<div class="rv-empty">مش عارف أقرأ التقييمات دلوقتي (' + E((err && err.code) || 'خطأ') + ').<br>لو ده أول تشغيل، محتاج قاعدة <b>reviews</b> تتنشر في Firestore.</div>';
      });
    } catch (e) { console.warn('[csh] reviews', e) }
  }

  function boot() {
    hookGo();
    section();
    load();
    if (!ready && ++tries < 40) setTimeout(boot, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400) });
  else setTimeout(boot, 400);
  setInterval(function () { if (!ready) boot() }, 3000);

  window.CSH_REVIEWS_COACH = { render: render, toggle: toggle };
})();


/* ==== csh-xclose-v1.js ==== */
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


/* ==== csh-nav-memory-v1.js ==== */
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


/* ==== csh-visible-guard-v1.js ==== */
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


/* ==== csh-state-keep-v1.js ==== */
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


/* ==== csh-drop-rest-v1.js ==== */
/* دروب سِت + الراحات حسب الهدف */
(function(){
  'use strict';
  var REST=[['تضخيم','90–120 ث'],['قوة','180–240 ث'],['تنشيف','60–90 ث'],['لياقة','60–90 ث']];
  function restForGoal(g){
    g=String(g||'');
    for(var i=0;i<REST.length;i++){if(g.indexOf(REST[i][0])>=0)return REST[i][1]}
    if(/الكتلة العضلية|بناء العضلات|زيادة الوزن|إعادة تشكيل/.test(g))return '90–120 ث';
    if(/قوة|القوة|انفجارية|الأداء الرياضي/.test(g))return '180–240 ث';
    if(/تنشيف|خسارة|المحافظة على الوزن/.test(g))return '60–90 ث';
    if(/لياقة|التحمل|المرونة|العودة التدريجية|القلب/.test(g))return '60–90 ث';
    return '90–120 ث';
  }
  function goalNow(){var g=document.getElementById('programGoal');return g?g.value:''}
  function items(){try{return (typeof PB!=='undefined'&&PB.items)||[]}catch(e){return []}}
  function find(uid){try{return PB.find(uid)}catch(e){return null}}
  function idOf(card){
    var bs=card.querySelectorAll('button');
    for(var i=0;i<bs.length;i++){
      var m=/PB\.remove\('([^']+)'\)/.exec(bs[i].getAttribute('onclick')||'');
      if(m)return m[1];
    }
    return null;
  }
  function setDrop(uid,on){
    var it=find(uid);if(!it)return;
    if(on)it.drop=1;else delete it.drop;
    try{PB.refreshSummary()}catch(e){}
  }
  var CSS='.csh-drop{display:flex;align-items:center;gap:8px;margin-top:8px;font:800 13px Changa,Tahoma,sans-serif;color:#7d420e}'
    +'.csh-drop input{width:18px;height:18px;accent-color:#e08f1c}'
    +'.csh-restbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px;padding:10px;border:1px dashed #d4b48a;border-radius:12px;background:#fff8ea;font:700 13px Changa,Tahoma,sans-serif;color:#5a3d12}'
    +'.csh-restbar select{font:700 13px Changa,Tahoma,sans-serif;padding:7px 9px;border-radius:9px;border:1px solid #d4b48a;background:#fff}'
    +'.csh-restbar button{font:800 12px Changa,Tahoma,sans-serif;padding:8px 12px;border-radius:9px;border:0;background:#e08f1c;color:#fff;cursor:pointer}'
    +'.csh-resthint{font:700 11.5px Changa,Tahoma,sans-serif;color:#8a6a3a;margin-top:4px}';
  function css(){if(document.getElementById('csh-dr-css'))return;var s=document.createElement('style');s.id='csh-dr-css';s.textContent=CSS;document.head.appendChild(s)}
  function bar(){
    var host=document.getElementById('programItems');if(!host||!host.parentNode)return;
    if(document.getElementById('cshRestBar'))return;
    var d=document.createElement('div');d.id='cshRestBar';d.className='csh-restbar';
    d.innerHTML='<span>⏱ الراحة الافتراضية حسب الهدف</span><select id="cshRestSel">'
      +REST.map(function(r){return '<option value="'+r[1]+'">'+r[0]+' — '+r[1]+'</option>'}).join('')
      +'</select><button type="button" id="cshRestAll">طبّق على كل التمارين</button>';
    host.parentNode.insertBefore(d,host);
    d.querySelector('#cshRestSel').value=restForGoal(goalNow());
    d.querySelector('#cshRestAll').addEventListener('click',function(){
      var v=d.querySelector('#cshRestSel').value;
      items().forEach(function(x){try{PB.set(x.uid,'rest',v)}catch(e){}});
      try{PB.render()}catch(e){}
      try{say('الراحة اتظبطت على '+v)}catch(e){}
    });
    var g=document.getElementById('programGoal');
    if(g)g.addEventListener('change',function(){d.querySelector('#cshRestSel').value=restForGoal(g.value)});
  }
  function decorate(){
    css();bar();
    var host=document.getElementById('programItems');if(!host)return;
    var gl=goalNow();
    var cards=host.querySelectorAll('.program-item');
    for(var i=0;i<cards.length;i++){
      (function(card){
        var uid=idOf(card);if(!uid)return;
        var it=find(uid)||{};
        if(!card.querySelector('.csh-drop')){
          var l=document.createElement('label');l.className='csh-drop';
          l.innerHTML='<input type="checkbox"'+(it.drop?' checked':'')+'> دروب سِت — آخر جولة تنزل بأوزان متدرجة';
          l.querySelector('input').addEventListener('change',function(){
            setDrop(uid,this.checked);
            try{say(this.checked?'التمرين بقى دروب سِت':'اتشال الدروب')}catch(e){}
          });
          card.appendChild(l);
        }
        if(!card.querySelector('.csh-resthint')){
          var h=document.createElement('div');h.className='csh-resthint';
          h.textContent='الراحة الافتراضية حسب الهدف: '+restForGoal(gl);
          card.appendChild(h);
        }
      })(cards[i]);
    }
  }
  function boot(){
    decorate();
    var host=document.getElementById('programItems');
    if(host&&window.MutationObserver){new MutationObserver(function(){decorate()}).observe(host,{childList:true})}
    setInterval(decorate,1500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

