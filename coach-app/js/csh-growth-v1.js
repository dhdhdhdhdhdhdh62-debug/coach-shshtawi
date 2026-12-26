/* لوحة الكابتن: طلبات التسجيل الجديدة + الإحالات + التجديدات القريبة.
   ملف مستقل، مابيغيّرش أي حاجة موجودة، وبيرسم نفسه فوق الرئيسية. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var AR=function(n){return Number(n||0).toLocaleString('ar-EG')};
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
function ensure(){if(!$('page-home'))return;if(!$('cshNewJoins')){var h=mount();if(h&&last)render(last.list,last.msg)}}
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
}
function boot(){
 var S=window.__cshS;
 if(S&&S.db&&S.api&&S.user){subscribe(S);return}
 if(tries===0)render(null,'بنجهّز طلبات المتدربين… لو مظهرتش، سجّل دخول الكابتن من القايمة.');
 if(++tries<50){setTimeout(boot,800);return}
 render(null,'سجّل دخول الكابتن من القايمة عشان تظهر طلبات المتدربين هنا.');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
