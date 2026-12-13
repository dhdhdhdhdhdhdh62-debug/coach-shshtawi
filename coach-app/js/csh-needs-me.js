/* مين محتاجني النهارده */
(function(){
  var SEEN='csh_needs_seen_v1';
  function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
  function days(d){var t=new Date(d+'T12:00:00'),n=new Date();n.setHours(12,0,0,0);return Math.round((n-t)/864e5)}
  function collect(){
    var cl=get('csh_clients_v1',[]),logs=get('csh_logs_v1',[]),ms=get('csh_measurements_v1',[]),
        pain=get('csh_pain_v1',[]),week=get('csh_weekly_v1',[]),renew=get('csh_renew_req_v1',[]),seen=get(SEEN,{}),out=[];
    cl.forEach(function(c){
      var why=[];
      function add(key,text,w){if(!seen[c.id+'|'+key])why.push({key:c.id+'|'+key,text:text,w:w})}
      pain.filter(function(p){return p.clientId===c.id&&!p.done}).slice(0,2).forEach(function(p){add('p'+p.id,'ألم في '+(p.exercise||'تمرين'),5)});
      renew.filter(function(r){return r.clientId===c.id&&!r.done}).slice(0,1).forEach(function(r){add('r'+r.id,'طلب تجديد',4)});
      week.filter(function(x){return x.clientId===c.id&&days(x.date)<=10}).slice(0,1).forEach(function(x){add('w'+x.id,x.low?'تقييمه الأسبوعي ضعيف':'بعت تقييم أسبوعي',x.low?4:3)});
      var last=logs.filter(function(l){return l.clientId===c.id&&l.date}).map(function(l){return l.date}).sort().pop();
      if(last&&days(last)>=5)add('a'+last,'غايب بقاله '+days(last)+' يوم',2);
      var w=ms.filter(function(m){return m.clientId===c.id&&Number(m.weight)>0&&days(m.date)<=35}).sort(function(a,b){return a.date<b.date?-1:1});
      if(w.length>=3&&days(w[0].date)-days(w[w.length-1].date)>=21){
        var v=w.map(function(m){return Number(m.weight)});
        if(Math.max.apply(0,v)-Math.min.apply(0,v)<0.5)add('s'+w[w.length-1].date,'وزنه ثابت من ٣ أسابيع',1);
      }
      if(why.length){why.sort(function(a,b){return b.w-a.w});out.push({c:c,why:why})}
    });
    return out.sort(function(a,b){return b.why[0].w-a.why[0].w});
  }
  var all=false,sig='';
  function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
  function render(force){
    var home=document.getElementById('page-home');if(!home)return;
    var list=collect(),s=JSON.stringify(list)+all;
    var box=document.getElementById('cshNeeds');
    if(!force&&box&&s===sig)return;sig=s;
    if(!box){box=el('article','home-panel');box.id='cshNeeds';var ref=home.querySelector('.home-priority');
      if(ref)ref.parentNode.insertBefore(box,ref);else home.appendChild(box)}
    box.textContent='';
    box.appendChild(el('h3','',list.length?'مين محتاجني النهارده ('+list.length+')':'مفيش حد محتاجك دلوقتي 👌'));
    (all?list:list.slice(0,5)).forEach(function(x){
      var row=el('div','nm-row'+(x.why[0].w>=4?' nm-hot':'')),who=el('button','nm-who');who.type='button';
      who.appendChild(el('b','',x.c.name||'متدرب'));
      who.appendChild(el('small','',x.why.map(function(y){return y.text}).join('، ')));
      who.onclick=function(){if(window.openClientProfile)window.openClientProfile(x.c.id)};
      var ok=el('button','nm-ok','تم');ok.type='button';
      ok.onclick=function(){var seen=get(SEEN,{});x.why.forEach(function(y){seen[y.key]=1});
        try{localStorage.setItem(SEEN,JSON.stringify(seen))}catch(e){}render(true)};
      row.appendChild(who);row.appendChild(ok);box.appendChild(row);
    });
    if(list.length>5){var m=el('button','nm-more',all?'أقل':'الكل ('+list.length+')');m.type='button';m.onclick=function(){all=!all;render(true)};box.appendChild(m)}
  }
  var css=el('style');css.textContent='#cshNeeds{margin:12px 0}#cshNeeds h3{margin:0 0 8px}.nm-row{display:flex;gap:8px;align-items:center;border-top:1px solid var(--line);padding:8px 0}.nm-row button,.nm-more{font-family:inherit;cursor:pointer;background:none;color:inherit}.nm-who{flex:1;text-align:start;border:0;border-inline-start:3px solid #d7ad62;padding:2px 10px}.nm-who b,.nm-who small{display:block}.nm-who small{opacity:.75}.nm-hot .nm-who{border-inline-start-color:#e0564f}.nm-ok,.nm-more{border:1px solid var(--line);border-radius:10px;padding:6px 12px}';
  document.head.appendChild(css);
  render();setInterval(function(){if(!document.hidden)render()},4000);
})();
