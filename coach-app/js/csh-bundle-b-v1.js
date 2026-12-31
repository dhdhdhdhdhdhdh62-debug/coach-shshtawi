/* ==== coach-insights-v1.js ==== */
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
  +'<article class="home-panel"><div class="home-panel-head"><div><h3>🏆 أرقام قياسية جديدة</h3><p>آخر 14 يوم — أعلى وزن اتسجل لكل تمرين</p></div></div><div class="home-list">'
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


/* ==== coach-insights-v2.js ==== */
(function(){
 'use strict';
 var X=function(){return window.__coachX};
 var E=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var rd=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 var N=function(n){return Number(n||0).toLocaleString('ar-EG-u-nu-latn')};
 var say=function(m){try{window.toast(m)}catch(e){alert(m)}};
 var first=function(n){return String(n||'').trim().split(/\s+/)[0]||''};
 var CL=function(){return rd('csh_clients_v1',[])};
 var byId=function(id){return CL().find(function(c){return c.id===id})};
 var TPL=[['report','📊 تقرير الأسبوع'],['encourage','💪 تشجيع'],['reminder','⏰ تذكير بالتمرين'],['renew','🔁 تجديد الاشتراك'],['welcome','👋 ترحيب بمتدرب جديد'],['deload','🌿 أسبوع ديلود']];

 function weightInfo(cid){
  var m=rd('csh_measurements_v1',[]).filter(function(x){return x.clientId===cid&&x.weight!==''&&x.weight!=null&&isFinite(Number(x.weight))}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))});
  if(!m.length)return null;var l=m[m.length-1],p=m.length>1?m[m.length-2]:null;
  return {w:Number(l.weight),d:p?Math.round((Number(l.weight)-Number(p.weight))*10)/10:null}}
 function linkOf(cid){var l=rd('csh_online_links_v1',{})[cid];if(!l||!l.tid)return '';try{return 'https://coach-shshtawy.pages.dev/trainee-app/#'+l.tid}catch(e){return ''}}
 function rirLine(cid){
   var d=new Date();d.setDate(d.getDate()-6);var p=function(n){return String(n).padStart(2,'0')},from=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
   var v=rd('csh_logs_v1',[]).filter(function(l){return l.clientId===cid&&String(l.date)>=from&&l.rir!==''&&l.rir!=null}).map(function(l){return l.rir==='5+'?5:parseFloat(l.rir)}).filter(function(x){return isFinite(x)});
   if(!v.length)return '';var a=v.reduce(function(x,y){return x+y},0)/v.length,r=Math.round(a*10)/10;
   return '🔥 شدة التمرين: '+(a<=1.5?'عالية':a<=3.5?'متوسطة':'خفيفة')+' (متوسط RIR '+r+')'}
  function build(c,t){
  var f=first(c.name),sig='\n— الكابتن ششتاوي';
  var wk=(X().compliance().filter(function(z){return z.c.id===c.id})[0])||{done:0,planned:0};
  if(t==='report'){
   var L=['📊 تقرير أسبوعك يا '+f];
   if(wk.planned)L.push('🗓 التزامك: '+wk.done+' من '+wk.planned+' أيام');
   var pr=X().records(7).filter(function(p){return p.cid===c.id}).slice(0,3);
   L.push('🏆 '+(pr.length?'أرقام قياسية: '+pr.map(function(p){return p.ex+' '+p.w+' كجم'}).join('، '):'لسه مفيش رقم قياسي جديد — ركّز الأسبوع الجاي'));
   var rl=rirLine(c.id);if(rl)L.push(rl);
    var w=weightInfo(c.id);if(w)L.push('⚖️ الوزن: '+w.w+' كجم'+(w.d?(w.d<0?' (▼ '+Math.abs(w.d)+' عن القياس السابق)':w.d>0?' (▲ '+w.d+' عن القياس السابق)':' (ثابت)'):''));
   L.push('كمّل كده وأي سؤال أنا موجود 👊');return L.join('\n')+sig}
  if(t==='deload')return 'أهلًا '+f+' 👋\nشغلك آخر أسبوعين كان بشدة عالية جدًا، ودي أنسب لحظة لأسبوع ديلود (تخفيف) 🌿\nالأسبوع الجاي:\n• قلّل عدد الجولات حوالي النص\n• خفّف الأوزان حوالي 10٪\n• سيب كل جولة وانت لسه عندك 3 تكرارات على الأقل (RIR 3+)\nوبعدها نرجع للبرنامج بقوة أكبر 💪'+sig;
   if(t==='encourage')return 'يا '+f+' شغلك الفترة دي رائع 🔥\nالاستمرارية هي اللي بتفرق، كمّل بنفس القوة والنتيجة هتبان قريب 💪'+sig;
  if(t==='reminder')return 'أهلًا '+f+' 👋\nلاحظت إنك لسه مسجلتش كل تمارين الأسبوع'+(wk.planned?' ('+wk.done+' من '+wk.planned+' أيام)':'')+'.\nقولّي لو فيه حاجة عطلتك وأظبطلك البرنامج 💪'+sig;
  if(t==='renew'){var e=c.membershipEnd?(' (بينتهي '+c.membershipEnd+')'):'';return 'أهلًا '+f+' 👋\nاشتراكك'+e+' قرّب يخلص. تحب نجدده ونكمّل رحلة التطور؟ 💪'+sig}
  var lk=linkOf(c.id);
  return 'أهلًا بيك يا '+f+' في فريق Coach Shshtawy 🏋️\n'+(lk?'ده رابط صفحتك الخاصة (برنامجك وتسجيل تمارينك):\n'+lk+'\n':'هبعتلك رابط صفحتك الخاصة قريب.\n')+'أي سؤال أنا معاك.'+sig}

 function phoneFor(c){
  var p=X().phoneOf(c.id);if(p)return p;
  var v=prompt('اكتب رقم واتساب '+c.name+' (مثال 01012345678)');if(!v)return '';
  var d=String(v).replace(/[^\d]/g,'');if(d.indexOf('00')===0)d=d.slice(2);if(d.length===11&&d.charAt(0)==='0')d='20'+d.slice(1);
  if(d.length<10)return '';cshStore.setPhone(c.id,d);return d}

 var MS={cid:'',t:'report'};
 function modal(){
  var m=document.getElementById('hx2Modal');if(m)return m;
  m=document.createElement('div');m.id='hx2Modal';m.className='hx2-ov';m.hidden=true;
  m.innerHTML='<div class="hx2-box" role="dialog" aria-modal="true"><h3 id="hx2MT"></h3><select id="hx2MS" aria-label="نوع الرسالة"></select><textarea id="hx2MX" rows="9"></textarea><div class="hx2-bt"><button class="btn" data-hx2="wa">واتساب</button><button class="btn" data-hx2="cp">نسخ</button><button class="btn" data-hx2="x">إغلاق</button></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click',function(e){if(e.target===m)m.hidden=true});
  m.querySelector('#hx2MS').addEventListener('change',function(e){MS.t=e.target.value;fill()});
  return m}
 function fill(){var c=byId(MS.cid);if(!c)return;document.getElementById('hx2MX').value=build(c,MS.t)}
 window.__hxMsg=function(cid,t){
  var c=byId(cid);if(!c){say('اختار متدرب الأول');return}
  MS.cid=cid;MS.t=t||'report';var m=modal();
  m.querySelector('#hx2MT').textContent='رسالة إلى '+c.name;
  m.querySelector('#hx2MS').innerHTML=TPL.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===MS.t?' selected':'')+'>'+x[1]+'</option>'}).join('');
  fill();m.hidden=false};

 function photos(cid){return rd('csh_progress_photos_v1',[]).map(function(p,i){p._i=i;return p}).filter(function(p){return p.clientId===cid&&typeof p.data==='string'})}
 var PH={c:'',l:''};
 function photoPanel(){
  var all=rd('csh_progress_photos_v1',[]),ids={};all.forEach(function(p){if(p.clientId)ids[p.clientId]=1});
  var cl=CL().filter(function(c){return ids[c.id]});
  var h='<article class="home-panel"><div class="home-panel-head"><div><h3>🖼 مقارنة صور التقدم</h3><p>أول صورة مقابل آخر صورة لنفس الوضعية</p></div></div>';
  if(!cl.length)return h+'<div class="empty">لسه مفيش صور تقدم. هتظهر هنا أول ما متدرب يرفع صورة.</div></article>';
  if(!cl.some(function(c){return c.id===PH.c}))PH.c=cl[0].id;
  var ps=photos(PH.c),ls=[];ps.forEach(function(p){if(ls.indexOf(p.label)<0)ls.push(p.label)});
  if(ls.indexOf(PH.l)<0)PH.l=ls[0]||'';
  var sel=ps.filter(function(p){return p.label===PH.l}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))||b._i-a._i});
  h+='<div class="hx2-sel"><select id="hx2PhC">'+cl.map(function(c){return '<option value="'+E(c.id)+'"'+(c.id===PH.c?' selected':'')+'>'+E(c.name)+'</option>'}).join('')+'</select><select id="hx2PhL">'+ls.map(function(l){return '<option'+(l===PH.l?' selected':'')+'>'+E(l)+'</option>'}).join('')+'</select></div>';
  if(sel.length<2)return h+'<div class="empty">محتاج صورتين على الأقل من نفس الوضعية للمقارنة.</div></article>';
  var a=sel[0],b=sel[sel.length-1],days=Math.round((new Date(b.date)-new Date(a.date))/864e5);
  return h+'<div class="hx2-cmp"><figure><img src="'+E(a.data)+'" alt="قبل"><figcaption>قبل • '+E(a.date)+'</figcaption></figure><figure><img src="'+E(b.data)+'" alt="بعد"><figcaption>بعد • '+E(b.date)+'</figcaption></figure></div>'+(isFinite(days)?'<p class="hx2-n">'+N(days)+' يوم بين الصورتين</p>':'')+'</article>'}

 function msgPanel(){
  var cl=CL();
  return '<article class="home-panel"><div class="home-panel-head"><div><h3>✉️ رسائل واتساب جاهزة</h3><p>تقرير أسبوعي، تشجيع، تذكير، تجديد، ترحيب</p></div></div>'
  +(cl.length?'<div class="hx2-sel"><select id="hx2MC">'+cl.map(function(c){return '<option value="'+E(c.id)+'">'+E(c.name)+'</option>'}).join('')+'</select><select id="hx2MT2">'+TPL.map(function(x){return '<option value="'+x[0]+'">'+x[1]+'</option>'}).join('')+'</select></div><button class="btn" style="width:100%;margin-top:10px" data-hx2="open">جهّز الرسالة</button>':'<div class="empty">ضيف متدربين الأول.</div>')+'</article>'}

 function healthPanel(){
  var cl=CL(),ph=rd('csh_phones_v1',{});
  var chk=[['رقم واتساب',function(c){return !ph[c.id]}],['تاريخ انتهاء الاشتراك',function(c){return !c.membershipEnd}],['قيمة الاشتراك',function(c){return !c.membershipFee}]];
  var rows=chk.map(function(k){var m=cl.filter(k[1]);return m.length?'<div class="home-item"><div><strong>'+N(m.length)+' متدرب من غير '+k[0]+'</strong><small>'+m.slice(0,3).map(function(c){return E(c.name)}).join('، ')+(m.length>3?'…':'')+'</small></div><button class="btn" data-hx2="prof" data-id="'+E(m[0].id)+'">افتح</button></div>':''}).join('');
  if(!rows)return '';
  return '<article class="home-panel hx2-wide"><div class="home-panel-head"><div><h3>🩺 اكتمال البيانات</h3><p>بيانات ناقصة بتعطّل التنبيهات والرسائل</p></div></div><div class="home-list">'+rows+'</div></article>'}

 function paint(){
  var a=document.querySelector('#page-home .home-weekpanel');if(!a)return;
  var x=document.getElementById('homeExtra2');
  if(!x){x=document.createElement('div');x.id='homeExtra2';x.className='home-priority';
   var ref=document.getElementById('homeExtra')||a;ref.parentNode.insertBefore(x,ref.nextSibling);
   x.addEventListener('click',function(e){var b=e.target.closest('[data-hx2]');if(!b)return;
    if(b.dataset.hx2==='open')window.__hxMsg(document.getElementById('hx2MC').value,document.getElementById('hx2MT2').value);
    else if(b.dataset.hx2==='prof'&&typeof window.openClientProfile==='function')window.openClientProfile(b.dataset.id)});
   x.addEventListener('change',function(e){var i=e.target.id;
    if(i==='hx2PhC'){PH.c=e.target.value;PH.l='';paint()}else if(i==='hx2PhL'){PH.l=e.target.value;paint()}})}
  x.innerHTML=msgPanel()+photoPanel()+healthPanel()}

 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#hx2Modal [data-hx2]');if(!b)return;
  var c=byId(MS.cid),t=document.getElementById('hx2MX').value;
  if(b.dataset.hx2==='x')document.getElementById('hx2Modal').hidden=true;
  else if(b.dataset.hx2==='cp'){try{navigator.clipboard.writeText(t).then(function(){say('اتنسخت ✓')},function(){say('تعذر النسخ')})}catch(er){say('تعذر النسخ')}}
  else if(b.dataset.hx2==='wa'&&c){var p=phoneFor(c);if(!p){say('محتاج رقم واتساب صحيح');return}window.open('https://wa.me/'+p+'?text='+encodeURIComponent(t),'_blank','noopener')}});

 var st=document.createElement('style');st.textContent='.hx2-ov{position:fixed;inset:0;background:#000b;z-index:9999;display:flex;align-items:flex-end;justify-content:center;padding:12px}.hx2-ov[hidden]{display:none}.hx2-box{background:#0d1626;border:1px solid #22304a;border-radius:18px;padding:16px;width:100%;max-width:520px}.hx2-box h3{margin:0 0 10px;color:#f0c97a}.hx2-box select,.hx2-box textarea{width:100%;background:#0b111a;border:1px solid #2b3f61;color:#eef2f8;padding:10px;border-radius:12px;font:inherit;margin-bottom:8px}.hx2-bt{display:flex;gap:8px}.hx2-bt .btn{flex:1}.hx2-sel{display:flex;gap:8px;margin-top:8px}.hx2-sel select{flex:1;min-width:0;background:#0b111a;border:1px solid #2b3f61;color:#eef2f8;padding:10px;border-radius:12px;font:inherit}.hx2-cmp{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.hx2-cmp figure{margin:0;text-align:center}.hx2-cmp img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;border:1px solid #22304a}.hx2-cmp figcaption,.hx2-n{font-size:12px;color:#93a1b8;text-align:center;margin:4px 0}.hx2-wide{grid-column:1/-1}';
 document.head.appendChild(st);

 var o=window.renderHomeDashboard;
 window.renderHomeDashboard=function(){var r=typeof o==='function'?o.apply(this,arguments):undefined;try{paint()}catch(e){console.error(e)}return r};
 window.__coachY={build:build};
 try{paint()}catch(e){}
})();


