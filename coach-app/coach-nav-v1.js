/* شريط سفلي بأربعة: الرئيسية / طلبات / المتدربين / البرامج — والباقي جوه «أدوات» (تلاتة في الصف).
   مفيش نقل عناصر: كل مربع بيضغط الزرار الأصلي، والأصلي مخفي في مكانه. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var BAR='cshBar', SHEET='cshToolsSheet';
function css(){
  if($('cshBarCss'))return;
  var s=document.createElement('style');s.id='cshBarCss';
  s.textContent=
   /* الشريط القديم بيتشال من الشاشة، أزراره بتفضل شغالة */
   'html:root body nav.nav{display:none!important}'
  +'html:root body{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 74px)!important}'
  +'#'+BAR+'{position:fixed;left:0;right:0;bottom:0;z-index:9990;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;'
  +'padding:7px 8px calc(env(safe-area-inset-bottom,0px) + 7px);background:var(--panel);border-top:1px solid var(--line);'
  +'box-shadow:0 -8px 24px #0003}'
  +'#'+BAR+' button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;'
  +'border:1px solid transparent;border-radius:14px;background:transparent;color:var(--muted);font:800 11.5px/1.2 Cairo,system-ui,sans-serif;cursor:pointer}'
  +'#'+BAR+' button i{font-style:normal;font-size:19px;line-height:1}'
  +'#'+BAR+' button.on{background:var(--panel2);border-color:var(--gold);color:var(--txt)}'
  +'#'+BAR+' button .badge{position:absolute;transform:translate(16px,-10px);background:#c0392b;color:#fff;border-radius:99px;'
  +'font:800 10px/1 Cairo;padding:2px 5px}'
  /* زر «أدوات» — نفس مكوّن تطبيق المتدرب بالحرف: كبسولة واحدة، أيقونة ونص جنب بعض */
  +'#cshMini{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px;z-index:9992;display:inline-flex;align-items:center}'
  +'#cshMiniBtn{position:relative;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 13px;border-radius:12px;'
  +'border:1px solid var(--line);background:var(--panel);color:var(--txt);font:800 13px/1 Cairo,system-ui,sans-serif;cursor:pointer;white-space:nowrap}'
  +'#cshMiniBtn:hover{background:var(--panel2)}'
  +'#cshMiniBtn:active{transform:translateY(1px)}'
  +'#cshMiniBtn .cshMiniIco{font-size:15px;line-height:1}'
  +'#cshMiniPanel{position:absolute;top:calc(100% + 8px);inset-inline-start:0;z-index:80;display:none;'
  +'grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;min-width:290px;max-height:70vh;overflow:auto;padding:8px;'
  +'border-radius:14px;background:var(--panel);border:1px solid var(--line);box-shadow:0 14px 30px #0006}'
  +'#cshMini.open #cshMiniPanel{display:grid}'
  +'#cshMiniPanel button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:66px;'
  +'padding:8px 4px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--txt);'
  +'font:800 10.5px/1.3 Cairo,system-ui,sans-serif;cursor:pointer;text-align:center}'
  +'#cshMiniPanel button i{font-style:normal;font-size:19px;line-height:1}'
  /* سطح المكتب: قائمة جانبية على اليمين بدل الشريط السفلي، والصفحة في النص */
  +'#cshSide{display:none}'
  +'@media(min-width:761px){'
  +'html:root body #cshBar{display:none!important}'
  +'html:root body{padding-right:236px!important;padding-bottom:24px!important}'
  +'html:root body .wrap{margin:0 auto!important;max-width:1080px!important;padding-left:18px!important;padding-right:18px!important}'
  +'html:root body #cshMini{left:auto!important;right:246px!important;top:14px!important}'
  +'#cshSide{display:flex;flex-direction:column;gap:6px;position:fixed;top:0;right:0;bottom:0;width:228px;z-index:9989;'
  +'padding:16px 12px;background:var(--panel);border-left:1px solid var(--line);overflow:auto}'
  +'#cshSide .hd{font:800 14px Cairo,system-ui,sans-serif;color:var(--muted);padding:2px 6px 10px;border-bottom:1px solid var(--line);margin-bottom:6px}'
  +'#cshSide button{display:flex;align-items:center;gap:10px;min-height:44px;padding:9px 12px;border-radius:12px;border:1px solid transparent;'
  +'background:transparent;color:var(--txt);font:800 13.5px/1.2 Cairo,system-ui,sans-serif;cursor:pointer;text-align:right}'
  +'#cshSide button i{font-style:normal;font-size:18px;line-height:1}'
  +'#cshSide button:hover{background:var(--panel2)}'
  +'#cshSide button.on{background:var(--panel2);border-color:var(--gold)}'
  +'}'
  /* الزرارين العايمين (ثبّت التطبيق / العودة للأعلى) يتنقلوا فوق الشريط بدل ما يستخبوا وراه */
  +'html:root body #cshTopBtn{bottom:calc(env(safe-area-inset-bottom,0px) + 100px)!important;z-index:9991!important}'
  +'html:root body #cshInstallBtn{bottom:calc(env(safe-area-inset-bottom,0px) + 100px)!important;z-index:9991!important}'
  /* لوحة الأدوات */
  +'#cshMiniPanel button span{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  document.head.appendChild(s);
}
var MAIN=[['home','🏠','الرئيسية'],['requests','📥','طلبات'],['clients','👥','المتدربين'],['builder','🏋️','البرامج']];
var TOOLS=[['communication','💬','التواصل'],['library','📚','مكتبة التمارين'],['methods','🧩','طرق التدريب'],
  ['membership','🎟️','الحضور والاشتراكات'],['schedule','🗓️','الجدول'],['progress','📈','التطور والأداء'],
  ['nutrition','🥗','التغذية'],['trials','🎁','التجريبيين واللينكات'],['guide','📘','دليل الاستخدام'],
  ['devices','📲','تفعيل روابط المتدربين'],['followup','☑️','المتابعة اليومية'],['more','⋯','كل الصفحات']];
