/* مزامنة ملفات الكابتن مع السحابة
   المحلي هو الأصل. السحابة مرآة عند coachData/{uid}.
   قواعد: ممنوع نمسح محلي، وممنوع نكتب سحابي فوق محلي فيه بيانات.
   اللي بيتزامن: ملفات الكابتن اللي مش موجودة في السحابة أصلاً.
   اللي مش بيتزامن: سجلات المتدربين والصور والقياسات — دي أصلها في السحابة تحت كل متدرب. */
(function(){
'use strict';
var KEYS=['csh_clients_v1','coachShshtawyPrograms','csh_phones_v1','csh_nutrition_v1','csh_payments_v1',
          'csh_goals_v1','csh_attendance_v1','csh_online_links_v1','csh_link_prog_v1','csh_coach_profile_v1'];
var COL='coachData', MAXDOC=900000;
var timer=null, dirty=false, busy=false, ready=false, db=null, uid=null, lastPush=0, lastErr='', lastWrite=0, fails=0, lastTryAt=0;

function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){console.error("[csh]",e)}}
function isEmpty(v){return v==null||v===''||v==='[]'||v==='{}'||v==='null'}

/* نلتقط أي كتابة على المفاتيح دي */
var _set=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){
  var r=_set.apply(this,arguments);
  try{if(KEYS.indexOf(k)>=0){dirty=true;lastWrite=Date.now();clearTimeout(timer);timer=setTimeout(function(){push()},2500)}}catch(e){}
  return r;
};
/* الكتابة على المفاتيح الكبيرة بتعدّي على نسخة المتصفح المعدّلة في csh-idb-store-v1،
   فاللف اللي فوق مش بيشوفها. بنسمع الحدث اللي بيتطلق من هناك. */
document.addEventListener('csh:key-written',function(e){
  try{var k=e&&e.detail&&e.detail.key;if(k&&KEYS.indexOf(k)>=0){dirty=true;lastWrite=Date.now();clearTimeout(timer);timer=setTimeout(function(){push()},2500)}}catch(_){}
});