/* ==== coach-v50.js ==== */
(function(){
 'use strict';
 var E=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var rd=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 var N=function(n){return Number(n||0).toLocaleString('ar-EG-u-nu-latn')};
 var say=function(m){try{window.toast(m)}catch(e){alert(m)}};
 var CH='csh_challenges_v1',SHOWALL=false;
 var pad=function(n){return String(n).padStart(2,'0')};
 var iso=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
 var p2d=function(s){var a=String(s).split('-');return new Date(+a[0],+a[1]-1,+a[2])};
 var addDays=function(s,n){var d=p2d(s);d.setDate(d.getDate()+n);return iso(d)};
 function cairoToday(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){return iso(new Date())}}
 function waterGoal(c){
  var m=rd('csh_measurements_v1',[]).filter(function(x){return x.clientId===c.id&&isFinite(parseFloat(x.weight))}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))});
  var w=m.length?parseFloat(m[m.length-1].weight):parseFloat(c.weight);
  return isFinite(w)&&w>0?Math.max(8,Math.min(16,Math.round(w*35/250))):8}
 function planned(c){
  var l=rd('csh_online_links_v1',{})[c.id];if(l&&l.days>0)return l.days;
  var n=rd('csh_schedule_v1',[]).filter(function(x){return x.clientId===c.id}).length;return n>0?n:3}
 /* درجة الالتزام الأسبوعية: تمرين 50٪ + أكل 30٪ + مية 20٪ — آخر 7 أيام */
 function score(c,td,logs,habs,links){
  var from=addDays(td,-6),pl=planned(c),wg=waterGoal(c);
  var lg=logs.filter(function(x){return x.clientId===c.id&&x.date>=from&&x.date<=td});
  var days=new Set(lg.map(function(x){return x.date})).size;
  var by={};habs.forEach(function(x){if(x.clientId!==c.id||x.date<from||x.date>td)return;
   var o=by[x.date]||(by[x.date]={water:0,food:'',at:0});
   o.water=Math.max(o.water,Number(x.water)||0);
   if(x.food&&(Number(x.at)||0)>=o.at){o.food=x.food;o.at=Number(x.at)||0}});
  var hs=Object.keys(by).map(function(k){return by[k]});
  var good=hs.filter(function(x){return x.food==='good'}).length,mid=hs.filter(function(x){return x.food==='mid'}).length;
  var ws=0;hs.forEach(function(x){ws+=Math.min(1,x.water/wg)});
  var t=Math.min(1,days/pl),f=Math.min(1,(good+mid*.5)/7),w=Math.min(1,ws/7);
  var lastAll=logs.filter(function(x){return x.clientId===c.id}).map(function(x){return x.date}).concat(habs.filter(function(x){return x.clientId===c.id}).map(function(x){return x.date})).sort().pop();
  var gap=lastAll?Math.round((p2d(td)-p2d(lastAll))/864e5):null;
  return {c:c,days:days,pl:pl,good:good,mid:mid,wAvg:hs.length?Math.round(hs.reduce(function(a,x){return a+x.water},0)/hs.length*10)/10:0,wg:wg,t:t,f:f,w:w,score:Math.round((t*.5+f*.3+w*.2)*100),gap:gap}}
 function phoneOf(id){var m=rd('csh_phones_v1',{}),d=String(m[id]||'').replace(/[^\d]/g,'');
  if(d.indexOf('00')===0)d=d.slice(2);if(d.length===11&&d.charAt(0)==='0')d='20'+d.slice(1);return d}
 function motiv(r){
  var weak=r.t<=r.f&&r.t<=r.w?'t':(r.f<=r.w?'f':'w'),nm=r.c.name||'';
  var body=weak==='t'?'عدّيت '+r.days+' من '+r.pl+' حصص الأسبوع ده — لسه ينفع تلحق وتكمّل أسبوعك 💪':weak==='f'?'مستنيك تسجّل التزامك بالأكل — الأكل نص النتيجة 🍽️':'ركّز معايا على المية الأسبوع ده 💧 كل كوباية بتفرق';
  return 'أهلًا '+nm+' 👋\n'+body+'\nأنا معاك خطوة بخطوة — قولّي لو في حاجة واقفة قدامك.'}
 function cls(n){return n>=70?'ok':n>=40?'mid':'low'}
 function lbl(n){return n>=70?'ممتاز':n>=40?'عادي':'محتاج تحفيز'}
 function rankRows(){
  var cl=rd('csh_clients_v1',[]),links=rd('csh_online_links_v1',{}),logs=rd('csh_logs_v1',[]),habs=rd('csh_habits_v1',[]),td=cairoToday();
  return cl.filter(function(c){return links[c.id]||logs.some(function(x){return x.clientId===c.id})||habs.some(function(x){return x.clientId===c.id})})
   .map(function(c){return score(c,td,logs,habs,links)})
   .sort(function(a,b){return a.score-b.score||((b.gap==null?99:b.gap)-(a.gap==null?99:a.gap))})}
 function ensure(id,after,cname){
  var x=document.getElementById(id);if(x)return x;
  var ref=after();if(!ref||!ref.parentNode)return null;
  x=document.createElement('div');x.id=id;if(cname)x.className=cname;ref.parentNode.insertBefore(x,ref.nextSibling);return x}
 function scoreBox(){
  var x=ensure('homeScore',function(){return document.querySelector('#page-home .home-priority')});
  if(x&&!x._b){x._b=1;x.addEventListener('click',function(e){
   var b=e.target.closest('[data-w]');if(!b)return;var a=b.dataset.w,id=b.dataset.id;
   if(a==='all'){SHOWALL=!SHOWALL;paintScore();return}
   if(a==='open'){try{openClientProfile(id)}catch(er){}return}
   if(a==='wa'){var r=rankRows().filter(function(q){return q.c.id===id})[0];if(!r)return;var ph=phoneOf(id),t=encodeURIComponent(motiv(r));
    window.open('https://wa.me/'+(ph?ph:'')+'?text='+t,'_blank','noopener');if(!ph)say('مفيش رقم محفوظ للمتدرب — اختار الجهة من واتساب')}})}
  return x}
 function paintScore(){
  var x=scoreBox();if(!x)return;var rows=rankRows();
  if(!rows.length){x.innerHTML='';return}
  var avg=Math.round(rows.reduce(function(a,r){return a+r.score},0)/rows.length),low=rows.filter(function(r){return r.score<40}).length;
  var shown=SHOWALL?rows:rows.slice(0,6);
  x.innerHTML='<article class="home-panel hx2-wide ws-panel"><div class="home-panel-head"><div><h3>🔥 درجة الالتزام الأسبوعية</h3><p>تمرين 50٪ + أكل 30٪ + مية 20٪ — آخر 7 أيام • الأقل التزامًا فوق عشان تحفّزه</p></div><span class="tag-mini">متوسط '+N(avg)+(low?' • '+N(low)+' محتاج تحفيز':'')+'</span></div><div class="home-list">'
   +shown.map(function(r){var k=cls(r.score);
    return '<div class="home-item ws ws-'+k+'"><div class="ws-main"><strong>'+E(r.c.name)+'</strong> <span class="ws-l">'+lbl(r.score)+'</span><small>🏋️ '+N(r.days)+'/'+N(r.pl)+' • 🍽️ '+N(r.good)+' ملتزم من 7 • 💧 '+(r.wAvg?N(r.wAvg)+'/'+N(r.wg):'—')+(r.gap!=null&&r.gap>0?' • آخر نشاط من '+N(r.gap)+' يوم':'')+'</small><div class="ws-bar"><i style="width:'+Math.max(2,r.score)+'%"></i></div></div><b class="wsn">'+N(r.score)+'</b>'
     +(r.score<70?'<button class="btn" data-w="wa" data-id="'+E(r.c.id)+'">تحفيز</button>':'')+'<button class="btn" data-w="open" data-id="'+E(r.c.id)+'">الملف</button></div>'}).join('')
   +'</div>'+(rows.length>6?'<button class="btn" style="width:100%;margin-top:10px" data-w="all">'+(SHOWALL?'عرض أقل':'عرض كل المتدربين ('+N(rows.length)+')')+'</button>':'')+'</article>'}
 /* تحدي الشهر: بيتحدد من هنا ويظهر عند المتدرب كشريط تقدّم (عدد حصص) */
 function chProg(c,ch,logs){var d=new Set(logs.filter(function(x){return x.clientId===c.id&&x.date>=ch.from&&x.date<=ch.to}).map(function(x){return x.date})).size;return {d:d,pct:Math.min(100,Math.round(d/Math.max(1,ch.target)*100))}}
 function chBox(){
  var x=ensure('homeExtra4',function(){return document.getElementById('homeExtra3')||document.getElementById('homeExtra2')||document.getElementById('homeExtra')||document.querySelector('#page-home .home-weekpanel')},'home-priority');
  if(x&&!x._b){x._b=1;x.addEventListener('click',function(e){
   var b=e.target.closest('[data-ch]');if(!b)return;var a=b.dataset.ch,all=rd(CH,{}),cl=rd('csh_clients_v1',[]);
   if(a==='save'){
    var sel=document.getElementById('chC').value,title=(document.getElementById('chT').value||'').trim().slice(0,40)||'تحدي الشهر',n=parseInt(document.getElementById('chN').value,10);
    if(!(n>=1&&n<=31)){say('اكتب عدد حصص من 1 لـ 31');return}
    var td=cairoToday(),from=td.slice(0,8)+'01',last=new Date(+td.slice(0,4),+td.slice(5,7),0).getDate(),to=td.slice(0,8)+pad(last);
    var links=rd('csh_online_links_v1',{}),ids=sel==='*'?cl.filter(function(c){return links[c.id]}).map(function(c){return c.id}):[sel];
    if(!ids.length){say('مفيش متدربين عندهم رابط أونلاين');return}
    ids.forEach(function(id){all[id]={title:title,target:n,from:from,to:to,at:Date.now()}});
    localStorage.setItem(CH,JSON.stringify(all));paintCh();
    var P=window.cshSyncChal?window.cshSyncChal(ids):Promise.resolve(0);
    P.then(function(k){say(k?'اتبعت التحدي لـ '+N(k)+' متدرب ✓':'اتحفظ التحدي ✓ — هيوصل للمتدرب مع أول مزامنة (افتح «المتدربين أونلاين» وسجّل دخول)')});return}
   if(a==='del'){if(!confirm('مسح التحدي ده؟'))return;delete all[b.dataset.id];localStorage.setItem(CH,JSON.stringify(all));paintCh();
    var P2=window.cshSyncChal?window.cshSyncChal([b.dataset.id]):Promise.resolve(0);P2.then(function(){})}})}
  return x}
 var CSEL='*';
 function paintCh(){
  var x=chBox();if(!x)return;var cl=rd('csh_clients_v1',[]),all=rd(CH,{}),logs=rd('csh_logs_v1',[]);
  if(!cl.length){x.innerHTML='';return}
  var mon=new Date().toLocaleDateString('ar-EG-u-nu-latn',{month:'long',timeZone:'Africa/Cairo'});
  var rows=cl.filter(function(c){return all[c.id]}).map(function(c){var ch=all[c.id],p=chProg(c,ch,logs),over=cairoToday()>ch.to;
   return '<div class="home-item"><div style="flex:1;min-width:0"><strong>'+E(c.name)+'</strong><small>'+E(ch.title)+' • '+N(p.d)+' من '+N(ch.target)+' حصة'+(p.d>=ch.target?' • 🎉 خلّص':over?' • انتهى':'')+'</small><div style="height:6px;background:rgba(127,127,127,.28);border-radius:99px;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:'+p.pct+'%;background:'+(p.d>=ch.target?'#7fe0a8':'#e2b04e')+';border-radius:99px"></i></div></div><button class="btn" data-ch="del" data-id="'+E(c.id)+'">مسح</button></div>'}).join('');
  x.innerHTML='<article class="home-panel hx2-wide"><div class="home-panel-head"><div><h3>🏁 تحدي الشهر</h3><p>حدد عدد الحصص — بيظهر للمتدرب كشريط تقدّم في صفحته</p></div></div>'
   +'<div class="hx2-sel"><select id="chC"><option value="*">كل المتدربين (اللي عندهم رابط)</option>'+cl.map(function(c){return '<option value="'+E(c.id)+'">'+E(c.name)+'</option>'}).join('')+'</select></div>'
   +'<div class="hx2-sel"><input id="chT" type="text" maxlength="40" placeholder="اسم التحدي" value="تحدي الشهر" style="flex:2;min-width:0"><input id="chN" type="number" inputmode="numeric" min="1" max="31" placeholder="عدد الحصص" value="20" style="flex:1;min-width:0"></div>'
   +'<button class="btn" style="width:100%;margin-top:10px" data-ch="save">إطلاق التحدي — شهر '+E(mon)+'</button>'
   +(rows?'<div class="home-list" style="margin-top:10px">'+rows+'</div>':'')+'</article>'}
 var o=window.renderHomeDashboard;
 window.renderHomeDashboard=function(){var r=typeof o==='function'?o.apply(this,arguments):undefined;try{paintScore();paintCh()}catch(e){console.error(e)}return r};
 var st=document.createElement('style');st.textContent='#homeExtra4 input,#homeExtra4 select{background:#0b111a;border:1px solid #2b3f61;color:#eef2f8;padding:10px;border-radius:12px;font:inherit}.ws-main{flex:1;min-width:0}.ws-l{font-size:11px;padding:2px 8px;border-radius:99px;border:1px solid currentColor;margin-inline-start:6px}.ws-low .ws-l,.ws-low .wsn{color:#ff8a8a}.ws-mid .ws-l,.ws-mid .wsn{color:#e2b04e}.ws-ok .ws-l,.ws-ok .wsn{color:#7fe0a8}.wsn{font-size:24px;font-weight:800;min-width:38px;text-align:center}.ws-bar{height:6px;background:rgba(127,127,127,.28);border-radius:99px;margin-top:6px;overflow:hidden}.ws-bar i{display:block;height:100%;border-radius:99px;background:currentColor}.ws-low .ws-bar i{background:#ff8a8a}.ws-mid .ws-bar i{background:#e2b04e}.ws-ok .ws-bar i{background:#7fe0a8}.ws-panel .home-item{gap:8px;align-items:center}';document.head.appendChild(st);
 try{paintScore();paintCh()}catch(e){console.error(e)}
})();


