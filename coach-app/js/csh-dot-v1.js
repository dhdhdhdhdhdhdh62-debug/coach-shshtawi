/* نقطة «فيه جديد» على مكان الإشعار جوه تطبيق الكابتن.
   الفكرة: الإشعار اللي بييجي والتطبيق مقفول بيصوّت (شغل السيرفس وركر).
   وانت جوه التطبيق مفيش صوت — بس نقطة حمرا على الزرار اللي ليه علاقة بالإشعار،
   وبتختفي أول ما تفتحه. مفيش نقطة من غير سبب: بتيجي من الإشعار نفسه أو من عدّاد الجديد.
   النقطة بتتحط كلاس على الزرار نفسه (مش عنصر جواه) لأن شريط التنقل بيتبني من جديد. */
(function(){
'use strict';
var ID='cshDotCss';
var want={req:false, bell:false, chat:false};

function css(){
  if(document.getElementById(ID))return;
  var s=document.createElement('style');s.id=ID;
  s.textContent=
   '.csh-dot-on{position:relative!important}'
  +'.csh-dot-on::after{content:"";position:absolute;top:3px;left:4px;width:10px;height:10px;border-radius:50%;'
  +'background:#e0483c;box-shadow:0 0 0 2px #fff,0 1px 3px rgba(0,0,0,.35);z-index:9;pointer-events:none}'
  +'.csh-dot-on::before{content:"";position:absolute;top:1px;left:2px;width:14px;height:14px;border-radius:50%;'
  +'border:2px solid #e0483c;opacity:.4;z-index:8;pointer-events:none;animation:cshDotPulse 1.6s ease-out infinite}'
  +'@keyframes cshDotPulse{0%{transform:scale(.55);opacity:.5}100%{transform:scale(1.6);opacity:0}}';
  document.head.appendChild(s);
}
function seenN(key){ try{ return Number(localStorage.getItem('csh_dot_n_'+key)||0) }catch(e){ return 0 } }
function markSeen(key,n){ try{ localStorage.setItem('csh_dot_n_'+key,String(Number(n)||0)); }catch(e){} }

/* الزراير بتتبني من جديد، فبندور عليها بالاسم كل مرة */
function els(key){
  var out=[];
  var list=document.querySelectorAll('button,a');
  for(var i=0;i<list.length;i++){
    var b=list[i];
    var t=(b.textContent||'').replace(/\s+/g,' ').trim();
    var al=b.getAttribute('aria-label')||'';
    if(key==='req'){
      if(t.indexOf('📥')>-1 || (t.indexOf('طلبات')>-1 && t.length<=10)) out.push(b);
    }else if(key==='bell'){
      if(al==='التنبيهات' || (t==='التنبيهات')) out.push(b);
    }else if(key==='chat'){
      if(al==='التواصل' || (t==='التواصل')) out.push(b);
    }
  }
  return out;
}
function apply(){
  css();
  for(var key in want){
    var on=!!want[key];
    var list=els(key);
    for(var i=0;i<list.length;i++){
      var b=list[i];
      if(on){ if(!b.classList.contains('csh-dot-on')) b.classList.add('csh-dot-on'); }
      else if(b.classList.contains('csh-dot-on')) b.classList.remove('csh-dot-on');
    }
  }
}
function mark(key){
  if(!key) return;
  want[key]=true;
  apply();
}
function clear(key){
  want[key]=false;
  apply();
}
/* الإشعار بيقول مكانه في اللينك: طلبات / تواصل / غير كده التنبيهات */
function keyOfUrl(u){
  var s=String(u||'').toLowerCase();
  if(s.indexOf('request')>-1) return 'req';
  if(s.indexOf('chat')>-1 || s.indexOf('communication')>-1) return 'chat';
  if(s.indexOf('trainee')>-1) return 'req';
  return 'bell';
}
/* عدّاد «الجديد» اللي التطبيق نفسه بيحسبه (دخول/طلبات/مزامنة) */
function tick(){
  try{
    var n=0;
    if(typeof totalNew==='function') n=Number(totalNew())||0;
    if(n>seenN('req')) want.req=true; else if(want.req && n<=seenN('req')) want.req=false;
  }catch(e){}
  apply();
}
/* فتح الزرار = شفت الجديد، النقطة تختفي */
document.addEventListener('click',function(ev){
  var t=ev.target; if(!t||!t.closest) return;
  var b=t.closest('button,a'); if(!b) return;
  var txt=(b.textContent||'').replace(/\s+/g,' ').trim();
  var al=b.getAttribute('aria-label')||'';
  if(txt.indexOf('📥')>-1 || (txt.indexOf('طلبات')>-1 && txt.length<=10)){
    var n=0; try{ n=typeof totalNew==='function'?Number(totalNew())||0:0 }catch(e){}
    markSeen('req',n); clear('req');
  }
  if(al==='التنبيهات'||txt==='التنبيهات') clear('bell');
  if(al==='التواصل'||txt==='التواصل') clear('chat');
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

function boot(){ css(); apply(); tick(); setInterval(tick,1200); }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSHDot={mark:mark,clear:clear,keyOfUrl:keyOfUrl,apply:apply};
})();