async function gz(s){
  var st=new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'));
  var buf=new Uint8Array(await new Response(st).arrayBuffer());
  var bin='';for(var i=0;i<buf.length;i++)bin+=String.fromCharCode(buf[i]);
  return btoa(bin);
}
async function unz(b64){
  var bin=atob(b64),arr=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
  var st=new Blob([arr]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(st).text();
}

async function readDoc(){
  var F=await fsApi(); var sn=await F.getDoc(F.doc(db,COL,uid));
  return sn.exists()?sn.data():null;
}

var _fs=null;
async function fsApi(){
  if(_fs)return _fs;
  var app=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
  var fs=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
  var au=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
  var a=app.getApp();db=fs.getFirestore(a);
  var A=au.getAuth(a);if(A.authStateReady)await A.authStateReady();
  var u=A.currentUser;if(!u||u.isAnonymous)return null;
  uid=u.uid;_fs=fs;return fs;
}

/* هل المفتاح ده فيه بيانات على الجهاز فعلًا؟
   المفاتيح الكبيرة بتتخزن في مخزن المتصفح الداخلي، وبيتبقى مكانها في localStorage [] (مكان فاضي).
   لو حكمنا «فاضي» على المكان الفاضي، النسخة السحابية بتكتب فوق بيانات موجودة. */
function storeMem(){try{return (window.CSHStore&&window.CSHStore.status)?(window.CSHStore.status().mem||[]):[]}catch(e){return []}}
function hasLocal(k){
  if(!isEmpty(get(k)))return true;
  return storeMem().indexOf(k)>-1;
}
window.__cshHasLocal=hasLocal;

/* استرجاع: بيحط السحابي في المحلي بس لو المحلي فاضي. عمره ما يكتب فوق محلي فيه بيانات */
async function restore(){
  var F=await fsApi();if(!F)return {ok:false,why:'signed-out'};
  /* نستنى تحميل المخزن الداخلي قبل ما نحكم إن فيه بيانات ولا لأ */
  try{if(window.CSHStore&&window.CSHStore.hydrate)await window.CSHStore.hydrate()}catch(e){}
  var d=await readDoc();if(!d||!d.stores)return {ok:true,restored:0,empty:true};
  var n=0,skipped=[];
  for(var i=0;i<KEYS.length;i++){
    var k=KEYS[i],pack=d.stores[k];if(!pack||!pack.b64)continue;
    if(hasLocal(k)){skipped.push(k);continue}      /* المحلي فيه بيانات — سيبناها */
    try{var txt=await unz(pack.b64);if(txt&&!isEmpty(txt)){set(k,txt);n++}}catch(e){}
  }
  return {ok:true,restored:n,skipped:skipped};
}

/* رفع: بياخد المحلي كله ويكتبه مرآة */
async function push(){
  if(busy)return {ok:false,why:'busy'};
  busy=true;dirty=false;lastTryAt=Date.now();
  try{
    var F=await fsApi();
    if(!F){
      /* مش مسجّل دخول: قبل كده كان بيرجع في صمت، فالشريط يفضل يقول «بتترفع لوحدها»
         وهي مش بترفع حاجة. دلوقتي بنقولها صريحة ونسجّلها مرة واحدة. */
      lastErr='signed-out';
      if(!window.__cshSignedOutLogged){
        window.__cshSignedOutLogged=true;
        try{ if(window.cshErrLog)window.cshErrLog('sync stopped: signed-out (no coach session on this device)',{}); }catch(_){}
      }
      try{window.dispatchEvent(new Event('csh:sync-state'))}catch(_){}
      return {ok:false,why:'signed-out'};
    }
    var stores={},total=0,skipped=[];
    for(var i=0;i<KEYS.length;i++){
      var k=KEYS[i],v=get(k);
      if(isEmpty(v))continue;
      var b64=await gz(v);
      if(total+b64.length>MAXDOC){skipped.push(k);continue}
      total+=b64.length;stores[k]={b64:b64,len:v.length,at:Date.now()};
    }
    await F.setDoc(F.doc(db,COL,uid),{v:1,at:Date.now(),enc:'gzip-b64',keys:Object.keys(stores),skipped:skipped,stores:stores},{merge:true});
    lastPush=Date.now();lastErr='';fails=0;
    try{window.__cshSignedOutLogged=false}catch(_){}
    try{localStorage.setItem('csh_sync_last_v1',String(lastPush))}catch(e){}
    try{window.dispatchEvent(new Event('csh:sync-state'))}catch(_){}
    return {ok:true,keys:Object.keys(stores),bytes:total,skipped:skipped};
  }catch(e){
    lastErr=String((e&&e.code)||(e&&e.message)||e);
    fails++;
    dirty=true;
    try{
      if(window.cshErrLog)window.cshErrLog('sync push failed: '+lastErr,{keys:Object.keys(stores||{}),bytes:total});
    }catch(_){}
    try{window.dispatchEvent(new Event('csh:sync-state'))}catch(_){}
    return {ok:false,why:lastErr}
  }
  finally{busy=false}
}

async function boot(){
  try{
    var F=await fsApi();
    if(!F){setTimeout(boot,10000);return}
    ready=true;
    var r=await restore();
    await push();                                   /* backfill أول مرة + مرآة دائمة */
    /* إعادة المحاولة لوحدها بتباعد متزايد (20 ثانية → 5 دقايق) لحد ما تنجح،
       بدل ما تستنى كتابة جديدة أو رجوع النت. */
    setInterval(function(){
      if(!dirty)return;
      var wait=Math.min(300000,20000*Math.pow(2,Math.min(fails,4)));
      if(Date.now()-lastTryAt<wait)return;
      push();
    },15000);
    window.CSH_SYNC={push:push,restore:restore,readDoc:readDoc,status:function(){return {uid:uid,ready:ready,lastPush:lastPush,lastErr:lastErr,dirty:!!dirty,busy:!!busy,pending:(lastWrite>lastPush)||!!lastErr}}};
    /* أول ما النت يرجع: ارفع اللي مستني على طول بدل ما نستنى كتابة جديدة */
    addEventListener('online',function(){dirty=true;setTimeout(function(){push()},1500)});
    addEventListener('offline',function(){try{window.dispatchEvent(new Event('csh:sync-state'))}catch(_){}});
  }catch(e){lastErr=String(e&&e.code||e);setTimeout(boot,12000)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,2500)});else setTimeout(boot,2500);
})();

/* ===== بند 3: شبكة أمان للسحب التلقائي — الكابتن مايحتاجش يدوس «سحب سجلاته» =====
   السحب التلقائي الأصلي بيشتغل أول فتح وعند الرجوع للواجهة بعد 10 دقايق.
   دي شبكة أمان كل 30 دقيقة لو الصفحة فضلت مفتوحة، مع احترام وضع عدم الاتصال. */
