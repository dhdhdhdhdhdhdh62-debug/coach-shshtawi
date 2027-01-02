/* شريط سفلي بأربعة: الرئيسية / طلبات / المتدربين / البرامج — والباقي جوه «أدوات» (تلاتة في الصف).
   مفيش نقل عناصر: كل مربع بيضغط الزرار الأصلي، والأصلي مخفي في مكانه. */
(function(){
'use strict';
window.CSH_NAV_VER='csh-nav-44';
var $=function(i){return document.getElementById(i)};
var BAR='cshBar', SHEET='cshToolsSheet';
function css(){
  if($('cshBarCss'))return;
  var s=document.createElement('style');s.id='cshBarCss';
  s.textContent=
   /* الشريط القديم بيتشال من الشاشة، أزراره بتفضل شغالة */
   'html:root body nav.nav:not(#_):not(#__):not(#___){display:none!important}'
  +'html:root body{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 74px)!important}'
  +'#'+BAR+'{position:fixed;left:0;right:0;bottom:0;z-index:9990;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;'
  +'padding:7px 8px calc(env(safe-area-inset-bottom,0px) + 7px);background:var(--panel);border-top:1px solid var(--line);'
  +'box-shadow:0 -8px 24px #0003}'
  +'#'+BAR+' button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;'
  +'border:1px solid transparent;border-radius:14px;background:transparent;color:var(--muted);font:800 11.5px/1.2 Cairo,system-ui,sans-serif;cursor:pointer}'
  +'#'+BAR+' button i{font-style:normal;font-size:19px;line-height:1;display:flex;align-items:center;justify-content:center}'
  +'#'+BAR+' button.on{background:var(--panel2);border-color:var(--gold);color:var(--txt)}'
  +'#'+BAR+' button i svg{width:21px;height:21px;display:block}'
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
  /* لوجو البراند جوه «أدوات» — النسخة اللي اتشالت من الهيدر */
  +'#cshMiniPanel .hd.csh-tools-hd{display:flex;align-items:center;gap:8px}'
  +'#cshMiniPanel .csh-tools-logo{width:26px;height:26px;border-radius:50%;object-fit:cover;border:1.5px solid var(--gold);background:#0b0906;flex:0 0 auto;display:block}'
  +'#cshMiniPanel .grid{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}'
  +'#cshMiniPanel .acts{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}'
  +'#cshMiniPanel .acts button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:60px;'
  +'padding:8px 4px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--txt);'
  +'font:800 10.5px/1.3 Cairo,system-ui,sans-serif;cursor:pointer;text-align:center}'
  +'#cshTopActions>:not(#cshMini){display:none!important}'
  +'#cshMiniPanel button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;'
  +'padding:6px 3px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--txt);'
  +'font:800 9.5px/1.25 Cairo,system-ui,sans-serif;cursor:pointer;text-align:center}'
  +'#cshMiniPanel button i{font-style:normal;font-size:17px;line-height:1}'
  /* سطح المكتب: قائمة جانبية على اليمين بدل الشريط السفلي، والصفحة في النص */
  +'#cshSide{display:none}'
  +'@media(min-width:761px){'
  +'html:root body #cshBar{display:none!important}'
  +'html:root body{padding-right:236px!important;padding-bottom:24px!important}'
  +'html:root body .wrap{margin:0 auto!important;max-width:1080px!important;padding-left:18px!important;padding-right:18px!important}'
  +'html:root body #cshMini{display:block!important;position:static!important;width:0!important;height:0!important;overflow:visible!important}'
  +'html:root body #cshMiniBtn{display:none!important}'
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
  var m=document.createElement('style');m.id='cshPhoneNav';
  m.textContent='@media(max-width:760px){'
   /* الشريط القديم كان بيبان طرفه من ورا الجديد */
   +'html:root body nav.nav:not(#_):not(#__):not(#___){display:none!important}'
   +'html:root body #'+BAR+'{grid-template-columns:repeat(5,minmax(0,1fr))!important}'
   +'html:root body #cshMiniBtn{display:none!important}'
   /* الإشعارات و«شغل النهاردة» في الرئيسية بس */
   +'body:has(#page-home.hidden) #cshNotifyCard,body:has(#page-home.hidden) #cshToday{display:none!important}'
   /* صف التبويبات سطر واحد بيتسحب بالصابع */
   +'html:root body #cshDoorStrip:not(#_){flex-wrap:wrap!important;overflow-x:visible!important;gap:6px!important}'
   +'html:root body #cshDoorStrip:not(#_)>*{flex:1 1 30%!important;min-width:0!important;white-space:nowrap!important;font-size:12.5px!important;padding:8px 6px!important}'
   +'}';
  /* صفحات ورقة النظام مكررة في «أدوات» */
  m.textContent+='#moreSheet .more-grid,#moreSheet .more-panel>h3{display:none!important}';
  document.head.appendChild(m);
}
/* أيقونات الشريط السفلي بـSVG بدل الإيموجي — الإيموجي (👥 🌐) كان بيطلع مربع فاضي
   على أجهزة/خطوط مالهاش الجليف، فالرسم بقى واحد على كل الأجهزة. */
var ICON={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.6 12 3l9 7.6"/><path d="M5.6 9.6V21h12.8V9.6"/><path d="M9.6 21v-5.6h4.8V21"/></svg>',
 clients:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.4 20.2c0-3.1 2.5-5.2 5.6-5.2s5.6 2.1 5.6 5.2"/><path d="M16.2 5.4a3 3 0 0 1 0 5.6"/><path d="M17.6 15.2c1.9.7 3 2.4 3 5"/></svg>',
 builder:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.2v5.6"/><path d="M6.2 6.8v10.4"/><path d="M17.8 6.8v10.4"/><path d="M21 9.2v5.6"/><path d="M6.2 12h11.6"/></svg>',
 community:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2"/><path d="M12 3.4c2.4 2.5 3.7 5.4 3.7 8.6s-1.3 6.1-3.7 8.6c-2.4-2.5-3.7-5.4-3.7-8.6S9.6 5.9 12 3.4z"/></svg>',
 requests:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 12.4h4.2l1.6 2.6h5.2l1.6-2.6h4.2"/><path d="M5 12.4 7.4 4.6h9.2L19 12.4v6.9H5z"/></svg>'
};
var MAIN=[['home','🏠','الرئيسية'],['clients','👥','المتدربين'],['builder','🏋️','البرامج'],['community','🌐','المجتمع'],['requests','📥','طلبات']];
var TOOLS=[['communication','💬','التواصل'],['library','📚','مكتبة التمارين'],['methods','🧩','طرق التدريب'],
  ['membership','🎟️','الحضور والاشتراكات'],['schedule','🗓️','الجدول'],['progress','📈','التطور والأداء'],['trprog','📉','تطور المتدرب'],['weights','⚖️','الأوزان'],
  ['nutrition','🥗','التغذية'],['trials','🎁','التجريبيين واللينكات'],['guide','📘','دليل الاستخدام'],
  ['followup','☑️','المتابعة اليومية'],['weekly','📊','التقرير الأسبوعي'],['numbers','📈','لوحة الأرقام'],['reviews','⭐','تقييمات المتدربين']];
function origBtn(page){
  if(page==='devices'){var b=document.querySelector('nav.nav button[onclick*="approve-device"]');return b}
  if(page==='followup'){var f=document.querySelector('nav.nav button[data-page="followup"]');if(f)return f}
  return document.querySelector('nav.nav button[data-page="'+page+'"]');
}

function press(page){
  if(page==='requests'){location.href='requests.html';return}
  var b=origBtn(page)||document.querySelector('#moreSheet [data-more="'+page+'"]');
  if(b){try{b.click();return}catch(e){console.error("[csh]",e)}}
  try{ if(typeof go==='function') go(page) }catch(e){console.error("[csh]",e)}
}
function build(){
  if($(BAR))return;
  var nav=document.querySelector('nav.nav');
  if(!nav)return;
  css();
  var bar=document.createElement('div');bar.id=BAR;
  MAIN.forEach(function(it){
    var b=document.createElement('button');b.type='button';b.dataset.p=it[0];
    b.innerHTML='<i>'+(ICON[it[0]]||it[1])+'</i><span>'+it[2]+'</span>';
    b.addEventListener('click',function(){press(it[0]);paint()});
    bar.appendChild(b);
  });
  /* «أدوات» اتنقلت للهيدر (زي جرس التنبيهات والشات). الشريط بقى خمس خانات بس
     وبيفتح نفس لوحة الأدوات زي الأول، والزرار العايم القديم بيتشال. */
  headerTools();
  document.body.appendChild(bar);
  if(!$('cshSide')){
    var side=document.createElement('div');side.id='cshSide';
    /* القائمة على اللاب: خمسة بالترتيب اللي طلبه — الرئيسية / البرامج / المتدربين / طلبات / أدوات */
    var items=[['home','🏠','الرئيسية'],['builder','🏋️','البرامج'],['clients','👥','المتدربين'],['requests','📥','طلبات']];
    side.innerHTML='<div class="hd">القائمة</div>'+items.map(function(it){
      return '<button type="button" data-p="'+it[0]+'"><i>'+it[1]+'</i><span>'+it[2]+'</span></button>';
    }).join('')+'<button type="button" id="cshSideTools"><i>\u2630</i><span>أدوات</span></button>';
    side.addEventListener('click',function(e){var b=e.target.closest('button[data-p]');if(b){press(b.dataset.p);paint();return}
      });
    document.body.appendChild(side);
    var st=document.getElementById('cshSideTools');
    if(st){st.onclick=function(e){e.preventDefault();e.stopPropagation();togglePanel()}}
  }
  /* زر «أدوات» — نفس مكوّن تطبيق المتدرب: في الهيدر على الفون، وجوه «القائمة» على اللاب */
  if(!$('cshMini')){
    var wrap=document.createElement('div');wrap.id='cshMini';
    var t=document.createElement('button');t.type='button';t.id='cshMiniBtn';
    t.setAttribute('aria-expanded','false');t.setAttribute('aria-label','أدوات');
    t.innerHTML='<span class="cshMiniIco">\u2630</span><span>أدوات</span>';
    var panel=document.createElement('div');panel.id='cshMiniPanel';
    panel.innerHTML='<div class="hd csh-tools-hd"><img class="csh-tools-logo" src="../assets/logo/logo-mark.png?v=2" alt="Coach Shshtawy"><span>أدوات</span></div><div class="grid">'+TOOLS.map(function(it){
      return '<button type="button" data-p="'+it[0]+'"><i>'+it[1]+'</i><span>'+it[2]+'</span></button>';
    }).join('')+'</div><div class="hd hd2">أزرار التطبيق</div><div class="acts"></div>';
    wrap.appendChild(t);wrap.appendChild(panel);
    document.body.appendChild(wrap);
    t.addEventListener('click',function(e){e.stopPropagation();togglePanel()});
    panel.addEventListener('click',function(e){
      var b=e.target.closest('button[data-p]');
      if(b){togglePanel(false);press(b.dataset.p);paint();return}
      var a=e.target.closest('button[data-act]');
      if(a){togglePanel(false);e.stopPropagation();if(special(a.dataset.act))return;var o=document.getElementById(a.dataset.act);if(o){try{o.click()}catch(err){console.error("[csh]",err)}}}
    });
    document.addEventListener('click',function(e){if(!wrap.contains(e.target))togglePanel(false)});
  }
  paint();
}
/* زرار «أدوات» في الهيدر: نفس مقاس وشكل أيقونات الجرس والشات، وبيفتح نفس اللوحة */
function headerTools(){
  if($('cshHdrTools'))return;
  var hdr=document.querySelector('#cshHdr')||document.querySelector('header.top')||document.querySelector('header');
  if(!hdr)return;
  var b=document.createElement('button');
  b.type='button';b.id='cshHdrTools';b.title='أدوات';b.setAttribute('aria-label','أدوات');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  b.style.cssText='position:absolute;top:50%;left:67%;transform:translate(-50%,-50%);width:36px;height:36px;min-width:36px;'
   +'border-radius:50%;background:linear-gradient(180deg,#f0c97a,#e2b04e);border:1px solid #c9963c;color:#3b2108;display:flex;align-items:center;'
   +'justify-content:center;z-index:6;cursor:pointer;padding:0;margin:0;box-shadow:none';
  var sv=b.querySelector('svg'); if(sv) sv.style.cssText='width:20px;height:20px;display:block';
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();togglePanel()});
  try{ var st=getComputedStyle(hdr); if(st.position==='static') hdr.style.position='relative'; }catch(e){}
  hdr.appendChild(b);
  var miniBtn=$('cshMiniBtn'); if(miniBtn) miniBtn.style.display='none';
}