/* ==== coach-load-nutrition.js ==== */
(function(){
 'use strict';
 var E=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var rd=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 var N=function(n){return Number(n||0).toLocaleString('ar-EG-u-nu-latn')};
 var pad=function(n){return String(n).padStart(2,'0')};
 var ymd=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
 var LVT={high:'🔥 عالية',mid:'⚡ متوسطة',low:'🌿 خفيفة'},LVC={high:'#ff8a8a',mid:'#e2b04e',low:'#7fe0a8'};
 function rirNum(r){r=String(r==null?'':r);if(!r)return null;if(r==='5+')return 5;var v=parseFloat(r);return isFinite(v)?v:null}
 function loadOf(a){var r=a.map(function(l){return rirNum(l.rir)}).filter(function(v){return v!==null}),sets=a.reduce(function(s,l){return s+(Number(l.sets)||0)},0);
  if(!r.length)return {lv:'',sets:sets,n:0,avg:null};
  var avg=r.reduce(function(x,y){return x+y},0)/r.length;return {lv:avg<=1.5?'high':avg<=3.5?'mid':'low',avg:Math.round(avg*10)/10,sets:sets,n:r.length}}
 function tipOf(c,p){
  if(c.n<3)return 'محتاج RIR أكتر في التسجيل';
  if(c.lv==='high'&&p.lv==='high')return '🔴 خفّف — أسبوعين عالي، اعمل ديلود';
  if(c.lv==='high')return 'أسبوع عالي — كمّل أسبوع واحد وبعدها نزّل';
  if(c.lv==='low')return '⬆️ ارفع الحمل (+2.5–5٪ وزن أو جولة)';
  return 'مناسب — زوّد الوزن 2.5٪ للوصول لعالية'}
 function loadRows(){
  var cl=rd('csh_clients_v1',[]),lg=rd('csh_logs_v1',[]),n=new Date(),d0=new Date(n.getFullYear(),n.getMonth(),n.getDate());
  var ago=function(k){var x=new Date(d0);x.setDate(x.getDate()-k);return ymd(x)},s1=ago(6),s0=ago(13),rows=[];
  cl.forEach(function(c){
   var mine=lg.filter(function(l){return l.clientId===c.id&&l.date});
   var cur=mine.filter(function(l){return l.date>=s1}),prev=mine.filter(function(l){return l.date>=s0&&l.date<s1});
   if(!cur.length)return;rows.push({c:c,cur:loadOf(cur),prev:loadOf(prev)})});
  var ord={high:0,low:1,mid:2,'':3};rows.sort(function(a,b){return ord[a.cur.lv]-ord[b.cur.lv]});return rows}
 function nutRows(){
  var cl=rd('csh_clients_v1',[]),dt=rd('csh_diets_v1',{}),nu=rd('csh_nutrition_v1',{}),now=Date.now();
  return cl.map(function(c){
   var d=dt[c.id],has=!!(d&&Array.isArray(d.meals)&&d.meals.some(function(m){return m.items&&m.items.length})),sent=d&&d.sentAt||0,upd=d&&d.upd||0,t=nu[c.id],st,cls;
   if(!has){st='⚪ مفيش نظام';cls=0}else if(!sent){st='🟡 جاهز ومتبعتش';cls=1}else if(upd>sent+1000){st='🟠 اتعدّل بعد الإرسال';cls=2}
   else{var days=Math.floor((now-sent)/864e5);st='🟢 اتبعت '+(days<=0?'النهارده':'من '+N(days)+' يوم');cls=3}
   return {c:c,st:st,cls:cls,kcal:t&&t.kcal?Math.round(t.kcal):0,goal:t&&t.goal}}).sort(function(a,b){return a.cls-b.cls})}

 /* ===== مراجعة السعرات الأسبوعية لكل المتدربين (نفس منطق مراجعة صفحة التغذية) ===== */
 var dayN=function(s){return Date.parse(String(s).slice(0,10)+'T00:00:00Z')/864e5};
 function wOf(cid){var by={};rd('csh_measurements_v1',[]).forEach(function(x){var w=parseFloat(x.weight);if(x.clientId===cid&&w>0&&isFinite(w)&&/^\d{4}-\d{2}-\d{2}/.test(String(x.date)))by[String(x.date).slice(0,10)]=w});return Object.keys(by).sort().map(function(d){return {d:d,w:by[d]}})}
 function adhOf(id){var f=new Date();f.setDate(f.getDate()-6);var fk=ymd(f),by={};
  rd('csh_habits_v1',[]).forEach(function(x){if(x.clientId!==id||!x.food||String(x.date)<fk)return;var o=by[x.date];if(!o||(x.at||0)>(o.at||0))by[x.date]=x});
  var ks=Object.keys(by),sc=0;ks.forEach(function(k){sc+=({good:1,mid:.5,bad:0})[by[k].food]||0});return ks.length?Math.round(sc/ks.length*100):null}
 function reviewOf(c,t){
  var ws=wOf(c.id),lw=ws[ws.length-1];if(!lw)return {k:'nw',txt:'مفيش قياس وزن',cls:3};
  var pts=ws.filter(function(x){return dayN(lw.d)-dayN(x.d)<=21}),span=pts.length>1?dayN(pts[pts.length-1].d)-dayN(pts[0].d):0;
  var ago=Math.round(dayN(ymd(new Date()))-dayN(lw.d));
  if(pts.length<2||span<7)return {k:'nw',txt:'محتاج قياسين وزن بينهم 7 أيام',cls:3};
  var xs=pts.map(function(p){return dayN(p.d)}),ys=pts.map(function(p){return p.w}),n=xs.length,mx=xs.reduce(function(a,b){return a+b},0)/n,my=ys.reduce(function(a,b){return a+b},0)/n,sxy=0,sxx=0;
  for(var i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)*(xs[i]-mx)}
  var slope=sxx?sxy/sxx*7:0,exp=Number(t.rate)||0,diff=slope-exp,corr=Math.max(-300,Math.min(300,Math.round(-diff*7700/7/50)*50)),min=t.sex==='m'?1500:1200,nk=t.kcal+corr,ad=adhOf(c.id);
  var rt=(slope>0?'+':slope<0?'−':'')+Math.abs(slope).toFixed(2)+' كجم/أسبوع';
  if(Math.abs(diff)<.15||Math.abs(corr)<100)return {k:'ok',txt:'🟢 ماشي على الخطة • '+rt,cls:4};
  if(ad!=null&&ad<60)return {k:'adh',txt:'🟡 الالتزام ضعيف ('+N(ad)+'٪) — اتأكد قبل ما تغيّر • '+rt,cls:2};
  if(corr<0&&nk<min)return {k:'min',txt:'🟠 محتاج تقليل بس تحت الحد الأدنى — زوّد النشاط • '+rt,cls:2};
  return {k:'adj',txt:(corr>0?'⬆️ زوّد ':'⬇️ قلّل ')+N(Math.abs(corr))+' سعر (≈ '+N(Math.round(nk))+') • '+rt,cls:1}}
 function revRows(){var cl=rd('csh_clients_v1',[]),nu=rd('csh_nutrition_v1',{}),out=[];
  cl.forEach(function(c){var t=nu[c.id];if(!t||!(t.kcal>0))return;out.push({c:c,r:reviewOf(c,t)})});
  out.sort(function(a,b){return a.r.cls-b.r.cls});return out}
 function ensure(){
  var x=document.getElementById('homeLN');if(x)return x;
  var a=document.getElementById('homeExtra')||document.querySelector('#page-home .home-weekpanel');if(!a)return null;
  x=document.createElement('div');x.id='homeLN';x.className='home-priority';a.parentNode.insertBefore(x,a.nextSibling);
  x.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ln]');if(!b)return;var id=b.dataset.id,k=b.dataset.ln;
   if(k==='prof'){if(window.openClientProfile)window.openClientProfile(id);return}
   if(k==='deload'){if(window.__hxMsg)window.__hxMsg(id,'deload');return}
   if(k==='all'){window.go('nutrition');return}
   window.go('nutrition');
   setTimeout(function(){var s=document.getElementById('nutClient');if(!s)return;s.value=id;s.dispatchEvent(new Event('change',{bubbles:true}));
    if(k==='plan')setTimeout(function(){if(window.CSH_DIET&&CSH_DIET.plans)CSH_DIET.plans()},250)},150)});
  return x}
 function paint(){
  var x=ensure();if(!x)return;
  var L=loadRows(),R=nutRows();
  var h='<article class="home-panel"><div class="home-panel-head"><div><h3>⚖️ شدة الحمل</h3><p>آخر 7 أيام من RIR المسجل — إمتى تزوّد وإمتى تخفّف</p></div></div><div class="home-list">'
  +(L.length?L.slice(0,8).map(function(r){var c=r.cur;
    return '<div class="home-item"><div style="flex:1;min-width:0"><strong>'+E(r.c.name)+'</strong><small>'+(c.lv?'<b style="color:'+LVC[c.lv]+'">'+LVT[c.lv]+'</b> • RIR '+N(c.avg)+' • ':'')+N(c.sets)+' جولة</small><small>'+E(tipOf(c,r.prev))+'</small></div>'+(c.lv==='high'&&r.prev&&r.prev.lv==='high'&&c.n>=3?'<button class="btn" data-ln="deload" data-id="'+E(r.c.id)+'">📩 رسالة ديلود</button>':'')+'<button class="btn" data-ln="prof" data-id="'+E(r.c.id)+'">الملف</button></div>'}).join('')
   :'<div class="empty">لسه مفيش تمارين مسجلة آخر 7 أيام.</div>')
  +'</div></article>'
  +'<article class="home-panel"><div class="home-panel-head"><div><h3>🍽️ التغذية</h3><p>حالة نظام كل متدرب — افتحه أو حمّل نظام جاهز</p></div><button data-ln="all">فتح التغذية ↗</button></div><div class="home-list">'
  +(R.length?R.slice(0,8).map(function(r){
    return '<div class="home-item"><div style="flex:1;min-width:0"><strong>'+E(r.c.name)+'</strong><small>'+r.st+(r.kcal?' • '+N(r.kcal)+' سعر':'')+'</small></div><button class="btn" data-ln="plan" data-id="'+E(r.c.id)+'">📚 نظام جاهز</button><button class="btn" data-ln="nut" data-id="'+E(r.c.id)+'">فتح</button></div>'}).join('')
   :'<div class="empty">ضيف متدربين عشان تظهر تغذيتهم هنا.</div>')
  +'</div></article>';
  var V=revRows();
  h+='<article class="home-panel hx2-wide"><div class="home-panel-head"><div><h3>📉 مراجعة السعرات الأسبوعية</h3><p>من اتجاه وزن كل متدرب مقابل المعدل المتوقع — اللي محتاج تعديل بيظهر الأول</p></div></div><div class="home-list">'
  +(V.length?V.slice(0,8).map(function(v){
    return '<div class="home-item"><div style="flex:1;min-width:0"><strong>'+E(v.c.name)+'</strong><small>'+E(v.r.txt)+'</small></div><button class="btn" data-ln="nut" data-id="'+E(v.c.id)+'">'+(v.r.k==='adj'?'راجع وطبّق':'فتح')+'</button></div>'}).join('')
   :'<div class="empty">احسب سعرات متدرب في صفحة التغذية الأول عشان تظهر مراجعته هنا.</div>')
  +'</div></article>';
  x.innerHTML=h}
 var o=window.renderHomeDashboard;
 window.renderHomeDashboard=function(){var r=typeof o==='function'?o.apply(this,arguments):undefined;try{paint()}catch(e){console.error(e)}return r};
 try{paint()}catch(e){}
})();


