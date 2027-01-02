/* ==== csh-back.js ==== */
/* زرار ✕ للنوافذ + زرار الرجوع يقفل النافذة أو يرجع للرئيسية بدل ما يخرج */
(function(){
function cshEscH(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
'use strict';
const SEL='#cshAudioPanel,#cshSafetyPanel,#cshAiModal,.csh-modal,#cshFeaturesModal,#cshHistoryModal,#cshPkgSheet,#cshRenewSheet,#cshSocialOv,#encModal,#hx2Modal,#lmSheetHost>*,#moreSheet,#onlineSheet,#cshB4Sheet,#cshObSheet,.rate-ov,#cshPrintSheet';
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
setInterval(addX,300);
/* الرجوع */
const coach=()=>typeof window.go==='function'&&!!document.getElementById('page-home');
const arm=()=>{if(!(history.state&&history.state.cshBack))try{history.pushState({csh:1,cshBack:1},'')}catch(e){}};
addEventListener('pointerdown',arm,true);
/* الرجوع من صفحة جوه تاب بيرجع للتاب بتاعها، مش للرئيسية */
const PARENT={saved:'builder','client-profile':'clients',dashboard:'progress',intelligence:'progress',
  followup:'home','client-portal':'clients','trainee':'clients','archive':'home',loadmgmt:'membership',
  beforeafter:'progress',trprog:'progress',reviews:'home',weekly:'home',numbers:'home'};
const visPage=()=>{const s=document.querySelector('main > section:not(.hidden)');return s&&s.id&&s.id.indexOf('page-')===0?s.id.slice(5):''};
function stepBack(){
  const cur=visPage(), p=PARENT[cur];
  if(!p||!document.getElementById('page-'+p))return false;
  try{window.go(p)}catch(e){return false}
  try{scrollTo(0,0)}catch(e){}
  return true;
}
let warned=0;
addEventListener('popstate',e=>{
  const top=open().pop();
  if(top){e.stopImmediatePropagation();close(top);arm();return}
  if(coach()){
    const h=document.getElementById('page-home');
    if(h.classList.contains('hidden')){ if(stepBack()){arm();return} window.go('home');scrollTo(0,0);arm();return }
  }else{
    const p=document.getElementById('prog');
    if(p&&p.classList.contains('hidden')){setTimeout(arm,0);return}
  }
  if(Date.now()-warned>4000){warned=Date.now();const t=document.createElement('div');t.textContent='دوس رجوع تاني للخروج';t.style.cssText='position:fixed;bottom:110px;left:50%;transform:translateX(-50%);z-index:2147483000;background:#3b2108;color:#fff;padding:10px 18px;border-radius:999px;font:14px Cairo,sans-serif;white-space:nowrap';document.body.appendChild(t);setTimeout(()=>t.remove(),2500)}
});
})();


/* ==== csh-coach-queue-v1.js ==== */
/* طابور المتدربين في تطبيق الكوتش — بعد ما تسجّل حصة متدرب، التطبيق يفتح اللي بعده.
   بيشتغل على بيانات التطبيق نفسها: قائمة #logClient، وحصص النهارده في #homeToday. */
(function(){
'use strict';
function listOf(){
  var sel=document.getElementById('logClient');
  if(!sel)return [];
  return Array.prototype.slice.call(sel.options||[]).filter(function(o){return o.value});
}
function todayNames(){
  var box=document.getElementById('homeToday');
  if(!box)return [];
  return Array.prototype.slice.call(box.querySelectorAll('.home-item')).map(function(x){
    return (x.textContent||'').replace(/\s+/g,' ').trim();
  }).filter(Boolean);
}
function pickNext(list,curId,names){
  if(!list||!list.length)return null;
  var pool=list;
  if(names&&names.length){
    var m=list.filter(function(o){
      var t=(o.textContent||'').replace(/\s+/g,' ').trim();
      if(!t)return false;
      return names.some(function(n){return n.indexOf(t)>=0||t.indexOf(n)>=0});
    });
    if(m.length)pool=m;
  }
  var i=-1;
  for(var k=0;k<pool.length;k++){if(String(pool[k].value)===String(curId)){i=k;break}}
  if(i<0)return pool[0]||null;
  return pool[i+1]||null;
}
function say(t){try{if(window.say)window.say(t);else if(window.toast)window.toast(t)}catch(e){}}
function openLogFor(opt){
  var sel=document.getElementById('logClient');
  if(!sel||!opt)return;
  sel.value=opt.value;
  try{if(sel.dispatchEvent)sel.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}
  try{if(window.renderLogExerciseOptions)window.renderLogExerciseOptions()}catch(e){}
  ['logWeight','logNotes','logSets','logReps'].forEach(function(id){
    var x=document.getElementById(id);
    if(!x)return;
    if(id==='logSets')x.value='3';
    else if(id==='logReps')x.value='10';
    else if(id==='logWeight')x.value='0';
    else x.value='';
  });
  try{sel.focus()}catch(e){}
  try{if(sel.scrollIntoView)sel.scrollIntoView({block:'center'})}catch(e){}
}
function wire(){
  if(!window.saveTrainingLog||window.saveTrainingLog.__cshQueue)return !!window.saveTrainingLog;
  var orig=window.saveTrainingLog;
  var wrapped=function(){
    var sel=document.getElementById('logClient');
    var cur=sel&&sel.value;
    var r=orig.apply(this,arguments);
    setTimeout(function(){
      var next=pickNext(listOf(),cur,todayNames());
      if(!next){
        say('خلصت متدربين النهارده ✓');
        try{if(window.go)window.go('clients')}catch(e){}
        return;
      }
      openLogFor(next);
      say('التالي: '+((next.textContent||'').replace(/\s+/g,' ').trim()));
    },700);
    return r;
  };
  wrapped.__cshQueue=1;
  window.saveTrainingLog=wrapped;
  return true;
}
if(window.__cshQueueTest){window.__cshQueuePick=pickNext;return}
function boot(){
  if(!wire()){var n=0,iv=setInterval(function(){if(wire()||++n>80)clearInterval(iv)},250)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


/* ==== csh-followup-board-v1.js ==== */
/* لوحة المتابعة الأسبوعية: مين تمرّن ومين لأ، ونسبة الالتزام، والمتغيب من 7 أيام فوق */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var FIX='csh_fixture_board_v1';
/* كاش نتيجة السحابة: نفس الحساب بالحرف، بس مش بنقرا كل حصص كل متدرب في كل فتحة.
   30 دقيقة صلاحية، وبعدها بنجيب في الخلفية ونعيد الرسم. */
var CACHE='csh_board_cache_v2', TTL=30*60*1000;
function cached(){try{var o=JSON.parse(localStorage.getItem(CACHE)||'null');return (o&&Array.isArray(o.rows)&&o.rows.length)?o:null}catch(e){return null}}
function saveCache(rows){try{localStorage.setItem(CACHE,JSON.stringify({at:Date.now(),rows:rows}))}catch(e){}}
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
function dayOf(v){
 if(v==null)return null;
 try{
  if(typeof v==='number')return new Date(v<1e12?v*1000:v);
  if(v&&typeof v.toDate==='function')return v.toDate();
  if(v&&v.seconds)return new Date(v.seconds*1000);
  var d=new Date(v);return isNaN(d)?null:d;
 }catch(e){return null}
}
function logDate(l){
 var keys=['date','day','ts','createdAt','when','at','updatedAt'];
 for(var i=0;i<keys.length;i++){var d=dayOf(l[keys[i]]);if(d)return d}
 return null;
}
/* نفس المسار الحقيقي: Firestore. لو مرفوض أو فاضي، نرجع لبيانات تجريبية محلية فقط */
function realData(){
 return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js').then(function(app){
  return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js').then(function(Fs){
   var a=app.getApp(),db=(window.cshDb?window.cshDb(Fs,a):Fs.getFirestore(a));
   return Fs.getDocs(Fs.collection(db,'trainees')).then(function(snap){
    var out=[];snap.forEach(function(doc){var c=doc.data()||{};
     if(c.hidden===true)return;                          /* حساب محذوف */
     var nm=c.name||c.contact||doc.id;
     if(isTestName(nm))return;                           /* صف اختبار — مش بنقرا سجله أصلاً */
     out.push({id:doc.id,name:nm,phone:(c.contact||c.phone||'')})});
    return Promise.all(out.map(function(c){
     return Fs.getDocs(Fs.collection(db,'trainees',c.id,'logs')).then(function(ls){
      var dates=[];ls.forEach(function(l){var d=logDate(l.data()||{});if(d)dates.push(d)});
      return {id:c.id,name:c.name,phone:c.phone||'',dates:dates};
     }).catch(function(){return {id:c.id,name:c.name,dates:[]}});
    }));
   });
  });
 }).catch(function(){return null});
}
function fixture(){
 try{var f=JSON.parse(localStorage.getItem(FIX)||'null');if(f&&f.length)return Promise.resolve(f)}catch(e){}
 return Promise.resolve(null);
}
function weekStart(){var d=new Date();var wd=(d.getDay()+1)%7;d.setHours(0,0,0,0);d.setDate(d.getDate()-wd);return d}
/* صف اختبار؟ نفس قاعدة junkName + أي اسم فيه علامة اختبار */
var TESTRE=/اختبار|تجرب|امسح|test/i;
function isTestName(n){return junkName(n)||TESTRE.test(String(n==null?'':n))}
function junkName(n){
 var t=String(n==null?'':n).trim();
 if(!t)return true;
 if(/^https?:\/\//i.test(t)||/^www\./i.test(t))return true;
 if(t.replace(/[\s.\-_*·…]+/g,'').length===0)return true;
 return false;
}
function score(c){
 var now=new Date(),ws=weekStart();
 var dates=(c.dates||[]).map(function(x){return (x&&typeof x.getTime==='function')?x:dayOf(x)}).filter(Boolean).sort(function(a,b){return b-a});
 var thisWeek=dates.filter(function(d){return d>=ws}).length;
 var last=dates[0]||null;
 var days=last?Math.floor((now-last)/86400000):null;
 return {name:c.name,phone:c.phone||'',thisWeek:thisWeek,last:last,days:days,absent:days===null?true:days>=7};
}
function msgFor(name,days){
 if(days===''||days==null)return 'أهلاً '+name+'، لسه ما بدأتش تمرين معانا. تحب نظبط أول أسبوع ونبدأ؟';
 return 'أهلاً '+name+'، بقالك '+days+' يوم ما تمرنتش. إيه الأخبار؟ لو حابب نرجع نظبط التمرين من جديد قولي وأنا أرتّبهولك.';
}
function waLink(phone,txt){
 var d=String(phone||'').replace(/[^0-9]/g,'');
 if(d.indexOf('00')===0)d=d.slice(2);
 if(d.indexOf('20')!==0){if(d.charAt(0)==='0')d='20'+d.slice(1)}
 return 'https://wa.me/'+d+'?text='+encodeURIComponent(txt);
}
/* نفس الرقم بعد تنضيفه = نفس الشخص. الأحدث نشاطاً (أحدث حصة) هو اللي يفضل.
   اللي ملوش رقم مابيتشالش ومابيتدمجش. */
function phoneKey(p){return String(p==null?'':p).replace(/\D/g,'')}
function newestDate(r){
 var best=0,ds=(r&&r.dates)||[];
 for(var i=0;i<ds.length;i++){var d=dayOf(ds[i]);if(d&&d.getTime()>best)best=d.getTime()}
 return best;
}
function dedupeByPhone(rows){
 var byKey={},noPhone=[],out=[],dropped=[];
 rows.forEach(function(r){
  var k=phoneKey(r&&r.phone);
  if(!k){noPhone.push(r);return}
  var cur=byKey[k];
  if(!cur){byKey[k]=r;return}
  if(newestDate(r)>newestDate(cur)){dropped.push(cur.name);byKey[k]=r}
  else dropped.push(r.name);
 });
 Object.keys(byKey).forEach(function(k){out.push(byKey[k])});
 window.cshBoardDedup={dropped:dropped,groups:Object.keys(byKey).length};
 return out.concat(noPhone);
}
/* دمج بالاسم للحسابات اللي ملهاش رقم: نفس الاسم بعد تنضيف المسافات = شخص واحد.
   لو أي واحد فيهم عنده رقم → مفيش دمج (الرقم بيفصل). الاسم الفاضي أو الرموز بس يفضل زي ما هو. */
function cleanName(n){return String(n==null?'':n).replace(/\s+/g,' ').trim()}
function dedupeByName(rows){
 var groups={},out=[],dropped=[];
 rows.forEach(function(r){
  var nm=cleanName(r&&r.name);
  if(!nm||!/[\u0621-\u064Aa-zA-Z0-9]/.test(nm)){out.push(r);return}
  (groups[nm]=groups[nm]||[]).push(r);
 });
 Object.keys(groups).forEach(function(k){
  var g=groups[k];
  if(g.length===1){out.push(g[0]);return}
  var anyPhone=g.some(function(r){return phoneKey(r.phone).length>0});
  if(anyPhone){g.forEach(function(r){out.push(r)});return}
  var best=g[0];
  g.forEach(function(r){if(newestDate(r)>newestDate(best))best=r});
  out.push(best);
  g.forEach(function(r){if(r!==best)dropped.push(k)});
 });
 window.cshBoardNameDedup={dropped:dropped};
 return out;
}
function render(host,rows,isFix){
 rows=(rows||[]).filter(function(r){return r&&!isTestName(r.name)});
 rows=dedupeByPhone(rows);
 rows=dedupeByName(rows);
 rows=rows.map(score).sort(function(a,b){
  if(a.absent!==b.absent)return a.absent?-1:1;
  if(a.thisWeek!==b.thisWeek)return a.thisWeek-b.thisWeek;
  return (b.days||999)-(a.days||999);
 });
 var trained=rows.filter(function(r){return r.thisWeek>0}).length;
 var absentN=rows.filter(function(r){return r.absent&&!junkName(r.name)}).length;
 var open=false;try{open=localStorage.getItem('csh_board_open')==='1'}catch(e){}
 host.innerHTML='<button type="button" id="cshBoardHead" aria-expanded="'+(open?'true':'false')+'" style="width:100%;display:flex;align-items:center;gap:8px;padding:12px 14px;background:transparent;border:0;cursor:pointer;font:800 15px Cairo,system-ui;color:inherit;text-align:start">'
  +'<span>📊 لوحة المتابعة الأسبوعية</span>'
  +(absentN?'<span style="display:inline-block;min-width:22px;padding:1px 8px;border-radius:99px;background:#b3261e;color:#fff;font-weight:800;text-align:center;font-size:12px">'+absentN+'</span>':'<span style="font:600 12px Cairo,system-ui;color:#7a6a55">مفيش حد متغيب</span>')
  +'<span id="cshBoardChev" style="margin-inline-start:auto;font-size:13px;color:#7a6a55">'+(open?'▲':'▼')+'</span></button>'
  +'<div id="cshBoardBody"'+(open?'':' style="display:none"')+'>'
  +'<div class="muted" style="font-size:12.5px;margin-bottom:8px">'
  +'<div class="muted" style="font-size:12.5px;margin-bottom:8px">'+(isFix?'بيانات تجريبية للعرض':'من السجلات المسجلة')+' · '
  +rows.length+' متدرب · تمرّن هذا الأسبوع '+trained+' · متغيب '+rows.filter(function(r){return r.absent&&!junkName(r.name)}).length+'</div>'
  +(rows.length?rows.map(function(r){
    var pct=r.thisWeek>=3?100:Math.round(r.thisWeek/3*100);
    var jn=junkName(r.name);
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #0002;padding:7px 0">'
     +'<div><b style="word-break:break-all">'+cshEscH(r.name)+'</b>'+(jn?' <span style="background:#0002;color:#333;border-radius:99px;padding:1px 8px;font-size:11.5px">بيانات ناقصة</span>':(r.absent?' <span style="background:#b3261e;color:#fff;border-radius:99px;padding:1px 8px;font-size:11.5px">متغيب '+(r.days===null?'من الأول':r.days+' يوم')+'</span>':''))
     +'<div class="muted" style="font-size:12.5px">'+(r.last?'آخر تمرين: '+r.last.toLocaleDateString('ar-EG-u-nu-latn'):'مفيش سجل')+'</div></div>'
     +(r.absent&&!jn?('<div style="margin-top:4px">'+(r.phone?'<button type="button" class="btn" data-msg="'+encodeURIComponent(r.name)+'" data-days="'+(r.days===null?'':r.days)+'" data-ph="'+encodeURIComponent(r.phone)+'" style="padding:5px 12px;font-size:12.5px">جهّز رسالة</button>':'<span class="muted" style="font-size:12px">مفيش رقم على الملف</span>')+'</div>'):'')
     +'<div style="min-width:96px;text-align:left"><b>'+r.thisWeek+'</b> <span class="muted" style="font-size:12px">/ 3 هذا الأسبوع</span>'
     +'<div style="background:#0001;border-radius:4px;height:7px;margin-top:4px"><div style="width:'+pct+'%;height:7px;border-radius:4px;background:'+(r.absent?'#b3261e':'#2e7d32')+'"></div></div></div></div>';
   }).join(''):'<div class="muted">مفيش متدربين لسه.</div>')
  +'</div>';
 var hd=host.querySelector('#cshBoardHead'),bd=host.querySelector('#cshBoardBody'),cv=host.querySelector('#cshBoardChev');
 if(hd&&bd)hd.onclick=function(){var o=bd.style.display==='none';bd.style.display=o?'':'none';cv.textContent=o?'▲':'▼';hd.setAttribute('aria-expanded',o?'true':'false');try{localStorage.setItem('csh_board_open',o?'1':'0')}catch(e){}};
 [].forEach.call(host.querySelectorAll('[data-msg]'),function(b){
  b.onclick=function(){
   var nm=decodeURIComponent(b.getAttribute('data-msg')),d=b.getAttribute('data-days'),ph=decodeURIComponent(b.getAttribute('data-ph')||'');
   var txt=msgFor(nm,d);
   var box=host.querySelector('#cshMsgBox');
   if(!box){box=document.createElement('div');box.id='cshMsgBox';box.className='panel';box.style.cssText='margin:10px 0;padding:12px';host.appendChild(box)}
   var wa=waLink(ph,txt);
   box.innerHTML='<div style="font-weight:800;margin-bottom:6px">رسالة جاهزة لـ '+nm+'</div>'
    +'<div id="cshMsgText" style="background:#fff;border:1px solid #0002;border-radius:10px;padding:10px;font-size:15px;line-height:1.8">'+txt+'</div>'
    +'<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">'
    +'<a href="'+wa+'" target="_blank" rel="noopener" class="btn" style="padding:9px 14px;font-size:14px;text-decoration:none;display:inline-block">افتح واتساب</a>'
    +'<button type="button" class="btn" id="cshCopy" style="padding:9px 14px;font-size:14px">انسخ النص</button>'
    +'<button type="button" class="btn" id="cshMsgClose" style="padding:9px 14px;font-size:14px">إغلاق</button></div>'
    +'<div class="muted" style="font-size:12.5px;margin-top:6px">انت اللي بتبعت — مفيش حاجة بتتبعت لوحدها.</div>';
   box.scrollIntoView({block:'center'});
   box.querySelector('#cshMsgClose').onclick=function(){box.remove()};
   box.querySelector('#cshCopy').onclick=function(){try{navigator.clipboard.writeText(txt);say('اتنسخت')}catch(e){say('انسخها من فوق')}};
  };
 });
}
function mount(){
 var host=document.querySelector('#page-home #chHome')||document.getElementById('page-home');
 if(!host||$('cshFollowBoard'))return;
 var hh=0;
 try{[].forEach.call(document.querySelectorAll('body *'),function(e){var st=getComputedStyle(e),r=e.getBoundingClientRect();
  if((st.position==='fixed'||st.position==='sticky')&&r.top<=4&&r.height>24&&r.height<180&&st.visibility!=='hidden'&&st.display!=='none'){if(r.height>hh)hh=r.height}})}catch(e){}
 if(!hh||hh<24||hh>180)hh=56;
 var box=document.createElement('div');box.id='cshFollowBoard';box.className='panel';box.style.cssText='margin:'+(Math.round(hh)+10)+'px 0 12px;scroll-margin-top:'+(Math.round(hh)+10)+'px';
 host.insertBefore(box,host.firstChild);
 box.innerHTML='<div class="muted">بحسب اللوحة…</div>';
 var c=cached();
 if(c){
  try{render(box,c.rows,false)}catch(e){}
  if(Date.now()-(Number(c.at)||0)<TTL)return;   /* الكاش لسه طازة — مفيش قراءات */
 }
 realData().then(function(rows){
  if(rows&&rows.length){saveCache(rows);render(box,rows,false);return}
  if(c)return;                                   /* كاش قديم أحسن من مفيش */
  fixture().then(function(f){render(box,f||[],!!f)});
 }).catch(function(){if(c)return;fixture().then(function(f){render(box,f||[],!!f)})});
}
function boot(){mount();setTimeout(mount,1500);setInterval(mount,4000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


/* ==== csh-shell-v1.js ==== */
/* قشرة التطبيق: خمس أبواب، وكل شاشة ليها باب */
(function(){
'use strict';
var DOORS=[
 {k:'home',t:'الرئيسية',screens:['home']},
 {k:'clients',t:'المتدربين',screens:['clients','client-profile','trprog','communication','weights']},
 {k:'programs',t:'البرامج',screens:['builder','saved','library','methods','intelligence','loadmgmt']},
 {k:'nutrition',t:'التغذية',screens:['nutrition']},
 {k:'more',t:'المزيد',screens:['schedule','membership','trials','followup','guide','trainee','client-portal']}
];
var ICO={home:'🏠',clients:'👥',programs:'📋',nutrition:'🍽',more:'☰'};
var TITLES={home:'الرئيسية',clients:'ملفات المتدربين','client-profile':'ملف المتدرب',progress:'تقدم المتدرب',trprog:'تطور المتدرب',weights:'الأوزان',loadmgmt:'إدارة الحمل',dashboard:'تقدم المتدرب — القياسات',communication:'التواصل',
 builder:'اعمل برنامج',saved:'برامجي',library:'مكتبة التمارين',methods:'طرق التدريب',intelligence:'تحليل البرنامج',
 nutrition:'التغذية',schedule:'الجدول الأسبوعي',membership:'الحضور والفلوس',trials:'التجريبيين واللينكات',followup:'مين غايب',guide:'دليل الاستخدام',trainee:'وضع المتدرب','client-portal':'مساحتي التدريبية'};
var KEY='cshDoorV1';
function doorOf(p){for(var i=0;i<DOORS.length;i++){if(DOORS[i].screens.indexOf(p)>=0)return DOORS[i]}return null}
function curPage(){
 var pages=document.querySelectorAll('[id^="page-"]');
 for(var i=0;i<pages.length;i++){var e=pages[i];if(!e.classList.contains('hidden')&&e.offsetParent!==null)return e.id.replace('page-','')}
 return null;
}
function style(){
 if(document.getElementById('cshShellCss'))return;
 var st=document.createElement('style');st.id='cshShellCss';
 st.textContent='nav.nav button.nav-primary:before{display:none!important}'
  +'nav.nav button.nav-primary .csh-dico{font-size:17px;line-height:1;display:block}'
  +'nav.nav button.nav-primary .csh-dlbl{display:block;font-size:10.5px;line-height:1.15}';
 document.head.appendChild(st);
}
function buildNav(){
 style();
 var nav=document.querySelector('nav.nav');if(!nav)return false;
 var p=curPage()||'home',d=doorOf(p)||DOORS[0];
 nav.innerHTML=DOORS.map(function(x){
  var act=x.k===d.k?' active':'';
  return '<button type="button" data-door="'+x.k+'" class="nav-primary'+act+'" onclick="CSH_SHELL.door(\''+x.k+'\')"><span class="csh-dico">'+(ICO[x.k]||'•')+'</span><span class="csh-dlbl">'+x.t+'</span></button>';
 }).join('');
 return true;
}
function strip(){
 var p=curPage();if(!p)return;var d=doorOf(p);if(!d)return;
 var host=document.getElementById('page-'+p);if(!host)return;
 var old=document.getElementById('cshDoorStrip');if(old)old.remove();
 if(d.screens.length<2)return;
 var bar=document.createElement('div');bar.id='cshDoorStrip';
 bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px;padding:8px;background:#00000008;border:1px solid #0001;border-radius:12px';
 bar.innerHTML=d.screens.map(function(s){
  var on=s===p;
  return '<button type="button" onclick="go(\''+s+'\')" style="flex:1 1 auto;min-width:96px;padding:8px 10px;border-radius:10px;border:1px solid '+(on?'transparent':'#0002')+';background:'+(on?'#e2b04e':'#fff')+';color:'+(on?'#1a1305':'#3b2108')+';font-weight:800;font-size:13px;cursor:pointer;white-space:nowrap">'+(TITLES[s]||s)+'</button>';
 }).join('');
 host.insertBefore(bar,host.firstChild);
}
var S=window.CSH_SHELL={};
S.door=function(k){
 var d=DOORS.filter(function(x){return x.k===k})[0];if(!d)return;
 try{localStorage.setItem(KEY,k)}catch(e){console.error("[csh]",e)}
 var p=curPage();
 if(!d.screens.some(function(s){return s===p})){try{go(d.screens[0])}catch(e){console.error("[csh]",e)}}
 buildNav();setTimeout(strip,60);
};
S.doorOf=doorOf;S.curPage=curPage;
function boot(){
 if(!buildNav()){setTimeout(boot,600);return}
 try{var saved=localStorage.getItem(KEY);if(saved&&curPage()==='home'){var d=DOORS.filter(function(x){return x.k===saved})[0];if(d&&d.k!=='home'){/* keep home on load */}}}catch(e){console.error("[csh]",e)}
 strip();
 var g=window.go;
 if(typeof g==='function'&&!g.__cshShell){
  var w=function(){var r=g.apply(this,arguments);setTimeout(function(){buildNav();strip()},50);return r};
  w.__cshShell=1;window.go=w;
 }
 setInterval(function(){var n=document.querySelector('nav.nav');if(n&&!n.querySelector('[data-door]'))buildNav();strip()},2500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

/* المرحلة 3: تحميل تابين صفحة المتدرب */
(function(){try{
  if(document.getElementById('cshClientTabsJs'))return;
  var cs=document.currentScript&&document.currentScript.src;
  var u=cs?cs.replace(/[^\/]*$/,'')+'csh-client-tabs-v1.js?v=1':'js/csh-client-tabs-v1.js?v=1';
  var s=document.createElement('script');s.id='cshClientTabsJs';s.src=u;document.head.appendChild(s);
}catch(e){console.error("[csh]",e)}})();
})();

