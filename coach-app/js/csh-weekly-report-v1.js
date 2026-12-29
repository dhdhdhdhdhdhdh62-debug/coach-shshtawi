/* التقرير الأسبوعي: مين التزم ومين غاب، نسبة الالتزام، الاشتراكات اللي بتخلص، والجديد — متاح طول الأسبوع */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekStart(){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+1)%7));return d}  /* السبت */
function dayDiff(a,b){return Math.round((a-b)/864e5)}
function collect(){
  var cl=jget('csh_clients_v1',[]),logs=jget('csh_logs_v1',[]),links=jget('csh_online_links_v1',{});
  var ws=weekStart(),wsS=iso(ws),now=new Date();now.setHours(12,0,0,0);
  var rows=[];
  (Array.isArray(cl)?cl:[]).forEach(function(c){
    if(!c||!c.id||c.deleted||c.archived)return;
    var link=(links||{})[c.id]||{};
    var days=(Array.isArray(logs)?logs:[]).filter(function(l){return l&&l.clientId===c.id&&String(l.date||'')>=wsS});
    var set={};days.forEach(function(l){set[String(l.date)]=1});
    var n=Object.keys(set).length;
    var target=Number(link.days)||0;
    var pct=target?Math.min(100,Math.round(n/target*100)):null;
    var end=c.membershipEnd?new Date(String(c.membershipEnd)+'T12:00:00'):null;
    var endIn=end&&!isNaN(end)?dayDiff(end,now):null;
    var created=c.created||c.createdAt||c.addedAt||'';
    var newDays=created?Math.abs(dayDiff(now,new Date(String(created).length<=10?String(created)+'T12:00:00':created))):null;
    rows.push({id:c.id,name:c.name||'متدرب',days:n,target:target,pct:pct,endIn:endIn,end:c.membershipEnd||'',newDays:newDays,linked:!!link.tid});
  });
  var linked=rows.filter(function(r){return r.linked&&r.target>0});
  var avg=linked.length?Math.round(linked.reduce(function(s,r){return s+(r.pct||0)},0)/linked.length):0;
  return {
    rows:rows,
    linked:linked,
    committed:linked.filter(function(r){return r.pct>=100}),
    missed:rows.filter(function(r){return r.days===0}),
    ending:rows.filter(function(r){return r.endIn!=null&&r.endIn>=0&&r.endIn<=7}),
    fresh:rows.filter(function(r){return r.newDays!=null&&r.newDays<=7}),
    avg:avg, ws:iso(ws)
  };
}
function render(){
  var host=$('weeklyHost');if(!host)return;
  var o=collect();
  var card=function(t,n,sub){return '<div class="wr-kpi" style="border:1px solid var(--line,#e6d8c3);border-radius:14px;padding:12px;text-align:center;flex:1;min-width:120px">'
    +'<div style="font-size:24px;font-weight:900">'+n+'</div><div style="font-size:13px;margin-top:2px">'+t+'</div>'
    +(sub?'<div class="muted" style="font-size:11.5px;margin-top:3px">'+sub+'</div>':'')+'</div>'};
  var list=function(title,arr,fmt){
    if(!arr.length)return '<div style="margin-top:12px"><b style="font-size:14px">'+title+'</b><div class="muted" style="font-size:12.5px;margin-top:4px">مفيش حد هنا.</div></div>';
    return '<div style="margin-top:12px"><b style="font-size:14px">'+title+' ('+arr.length+')</b><div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">'
      +arr.map(function(r){return '<div style="display:flex;justify-content:space-between;gap:8px;border:1px solid var(--line,#e6d8c3);border-radius:10px;padding:8px 10px"><span>'+esc(r.name)+'</span><span class="muted" style="font-size:12.5px">'+fmt(r)+'</span></div>'}).join('')
      +'</div></div>';
  };
  host.innerHTML='<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
    +'<h3 style="margin:0">📊 التقرير الأسبوعي</h3><span class="tag">أسبوع '+esc(o.ws)+'</span></div>'
    +'<div class="muted" style="font-size:12.5px;margin:6px 0 10px">بيتفتح لوحده كل أحد، ويفضل متاح طول الأسبوع من نفس الصفحة.</div>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
    +card('نسبة الالتزام',o.avg+'%','من '+o.linked.length+' متدرب مربوط')
    +card('التزموا الأسبوع',o.committed.length,'كمّلوا أيامهم')
    +card('غابوا',o.missed.length,'صفر تسجيل')
    +card('اشتراك بيخلص',o.ending.length,'خلال ٧ أيام')
    +card('جديد',o.fresh.length,'آخر ٧ أيام')
    +'</div>'
    +list('✅ التزموا',o.committed,function(r){return r.days+'/'+r.target+' يوم'})
    +list('⚠️ غابوا',o.missed,function(r){return r.target?('0/'+r.target+' يوم'):'مفيش تسجيل'})
    +list('⏳ اشتراكات بتخلص',o.ending,function(r){return (r.endIn===0?'بينتهي النهاردة':('باقي '+r.endIn+' يوم'))+' · '+esc(r.end)})
    +list('🆕 متدربين جدد',o.fresh,function(r){return r.newDays===0?'النهاردة':('من '+r.newDays+' يوم')})
    +'</div>';
}
function addCss(){
  if($('cshWeeklyCss'))return;
  var st=document.createElement('style');st.id='cshWeeklyCss';
  st.textContent='#page-weekly .sectionhead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}'
   +'#page-weekly .sectionhead h2{margin:0;line-height:1.35}'
   +'#page-weekly .sectionhead .eyebrow{opacity:.7}'
   +'#cshWeeklyCard h3{font-size:17px}';
  document.head.appendChild(st);
}
function ensurePage(){
  if($('page-weekly'))return;
  var main=document.querySelector('main')||document.body;
  var sec=document.createElement('section');sec.id='page-weekly';sec.className='hidden';
  sec.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0 10px">'
    +'<div><div style="font-size:11.5px;letter-spacing:.08em;opacity:.65">WEEKLY REPORT</div>'
    +'<h2 style="margin:2px 0 0;font-size:22px;line-height:1.5">التقرير الأسبوعي</h2></div>'
    +'<button class="btn" type="button" id="wrRefresh">تحديث</button></div>'
    +'<div id="weeklyHost"></div>';
  var ref=$('page-followup');
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(sec,ref.nextSibling);else main.appendChild(sec);
  var anchorBtn=document.querySelector('[data-page="home"]');
  var nav=anchorBtn&&anchorBtn.parentNode?anchorBtn.parentNode:document.querySelector('nav.nav');
  if(nav&&!document.querySelector('[data-page="weekly"]')){
    var b=document.createElement('button');b.type='button';b.setAttribute('data-page','weekly');b.textContent='التقرير الأسبوعي';
    b.onclick=function(){try{window.go('weekly')}catch(e){var s=$('page-weekly');if(s)s.classList.remove('hidden')}setTimeout(render,120)};
    nav.appendChild(b);
  }
  var rb=$('wrRefresh');if(rb)rb.onclick=render;
}
function autoOpen(){
  var d=new Date();
  if(d.getDay()!==0)return;                 /* الأحد */
  var key='csh_weekly_auto_'+iso(d);
  try{if(localStorage.getItem(key)==='1')return;localStorage.setItem(key,'1')}catch(e){}
  setTimeout(function(){try{window.go('weekly')}catch(e){};render()},2200);
}
setTimeout(function(){try{addCss();ensurePage();render();autoOpen();homeCard()}catch(e){}},1600);
setInterval(function(){try{homeCard()}catch(e){}},5000);
/* كارت مختصر في الرئيسية: أرقام الأسبوع + فتح التقرير */
function homeCard(){
  var home=$('page-home');if(!home)return;
  var o=collect();
  var box=$('cshWeeklyCard');
  var sig=JSON.stringify([o.avg,o.committed.length,o.missed.length,o.ending.length,o.fresh.length,o.ws]);
  if(box&&box.dataset.sig===sig)return;
  if(!box){
    box=document.createElement('article');box.className='home-panel';box.id='cshWeeklyCard';
    var ref=$('cshNeeds')||$('cshWkBoard');
    if(ref&&ref.parentNode)ref.parentNode.insertBefore(box,ref.nextSibling);
    else home.insertBefore(box,home.children[1]||null);
  }
  box.dataset.sig=sig;
  box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
    +'<h3 style="margin:0">📊 التقرير الأسبوعي</h3><span class="tag">أسبوع '+esc(o.ws)+'</span></div>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;font-size:13px">'
    +'<span class="tag">الالتزام '+o.avg+'%</span><span class="tag">التزموا '+o.committed.length+'</span>'
    +'<span class="tag">غابوا '+o.missed.length+'</span><span class="tag">اشتراك بيخلص '+o.ending.length+'</span>'
    +'<span class="tag">جديد '+o.fresh.length+'</span></div>'
    +'<button class="btn primary" type="button" id="cshWeeklyOpen" style="margin-top:10px">افتح التقرير كامل</button>';
  var b=$('cshWeeklyOpen');
  if(b)b.onclick=function(){try{window.go('weekly')}catch(e){}setTimeout(render,150)};
}

window.CSH_WEEKLY={collect:collect,render:render};
})();
