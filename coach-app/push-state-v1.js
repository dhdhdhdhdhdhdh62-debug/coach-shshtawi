/* حالة الإشعارات في تطبيق الكابتن — بتقول الحقيقة دايمًا: شغالة، أو متوقفة وليه. */
(function(){
'use strict';
var ID='cshNotifyCard';
function css(){
  if(document.getElementById('cshNotifyCss'))return;
  var s=document.createElement('style');s.id='cshNotifyCss';
  s.textContent=
   '#'+ID+'[hidden]{display:none!important}'
  +'#'+ID+'{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0;padding:14px 16px;'
  +'border:1px solid var(--line);border-radius:16px;background:var(--panel2);color:var(--txt)}'
  +'#'+ID+' .ic{width:40px;height:40px;flex:0 0 auto;display:grid;place-items:center;border-radius:12px;background:var(--panel);font-size:19px}'
  +'#'+ID+' .cp{flex:1 1 auto;min-width:0}'
  +'#'+ID+' h3{margin:0 0 3px;font:800 14.5px Cairo,system-ui,sans-serif}'
  +'#'+ID+' p{margin:0;font:600 12.5px/1.6 Cairo,system-ui,sans-serif;color:var(--muted)}'
  +'#'+ID+' .act{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}'
  +'#'+ID+' button{border:1px solid var(--gold);background:var(--gold);color:#1a1405;border-radius:11px;padding:9px 12px;'
  +'font:800 12.5px Cairo,system-ui,sans-serif;cursor:pointer;white-space:nowrap}'
  +'#'+ID+'.bad{border-color:#b5382b66}'
  +'#'+ID+'.bad h3{color:#e0655a}'
  +'#'+ID+'.good h3{color:var(--green)}'
  +'#'+ID+'.warn{border-color:#c99a2e66}'
  +'#'+ID+'.warn h3{color:#c99a2e}';
  document.head.appendChild(s);
}
function host(){
  return document.querySelector('#page-home .hero, #homeHero, .hero')||document.querySelector('#page-home')||document.querySelector('.wrap');
}
function build(){
  var old=document.getElementById('cshPushCard');if(old)old.remove();
  if(document.getElementById(ID))return true;
  var h=host();if(!h)return false;
  css();
  var c=document.createElement('section');c.id=ID;c.setAttribute('aria-live','polite');c.hidden=true;
  c.innerHTML='<span class="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg></span><div class="cp"><h3>الإشعارات</h3><p>مش مفعّل</p></div>'
   +'<div class="act"><button type="button" id="cshNotifyBtn">تفعيل</button></div>';
  h.insertAdjacentElement('afterend',c);
  /* حرس أخير: مهما حصل، الكارت ما يفضلش فاضي — بعد 8 ثواني لو مفيش حالة مكتوبة، بنكتب «مش مفعّل» بزر تفعيل */
  setTimeout(function(){
    try{
      var el=document.getElementById(ID); if(!el) return;
      var pp=el.querySelector('p'), bb=el.querySelector('button');
      if(!pp || String(pp.textContent||'').trim()) return;
      el.hidden=false; el.classList.remove('good'); el.classList.add('bad');
      pp.textContent='مش مفعّل — اضغط تفعيل';
      if(bb){ bb.hidden=false; bb.textContent='تفعيل'; }
    }catch(e){}
  },8000);
  /* مفيش listener هنا: paint() هو اللي بيمسك الزر (onclick)، ولو اتنين اشتغلوا مع بعض بيتعمل تفعيل مرتين */
  return true;
}
async function paint(){
  var c=document.getElementById(ID);if(!c)return;
  var p=c.querySelector('p'),b=c.querySelector('#cshNotifyBtn');
  if(!window.CSHNotify){
    /* الملف لسه مش متحمّل: منسيبش الكارت فاضي — بنوري «مش مفعّل» بزر تفعيل، ونحاول نصحّح بعدين */
    c.hidden=false;
    c.classList.remove('good');c.classList.add('bad');
    p.textContent='مش مفعّل — اضغط تفعيل';
    b.hidden=false;b.textContent='تفعيل';
    b.onclick=function(){ try{ window.CSHNotify && window.CSHNotify.enable().then(paint).catch(function(){}) }catch(e){} };
    if(!paint.__tries)paint.__tries=0;
    if(++paint.__tries<20)setTimeout(paint,1200);
    return;
  }
  paint.__tries=0;
  /* قرار فوري من الجهاز نفسه من غير ما نستنى السيرفر */
  var registered=false;
  try{
    if(window.Notification && Notification.permission==='granted'){
      var s0=await window.CSHNotify.currentSub();
      var sv=JSON.parse(localStorage.getItem('csh_push_sub_v1')||'null');
      registered=!!(s0 && sv && sv.ep===s0.endpoint.slice(-24));
      if(registered) c.hidden=true;
    }else if(window.Notification){
      c.hidden=false;c.classList.add('bad');
      p.textContent=Notification.permission==='denied'?'الإذن مرفوض — فعّله من إعدادات المتصفح':'محتاجة إذن منك مرة واحدة';
    }
  }catch(e){}
  var st;
  try{
    st=await Promise.race([
      window.CSHNotify.state(),
      new Promise(function(r){ setTimeout(function(){ r({k:'down',t:'',why:'مش قادر أقرأ حالة الإشعارات دلوقتي'}) }, 6000) })
    ]);
  }catch(e){ st={k:'down',t:'',why:'مش قادر أقرأ حالة الإشعارات دلوقتي'} }
  if(!st || !st.k) st={k:'off',t:'',why:'محتاجة إذن منك مرة واحدة'};
  if(st.k==='down'){await new Promise(function(r){setTimeout(r,4000)});try{st=await window.CSHNotify.state()}catch(e2){}}
  c.classList.remove('bad','good','warn');
  /* متفعّل = مخفي. ولو السيرفر مش راد والجهاز متسجل، منزعجش المستخدم بإنذار أحمر:
     بنقول الحقيقة بهدوء (كهرماني) — الجهاز متسجل ومستني تأكيد السيرفر. */
  var hasSub=false;
  try{ if(window.CSHNotify && window.CSHNotify.currentSub) hasSub=!!(await window.CSHNotify.currentSub()); }catch(e){}
  if(st.k==='ok' || st.k==='unproven'){
    c.hidden=true;return;
  }else if((st.k==='pending' || st.k==='down') && (hasSub || registered)){
    c.hidden=false;
    c.classList.add('warn');
    p.textContent=(st.k==='pending')
      ? 'الجهاز متسجل — لسه بيوصل للسيرفر. هيتفعّل لوحده أول ما الاتصال يرجع.'
      : 'الجهاز متسجل — مش قادرين نتأكد من السيرفر دلوقتي.';
    b.hidden=false;b.disabled=false;b.textContent='تأكيد';
    b.onclick=async function(){
      b.disabled=true;b.textContent='بنتأكد…';
      try{ await paint(); }catch(e){}
      b.disabled=false;
    };
    return;
  }else{
    b.disabled=false;
    c.hidden=false;
    c.classList.add('bad');p.textContent=st.why;b.hidden=false;
    b.textContent=(st.k==='denied')?'افتح إعدادات المتصفح':((st.k==='down'||st.k==='pending')?'حاول تاني':'تفعيل');
    b.onclick=async function(){
      if(st.k==='denied'){p.textContent='من إعدادات الموقع في المتصفح: الإشعارات → السماح، وبعدين ارجع هنا';return}
      b.disabled=true;b.textContent='بنجهّز…';
      var settled=false;
      var guard=setTimeout(function(){
        if(settled)return;settled=true;
        b.disabled=false;b.textContent='حاول تاني';
        c.classList.remove('good');c.classList.add('bad');
        p.textContent='المتصفح ده مش بيسجّل خدمة الإشعارات — جرّب من متصفح تاني أو من موبايلك';
      },20000);
      try{
        await window.CSHNotify.enable();
        settled=true;clearTimeout(guard);
        b.disabled=false;await paint();
      }catch(e){
        settled=true;clearTimeout(guard);
        /* النص التقني بيتسجل في سجل الأخطاء بس — المستخدم بيشوف كلام عربي عادي */
        try{ if(typeof window.cshLogErr==='function') cshLogErr('push.enable',e); else console.error('push.enable',e); }catch(_){}
        var busy=(e&&e.code==='cshPushBusy'), net=(e&&e.code==='cshPushNet');
        var friendly=busy
          ? 'السيرفر مزحوم دلوقتي — الجهاز متسجل وهيتفعّل لوحده. جرّب بعد شوية.'
          : net?'مش قادرين نوصل للسيرفر دلوقتي — جرّب تاني'
          :'الإشعارات مش راضية تتفعّل على المتصفح ده — جرّب تاني';
        c.classList.remove('good','bad','warn');
        c.classList.add((busy||net)?'warn':'bad');
        p.textContent=friendly;
        b.disabled=false;b.textContent='حاول تاني';
      }
    };
  }
}
function boot(){
  if(!build()){ setTimeout(boot,1200); return; }
  paint();
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) paint(); });
  setInterval(function(){ var old=document.getElementById('cshPushCard'); if(old)old.remove(); if(!document.getElementById(ID)){ build(); paint(); } }, 3000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSHNotifyCard={paint:paint};
})();
