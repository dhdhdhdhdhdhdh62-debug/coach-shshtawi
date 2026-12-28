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
      text('Coach Shshtawi',1730,70,'#d7ad62');text(date,1815,40,'#bfae8a');
      c.toBlob(function(blob){
        var f=new File([blob],'coach-shshtawi.png',{type:'image/png'});
        function save(){var a=el('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove()}
        if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(function(e){if(e.name!=='AbortError')save()});else save();
      },'image/png');
    }
    logo.onload=logo.onerror=draw;logo.src='logo-mark.png';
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
    ['س','ح','ن','ث','ر','خ','ج'].forEach(function(n){g.appendChild(el('small','',n))});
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
   'main{padding-bottom:104px}',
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
      /* ١) الاسم المصري للتمرين تحت الاسم الإنجليزي */
      var M=arMap();
      document.querySelectorAll('#prog article.ex h3').forEach(function(h){
        if(h.nextElementSibling&&h.nextElementSibling.className==='csh-ar')return;
        var ar=M[String(h.textContent).trim().toLowerCase()];
        if(!ar)return;
        var d=document.createElement('div');d.className='csh-ar';d.textContent=ar;
        h.insertAdjacentElement('afterend',d);
      });

      /* ٢) «سجّل أدائك» أول زرار في كارت التمرين */
      document.querySelectorAll('#prog article.ex').forEach(function(a){
        var log=null;
        a.querySelectorAll('details').forEach(function(d){if(!log&&/سجّل أدائك/.test(d.textContent))log=d});
        var pin=a.querySelector('div.pmini');
        if(log&&pin&&pin.nextElementSibling!==log)pin.insertAdjacentElement('afterend',log);
      });

      /* ٣) شرح RIR يتكتب مرة واحدة بدل ما يتكرر في كل كارت */
      var arts=document.querySelectorAll('#prog article.ex');
      arts.forEach(function(a,i){
        a.querySelectorAll('.lmx .lm-last').forEach(function(d){
          if(/^يعني تسيب/.test(d.textContent.trim()))d.style.display=(i===0?'':'none');
        });
      });

      /* ٤) «فاتني اليوم» وإعدادات التمرين ينزلوا بعد التمارين */
      var host=document.getElementById('prog');
      if(host&&arts.length){
        var last=arts[arts.length-1];
        ['wkSkip','setPanel'].forEach(function(id){
          var n=document.getElementById(id);
          if(n&&n.parentElement===host&&(last.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_PRECEDING))last.insertAdjacentElement('afterend',n);
        });
      }

      /* ٥) «تعمل إيه النهارده؟» أول حاجة في الرئيسية */
      var t=document.getElementById('cshToday'),ui=document.getElementById('uiTop');
      if(t&&ui&&ui.previousElementSibling!==t)ui.insertAdjacentElement('beforebegin',t);

      /* ٦) اسم أوضح لكارت أيام الأسبوع */
      document.querySelectorAll('#uiTop .ui-card').forEach(function(c){
        for(var n=c.firstChild;n;n=n.nextSibling){
          if(n.nodeType===3&&/أيام الأسبوع/.test(n.nodeValue)){n.nodeValue=n.nodeValue.replace('أيام الأسبوع','أيام التمرين');break}
        }
      });

      /* ٧) نظامي: الفعل قبل رسالة «مفيش نظام» */
      var f=document.getElementById('food');
      if(f){
        var empty=null,act=null;
        [].forEach.call(f.children,function(c){
          if(!empty&&c.classList&&c.classList.contains('empty')&&/لسه ماحطش/.test(c.textContent))empty=c;
          if(!act&&c.tagName==='SECTION'&&/اختار أكلك/.test(c.textContent))act=c;
        });
        if(empty&&act&&(empty.compareDocumentPosition(act)&Node.DOCUMENT_POSITION_FOLLOWING))f.insertBefore(act,empty);
      }

      /* ٨) زرار الشات العائم ما يغطّيش الشريط السفلي (الستايل مكتوب inline بـ!important) */
      var fab=document.getElementById('cshFeaturesBtn');
      if(fab&&fab.style.bottom!=='calc(env(safe-area-inset-bottom, 0px) + 96px)')fab.style.setProperty('bottom','calc(env(safe-area-inset-bottom, 0px) + 96px)','important');
    }catch(e){console.error('cshEasy',e)}
  }

  run();
  var tmr=null;
  try{new MutationObserver(function(){clearTimeout(tmr);tmr=setTimeout(run,400)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  setInterval(run,2000);
})();
