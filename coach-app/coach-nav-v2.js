/* شريط سفلي بأربعة: الرئيسية / طلبات / المتدربين / البرامج — والباقي جوه «أدوات» (تلاتة في الصف).
   مفيش نقل عناصر: كل مربع بيضغط الزرار الأصلي، والأصلي مخفي في مكانه. */
(function(){
'use strict';
window.CSH_NAV_VER='csh-nav-27';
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
    document.addEventListener('click',function(e){if(!wrap.contains(e.target))togglePanel(false)});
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
  var row=document.getElementById('cshTopActions');if(!row)return;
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
   +'#exerciseList .exc{display:flex!important;flex-direction:column!important;align-items:stretch!important;margin:0!important;padding:8px!important;gap:6px!important;border-radius:14px!important;height:auto!important}'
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

/* صفحة المتدربين: بحث + فلتر حالة + حالة وآخر نشاط على كل كارت.
   بيقرا من نفس المفاتيح الموجودة — مفيش تخزين جديد ومفيش حقل جديد. */
(function(){
  var BAR='cshTraineeBar', Q='';
  function $(id){return document.getElementById(id)}
  function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
  function pad(n){return String(n).padStart(2,'0')}
  function today(){var n=new Date();return n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(n.getDate())}
  function d2(s){var a=String(s).split('-');if(a.length!==3)return null;var t=new Date(+a[0],+a[1]-1,+a[2]);return isNaN(t.getTime())?null:t}
  function daysSince(s){var t=d2(s);if(!t)return null;var n=new Date();n.setHours(0,0,0,0);return Math.round((n-t)/864e5)}
  function norm(v){return String(v==null?'':v).replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064Aa-zA-Z0-9]/g,'').toLowerCase()}
  function nf(n){return String(n)}
  function css(){
    if($('cshTraineeCss'))return;
    var st=document.createElement('style');st.id='cshTraineeCss';
    st.textContent='#cshTraineeBar{margin:0 0 12px}'
     +'#cshTraineeBar .csh-q{display:flex;gap:8px;align-items:center;margin:0 0 8px}'
     +'#cshTraineeBar input{flex:1;min-width:0;padding:10px 12px;border:1.5px solid #d4b48a;border-radius:12px;background:#fff;font:600 13.5px Cairo,system-ui,sans-serif;color:#3b2108}'
     +'#cshTraineeBar input:focus{outline:none;border-color:#7d420e}'
     +'#cshTraineeBar .csh-chips{display:flex;gap:6px;flex-wrap:wrap}'
     +'#cshTraineeBar .csh-chip{border:1.5px solid #d4b48a;background:#fff;color:#5a3a17;border-radius:999px;padding:6px 11px;font:800 12px Cairo,system-ui,sans-serif;cursor:pointer;white-space:nowrap}'
     +'#cshTraineeBar .csh-chip b{font-weight:800;opacity:.75;margin-inline-start:4px}'
     +'#cshTraineeBar .csh-chip.on{background:#7d420e;color:#f7e7d0;border-color:#7d420e}'
     +'#clientList .csh-ts{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 2px}'
     +'#clientList .csh-pill{font:800 11.5px Cairo,system-ui,sans-serif;border-radius:999px;padding:3px 9px;border:1px solid transparent}'
     +'#clientList .csh-p-active{background:#e8f4ea;color:#1f6b32;border-color:#a9d3b4}'
     +'#clientList .csh-p-near{background:#fff3e0;color:#8a4b00;border-color:#e9c08a}'
     +'#clientList .csh-p-end{background:#fdeceb;color:#9b2c22;border-color:#e6a9a4}'
     +'#clientList .csh-p-paused{background:#eef0f3;color:#4a5261;border-color:#c8ced8}'
     +'#clientList .csh-p-nodate{background:#f3f0ea;color:#6b5c46;border-color:#d6cbb8}'
     +'#clientList .csh-la{font:600 12px Cairo,system-ui,sans-serif;color:#7a6a55}';
    (document.head||document.documentElement).appendChild(st);
  }
  function statusOf(c){
    var st=String(c&&c.membershipStatus||'');
    if(st==='معلق')return {k:'paused',t:'معلق'};
    if(st==='منتهي')return {k:'end',t:'منتهي'};
    var end=String(c&&c.membershipEnd||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(end))return {k:'nodate',t:'بدون تاريخ اشتراك'};
    var left=-1*daysSince(end);
    if(left<0)return {k:'end',t:'منتهي'};
    if(left<=7)return {k:'near',t:'قرب ينتهي'};
    return {k:'active',t:'نشط'};
  }
  function lastOf(id,logs,habs,att){
    var best='';
    [logs,habs,att].forEach(function(a){if(!Array.isArray(a))return;a.forEach(function(x){if(x&&x.clientId===id&&x.date){var d=String(x.date).slice(0,10);if(d>best)best=d}})});
    return best;
  }
  function label(g){
    if(g==null)return 'مفيش نشاط مسجل';
    if(g<=0)return 'آخر نشاط: النهاردة';
    if(g===1)return 'آخر نشاط: إمبارح';
    return 'آخر نشاط: من '+nf(g)+' يوم';
  }
  function data(){
    var cl=jget('csh_clients_v1',[]),logs=jget('csh_logs_v1',[]),habs=jget('csh_habits_v1',[]),att=jget('csh_attendance_v1',[]),ph=jget('csh_phones_v1',{});
    var by={};cl.forEach(function(c){by[String(c.id)]=c});
    return {cl:cl,by:by,logs:logs,habs:habs,att:att,ph:ph};
  }
  function cards(){return [].slice.call(document.querySelectorAll('#clientList .client-card'))}
  function decorate(){
    var d=data(),list=cards();
    if(!list.length)return;
    list.forEach(function(card){
      var id=card.getAttribute('data-client-id'),c=d.by[id];
      if(!c)return;
      var s=statusOf(c),g=daysSince(lastOf(id,d.logs,d.habs,d.att));
      var row=card.querySelector('.csh-ts');
      if(!row){row=document.createElement('div');row.className='csh-ts';
        var act=card.querySelector('.actions');if(act&&act.parentNode===card)card.insertBefore(row,act);else card.appendChild(row)}
      row.innerHTML='<span class="csh-pill csh-p-'+s.k+'">'+s.t+'</span><span class="csh-la">'+label(g)+'</span>';
      card.setAttribute('data-csh-status',s.k);
      card.setAttribute('data-csh-gap',g==null?'-':String(g));
      var nm=norm(c.name)+'|'+norm(c.phone||d.ph[id]||'');
      card.setAttribute('data-csh-q',nm);
    });
  }
  function matches(card,chip){
    var q=norm(Q);
    if(q){
      var hay=card.getAttribute('data-csh-q')||'';
      if(hay.indexOf(q)<0)return false;
    }
    if(!chip||chip==='all')return true;
    var st=card.getAttribute('data-csh-status'),g=card.getAttribute('data-csh-gap');
    if(chip==='absent'){var n=g==='-'?-1:Number(g);return n>=7}
    return st===chip;
  }
  function apply(){
    var chip=(BAR&&$(BAR)&&$(BAR).getAttribute('data-chip'))||'all';
    var list=cards(),counts={all:0,active:0,near:0,end:0,paused:0,absent:0,nodate:0};
    list.forEach(function(card){
      var q=norm(Q),okq=true;
      if(q){var hay=card.getAttribute('data-csh-q')||'';okq=hay.indexOf(q)>=0}
      if(okq){
        counts.all++;
        var st=card.getAttribute('data-csh-status');if(counts[st]!=null)counts[st]++;
        var g=card.getAttribute('data-csh-gap');if(g!=='-'&&Number(g)>=7)counts.absent++;
      }
      card.style.display=matches(card,chip)?'':'none';
    });
    if(!$(BAR))return;
    [].forEach.call($(BAR).querySelectorAll('.csh-chip'),function(b){
      var k=b.getAttribute('data-chip');b.classList.toggle('on',k===chip);
      var n=b.querySelector('b');if(n)n.textContent=nf(counts[k]||0);
    });
  }
  function build(){
    var list=$('clientList');if(!list)return false;
    css();
    if(!$(BAR)){
      var bar=document.createElement('div');bar.id=BAR;bar.setAttribute('data-chip','all');
      var chips=[['all','الكل'],['active','نشط'],['near','قرب ينتهي'],['end','منتهي'],['paused','معلق'],['absent','بقاله ٧ أيام أو أكتر']];
      bar.innerHTML='<div class="csh-q"><input id="cshTraineeSearch" type="search" inputmode="search" autocomplete="off" placeholder="ابحث بالاسم أو رقم الموبايل"></div>'
       +'<div class="csh-chips">'+chips.map(function(c){return '<button type="button" class="csh-chip'+(c[0]==='all'?' on':'')+'" data-chip="'+c[0]+'">'+c[1]+'<b>0</b></button>'}).join('')+'</div>';
      list.parentNode.insertBefore(bar,list);
      bar.addEventListener('click',function(e){
        var b=e.target.closest?e.target.closest('.csh-chip'):null;if(!b)return;
        bar.setAttribute('data-chip',b.getAttribute('data-chip'));apply();
      });
      var inp=$('cshTraineeSearch');
      inp.addEventListener('input',function(){Q=inp.value||'';apply()});
      inp.addEventListener('search',function(){Q=inp.value||'';apply()});
    }
    decorate();apply();
    if(!list._cshObs){
      var t=null;
      var mo=new MutationObserver(function(){ if(t)return; t=setTimeout(function(){t=null;decorate();apply();},60) });
      mo.observe(list,{childList:true});
      list._cshObs=1;
    }
    return true;
  }
  function boot(){ if(!build()){ setTimeout(boot,1200); return; } setInterval(function(){ if(!$(BAR))build(); },4000); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
