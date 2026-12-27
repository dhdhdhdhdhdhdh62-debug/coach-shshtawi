function foldHeaderActions(){
  var row=document.getElementById('cshTopActions');
  var box=document.querySelector('#cshMiniPanel .acts');
  if(!box)return;
  var holder=document.getElementById('cshActHolder');
  if(!holder){holder=document.createElement('div');holder.id='cshActHolder';holder.hidden=true;document.body.appendChild(holder)}
  var extras=[['chBell','🔔','التنبيهات'],['cshFeaturesBtn','💬','التواصل'],['lng','🌐','اللغة'],['thm','🌙','الوضع']];
  function addRow(id,ico,label){
    if(box.querySelector('[data-act="'+id+'"]'))return;
    var b=document.createElement('button');b.type='button';b.dataset.act=id;
    b.innerHTML='<i>'+ico+'</i><span>'+label+'</span>';
    box.appendChild(b);
  }
  extras.forEach(function(it){if(document.getElementById(it[0]))addRow(it[0],it[1],it[2])});
  /* الأزرار نفسها بتتنقل جوه حاوية مخفية — مش بتختفي بقاعدة CSS، فمفيش أثر على تخطيط الهيدر */
  if(row){
    [].forEach.call([].slice.call(row.children),function(el){
      if(!el||el.id==='cshMini')return;
      var id=el.id;if(!id){id='cshAct'+Math.random().toString(36).slice(2,8);try{el.id=id}catch(e){return}}
      var label=(el.getAttribute('aria-label')||el.getAttribute('title')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,24)||'زر';
      var ico=(el.textContent||'').replace(/[\u0600-\u06FF\s]/g,'').slice(0,2)||'\u2022';
      addRow(id,ico,label);
      try{holder.appendChild(el)}catch(e){}
    });
  }
  extras.forEach(function(it){var el=document.getElementById(it[0]);if(el&&el.parentNode!==holder){try{holder.appendChild(el)}catch(e){}}});
}/* شريط سفلي بأربعة: الرئيسية / طلبات / المتدربين / البرامج — والباقي جوه «أدوات» (تلاتة في الصف).
   مفيش نقل عناصر: كل مربع بيضغط الزرار الأصلي، والأصلي مخفي في مكانه. */