/* ==== coach-stall-v1.js ==== */
window.cshChime=function(k){try{if(localStorage.getItem('csh_cs_off')==='1')return;var n=Date.now();if(window.__cl&&n-window.__cl<1200)return;window.__cl=n;
 var A=window.AudioContext||window.webkitAudioContext;if(!A)return;var c=window.__cc||(window.__cc=new A());if(c.state==='suspended')c.resume();
 var seq={pain:[[660,0],[494,.16]],pr:[[784,0],[988,.1],[1319,.2]],ready:[[523,0],[440,.14]]}[k]||[[880,0]];
 seq.forEach(function(p){var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+p[1];o.type='triangle';o.frequency.setValueAtTime(p[0],t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.35)});
 if(navigator.vibrate)navigator.vibrate(k==='pain'?[80,40,80]:30)}catch(e){}};
(function(){function mk(){var g=document.getElementById('homeGreeting');if(!g||!g.parentNode||document.getElementById('csnBtn'))return;var b=document.createElement('button');b.id='csnBtn';b.type='button';b.className='btn';b.style.cssText='margin-top:6px;padding:4px 10px;font-size:12px';
 function off(){return localStorage.getItem('csh_cs_off')==='1'}function lab(){b.textContent=off()?'🔕 صوت التنبيهات: مقفول':'🔔 صوت التنبيهات: شغال'}lab();
 b.onclick=function(){localStorage.setItem('csh_cs_off',off()?'0':'1');lab();if(!off())window.cshChime('pr')};g.parentNode.appendChild(b)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mk);else mk()})();