(function(){
  var LAST = 0, EVERY = 30 * 60 * 1000;
  function links(){ try{ return JSON.parse(localStorage.getItem('csh_online_links_v1') || '{}') || {}; }catch(e){ return {}; } }
  function pullAll(force){
    try{
      if(!window.cshPullClient) return;
      if(!navigator.onLine) return;
      if(!force && document.visibilityState === 'hidden') return;
      var now = Date.now();
      if(!force && now - LAST < EVERY) return;
      var l = links(), ids = Object.keys(l).filter(function(cid){ return l[cid] && l[cid].tid; });
      if(!ids.length) return;
      LAST = now;
      var i = 0;
      (function step(){
        if(i >= ids.length) return;
        var cid = ids[i++];
        try{ Promise.resolve(window.cshPullClient(cid)).catch(function(){}).then(step, step); }
        catch(e){ step(); }
      })();
    }catch(e){}
  }
  setTimeout(function(){ pullAll(true); }, 8000);
  setInterval(function(){ pullAll(false); }, 60000);
  addEventListener('online', function(){ pullAll(true); });
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') pullAll(false); });
})();

/* ===== ملف المتدرب الموحّد — قراءة فقط =====
   بيضيف فوق شاشة «ملف المتدرب» الموجودة (openClientProfile) ملخّص سريع
   (آخر وزن / آخر تمرين / الاشتراك / آخر رسالة) وأقسام: القياسات، السجلات،
   العادات، الصور، المدفوعات. كل قسم بيظهر بس لو عنده بيانات فعلية. */
