(function(){
 'use strict';
 var E=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var rd=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 var pad=function(n){return String(n).padStart(2,'0')};
 var ymd=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
 var nd=function(s){return String(s||'').replace(/[أإآ]/g,'ا').trim()};
 var WEEK=['السبت','الاحد','الاثنين','الثلاثاء','الاربعاء','الخميس','الجمعة'].map(nd);
 var dIdx=function(s){var x=nd(s);if(x==='الإثنين')x='الاثنين';return WEEK.indexOf(x)};
 var N=function(n){return Number(n||0).toLocaleString('ar-EG-u-nu-latn')};

 function compliance(){
  var cl=rd('csh_clients_v1',[]),sc=rd('csh_schedule_v1',[]),lg=rd('csh_logs_v1',[]);
  var n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate()),ti=(t0.getDay()+1)%7,ws=new Date(t0);
  ws.setDate(t0.getDate()-ti);var wk=ymd(ws),tk=ymd(t0),rows=[];
  cl.forEach(function(c){
   var days={};sc.forEach(function(x){if(x.clientId===c.id){var i=dIdx(x.day);if(i>=0)days[i]=1}});
   var ks=Object.keys(days).map(Number);if(!ks.length)return;
   var done={};lg.forEach(function(l){if(l.clientId===c.id&&l.date>=wk&&l.date<=tk)done[l.date]=1});
   var d=Object.keys(done).length,pl=ks.length,exp=ks.filter(function(i){return i<ti}).length;
   rows.push({c:c,done:d,planned:pl,missing:Math.max(0,exp-d),behind:d<exp})});
  rows.sort(function(a,b){return b.missing-a.missing||(a.done/a.planned)-(b.done/b.planned)});
  return rows}

 function records(days){
  var lg=rd('csh_logs_v1',[]),cl=rd('csh_clients_v1',[]),by={};
  lg.forEach(function(l){var w=Number(l.weight);if(!(w>0)||!l.clientId||!l.date)return;
   var k=l.clientId+'|'+(l.exerciseId||l.exercise),g=by[k]=by[k]||{c:l.clientId,ex:l.exercise||'تمرين',d:{}};
   g.d[l.date]=Math.max(g.d[l.date]||0,w)});
  var cut=new Date();cut.setDate(cut.getDate()-(days||14));var ck=ymd(cut),out=[];
  Object.keys(by).forEach(function(k){var g=by[k],ds=Object.keys(g.d).sort(),mx=0,last=null;
   ds.forEach(function(d){var w=g.d[d];if(mx>0&&w>mx&&d>=ck)last={d:d,w:w,prev:mx};mx=Math.max(mx,w)});
   if(last){var c=cl.find(function(x){return x.id===g.c});out.push({cid:g.c,name:c?c.name:'متدرب محذوف',ex:g.ex,d:last.d,w:last.w,prev:last.prev})}});
  out.sort(function(a,b){return b.d.localeCompare(a.d)||(b.w-b.prev)-(a.w-a.prev)});
  return out}

 function dupAtt(){
  var a=rd('csh_attendance_v1',[]),seen={},extra=0;
  a.forEach(function(x){var k=x.clientId+'|'+x.date+'|'+x.status;if(seen[k])extra++;else seen[k]=1});
  return extra}
 function fixAtt(){
  var a=rd('csh_attendance_v1',[]),kept={},out=[];
  a.forEach(function(x){var k=x.clientId+'|'+x.date+'|'+x.status,o=kept[k];
   if(!o){kept[k]=x;out.push(x)}else if(!String(o.notes||'').trim()&&String(x.notes||'').trim())o.notes=x.notes});
  localStorage.setItem('csh_attendance_v1',JSON.stringify(out));return a.length-out.length}

 function phoneOf(id){var m=rd('csh_phones_v1',{}),d=String(m[id]||'').replace(/[^\d]/g,'');
  if(d.indexOf('00')===0)d=d.slice(2);if(d.length===11&&d.charAt(0)==='0')d='20'+d.slice(1);return d}

 function ensure(){
  var x=document.getElementById('homeExtra');if(x)return x;
  var anchor=document.querySelector('#page-home .home-weekpanel');if(!anchor)return null;
  x=document.createElement('div');x.id='homeExtra';x.className='home-priority';
  anchor.parentNode.insertBefore(x,anchor.nextSibling);
  x.addEventListener('click',function(e){
   var b=e.target.closest&&e.target.closest('[data-hx]');if(!b)return;
   if(b.dataset.hx==='wa'){
    if(window.__hxMsg){window.__hxMsg(b.dataset.id,'reminder');return}
    var r=compliance().find(function(z){return z.c.id===b.dataset.id});if(!r)return;
    var t='أهلًا '+r.c.name+' 👋\nلاحظت إنك لسه مسجلتش كل تمارين الأسبوع ده ('+r.done+' من '+r.planned+' أيام).\nقولّي لو فيه حاجة عطلتك وأظبطلك البرنامج 💪\n— الكابتن ششتاوي';
    var p=phoneOf(r.c.id);window.open('https://wa.me/'+p+'?text='+encodeURIComponent(t),'_blank','noopener')}
   else if(b.dataset.hx==='fix'){
    var n=dupAtt();if(!n||!confirm('هيتمسح '+n+' تسجيل حضور مكرر (نفس المتدرب والتاريخ والحالة). تكمّل؟'))return;
    var d=fixAtt();try{window.toast('اتنضّف '+d+' تسجيل مكرر ✓')}catch(e){}paint()}});
  return x}

 function paint(){
  var x=ensure();if(!x)return;
  var rows=compliance(),prs=records().slice(0,6),dup=dupAtt();
  var h='<article class="home-panel"><div class="home-panel-head"><div><h3>التزام المتدربين</h3><p>أيام التمرين المسجلة هذا الأسبوع مقابل الجدول</p></div></div><div class="home-list">'
  +(rows.length?rows.slice(0,8).map(function(r){
    var pct=Math.min(100,Math.round(r.done/r.planned*100)),col=r.behind?'#ff8a8a':(r.done>=r.planned?'#7fe0a8':'#e2b04e');
    return '<div class="home-item"><div style="flex:1;min-width:0"><strong>'+E(r.c.name)+'</strong><small>'+N(r.done)+' من '+N(r.planned)+' أيام'+(r.behind?' • متأخر '+N(r.missing)+(r.missing===1?' يوم':' أيام'):'')+'</small><div style="height:6px;background:#16233b;border-radius:99px;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:'+pct+'%;background:'+col+';border-radius:99px"></i></div></div>'
    +(r.behind?'<button class="btn" data-hx="wa" data-id="'+E(r.c.id)+'">واتساب</button>':'<span class="tag-mini">✓</span>')+'</div>'}).join('')
   :'<div class="empty">اربط متدربين بالجدول الأسبوعي عشان يظهر التزامهم هنا.</div>')
  +'</div></article>'
  +'<article class="home-panel"><div class="home-panel-head"><div><h3>🏆 أرقام قياسية جديدة</h3><p>آخر ١٤ يوم — أعلى وزن اتسجل لكل تمرين</p></div></div><div class="home-list">'
  +(prs.length?prs.map(function(p){return '<div class="home-item"><div><strong>'+E(p.name)+'</strong><small>'+E(p.ex)+' • '+E(p.d)+'</small></div><span class="tag-mini">'+N(p.w)+' كجم ▲ '+N(Math.round((p.w-p.prev)*10)/10)+'</span></div>'}).join(''):'<div class="empty">لسه مفيش أرقام قياسية جديدة. هتظهر هنا أول ما حد يكسر رقمه.</div>')
  +(dup?'<div class="home-item idle"><div><strong>🧹 '+N(dup)+' تسجيل حضور مكرر</strong><small>نفس المتدرب في نفس اليوم والحالة</small></div><button class="btn" data-hx="fix">نظّف</button></div>':'')
  +'</div></article>';
  x.innerHTML=h}

 var o=window.renderHomeDashboard;
 window.renderHomeDashboard=function(){var r=typeof o==='function'?o.apply(this,arguments):undefined;try{paint()}catch(e){console.error(e)}return r};
 var sa=window.saveAttendance;
 if(typeof sa==='function')window.saveAttendance=function(){
  try{var c=document.getElementById('membershipClient').value,d=document.getElementById('operationDate').value||ymd(new Date()),s=document.getElementById('attendanceStatus').value;
   if(c&&rd('csh_attendance_v1',[]).some(function(a){return a.clientId===c&&a.date===d&&a.status===s})){window.toast('الحضور ده متسجل قبل كده');return}}catch(e){}
  return sa.apply(this,arguments)};
 window.__coachX={compliance:compliance,records:records,dupAtt:dupAtt,phoneOf:phoneOf};
 try{paint()}catch(e){}
})();