window.qrList=function(){var d=['🔥 برافو على الرقم الجديد','👏 شغل ممتاز','💪 كمّل كده يا بطل','🎯 ركّز على التكنيك'];try{var a=JSON.parse(localStorage.getItem('csh_qr_v1')||'null');if(Array.isArray(a)&&a.length)return a.slice(0,6)}catch(e){}return d};
window.cshQrSave=function(v){var a=String(v||'').split('|').map(function(x){return x.trim().slice(0,80)}).filter(Boolean).slice(0,6);try{if(a.length)localStorage.setItem('csh_qr_v1',JSON.stringify(a));else localStorage.removeItem('csh_qr_v1')}catch(e){}};
window.cshReadyLine=function(cid){var R=[];try{R=JSON.parse(localStorage.getItem('csh_ready_v1')||'[]')}catch(e){}
 var cut=new Date(Date.now()-14*864e5).toISOString().slice(0,10),a=R.filter(function(r){return r.clientId===cid&&r.date>=cut});if(a.length<3)return '';
 var av=function(k){return Math.round(a.reduce(function(n,r){return n+(Number(r[k])||0)},0)/a.length/2*100)};
 var tot=Math.round(a.reduce(function(n,r){return n+(r.s+r.t+r.p)},0)/a.length/6*100),low=a.filter(function(r){return r.low}).length;
 return '<div class="ol-s">🩺 جاهزيته آخر 14 يوم ('+a.length+' مرة): نوم '+av('s')+'٪ • طاقة '+av('t')+'٪ • راحة العضلات '+av('p')+'٪ — '+(tot<50||low>=a.length/2?'⚠️ نازلة، فكّر في تخفيف الحمل':'✅ كويسة')+'</div>'};
