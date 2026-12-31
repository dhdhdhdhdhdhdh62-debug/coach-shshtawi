/* محتاج انتباهك: كل اللي المدرب لازم يتصرف فيه في كارت واحد
   (ألم، تجديد، غياب، وزن ثابت، اشتراك منتهي، وتأخر برنامج/غذاء الباقات) */
(function(){
  var SEEN='csh_needs_seen_v1';
  function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
  function days(d){var t=new Date(d+'T12:00:00'),n=new Date();n.setHours(12,0,0,0);return Math.round((n-t)/864e5)}
  function memState(c){try{return typeof membershipState==='function'?membershipState(c):null}catch(e){return null}}
  function collect(){
    remote=get(RKEY,remote);   /* أي مسحة أحدث (كارت الغياب بيسحب كمان) تظهر على طول */
    var cl=get('csh_clients_v1',[]),logs=get('csh_logs_v1',[]),ms=get('csh_measurements_v1',[]),
        pain=get('csh_pain_v1',[]),week=get('csh_weekly_v1',[]),renew=get('csh_renew_req_v1',[]),seen=get(SEEN,{}),out=[];
    cl.forEach(function(c){
      var why=[];
      function add(key,text,w){if(!seen[c.id+'|'+key])why.push({key:c.id+'|'+key,text:text,w:w})}
      pain.filter(function(p){return p.clientId===c.id&&!p.done}).slice(0,2).forEach(function(p){add('p'+p.id,'ألم في '+(p.exercise||'تمرين'),5)});
      renew.filter(function(r){return r.clientId===c.id&&!r.done}).slice(0,1).forEach(function(r){add('r'+r.id,'طلب تجديد',4)});
      var s=memState(c);
      if(s&&s.cls==='expired')add('m-exp','الاشتراك منتهي',4);
      else if(s&&s.cls==='soon')add('m-soon','الاشتراك قرب ينتهي',3);
      week.filter(function(x){return x.clientId===c.id&&days(x.date)<=10}).slice(0,1).forEach(function(x){add('w'+x.id,x.low?'تقييمه الأسبوعي ضعيف':'بعت تقييم أسبوعي',x.low?4:3)});
      var last=logs.filter(function(l){return l.clientId===c.id&&l.date}).map(function(l){return l.date}).sort().pop();
      var rl=remote[c.id];
      if(rl&&(!last||rl>last))last=rl;
      var w=ms.filter(function(m){return m.clientId===c.id&&Number(m.weight)>0&&days(m.date)<=35}).sort(function(a,b){return a.date<b.date?-1:1});
      if(w.length>=3&&days(w[0].date)-days(w[w.length-1].date)>=21){
        var v=w.map(function(m){return Number(m.weight)});
        if(Math.max.apply(0,v)-Math.min.apply(0,v)<0.5)add('s'+w[w.length-1].date,'وزنه ثابت من 3 أسابيع',1);
      }
      if(why.length){why.sort(function(a,b){return b.w-a.w});out.push({c:c,why:why})}
    });
    return out.sort(function(a,b){return b.why[0].w-a.why[0].w});
  }
  /* غياب حقيقي: أحدث تاريخ سجل من السحابة للمتدربين المربوطين (trainees/{tid}/logs) */
  /* السحب من السحابة: مسحة كل 3 ساعات بدل كل 10 دقايق، والتوقيت محفوظ في المتصفح
     عشان فتح الصفحة أو الريفريش ما يعملش قراءة لكل متدرب من الأول. */
  var RKEY='csh_needs_lastseen_v1', RAT='csh_needs_pull_at_v1',
      remote=get(RKEY,{}), rAt=Number(get(RAT,0))||0, rBusy=false, WIN=3*36e5;
  async function pullRemote(){
    rAt=Math.max(rAt,Number(get(RAT,0))||0);   /* حد تاني سحب قبلي؟ يبقى مش محتاج */
    if(rBusy||Date.now()-rAt<WIN)return;
    var links=get('csh_online_links_v1',{});
    var ids=Object.keys(links).filter(function(k){return links[k]&&links[k].tid});
    if(!ids.length)return;
    /* قفل قبل السحب: كارت الغياب بيقرا نفس المفتاح فما يعملش نفس القراءات ورايا */
    rAt=Date.now();try{localStorage.setItem(RAT,String(rAt))}catch(e){}
    rBusy=true;var failed=false;
    try{
      var A=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
      var Fs=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
      var cfg=window.FIREBASE_CONFIG||window.firebaseConfig;
      if(!cfg){failed=true;return;}
      var app=A.getApps().length?A.getApps()[0]:A.initializeApp(cfg);
      var db=(typeof window.cshDb==='function')?window.cshDb(Fs,app):Fs.getFirestore(app);
      var changed=false;
      for(var i=0;i<ids.length;i++){
        var cid=ids[i],tid=links[cid].tid;
        try{
          var snap=await Fs.getDocs(Fs.query(Fs.collection(db,'trainees',tid,'logs'),Fs.orderBy('date','desc'),Fs.limit(1)));
          if(snap&&!snap.empty){
            var d=snap.docs[0].data(),dt=String((d&&d.date)||'');
            if(dt&&remote[cid]!==dt){remote[cid]=dt;changed=true}
          }
        }catch(e){if(/permission|insufficient/i.test(String((e&&(e.code||e.message))||'')))break}
      }
      if(changed){try{localStorage.setItem(RKEY,JSON.stringify(remote))}catch(e){}render(true)}
    }catch(e){failed=true;console.warn('needs remote',e)}
    finally{
      rBusy=false;
      /* لو السحب فشل (نت أو صلاحية) ما نقفلش 3 ساعات على الفاضي */
      rAt=failed?0:Date.now();
      try{localStorage.setItem(RAT,String(rAt))}catch(e){}
    }
  }
  function late(){try{return window.cshPackages?window.cshPackages.late():{n:0,ids:[],max:0}}catch(e){return {n:0,ids:[],max:0}}}
  var all=false,sig='',lastN=-1;
  function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
  function nAr(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
  function render(force){
    var home=document.getElementById('page-home');if(!home)return;
    var list=collect(),lt=late(),abN=0;try{abN=(window.cshAbsent&&window.cshAbsent.count)?Number(window.cshAbsent.count())||0:0}catch(e){}
    var s=JSON.stringify(list)+all+JSON.stringify(lt)+'|'+abN;
    var box=document.getElementById('cshNeeds');
    if(!force&&box&&s===sig)return;sig=s;
    if(!box){box=el('article','home-panel');box.id='cshNeeds';var ref=home.querySelector('.home-priority');
      if(ref)ref.parentNode.insertBefore(box,ref);else home.appendChild(box)}
    /* عدد المتدربين المحتاجين انتباه = اتحاد اللي عندهم مشكلة + اللي متأخر لهم تجديد */
    var ids={};list.forEach(function(x){ids[x.c.id]=1});lt.ids.forEach(function(i){ids[i]=1});
    /* الغياب ليه كارته لوحده، بس العدد هنا لازم يحسبه عشان العنوان ما يقولش مفيش حاجة */
    try{(window.cshAbsent&&window.cshAbsent.list?window.cshAbsent.list():[]).forEach(function(r){if(r&&r.id)ids[r.id]=1})}catch(e){}
    var N=Object.keys(ids).length;
    box.textContent='';
    box.appendChild(el('h3','',N?'محتاج انتباهك ('+N+')':'مفيش حاجة محتاجة انتباهك دلوقتي 👌'));
    var rows=list.map(function(x){return {w:x.why[0].w,x:x}});
    if(lt.n)rows.push({w:lt.max>=7?3.5:2.5,pk:lt});
    /* الغياب: سطر واحد يوصل لكارته، عشان العنوان ما يبقاش فيه رقم من غير سبب */
    if(abN>0)rows.push({w:2.2,ab:abN});
    rows.sort(function(a,b){return b.w-a.w});
    (all?rows:rows.slice(0,5)).forEach(function(r){
      var row=el('div','nm-row'+(r.w>=4?' nm-hot':'')),who=el('button','nm-who');who.type='button';
      if(r.pk){
        who.appendChild(el('b','','تجديدات الباقات المتأخرة'));
        who.appendChild(el('small','',nAr(r.pk.n)+' متدرب متأخر عليهم برنامج أو غذاء أو متابعة'+(r.pk.max?' — أكتر تأخير '+nAr(r.pk.max)+' يوم':'')));
        who.onclick=function(){try{window.cshPackages.focus()}catch(e){}};
        var go=el('button','nm-ok','افتح');go.type='button';go.onclick=who.onclick;
        row.appendChild(who);row.appendChild(go);box.appendChild(row);return;
      }
      if(r.ab){
        who.appendChild(el('b','',nAr(r.ab)+' متدرب غايب'));
        who.appendChild(el('small','','بقالهم فترة ما تدربوش — شوف كارته «غايبين» تحت'));
        who.onclick=function(){var a=document.getElementById('cshAbsent');if(a)a.scrollIntoView({behavior:'smooth',block:'start'})};
        var gob=el('button','nm-ok','افتح');gob.type='button';gob.onclick=who.onclick;
        row.appendChild(who);row.appendChild(gob);box.appendChild(row);return;
      }
      var x=r.x;
      who.appendChild(el('b','',x.c.name||'متدرب'));
      who.appendChild(el('small','',x.why.map(function(y){return y.text}).join('، ')));
      who.onclick=function(){if(window.openClientProfile)window.openClientProfile(x.c.id)};
      var ok=el('button','nm-ok','تم');ok.type='button';
      ok.onclick=function(){var seen=get(SEEN,{});x.why.forEach(function(y){seen[y.key]=1});
        try{localStorage.setItem(SEEN,JSON.stringify(seen))}catch(e){}render(true)};
      row.appendChild(who);row.appendChild(ok);box.appendChild(row);
    });
    if(rows.length>5){var m=el('button','nm-more',all?'أقل':'الكل ('+rows.length+')');m.type='button';m.onclick=function(){all=!all;render(true)};box.appendChild(m)}
    window.cshNeedsCount=N;
    if(N!==lastN){lastN=N;try{window.dispatchEvent(new CustomEvent('csh:needs-changed',{detail:N}))}catch(e){}}
  }
  var css=el('style');css.textContent='#cshNeeds{margin:12px 0}#cshNeeds h3{margin:0 0 6px;font-size:18px;font-weight:800}.nm-row{display:flex;gap:8px;align-items:center;border-top:1px solid var(--ch-line,var(--line));padding:8px 0}.nm-row button,.nm-more{font-family:inherit;cursor:pointer;background:none;color:inherit}.nm-who{flex:1;text-align:start;border:0;border-inline-start:4px solid #E2A65E;padding:3px 10px;min-height:44px}.nm-who b,.nm-who small{display:block}.nm-who b{font-size:16px}.nm-who small{font-size:13px;line-height:1.5;color:var(--ch-mute,inherit);opacity:1}.nm-hot .nm-who{border-inline-start-color:#E0382B}.nm-ok,.nm-more{border:1px solid var(--ch-line,var(--line));border-radius:10px;padding:8px 14px;min-height:40px;font-weight:700}.nm-more{width:100%;margin-top:4px}';
  document.head.appendChild(css);
  window.cshNeeds={render:render};
  render();setInterval(function(){if(!document.hidden)render()},4000);
  pullRemote();setInterval(function(){if(!document.hidden)pullRemote()},6e5);
})();
