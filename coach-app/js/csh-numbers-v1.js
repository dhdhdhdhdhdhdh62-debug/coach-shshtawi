/* لوحة الأرقام: متدربين جدد الشهر ده، اللي سابوا، والإيراد المتوقع الشهر الجاي.
   كل حاجة بتتحسب من ملفات المتدربين اللي على الجهاز (نفس اللي في صفحة المتدربين):
   تاريخ بداية الاشتراك، تاريخ الانتهاء، نوع الاشتراك، والمبلغ.
   مفيش تخزين جديد ومفيش أي بيانات بتطلع بره الجهاز. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var TYPE_M={'شهري':1,'ربع سنوي':3,'نصف سنوي':6,'سنوي':12};
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
var LRM='\u200E';
function ar(n){return LRM+Number(n||0).toLocaleString('en-US')}
function money(n){return LRM+Number(n||0).toLocaleString('en-US')}
function clients(){
  try{ if(typeof window.loadClients==='function'){var a=window.loadClients();if(Array.isArray(a))return a} }catch(e){}
  var b=jget('csh_clients_v1',[]);return Array.isArray(b)?b:[];
}
function cairoYmd(ms){
  var d=ms?new Date(ms):new Date();
  try{
    var o={};new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).forEach(function(x){o[x.type]=x.value});
    if(o.year)return o.year+'-'+o.month+'-'+o.day;
  }catch(e){}
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function addMonths(ym,m){
  var p=ym.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,1));
  d.setUTCMonth(d.getUTCMonth()+m);
  return d.toISOString().slice(0,7);
}
function ymd(s){
  s=String(s||'').slice(0,10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';
}
function compute(){
  var today=cairoYmd(),month=today.slice(0,7),next=addMonths(month,1);
  var out={today:today,month:month,next:next,total:0,active:0,expired:0,noEnd:0,
    fresh:[],left:[],renewNext:[],byType:{},monthlyValue:0,nextRevenue:0,unknownFee:0};
  clients().forEach(function(c){
    if(!c||!c.id||c.deleted||c.archived)return;
    out.total++;
    var end=ymd(c.membershipEnd),start=ymd(c.membershipStart)||ymd(c.created&&String(c.created).slice(0,10));
    var fee=Number(String(c.membershipFee==null?'':c.membershipFee).replace(/[^\d.]/g,''))||0;
    var months=TYPE_M[c.membershipType]||1;
    var isExpired=(end&&end<today)||String(c.membershipStatus||'')==='منتهي';
    if(isExpired)out.expired++;
    else if(!end)out.noEnd++;
    else out.active++;
    if(!isExpired){
      if(fee){out.monthlyValue+=fee/months}
      else out.unknownFee++;
    }
    if(start&&start.slice(0,7)===month)out.fresh.push({name:c.name||'متدرب',type:c.membershipType||'',fee:fee});
    if(end&&end.slice(0,7)===month&&end<today)out.left.push({name:c.name||'متدرب',end:end,type:c.membershipType||''});
    if(end&&end.slice(0,7)===next){
      out.renewNext.push({name:c.name||'متدرب',end:end,fee:fee,type:c.membershipType||''});
      if(fee)out.nextRevenue+=fee;
    }
    var t=c.membershipType||'مش محدد';
    out.byType[t]=out.byType[t]||{n:0,fee:0};
    out.byType[t].n++;out.byType[t].fee+=fee;
  });
  out.leftAll=out.expired;
  return out;
}
function ymdL(s){return LRM+String(s||'')}
function listBlock(title,rows,fmt,empty){
  var head='<div style="margin-top:12px"><b style="font-size:14px">'+title+(rows.length?(' ('+ar(rows.length)+')'):'')+'</b>';
  if(!rows.length)return head+'<div class="muted" style="font-size:12.5px;margin-top:4px">'+empty+'</div></div>';
  return head+'<div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">'
   +rows.map(function(r){return '<div style="display:flex;justify-content:space-between;gap:8px;border:1px solid var(--line,#e6d8c3);border-radius:10px;padding:8px 10px"><span>'+esc(r.name)+'</span><span class="muted" style="font-size:12.5px">'+fmt(r)+'</span></div>'}).join('')
   +'</div></div>';
}
function render(){
  var host=$('numbersHost');if(!host)return;
  var o=compute();
  var card=function(t,n,sub){return '<div style="border:1px solid var(--line,#e6d8c3);border-radius:14px;padding:11px;text-align:center;flex:1;min-width:112px">'
   +'<div style="font-size:22px;font-weight:900">'+n+'</div><div style="font-size:12.5px;margin-top:2px">'+t+'</div>'
   +(sub?'<div class="muted" style="font-size:11px;margin-top:3px">'+sub+'</div>':'')+'</div>'};
  var types=Object.keys(o.byType).sort(function(a,b){return o.byType[b].n-o.byType[a].n});
  var html='<div class="panel">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<span class="tag">شهر '+ymdL(o.month)+'</span><button class="btn" type="button" id="numRefresh">تحديث</button></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
   +card('متدربين جدد',ar(o.fresh.length),'بدأوا الشهر ده')
   +card('سابوا',ar(o.expired),'اشتراكهم خلص ومتجددش')
   +card('نشطين',ar(o.active),'اشتراك ساري')
   +card('الإيراد المتوقع',money(Math.round(o.nextRevenue))+' ج',('تجديدات '+ymdL(o.next.slice(5)+'/'+o.next.slice(0,4))))
   +card('قيمة الشهرية',money(Math.round(o.monthlyValue))+' ج','من الاشتراكات النشطة')
   +'</div>';
  html+=listBlock('🆕 متدربين جداد الشهر ده',o.fresh,function(r){return (r.type||'')+(r.fee?(' · '+money(r.fee)+' ج'):'')},'مفيش حد جديد الشهر ده.');
  html+=listBlock('👋 سابوا الشهر ده',o.left,function(r){return 'خلص '+ymdL(r.end)+(r.type?(' · '+esc(r.type)):'')},'مفيش حد ساب الشهر ده.');
  html+=listBlock('⏳ هيتجددوا الشهر الجاي',o.renewNext,function(r){return ymdL(r.end)+(r.fee?(' · '+money(r.fee)+' ج'):' · مفيش مبلغ مسجل')},'مفيش اشتراكات بتخلص الشهر الجاي.');
  if(types.length){
    html+='<div style="margin-top:12px"><b style="font-size:14px">حسب نوع الاشتراك</b>'
     +'<div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">'
     +types.map(function(t){var v=o.byType[t];return '<div style="display:flex;justify-content:space-between;gap:8px;border:1px solid var(--line,#e6d8c3);border-radius:10px;padding:8px 10px"><span>'+esc(t)+'</span><span class="muted" style="font-size:12.5px">'+ar(v.n)+' متدرب · '+money(v.fee)+' ج</span></div>'}).join('')
     +'</div></div>';
  }
  var notes=[];
  if(o.noEnd)notes.push(ar(o.noEnd)+' متدرب مفيش له تاريخ انتهاء');
  if(o.unknownFee)notes.push(ar(o.unknownFee)+' متدرب مفيش له مبلغ مسجل');
  notes.push('الإيراد المتوقع = مجموع مبالغ الاشتراكات اللي بتنتهي الشهر الجاي، على أساس إنهم هيجددوا بنفس السعر.');
  html+='<div class="muted" style="font-size:12px;margin-top:10px">'+notes.map(esc).join('<br>')+'</div>';
  html+='</div>';
  host.innerHTML=html;
  var rb=$('numRefresh');if(rb)rb.onclick=render;
}
function ensurePage(){
  if($('page-numbers'))return;
  var main=document.querySelector('main')||document.body;
  var sec=document.createElement('section');sec.id='page-numbers';sec.className='hidden';
  sec.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0 10px">'
   +'<div><div style="font-size:11.5px;letter-spacing:.08em;opacity:.65">NUMBERS</div>'
   +'<h2 style="margin:2px 0 0;font-size:22px;line-height:1.5">لوحة الأرقام</h2></div></div>'
   +'<div id="numbersHost"></div>';
  var ref=$('page-weekly')||$('page-followup');
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(sec,ref.nextSibling);else main.appendChild(sec);
  var anchorBtn=document.querySelector('[data-page="home"]');
  var nav=anchorBtn&&anchorBtn.parentNode?anchorBtn.parentNode:document.querySelector('nav.nav');
  if(nav&&!document.querySelector('[data-page="numbers"]')){
    var b=document.createElement('button');b.type='button';b.setAttribute('data-page','numbers');b.textContent='لوحة الأرقام';
    b.onclick=function(){try{window.go('numbers')}catch(e){var s=$('page-numbers');if(s)s.classList.remove('hidden')}setTimeout(render,120)};
    nav.appendChild(b);
  }
}
function homeCard(){
  var home=$('page-home');if(!home)return;
  var o=compute();
  var box=$('cshNumbersCard');
  var sig=JSON.stringify([o.fresh.length,o.expired,o.active,Math.round(o.nextRevenue),o.month]);
  if(box&&box.dataset.sig===sig)return;
  if(!box){
    box=document.createElement('article');box.className='home-panel';box.id='cshNumbersCard';
    var ref=$('cshWeeklyCard')||$('cshAbsentCard')||$('cshNeeds');
    if(ref&&ref.parentNode)ref.parentNode.insertBefore(box,ref.nextSibling);
    else home.insertBefore(box,home.children[1]||null);
  }
  box.dataset.sig=sig;
  box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h3 style="margin:0">📊 لوحة الأرقام</h3><span class="tag">شهر '+esc(o.month)+'</span></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;font-size:13px">'
   +'<span class="tag">جدد '+ar(o.fresh.length)+'</span><span class="tag">سابوا '+ar(o.expired)+'</span>'
   +'<span class="tag">نشطين '+ar(o.active)+'</span><span class="tag">متوقع '+money(Math.round(o.nextRevenue))+' ج</span></div>'
   +'<button class="btn primary" type="button" id="cshNumbersOpen" style="margin-top:10px">افتح لوحة الأرقام</button>';
  var b=$('cshNumbersOpen');
  if(b)b.onclick=function(){try{window.go('numbers')}catch(e){}setTimeout(render,150)};
}
function boot(){try{ensurePage();render();homeCard()}catch(e){console.warn('numbers',e)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setInterval(function(){try{homeCard()}catch(e){}},11000);
setInterval(function(){try{var p=$('page-numbers');if(p&&!p.classList.contains('hidden'))render()}catch(e){}},20000);
window.CSH_NUMBERS={compute:compute,render:render};
})();