function cshNeed(){if(!window.cshOnline){window.toast&&window.toast('الإرسال الأونلاين مش جاهز — افتح «المتدربين أونلاين» الأول');return false}return true}
window.cshStallAct=function(cid,exId,kind){if(!cshNeed())return;
 var t=kind==='deload'?'الأسبوع ده نزّل الوزن حوالي 10٪ ونفّذ النزول بتحكم 3 ثواني — وبعدها نرجع نزوّد. 💪':'الوزن ثابت بقاله 3 حصص — في آخر جولة جرّب Rest-Pause: لقرب الفشل، ارتاح 15 ثانية وكمّل تكرارات بنفس الوزن. 🔥';
 window.cshOnline.fb(cid,'e'+exId,t)};
window.cshPainReply=function(cid){if(!cshNeed())return;window.cshOnline.fb(cid,'general','وصلني بلاغ الألم 🙏 وقّف التمرين اللي بيوجعك وخليك على الخفيف لحد ما نظبطه سوا.')};
window.cshPrCheck=function(cid,logs,l,did){if(!l||!l.exerciseId||!(Number(l.weight)>0))return;var prev=0,has=false;
 logs.forEach(function(q){if(q!==l&&q.clientId===cid&&q.exerciseId===l.exerciseId&&q.date<l.date){has=true;prev=Math.max(prev,Number(q.weight)||0)}});
 if(!has||l.weight<=prev||(Date.now()-new Date(l.date).getTime())/864e5>3)return;
 var P=[];try{P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]')}catch(e){}var id='pr_'+did;if(P.some(function(x){return x.id===id}))return;
 P.unshift({id:id,lid:did,clientId:cid,exercise:l.exercise,w:l.weight,prev:prev,date:l.date});try{localStorage.setItem('csh_prnew_v1',JSON.stringify(P.slice(0,50)))}catch(e){}try{window.cshChime&&window.cshChime('pr')}catch(e){}};
window.cshPrItems=function(clients){var P=[];try{P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]')}catch(e){}
 var seen={};return P.filter(function(p){var k=p.clientId+'|'+p.exercise+'|'+p.w;if(p.done||seen[k])return false;seen[k]=1;return true}).map(function(p){var c=(clients||[]).filter(function(x){return x.id===p.clientId})[0];return c?Object.assign({c:c},p):null}).filter(Boolean)};
window.cshPrDone=function(id){try{var P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]');var t=P.filter(function(p){return p.id===id})[0];P.forEach(function(p){if(t&&p.clientId===t.clientId&&p.exercise===t.exercise&&p.w===t.w)p.done=true});localStorage.setItem('csh_prnew_v1',JSON.stringify(P))}catch(e){}try{window.renderHomeDashboard&&window.renderHomeDashboard()}catch(e){}};
window.cshPrCheer=function(id){if(!cshNeed())return;var P=[];try{P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]')}catch(e){}var p=P.filter(function(x){return x.id===id})[0];if(!p)return;
 Promise.resolve(window.cshOnline.note(p.clientId,p.lid,'🔥 برافو على الرقم الجديد!')).then(function(ok){if(ok)window.cshPrDone(id)})};
window.cshReadyLow=function(clients){var R=[];try{R=JSON.parse(localStorage.getItem('csh_ready_v1')||'[]')}catch(e){}
 var d=new Date(),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),seen={},out=[];
 R.forEach(function(r){if(r.date!==k||seen[r.clientId])return;seen[r.clientId]=1;var c=(clients||[]).filter(function(x){return x.id===r.clientId})[0];if(c&&r.low)out.push({c:c})});return out};
window.cshStalled=function(clients,logs){var out=[];
 (clients||[]).forEach(function(c){var by={};
  (logs||[]).forEach(function(l){if(l.clientId!==c.id||!l.exerciseId||!(Number(l.weight)>0)||!l.date)return;
   var o=by[l.exerciseId]=by[l.exerciseId]||{ex:l.exercise,d:{}};o.d[l.date]=Math.max(o.d[l.date]||0,Number(l.weight))});
  Object.keys(by).forEach(function(k){var ds=Object.keys(by[k].d).sort().reverse().slice(0,3);if(ds.length<3)return;
   if((Date.now()-new Date(ds[0]).getTime())/864e5>21)return;
   var w=ds.map(function(d){return by[k].d[d]});if(w[0]===w[1]&&w[1]===w[2])out.push({c:c,ex:by[k].ex,w:w[0],last:ds[0],id:k})})});
 out.sort(function(a,b){return a.last<b.last?1:-1});return out};


