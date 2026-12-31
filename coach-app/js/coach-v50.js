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
