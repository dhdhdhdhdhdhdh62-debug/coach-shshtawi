/* مواعيد المتدربين حسب الباقة: الشهري لوحده، وباقي الباقات (تواصل يومي) لوحدها */
(function(){
  var KEY='csh_cycle_v1';
  /* قواعد كل باقة. days = كل كام يوم يتجدد. لو null مفيش ميعاد ثابت (بيظهر آخر تحديث بس) */
  var RULES={
    'شهري':{prog:15,diet:15,fu:7,daily:false},
    'ربع سنوي':{prog:15,diet:15,fu:null,daily:true},
    'نصف سنوي':{prog:10,diet:10,fu:null,daily:true},
    'سنوي':{prog:10,diet:10,fu:null,daily:true}
  };
  var DAY=864e5;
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
      var items=[['prog','البرنامج'],['diet','الغذاء']];
      if(R.fu)items.push(['fu','المتابعة']);
      out.push({c:c,type:type,R:R,items:items.map(function(it){
        var t=last[it[0]],d=t?daysSince(t):null,lim=R[it[0]];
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
  function row(x){
    var u=urgency(x),r=el('div','pb-row'+(u<0?' pb-late':u<=2?' pb-soon':''));
    var who=el('button','pb-who');who.type='button';
    who.appendChild(el('b','',x.c.name||'متدرب'));
    who.appendChild(el('small','',x.type+(x.R.daily?' • تواصل يومي':'')));
    who.onclick=function(){if(window.openClientProfile)window.openClientProfile(x.c.id)};
    r.appendChild(who);
    var box=el('div','pb-items');
    x.items.forEach(function(i){
      var line=el('div','pb-it'+(i.left!=null&&i.left<0?' pb-bad':i.left!=null&&i.left<=2?' pb-warn':''));
      line.appendChild(el('span','',statusTxt(i)));
      var b=el('button','pb-ok','تم');b.type='button';b.onclick=function(){stamp(x.c.id,i.k)};
      line.appendChild(b);box.appendChild(line);
    });
    r.appendChild(box);return r;
  }
  function group(box,title,list){
    box.appendChild(el('h4','',title+' ('+list.length+')'));
    if(!list.length){box.appendChild(el('div','pb-empty','مفيش حد هنا دلوقتي'));return}
    list.forEach(function(x){box.appendChild(row(x))});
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
    box.appendChild(el('h3','','مواعيد المتدربين حسب الباقة'));
    group(box,'مشتركين الشهري (برنامج وغذاء كل ١٥ يوم، متابعة أسبوعية)',all.filter(function(x){return !x.R.daily}));
    group(box,'باقي الباقات (تواصل يومي): ٣ شهور كل ١٥ يوم، ٦ شهور وسنة كل ١٠ أيام',all.filter(function(x){return x.R.daily}));
  }
  var css=el('style');css.textContent='#cshBoard{margin:12px 0}#cshBoard h3{margin:0 0 6px}#cshBoard h4{margin:16px 0 6px;color:#d7ad62}.pb-row{border-top:1px solid var(--line);padding:9px 0;border-inline-start:3px solid transparent;padding-inline-start:10px}.pb-late{border-inline-start-color:#e0564f}.pb-soon{border-inline-start-color:#d7ad62}.pb-who{font-family:inherit;color:inherit;background:none;border:0;text-align:start;padding:0;cursor:pointer;display:block}.pb-who b,.pb-who small{display:block}.pb-who small{opacity:.75}.pb-items{margin-top:6px}.pb-it{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;padding:3px 0}.pb-bad span{color:#e0564f;font-weight:700}.pb-warn span{color:#d7ad62}.pb-ok{font-family:inherit;cursor:pointer;background:none;color:inherit;border:1px solid var(--line);border-radius:10px;padding:4px 12px}.pb-empty{opacity:.6;font-size:14px;padding:6px 0}';
  document.head.appendChild(css);
  render();setInterval(function(){if(!document.hidden)render()},4000);
})();
