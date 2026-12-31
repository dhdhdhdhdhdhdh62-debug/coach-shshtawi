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
