/* لوحة الكابتن: طلبات التسجيل الجديدة + الإحالات + التجديدات القريبة.
   ملف مستقل، مابيغيّرش أي حاجة موجودة، وبيرسم نفسه فوق الرئيسية. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var AR=function(n){return Number(n||0).toLocaleString('ar-EG-u-nu-latn')};
var GIFT={'شهري':1,'ربع سنوي':2,'نصف سنوي':3,'سنوي':6};
function ago(t){var d=Date.now()-Number(t||0);if(!t)return '';var m=Math.round(d/60000);
 if(m<60)return m<=1?'دلوقتي':AR(m)+' دقيقة';var h=Math.round(m/60);if(h<24)return AR(h)+' ساعة';return AR(Math.round(h/24))+' يوم'}
function waNum(p){var x=String(p||'').replace(/[^\d]/g,'');if(x.indexOf('00')===0)x=x.slice(2);if(x.length===11&&x.charAt(0)==='0')x='20'+x.slice(1);return x}
function waLink(p,t){return 'https://wa.me/'+waNum(p)+'?text='+encodeURIComponent(t)}
function mount(){
 var h=$('cshNewJoins');if(h)return h;
 var sec=$('page-home');if(!sec)return null;
 h=document.createElement('div');h.id='cshNewJoins';h.className='home-panel';
 h.style.cssText='margin:0 0 14px;padding:14px';
 sec.insertBefore(h,sec.firstChild);
 return h;
}
function shell(title,sub,badge){
 return '<div class="home-panel-head" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">'
  +'<div><h3 style="margin:0">'+title+(badge?' <span style="display:inline-block;min-width:20px;padding:0 7px;border-radius:99px;background:#e2b04e;color:#1a1405;font-weight:800;font-size:13px;text-align:center">'+AR(badge)+'</span>':'')+'</h3>'
  +'<p style="margin:4px 0 0;opacity:.75;font-size:13px">'+sub+'</p></div>'
  +'<button class="btn" type="button" id="cshNJGo">المتدربين ↗</button></div>';
}
function render(list,msg){
 last={list:list,msg:msg};
 var h=mount();if(!h)return;
 /* نفس الطلبات بتيجي من Firestore أكتر من مرة، وكل مرة كنا بنعيد بناء الكارت
    كله — ده كان بيحرّك الصفحة. بنقارن البصمة ونطلع لو مفيش تغيير حقيقي. */
 var sig=null;
 try{ sig=JSON.stringify([msg||'',(list||[]).map(function(r){return [r.id,r.name,r.phone,r.plan,r.goal,r.daysPerWeek,r.ref]}),Math.floor(Date.now()/60000)]); }catch(e){}
 if(sig&&h.getAttribute('data-njsig')===sig) return;
 if(sig) h.setAttribute('data-njsig',sig);
 if(msg){h.innerHTML=shell('📝 طلبات جديدة','متدربين سجّلوا من رابط التسجيل',0)+'<div class="muted" style="margin-top:8px">'+E(msg)+'</div>';bind(h);return}
 list=list||[];
 if(!list.length){
  h.innerHTML=shell('📝 طلبات جديدة','مفيش طلبات جديدة دلوقتي',0);
  bind(h);return;
 }
 var html=shell('📝 طلبات جديدة','متدربين سجّلوا من رابط التسجيل — كلّمهم على الواتساب قبل ما الطلب يبرد',list.length);
 list.slice(0,6).forEach(function(r){
  var bits=[r.phone||'',r.plan||'',r.goal||'',r.daysPerWeek?AR(r.daysPerWeek)+' أيام':''].filter(Boolean).join(' • ');
  html+='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 0;border-top:1px solid rgba(226,176,78,.22)">'
   +'<div style="min-width:0"><b style="display:block">'+E(r.name||'متدرب')+(r.ref?' <span title="جاي بكود إحالة">🎁</span>':'')+'</b>'
   +'<small style="opacity:.75">'+E(bits)+(r.createdAt?' • '+ago(r.createdAt):'')+'</small></div>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
   +'<a class="btn primary" target="_blank" rel="noopener" href="'+E(waLink(r.phone,'أهلًا '+String(r.name||'').split(' ')[0]+' 👋 وصلني تسجيلك، خليني أقولك الخطوات الجاية.'))+'">واتساب</a>'
   +'<button class="btn" type="button" data-nj="'+E(r.id)+'">عرض</button></div></div>';
 });
 if(list.length>6)html+='<div class="muted" style="margin-top:8px">وفيه '+AR(list.length-6)+' طلب كمان في صفحة المتدربين.</div>';
 h.innerHTML=html;bind(h);
}
function bind(h){
 var g=$('cshNJGo');if(g)g.onclick=function(){try{window.go('clients')}catch(e){}};
 h.querySelectorAll('[data-nj]').forEach(function(b){b.onclick=function(){try{window.go('clients')}catch(e){}}});
}
var sub=null,tries=0,last=null;
function ensure(){if(!$('page-home'))return;if(!$('cshNewJoins')){var h=mount();if(h&&last)render(last.list,last.msg)}if(!$('cshRefs')&&lastRef!==null)refRender(lastRef);if(!$('cshRenew')&&lastRen!==null)renRender(lastRen)}
setInterval(ensure,1500);
function subscribe(S){
 if(sub)return;
 try{
  sub=S.api.onSnapshot(S.api.collection(S.db,'joinRequests'),function(snap){
   var list=snap.docs.map(function(d){var o=d.data()||{};o.id=d.id;return o})
    .filter(function(r){return r.status!=='imported'})
    .sort(function(a,b){return Number(b.createdAt||0)-Number(a.createdAt||0)});
   render(list);
  },function(err){console.warn('joinRequests',err&&err.code)});
 }catch(e){console.warn('joinRequests',e)}
 loadRefs(S);
}
function boot(){
 var S=window.__cshS;
 if(S&&S.db&&S.api&&S.user){subscribe(S);return}
 if(tries===0){render(null,'بنجهّز طلبات المتدربين… لو مظهرتش، سجّل دخول الكابتن من القايمة.');if(lastRef===null)refRender([]);if(lastRen===null)renRender(renRows())}
 if(++tries<50){setTimeout(boot,800);return}
 render(null,'سجّل دخول الكابتن من القايمة عشان تظهر طلبات المتدربين هنا.');
}
/* ===== الإحالات ===== */
var refLoaded=false,lastRef=null;
function refBlock(){
 var h=$('cshRefs');if(h)return h;
 var sec=$('page-home');if(!sec)return null;
 h=document.createElement('div');h.id='cshRefs';h.className='home-panel';
 h.style.cssText='margin:0 0 14px;padding:14px';
 var a=$('cshNewJoins');
 if(a&&a.parentNode===sec&&a.nextSibling)sec.insertBefore(h,a.nextSibling);else sec.insertBefore(h,sec.firstChild);
 return h;
}
function refRender(rows){
 lastRef=rows||[];
 var h=refBlock();if(!h)return;
 var tot=lastRef.reduce(function(n,r){return n+r.months},0);
 var html='<details'+(lastRef.length?'':' open')+'><summary style="cursor:pointer;font-weight:800;font-size:15px">🎁 الإحالات'+(lastRef.length?' <span style="display:inline-block;min-width:20px;padding:0 7px;border-radius:99px;background:#e2b04e;color:#1a1405;font-weight:800;font-size:13px;text-align:center">'+AR(tot)+' شهر</span>':'')+'</summary>';
 if(!lastRef.length){h.innerHTML=html+'<div class="muted" style="margin-top:8px">مفيش إحالات مسجلة لسه. لما متدرب يجي بكود صاحب، الإحالة بتتسجل تلقائي وقت ما تضيفه من صفحة المتدربين.</div></details>';return}
 var givenTot=lastRef.reduce(function(n,r){return n+(r.given||0)},0);
 html+='<div class="muted" style="margin:6px 0 8px;font-size:13px">'+AR(lastRef.length)+' متدرب جابوا إحالات — '+AR(givenTot)+' شهر اتضافت'+(tot>givenTot?' و'+AR(tot-givenTot)+' مستحق لما يتأكد الدفع':'')+'. الشهور بتتضاف لوحدها من «طلبات»، واللي هنا للقراءة بس.</div>';
 lastRef.forEach(function(r){
  html+='<div style="padding:8px 0;border-top:1px solid rgba(226,176,78,.22)"><div style="display:flex;justify-content:space-between;gap:8px"><b>'+E(r.name)+'</b><small>'+AR(r.count)+' إحالة • '+AR(r.months)+' شهر</small></div>'
   +'<small style="opacity:.75">'+r.list.map(function(x){var m=Number(x.months)||GIFT[x.plan]||0;return E(x.name||'')+(x.plan?' — '+E(x.plan):'')+(m?' ('+AR(m)+' شهر'+(x.status==='given'?' ✓':' — مستحق')+')':'')+(x.at?' — '+new Date(x.at).toLocaleDateString('ar-EG-u-nu-latn'):'')}).join(' · ')+'</small></div>';
 });
 h.innerHTML=html+'</details>';
}
function loadRefs(S){
 if(refLoaded)return;refLoaded=true;
 try{
  S.api.getDocs(S.api.collection(S.db,'trainees')).then(function(snap){
   var rows=[];
   snap.docs.forEach(function(d){
    var o=d.data()||{};var list=Array.isArray(o.referrals)?o.referrals.filter(Boolean):[];
    if(!list.length)return;
    var mo=function(x){return Number(x.months)||GIFT[x.plan]||0};
    var months=list.reduce(function(n,x){return n+mo(x)},0);
    var given=list.filter(function(x){return x.status==='given'}).reduce(function(n,x){return n+mo(x)},0);
    rows.push({name:o.name||('متدرب '+String(d.id).slice(0,5)),count:list.length,months:months,given:given,list:list});
   });
   rows.sort(function(a,b){return b.months-a.months});
   refRender(rows);
  },function(e){refLoaded=false;console.warn('referrals',e&&e.code)});
 }catch(e){console.warn('referrals',e)}
}
/* ===== التجديدات ===== */
var lastRen=null;
function renBlock(){
 var h=$('cshRenew');if(h)return h;
 var sec=$('page-home');if(!sec)return null;
 h=document.createElement('div');h.id='cshRenew';h.className='home-panel';
 h.style.cssText='margin:0 0 14px;padding:14px';
 var a=$('cshRefs')||$('cshNewJoins');
 if(a&&a.parentNode===sec&&a.nextSibling)sec.insertBefore(h,a.nextSibling);else sec.insertBefore(h,sec.firstChild);
 return h;
}
function renRows(){
 var list=[];try{list=JSON.parse(localStorage.getItem('csh_clients_v1')||'[]')||[]}catch(e){list=[]}
 var out=[],now=new Date();now.setHours(0,0,0,0);
 list.forEach(function(c){
  var e=String(c&&c.membershipEnd||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return;
  if(String(c.membershipStatus||'')==='منتهي')return;
  var d=new Date(e+'T00:00:00');if(isNaN(d.getTime()))return;
  var days=Math.round((d.getTime()-now.getTime())/86400000);
  if(days>7)return;
  out.push({name:c.name||'متدرب',days:days,end:e,phone:c.phone||c.contact||c.whats||c.mobile||''});
 });
 out.sort(function(a,b){return a.days-b.days});
 return out;
}
function renRender(rows){
 lastRen=rows||[];
 var h=renBlock();if(!h)return;
 var html='<details'+(lastRen.length?' open':'')+'><summary style="cursor:pointer;font-weight:800;font-size:15px">⏳ التجديد بعد 7 أيام'+(lastRen.length?' <span style="display:inline-block;min-width:20px;padding:0 7px;border-radius:99px;background:#e2b04e;color:#1a1405;font-weight:800;font-size:13px;text-align:center">'+AR(lastRen.length)+'</span>':'')+'</summary>';
 if(!lastRen.length){h.innerHTML=html+'<div class="muted" style="margin-top:8px">مفيش اشتراكات هتخلص خلال 7 أيام. البيانات من ملفات المتدربين المحفوظة على الجهاز ده.</div></details>';return}
 html+='<div class="muted" style="margin:6px 0 8px;font-size:13px">من ملفات المتدربين على الجهاز ده — ابعت التذكير بضغطة.</div>';
 lastRen.forEach(function(r){
  var when=r.days<0?('متأخر '+AR(-r.days)+' يوم'):(r.days===0?'بينتهي النهارده':('باقي '+AR(r.days)+' يوم'));
  html+='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-top:1px solid rgba(226,176,78,.22)"><div><b>'+E(r.name)+'</b><small style="display:block;opacity:.75">'+E(when)+' • '+E(r.end)+'</small></div>'
   +(r.phone?'<a class="btn primary" target="_blank" rel="noopener" href="'+E(waLink(r.phone,'أهلًا '+String(r.name).split(' ')[0]+' 👋 باقي أسبوع على اشتراكك، نجدده؟'))+'">تذكير واتساب</a>':'<small style="opacity:.6">مفيش رقم في الملف</small>')+'</div>';
 });
 h.innerHTML=html+'</details>';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
