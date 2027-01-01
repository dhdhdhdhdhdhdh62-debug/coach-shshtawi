/* مواعيد المتدربين حسب الباقة: الشهري لوحده، وباقي الباقات (تواصل يومي) لوحدها
   قاعدة المستخدم (1 يناير 2027): التمرين مش بيتجدد بميعاد ثابت — بيتغيّر على حسب هدف
   المتدرب. التغيير الدوري في اللوحة للغذاء بس: 10 أيام للنخبة والإتقان، 15 يوم للربع
   سنوي، والشهري زي ما هو. مفيش ميعاد تجديد للبرنامج هنا. */
(function(){
  var KEY='csh_cycle_v1';
  /* قواعد كل باقة. days = كل كام يوم يتجدد. لو null مفيش ميعاد ثابت (بيظهر آخر تحديث بس) */
  var RULES={
    'شهري':{prog:30,diet:30,fu:7,daily:false},
    'ربع سنوي':{prog:15,diet:15,fu:null,daily:true},
    'نصف سنوي':{prog:10,diet:10,fu:null,daily:true},
    'سنوي':{prog:10,diet:10,fu:null,daily:true}
  };
  var DAY=864e5;
  /* الباقة الشهرية بقت 30 يوم بدل 15 من 2026-12-29 11:16 بتوقيت القاهرة.
     اللي دورته الحالية بدأت قبل اللحظة دي يكمّلها على 15، وأول دورة جديدة ليه تبقى 30.
     الدورات بتتحسب من آخر بصمة (prog/diet)، فمفيش أي تاريخ متخزّن بيتغيّر ولا بيتهاجر. */
  var MONTHLY_CUTOVER=Date.UTC(2026,11,29,9,16,27); /* 11:16:27 القاهرة (+2) */
  var MONTHLY_BEFORE=15, MONTHLY_AFTER=30;
  function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
  function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
  function ts(iso){var t=iso?new Date(iso+'T12:00:00').getTime():0;return isFinite(t)?t:0}
  function daysSince(t){return Math.floor((Date.now()-t)/DAY)}
  function collect(){
    var cl=get('csh_clients_v1',[]),cy=get(KEY,{}),dt=get('csh_diets_v1',{}),out=[];
    cl.forEach(function(c){
      if(!c||c.membershipStatus!=='نشط')return;
      var type=c.membershipType||'شهري',R=RULES[type];if(!R)return;
      var mine=cy[c.id]||{},base=ts(c.membershipStart)||Number(String(c.id).replace(/\D/g,''))||0;
      if(base<1e11)base=0;
      var dietSent=(dt[c.id]&&dt[c.id].sentAt)||0;
      var last={prog:mine.prog||base,diet:Math.max(mine.diet||0,dietSent)||base,fu:mine.fu||base};
      /* التمرين مالوش ميعاد تجديد ثابت في اللوحة — الغذاء بس (والمتابعة لو الباقة فيها) */
      var items=[['diet','الغذاء']];
      if(R.fu)items.push(['fu','المتابعة']);
      /* الشهري: 15 للدورة اللي بدأت قبل التغيير، و30 لأي دورة جديدة. باقي الباقات زي ما هي. */
      function limOf(k,t){
        if(type!=='شهري'||k==='fu')return R[k];
        return (t&&t<MONTHLY_CUTOVER)?MONTHLY_BEFORE:MONTHLY_AFTER;
      }
      out.push({c:c,type:type,R:R,items:items.map(function(it){
        var t=last[it[0]],d=t?daysSince(t):null,lim=limOf(it[0],t);
        return {k:it[0],label:it[1],d:d,lim:lim,left:(lim!=null&&d!=null)?lim-d:null};
      })});
    });
    return out;
  }
  function urgency(x){var m=99;x.items.forEach(function(i){if(i.left!=null&&i.left<m)m=i.left});return m}
  function stamp(id,k){var cy=get(KEY,{});cy[id]=cy[id]||{};cy[id][k]=Date.now();
    try{localStorage.setItem(KEY,JSON.stringify(cy))}catch(e){}render(true)}
  function statusTxt(i){
    if(i.d==null)return i.label+': لسه متعملش';
    if(i.lim==null)return i.label+': من '+i.d+' يوم';
    if(i.left<0)return i.label+': متأخر '+(-i.left)+' يوم';
    if(i.left===0)return i.label+': النهارده';
    return i.label+': فاضل '+i.left+' يوم';
  }
  var CAP=5,open={},showAll={};
  /* القسم كله بيتفتح ويتقفل: الحالة محفوظة عشان ما تتبوّظش مع إعادة التحميل، والافتراضي مقفول */
  var SEC_KEY='csh_board_sec_open_v1';
  function secOpen(){try{return localStorage.getItem(SEC_KEY)==='1'}catch(e){return false}}
  function setSecOpen(v){try{localStorage.setItem(SEC_KEY,v?'1':'0')}catch(e){}}
  function nAr(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
  function lateItems(x){return x.items.filter(function(i){return i.left!=null&&i.left<0})}
  /* أهم حالة للمتدرب: أكتر حاجة متأخرة، وبعدها حاجة لسه متعملتش، وبعدها أقرب موعد */
  function chipOf(x){
    var late=lateItems(x);
    if(late.length){var m=Math.min.apply(0,late.map(function(i){return i.left}));
      return {txt:'متأخر '+nAr(-m)+' يوم',k:m<=-7?'bad':'late'}}
    var nd=x.items.filter(function(i){return i.d==null})[0];
    if(nd)return {txt:nd.label+' لسه متعملش',k:'warn'};
    var ls=x.items.filter(function(i){return i.left!=null}).map(function(i){return i.left});
    if(!ls.length)return {txt:'تمام',k:'ok'};
    var m2=Math.min.apply(0,ls);
    if(m2===0)return {txt:'النهارده',k:'warn'};
    if(m2<=2)return {txt:'فاضل '+nAr(m2)+' يوم',k:'warn'};
    return {txt:'فاضل '+nAr(m2)+' يوم',k:'ok'};
  }
  function sub(x){
    var late=lateItems(x).map(function(i){return i.label});
    var parts=[];if(x.R.daily)parts.push(x.type);
    parts.push(late.length?'متأخر: '+late.join('، '):'كله في معاده');
    return parts.join(' • ');
  }
  function row(x){
    var c=chipOf(x),id=String(x.c.id),isOpen=!!open[id];
    var r=el('div','pb-row pb-r-'+c.k+(isOpen?' pb-open':''));
    var head=el('button','pb-head');head.type='button';head.setAttribute('aria-expanded',isOpen?'true':'false');
    var who=el('span','pb-who');who.appendChild(el('b','',x.c.name||'متدرب'));who.appendChild(el('small','',sub(x)));
    head.appendChild(who);head.appendChild(el('span','pb-chip pb-c-'+c.k,c.txt));head.appendChild(el('span','pb-chev',isOpen?'▴':'▾'));
    head.onclick=function(){open[id]=!open[id];render(true)};
    r.appendChild(head);
    if(isOpen){
      var box=el('div','pb-items');
      x.items.forEach(function(i){
        var line=el('div','pb-it'+(i.left!=null&&i.left<0?' pb-bad':i.left!=null&&i.left<=2?' pb-warn':''));
        line.appendChild(el('span','',statusTxt(i)));
        var b=el('button','pb-ok','تم');b.type='button';b.onclick=function(){stamp(x.c.id,i.k)};
        line.appendChild(b);box.appendChild(line);
      });
      var pf=el('button','pb-prof','فتح ملف المتدرب');pf.type='button';
      pf.onclick=function(){if(window.openClientProfile)window.openClientProfile(x.c.id)};
      box.appendChild(pf);r.appendChild(box);
    }
    return r;
  }
  function group(box,key,title,subtitle,list){
    if(!list.length)return;
    var h=el('h4','');h.appendChild(el('span','',title));h.appendChild(el('em','pb-n',nAr(list.length)));box.appendChild(h);
    box.appendChild(el('p','pb-sub',subtitle));
    (showAll[key]?list:list.slice(0,CAP)).forEach(function(x){box.appendChild(row(x))});
    if(list.length>CAP){var m=el('button','pb-more',showAll[key]?'أقل':'عرض الكل ('+nAr(list.length)+')');m.type='button';
      m.onclick=function(){showAll[key]=!showAll[key];render(true)};box.appendChild(m)}
  }
  function late(){
    var ids=[],mx=0;
    collect().forEach(function(x){var l=lateItems(x);if(l.length){ids.push(x.c.id);l.forEach(function(i){if(-i.left>mx)mx=-i.left})}});
    return {n:ids.length,ids:ids,max:mx};
  }
  var sig='';
  function render(force){
    var home=document.getElementById('page-home');if(!home)return;
    var all=collect().sort(function(a,b){return urgency(a)-urgency(b)});
    var s=JSON.stringify(all.map(function(x){return [x.c.id,x.type,x.items.map(function(i){return i.d})]}));
    var box=document.getElementById('cshBoard');
    if(!force&&box&&s===sig)return;sig=s;
    if(!box){box=el('article','home-panel');box.id='cshBoard';
      var ref=document.getElementById('cshNeeds')||home.querySelector('.home-priority');
      if(ref)ref.parentNode.insertBefore(box,ref.nextSibling);else home.appendChild(box)}
    box.textContent='';
    /* رأس القسم هو الزرار: عنوان + عدّاد إجمالي + سهم بيلف. العدّاد بيفضل ظاهر والقسم مقفول. */
    var isOpen=secOpen();
    var head=el('button','pb-sec');
    head.type='button';
    head.setAttribute('aria-expanded',isOpen?'true':'false');
    head.setAttribute('aria-controls','cshBoardBody');
    head.appendChild(el('span','pb-sec-t','مواعيد التجديد حسب الباقة'));
    var badge=el('em','pb-n',nAr(all.length));
    badge.setAttribute('aria-label','عدد المتدربين على الباقات: '+nAr(all.length));
    head.appendChild(badge);
    var chev=el('span','pb-sec-chev','▾');chev.setAttribute('aria-hidden','true');
    head.appendChild(chev);
    head.addEventListener('click',function(){
      var v=!secOpen();setSecOpen(v);
      head.setAttribute('aria-expanded',v?'true':'false');
      body.hidden=!v;
    });
    box.appendChild(head);
    var body=el('div','pb-sec-body');body.id='cshBoardBody';body.hidden=!isOpen;
    box.appendChild(body);
    group(body,'m','الاشتراك الشهري','برنامج وغذاء لمدة شهر كامل • متابعة أسبوعية',all.filter(function(x){return !x.R.daily}));
    group(body,'d','باقات التواصل اليومي','3 شهور كل 15 يوم • 6 شهور وسنة كل 10 أيام',all.filter(function(x){return x.R.daily}));
    if(!all.length)body.appendChild(el('div','pb-empty','لسه مفيش متدربين نشطين على باقات.'));
  }
  window.cshPackages={collect:collect,urgency:urgency,late:late,focus:function(){var b=document.getElementById('cshBoard');if(b)b.scrollIntoView({behavior:'smooth',block:'start'})}};
  var css=el('style');css.textContent=[
    '#cshBoard{margin:12px 0}#cshBoard h3{margin:0 0 2px;font-size:18px;font-weight:800}',
    '.pb-sec{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;margin:0 0 2px;padding:4px 2px;background:none;border:0;color:inherit;font-family:inherit;font-size:18px;font-weight:800;text-align:start;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
    '.pb-sec-t{flex:1;min-width:0}',
    '.pb-sec:focus-visible{outline:3px solid #D9822B;outline-offset:3px;border-radius:10px}',
    '.pb-sec-chev{flex:0 0 auto;font-size:14px;opacity:.75;transition:transform .18s ease;transform:rotate(0deg)}',
    '.pb-sec[aria-expanded="true"] .pb-sec-chev{transform:rotate(180deg)}',
    '.pb-sec-body[hidden]{display:none}',
    '#cshBoard h4{margin:14px 0 0;font-size:15px;font-weight:800;color:#8A4A12;display:flex;align-items:center;justify-content:space-between;gap:8px}',
    'html:not([data-theme=light]) #cshBoard h4{color:#F0B66E}',
    '.pb-n{font-style:normal;min-width:26px;height:26px;padding:0 8px;border-radius:99px;display:inline-grid;place-items:center;font-size:13px;background:rgba(217,130,43,.16)}',
    '.pb-sub{margin:2px 0 6px;font-size:12.5px;color:var(--ch-mute,inherit)}',
    '.pb-row{border-top:1px solid var(--ch-line,var(--line));border-inline-start:4px solid transparent}',
    '.pb-r-bad{border-inline-start-color:#E0382B}.pb-r-late{border-inline-start-color:#E58A2B}.pb-r-warn{border-inline-start-color:#D9A94D}.pb-r-ok{border-inline-start-color:#78A477}',
    '.pb-head{display:flex;align-items:center;gap:10px;width:100%;min-height:58px;padding:8px 10px;background:none;border:0;color:inherit;font-family:inherit;cursor:pointer;text-align:start}',
    '.pb-who{flex:1;min-width:0;display:grid;gap:2px}.pb-who b{font-size:16px}.pb-who small{font-size:12.5px;line-height:1.45;color:var(--ch-mute,inherit)}',
    '.pb-chip{flex:0 0 auto;border-radius:99px;padding:5px 11px;font-size:13px;font-weight:800;border:1px solid transparent;white-space:nowrap}',
    '.pb-c-bad{background:#FFE2DD;color:#8A241E;border-color:#D97668}.pb-c-late{background:#FFE9CF;color:#7A3F0C;border-color:#E2A65E}.pb-c-warn{background:#FFF0C7;color:#81520D;border-color:#D9A94D}.pb-c-ok{background:rgba(65,130,77,.12);color:#2F6B3C;border-color:#78A477}',
    'html:not([data-theme=light]) .pb-c-bad{background:#3D211D;color:#FFB7AD;border-color:#9D5145}html:not([data-theme=light]) .pb-c-late{background:#3F2812;color:#FFC98A;border-color:#8A5A2A}html:not([data-theme=light]) .pb-c-warn{background:#3C2B13;color:#FFD58B;border-color:#8A672E}html:not([data-theme=light]) .pb-c-ok{background:#1F3224;color:#A9DDB4;border-color:#3F7A4C}',
    '.pb-chev{flex:0 0 auto;font-size:13px;opacity:.7}',
    '.pb-items{padding:0 12px 10px}.pb-it{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;padding:6px 0}',
    '.pb-bad span{color:#B3261E;font-weight:700}.pb-warn span{color:#8A5A0C;font-weight:700}',
    'html:not([data-theme=light]) .pb-bad span{color:#FF9B91}html:not([data-theme=light]) .pb-warn span{color:#FFD58B}',
    '.pb-ok,.pb-prof,.pb-more{font-family:inherit;cursor:pointer;background:none;color:inherit;border:1px solid var(--ch-line,var(--line));border-radius:10px;padding:7px 14px;min-height:40px;font-weight:700}',
    '.pb-prof{width:100%;margin-top:6px;font-size:13px}.pb-more{width:100%;margin-top:6px}',
    '.pb-empty{opacity:.75;font-size:14px;padding:8px 0}'
  ].join('');
  document.head.appendChild(css);
  render();setInterval(function(){if(!document.hidden)render()},4000);
})();
