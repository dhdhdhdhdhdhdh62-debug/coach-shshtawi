/* مين غايب — كل متدرب بقاله ٣ أيام مافتحش تطبيق المتدرب، مع رسالة واتساب جاهزة باسمه.
   منين بتيجي الأرقام:
   ١) «آخر فتح للتطبيق»: تطبيق المتدرب بيرفع /plan للعامل csh-push كل مرة يتفتح، ومعاه openedAt.
      الكابتن بيقراها من /coach/plans بتوكنه (الكاش ٢٠ دقيقة عشان ما نضربش العامل كل شوية).
   ٢) «آخر تمرين»: من نفس الخطة، ولو مش موجود من السجل اللي التطبيق بيسحبه من السحابة.
   اللي اشتراكه خلص مابيتحسبش غايب. واللي مش مربوط بالتطبيق بيتعدّ لوحده تحت.
   كل حاجة هنا قراءة وعرض بس — مفيش أي إرسال تلقائي لحد. */
(function(){
'use strict';
var W='https://csh-push.cshcoach.workers.dev';
var GAP=3, CACHE='csh_plans_cache_v1', CACHE_MS=20*60000;
var $=function(id){return document.getElementById(id)};
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
var LRM='\u200E';
function ar(n){return LRM+Number(n||0).toLocaleString('en-US')}
function first(n){return String(n||'').trim().split(/\s+/)[0]||''}
function phoneOf(c){
  var p=(c&&(c.phone||c.whatsapp||c.contact||c.mobile||c.tel))||'';
  p=String(p).replace(/[^\d+]/g,'');
  if(p.indexOf('+')===0)return p.slice(1);
  if(p.indexOf('00')===0)return p.slice(2);
  if(/^01\d{9}$/.test(p))return '2'+p;
  return p.replace(/\D/g,'');
}
function clients(){
  try{ if(typeof window.loadClients==='function'){var a=window.loadClients();if(Array.isArray(a))return a} }catch(e){}
  var b=jget('csh_clients_v1',[]);return Array.isArray(b)?b:[];
}
function links(){return jget('csh_online_links_v1',{})||{}}
function cache(){return jget(CACHE,null)}
function planMap(){var c=cache();return (c&&c.map)||{}}
function plansAt(){var c=cache();return Number((c&&c.at)||0)}

/* توكن الكابتن — نفس الجلسة اللي التطبيق فاتحها، مفيش أي سر جديد */
function coachToken(){
  return new Promise(function(res){
    var S=window.__cshS;
    if(!S||!S.auth||!S.auth.currentUser)return res('');
    try{
      S.auth.currentUser.getIdToken().then(function(t){res(t||'')},function(){res('')});
    }catch(e){res('')}
  });
}
var pulling=null;
function pull(force){
  if(pulling)return pulling;
  if(!force&&Date.now()-plansAt()<CACHE_MS)return Promise.resolve(planMap());
  pulling=coachToken().then(function(tk){
    if(!tk)return planMap();
    return fetch(W+'/coach/plans',{headers:{authorization:'Bearer '+tk},cache:'no-store'}).then(function(r){
      if(!r.ok)return planMap();
      return r.json().then(function(j){
        var map={};(j&&j.plans||[]).forEach(function(p){if(p&&p.tid)map[p.tid]=p});
        jset(CACHE,{at:Date.now(),map:map});
        return map;
      });
    },function(){return planMap()});
  },function(){return planMap()}).then(function(m){pulling=null;return m},function(){pulling=null;return planMap()});
  return pulling;
}

/* ===== قراءة مباشرة من Firestore لكل متدرب مربوط =====
   ليه؟ لأن بيانات /plan بتيجي من جهاز المتدرب وقت ما يفتح التطبيق بس، فممكن تبقى ناقصة أو قديمة.
   هنا بنقرا ملف المتدرب وسجلاته من السحابة بتوكن الكابتن: أيام التمرين الأسبوع ده، آخر تمرين، والوزن.
   الكاش ساعة، والسحب بيحصل لما الكابتن يفتح الصفحة أو يدوس تحديث — مش على طول. */
var FSKEY='csh_fs_trainees_v1', FS_MS=60*60000;
function fsCache(){return jget(FSKEY,null)}
function fsMap(){var c=fsCache();return (c&&c.map)||{}}
function fsAt(){var c=fsCache();return Number((c&&c.at)||0)}
function weekStartYmd(){
  var p;
  try{
    var o={};new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});
    p=[o.year,o.month,o.day];
  }catch(e){var d=new Date();p=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')]}
  var u=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
  u.setUTCDate(u.getUTCDate()-((u.getUTCDay()+1)%7));
  return u.toISOString().slice(0,10);
}
var fsPulling=null;
function pullFirestore(force){
  if(fsPulling)return fsPulling;
  if(!force&&Date.now()-fsAt()<FS_MS)return Promise.resolve(fsMap());
  var S=window.__cshS;
  if(!S||!S.api||!S.user||!S.db)return Promise.resolve(fsMap());
  var L=links(),tids=[];
  Object.keys(L).forEach(function(cid){var t=L[cid]&&L[cid].tid;if(t)tids.push(t)});
  if(!tids.length)return Promise.resolve(fsMap());
  var api=S.api,db=S.db;
  fsPulling=Promise.all(tids.slice(0,60).map(function(tid){
    var rec={tid:tid,name:'',end:'',planned:0,done:0,lastLog:'',dw:null,wnow:null};
    return api.getDoc(api.doc(db,'trainees',tid)).then(function(s){
      if(s.exists()){
        var d=s.data()||{};
        rec.name=String(d.name||'');
        rec.end=String((d.sub&&d.sub.end)||'');
        var days=(d.program&&Array.isArray(d.program.days))?d.program.days:[];
        rec.planned=days.length;
        if(!rec.planned&&Array.isArray(d.reminderDays))rec.planned=d.reminderDays.length;
      }
      return api.getDocs(api.query(api.collection(db,'trainees',tid,'logs'),api.orderBy('createdAt','desc'),api.limit(30)));
    }).then(function(sn){
      var ws=weekStartYmd(),set={},bodies=[],last='';
      sn.forEach(function(x){
        var o=x.data()||{},v=o.createdAt,ms=v&&v.toMillis?v.toMillis():(typeof v==='number'?v:0);
        var dt=String(o.date||'');
        if(!last){
          if(/^\d{4}-\d{2}-\d{2}$/.test(dt))last=dt;
          else if(ms)last=new Date(ms).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
        }
        if(o.kind==='workout'&&/^\d{4}-\d{2}-\d{2}$/.test(dt)&&dt>=ws)set[dt]=1;
        if(o.kind==='body'&&Number(o.weight)>0&&ms)bodies.push({ms:ms,w:Number(o.weight)});
      });
      rec.lastLog=last;rec.done=Object.keys(set).length;
      if(bodies.length){
        bodies.sort(function(a,b){return b.ms-a.ms});
        rec.wnow=bodies[0].w;
        var prev=null,i;
        for(i=1;i<bodies.length;i++){if(bodies[0].ms-bodies[i].ms>=5*864e5){prev=bodies[i];break}}
        if(!prev){var old=bodies[bodies.length-1];if(bodies[0].ms-old.ms>=5*864e5)prev=old}
        if(prev)rec.dw=Math.round((rec.wnow-prev.w)*10)/10;
      }
      return rec;
    }).catch(function(){return null});
  })).then(function(list){
    var map={};list.forEach(function(r){if(r&&r.tid)map[r.tid]=r});
    jset(FSKEY,{at:Date.now(),map:map});
    fsPulling=null;
    return map;
  },function(){fsPulling=null;return fsMap()});
  return fsPulling;
}

function daysFromMs(ms){if(!ms)return null;var n=Math.floor((Date.now()-Number(ms))/864e5);return isFinite(n)?n:null}
function daysFromYmd(s){
  s=String(s||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;
  var t=new Date();t.setHours(12,0,0,0);
  var d=new Date(s+'T12:00:00');
  if(isNaN(d.getTime()))return null;
  /* موجب = التاريخ لسه جاي، سالب = عدّى */
  return Math.round((d-t)/864e5);
}
function agoYmd(s){var d=daysFromYmd(s);return d===null?null:-d}
function stateOf(c){
  var L=links(),P=planMap(),link=L[c.id]||{},p=link.tid?P[link.tid]:null;
  var local=jget('csh_needs_lastseen_v1',{})||{};
  var oa=daysFromMs(p&&p.openedAt);
  var ll=p?agoYmd(p.lastLog):null;
  var lo=agoYmd(local[c.id]);
  var fs=link.tid?fsMap()[link.tid]:null;
  var fl=fs?agoYmd(fs.lastLog):null;
  var gap=null,src='';
  [[oa,'open'],[ll,'log'],[lo,'log'],[fl,'log']].forEach(function(x){
    var g=x[0];if(g===null||g===undefined)return;
    if(gap===null||g<gap){gap=g;src=x[1]}
  });
  return {id:c.id,name:c.name||'متدرب',phone:phoneOf(c),tid:(link&&link.tid)||'',linked:!!(link&&link.tid),
          gap:gap,src:src,opened:oa,end:(p&&p.end)||c.membershipEnd||''};
}
function collect(){
  var rows=[],unlinked=0,noSignal=0;
  clients().forEach(function(c){
    if(!c||!c.id||c.deleted||c.archived)return;
    var s=stateOf(c);
    if(!s.linked){unlinked++;return}
    var left=daysFromYmd(s.end);
    if(left!==null&&left<0)return;            /* الاشتراك خلص: مش غياب */
    if(s.gap===null){noSignal++;return}
    if(s.gap<GAP)return;
    rows.push(s);
  });
  rows.sort(function(a,b){return b.gap-a.gap});
  return {rows:rows,unlinked:unlinked,noSignal:noSignal};
}
function msgFor(r){
  var why=(r.src==='open')?('بقالك '+r.gap+' يوم مفتحتش التطبيق'):('بقالك '+r.gap+' يوم من غير تمرين');
  return 'أهلاً '+first(r.name)+' 👋 وحشتنا — '+why+'. '
   +'لو في حاجة موقفاك أو مش عارف تكمل منين، قوللي وأنا أظبطلك البرنامج. مستنيك 💪\n— كابتن ششتاوي';
}
function rowHtml(r){
  var when=r.gap+' يوم '+(r.src==='open'?'من غير ما يفتح التطبيق':'من غير تمرين');
  return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;border:1px solid var(--line,#e6d8c3);border-radius:12px;padding:9px 11px;flex-wrap:wrap">'
   +'<div style="min-width:0"><b style="font-size:14.5px">'+esc(r.name)+'</b>'
   +'<div class="muted" style="font-size:12px;margin-top:2px">'+esc(when)+(r.opened===null?'':' · آخر فتح')+'</div></div>'
   +'<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span class="tag">'+ar(r.gap)+' يوم</span>'
   +(r.phone?'<button class="btn primary" data-wa="'+esc(r.id)+'" style="font-size:13px;padding:6px 12px">💬 رسالة</button>'
           :'<span class="tag" style="background:#7a2e00;color:#fff">الرقم ناقص في ملفه</span>')
   +'</div></div>';
}
function render(){
  var host=$('followupHost');if(!host)return;
  var o=collect(),rows=o.rows;
  var html='<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h3 style="margin:0">🚨 مين غايب</h3><span class="tag">'+ar(rows.length)+' متدرب</span></div>'
   +'<div class="muted" style="font-size:12.5px;margin:6px 0 10px">كل متدرب بقاله '+GAP+' أيام من غير تمرين أو من غير ما يفتح التطبيق — الأطول غياب الأول. زرار «رسالة» بيفتح واتساب برسالة جاهزة باسمه.</div>';
  if(!rows.length){
    html+='<div class="empty">تمام 👌 مفيش حد غايب '+GAP+' أيام.</div>';
  }else{
    html+='<div style="display:flex;flex-direction:column;gap:7px">'+rows.map(rowHtml).join('')+'</div>';
  }
  var notes=[];
  if(o.unlinked)notes.push(ar(o.unlinked)+' متدرب مش مربوط بالتطبيق أصلاً');
  if(o.noSignal)notes.push(ar(o.noSignal)+' لسه ماتفتحش عندهم بيانات');
  if(notes.length)html+='<div class="muted" style="font-size:12px;margin-top:10px">'+notes.join(' · ')+'.</div>';
  html+='</div>';
  host.innerHTML=html;
  host.onclick=function(e){
    var b=e.target.closest?e.target.closest('[data-wa]'):null;if(!b)return;
    var id=b.getAttribute('data-wa');
    var r=collect().rows.filter(function(x){return String(x.id)===String(id)})[0];
    if(!r)return;
    if(!r.phone)return say('الرقم ناقص في ملف المتدرب — ضيفه من ملفه الأول');
    window.open('https://wa.me/'+r.phone+'?text='+encodeURIComponent(msgFor(r)),'_blank','noopener');
  };
}
window.renderFollowup=render;

/* كارت مختصر في الرئيسية */
function renderHome(){
  var home=$('page-home');if(!home)return;
  var o=collect(),rows=o.rows;
  var box=$('cshAbsentCard');
  var sig=JSON.stringify(rows.map(function(r){return r.id+':'+r.gap}))+'|'+o.unlinked+'|'+(function(){try{return sessionStorage.getItem('cshAbsentOpen')||'0'}catch(e){return '0'}})();
  if(!box){
    box=document.createElement('article');box.className='home-panel';box.id='cshAbsentCard';
    var ref=$('cshNeeds');
    if(ref&&ref.parentNode)ref.parentNode.insertBefore(box,ref.nextSibling);
    else home.insertBefore(box,home.children[1]||null);
  }
  if(box.dataset.sig===sig)return;
  box.dataset.sig=sig;
  var open=false;try{open=sessionStorage.getItem('cshAbsentOpen')==='1'}catch(e){}
  var head='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h3 style="margin:0">🚨 مين غايب</h3><span class="tag">'+ar(rows.length)+' متدرب</span></div>';
  if(!rows.length){
    box.innerHTML=head+'<div class="empty">تمام 👌 مفيش حد غايب '+GAP+' أيام.</div>';
    return;
  }
  head+='<button class="btn primary" type="button" data-tgl="1" style="width:100%;margin-top:8px;font-size:13px;padding:8px 12px">'
   +(open?'اقفل القائمة ▲':('اعرض الـ'+rows.length+' كلهم ▼'))+'</button>';
  var body='';
  if(open)body='<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">'+rows.map(rowHtml).join('')+'</div>';
  box.innerHTML=head+body;
  box.onclick=function(e){
    var t=e.target.closest?e.target.closest('[data-tgl]'):null;
    if(t){
      try{var now=sessionStorage.getItem('cshAbsentOpen')==='1';sessionStorage.setItem('cshAbsentOpen',now?'0':'1')}catch(err){}
      box.dataset.sig='';renderHome();return;
    }
    var b=e.target.closest?e.target.closest('[data-wa]'):null;if(!b)return;
    var r=rows.filter(function(x){return String(x.id)===String(b.getAttribute('data-wa'))})[0];
    if(!r)return;if(!r.phone)return say('الرقم ناقص في ملف المتدرب — ضيفه من ملفه الأول');
    window.open('https://wa.me/'+r.phone+'?text='+encodeURIComponent(msgFor(r)),'_blank','noopener');
  };
}

/* تحميل أول مرة: نعرض اللي عندنا، وبعدين نسحب آخر فتح للتطبيق من العامل */
function refreshViews(){
  try{renderHome()}catch(e){}
  try{var p=$('page-followup');if(p&&!p.classList.contains('hidden'))render()}catch(e){}
  try{var w=$('page-weekly');if(w&&!w.classList.contains('hidden')&&window.CSH_WEEKLY)window.CSH_WEEKLY.render()}catch(e){}
}
function boot(){
  refreshViews();
  pull(false).then(refreshViews);
  /* جلسة الكابتن بتجهز بعد تحميل الصفحة — بنستناها قبل ما نسحب من السحابة */
  (function tick(n){
    var S=window.__cshS;
    if(S&&S.api&&S.user){ pullFirestore(false).then(refreshViews); return }
    if(n>75)return;
    setTimeout(function(){tick(n+1)},800);
  })(0);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setInterval(function(){try{renderHome()}catch(e){}},8000);
setInterval(function(){pull(true).then(function(){try{renderHome()}catch(e){}})},5*60000);
setTimeout(function(){try{var p=$('page-followup');if(p&&!p.classList.contains('hidden'))render()}catch(e){}},1500);
document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('[data-page="followup"]'):null;
  if(b)setTimeout(function(){pull(false).then(render)},250);
});

/* لوحة الأرقام ملف مستقل — بنحمّله من هنا عشان ما نلمسش index.html */
(function(){
  if(document.getElementById('cshNumbersScript'))return;
  var s=document.createElement('script');s.id='cshNumbersScript';s.src='js/csh-numbers-v1.js?v=2';
  s.onerror=function(){console.warn('numbers script failed')};
  document.head.appendChild(s);
})();

window.CSH_ABSENT={list:collect,render:render,pull:pull,planMap:planMap,plansAt:plansAt,GAP:GAP,stateOf:stateOf,daysFromYmd:daysFromYmd,
  pullFirestore:pullFirestore,fsMap:fsMap,fsAt:fsAt,weekStartYmd:weekStartYmd};
})();