(function(){
'use strict';
window.CSH_NAV_VER='csh-nav-20';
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
  +'#cshMini{position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 80px);top:auto;display:inline-flex;align-items:center;z-index:9992}'
  +'#cshMiniBtn{position:relative;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 13px;border-radius:12px;'
  +'border:1px solid var(--line);background:var(--panel);color:var(--txt);font:800 13px/1 Cairo,system-ui,sans-serif;cursor:pointer;white-space:nowrap}'
  +'#cshMiniBtn:hover{background:var(--panel2)}'
  +'#cshMiniBtn:active{transform:translateY(1px)}'
  +'#cshMiniBtn .cshMiniIco{font-size:15px;line-height:1}'
  +'#cshMiniPanel{position:fixed;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 128px);left:10px;right:10px;z-index:9995;display:none;'
  +'grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-height:72vh;overflow:auto;padding:10px;'
  +'border-radius:14px;background:var(--panel);border:1px solid var(--line);box-shadow:0 14px 30px #0006}'
  +'body.cshToolsOpen #cshMiniPanel{display:grid}'
  +'#cshMiniPanel .hd{grid-column:1/-1;font:800 13px Cairo,system-ui,sans-serif;color:var(--muted);padding:2px 2px 4px}'
  +'#cshMiniPanel .hd2{margin-top:6px;border-top:1px solid var(--line);padding-top:8px}'
  +'#cshMiniPanel .grid{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}'
  +'#cshMiniPanel .acts{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}'
  +'#cshMiniPanel .acts button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:60px;'
  +'padding:8px 4px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--txt);'
  +'font:800 10.5px/1.3 Cairo,system-ui,sans-serif;cursor:pointer;text-align:center}'
  +'@media(max-width:760px){html:root body{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 132px)!important}}'
  +'html:root:root body #cshMiniBtn{width:auto!important;min-width:0!important;max-width:none!important}'
  +'html:root:root body #cshMiniBtn span{display:inline!important;font:800 13px/1 Cairo,system-ui,sans-serif!important;color:var(--txt)!important;white-space:nowrap!important}'
  +'html:root:root body #cshMiniBtn .cshMiniIco{font-size:15px!important}'

  +'#cshMiniPanel button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;'
  +'padding:6px 3px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--txt);'
  +'font:800 9.5px/1.25 Cairo,system-ui,sans-serif;cursor:pointer;text-align:center}'
  +'#cshMiniPanel button i{font-style:normal;font-size:17px;line-height:1}'
  /* سطح المكتب: قائمة جانبية على اليمين بدل الشريط السفلي، والصفحة في النص */
  +'#cshSide{display:none}'
  /* مكتبة التمارين والمنشئ: تلاتة في الصف على الكمبيوتر بس */
  +'@media(min-width:1000px){'
  +'#exerciseList{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important}'
  +'#exerciseList .exc{display:flex!important;flex-direction:column!important;margin:0!important;padding:8px!important;gap:8px!important;border-radius:14px!important}'
  +'#exerciseList .exc-anat{max-height:132px!important;overflow:hidden!important;border-radius:12px!important;display:block!important}'
  +'#exerciseList .exc-anat img,#exerciseList .exc img.csh-still{width:100%!important;height:132px!important;object-fit:cover!important}'
  +'#exerciseList .exc-body h3{font-size:13.5px!important;margin:2px 0 2px!important;line-height:1.35!important}'
  +'#exerciseList .exc-body .muted{font-size:11px!important}'
  +'#exerciseList .exc-tags{gap:4px!important}'
  +'#exerciseList .exercise-actions{flex-wrap:wrap!important;gap:6px!important}'
  +'#exerciseList .exercise-actions .btn{font-size:11.5px!important;padding:6px 9px!important}'
  +'#builderChoices{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}'
  +'#builderChoices .builder-choice{grid-template-columns:56px minmax(0,1fr)!important;gap:8px!important;padding:8px!important;margin:0!important}'
  +'}'
  +'@media(min-width:761px){'
  +'html:root body #cshBar{display:none!important}'
  +'html:root body{padding-right:236px!important;padding-bottom:24px!important}'
  +'html:root body .wrap{margin:0 auto!important;max-width:1080px!important;padding-left:18px!important;padding-right:18px!important}'
  +'html:root body #cshMini{display:none!important}'
  +'html:root body #cshMiniPanel{left:auto!important;right:240px!important;top:64px!important;width:340px!important;right:240px!important}'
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
function setHash(p){try{history.replaceState(null,'','#p='+encodeURIComponent(p))}catch(e){}
  try{localStorage.setItem('csh_last_page',p)}catch(e){}}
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
    }).join('')+'<button type="button" id="cshSideTools"><i>\u2630</i><span>أدوات</span></button>';
    side.addEventListener('click',function(e){var b=e.target.closest('button[data-p]');if(b){press(b.dataset.p);paint();return}
      if(e.target.closest('#cshSideTools')){e.preventDefault();e.stopPropagation();togglePanel()}});
    document.body.appendChild(side);
  }
  /* زر «أدوات» — نفس مكوّن تطبيق المتدرب: في الهيدر على الفون، وجوه «القائمة» على اللاب */
  if(!$('cshMini')){
    var wrap=document.createElement('div');wrap.id='cshMini';
    var t=document.createElement('button');t.type='button';t.id='cshMiniBtn';
    t.setAttribute('aria-expanded','false');t.setAttribute('aria-label','أدوات');
    t.innerHTML='<span class="cshMiniIco">\u2630</span><span>أدوات</span>';
    var panel=document.createElement('div');panel.id='cshMiniPanel';
    panel.innerHTML='<div class="hd">أدوات</div><div class="grid">'+TOOLS.map(function(it){
      return '<button type="button" data-p="'+it[0]+'"><i>'+it[1]+'</i><span>'+it[2]+'</span></button>';
    }).join('')+'</div><div class="hd hd2">أزرار التطبيق</div><div class="acts"></div>';
    wrap.appendChild(t);wrap.appendChild(panel);
    var row=document.getElementById('cshTopActions');
    if(row)row.appendChild(wrap);else document.body.appendChild(wrap);
    t.addEventListener('click',function(e){e.stopPropagation();togglePanel()});
    panel.addEventListener('click',function(e){
      var b=e.target.closest('button[data-p]');
      if(b){togglePanel(false);press(b.dataset.p);paint();return}
      var a=e.target.closest('button[data-act]');
      if(a){togglePanel(false);var o=document.getElementById(a.dataset.act);if(o){try{o.click()}catch(err){}}}
    });
    document.addEventListener('click',function(e){
      if(wrap.contains(e.target))return;
      if(e.target.closest&&e.target.closest('#cshSide'))return;   /* منيو القائمة ميقفلش اللوحة */
      togglePanel(false)});
  }
  paint();
}
function togglePanel(on){
  var open=(typeof on==='boolean')?on:!document.body.classList.contains('cshToolsOpen');
  document.body.classList.toggle('cshToolsOpen',open);
  var t=$('cshMiniBtn');if(t)t.setAttribute('aria-expanded',open?'true':'false');
}
function openSheet(){togglePanel(true)}
/* كل زرار في الهيدر بيتحوّل صف جوه «أدوات» بدل ما يفضل عايم */
function foldHeaderActions(){
  var row=document.getElementById('cshTopActions');
  var box0=document.querySelector('#cshMiniPanel .acts');
  if(box0){
    [['chBell','🔔','التنبيهات'],['lng','🌐','اللغة'],['thm','🌙','الوضع']].forEach(function(it){
      var el=document.getElementById(it[0]);if(!el)return;
      if(box0.querySelector('[data-act="'+it[0]+'"]'))return;
      var b=document.createElement('button');b.type='button';b.dataset.act=it[0];
      b.innerHTML='<i>'+it[1]+'</i><span>'+it[2]+'</span>';
      box0.appendChild(b);
    });
  }
  if(!row)return;
  var box=document.querySelector('#cshMiniPanel .acts');if(!box)return;
  var seen={};
  [].forEach.call(row.children,function(el){
    if(!el||el.id==='cshMini')return;
    var id=el.id;if(!id){id='cshAct'+Math.random().toString(36).slice(2,8);try{el.id=id}catch(e){return}}
    if(seen[id])return;seen[id]=1;
    var label=(el.getAttribute('aria-label')||el.getAttribute('title')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,24)||'زر';
    var ico=(el.textContent||'').replace(/[\u0600-\u06FF\s]/g,'').slice(0,2)||'\u2022';
    if(box.querySelector('[data-act="'+id+'"]'))return;
    var b=document.createElement('button');b.type='button';b.dataset.act=id;
    b.innerHTML='<i>'+ico+'</i><span>'+label+'</span>';
    box.appendChild(b);
  });
}
function paint(){
  var active=null;
  var a=document.querySelector('nav.nav button.active');
  if(a&&a.dataset)active=a.dataset.page;
  if(location.pathname.indexOf('requests.html')>=0)active='requests';
  var bar=$(BAR);if(!bar)return;
  [].forEach.call(bar.children,function(b){b.classList.toggle('on',b.dataset.p===active)});
  var side=$('cshSide');if(side){[].forEach.call(side.querySelectorAll('button[data-p]'),function(b){b.classList.toggle('on',b.dataset.p===active)})}
}
function wantPage(){
  var p=null;
  try{var m=String(location.hash||'').match(/^#p=([^&]+)/);if(m)p=decodeURIComponent(m[1])}catch(e){}
  if(!p){try{p=localStorage.getItem('csh_last_page')}catch(e){}}
  return (p&&p!=='home')?p:null;
}
function restore(){
  /* بيفضل يحاول لحد ما الصفحة المطلوبة تبقى هي الظاهرة، لأن التطبيق بيرسم الرئيسية بعد التحميل */
  var p=wantPage();if(!p)return;
  var tries=0;
  (function attempt(){
    tries++;
    try{
      var act=document.querySelector('nav.nav button.active');
      var now=act&&act.dataset?act.dataset.page:null;
      if(now===p)return;
      if(tries>5)return;
      press(p);paint();
    }catch(e){}
    setTimeout(attempt,700);
  })();
}
function boot(){build();foldHeaderActions();setInterval(function(){build();foldHeaderActions();paint()},1500);setTimeout(restore,900)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSHCoachNav={build:build,press:press,paint:paint};
})();