(function(){
  var MARK = 'cshcf1';
  function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function num(v){ var n = Number(v); return isFinite(n) && v !== '' && v != null ? n : null; }
  function fmt(n){ return n == null ? '' : Number(n).toLocaleString('en-US'); }
  function daysFromNow(dstr){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(dstr || ''))) return null;
    var d = new Date(String(dstr) + 'T00:00:00');
    if(isNaN(d.getTime())) return null;
    var t = new Date(); t.setHours(0,0,0,0);
    return Math.round((d - t) / 86400000);
  }
  function ago(dstr){
    var n = daysFromNow(dstr); if(n === null) return '';
    if(n === 0) return 'النهاردة';
    if(n === -1) return 'امبارح';
    if(n < 0) return 'من ' + Math.abs(n) + ' يوم';
    return 'بعد ' + n + ' يوم';
  }
  function sortDesc(arr, key){
    return arr.slice().sort(function(a,b){ return String((b && b[key]) || '').localeCompare(String((a && a[key]) || '')); });
  }

  function collect(cid){
    var c = jget('csh_clients_v1', []).filter(function(x){ return x && x.id === cid; })[0];
    if(!c) return null;
    var logs = sortDesc(jget('csh_logs_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var meas = sortDesc(jget('csh_measurements_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var habits = sortDesc(jget('csh_habits_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var pays = sortDesc(jget('csh_payments_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var photos = sortDesc(jget('csh_progress_photos_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var links = jget('csh_online_links_v1', {}), tid = links[cid] && links[cid].tid;
    var chat = tid ? jget('csh_chat_' + tid, []) : [];
    var lastMsg = chat.length ? chat[chat.length - 1] : null;
    return { c: c, logs: logs, meas: meas, habits: habits, pays: pays, photos: photos, lastMsg: lastMsg };
  }

  function tile(label, value, sub){
    if(!value) return '';
    return '<div class="cshcf-t"><small>' + esc(label) + '</small><b>' + esc(value) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</div>';
  }

  function section(title, body){
    if(!body) return '';
    return '<article class="cshcf-s"><h4>' + esc(title) + '</h4>' + body + '</article>';
  }

  function html(d){
    var top = '';
    var lw = (d.meas[0] && num(d.meas[0].weight)) || num(d.c.weight);
    if(lw != null) top += tile('آخر وزن', fmt(lw) + ' كجم', d.meas[0] ? d.meas[0].date : 'من ملف المتدرب');
    if(d.logs.length){
      var l = d.logs[0];
      var line = l.exercise || '';
      if(num(l.weight) != null) line += ' — ' + fmt(num(l.weight)) + ' كجم';
      if(num(l.sets) && num(l.reps)) line += ' × ' + num(l.sets) + '×' + num(l.reps);
      top += tile('آخر تمرين', line, (l.date || '') + (ago(l.date) ? ' • ' + ago(l.date) : ''));
    }
    var sub = '';
    if(d.c.membershipStatus || d.c.membershipEnd){
      var left = daysFromNow(d.c.membershipEnd);
      sub = d.c.membershipEnd || d.c.membershipStatus || '';
      if(left != null) sub += (left < 0 ? ' • منتهي من ' + Math.abs(left) + ' يوم' : ' • باقي ' + left + ' يوم');
      if(d.c.membershipType) sub = d.c.membershipType + ' • ' + sub;
      top += tile('الاشتراك', (left != null && left < 0) ? 'منتهي' : (d.c.membershipStatus || 'ساري'), sub);
    }else if(d.pays.length){
      top += tile('الاشتراك', 'آخر دفعة ' + fmt(num(d.pays[0].amount)) + ' جنيه', d.pays[0].date || '');
    }
    if(d.lastMsg){
      var txt = String(d.lastMsg.text || (d.lastMsg.type === 'audio' ? '🎤 رسالة صوتية' : '')).slice(0, 70);
      if(txt) top += tile('آخر رسالة', (d.lastMsg.from === 'coach' ? 'أنت: ' : 'المتدرب: ') + txt, d.lastMsg.createdAt ? new Date(d.lastMsg.createdAt).toLocaleDateString('ar-EG-u-nu-latn') : '');
    }

    var sections = '';
    if(d.meas.length){
      var mh = d.meas.slice(0,3).map(function(m){
        var parts = [];
        [['weight','الوزن'],['waist','الوسط'],['chest','الصدر'],['arm','الذراع'],['thigh','الفخذ']].forEach(function(p){
          if(num(m[p[0]]) != null) parts.push(p[1] + ' ' + fmt(num(m[p[0]])));
        });
        return parts.length ? '<div class="cshcf-r"><span>' + esc(m.date || '') + '</span><b>' + esc(parts.join(' • ')) + '</b></div>' : '';
      }).join('');
      sections += section('القياسات', mh ? '<div class="cshcf-rows">' + mh + '</div>' : '');
    }
    if(d.logs.length){
      sections += section('السجلات', '<div class="cshcf-rows">' + d.logs.slice(0,5).map(function(l){
        var parts = [];
        if(num(l.sets) && num(l.reps)) parts.push(num(l.sets) + '×' + num(l.reps));
        if(num(l.weight) != null) parts.push(fmt(num(l.weight)) + ' كجم');
        return '<div class="cshcf-r"><span>' + esc(l.date || '') + '</span><b>' + esc(l.exercise || '') + '</b><em>' + esc(parts.join(' • ')) + '</em></div>';
      }).join('') + '</div>');
    }
    if(d.habits.length){
      var h = d.habits[0], hp = [];
      if(num(h.water) != null) hp.push('مياه ' + num(h.water) + ' لتر');
      if(num(h.sleep) != null) hp.push('نوم ' + num(h.sleep) + ' س');
      if(h.food) hp.push('أكل ' + ({good:'ملتزم', mid:'متوسط', bad:'ضعيف'}[h.food] || h.food));
      if(hp.length) sections += section('العادات', '<div class="cshcf-r"><span>' + esc(h.date || '') + '</span><b>' + esc(hp.join(' • ')) + '</b></div>');
    }
    if(d.photos.length){
      sections += section('الصور', '<div class="cshcf-r"><b>' + d.photos.length + ' صورة</b><em>' + esc('آخرها ' + (d.photos[0].date || '')) + '</em></div>');
    }
    if(d.pays.length){
      var total = d.pays.reduce(function(n,p){ return n + (num(p.amount) || 0); }, 0);
      sections += section('المدفوعات', '<div class="cshcf-r"><b>الإجمالي ' + fmt(total) + ' جنيه</b><em>' + d.pays.length + ' دفعة</em></div>' +
        '<div class="cshcf-rows">' + d.pays.slice(0,3).map(function(p){
          return '<div class="cshcf-r"><span>' + esc(p.date || '') + '</span><b>' + fmt(num(p.amount)) + ' جنيه</b><em>' + esc(p.method || '') + '</em></div>';
        }).join('') + '</div>');
    }
    if(!top && !sections) return '';
    return '<section class="cshcf" data-mark="' + MARK + '"><div class="cshcf-top">' + top + '</div>' + sections + '</section>';
  }

  var CSS = '.cshcf{margin:0 0 14px;padding:12px;border:1px solid var(--line,#e3d6bd);border-radius:16px;background:var(--panel,#fffdf8)}' +
    '.cshcf-top{display:flex;flex-wrap:wrap;gap:8px}' +
    '.cshcf-t{flex:1 1 150px;min-width:140px;background:#fbf6ea;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}' +
    '.cshcf-t small{color:#8a7b5f;font-size:11px}.cshcf-t b{font-size:13px;color:#3b2f1c;line-height:1.5}.cshcf-t em{font-style:normal;font-size:11px;color:#8a7b5f}' +
    '.cshcf-s{margin-top:10px}.cshcf-s h4{margin:0 0 6px;font-size:12.5px;color:#8a6a2f}' +
    '.cshcf-rows{display:flex;flex-direction:column;gap:4px}' +
    '.cshcf-r{display:flex;gap:8px;align-items:baseline;font-size:12px;padding:3px 0;border-bottom:1px dashed #efe4cf}' +
    '.cshcf-r span{color:#8a7b5f;min-width:74px}.cshcf-r b{color:#3b2f1c;font-weight:600}.cshcf-r em{font-style:normal;color:#8a7b5f;margin-inline-start:auto}';

  function ensureCss(){
    if(document.getElementById('cshcf-css')) return;
    var st = document.createElement('style'); st.id = 'cshcf-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function apply(cid){
    try{
      var root = document.getElementById('clientProfileContent');
      if(!root || !cid) return;
      if(root.querySelector('[data-mark="' + MARK + '"]')) return;
      var d = collect(cid); if(!d) return;
      var h = html(d); if(!h) return;
      ensureCss();
      var wrap = document.createElement('div'); wrap.innerHTML = h;
      root.insertBefore(wrap.firstElementChild, root.firstChild);
    }catch(e){}
  }

  function hook(){
    if(typeof window.openClientProfile !== 'function' || window.openClientProfile.__cshcf) return;
    var orig = window.openClientProfile;
    var w = function(id){
      var r = orig.apply(this, arguments);
      var cid = id || (document.getElementById('profileClient') || {}).value || '';
      [60, 250, 700, 1500].forEach(function(t){ setTimeout(function(){ apply(cid); }, t); });
      return r;
    };
    w.__cshcf = true;
    window.openClientProfile = w;
  }

  setInterval(hook, 1200);
  hook();
  window.__cshClientFile = { apply: apply, collect: collect };
})();

/* ===== ملف المتدرب الموحّد — قراءة فقط =====
   بيضيف فوق شاشة «ملف المتدرب» الموجودة (openClientProfile) ملخّص سريع
   (آخر وزن / آخر تمرين / الاشتراك / آخر رسالة) وأقسام: القياسات، السجلات،
   العادات، الصور، المدفوعات. كل قسم بيظهر بس لو عنده بيانات فعلية. */
(function(){
  var MARK = 'cshcf1';
  function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function num(v){ var n = Number(v); return isFinite(n) && v !== '' && v != null ? n : null; }
  function fmt(n){ return n == null ? '' : Number(n).toLocaleString('en-US'); }
  function daysFromNow(dstr){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(dstr || ''))) return null;
    var d = new Date(String(dstr) + 'T00:00:00');
    if(isNaN(d.getTime())) return null;
    var t = new Date(); t.setHours(0,0,0,0);
    return Math.round((d - t) / 86400000);
  }
  function ago(dstr){
    var n = daysFromNow(dstr); if(n === null) return '';
    if(n === 0) return 'النهاردة';
    if(n === -1) return 'امبارح';
    if(n < 0) return 'من ' + Math.abs(n) + ' يوم';
    return 'بعد ' + n + ' يوم';
  }
  function sortDesc(arr, key){
    return arr.slice().sort(function(a,b){ return String((b && b[key]) || '').localeCompare(String((a && a[key]) || '')); });
  }

  function collect(cid){
    var c = jget('csh_clients_v1', []).filter(function(x){ return x && x.id === cid; })[0];
    if(!c) return null;
    var logs = sortDesc(jget('csh_logs_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var meas = sortDesc(jget('csh_measurements_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var habits = sortDesc(jget('csh_habits_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var pays = sortDesc(jget('csh_payments_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var photos = sortDesc(jget('csh_progress_photos_v1', []).filter(function(x){ return x && x.clientId === cid; }), 'date');
    var links = jget('csh_online_links_v1', {}), tid = links[cid] && links[cid].tid;
    var chat = tid ? jget('csh_chat_' + tid, []) : [];
    var lastMsg = chat.length ? chat[chat.length - 1] : null;
    return { c: c, logs: logs, meas: meas, habits: habits, pays: pays, photos: photos, lastMsg: lastMsg };
  }

  function tile(label, value, sub){
    if(!value) return '';
    return '<div class="cshcf-t"><small>' + esc(label) + '</small><b>' + esc(value) + '</b>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</div>';
  }

  function section(title, body){
    if(!body) return '';
    return '<article class="cshcf-s"><h4>' + esc(title) + '</h4>' + body + '</article>';
  }

  function html(d){
    var top = '';
    var lw = (d.meas[0] && num(d.meas[0].weight)) || num(d.c.weight);
    if(lw != null) top += tile('آخر وزن', fmt(lw) + ' كجم', d.meas[0] ? d.meas[0].date : 'من ملف المتدرب');
    if(d.logs.length){
      var l = d.logs[0];
      var line = l.exercise || '';
      if(num(l.weight) != null) line += ' — ' + fmt(num(l.weight)) + ' كجم';
      if(num(l.sets) && num(l.reps)) line += ' × ' + num(l.sets) + '×' + num(l.reps);
      top += tile('آخر تمرين', line, (l.date || '') + (ago(l.date) ? ' • ' + ago(l.date) : ''));
    }
    var sub = '';
    if(d.c.membershipStatus || d.c.membershipEnd){
      var left = daysFromNow(d.c.membershipEnd);
      sub = d.c.membershipEnd || d.c.membershipStatus || '';
      if(left != null) sub += (left < 0 ? ' • منتهي من ' + Math.abs(left) + ' يوم' : ' • باقي ' + left + ' يوم');
      if(d.c.membershipType) sub = d.c.membershipType + ' • ' + sub;
      top += tile('الاشتراك', (left != null && left < 0) ? 'منتهي' : (d.c.membershipStatus || 'ساري'), sub);
    }else if(d.pays.length){
      top += tile('الاشتراك', 'آخر دفعة ' + fmt(num(d.pays[0].amount)) + ' جنيه', d.pays[0].date || '');
    }
    if(d.lastMsg){
      var txt = String(d.lastMsg.text || (d.lastMsg.type === 'audio' ? '🎤 رسالة صوتية' : '')).slice(0, 70);
      if(txt) top += tile('آخر رسالة', (d.lastMsg.from === 'coach' ? 'أنت: ' : 'المتدرب: ') + txt, d.lastMsg.createdAt ? new Date(d.lastMsg.createdAt).toLocaleDateString('ar-EG-u-nu-latn') : '');
    }

    var sections = '';
    if(d.meas.length){
      var mh = d.meas.slice(0,3).map(function(m){
        var parts = [];
        [['weight','الوزن'],['waist','الوسط'],['chest','الصدر'],['arm','الذراع'],['thigh','الفخذ']].forEach(function(p){
          if(num(m[p[0]]) != null) parts.push(p[1] + ' ' + fmt(num(m[p[0]])));
        });
        return parts.length ? '<div class="cshcf-r"><span>' + esc(m.date || '') + '</span><b>' + esc(parts.join(' • ')) + '</b></div>' : '';
      }).join('');
      sections += section('القياسات', mh ? '<div class="cshcf-rows">' + mh + '</div>' : '');
    }
    if(d.logs.length){
      sections += section('السجلات', '<div class="cshcf-rows">' + d.logs.slice(0,5).map(function(l){
        var parts = [];
        if(num(l.sets) && num(l.reps)) parts.push(num(l.sets) + '×' + num(l.reps));
        if(num(l.weight) != null) parts.push(fmt(num(l.weight)) + ' كجم');
        return '<div class="cshcf-r"><span>' + esc(l.date || '') + '</span><b>' + esc(l.exercise || '') + '</b><em>' + esc(parts.join(' • ')) + '</em></div>';
      }).join('') + '</div>');
    }
    if(d.habits.length){
      var h = d.habits[0], hp = [];
      if(num(h.water) != null) hp.push('مياه ' + num(h.water) + ' لتر');
      if(num(h.sleep) != null) hp.push('نوم ' + num(h.sleep) + ' س');
      if(h.food) hp.push('أكل ' + ({good:'ملتزم', mid:'متوسط', bad:'ضعيف'}[h.food] || h.food));
      if(hp.length) sections += section('العادات', '<div class="cshcf-r"><span>' + esc(h.date || '') + '</span><b>' + esc(hp.join(' • ')) + '</b></div>');
    }
    if(d.photos.length){
      sections += section('الصور', '<div class="cshcf-r"><b>' + d.photos.length + ' صورة</b><em>' + esc('آخرها ' + (d.photos[0].date || '')) + '</em></div>');
    }
    if(d.pays.length){
      var total = d.pays.reduce(function(n,p){ return n + (num(p.amount) || 0); }, 0);
      sections += section('المدفوعات', '<div class="cshcf-r"><b>الإجمالي ' + fmt(total) + ' جنيه</b><em>' + d.pays.length + ' دفعة</em></div>' +
        '<div class="cshcf-rows">' + d.pays.slice(0,3).map(function(p){
          return '<div class="cshcf-r"><span>' + esc(p.date || '') + '</span><b>' + fmt(num(p.amount)) + ' جنيه</b><em>' + esc(p.method || '') + '</em></div>';
        }).join('') + '</div>');
    }
    if(!top && !sections) return '';
    return '<section class="cshcf" data-mark="' + MARK + '"><div class="cshcf-top">' + top + '</div>' + sections + '</section>';
  }

  var CSS = '.cshcf{margin:0 0 14px;padding:12px;border:1px solid var(--line,#e3d6bd);border-radius:16px;background:var(--panel,#fffdf8)}' +
    '.cshcf-top{display:flex;flex-wrap:wrap;gap:8px}' +
    '.cshcf-t{flex:1 1 150px;min-width:140px;background:#fbf6ea;border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}' +
    '.cshcf-t small{color:#8a7b5f;font-size:11px}.cshcf-t b{font-size:13px;color:#3b2f1c;line-height:1.5}.cshcf-t em{font-style:normal;font-size:11px;color:#8a7b5f}' +
    '.cshcf-s{margin-top:10px}.cshcf-s h4{margin:0 0 6px;font-size:12.5px;color:#8a6a2f}' +
    '.cshcf-rows{display:flex;flex-direction:column;gap:4px}' +
    '.cshcf-r{display:flex;gap:8px;align-items:baseline;font-size:12px;padding:3px 0;border-bottom:1px dashed #efe4cf}' +
    '.cshcf-r span{color:#8a7b5f;min-width:74px}.cshcf-r b{color:#3b2f1c;font-weight:600}.cshcf-r em{font-style:normal;color:#8a7b5f;margin-inline-start:auto}';

  function ensureCss(){
    if(document.getElementById('cshcf-css')) return;
    var st = document.createElement('style'); st.id = 'cshcf-css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function apply(cid){
    try{
      var root = document.getElementById('clientProfileContent');
      if(!root || !cid) return;
      if(root.querySelector('[data-mark="' + MARK + '"]')) return;
      var d = collect(cid); if(!d) return;
      var h = html(d); if(!h) return;
      ensureCss();
      var wrap = document.createElement('div'); wrap.innerHTML = h;
      root.insertBefore(wrap.firstElementChild, root.firstChild);
    }catch(e){}
  }

  function hook(){
    if(typeof window.openClientProfile !== 'function' || window.openClientProfile.__cshcf) return;
    var orig = window.openClientProfile;
    var w = function(id){
      var r = orig.apply(this, arguments);
      var cid = id || (document.getElementById('profileClient') || {}).value || '';
      [60, 250, 700, 1500].forEach(function(t){ setTimeout(function(){ apply(cid); }, t); });
      return r;
    };
    w.__cshcf = true;
    window.openClientProfile = w;
  }

  /* الشاشة بتترسم من جديد بعد الفتح، فبنعيد التركيب لو الملخص اتشال */
  setInterval(function(){
    try{
      var root = document.getElementById('clientProfileContent');
      if(!root || root.offsetParent === null) return;
      if(root.querySelector('[data-mark="' + MARK + '"]')) return;
      var cid = (document.getElementById('profileClient') || {}).value || '';
      if(cid) apply(cid);
    }catch(e){}
  }, 1500);
  setInterval(hook, 1200);
  hook();
  window.__cshClientFile = { apply: apply, collect: collect };
})();
