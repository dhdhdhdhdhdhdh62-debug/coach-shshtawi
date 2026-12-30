/* متابعة اشتراكات المتدربين — لوحة واحدة في صفحة «الحضور والاشتراكات» + تذكير على الموبايل.
   الفكرة: كل الأرقام من ملفات المتدربين على الجهاز ده (نفس membershipEnd)، مفيش أي تخزين جديد.
   والمواعيد بتترفع للعامل (csh-push) عشان يبعت إشعار للكابتن قبل الانتهاء بأسبوع ويوم الانتهاء،
   حتى لو التطبيق مقفول. العامل مش بيقرا Firestore: بياخد التواريخ من التطبيق وقت ما يفتح. */
(function(){
  'use strict';
  var WORKER = 'https://csh-push.cshcoach.workers.dev';
  var LAST_KEY = 'csh_subs_watch_v1';
  var POST_EVERY = 6 * 3600000;   /* مش بنرفع نفس التواريخ كل شوية — كل ٦ ساعات أو لما تتغير */

  function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function pad(n){ return String(n).padStart(2, '0'); }

  /* تاريخ النهاردة بتوقيت القاهرة — نفس أساس باقي التطبيق */
  function cairoToday(){
    try{
      var p = new Intl.DateTimeFormat('en-CA', {timeZone:'Africa/Cairo', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
      var g = function(k){ var x = p.find(function(v){ return v.type === k; }); return x ? x.value : ''; };
      var s = g('year') + '-' + g('month') + '-' + g('day');
      if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    }catch(e){}
    var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function dayDiff(fromYmd, toYmd){
    var a = Date.parse(fromYmd + 'T00:00:00Z'), b = Date.parse(toYmd + 'T00:00:00Z');
    if(!isFinite(a) || !isFinite(b)) return null;
    return Math.round((b - a) / 864e5);
  }
  function clients(){
    try{
      if(typeof window.loadClients === 'function'){ var a = window.loadClients(); return Array.isArray(a) ? a : []; }
      var b = jget('csh_clients_v1', []); return Array.isArray(b) ? b : [];
    }catch(e){ return []; }
  }

  /* التصنيف: منتهي / قرب يخلص خلال ٧ أيام / مفيش تاريخ / ساري.
     دالة صافية (بتاخد القائمة والتاريخ) عشان تتجرب لوحدها. */
  function classify(list, today){
    var out = {expired:[], soon:[], noDate:[], active:[]};
    (Array.isArray(list) ? list : []).forEach(function(c){
      if(!c) return;
      var end = String(c.membershipEnd || '').slice(0, 10);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(end)){ out.noDate.push({c:c, left:null, end:''}); return; }
      var left = dayDiff(today, end);
      if(left === null){ out.noDate.push({c:c, left:null, end:''}); return; }
      var item = {c:c, left:left, end:end};
      if(left < 0 || String(c.membershipStatus || '') === 'منتهي') out.expired.push(item);
      else if(left <= 7) out.soon.push(item);
      else out.active.push(item);
    });
    out.expired.sort(function(a, b){ return b.left - a.left; });      /* الأحدث انتهاءً الأول */
    out.soon.sort(function(a, b){ return a.left - b.left; });
    out.noDate.sort(function(a, b){ return String(a.c.name || '').localeCompare(String(b.c.name || ''), 'ar'); });
    return out;
  }
  function leftText(left){
    if(left === null) return 'مفيش تاريخ';
    if(left < 0) return 'منتهي منذ ' + Math.abs(left) + ' يوم';
    if(left === 0) return 'بينتهي النهاردة';
    return 'باقي ' + left + ' يوم';
  }
  function dueLine(){
    var t = jget(LAST_KEY, {});
    if(!t.at) return 'التذكير على الموبايل: مش متأكد إنه اتظبط — افتح الصفحة وسجّل دخول الكابتن.';
    return 'التذكير على الموبايل: قبل الانتهاء بأسبوع + يوم الانتهاء، لـ ' + Number(t.n || 0) + ' متدرب.';
  }

  function row(item, action){
    var c = item.c;
    var when = item.end ? ' <small style="opacity:.7">(' + esc(item.end) + ')</small>' : '';
    return '<div class="csh-sw-row" style="display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid #00000012">'
      + '<span style="flex:1;min-width:0;font-size:13px;line-height:1.6"><strong>' + esc(c.name || 'متدرب') + '</strong> — ' + leftText(item.left) + when + '</span>'
      + '<button type="button" class="btn" style="padding:5px 12px;white-space:nowrap" data-csh-sw-renew="' + esc(c.id) + '">' + action + '</button>'
      + '</div>';
  }
  function group(title, items, action, openWhenEmpty){
    var body;
    if(!items.length){ body = '<div style="padding:7px 0;font-size:12.5px;opacity:.7">' + (openWhenEmpty || 'مفيش') + '</div>'; }
    else{
      var shown = items.slice(0, 10);
      body = shown.map(function(x){ return row(x, action); }).join('');
      if(items.length > shown.length){
        body += '<div style="padding:7px 0;font-size:12.5px;opacity:.75">و' + (items.length - shown.length) + ' كمان — افتح «المتدربين» تشوفهم كلهم.</div>';
      }
    }
    return '<details style="margin:8px 0 0">'
      + '<summary style="cursor:pointer;font-size:13.5px;font-weight:700;padding:6px 0">' + title
      + ' <span style="font-weight:800">' + items.length + '</span></summary>'
      + body + '</details>';
  }

  function note(msg, bad){
    var el = document.getElementById('cshSubsNote'); if(!el) return;
    el.textContent = msg || '';
    el.style.color = bad ? '#9b2c22' : '';
    el.style.display = msg ? 'block' : 'none';
  }

  function render(){
    var host = document.getElementById('page-membership');
    if(!host) return;
    var d = classify(clients(), cairoToday());
    var box = document.getElementById('cshSubsWatch');
    if(!box){
      box = document.createElement('article');
      box.id = 'cshSubsWatch';
      box.className = 'profile-panel';
      box.style.margin = '12px 0';
      var anchor = document.getElementById('membershipAlerts');
      if(anchor && anchor.parentNode === host) host.insertBefore(box, anchor); else host.appendChild(box);
    }
    box.innerHTML = '<h3>متابعة الاشتراكات</h3>'
      + '<div style="font-size:12.5px;line-height:1.7;opacity:.8">مين خلص، ومين قرب يخلص، ومين لسه مفيش له تاريخ. دوس على أي سطر تشوف الأسماء.</div>'
      + group('🔴 خلصوا خلاص', d.expired, 'تجدد', 'مفيش حد خلص.')
      + group('⏳ قربوا يخلصوا خلال ٧ أيام', d.soon, 'تجدد', 'مفيش اشتراك قرب يخلص في الأسبوع الجاي.')
      + group('❔ مفيش تاريخ انتهاء', d.noDate, 'حدد التاريخ', 'كل المتدربين ليهم تاريخ.')
      + '<div id="cshSubsNote" style="margin-top:8px;font-size:12px;line-height:1.6;opacity:.85">' + esc(dueLine()) + '</div>';
    /* اللوحة دي بقت هي مكان التنبيهات، فبنخفي البلوك القديم اللي تحتها عشان مفيش تكرار.
       لو الملف ده ما اتحمّلش لأي سبب، البلوك القديم بيفضل ظاهر زي ما هو. */
    var old = document.getElementById('membershipAlerts');
    if(old) old.style.display = 'none';
    if(!box.__cshSwBound){
      box.__cshSwBound = true;
      box.addEventListener('click', function(e){
        var b = e.target.closest ? e.target.closest('[data-csh-sw-renew]') : null;
        if(!b) return;
        e.preventDefault();
        var id = b.getAttribute('data-csh-sw-renew');
        if(typeof window.cshRenew === 'function') window.cshRenew(id);
      });
    }
  }

  /* رفع التواريخ للعامل — مرة كل ٦ ساعات أو لما التواريخ تتغير */
  function payload(){
    return clients().filter(function(c){
      return c && /^\d{4}-\d{2}-\d{2}$/.test(String(c.membershipEnd || '').slice(0, 10));
    }).map(function(c){
      return {id:String(c.id || ''), name:String(c.name || ''), end:String(c.membershipEnd).slice(0, 10)};
    });
  }
  var posting = false;
  async function post(force){
    if(posting) return; 
    var list = payload();
    if(!list.length) return;
    var sig = JSON.stringify(list), last = jget(LAST_KEY, {});
    if(!force && last.sig === sig && (Date.now() - Number(last.at || 0)) < POST_EVERY) return;
    var tk = '';
    try{ if(typeof window.cshAiGetToken === 'function') tk = await window.cshAiGetToken(true); }catch(e){}
    if(!tk){ note('التذكير على الموبايل مش بيتبعت — سجّل دخول الكابتن.', true); return; }
    posting = true;
    try{
      var r = await fetch(WORKER + '/subs-watch', {
        method:'POST',
        headers:{'content-type':'application/json', 'authorization':'Bearer ' + tk},
        signal:(window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined),
        body:JSON.stringify({list:list})
      });
      var j = null; try{ j = await r.json(); }catch(e){}
      if(j && j.ok){
        try{ localStorage.setItem(LAST_KEY, JSON.stringify({sig:sig, at:Date.now(), n:list.length})); }catch(e){}
        note('', false);
      }else{
        note('التذكير على الموبايل مش بيتبعت — ' + ((j && (j.err || j.error)) || r.status), true);
      }
    }catch(e){
      note('التذكير على الموبايل مش بيتبعت — الشبكة.', true);
    }finally{ posting = false; }
  }

  function refresh(){ try{ render(); }catch(e){} try{ post(false); }catch(e){} }

  window.CSHSubsWatch = {classify:classify, leftText:leftText, cairoToday:cairoToday, render:render, post:post, refresh:refresh};

  function boot(){
    /* أي رسم لصفحة الاشتراكات (تجديد، تعديل متدرب، تغيير صفحة) يعيد رسم اللوحة كمان */
    var orig = window.renderMembershipPage;
    if(typeof orig === 'function' && !orig.__cshSwWrapped){
      var wrapped = function(){ var r = orig.apply(this, arguments); try{ refresh(); }catch(e){} return r; };
      wrapped.__cshSwWrapped = true;
      window.renderMembershipPage = wrapped;
    }
    refresh();
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') refresh(); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 1500); });
  else setTimeout(boot, 1500);
})();
