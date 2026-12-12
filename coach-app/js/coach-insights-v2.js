(function(){
 'use strict';
 var X=function(){return window.__coachX};
 var E=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var rd=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 var N=function(n){return Number(n||0).toLocaleString('ar-EG')};
 var say=function(m){try{window.toast(m)}catch(e){alert(m)}};
 var first=function(n){return String(n||'').trim().split(/\s+/)[0]||''};
 var CL=function(){return rd('csh_clients_v1',[])};
 var byId=function(id){return CL().find(function(c){return c.id===id})};
 var TPL=[['report','📊 تقرير الأسبوع'],['encourage','💪 تشجيع'],['reminder','⏰ تذكير بالتمرين'],['renew','🔁 تجديد الاشتراك'],['welcome','👋 ترحيب بمتدرب جديد'],['deload','🌿 أسبوع ديلود']];

 function weightInfo(cid){
  var m=rd('csh_measurements_v1',[]).filter(function(x){return x.clientId===cid&&x.weight!==''&&x.weight!=null&&isFinite(Number(x.weight))}).sort(function(a,b){return String(a.date).localeCompare(String(b.date))});
  if(!m.length)return null;var l=m[m.length-1],p=m.length>1?m[m.length-2]:null;
  return {w:Number(l.weight),d:p?Math.round((Number(l.weight)-Number(p.weight))*10)/10:null}}
 function linkOf(cid){var l=rd('csh_online_links_v1',{})[cid];if(!l||!l.tid)return '';try{return new URL((location.pathname.includes('/coach-app/')?'../':'')+'trainee-app/#'+l.tid,location.href).href}catch(e){return ''}}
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
  if(t==='deload')return 'أهلًا '+f+' 👋\nشغلك آخر أسبوعين كان بشدة عالية جدًا، ودي أنسب لحظة لأسبوع ديلود (تخفيف) 🌿\nالأسبوع الجاي:\n• قلّل عدد الجولات حوالي النص\n• خفّف الأوزان حوالي ١٠٪\n• سيب كل جولة وانت لسه عندك ٣ تكرارات على الأقل (RIR 3+)\nوبعدها نرجع للبرنامج بقوة أكبر 💪'+sig;
   if(t==='encourage')return 'يا '+f+' شغلك الفترة دي رائع 🔥\nالاستمرارية هي اللي بتفرق، كمّل بنفس القوة والنتيجة هتبان قريب 💪'+sig;
  if(t==='reminder')return 'أهلًا '+f+' 👋\nلاحظت إنك لسه مسجلتش كل تمارين الأسبوع'+(wk.planned?' ('+wk.done+' من '+wk.planned+' أيام)':'')+'.\nقولّي لو فيه حاجة عطلتك وأظبطلك البرنامج 💪'+sig;
  if(t==='renew'){var e=c.membershipEnd?(' (بينتهي '+c.membershipEnd+')'):'';return 'أهلًا '+f+' 👋\nاشتراكك'+e+' قرّب يخلص. تحب نجدده ونكمّل رحلة التطور؟ 💪'+sig}
  var lk=linkOf(c.id);
  return 'أهلًا بيك يا '+f+' في فريق Coach Shshtawi 🏋️\n'+(lk?'ده رابط صفحتك الخاصة (برنامجك وتسجيل تمارينك):\n'+lk+'\n':'هبعتلك رابط صفحتك الخاصة قريب.\n')+'أي سؤال أنا معاك.'+sig}

 function phoneFor(c){
  var p=X().phoneOf(c.id);if(p)return p;
  var v=prompt('اكتب رقم واتساب '+c.name+' (مثال 01012345678)');if(!v)return '';
  var d=String(v).replace(/[^\d]/g,'');if(d.indexOf('00')===0)d=d.slice(2);if(d.length===11&&d.charAt(0)==='0')d='20'+d.slice(1);
  if(d.length<10)return '';var m=rd('csh_phones_v1',{});m[c.id]=d;localStorage.setItem('csh_phones_v1',JSON.stringify(m));return d}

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