/* ==== csh-sfx-v1.js ==== */
/* ===== csh-sfx-v1: مؤثرات صوتية (حديد، عصافير، صراصير، تنبيهات) — Web Audio، بدون ملفات ===== */
(function(){
if(window.cshSfx)return;
var ctx=null,nb=null,rvc={},ext={},extAudio={},extTried=false,activeAudio=null;
var GROUP={click:'ui',iron:'workout'};
function S(){try{var role=location.pathname.toLowerCase().includes('trainee')?'trainee':'coach',g=JSON.parse(localStorage.getItem('csh_snd_v1_'+role)||localStorage.getItem('csh_snd_v1')||'{}')||{};var mult=g.mode==='quiet' ? .65 : g.mode==='strong' ? 1.15 : 1;return{v:Math.max(0,Math.min(1,((typeof g.v==='number'?g.v:.8)*mult))),off:g.muted?{theme:1,habit:1,ui:1,workout:1}:g.off||{}}}catch(e){return{v:.8,off:{}}}}
function fxOn(){try{return localStorage.getItem('csh_fx')!=='0'}catch(e){return true}}
function allowed(k){return fxOn()&&!S().off[GROUP[k]||k]}
function AC(){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;if(!ctx)ctx=new A();return ctx}catch(e){return null}}
function rnd(a,b){return a+Math.random()*(b-a)}
function noise(c){if(nb&&nb.sampleRate===c.sampleRate)return nb;var n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=Math.random()*2-1;nb=b;return b}
function rvBuf(c,s,d){var k=s+'_'+d+'_'+c.sampleRate;if(rvc[k])return rvc[k];var n=Math.floor(c.sampleRate*s),b=c.createBuffer(2,n,c.sampleRate);for(var ch=0;ch<2;ch++){var a=b.getChannelData(ch);for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,d)}rvc[k]=b;return b}
var CURVE=null;
function curve(){if(CURVE)return CURVE;var n=1024,a=new Float32Array(n);for(var i=0;i<n;i++){var x=i/(n-1)*2-1;a[i]=Math.tanh(x*1.6)}CURVE=a;return a}
/* ممر الخرج: مستوى الصوت ← تشبّع خفيف ← كومبريسور ← السماعة، مع إرسال ريفيرب اختياري */
function bus(c,level,rv){
 var out=c.createGain();out.gain.value=level*S().v;
 var sh=c.createWaveShaper();sh.curve=curve();
 var cp=c.createDynamicsCompressor();cp.threshold.value=-16;cp.knee.value=10;cp.ratio.value=8;cp.attack.value=.002;cp.release.value=.3;
 out.connect(sh);sh.connect(cp);cp.connect(c.destination);
 var dry=c.createGain();dry.connect(out);var send=null;
 if(rv){var cv=c.createConvolver();cv.buffer=rvBuf(c,rv.s,rv.d);var wet=c.createGain();wet.gain.value=rv.w;send=c.createGain();send.connect(cv);cv.connect(wet);wet.connect(out)}
 return{dry:dry,send:send}}
function wire(c,node,b,s,pn){
 var tail=node;
 if(pn!=null&&c.createStereoPanner){var p=c.createStereoPanner();p.pan.value=pn;node.connect(p);tail=p}
 tail.connect(b.dry);
 if(b.send&&s){var g=c.createGain();g.gain.value=s;tail.connect(g);g.connect(b.send)}}
function osc(c,b,type,f0,f1,t,d,v,att,s,pn){
 var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);
 if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,v),t+(att||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);wire(c,g,b,s,pn);o.start(t);o.stop(t+d+.05)}
function nz(c,b,type,f0,f1,q,t,d,v,att,s,pn){
 var n=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
 n.buffer=noise(c);n.loop=true;fl.type=type;fl.Q.value=q||1;fl.frequency.setValueAtTime(f0,t);
 if(f1&&f1!==f0)fl.frequency.exponentialRampToValueAtTime(f1,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,v),t+(att||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 n.connect(fl);fl.connect(g);wire(c,g,b,s,pn);n.start(t,Math.random()*.8);n.stop(t+d+.05)}

/* ===== 🏋️ بار حديد وزنه تقيل بيقع على الأرض ===== */
function hit(c,b,t,s,first){
 osc(c,b,'sine',120,38,t,.5,1.0*s,.003,.15);               // خبطة الأرض
 osc(c,b,'sine',64,28,t,.75,.9*s,.003,.15);                 // دوي الأرضية
 nz(c,b,'lowpass',1600,140,.7,t,.32,1.0*s,.002,.5);         // صفعة البلاطة
 nz(c,b,'highpass',3800,3800,.7,t,.045,.7*s,.001,.3);       // لحظة الاصطدام المعدنية
 var k=first?1:rnd(.985,1.02);
 [[245,.95,.45],[610,.75,.34],[1130,.6,.28],[1790,.5,.2],[2620,.4,.14],[3550,.3,.1]].forEach(function(p){ // رنين الصلب (توافقيات غير منتظمة)
  osc(c,b,'sine',p[0]*k,p[0]*k*.996,t,p[1]*(.5+.5*s),p[2]*s,.002,.6)})}
function iron(c,t){
 var b=bus(c,.62,{s:1.5,d:2.6,w:.4});
 [[0,1],[.2,.55],[.335,.3],[.44,.15],[.52,.07]].forEach(function(h,i){hit(c,b,t+h[0],h[1],i===0)});
 for(var i=0;i<8;i++)nz(c,b,'bandpass',rnd(2600,5200),1800,3,t+.06+i*.05+rnd(0,.02),.05,.16*(1-i/10),.002,.3); // خشخشة الأطباق
 try{navigator.vibrate&&navigator.vibrate([70,30,120,40,60,30,30])}catch(e){}}

/* ===== 🐦 عصافير الصبح ===== */
function chirp(c,b,t,pts,v,pn,harm){
 var d=pts[pts.length-1][0],o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(pts[0][1],t);
 for(var i=1;i<pts.length;i++)o.frequency.linearRampToValueAtTime(pts[i][1],t+pts[i][0]);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.18);g.gain.linearRampToValueAtTime(0,t+d);
 o.connect(g);
 if(harm){var o2=c.createOscillator(),g2=c.createGain();o2.type='sine';o2.frequency.setValueAtTime(pts[0][1]*2,t);for(var j=1;j<pts.length;j++)o2.frequency.linearRampToValueAtTime(pts[j][1]*2,t+pts[j][0]);g2.gain.value=.18;o2.connect(g2);g2.connect(g);o2.start(t);o2.stop(t+d+.05)}
 wire(c,g,b,.5,pn);o.start(t);o.stop(t+d+.05)}
function sparrow(c,b,t,pn,v){var n=4+Math.floor(Math.random()*4),f=rnd(2800,3500),x=t;for(var i=0;i<n;i++){var ff=f*rnd(.92,1.1);chirp(c,b,x,[[0,ff],[.03,ff*1.28],[.075,ff*.9]],v,pn,true);x+=rnd(.09,.14)}return x-t}
function whistle(c,b,t,pn,v){var f=rnd(2600,3100);chirp(c,b,t,[[0,f],[.13,f*1.3]],v,pn,true);chirp(c,b,t+.2,[[0,f*1.25],[.13,f*.95]],v,pn,true);chirp(c,b,t+.42,[[0,f*1.2],[.38,f*.72]],v*1.1,pn,true);return .85}
function trill(c,b,t,pn,v){
 var o=c.createOscillator(),lf=c.createOscillator(),ld=c.createGain(),g=c.createGain(),d=rnd(.55,.8);
 o.type='sine';o.frequency.setValueAtTime(rnd(3600,4300),t);lf.frequency.value=rnd(26,34);ld.gain.value=520;lf.connect(ld);ld.connect(o.frequency);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.45);g.gain.linearRampToValueAtTime(0,t+d);
 o.connect(g);wire(c,g,b,.5,pn);o.start(t);lf.start(t);o.stop(t+d+.05);lf.stop(t+d+.05);
 chirp(c,b,t+d,[[0,4300],[.14,3000]],v*.9,pn,true);return d+.2}
function dove(c,b,t,pn,v){ // هديل حمامة
 [[0,.2,500],[.28,.22,520],[.58,.5,480]].forEach(function(p){
  var o=c.createOscillator(),vb=c.createOscillator(),vd=c.createGain(),lp=c.createBiquadFilter(),g=c.createGain(),tt=t+p[0],d=p[1];
  o.type='sine';o.frequency.setValueAtTime(p[2]*.93,tt);o.frequency.linearRampToValueAtTime(p[2],tt+d*.3);o.frequency.linearRampToValueAtTime(p[2]*.9,tt+d);
  vb.frequency.value=7;vd.gain.value=6;vb.connect(vd);vd.connect(o.frequency);lp.type='lowpass';lp.frequency.value=1100;
  g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(v,tt+.05);g.gain.linearRampToValueAtTime(0,tt+d);
  o.connect(lp);lp.connect(g);wire(c,g,b,.7,pn);o.start(tt);vb.start(tt);o.stop(tt+d+.05);vb.stop(tt+d+.05)});return 1.2}


