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
  /* زر أدوات في الهيدر */
  +'#cshToolsBtn{position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 10px);bottom:auto;z-index:9991;'
  +'display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--gold);'
  +'background:var(--panel2);color:var(--txt);font:800 13px/1 Cairo,system-ui,sans-serif;cursor:pointer;'
  +'box-shadow:0 6px 18px #0004}'
  /* الزرارين العايمين (ثبّت التطبيق / العودة للأعلى) يتنقلوا فوق الشريط بدل ما يستخبوا وراه */
  +'html:root body #cshTopBtn{bottom:calc(env(safe-area-inset-bottom,0px) + 100px)!important;z-index:9991!important}'
  +'html:root body #cshInstallBtn{bottom:calc(env(safe-area-inset-bottom,0px) + 100px)!important;z-index:9991!important}'
  /* لوحة الأدوات */
  +'#'+SHEET+'{position:fixed;inset:0;z-index:9993;display:none;align-items:flex-start;justify-content:center;background:#0008;padding-top:calc(env(safe-area-inset-top,0px) + 58px)}'
  +'#'+SHEET+'.open{display:flex}'
  +'#'+SHEET+' .box{width:100%;max-width:520px;background:var(--panel);color:var(--txt);border-radius:22px;max-height:calc(100vh - 78px);overflow:auto;'
  +'padding:14px 12px calc(env(safe-area-inset-bottom,0px) + 14px);box-shadow:0 -10px 30px #0005}'
  +'#'+SHEET+' .hd{display:flex;align-items:center;justify-content:space-between;margin:0 4px 10px}'
  +'#'+SHEET+' .hd b{font:800 15px Cairo,system-ui,sans-serif}'
  +'#'+SHEET+' .hd button{border:0;background:transparent;color:var(--muted);font:800 20px/1 Cairo;cursor:pointer}'
  +'#'+SHEET+' .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}'
  +'#'+SHEET+' .grid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:72px;'
  +'padding:8px 4px;border:1px solid var(--line);border-radius:14px;background:var(--panel2);color:var(--txt);'
  +'font:800 10.5px/1.3 Cairo,system-ui,sans-serif;cursor:pointer;text-align:center}'
  +'#'+SHEET+' .grid button i{font-style:normal;font-size:19px;line-height:1}'
  +'#'+SHEET+' .grid button span{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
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
function press(page){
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
  /* زر «أدوات» — كبسولة واضحة فوق الشريط، مش أيقونة وسط الأيقونات */
  if(!$('cshToolsBtn')){
    var t=document.createElement('button');t.type='button';t.id='cshToolsBtn';
    t.style.cssText='position:fixed!important;left:10px!important;top:calc(env(safe-area-inset-top,0px) + 10px)!important;bottom:auto!important;'
      +'z-index:9991!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;'
      +'width:auto!important;min-width:0!important;height:42px!important;padding:0 15px!important;border-radius:999px!important;'
      +'border:1px solid #c8952f!important;background:#f7e7d0!important;color:#3b2108!important;'
      +'font:800 13px/1 Cairo,system-ui,sans-serif!important;font-size:13px!important;cursor:pointer;box-shadow:0 6px 18px #0004';
    t.innerHTML='<span aria-hidden="true" style="font-size:15px!important;line-height:1">\u2630</span>'
      +'<span style="font-size:13px!important;font-weight:800!important;color:#3b2108!important;white-space:nowrap!important">أدوات</span>';
    t.addEventListener('click',function(e){e.stopPropagation();openSheet()});
    document.body.appendChild(t);
  }
  /* لوحة الأدوات */
  var sh=document.createElement('div');sh.id=SHEET;
  var grid=TOOLS.map(function(it){
    return '<button type="button" data-p="'+it[0]+'"><i>'+it[1]+'</i><span>'+it[2]+'</span></button>';
  }).join('');
  sh.innerHTML='<div class="box"><div class="hd"><b>أدوات</b><button type="button" data-x aria-label="إغلاق">✕</button></div><div class="grid">'+grid+'</div></div>';
  sh.addEventListener('click',function(e){
    if(e.target===sh||e.target.closest('[data-x]')){sh.classList.remove('open');return}
    var b=e.target.closest('button[data-p]');
    if(b){sh.classList.remove('open');press(b.dataset.p);paint()}
  });
  document.body.appendChild(sh);
  paint();
}
function openSheet(){var sh=$(SHEET);if(sh)sh.classList.add('open')}
function paint(){
  var active=null;
  var a=document.querySelector('nav.nav button.active');
  if(a&&a.dataset)active=a.dataset.page;
  if(location.pathname.indexOf('requests.html')>=0)active='requests';
  var bar=$(BAR);if(!bar)return;
  [].forEach.call(bar.children,function(b){b.classList.toggle('on',b.dataset.p===active)});
}
function boot(){build();setInterval(function(){build();paint()},2000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSHCoachNav={build:build,press:press,paint:paint};
})();