function togglePanel(on){
  var open=(typeof on==='boolean')?on:!document.body.classList.contains('cshToolsOpen');
  document.body.classList.toggle('cshToolsOpen',open);
  var t=$('cshMiniBtn');if(t)t.setAttribute('aria-expanded',open?'true':'false');
}
function openSheet(){togglePanel(true)}
/* أزرار الهيدر: أيقونة واسم ثابتين بدل ما يتقروا من محتوى الزرار */
var ACTS={cshSafetyTools:['💾','نسخة احتياطية'],cshAudioTools:['🔊','الصوت'],cshAiFab:['✨','ملخصات AI'],
  cshLinksBtn:['🔗','روابط المتدربين'],cshSocialBtn:['🏆','الإحالات والترتيب']};
/* دول صناديق مش أزرار، والضغط على الصندوق نفسه مكانش بيعمل حاجة */
function special(id){
  if(id==='cshSafetyTools'&&window.cshOpenDataCard){window.cshOpenDataCard();return true}
  if(id==='cshAudioTools'){
    var box=$('cshAudioTools'),pn=$('cshAudioPanel');if(!box||!pn)return false;
    var home=box.parentNode;document.body.appendChild(box);pn.classList.add('open');
    var close=function(e){
      if(box.contains(e.target)&&e.target.id!=='cshAudioToggle')return;
      pn.classList.remove('open');home.appendChild(box);document.removeEventListener('click',close,true);
    };
    setTimeout(function(){document.addEventListener('click',close,true)},0);
    return true;
  }
  return false;
}
/* كل زرار في الهيدر بيتحوّل صف جوه «أدوات» بدل ما يفضل عايم */
function foldHeaderActions(){
  var row=document.getElementById('cshTopActions');if(!row)return;
  var box=document.querySelector('#cshMiniPanel .acts');if(!box)return;
  var seen={};
  [].forEach.call(row.children,function(el){
    if(!el||el.id==='cshMini')return;
    if(el.id==='cshFeaturesBtn')return; /* التواصل في «أدوات» هو اللي بيفتح الشات */
    var id=el.id;if(!id){id='cshAct'+Math.random().toString(36).slice(2,8);try{el.id=id}catch(e){return}}
    if(seen[id])return;seen[id]=1;
    var known=ACTS[id];
    if(known){
      if(box.querySelector('[data-act="'+id+'"]'))return;
      var k=document.createElement('button');k.type='button';k.dataset.act=id;
      k.innerHTML='<i>'+known[0]+'</i><span>'+known[1]+'</span>';
      box.appendChild(k);return;
    }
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
  /* الشريط القديم بيتعاد بناؤه من غير data-page، فبنعرف الصفحة من القسم الظاهر نفسه */
  var sec=[].filter.call(document.querySelectorAll('[id^="page-"]'),function(e){return e.offsetParent})[0];
  if(sec)active=sec.id.slice(5);
  if(location.pathname.indexOf('requests.html')>=0)active='requests';
  var bar=$(BAR);if(!bar)return;
  [].forEach.call(bar.children,function(b){var p=b.dataset.p;
    if(p){b.classList.toggle('on',p===active);return}
    /* خانة «أدوات» تنوّر بس لما تكون في صفحة من صفحاتها */
    b.classList.toggle('on',TOOLS.some(function(t){return t[0]===active}))});
  var side=$('cshSide');if(side){[].forEach.call(side.querySelectorAll('button[data-p]'),function(b){b.classList.toggle('on',b.dataset.p===active)})}
}
function boot(){build();foldHeaderActions();setInterval(function(){build();foldHeaderActions();paint()},1500);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSHCoachNav={build:build,press:press,paint:paint};
})();

/* library: three per row on laptop/desktop (>=1000px), unchanged one-per-row below that */
(function(){
  if(document.getElementById('cshLibGrid'))return;
  var st=document.createElement('style');st.id='cshLibGrid';
  st.textContent='@media (min-width:1000px){'
   +'#exerciseList{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important}'
   +'#exerciseList .exc{display:flex;flex-direction:column!important;align-items:stretch!important;margin:0!important;padding:8px!important;gap:6px!important;border-radius:14px!important;height:auto!important}'
   +'#exerciseList .exc>*{width:100%!important;max-width:100%!important;flex:0 0 auto!important}'
   +'#exerciseList .exc img{width:100%!important;height:128px!important;object-fit:cover!important;object-position:center!important;border-radius:12px!important;display:block!important;margin:0!important}'
   +'#exerciseList .exc h3{font-size:13.5px!important;margin:2px 0!important;line-height:1.35!important;text-align:right!important}'
   +'#exerciseList .exc .exercise-actions,#exerciseList .exc .exc-actions{flex-wrap:wrap!important;gap:6px!important}'
   +'#exerciseList .exc button,#exerciseList .exc .btn{font-size:11.5px!important;padding:6px 8px!important;white-space:nowrap!important}'
   +'}';
  (document.head||document.documentElement).appendChild(st);
})();

/* saved programs: two per row on laptop/desktop (>=1000px) */
(function(){
  if(document.getElementById('cshProgGrid'))return;
  var st=document.createElement('style');st.id='cshProgGrid';
  st.textContent='@media (min-width:1000px){'
   +'#page-saved .cshGrpBody{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;align-items:start!important}'
   +'#page-saved .cshGrpBody>*{min-width:0!important}'
   +'#page-saved .cshGrpBody>*:not(.saveditem){grid-column:1/-1!important}'
   +'#page-saved .cshGrpBody .saveditem{width:100%!important;margin:0!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:8px!important;padding:10px 12px!important}'
   +'#page-saved .cshGrpBody .saveditem .actions{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;width:100%!important;margin:0!important}'
   +'#page-saved .cshGrpBody .saveditem .actions .btn,#page-saved .cshGrpBody .saveditem .actions button{font-size:12px!important;padding:6px 2px!important;white-space:nowrap!important;min-height:34px!important}'
   +'}';
  (document.head||document.documentElement).appendChild(st);
})();

/* منشئ البرنامج: اختيار التمارين بعرض الصفحة كامل، تلاتة في الصف على اللابتوب/الديسكتوب،
   ومن غير أي ارتفاع ثابت أو قص — الكارت بيبان كامل. */
(function(){
  if(document.getElementById('cshBuilderChooser'))return;
  var st=document.createElement('style');st.id='cshBuilderChooser';
  st.textContent='@media (min-width:1000px){'
   +'#page-builder .builder{grid-template-columns:1fr!important}'
   +'#page-builder .builder>.panel{width:100%!important;max-width:100%!important}'
   +'#builderChoices{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important;'
   +'height:auto!important;max-height:none!important;overflow:visible!important;align-items:start!important}'
   +'#builderChoices>*{min-width:0!important;margin:0!important}'
   +'}'
   +'@media (max-width:999px){#builderChoices{grid-template-columns:1fr!important}}';
  (document.head||document.documentElement).appendChild(st);
})();

/* مكتبة التمارين ومنتقي التمارين: أول 20 تمرين، وزر «المزيد» بيجيب 20 كمان.
   البحث والفلاتر بيشتغلوا على المجموعة كلها: لو فيه بحث أو فلتر شغّال بنعرض كل النتائج،
   ولما البحث يتفرّغ بنرجع لأول 20. */
(function(){
  var PAGE=20;
  var TARGETS=[{sel:'#exerciseList',btn:'cshMoreLib',flt:'#search,#filterSection,#filterSchool,#filterEquipment,#filterFavorites',chk:''},{sel:'#builderChoices',btn:'cshMoreBuilder',flt:'#builderSearch',chk:'#muscleChoices input:checked'}];
  var state={};

  function visible(el){return !!(el && (el.offsetWidth||el.offsetHeight||el.getClientRects().length))}
  function filterActive(sel){
    var t=null;for(var q=0;q<TARGETS.length;q++){if(TARGETS[q].sel===sel)t=TARGETS[q]}
    if(!t)return false;
    var ins=document.querySelectorAll(t.flt||'x');
    for(var i=0;i<ins.length;i++){var el=ins[i];if(el.type==='hidden'||!visible(el))continue;var vv=String(el.value||'').trim();if(el.tagName==='SELECT'&&(vv==='all'||vv==='0'))continue;if(vv)return true}
    var chk=document.querySelectorAll(t.chk||'x');
    for(var k=0;k<chk.length;k++){if(visible(chk[k]))return true}
    return false;
  }

  function apply(sel,btnId){
    var box=document.querySelector(sel);
    if(!box)return;
    var kids=[].slice.call(box.children).filter(function(c){return !c.hasAttribute('data-csh-more')});
    var btn=document.getElementById(btnId);
    var active=filterActive(sel);
    if(!state[sel])state[sel]={shown:PAGE};
    if(active){ state[sel].shown=kids.length; }
    var shown=Math.min(state[sel].shown||PAGE, kids.length);
    kids.forEach(function(c,i){ c.style.display = (active || i<shown) ? '' : 'none'; });
    var hiddenCount=kids.length-shown;
    if(!active && hiddenCount>0){
      if(!btn){
        btn=document.createElement('button');
        btn.id=btnId;btn.type='button';btn.className='btn csh-more';
        btn.style.cssText='display:block;margin:12px auto 4px;min-width:180px;font:800 13px Cairo,system-ui,sans-serif';
        box.insertAdjacentElement('afterend',btn);
        btn.addEventListener('click',function(){ state[sel].shown=(state[sel].shown||PAGE)+PAGE; apply(sel,btnId); });
      }
      btn.hidden=false;
      btn.textContent='المزيد ('+hiddenCount+' فاضل)';
    }else if(btn){
      btn.hidden=true;
    }
  }
  function applyAll(){ TARGETS.forEach(function(t){ apply(t.sel,t.btn); }); }

  function boot(){
    if(!document.getElementById('cshMoreCss')){
      var st=document.createElement('style');st.id='cshMoreCss';
      st.textContent='.csh-more{border:1.5px solid #7d420e;background:#fff;color:#7d420e;border-radius:12px;padding:10px 16px;cursor:pointer}'
        +'.csh-more:hover{background:#7d420e;color:#f7e7d0}';
      document.head.appendChild(st);
    }
    applyAll();
    TARGETS.forEach(function(t){
      var box=document.querySelector(t.sel);
      if(box && !box._cshPager){
        var mo=new MutationObserver(function(){ setTimeout(function(){ apply(t.sel,t.btn); },50); });
        mo.observe(box,{childList:true});
        box._cshPager=1;
      }
    });
  }
  document.addEventListener('input',function(e){
    var el=e.target;
    if(!el)return;
    if(el.tagName==='SELECT'||el.tagName==='INPUT'){ state={}; setTimeout(applyAll,120); }
  },true);
  document.addEventListener('change',function(e){
    var el=e.target;if(!el)return;
    if(el.tagName==='SELECT'||el.tagName==='INPUT'){ state={}; setTimeout(applyAll,120); }
  },true);
  setInterval(function(){ TARGETS.forEach(function(t){ var b=document.querySelector(t.sel); if(b && !b._cshPager){ boot(); } }); }, 4000);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* كارت المتدرب على اللابتوب: صف واحد، الكلام يمين والأزرار في صف أفقي، وبلوك «البرنامج لسه ما وصلش» سطر لوحده. */
(function(){
  if(document.getElementById('cshClientCardLayout'))return;
  var st=document.createElement('style');st.id='cshClientCardLayout';
  st.textContent='@media (min-width:761px){'
   +'#clientList .client-card{display:flex!important;flex-direction:row!important;align-items:flex-start!important;flex-wrap:wrap!important;gap:10px 12px!important;width:100%!important}'
   +'#clientList .client-card>div:first-child{flex:1 1 320px!important;min-width:220px!important;width:auto!important}'
   +'#clientList .client-card .csh-online{flex:1 1 100%!important;width:100%!important;max-width:100%!important;order:9!important;margin:6px 0 0!important;position:static!important}'
   +'#clientList .client-card .actions{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:6px!important;flex:0 0 auto!important;width:auto!important;margin:0!important;align-items:center!important}'
   +'#clientList .client-card .actions .btn,#clientList .client-card .actions button{width:auto!important;min-width:0!important;flex:0 0 auto!important;white-space:nowrap!important}'
   +'#clientList .csh-ts{flex:1 1 100%!important;order:8!important}'
   +'}';
  (document.head||document.documentElement).appendChild(st);
})();

/* الرئيسية: «شغل النهاردة» — المتدربين اللي محتاجين متابعة، والاشتراكات اللي خلصت.
   بيقرا من نفس البيانات الموجودة، وكل سطر بيفتح صفحة المتدربين على الفلتر بتاعه. */
(function(){
  function $(id){return document.getElementById(id)}
  function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
  function pad(n){return String(n).padStart(2,'0')}
  function today(){var n=new Date();return n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(n.getDate())}
  function daysSince(s){var a=String(s||'').split('-');if(a.length!==3)return null;var t=new Date(+a[0],+a[1]-1,+a[2]);if(isNaN(t.getTime()))return null;var n=new Date();n.setHours(0,0,0,0);return Math.round((n-t)/864e5)}
  function daysTo(s){var a=String(s||'').split('-');if(a.length!==3)return null;var t=new Date(+a[0],+a[1]-1,+a[2]);if(isNaN(t.getTime()))return null;var n=new Date();n.setHours(0,0,0,0);return Math.round((t-n)/864e5)}
  function lastGap(id,logs,habs,att){
    var best='';
    [logs,habs,att].forEach(function(arr){if(!Array.isArray(arr))return;arr.forEach(function(x){if(x&&String(x.clientId)===String(id)&&x.date){var d=String(x.date).slice(0,10);if(d>best)best=d}})});
    if(!best)return null;return daysSince(best);
  }
  function state(c,t){
    var st=String(c&&c.membershipStatus||''),end=String(c&&c.membershipEnd||'').slice(0,10);
    var hasDate=/^\d{4}-\d{2}-\d{2}$/.test(end);
    var suspended=st==='معلق';
    var expired=st==='منتهي'||(hasDate&&end<t);
    return {suspended:suspended,expired:expired,hasDate:hasDate};
  }
  function names(list){
    var n=list.slice(0,3).map(function(c){var nm=String(c.name||'').replace(/[&<>]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[m]});var dd=(c&&c.days!=null)?' <span style="font:600 11.5px Cairo,system-ui;color:#9a7b3e">('+c.days+' يوم)</span>':'';return '<b style="font-weight:800">'+nm+'</b>'+dd}).join('، ');
    if(list.length>3)n+=' و'+(list.length-3)+' كمان';
    return n;
  }
  function goFilter(kind){
    try{
      var side=document.querySelector('#cshSide button[data-p="clients"]');
      if(side)side.click(); else if(typeof go==='function')go('clients');
      setTimeout(function(){
        var sel=document.getElementById('clientStatusFilter');
        if(sel){ sel.value=(kind==='expired'?'expired':'absent'); sel.dispatchEvent(new Event('change',{bubbles:true})); }
      },500);
    }catch(e){console.error("[csh]",e)}
  }
  function weekPanel(){
    var cl=jget('csh_clients_v1',[]);
    var since=new Date();since.setDate(since.getDate()-7);
    var sd=since.getFullYear()+'-'+pad(since.getMonth()+1)+'-'+pad(since.getDate());
    var news=(cl||[]).filter(function(c){var v=String(c&&c.membershipStart||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(v)&&v>=sd});
    var pays=(jget('csh_payments_v1',[])||[]).filter(function(p){var v=String(p&&p.date||'').slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(v)&&v>=sd});
    var total=pays.reduce(function(a,p){return a+(Number(p&&p.amount)||0)},0);
    var reqN=null;
    try{var rq=$('cshReqHome');if(rq){var bq=rq.querySelector('h3 span');if(bq){var tq=String(bq.textContent).replace(/[\u0660-\u0669]/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)});var nq=Number(tq);if(tq!==''&&!isNaN(nq))reqN=nq}}}catch(e){console.error("[csh]",e)}
    var line=function(k,v){return '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px dashed #d4a44333"><span style="font:600 12.5px Cairo,system-ui">'+k+'</span><b style="font:800 13px Cairo,system-ui;text-align:end">'+v+'</b></div>'};
    var money=total?total.toLocaleString('ar-EG-u-nu-latn')+' جنيه':'';
    return '<details style="border-top:1px solid #d4a44333">'
      +'<summary style="padding:12px 14px;cursor:pointer;font:800 13.5px Cairo,system-ui">📊 تقرير الأسبوع <span style="font:600 11.5px Cairo,system-ui;color:#7a6a55">آخر 7 أيام</span></summary>'
      +'<div style="padding:0 14px 12px">'
      +line('متدربين جدد', news.length?(news.length+' — '+news.slice(0,3).map(function(c){return String(c.name||'')}).join('، ')):'مفيش جديد')
      +line('مدفوعات', pays.length?(pays.length+' دفعة — '+money):'مفيش مدفوعات')
      +line('طلبات مستنية', reqN==null?'من الحساب — افتح «طلبات»':String(reqN))
      +'</div></details>';
  }
  function paint(){
    var host=$('page-home');if(!host)return;
    var cl=jget('csh_clients_v1',[]);
    if(!cl.length){var old=$('cshToday');if(old)old.remove();return}
    var logs=jget('csh_logs_v1',[]),habs=jget('csh_habits_v1',[]),att=jget('csh_attendance_v1',[]),t=today();
    var expired=[],follow=[],soon=[];
    cl.forEach(function(c){
      var st=state(c,t);
      if(st.expired)expired.push(c);
      else if(st.hasDate){var left=daysTo(String(c.membershipEnd||'').slice(0,10));if(left!=null&&left>=0&&left<=3)soon.push(c)}
      var g=lastGap(c.id,logs,habs,att);
      if(g!=null&&g>=7&&!st.expired)follow.push(c);
    });
    try{if(window.cshAbsent&&typeof window.cshAbsent.list==='function'){var ab=window.cshAbsent.list();if(ab&&ab.length)follow=ab.filter(function(r){return !expired.some(function(c){return String(c.id)===String(r.id)})}).map(function(r){return {id:r.id,name:r.name,days:r.days}})}}catch(e){console.error("[csh]",e)}
    var el=$('cshToday');
    if(!el){
      el=document.createElement('section');
      el.id='cshToday';el.className='home-panel';
      el.style.cssText='margin:12px 0;padding:0;border:1px solid #d4a44366;overflow:hidden';
      var hero=$('homeHero')||host.querySelector('.hero');
      if(hero&&hero.parentNode)hero.parentNode.insertBefore(el,hero.nextSibling);else host.insertBefore(el,host.firstChild);
    }
    var row=function(icon,title,list,kind,empty){
      return '<div class="csh-today-row" data-k="'+kind+'" style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-top:1px solid #d4a44333">'
        +'<span style="font-size:19px">'+icon+'</span>'
        +'<div style="flex:1;min-width:0"><div style="font:800 13.5px Cairo,system-ui;margin-bottom:2px">'+title
        +' <span style="display:inline-block;min-width:22px;padding:1px 8px;border-radius:99px;background:#d4a443;color:#191308;font-weight:800;text-align:center;font-size:12px">'+list.length+'</span></div>'
        +'<div style="font:600 12.5px Cairo,system-ui;color:#7a6a55;line-height:1.7">'+(list.length?names(list):empty)+'</div></div>'
        +(list.length?'<button type="button" class="btn csh-today-go" data-k="'+kind+'" style="flex:0 0 auto;min-height:34px;padding:6px 12px;font-size:12.5px">افتح</button>':'')
        +'</div>';
    };
    var nWait=follow.length+soon.length+expired.length;
    var openToday=jget('csh_today_open','')==='1';
    var badge=nWait?('<span style="display:inline-block;min-width:22px;padding:1px 8px;border-radius:99px;background:#d4a443;color:#191308;font-weight:800;text-align:center;font-size:12px">'+nWait+'</span>')
                   :('<span style="font:600 12px Cairo,system-ui;color:#7a6a55">مفيش حاجة مستنية</span>');
    el.innerHTML='<button type="button" id="cshTodayHead" aria-expanded="'+(openToday?'true':'false')+'" style="width:100%;display:flex;align-items:center;gap:8px;padding:12px 14px;background:transparent;border:0;cursor:pointer;font:800 15px Cairo,system-ui;color:inherit;text-align:start">'
      +'<span>شغل النهاردة</span>'+badge
      +'<span id="cshTodayChev" style="margin-inline-start:auto;font-size:13px;color:#7a6a55">'+(openToday?'▲':'▼')+'</span></button>'
      +'<div id="cshTodayBody"'+(openToday?'':' style="display:none"')+'>'
      +row('📥','طلبات مستنية تأكيدك',[],'requests','افتح «طلبات» تشوف اللي مستني')
      +row('👥','متدربين محتاجين متابعة',follow,'follow','مش باين من 7 أيام')
      +row('🔔','اشتراكات قربت تخلص',soon,'soon','مفيش اشتراك قرب يخلص في 3 أيام')
      +row('⏳','اشتراكات خلصت',expired,'expired','مفيش اشتراك خلص')
      +weekPanel()
      +'</div>';
    var headToday=$('cshTodayHead');
    if(headToday)headToday.onclick=function(){
      var body=$('cshTodayBody');if(!body)return;
      var show=body.style.display==='none';
      body.style.display=show?'':'none';
      try{localStorage.setItem('csh_today_open',show?'1':'0')}catch(e){console.error("[csh]",e)}
      headToday.setAttribute('aria-expanded',show?'true':'false');
      var ch=$('cshTodayChev');if(ch)ch.textContent=show?'▲':'▼';
    };
    [].forEach.call(el.querySelectorAll('.csh-today-go'),function(b){
      b.onclick=function(){
        var k=b.getAttribute('data-k');
        if(k==='requests'){location.href='requests.html';return}
        goFilter(k==='expired'?'expired':'absent');
      };
    });
  }
  var t=null;
  function soon(){ if(t)return; t=setTimeout(function(){t=null;paint()},120); }
  window.addEventListener('storage',soon);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')soon()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){paint();setInterval(paint,15000)});
  else {paint();setInterval(paint,15000)}
})();

/* الموبايل: كارتين في الصف — المكتبة ومنتقي التمارين. الديسكتوب (>=1000px) زي ما هو. */
(function(){
  if(document.getElementById('cshPhoneCards2'))return;
  var st=document.createElement('style');st.id='cshPhoneCards2';
  st.textContent='@media (max-width:999px){'
   +'#exerciseList{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;align-items:start!important}'
   +'#exerciseList .exc{display:flex!important;flex-direction:column!important;align-items:stretch!important;margin:0!important;padding:7px!important;gap:4px!important;min-width:0!important;height:auto!important;border-radius:13px!important}'
   +'#exerciseList .exc>*{width:100%!important;max-width:100%!important;min-width:0!important;flex:0 0 auto!important}'
   +'#exerciseList .exc .exc-body{display:contents!important}'
   +'#exerciseList .exc .exc-anat{padding:0!important;margin:0!important;border:0!important;background:transparent!important;width:100%!important;max-width:100%!important;height:auto!important;overflow:hidden!important;border-radius:10px!important}'
   +'#exerciseList .exc .exc-anat img{width:100%!important;height:94px!important;object-fit:cover!important;object-position:center!important;border-radius:10px!important;display:block!important;margin:0!important}'
   +'#exerciseList .exc .exc-anat svg{width:100%!important;height:94px!important;max-height:94px!important}'
   +'#exerciseList .exc h3{font-size:11.5px!important;line-height:1.3!important;margin:0!important;text-align:right!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important}'
   +'#exerciseList .exc small{font-size:9.5px!important;line-height:1.25!important;margin:0!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important}'
   +'#exerciseList .exc .exc-tags{display:flex!important;flex-wrap:wrap!important;gap:3px!important;margin:0!important;max-height:20px!important;overflow:hidden!important}'
   +'#exerciseList .exc .exc-tags .tg{font-size:8.5px!important;padding:1px 4px!important;margin:0!important;line-height:1.5!important}'
   +'#exerciseList .exc .exc-mus{font-size:9px!important;line-height:1.25!important;margin:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}'
   +'#exerciseList .exc .exercise-actions{display:grid!important;grid-template-columns:1fr 1fr!important;gap:4px!important;margin:2px 0 0!important;width:100%!important}'
   +'#exerciseList .exc .exercise-actions .btn:first-child{grid-column:1/-1}'
   +'#exerciseList .exc button,#exerciseList .exc .btn{font-size:10px!important;padding:5px 2px!important;min-height:0!important;width:100%!important;white-space:nowrap!important;border-radius:9px!important;line-height:1.3!important}'
   +'#builderChoices{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;align-items:start!important;height:auto!important;max-height:none!important;overflow:visible!important}'
   +'#builderChoices .builder-choice{display:flex;flex-direction:column!important;align-items:stretch!important;gap:4px!important;padding:7px!important;margin:0!important;min-width:0!important;border-radius:12px!important}'
   +'#builderChoices .builder-choice>*{width:100%!important;max-width:100%!important;min-width:0!important;flex:0 0 auto!important}'
   +'#builderChoices .builder-choice>img,#builderChoices .builder-choice img.csh-still{width:100%!important;height:84px!important;object-fit:cover!important;border-radius:9px!important;display:block!important;margin:0!important}'
   +'#builderChoices .builder-choice strong{font-size:11px!important;line-height:1.3!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important}'
   +'#builderChoices .builder-choice small{font-size:9px!important;line-height:1.2!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin:0!important}'
   +'#builderChoices .builder-choice .btn{font-size:10px!important;padding:5px 2px!important;min-height:0!important;width:100%!important;margin:0!important;white-space:nowrap!important;border-radius:9px!important;line-height:1.3!important}'
   +'}';
  (document.head||document.documentElement).appendChild(st);
})();

/* رابط «أكواد الخصم» جوه لوحة الأدوات */
(function(){
  function add(){
    var p=document.getElementById('cshMiniPanel');
    if(!p||document.getElementById('cshDiscLink'))return;
    var a=document.createElement('a');
    a.id='cshDiscLink';a.href='discounts.html';
    a.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:60px;padding:8px 4px;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--txt);font:800 10.5px/1.3 Cairo,system-ui,sans-serif;text-decoration:none;text-align:center';
    a.innerHTML='<span style="font-size:15px;line-height:1">\ud83c\udff7\ufe0f</span><span>\u0623\u0643\u0648\u0627\u062f \u0627\u0644\u062e\u0635\u0645</span>';
    var acts=p.querySelector('.acts')||p;
    acts.appendChild(a);
  }
  setInterval(add,1500);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();

/* ملخص «شغل النهاردة» للإشعار اليومي على الموبايل.
   متوقف افتراضيًا (ON=false) لحد ما العامل الجديد يتنشر على Cloudflare.
   لما يتفتح: بيبعت نفس أرقام الرئيسية للعامل، والعامل بيبعتها في الميعاد. */
(function(){
  var ON=true;                                   /* المفتاح — اتفتح بعد نشر العامل */
  if(!ON)return;
  var WORKER='https://csh-push.cshcoach.workers.dev';   /* مفيش سر هنا: توكن دخول الكابتن من Firebase */
  var LAST='csh_digest_last', MIN=30*60000;
  function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
  function pad(n){return String(n).padStart(2,'0')}
  function today(){var n=new Date();return n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(n.getDate())}
  function daysTo(s){var a=String(s||'').split('-');if(a.length!==3)return null;var t=new Date(+a[0],+a[1]-1,+a[2]);if(isNaN(t.getTime()))return null;var n=new Date();n.setHours(0,0,0,0);return Math.round((t-n)/864e5)}
  function build(){
    var cl=jget('csh_clients_v1',[]);if(!cl.length)return '';
    var t=today(),soon=[],dead=[],follow=[];
    cl.forEach(function(c){
      var st=String(c&&c.membershipStatus||''),end=String(c&&c.membershipEnd||'').slice(0,10);
      var hasDate=/^\d{4}-\d{2}-\d{2}$/.test(end);
      var expired=st==='منتهي'||(hasDate&&end<t);
      if(expired)dead.push(c);
      else if(hasDate){var l=daysTo(end);if(l!=null&&l>=0&&l<=7)soon.push(c)}
    });
    try{if(window.cshAbsent&&typeof window.cshAbsent.list==='function'){var ab=window.cshAbsent.list()||[];follow=ab.filter(function(r){return !dead.some(function(c){return String(c.id)===String(r.id)})})}}catch(e){console.error("[csh]",e)}
    var noDate=cl.filter(function(c){var e=String(c&&c.membershipEnd||'').slice(0,10);return !/^\d{4}-\d{2}-\d{2}$/.test(e)}).length;
    if(!soon.length&&!dead.length&&!follow.length&&!noDate)return 'مفيش حاجة مستنياك النهاردة';
    var parts=[];
    if(follow.length)parts.push('متابعة '+follow.length+(follow[0]?' — '+String(follow[0].name||''):''));
    if(soon.length)parts.push('قربوا يخلصوا '+soon.length);
    if(dead.length)parts.push('خلصوا '+dead.length);
    if(noDate)parts.push('من غير تاريخ '+noDate);
    return parts.join(' · ');
  }
  function note(msg,bad){
    try{var el=document.getElementById('cshSyncStrip');if(el&&bad){el.textContent=msg;el.style.background='#fdeceb';el.style.color='#9b2c22'}}catch(e){console.error("[csh]",e)}
    try{console.warn('digest',msg)}catch(e){console.error("[csh]",e)}
  }
  /* الشريط مشترك مع مزامنة المتدربين: بنمسح رسالتنا إحنا بس لما الإرسال ينجح،
     عشان خطأ قديم ما يفضلش أحمر على الشاشة بعد ما الدنيا رجعت تمام. */
  function clearNote(){
    try{var el=document.getElementById('cshSyncStrip');if(el&&String(el.textContent||'').indexOf('الإشعار اليومي')===0){el.textContent='';el.style.background='#f3f0ea';el.style.color='#5a4a33'}}catch(e){console.error("[csh]",e)}
  }
  async function send(){
    var text=build();if(!text)return;
    var last=jget(LAST,{});if(last.text===text&&(Date.now()-Number(last.at||0))<MIN)return;
    var tk='';
    try{ if(window.cshAiGetToken) tk=await window.cshAiGetToken(true); }catch(e){ note('الإشعار اليومي مش بيتبعت — '+((e&&e.message)||'سجّل دخول الكابتن'),true); return }
    if(!tk){ note('الإشعار اليومي مش بيتبعت — مفيش تسجيل دخول',true); return }
    fetch(WORKER+'/digest',{signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined),method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},body:JSON.stringify({text:text})})
      .then(function(r){return r.json().catch(function(){return {ok:false,err:'bad-json'}}).then(function(j){return {s:r.status,j:j}})})
      .then(function(o){
        if(o.j&&o.j.ok){try{localStorage.setItem(LAST,JSON.stringify({text:text,at:Date.now(),status:o.s}))}catch(e){console.error("[csh]",e)};clearNote()}
        else note('الإشعار اليومي مش بيتبعت — '+(o.j&&(o.j.err||o.j.error)||o.s),true);
      })
      .catch(function(e){note('الإشعار اليومي مش بيتبعت — الشبكة',true)});
  }
  setTimeout(send,8000);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')setTimeout(send,4000)});
})();