/* ===== 🦗 صراصير الليل ===== */
function cricket(c,b,t,dur,f,pn,v,per,nP,step){
 var o=c.createOscillator(),o2=c.createOscillator(),g2=c.createGain(),g=c.createGain();
 o.type='sine';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.01;g2.gain.value=.18;o2.connect(g2);g2.connect(g);o.connect(g);
 g.gain.setValueAtTime(0,t);
 for(var ct=t+rnd(0,.3);ct<t+dur-.1;ct+=per){
  for(var p=0;p<nP;p++){var pt=ct+p*step;if(pt>t+dur-.1)break;var env=Math.min(1,(pt-t)/.7,(t+dur-pt)/.9);if(env<=0)continue;
   g.gain.setValueAtTime(0,pt);g.gain.linearRampToValueAtTime(v*env,pt+.006);g.gain.linearRampToValueAtTime(0,pt+step*.7)}}
 wire(c,g,b,.4,pn);o.start(t);o2.start(t);o.stop(t+dur+.1);o2.stop(t+dur+.1)}


/* ===== تنبيهات قصيرة للكابتن ===== */
function ok(c,t){var b=bus(c,.5);osc(c,b,'sine',660,0,t,.16,.35,.012);osc(c,b,'sine',990,0,t+.07,.2,.3,.012)}
function warn(c,t){var b=bus(c,.5);osc(c,b,'triangle',392,0,t,.16,.4,.01);osc(c,b,'triangle',294,0,t+.14,.26,.4,.01);try{navigator.vibrate&&navigator.vibrate([40,40,40])}catch(e){}}
function send(c,t){var b=bus(c,.5,{s:1,d:2.5,w:.2});nz(c,b,'bandpass',500,3200,1.2,t,.28,.5,.1,.4);osc(c,b,'triangle',1175,0,t+.22,.35,.3,.01,.5);osc(c,b,'triangle',1568,0,t+.3,.45,.28,.01,.5)}
function del(c,t){var b=bus(c,.5);osc(c,b,'sine',200,70,t,.22,.6,.005);nz(c,b,'lowpass',900,200,.7,t,.16,.4,.004)}
var SYN={iron:iron,ok:ok,warn:warn,send:send,del:del};

/* ===== لو في تسجيلات حقيقية في فولدر sounds/ بتتستخدم بدل الصوت المُولَّد ===== */
function loadExt(c){
 /* مفيش ملفات mp3 في الريبو، فمفيش داعي نعمل 16 طلب بيفشلوا كل مرة التطبيق يفتح. */
 extTried=true;}
function playExt(c,buf,k){
 var s=c.createBufferSource(),g=c.createGain();s.buffer=buf;g.gain.value=S().v;s.connect(g);g.connect(c.destination);var T0=c.currentTime;g.gain.setValueAtTime(S().v,T0+1.85);g.gain.linearRampToValueAtTime(0,T0+2);s.start(T0);s.stop(T0+2);
 try{if(k==='iron'&&navigator.vibrate)navigator.vibrate([70,30,120,40,60])}catch(e){}}

function play(k){
 if(!allowed(k))return;
 var c=AC();if(!c)return;
 var go=function(){
  if(c.state!=='running')return;
  loadExt(c);
  if(ext[k]){playExt(c,ext[k],k);return}
  if(!extAudio[k]){var _u=(window.CSH_EMBEDDED_SFX&&window.CSH_EMBEDDED_SFX[k==='del'?'delete':k==='warn'?'warning':k])||'';if(_u){extAudio[k]=new Audio(_u);extAudio[k].preload='auto'}}
  if(extAudio[k]){try{if(activeAudio&&activeAudio!==extAudio[k]){activeAudio.pause();activeAudio.currentTime=0}activeAudio=extAudio[k];extAudio[k].currentTime=0;extAudio[k].volume=S().v;var pr=extAudio[k].play();if(pr&&pr.catch)pr.catch(function(){});clearTimeout(window.__cshSfxT);var _ea=extAudio[k];window.__cshSfxT=setTimeout(function(){try{_ea.pause();_ea.currentTime=0}catch(e){}},2000)}catch(e){}}
  else if(SYN[k])SYN[k](c,c.currentTime+.04);
 };
 if(c.state==='running')go();else{try{var r=c.resume();if(r&&r.then)r.then(go,function(){});else go()}catch(e){}}}
window.cshSfx={play:play,ctx:AC};

/* فك قفل الصوت عند أول لمسة (iOS/Chrome) وتحميل التسجيلات الحقيقية لو موجودة */
['pointerdown','touchstart','keydown'].forEach(function(ev){window.addEventListener(ev,function h(){var c=AC();if(c){try{c.resume()}catch(e){}loadExt(c)}window.removeEventListener(ev,h,true)},true)});

/* لمس اللوجو = برق ⚡ */
document.addEventListener('click',function(e){var l=e.target&&e.target.closest&&e.target.closest('.hrow .logo,.brand-v3 .logo-svg,.brand-v3 .wordmark');if(!l||!window.cshZap||!fxOn()||S().off.logo)return;window.cshZap()},false);

/* تبديل الثيم: ليل→نهار = عصافير، نهار→ليل = صراصير */
/* صوت تغيير الثيم (عصافير/صراصير) اتشال بطلب المستخدم */
})();

/* ===== الكابتن: برق عند أول لمسة + مؤثرات على رسائل التطبيق + زرار تشغيل/إيقاف ===== */
(function(){
var P=window.cshSfx;if(!P)return;
function fxOn(){try{return localStorage.getItem('csh_fx')!=='0'}catch(e){return true}}
function lgOn(){try{var g=JSON.parse(localStorage.getItem('csh_snd_v1')||'{}')||{};return !(g.off&&g.off.logo)}catch(e){return true}}
window.addEventListener('pointerdown',function(){var k='csh_zap_gest';try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}
 if(window.__zapTry||!window.cshZap||!fxOn()||!lgOn())return;window.cshZap()},{once:true,capture:true});
var last=0;
function cls(m){
 if(/^\uD83D\uDD14/.test(m))return '';
 if(/^تم حذف/.test(m))return 'del';
 if(/مش جاهز/.test(m))return 'ok';
 if(/^(اكتب|أضف|اختار|راجع|افتح برنامج)|تعذّر|تعذر|ممتلئة/.test(m))return 'warn';
 if(/^تم حفظ البرنامج/.test(m))return 'iron';
 if(/اتبعت|اتحفظ وبعت|بيتبعت/.test(m))return 'send';
 if(/^تم (حفظ|تسجيل|إضافة|نسخ|فتح|ربط)|^تمت إضافة|^اتحفظ|^اتنسخ|✓|✅/.test(m))return 'ok';
 return ''}
var T=window.toast;
if(typeof T==='function'&&!T.__sfx){var w=function(m){var r=T.apply(this,arguments);try{var k=cls(String(m==null?'':m)),n=Date.now();if(k&&n-last>350){last=n;P.play(k)}}catch(e){}return r};w.__sfx=1;window.toast=w}
function mk(){var a=document.getElementById('csnBtn');if(!a)return false;if(document.getElementById('sfxBtn'))return true;
 var b=document.createElement('button');b.id='sfxBtn';b.type='button';b.className='btn';b.style.cssText=a.style.cssText+';margin-inline-start:6px';
 function lab(){b.textContent=fxOn()?'🔊 المؤثرات الصوتية: شغالة':'🔇 المؤثرات الصوتية: مقفولة'}lab();
 b.onclick=function(){try{localStorage.setItem('csh_fx',fxOn()?'0':'1')}catch(e){}lab();if(fxOn())P.play('ok')};
 a.parentNode.insertBefore(b,a.nextSibling);return true}
var n=0;(function t(){if(mk()||++n>20)return;setTimeout(t,300)})();
})();