function origBtn(page){
  if(page==='devices'){var b=document.querySelector('nav.nav button[onclick*="approve-device"]');return b}
  if(page==='followup'){var f=document.querySelector('nav.nav button[data-page="followup"]');if(f)return f}
  return document.querySelector('nav.nav button[data-page="'+page+'"]');
}
function setHash(p){try{history.replaceState(null,'','#p='+encodeURIComponent(p))}catch(e){}}
function press(page){
  setHash(page);
  if(page==='requests'){location.href='requests.html';return}
  var b=origBtn(page);
  if(b){try{b.click();return}catch(e){}}
  try{ if(typeof go==='function') go(page) }catch(e){}
}
function build(){
  if($(BAR))return;
  var nav=document.querySelector('nav.nav');
  if(!nav)return;
  css();
  var bar=document.createElement('div');bar.id=BAR;
  MAIN.forEach(function(it){
    var b=document.createElement('button');b.type='button';b.dataset.p=it[0];
    b.innerHTML='<i>'+it[1]+'</i><span>'+it[2]+'</span>';
    b.addEventListener('click',function(){press(it[0]);paint()});
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
  if(!$('cshSide')){
    var side=document.createElement('div');side.id='cshSide';
    var items=MAIN.concat([['devices','📲','تفعيل روابط المتدربين']]);
    side.innerHTML='<div class="hd">القائمة</div>'+items.map(function(it){
      return '<button type="button" data-p="'+it[0]+'"><i>'+it[1]+'</i><span>'+it[2]+'</span></button>';
    }).join('');
    side.addEventListener('click',function(e){var b=e.target.closest('button[data-p]');if(b){press(b.dataset.p);paint()}});
    document.body.appendChild(side);
  }
  /* زر «أدوات» — نفس مكوّن تطبيق المتدرب */
  if(!$('cshMini')){
    var wrap=document.createElement('div');wrap.id='cshMini';
    var t=document.createElement('button');t.type='button';t.id='cshMiniBtn';
    t.setAttribute('aria-expanded','false');t.setAttribute('aria-label','أدوات');
    t.innerHTML='<span class="cshMiniIco">\u2630</span><span>أدوات</span>';
    var panel=document.createElement('div');panel.id='cshMiniPanel';
    panel.innerHTML=TOOLS.map(function(it){
      return '<button type="button" data-p="'+it[0]+'"><i>'+it[1]+'</i><span>'+it[2]+'</span></button>';
    }).join('');
    wrap.appendChild(t);wrap.appendChild(panel);
    t.addEventListener('click',function(e){e.stopPropagation();wrap.classList.toggle('open');t.setAttribute('aria-expanded',wrap.classList.contains('open')?'true':'false')});
    panel.addEventListener('click',function(e){
      var b=e.target.closest('button[data-p]');
      if(b){wrap.classList.remove('open');t.setAttribute('aria-expanded','false');press(b.dataset.p);paint()}
    });
    document.addEventListener('click',function(e){if(!wrap.contains(e.target)){wrap.classList.remove('open');t.setAttribute('aria-expanded','false')}});
    document.body.appendChild(wrap);
  }
  document.body.appendChild(sh);
  paint();
}
function openSheet(){var w=$( 'cshMini');if(w)w.classList.add('open')}
function paint(){
  var active=null;
  var a=document.querySelector('nav.nav button.active');
  if(a&&a.dataset)active=a.dataset.page;
  if(location.pathname.indexOf('requests.html')>=0)active='requests';
  var bar=$(BAR);if(!bar)return;
  [].forEach.call(bar.children,function(b){b.classList.toggle('on',b.dataset.p===active)});
  var side=$('cshSide');if(side){[].forEach.call(side.querySelectorAll('button[data-p]'),function(b){b.classList.toggle('on',b.dataset.p===active)})}
}
function restore(){
  try{var m=String(location.hash||'').match(/^#p=([^&]+)/);if(!m)return;var p=decodeURIComponent(m[1]);
    if(!p||p==='home')return;press(p)}catch(e){}
}
function boot(){build();setInterval(function(){build();paint()},2000);setTimeout(restore,1400)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSHCoachNav={build:build,press:press,paint:paint};
})();
