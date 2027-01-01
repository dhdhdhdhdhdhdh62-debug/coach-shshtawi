/* ختام التمرينة + خريطة الالتزام + عضلات النهارده + أسئلة متكررة */
(function(){
  var FAQ=[
    ['ينفع أبدّل أكلة بأكلة؟','أيوه لو قريبة منها في البروتين والسعرات. لو مش متأكد ابعت للكابتن.'],
    ['فاتتني تمرينة، أعمل إيه؟','كمّل من اليوم اللي فاتك في أقرب فرصة، ومتجمعش يومين تقال ورا بعض.'],
    ['حسيت بألم وأنا بلعب؟','وقّف التمرين وسجّله من زرار «حسيت بألم». لو الألم شديد أو مستمر روح لدكتور.'],
    ['أزود الوزن إمتى؟','لما تقفل كل العدات المطلوبة بأداء سليم، زوّد أقل زيادة متاحة.']];
  function C(){return window.__CSH||{}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function logs(){return (C().LOGS||[]).filter(function(l){return l.date&&l.exercise&&!l.deleted&&(!l.kind||l.kind==='workout')})}
  function card(n,sets,vol,pr,date){
    var c=document.createElement('canvas');c.width=1080;c.height=1920;var g=c.getContext('2d'),logo=new Image();
    function text(v,y,size,color){g.fillStyle=color||'#f7ecd3';g.font='800 '+size+'px Cairo, system-ui, sans-serif';g.fillText(v,540,y,960)}
    function draw(){
      g.fillStyle='#14100a';g.fillRect(0,0,1080,1920);g.strokeStyle='#d7ad62';g.lineWidth=8;g.strokeRect(40,40,1000,1840);
      g.direction='rtl';g.textAlign='center';
      if(logo.naturalWidth)g.drawImage(logo,390,130,300,300*logo.naturalHeight/logo.naturalWidth);
      text('خلصت تمرينتي 💪',650,88,'#e8c275');
      text(vol.toLocaleString('en-US'),900,190);text('كجم إجمالي',990,54,'#bfae8a');
      text(n+' تمارين و'+sets+' جولة',1140,64);
      pr.slice(0,3).forEach(function(x,i){text('🏆 '+x,1290+i*90,48,'#e8c275')});
      text('Coach Shshtawy',1730,70,'#d7ad62');text(date,1815,40,'#bfae8a');
      c.toBlob(function(blob){
        var f=new File([blob],'coach-shshtawy.png',{type:'image/png'});
        function save(){var a=el('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove()}
        if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(function(e){if(e.name!=='AbortError')save()});else save();
      },'image/png');
    }
    logo.onload=logo.onerror=draw;logo.src='../assets/logo/logo-mark.png';
  }
  function finish(){
    var box=document.querySelector('#rate .rate-box');if(!box||box.querySelector('.cm-fin'))return;
    var t=C().today(),all=logs(),now=all.filter(function(l){return l.date===t});if(!now.length)return;
    var sets=0,vol=0,best={},old={},pr=[];
    now.forEach(function(l){var p=l.perSet||[];sets+=p.length||Number(l.sets)||0;vol+=Number(l.volume)||0;best[l.exercise]=Math.max(best[l.exercise]||0,Number(l.weight)||0)});
    all.forEach(function(l){if(l.date<t)old[l.exercise]=Math.max(old[l.exercise]||0,Number(l.weight)||0)});
    for(var k in best)if(old[k]&&best[k]>old[k])pr.push(k+' '+best[k]+' كجم');
    var text=Object.keys(best).length+' تمارين، '+sets+' جولة، '+Math.round(vol).toLocaleString('en-US')+' كجم إجمالي';
    var d=el('div','cm-fin');d.appendChild(el('b','',text));
    if(pr.length)d.appendChild(el('p','','🏆 رقم جديد: '+pr.join('، ')));
    var btn=el('button','mini','🏆 كارت الإنجاز');btn.type='button';btn.onclick=function(){card(Object.keys(best).length,sets,Math.round(vol),pr,t)};d.appendChild(btn);
    box.insertBefore(d,box.children[1]||null);
  }
  function calendar(){
    var host=document.getElementById('hist');if(!host||!C().today)return;
    var t=C().today(),m=t.slice(0,7),done={};logs().forEach(function(l){if(l.date.slice(0,7)===m)done[l.date]=1});
    var sig=m+t+Object.keys(done).sort().join(),old=document.getElementById('cmCal');
    if(old&&old.dataset.s===sig)return;if(old)old.remove();
    var box=el('div','cm-box');box.id='cmCal';box.dataset.s=sig;
    box.appendChild(el('b','','التزامك الشهر ده: '+Object.keys(done).length+' يوم'));
    var g=el('div','cm-grid'),y=+m.slice(0,4),mo=+m.slice(5);
    ['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'].forEach(function(n){g.appendChild(el('small','',n))});
    var pad=(new Date(y,mo-1,1).getDay()+1)%7,len=new Date(y,mo,0).getDate();
    for(var i=0;i<pad;i++)g.appendChild(el('i'));
    for(var n=1;n<=len;n++){var key=m+'-'+('0'+n).slice(-2);g.appendChild(el('span',(done[key]?'on':'')+(key===t?' now':''),n))}
    box.appendChild(g);host.insertBefore(box,host.firstChild);
  }
  function program(){
    var host=document.getElementById('prog'),T=C().T;if(!host||!T||!T.program)return;
    var day=C().day||0,items=(T.program.items||[]).filter(function(i){return (Number(i.day)||0)===day});
    var sig=day+':'+items.map(function(i){return i.id}).join(),old=document.getElementById('cmMus');
    if(!old||old.dataset.s!==sig){
      if(old)old.remove();
      var seen={},box=el('div','cm-box cm-mus');box.id='cmMus';box.dataset.s=sig;
      items.forEach(function(it){
        var ex=typeof EXERCISES!=='undefined'&&EXERCISES.find(function(e){return String(e.id)===String(it.id)});
        var name=String((ex&&ex.primary)||it.primary||'').split('/')[0].trim();if(!name||seen[name])return;seen[name]=1;
        box.appendChild(el('span','cm-chip',name))});
      if(box.children.length)host.insertBefore(box,host.firstChild);
    }
    if(!document.getElementById('cmFaq')){
      var q=el('details','cm-box');q.id='cmFaq';q.appendChild(el('summary','','❓ أسئلة متكررة'));
      FAQ.forEach(function(x){var d=el('details');d.appendChild(el('summary','',x[0]));d.appendChild(el('p','',x[1]));q.appendChild(d)});
      host.appendChild(q);
    }
  }
  var s=el('style');s.textContent='.cm-box,.cm-fin{border:1px solid #c9953555;border-radius:14px;padding:12px;margin:10px 0}.cm-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-top:8px;text-align:center}.cm-grid span{padding:6px 0;border-radius:8px;background:#8882}.cm-grid span.on{background:#d7ad62;color:#17130c;font-weight:800}.cm-grid span.now{outline:2px solid #d7ad62}.cm-mus{display:flex;flex-wrap:wrap;gap:6px}.cm-mus .cm-chip{font-size:12px;padding:4px 10px;border-radius:999px;background:#d7ad6222;color:var(--gold2);border:1px solid #c9953555;white-space:nowrap}#cmFaq details{margin-top:8px}';
  document.head.appendChild(s);
  setInterval(function(){if(document.hidden)return;try{finish();calendar();program()}catch(e){console.error(e)}},1200);
})();

/* ===== csh-easy-v1: تبسيط شاشات المتدرب — ترتيب الأولويات وتقليل الزحمة، من غير تصميم جديد ولا حذف أي ميزة ===== */
(function(){
  if(window.__cshEasyV1)return;
  window.__cshEasyV1=1;
  var css=[
   '.csh-ar{display:block;font-size:13.5px;font-weight:700;color:#d9a34a;margin:-2px 0 6px;line-height:1.4}',
   'html[data-theme=light] .csh-ar{color:#8a5a1e}',
   '#hada .adr{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:10px;text-align:center}',
   '#tabs button span{font-size:12.5px}',
   '#tabs button{min-height:50px}',
   'main{padding-bottom:170px}',
   '#igFoot{padding-bottom:104px}'
  ].join('\n');
  var st=document.createElement('style');st.id='csh-easy-css';st.textContent=css;document.head.appendChild(st);

  var arCache=null;
  function arMap(){
    if(arCache)return arCache;
    arCache={};
    (window.CSH_EX||[]).forEach(function(x){if(x&&x.en&&x.eg)arCache[String(x.en).trim().toLowerCase()]=x.eg});
    return arCache;
  }

  function run(){
    try{
      /* 1) الاسم المصري للتمرين تحت الاسم الإنجليزي */
      var M=arMap();
      document.querySelectorAll('#prog article.ex h3').forEach(function(h){
        if(h.nextElementSibling&&h.nextElementSibling.className==='csh-ar')return;
        var ar=M[String(h.textContent).trim().toLowerCase()];
        if(!ar)return;
        var d=document.createElement('div');d.className='csh-ar';d.textContent=ar;
        h.insertAdjacentElement('afterend',d);
      });

      /* 2) «سجّل أدائك» أول زرار في كارت التمرين */
      document.querySelectorAll('#prog article.ex').forEach(function(a){
        var log=null;
        a.querySelectorAll('details').forEach(function(d){if(!log&&/سجّل أدائك/.test(d.textContent))log=d});
        var pin=a.querySelector('div.pmini');
        if(log&&pin&&pin.nextElementSibling!==log)pin.insertAdjacentElement('afterend',log);
      });

      /* 3) شرح RIR يتكتب مرة واحدة بدل ما يتكرر في كل كارت */
      var arts=document.querySelectorAll('#prog article.ex');
      arts.forEach(function(a,i){
        a.querySelectorAll('.lmx .lm-last').forEach(function(d){
          if(/^يعني تسيب/.test(d.textContent.trim()))d.style.display=(i===0?'':'none');
        });
      });

      /* 4) «فاتني اليوم» وإعدادات التمرين ينزلوا بعد التمارين */
      var host=document.getElementById('prog');
      if(host&&arts.length){
        var last=arts[arts.length-1];
        ['wkSkip','setPanel'].forEach(function(id){
          var n=document.getElementById(id);
          if(n&&n.parentElement===host&&(last.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_PRECEDING))last.insertAdjacentElement('afterend',n);
        });
      }

      /* 5) «تعمل إيه النهارده؟» أول حاجة في الرئيسية */
      var t=document.getElementById('cshToday'),ui=document.getElementById('uiTop');
      if(t&&ui&&ui.previousElementSibling!==t)ui.insertAdjacentElement('beforebegin',t);

      /* 6) اسم أوضح لكارت أيام الأسبوع */
      document.querySelectorAll('#uiTop .ui-card').forEach(function(c){
        for(var n=c.firstChild;n;n=n.nextSibling){
          if(n.nodeType===3&&/أيام الأسبوع/.test(n.nodeValue)){n.nodeValue=n.nodeValue.replace('أيام الأسبوع','أيام التمرين');break}
        }
      });

      /* 7) نظامي: الفعل قبل رسالة «مفيش نظام» */
      var f=document.getElementById('food');
      if(f){
        var empty=null,act=null;
        [].forEach.call(f.children,function(c){
          if(!empty&&c.classList&&c.classList.contains('empty')&&/لسه ماحطش/.test(c.textContent))empty=c;
          if(!act&&c.tagName==='SECTION'&&/اختار أكلك/.test(c.textContent))act=c;
        });
        if(empty&&act&&(empty.compareDocumentPosition(act)&Node.DOCUMENT_POSITION_FOLLOWING))f.insertBefore(act,empty);
      }

      /* 8) زرار الشات العائم ما يغطّيش الشريط السفلي (الستايل مكتوب inline بـ!important) */
      var fab=document.getElementById('cshFeaturesBtn');
      if(fab&&fab.style.bottom!=='calc(env(safe-area-inset-bottom, 0px) + 96px)')fab.style.setProperty('bottom','calc(env(safe-area-inset-bottom, 0px) + 96px)','important');
    }catch(e){console.error('cshEasy',e)}
  }

  run();
  var tmr=null;
  try{new MutationObserver(function(){clearTimeout(tmr);tmr=setTimeout(run,400)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  setInterval(run,2000);
})();

/* ===== csh-easy-v2: ترتيب درج الأدوات بمجموعات، كارت تنبيهات التمرين تحت التمارين، آخر قياس في قياساتي ===== */
(function(){
  if(window.__cshEasyV2)return;
  window.__cshEasyV2=1;

  var CSS=[
    '#cshMiniPanel .csh-grp{grid-column:1/-1;margin:8px 2px 0;font:800 10.5px/1.4 Cairo,system-ui,sans-serif;color:var(--mut,#9a7b52);text-align:start;letter-spacing:.2px}',
    '#cshMiniPanel .csh-grp:first-child{margin-top:0}',
    '#cshMiniPanel .mrow.csh-top{border-color:#c99535!important;box-shadow:0 0 0 1.5px #c99535 inset!important}',
    '.csh-lastm .csh-lm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(54px,1fr));gap:6px;margin-top:10px}',
    '.csh-lastm .csh-lm-grid>div{background:var(--panel2,#efd8b8);border:1px solid var(--line,#d4b48a);border-radius:12px;padding:7px 3px;text-align:center;min-width:0}',
    '.csh-lastm .csh-lm-grid small{display:block;font-size:10px;line-height:1.4;color:var(--mut,#9a7b52);margin-bottom:2px}',
    '.csh-lastm .csh-lm-grid b{font-size:12.5px;white-space:nowrap}',
    '.csh-lastm .csh-lm-note{margin:8px 0 0;font-size:12px;color:var(--mut,#9a7b52)}',
    'html[data-theme=light] .csh-lastm .csh-lm-grid>div{background:#f6e8d2;border-color:#d9bd94}'
  ].join('\n');
  var st=document.getElementById('csh-easy-v2-css');
  if(!st){st=document.createElement('style');st.id='csh-easy-v2-css';document.head.appendChild(st)}
  st.textContent=CSS;

  /* ---------- 1) درج الأدوات: أهم 3 فوق، والباقي في مجموعات مسمّاة ---------- */
  var GROUPS=[
    ['الأكثر استخدامًا',[['ciFab'],['cshAiFab'],['سعراتي']]],
    ['متابعة تقدمك',[['تقريري'],['cshSocialBtn'],['الصور']]],
    ['إعداداتك',[['cshAudioToggle'],['lng'],['thm']]],
    ['التطبيق والمساعدة',[['inst'],['cshHelpBtn'],['ادع']]]
  ];
  function norm(s){return String(s||'').replace(/\s+/g,'')}
  function matchTile(tiles,key){
    var i,t,k;
    for(i=0;i<tiles.length;i++){
      t=tiles[i];
      if(t.getAttribute('data-for')===key)return t;
      if(t.id===key)return t;
      if(t.classList&&t.classList.contains(key))return t;
      if(t.querySelector('#'+key))return t;
      if(t.querySelector('.'+key))return t;
    }
    for(i=0;i<tiles.length;i++){
      t=tiles[i];
      if(norm(t.textContent).indexOf(key)>=0)return t;
      var q=t.querySelector('[data-for="'+key+'"]');
      if(q)return t;
    }
    for(i=0;i<tiles.length;i++){t=tiles[i];if(t.querySelector('[class*="'+key+'"]'))return t}
    return null;
  }
  function drawer(){
    var p=document.getElementById('cshMiniPanel');
    if(!p)return;
    var tiles=[].slice.call(p.querySelectorAll(':scope > .mrow'));
    if(tiles.length<6)return;
    var used=[],order=[],n=0;
    GROUPS.forEach(function(g){
      var got=[];
      g[1].forEach(function(it){
        var t=matchTile(tiles,it[0]);
        if(t&&used.indexOf(t)<0&&got.indexOf(t)<0){used.push(t);got.push(t)}
      });
      if(!got.length)return;
      order.push({h:g[0]});
      got.forEach(function(t){order.push({t:t,top:n<3});n++});
    });
    tiles.forEach(function(t){if(used.indexOf(t)<0)order.push({t:t,top:false})});
    var sig=order.map(function(o){return o.h?'#'+o.h:(o.t.getAttribute('data-for')||o.t.id||norm(o.t.textContent).slice(0,12))}).join('|');
    if(p.getAttribute('data-csh-order')===sig)return;
    p.setAttribute('data-csh-order',sig);
    [].forEach.call(p.querySelectorAll('.csh-grp'),function(h){h.parentNode.removeChild(h)});
    order.forEach(function(o){
      if(o.h){var h=document.createElement('div');h.className='csh-grp';h.textContent=o.h;p.appendChild(h);return}
      if(o.top)o.t.classList.add('csh-top');else o.t.classList.remove('csh-top');
      p.appendChild(o.t);
    });
    var crd=p.querySelector('.csh-credit');if(crd)p.appendChild(crd);
  }

  /* ---------- 2) كارت تنبيهات التمرين تحت التمارين ---------- */
  var pushRef=null;
  function pushDown(){
    var c=document.getElementById('cshPushCard');
    if(c)pushRef=c;
    c=pushRef;
    if(!c||!c.isConnected)return;
    var prog=document.getElementById('prog');
    if(!prog||!prog.parentElement)return;
    if(c.parentElement!==prog.parentElement||c.previousElementSibling!==prog){
      prog.parentElement.insertBefore(c,prog.nextSibling);
    }
    var hidden=prog.classList.contains('hidden')||prog.offsetParent===null;
    if(hidden){if(c.style.display!=='none')c.style.display='none'}
    else if(c.style.display==='none')c.style.display='';
  }

  /* ---------- 3) قياساتي: آخر قياس مسجّل فوق الفورم ---------- */
  function pretty(d){
    try{return new Date(String(d)+'T12:00:00').toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'})}
    catch(e){return String(d)}
  }
  function lastMeas(){
    var host=document.getElementById('body');
    if(!host)return;
    var logs=(window.__CSH&&window.__CSH.LOGS)||[];
    var bs=logs.filter(function(l){return l&&l.kind==='body'&&l.date&&!l.deleted});
    var card=document.getElementById('cshLastMeas');
    if(!bs.length){if(card)card.remove();return}
    bs.sort(function(a,b){return String(a.date)<String(b.date)?-1:1});
    var l=bs[bs.length-1];
    var sig=[l.date,l.weight,l.waist,l.chest,l.arm,l.thigh,l.notes].join('|');
    if(card&&card.getAttribute('data-s')===sig){
      if(host.firstElementChild!==card)host.insertBefore(card,host.firstElementChild);
      return;
    }
    if(card)card.remove();
    card=document.createElement('section');
    card.className='ex csh-lastm';card.id='cshLastMeas';card.setAttribute('data-s',sig);
    var h=document.createElement('h3');h.textContent='آخر قياس سجّلته';card.appendChild(h);
    var hl=document.createElement('div');hl.className='hl';
    var b1=document.createElement('b');b1.textContent=pretty(l.date);hl.appendChild(b1);
    var sp=document.createElement('span');sp.className='hmut';sp.textContent='لو عايز تحدّثه، الفورم تحت';hl.appendChild(sp);
    card.appendChild(hl);
    var g=document.createElement('div');g.className='csh-lm-grid';
    [['الوزن',l.weight,'كجم'],['الوسط',l.waist,'سم'],['الصدر',l.chest,'سم'],['الذراع',l.arm,'سم'],['الفخذ',l.thigh,'سم']].forEach(function(x){
      if(x[1]==null||x[1]==='')return;
      var d=document.createElement('div');
      var s=document.createElement('small');s.textContent=x[0];
      var bb=document.createElement('b');bb.textContent=x[1]+' '+x[2];
      d.appendChild(s);d.appendChild(bb);g.appendChild(d);
    });
    if(g.children.length)card.appendChild(g);
    if(l.notes){var p=document.createElement('p');p.className='csh-lm-note';p.textContent=l.notes;card.appendChild(p)}
    host.insertBefore(card,host.firstElementChild);
  }

  function run(){
    try{drawer()}catch(e){console.error('cshEasy2-drawer',e)}
    try{pushDown()}catch(e){console.error('cshEasy2-push',e)}
    try{lastMeas()}catch(e){console.error('cshEasy2-meas',e)}
  }
  run();
  var tmr=null;
  try{new MutationObserver(function(){clearTimeout(tmr);tmr=setTimeout(run,350)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  setInterval(run,2000);
})();


/* الشات من الهيدر + المساعد في المكان العائم */
(function(){
  if(window.__cshEasyV4) return;
  window.__cshEasyV4 = 1;

  var ROBOT = '<svg viewBox="0 0 24 24" width="26" height="26" style="fill:none;stroke:#241905;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"><rect x="5" y="8" width="14" height="11" rx="3" style="fill:none;stroke:#241905"></rect><path d="M12 8V4M9 13h.01M15 13h.01M9 16h6" style="fill:none;stroke:#241905"></path></svg>';

  var CSS = [
    '#cshHdrChat{position:absolute;z-index:14;background:transparent;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#cshHdrChat:active{background:#ffffff24;border-radius:50%}',
    '#cshAiFab2{position:fixed!important;right:14px!important;left:auto!important;top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 96px)!important;width:56px!important;height:56px!important;min-width:56px!important;border-radius:50%!important;z-index:9988!important;display:grid!important;place-items:center!important;border:1px solid #e2b04e!important;cursor:pointer;background:linear-gradient(160deg,#f0c97a,#d8a63e)!important;box-shadow:0 8px 22px #00000066,0 0 0 3px #ffffff14!important;color:#1b1508!important;padding:0!important}',
    '#cshAiFab2:active{transform:scale(.93)}',
    '#cshAiFab2 svg{display:block}',
    /* يغلب قاعدة csh-bell-fab-fix1 في index.html (5 :root) من غير لمس الملف */
    'html:root:root:root:root:root:root:root body #cshFeaturesBtn{display:none!important;visibility:hidden!important}',
    /* مساحة تحت فورم القياسات عشان «ملاحظة (اختياري)» وزرار الحفظ ميلاقوش تحت زراير عائمة */
    '@media (max-width:560px){html body #bf{padding-bottom:170px!important}}'
  ].join('\n');

  function ensureCss(){
    if(document.getElementById('csh-easy-v4-css')) return;
    var s = document.createElement('style');
    s.id = 'csh-easy-v4-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function openAssistant(){
    var ai = document.getElementById('cshAiFab');
    if(ai){ try{ ai.click(); return true; }catch(e){} }
    try{ if(window.CSHFeatures && CSHFeatures.open){ CSHFeatures.open(); return true; } }catch(e){}
    return false;
  }

  function hideOld(){
    // inline !important beats the stylesheet !important that features.js uses
    ['cshFeaturesBtn','cshAiFab'].forEach(function(id){
      var e = document.getElementById(id);
      if(e){ e.style.setProperty('display','none','important'); e.style.setProperty('visibility','hidden','important'); }
    });
  }

  function openChat(){
    /* الشات العادي: شيت features.js — «تواصلك مع الكابتن» (تاب الشات، مش تاب المكمّلات) */
    try{
      if(window.CSHFeatures && CSHFeatures.open){
        CSHFeatures.open();
        var m = document.getElementById('cshFeaturesModal');
        if(m){
          m.hidden = false;
          var tab = m.querySelector('[data-ftab="chat"]');
          if(tab && !tab.classList.contains('active')) tab.click();
        }
        return true;
      }
    }catch(e){}
    return false;
  }

  function floatAi(){
    if(document.getElementById('cshAiFab2')) return;
    var b = document.createElement('button');
    b.id = 'cshAiFab2'; b.type = 'button';
    b.setAttribute('aria-label','المساعد'); b.title = 'المساعد';
    b.innerHTML = ROBOT;
    b.addEventListener('click', function(e){ e.preventDefault(); openAssistant(); });
    (document.body || document.documentElement).appendChild(b);
  }

  function placeChat(){
    var hdr = document.getElementById('cshHdr');
    if(!hdr) return;
    var mark = hdr.querySelector('.cshBar-chat');
    if(!mark) return;
    var b = document.getElementById('cshHdrChat');
    if(!b){
      b = document.createElement('button');
      b.id = 'cshHdrChat'; b.type = 'button';
      b.setAttribute('aria-label','الشات'); b.title = 'الشات';
      b.addEventListener('click', function(e){ e.preventDefault(); openChat(); });
      hdr.appendChild(b);
    }
    var hr = hdr.getBoundingClientRect(), mr = mark.getBoundingClientRect();
    if(!mr.width) return;
    /* one rule for phones and desktop: 48–80px target centred on the icon */
    var size = Math.min(Math.max(mr.width + 16, 48), 80);
    var cx = mr.left + mr.width / 2, cy = mr.top + mr.height / 2;
    var left = cx - size / 2 - hr.left, top = cy - size / 2 - hr.top;
    if(left < 0) left = 0;
    if(top < 0) top = 0;
    if(left + size > hr.width) left = Math.max(0, hr.width - size);
    if(top + size > hr.height) top = Math.max(0, hr.height - size);
    b.style.left = left + 'px'; b.style.top = top + 'px';
    b.style.width = size + 'px'; b.style.height = size + 'px';
  }

  function drawerItem(){
    var p = document.getElementById('cshMiniPanel');
    if(!p || p.querySelector('[data-csh-sup]')) return;
    if(!(window.CSHFeatures && CSHFeatures.open)) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mrow'; b.setAttribute('data-csh-sup','1');
    b.innerHTML = '<span>💊</span>المكمّلات';
    b.addEventListener('click', function(){ try{ CSHFeatures.open(); }catch(e){} });
    var target = null;
    [].slice.call(p.querySelectorAll('.csh-grp')).forEach(function(h){ if(/متابعة تقدمك/.test(h.textContent)) target = h; });
    if(target){
      var n = target.nextElementSibling, last = target;
      while(n && !n.classList.contains('csh-grp')){ last = n; n = n.nextElementSibling; }
      p.insertBefore(b, last.nextSibling);
    } else { p.appendChild(b); }
  }

  function run(){
    try{ ensureCss(); }catch(e){}
    try{ placeChat(); }catch(e){}
    try{ floatAi(); }catch(e){}
    try{ hideOld(); }catch(e){}
    try{ drawerItem(); }catch(e){}
  }

  run();
  setInterval(run, 1500);                       // the app rebuilds body during boot
  window.addEventListener('resize', function(){ setTimeout(placeChat, 120); });
})();

/* ===== آخر وزن + جولات آخر مرة، أول حاجة في كارت كل تمرين ===== */
(function(){
  if(window.__cshLastLine) return;
  window.__cshLastLine = 1;

  var CSS = [
    '.csh-lastline{display:flex;flex-direction:column;gap:3px;margin:8px 0 8px;padding:9px 11px;border-radius:13px;background:rgba(226,176,78,.13);border:1px solid rgba(226,176,78,.38);direction:rtl;text-align:right}',
    '.csh-lastline b{font:800 14px/1.3 Cairo,system-ui;color:#6b3a0c}',
    '.csh-lastline span{direction:ltr;text-align:right;font:700 12.5px/1.4 Cairo,system-ui;color:#7a5a3a;letter-spacing:.3px}',
    'html[data-theme=dark] .csh-lastline b{color:#f0c97a}',
    'html[data-theme=dark] .csh-lastline span{color:#cbb08a}'
  ].join('\n');
  function css(){
    if(document.getElementById('csh-lastline-css')) return;
    var s=document.createElement('style'); s.id='csh-lastline-css'; s.textContent=CSS;
    (document.head||document.documentElement).appendChild(s);
  }

  function todayStr(){
    try{ if(window.__CSH && window.__CSH.today) return String(window.__CSH.today()); }catch(e){}
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function allLogs(){
    try{ return (window.__CSH && window.__CSH.LOGS) || []; }catch(e){ return []; }
  }
  function lastOf(id, td){
    var arr = allLogs().filter(function(x){ return x && x.kind==='workout' && String(x.exerciseId)===String(id); });
    if(!arr.length) return null;
    var older = arr.filter(function(x){ return String(x.date||'') < td; });
    var pick = (older.length ? older : arr).slice().sort(function(a,b){
      return (Number(b.createdAt)||0) - (Number(a.createdAt)||0);
    });
    return pick[0] || null;
  }
  function setsOf(l){
    if(Array.isArray(l.perSet) && l.perSet.length){
      return l.perSet.map(function(s){ return (s.weight==null?'':s.weight)+'×'+(s.reps==null?'':s.reps); });
    }
    var n = Math.max(1, Number(l.sets)||1), out=[];
    for(var i=0;i<n;i++) out.push((l.weight==null?'':l.weight)+'×'+(l.reps==null?'':l.reps));
    return out;
  }
  function render(){
    css();
    var td = todayStr();
    [].slice.call(document.querySelectorAll('article.ex[data-id]')).forEach(function(card){
      var id = card.dataset.id;
      var box = card.querySelector('.csh-lastline');
      var l = lastOf(id, td);
      if(!l){ if(box) box.parentNode.removeChild(box); return; }
      var ps = setsOf(l);
      var w = ps.length ? String(ps[0]).split('×')[0] : (l.weight==null?'':String(l.weight));
      var html = '<b>آخر وزن: '+w+' كجم</b><span>'+ps.join(' · ')+'</span>';
      if(!box){
        box = document.createElement('div');
        box.className = 'csh-lastline';
        /* الكارت بيحط الجولات جوه <details> مقفول، فبنحط السطر كطفل مباشر للكارت قبل الـdetails */
        var det = card.querySelector('details.xd2');
        if(det && det.parentNode === card) card.insertBefore(box, det);
        else card.insertBefore(box, card.firstChild);
      }
      if(box.innerHTML !== html) box.innerHTML = html;
    });
  }
  var t=null;
  try{ new MutationObserver(function(){ clearTimeout(t); t=setTimeout(render,500); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setInterval(render, 2500);
  render();
})();

/* ===== بند 3: صندوق صادر لسجلات المتدرب اللي مش بتوصل للكابتن =====
   أي سجل يترفض/يفشل في الكتابة على Firestore بيتخزن هنا ويتعاد إرساله لوحده،
   والمتدرب بيشوف سطر واضح بدل ما السجل يضيع في صمت. */
(function(){
  var PREFIX = 'csh_outbox_v1_', MAX = 60;
  function tid(){
    try{
      var h = (location.hash || '').slice(1).trim();
      if(/^[a-z0-9]{16,40}$/.test(h)) return h;
      var s = localStorage.getItem('csh_tid') || '';
      return /^[a-z0-9]{16,40}$/.test(s) ? s : '';
    }catch(e){ return ''; }
  }
  function key(){ return PREFIX + (tid() || 'x'); }
  function load(){ try{ var a = JSON.parse(localStorage.getItem(key()) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function persist(a){ try{ localStorage.setItem(key(), JSON.stringify(a.slice(-MAX))); }catch(e){} }
  function code(e){ return String((e && (e.code || e.message)) || '').slice(0, 60); }

  function add(data, err){
    if(!data || !data.kind) return;
    var now = Date.now(), sig = JSON.stringify(data), a = load();
    /* نفس السجل خلال دقيقتين مايتكررش */
    if(a.some(function(x){ return x.sig === sig && now - x.t < 120000; })) return;
    a.push({ id: 'o' + now + Math.floor(Math.random() * 1000), t: now, n: 0, err: code(err), c: code(err), d: data, sig: sig });
    persist(a); paint();
  }

  function paint(){
    var a = load(), el = document.getElementById('cshOutbox');
    if(!a.length){ if(el) el.hidden = true; return; }
    if(!el){
      el = document.createElement('div');
      el.id = 'cshOutbox';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:78px;z-index:9999;background:#7a2b00;color:#fff;border-radius:14px;padding:6px 12px;font-size:11.5px;line-height:1.6;max-width:92vw;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer';
      el.onclick = function(){ retry(true); };
      try{ document.body.appendChild(el); }catch(e){ return; }
    }
    var perm = a.some(function(x){ return /permission|denied/i.test((x.err || '') + (x.c || '')); });
    el.textContent = perm
      ? '⚠️ ' + a.length + ' تسجيل مش واصل للكابتن — اضغط للمحاولة. لو فضل كده، اللينك محتاج تفعيل من الكابتن'
      : '⏳ ' + a.length + ' تسجيل مستني إعادة إرسال — اضغط للمحاولة';
    el.hidden = false;
  }

  function sweep(){
    var b = load(), keep = b.filter(function(it){ return !(it.at && Date.now() - it.at >= 12000 && !it.err); });
    if(keep.length !== b.length){ persist(keep); paint(); }
  }

  function retry(force){
    if(!navigator.onLine) return;
    var orig = window.__cshSaveOrig;
    if(typeof orig !== 'function') return;
    var a = load();
    if(!a.length) return;
    a.forEach(function(it){
      if(!force && it.n >= 8) return;
      it.n = (it.n || 0) + 1; it.at = Date.now(); it.err = '';
      try{
        orig(it.d, function(e){
          it.err = code(e); it.c = code(e);
          persist(load().map(function(x){ return x.id === it.id ? it : x; }));
          paint();
        });
      }catch(e){ it.err = code(e); }
    });
    persist(a); paint();
    /* اللي ما رجعش خطأ خلال 12 ثانية اعتبرناه وصل وبنشيله */
    setTimeout(sweep, 13000);
  }

  function wrap(){
    if(typeof window.__save !== 'function') return false;
    if(window.__save === window.__cshSaveWrapped) return true;
    if(!window.__cshSaveOrig) window.__cshSaveOrig = window.__save;
    var orig = window.__cshSaveOrig;
    var w = function(data, onFail){
      return orig(data, function(e){
        try{ add(data, e); }catch(_){}
        if(typeof onFail === 'function'){ try{ onFail(e); }catch(_){} }
      });
    };
    window.__cshSaveWrapped = w;
    window.__save = w;
    return true;
  }

  window.__cshOutbox = { wrap: wrap, retry: retry, sweep: sweep, load: load, add: add, paint: paint };
  setInterval(function(){ try{ if(wrap()) paint(); }catch(e){} }, 1500);
  setInterval(function(){ try{ retry(false); }catch(e){} }, 45000);
  addEventListener('online', function(){ try{ retry(true); }catch(e){} });
  try{ setTimeout(paint, 3000); }catch(e){}
})();

/* ===== بند 3: صندوق صادر لسجلات المتدرب اللي مش بتوصل للكابتن =====
   أي سجل يترفض/يفشل في الكتابة على Firestore بيتخزن هنا ويتعاد إرساله لوحده،
   والمتدرب بيشوف سطر واضح بدل ما السجل يضيع في صمت. */
(function(){
  var PREFIX = 'csh_outbox_v1_', MAX = 60;
  function tid(){
    try{
      var h = (location.hash || '').slice(1).trim();
      if(/^[a-z0-9]{16,40}$/.test(h)) return h;
      var s = localStorage.getItem('csh_tid') || '';
      return /^[a-z0-9]{16,40}$/.test(s) ? s : '';
    }catch(e){ return ''; }
  }
  function key(){ return PREFIX + (tid() || 'x'); }
  function load(){ try{ var a = JSON.parse(localStorage.getItem(key()) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function persist(a){ try{ localStorage.setItem(key(), JSON.stringify(a.slice(-MAX))); }catch(e){} }
  function code(e){ return String((e && (e.code || e.message)) || '').slice(0, 60); }

  function add(data, err){
    if(!data || !data.kind) return;
    var now = Date.now(), sig = JSON.stringify(data), a = load();
    /* نفس السجل خلال دقيقتين مايتكررش */
    if(a.some(function(x){ return x.sig === sig && now - x.t < 120000; })) return;
    a.push({ id: 'o' + now + Math.floor(Math.random() * 1000), t: now, n: 0, err: code(err), c: code(err), d: data, sig: sig });
    persist(a); paint();
  }

  function paint(){
    var a = load(), el = document.getElementById('cshOutbox');
    if(!a.length){ if(el) el.hidden = true; return; }
    if(!el){
      el = document.createElement('div');
      el.id = 'cshOutbox';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:78px;z-index:9999;background:#7a2b00;color:#fff;border-radius:14px;padding:6px 12px;font-size:11.5px;line-height:1.6;max-width:92vw;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer';
      el.onclick = function(){ retry(true); };
      try{ document.body.appendChild(el); }catch(e){ return; }
    }
    var perm = a.some(function(x){ return /permission|denied/i.test((x.err || '') + (x.c || '')); });
    el.textContent = perm
      ? '⚠️ ' + a.length + ' تسجيل مش واصل للكابتن — اضغط للمحاولة. لو فضل كده، اللينك محتاج تفعيل من الكابتن'
      : '⏳ ' + a.length + ' تسجيل مستني إعادة إرسال — اضغط للمحاولة';
    el.hidden = false;
  }

  /* السجل وصل فعلًا؟ بنطابقه مع اللي التطبيق شايفه (LOGS جاية من Firestore نفسها) */
  function inLogs(it){
    try{
      var d = it.d || {}, L = (window.__CSH && window.__CSH.LOGS) || [];
      return L.some(function(x){
        if(!x || x.kind !== d.kind || String(x.date) !== String(d.date)) return false;
        if(d.kind === 'workout') return Number(x.exerciseId) === Number(d.exerciseId) && Number(x.weight) === Number(d.weight) && Number(x.sets) === Number(d.sets);
        return true;
      });
    }catch(e){ return false; }
  }
  function sweep(){
    var b = load(), keep = b.filter(function(it){
      if(it.err) return true;
      if(inLogs(it)) return false;
      if(it.at && Date.now() - it.at >= 20000) return false;
      return true;
    });
    if(keep.length !== b.length){ persist(keep); paint(); }
  }

  function retry(force){
    if(!navigator.onLine) return;
    var orig = window.__cshSaveOrig;
    if(typeof orig !== 'function') return;
    var a = load();
    if(!a.length) return;
    a.forEach(function(it){
      if(!force && it.n >= 8) return;
      if(it.sending && Date.now() - it.sending < 20000) return;
      it.sending = Date.now();
      it.n = (it.n || 0) + 1; it.at = Date.now(); it.err = '';
      try{
        orig(it.d, function(e){
          it.err = code(e); it.c = code(e);
          persist(load().map(function(x){ return x.id === it.id ? it : x; }));
          paint();
        });
      }catch(e){ it.err = code(e); }
    });
    persist(a); paint();
    /* اللي ما رجعش خطأ خلال 12 ثانية اعتبرناه وصل وبنشيله */
    setTimeout(sweep, 14000);
  }

  function wrap(){
    if(typeof window.__save !== 'function') return false;
    if(window.__save === window.__cshSaveWrapped) return true;
    if(!window.__cshSaveOrig) window.__cshSaveOrig = window.__save;
    var orig = window.__cshSaveOrig;
    var w = function(data, onFail){
      return orig(data, function(e){
        try{ add(data, e); }catch(_){}
        if(typeof onFail === 'function'){ try{ onFail(e); }catch(_){} }
      });
    };
    window.__cshSaveWrapped = w;
    window.__save = w;
    return true;
  }

  window.__cshOutbox = { wrap: wrap, retry: retry, sweep: sweep, load: load, add: add, paint: paint };
  setInterval(function(){ try{ if(wrap()) paint(); }catch(e){} }, 1500);
  setInterval(function(){ try{ retry(false); }catch(e){} }, 45000);
  setInterval(function(){ try{ sweep(); }catch(e){} }, 15000);
  addEventListener('online', function(){ try{ retry(true); }catch(e){} });
  try{ setTimeout(paint, 3000); }catch(e){}
})();

/* ===== مؤشر إن صف الفلاتر (شرائح العضلات) فيه المزيد ===== */
(function(){
  try{
    var st=document.getElementById('csh-chips-more-css');
    if(!st){st=document.createElement('style');st.id='csh-chips-more-css';document.head.appendChild(st)}
    st.textContent='.chips[data-more="1"]{-webkit-mask-image:linear-gradient(to left,#000 calc(100% - 30px),transparent 100%);mask-image:linear-gradient(to left,#000 calc(100% - 30px),transparent 100%)}'
      +'.chips[data-more="1"]::after{content:"";position:sticky;left:0;flex:0 0 0}'
      +'.chips{-webkit-overflow-scrolling:touch}';
    function upd(){
      var all=document.querySelectorAll('.chips');
      for(var i=0;i<all.length;i++){
        var c=all[i];
        var hidden=c.scrollWidth-c.clientWidth-Math.abs(c.scrollLeft||0);
        var v=hidden>4?'1':'0';
        if(c.getAttribute('data-more')!==v)c.setAttribute('data-more',v);
      }
    }
    window.cshChipsMore=upd;
    setInterval(upd,1200);
    addEventListener('resize',upd);
    document.addEventListener('scroll',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('chips'))upd()},true);
    setTimeout(upd,1500);
  }catch(e){}
})();

/* ===== سبب الرفض الحقيقي + إصلاح الجلسة =====
   لما Firestore يرفض تسجيل (permission-denied):
   1) بنجدّد جلسة الدخول المجهولة (أو نسجّل واحدة جديدة) ونعيد المحاولة مرة واحدة،
      لأن الرفض ساعات بيكون إن الجلسة لسه مش جاهزة وقت الكتابة.
   2) بنقرا حالة الرابط (linkAccess/status) وحالة المتدرب نفسه (trainees/{tid})،
      وبنقول السبب الحقيقي بالعربي: الرابط مش متفعل / الفترة التجريبية خلصت /
      الاشتراك خلص / الحساب متوقف عند الكابتن.
   مفيش أي كود إنجليزي بيظهر للمتدرب. */
(function(){
  'use strict';
  var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var MOD = {};
  function mod(n){ if(!MOD[n]){ try{ MOD[n] = import(FB + n); }catch(e){ return Promise.reject(e); } } return MOD[n]; }
  function tid(){
    try{
      var h = (location.hash || '').slice(1).trim();
      if(/^[a-z0-9]{16,40}$/.test(h)) return h;
      var s = localStorage.getItem('csh_tid') || '';
      return /^[a-z0-9]{16,40}$/.test(s) ? s : '';
    }catch(e){ return ''; }
  }
  function boxShown(id){ var e = document.getElementById(id); return !!(e && e.style.display !== 'none' && !e.hidden); }

  var reason = null, busy = false, lastTry = 0;

  function msg(){
    if(reason === 'nolink') return 'الرابط لسه مش متفعل عند الكابتن — كلّمه يفعّله، وبعدها اضغط للمحاولة';
    if(reason === 'trial') return 'الفترة التجريبية خلصت — كلّم الكابتن يفعّل اشتراكك، وبعدها اضغط للمحاولة';
    if(reason === 'sub') return 'اشتراكك خلص — كلّم الكابتن يجدده، وبعدها اضغط للمحاولة';
    if(reason === 'frozen') return 'حسابك متوقف عند الكابتن — كلّمه يفعّله، وبعدها اضغط للمحاولة';
    if(reason === 'other') return 'السيرفر رافض حفظ السجل — كلّم الكابتن. السجل محفوظ على جهازك ومش هيضيع';
    return 'مش قادر أوصل للسيرفر — السجل محفوظ على جهازك ومش هيضيع، وبنحاول لوحدنا';
  }

  function appInst(){
    return mod('firebase-app.js').then(function(A){
      try{ var a = A.getApps ? A.getApps() : []; return a[0] || null; }catch(e){ return null; }
    }).catch(function(){ return null });
  }

  function refreshSession(){
    return mod('firebase-auth.js').then(function(A){
      return appInst().then(function(app){
        if(!app) return false;
        var auth = null;
        try{ auth = A.getAuth(app); }catch(e){ return false; }
        if(auth.currentUser){
          return auth.currentUser.getIdToken(true).then(function(){ return true }, function(){ return true });
        }
        return A.signInAnonymously(auth).then(function(){ return true }, function(){ return false });
      });
    }).catch(function(){ return false });
  }

  /* بترجع سبب الرفض: nolink / trial / sub / frozen / other / unknown */
  function diagnose(){
    return mod('firebase-firestore.js').then(function(F){
      return appInst().then(function(app){
        var id = tid();
        if(!app || !id) return 'unknown';
        var db = null;
        try{ db = F.getFirestore(app); }catch(e){ return 'unknown'; }
        /* قراءة من السيرفر بس: كاش الموبايل ممكن يرجع «مفيش مستند» فيقول سبب غلط */
        var readOne = F.getDocFromServer ? F.getDocFromServer : F.getDoc;
        return readOne(F.doc(db, 'trainees', id, 'linkAccess', 'status')).then(function(ls){
          var d = ls.exists() ? (ls.data() || {}) : null;
          if(!d || d.enabled !== true) return 'nolink';
          /* الرابط متفعل — نشوف المتدرب نفسه: متوقف؟ تجريبي خلص؟ اشتراك خلص؟ */
          return readOne(F.doc(db, 'trainees', id)).then(function(ts){
            if(!ts.exists()) return 'other';
            var t = ts.data() || {}, now = Date.now();
            if(t.frozen === true) return 'frozen';
            if(t.trial === true){
              var days = Number(t.trialDays || 15), st = Number(t.trialStartedAt || 0);
              if(!st || now > st + days * 86400000) return 'trial';
            }
            if(t.subEndTs && now > Number(t.subEndTs) + 3 * 86400000) return 'sub';
            return 'other';
          }, function(){ return 'sub' });
        }, function(){ return 'unknown' });
      });
    }).catch(function(){ return 'unknown' });
  }

  function apply(){
    var want = msg();
    var o = document.getElementById('cshOutbox');
    if(o && /تسجيل مش واصل للكابتن/.test(o.textContent || '')){
      var n = (o.textContent.match(/(\d+)\s*تسجيل/) || [])[1];
      var next = (n ? '⚠️ ' + n + ' تسجيل مش واصل للكابتن — ' : '⚠️ ') + want;
      if(o.textContent !== next) o.textContent = next;
    }
    var b = document.getElementById('cshSaveErr');
    if(b){
      var m = b.querySelector('div');
      if(m && /الرابط مش مفعّل|مش قادر أوصّل|مش اتحفظ|الاشتراك|الحساب متوقف|التجريبية|متفعل/.test(m.textContent || '')){
        var line = reason === 'nolink' ? 'الرابط لسه مش متفعل عند الكابتن — كلّمه يفعّله، وبعدها اضغط «إعادة المحاولة».'
          : reason === 'trial' ? 'الفترة التجريبية خلصت — كلّم الكابتن يفعّل اشتراكك، وبعدها اضغط «إعادة المحاولة». السجل محفوظ على جهازك ومش هيضيع.'
          : reason === 'sub' ? 'اشتراكك خلص — كلّم الكابتن يجدده، وبعدها اضغط «إعادة المحاولة». السجل محفوظ على جهازك ومش هيضيع.'
          : reason === 'frozen' ? 'حسابك متوقف عند الكابتن — كلّمه يفعّله، وبعدها اضغط «إعادة المحاولة». السجل محفوظ على جهازك ومش هيضيع.'
          : reason === 'other' ? 'السيرفر رافض حفظ السجل — كلّم الكابتن. السجل محفوظ على جهازك ومش هيضيع.'
          : 'السجل محفوظ على جهازك ومش هيضيع — بنحاول تلقائي.';
        if(m.textContent !== line) m.textContent = line;
      }
    }
  }

  function recover(){
    if(busy) return;
    var now = Date.now();
    if(now - lastTry < 45000) return;
    lastTry = now; busy = true;
    refreshSession().then(function(){ return diagnose() }).then(function(r){
      reason = r;
      apply();
      try{ if(window.__cshOutbox && window.__cshOutbox.retry) window.__cshOutbox.retry(true); }catch(e){}
      setTimeout(function(){ busy = false; }, 6000);
    }).catch(function(){ busy = false });
  }

  setInterval(function(){
    try{
      var o = document.getElementById('cshOutbox');
      var perm = (o && /تسجيل مش واصل للكابتن/.test(o.textContent || '')) || boxShown('cshSaveErr');
      if(!perm) return;
      apply();
      recover();
    }catch(e){}
  }, 2500);
})();
