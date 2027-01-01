/* نقطة «فيه جديد» على مكان الإشعار جوه تطبيق الكابتن.
   الفكرة: الإشعار اللي بييجي والتطبيق مقفول بيصوّت (شغل السيرفس وركر).
   وانت جوه التطبيق مفيش صوت — بس نقطة حمرا على الزرار اللي ليه علاقة بالإشعار،
   وبتختفي أول ما تفتحه. مفيش نقطة من غير سبب: بتيجي من الإشعار نفسه أو من عدّاد الجديد. */
(function(){
'use strict';
var ID='cshDotCss';
var TARGETS=[
  {key:'req',  sel:'nav button[onclick*="requests.html"]'},
  {key:'bell', sel:'.hdr-hit[aria-label="التنبيهات"]'},
  {key:'chat', sel:'.hdr-hit[aria-label="التواصل"]'}
];

function css(){
  if(document.getElementById(ID))return;
  var s=document.createElement('style');s.id=ID;
  s.textContent=
   '.csh-dot{position:absolute;top:5px;left:5px;width:10px;height:10px;border-radius:50%;'
  +'background:#e0483c;box-shadow:0 0 0 2px #fff,0 1px 3px rgba(0,0,0,.35);z-index:9;pointer-events:none}'
  +'.csh-dot::after{content:"";position:absolute;inset:-4px;border-radius:50%;'
  +'border:2px solid #e0483c;opacity:.35;animation:cshDotPulse 1.6s ease-out infinite}'
  +'@keyframes cshDotPulse{0%{transform:scale(.6);opacity:.45}100%{transform:scale(1.5);opacity:0}}';
  document.head.appendChild(s);
}
function seenN(key){ try{ return Number(localStorage.getItem('csh_dot_n_'+key)||0) }catch(e){ return 0 } }
function seenAt(key){ try{ return Number(localStorage.getItem('csh_dot_at_'+key)||0) }catch(e){ return 0 } }
function markSeen(key,n){ try{ localStorage.setItem('csh_dot_n_'+key,String(Number(n)||0)); localStorage.setItem('csh_dot_at_'+key,String(Date.now())); }catch(e){} }

function elOf(key){
  for(var i=0;i<TARGETS.length;i++){ if(TARGETS[i].key===key){ return document.querySelector(TARGETS[i].sel); } }
  return null;
}
function setDot(key,on){
  var el=elOf(key); if(!el) return;
  var d=el.querySelector(':scope > .csh-dot');
  if(on){
    if(d) return;
    var st=getComputedStyle(el);
    if(st.position==='static'){ el.style.position='relative'; }
    css();
    d=document.createElement('span'); d.className='csh-dot'; d.setAttribute('aria-label','فيه جديد');
    el.appendChild(d);
  }else if(d){ d.remove(); }
}
/* الإشعار بيقول مكانه في اللينك: طلبات / تواصل / غير كده التنبيهات */
function keyOfUrl(u){
  var s=String(u||'').toLowerCase();
  if(s.indexOf('request')>-1) return 'req';
  if(s.indexOf('chat')>-1 || s.indexOf('communication')>-1) return 'chat';
  if(s.indexOf('trainee')>-1) return 'req';
  return 'bell';
}
function mark(key){
  if(!key) return;
  try{ setDot(key,true) }catch(e){}
  try{ if(window.CSHNotifyCard && window.CSHNotifyCard.paint) window.CSHNotifyCard.paint(); }catch(e){}
}
/* عدّاد «الجديد» اللي التطبيق نفسه بيحسبه (دخول/طلبات/مزامنة) — نقطة على «طلبات» */
function tick(){
  try{
    var n=0;
    if(typeof totalNew==='function') n=Number(totalNew())||0;
    if(n>seenN('req')) setDot('req',true);
    else setDot('req',false);
  }catch(e){}
}
/* فتح الزرار = شفت الجديد، النقطة تختفي */
document.addEventListener('click',function(ev){
  var t=ev.target; if(!t||!t.closest) return;
  for(var i=0;i<TARGETS.length;i++){
    var el=elOf(TARGETS[i].key);
    if(el && (el===t || el.contains(t))){
      markSeen(TARGETS[i].key, TARGETS[i].key==='req' ? (typeof totalNew==='function'?Number(totalNew())||0:0) : 0);
      setDot(TARGETS[i].key,false);
    }
  }
},true);

/* رسالة من السيرفس وركر وقت وصول إشعار والتطبيق مفتوح: نقطة بس، من غير صوت */
try{
  if(navigator.serviceWorker && navigator.serviceWorker.addEventListener){
    navigator.serviceWorker.addEventListener('message',function(ev){
      var d=ev && ev.data; if(!d || d.type!=='csh-push') return;
      mark(keyOfUrl(d.url));
    });
  }
}catch(e){}

function boot(){ css(); tick(); setInterval(tick,15000); }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSHDot={mark:mark,keyOfUrl:keyOfUrl};
})();
