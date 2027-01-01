/* النظام الغذائي: وجبات بكميات ثابتة + بدائل لكل صنف. بيتحفظ تلقائيًا للمتدرب في csh_diets_v1 وبيتبعت له من زرار الإرسال */
(function(){
 var KEY='csh_diets_v1',$=function(i){return document.getElementById(i)};
 var DEF=['الفطار','سناك 1','الغداء','سناك 2','العشاء'],st={meals:[],alt:null,dt:'train',cut:30,sentAt:0,upd:0},pm=null,pi=null,pc='';
 if(typeof FOODS==='undefined')return;
 var FM={};FOODS.forEach(function(f){FM[f.id]=f});
 function rd(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return {}}}
 function cid(){var e=$('nutClient');return e?e.value:''}
 function uid(){return 'm'+Math.random().toString(36).slice(2,8)}
 function fresh(){return DEF.map(function(n){return {id:uid(),name:n,items:[]}})}
 function r0(n){return Math.round(n).toLocaleString('en-US')}
 function r1(n){return (Math.round(n*10)/10).toLocaleString('en-US')}
 function norm(t){return String(t||'').toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
 function unitTxt(f){return f.unit==='جرام'?'جم':f.unit}
 function step(f){return f.unit==='جرام'?10:0.5}
 function cl(){try{return JSON.parse(localStorage.getItem('csh_clients_v1')||'[]')}catch(e){return []}}
 function who(){var c=cl().find(function(x){return x.id===cid()});return c?c.name:'المتدرب'}
 function tgKey(t){return t?[t.kcal,t.protein,t.carbs,t.fat].join('|'):''}
 function curTg(){return window.CSH_NUT&&CSH_NUT.target&&CSH_NUT.target()}
 function label(){var w=$('dietWho');if(!w)return;
  if(!cid()){w.textContent='اختار متدرب من فوق عشان يتحفظ نظامه تلقائيًا.';return}
  var t='النظام بيتحفظ تلقائيًا لـ '+who()+'.';
  if(st.sentAt)t+=st.upd>st.sentAt?' • فيه تعديلات لسه ما اتبعتتش للمتدرب.':' • اتبعت للمتدرب ✓';
  var ct=curTg(),stale=!!(st.sentAt&&st.sentTarget&&ct&&tgKey(ct)!==st.sentTarget);
  if(stale)t+=' • ⚠ هدف السعرات/الماكروز اتغيّر بعد آخر إرسال — ابعت النظام تاني عشان المتدرب يشوف الرقم الجديد.';
  w.style.color=stale?'#ff8a8a':'';w.textContent=t}
 function save(){
   if(adjBak){adjBak=null;undoUI()}st.upd=Date.now();var id=cid();if(!id){label();return}
   var B=bothMeals(),o=rd();o[id]={meals:B.train,week:allDays().slice(1).map(function(m){return {meals:m}}),rest:B.rest?{meals:B.rest}:null,cut:st.cut,ram:st.ram||null,planTg:st.planTg||null,updated:new Date().toISOString(),upd:st.upd,sentAt:st.sentAt||0,sentTarget:st.sentTarget||''};
   try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){toast('تعذّر حفظ النظام');return}
   label();try{if(st.sentAt&&window.cshLiveAuto)window.cshLiveAuto('diet',id)}catch(e){}}
  function load(){adjBak=null;var id=cid(),d=id?rd()[id]:null;
   st.meals=d&&Array.isArray(d.meals)?d.meals:fresh();
   st.alt=d&&d.rest&&Array.isArray(d.rest.meals)?d.rest.meals:null;
   st.dt='train';st.vi=0;st.days=d&&Array.isArray(d.week)&&d.week.length?[null].concat(d.week.map(function(w){return w.meals||[]})):null;st.cut=d&&d.cut!=null&&isFinite(+d.cut)?+d.cut:30;
   st.planTg=d&&d.planTg?d.planTg:null;st.ram=d&&d.ram?d.ram:null;st.sentAt=d?(d.sentAt||0):0;st.upd=d?(d.upd||0):0;st.sentTarget=d?(d.sentTarget||''):'';
   [st.meals,st.alt||[]].concat((st.days||[]).slice(1)).forEach(function(ms){ms.forEach(function(m){m.items.forEach(function(it){if(!Array.isArray(it.alts))it.alts=[]})})});
   pm=null;pi=null;render();label();dayUI();ramUI()}
  var DAYN=['يوم أ','يوم ب','يوم ج'];
  function trainList(){return st.dt==='train'?st.meals:st.alt}
  function allDays(){var t=trainList();return st.days?st.days.map(function(d,i){return i===st.vi?t:d}):[t]}
  function bothMeals(){return {train:allDays()[0],rest:st.dt==='rest'?st.meals:st.alt}}
  function clearWeek(){if(st.dt!=='train'||!st.days)return;st.days=null;st.vi=0}
  function setVar(n){if(!st.days||st.dt!=='train'||n===st.vi||!st.days[n])return;adjBak=null;st.days[st.vi]=st.meals;st.meals=st.days[n];st.vi=n;closePick();render();label();dayUI()}
  function dropWeek(){if(!confirm('هيتساب اليوم المفتوح بس وتتمسح باقي الأيام. تكمل؟'))return;clearWeek();render();save();dayUI()}
  function varUI(){var e=$('dietVar');if(!e)return;if(!st.days||st.dt!=='train'){e.style.display='none';return}e.style.display='';
   e.innerHTML=st.days.map(function(_,i){return '<button class="btn'+(i===st.vi?' on':'')+'" type="button" data-var="'+i+'">'+DAYN[i]+'</button>'}).join('')+'<button class="btn" type="button" data-var="x">✕ يوم واحد بس</button>'}
  function restTg(b){var cut=Math.max(0,Math.min(80,+st.cut||0)),c=Math.round(b.carbs*(1-cut/100));return {kcal:Math.round(b.protein*4+c*4+b.fat*9),protein:b.protein,carbs:c,fat:b.fat,goal:b.goal}}
  function dayTg(){var b=curTg();return b&&st.dt==='rest'?restTg(b):b}
  function clone(ms){return JSON.parse(JSON.stringify(ms)).map(function(m){m.id=uid();return m})}
  function dayUI(){var a=$('dietDay');if(!a)return;[].forEach.call(a.querySelectorAll('[data-dt]'),function(b){b.classList.toggle('on',b.dataset.dt===st.dt)});
   var c=$('dietCutBox');if(c)c.style.display=st.dt==='rest'?'flex':'none';var i=$('dietCut');if(i&&document.activeElement!==i)i.value=st.cut;varUI();undoUI()}
  function setDt(x){
   if(x===st.dt)return;var created=false,cur=st.meals,other=st.alt;
   if(!other){other=x==='rest'?clone(cur):fresh();created=true}
   st.meals=other;st.alt=cur;st.dt=x;closePick();render();label();dayUI();
   if(created)save();
   toast(x==='rest'?'يوم الراحة: '+(created?'اتنسخت وجبات التمرين كبداية — عدّلها أو اضغط اقترح نظام':'جاهز'):'رجعت ليوم التمرين')}
  var BKEY='csh_ban_v1';
  function banAll(){try{return JSON.parse(localStorage.getItem(BKEY)||'{}')||{}}catch(e){return {}}}
  function banned(){var a=banAll()[cid()||'_'];return Array.isArray(a)?a:[]}
  function okFood(id){return !!FM[id]&&banned().indexOf(+id)<0}
  function setBan(a){var o=banAll();o[cid()||'_']=a;try{localStorage.setItem(BKEY,JSON.stringify(o))}catch(e){toast('تعذّر الحفظ')}}
  function calc(fid,q){var f=FM[fid];return f?foodCalc(f,q):{grams:0,kcal:0,p:0,c:0,f:0}}
 function sum(items){var t={kcal:0,p:0,c:0,f:0};items.forEach(function(it){var x=calc(it.fid,it.qty);t.kcal+=x.kcal;t.p+=x.p;t.c+=x.c;t.f+=x.f});return t}
 function allItems(){return [].concat.apply([],st.meals.map(function(m){return m.items}))}
 function mealLine(t){return r0(t.kcal)+' سعر • ب '+r1(t.p)+' • ك '+r1(t.c)+' • د '+r1(t.f)}
 function matchQty(mainIt,altF){
  var target=calc(mainIt.fid,mainIt.qty).kcal,per=altF.kcal*(altF.uw||1)/100,s=altF.unit==='جرام'?10:0.25;
  if(!per||!target)return altF.unit==='جرام'?100:1;
  return Math.max(s,Math.round(target/per/s)*s)}
 function render(){
  var h='';
  st.meals.forEach(function(m,mi){
   h+='<div class="dm" data-m="'+mi+'"><div class="dmh"><strong>'+esc(m.name)+'</strong><span class="dmt" data-mt="'+mi+'">'+mealLine(sum(m.items))+'</span></div>';
   m.items.forEach(function(it,ii){var f=FM[it.fid];if(!f)return;var x=calc(it.fid,it.qty),k=mi+'-'+ii;
    h+='<div class="di"><div class="nm">'+esc(f.name)+'</div><button class="x" type="button" data-del="'+k+'" aria-label="حذف">✕</button>'+
     '<div class="mc"><input class="dq" type="number" min="0" step="'+step(f)+'" inputmode="decimal" value="'+it.qty+'" data-q="'+k+'"><span>'+esc(unitTxt(f))+(f.uw&&f.unit!=='جرام'?' <small>(≈'+r0(x.grams)+' جم)</small>':'')+'</span><span data-ic="'+k+'">'+mealLine(x)+'</span></div>';
    h+='<div class="alts">';
    (it.alts||[]).forEach(function(a,ai){var af=FM[a.fid];if(!af)return;var ax=calc(a.fid,a.qty),ak=k+'-'+ai;
     h+='<div class="alt"><span class="an">أو: '+esc(af.name)+'</span><input class="dq" type="number" min="0" step="'+step(af)+'" inputmode="decimal" value="'+a.qty+'" data-aq="'+ak+'"><span>'+esc(unitTxt(af))+'</span><span data-ac="'+ak+'">'+r0(ax.kcal)+' سعر • ب '+r1(ax.p)+' • ك '+r1(ax.c)+' • د '+r1(ax.f)+'</span><button class="x" type="button" data-adel="'+ak+'" aria-label="حذف البديل">✕</button></div>'});
    h+='<div style="margin-top:6px"><button class="al" type="button" data-alt="'+k+'">＋ بديل</button></div></div></div>'});
   h+='<div class="dma"><button class="btn" type="button" data-add="'+mi+'">＋ صنف</button><button class="btn" type="button" data-ren="'+mi+'">تعديل الاسم</button><button class="btn danger" type="button" data-rm="'+mi+'">حذف الوجبة</button></div></div>'});
  $('dietMeals').innerHTML=h;summary()}
 function summary(){
  var t=sum(allItems()),tg=dayTg(),box=$('dietSummary');if(!box)return;
  var rows=[['kcal','السعرات','سعر','kcal'],['p','البروتين','جم','protein'],['c','الكربوهيدرات','جم','carbs'],['f','الدهون','جم','fat']];
  var h='<div class="metric"><span><b>إجمالي '+(st.dt==='rest'?'يوم الراحة':'يوم التمرين')+'</b></span><strong>'+mealLine(t)+'</strong></div>';
  if(!tg)h+='<div class="dstat">احسب هدف المتدرب في الحاسبة اللي فوق عشان تظهر المقارنة بالهدف.</div>';
  else h+=rows.map(function(r){var goal=tg[r[3]],d=t[r[0]]-goal,p=goal?d/goal:0,cls=Math.abs(p)<=0.05?'ok':(d<0?'lo':'hi'),txt=cls==='ok'?'✓ في الهدف':(d<0?'ناقصك '+r0(-d):'زيادة '+r0(d));
   return '<div class="metric"><span>'+r[1]+'</span><strong class="'+cls+'">'+r0(t[r[0]])+' / '+r0(goal)+' '+r[2]+' • '+txt+'</strong></div>'}).join('');
  box.innerHTML=h;
   var rb=$('dietRemain');if(rb){if(!tg){rb.style.display='none';rb.innerHTML=''}else{rb.style.display='';
    var nm=['سعرات','بروتين','كارب','دهون'];
    rb.innerHTML=rows.map(function(r,i){var goal=tg[r[3]]||0,d=goal-t[r[0]],cls=goal&&Math.abs(d/goal)<=0.05?'ok':(d>0?'lo':'hi'),txt=cls==='ok'?'✓ تمام':(d>0?'باقي '+r0(d):'زيادة '+r0(-d));
     return '<div class="rc">'+nm[i]+'<b class="'+cls+'">'+txt+'</b>من '+r0(goal)+'</div>'}).join('')}}}
  function refresh(mi,ii){
  var m=st.meals[mi],mt=document.querySelector('[data-mt="'+mi+'"]');if(mt)mt.textContent=mealLine(sum(m.items));
  var ic=document.querySelector('[data-ic="'+mi+'-'+ii+'"]');if(ic)ic.textContent=mealLine(calc(m.items[ii].fid,m.items[ii].qty));summary()}
 function openPick(mi,ii){pm=mi;pi=ii==null?null:ii;pc='';
  var m=st.meals[mi];$('fpTitle').textContent=pi==null?'إضافة صنف — '+m.name:'إضافة بديل لـ '+FM[m.items[pi].fid].name;$('fpQ').value='';
  var cats=['الكل'].concat(FOOD_CATS);$('fpCats').innerHTML=cats.map(function(c,i){return '<button type="button" data-c="'+(i?esc(c):'')+'" class="'+(i?'':'on')+'">'+esc(c)+'</button>'}).join('');
  list();$('foodPick').classList.add('open');setTimeout(function(){$('fpQ').focus()},50)}
 function closePick(){$('foodPick').classList.remove('open');pm=null;pi=null}
 function list(){
   var q=norm($('fpQ').value.trim()),r=FOODS.filter(function(f){return(!pc||f.cat===pc)&&(!q||norm(f.name).indexOf(q)>-1)});
   var mainIt=(pm!=null&&pi!=null&&st.meals[pm])?st.meals[pm].items[pi]:null,sg={};
   if(mainIt&&FM[mainIt.fid]){
    var b=calc(mainIt.fid,mainIt.qty);
    r=r.filter(function(f){return f.id!==mainIt.fid&&okFood(f.id)});
    r.forEach(function(f){var qy=matchQty(mainIt,f),x=calc(f.id,qy),k=Math.max(b.kcal,1);
     sg[f.id]={q:qy,x:x,d:(Math.abs(x.p-b.p)*4+Math.abs(x.c-b.c)*4+Math.abs(x.f-b.f)*9+Math.abs(x.kcal-b.kcal))/k}});
   }
   if(q){var sc=function(f){var n=norm(f.name);return n.indexOf(q)===0?0:(n.split(/[\s()]+/).some(function(w){return w.indexOf(q)===0})?1:2)};r.sort(function(a,b){return sc(a)-sc(b)})}
   else if(mainIt){r.sort(function(a,b){return sg[a.id].d-sg[b.id].d})}
   r=r.slice(0,80);
   $('fpList').innerHTML=r.length?r.map(function(f,i){var s=sg[f.id],extra=s?'<span class="sg">'+(!q&&i<3?'<span class="best">الأقرب</span>':'')+'نفس السعرات تقريبًا: '+s.q+' '+esc(unitTxt(f))+' • ب '+r1(s.x.p)+' • ك '+r1(s.x.c)+' • د '+r1(s.x.f)+'</span>':'';
    return '<div class="fr" data-f="'+f.id+'"><div>'+esc(f.name)+'<small>'+esc(f.cat)+' • '+(f.unit==='جرام'?'لكل 100 جم':'الوحدة: '+esc(f.unit)+' ('+f.uw+' جم)')+'</small>'+extra+'</div><b>'+r0(f.kcal)+' سعر/100 جم</b></div>'}).join(''):'<div class="empty" style="padding:16px">مفيش نتيجة.</div>'}
  function addFood(fid){
  if(pm==null)return;var f=FM[fid],m=st.meals[pm];if(!f||!m)return;
  if(pi==null){m.items.push({fid:fid,qty:f.unit==='جرام'?100:1,alts:[]});var nm=m.name;closePick();render();save();toast('تمت إضافة '+f.name+' إلى '+nm);return}
  var it=m.items[pi];if(!it)return closePick();
  it.alts=it.alts||[];it.alts.push({fid:fid,qty:matchQty(it,f)});closePick();render();save();toast('تمت إضافة بديل — الكمية مضبوطة على نفس سعرات الصنف الأساسي')}
 function dayTxt(ms,title,tg,L){
   if(!ms||!ms.some(function(m){return m.items.length}))return;
   L.push('','*'+title+'*'+(tg?' ('+r0(tg.kcal)+' سعر • ب '+r0(tg.protein)+' • ك '+r0(tg.carbs)+' • د '+r0(tg.fat)+')':''));
   ms.forEach(function(m){if(!m.items.length)return;L.push('','*'+m.name+'*');
    m.items.forEach(function(it){var f=FM[it.fid];if(!f)return;L.push('- '+f.name+': '+it.qty+' '+unitTxt(f));
     (it.alts||[]).forEach(function(a){var af=FM[a.fid];if(af)L.push('   أو '+af.name+': '+a.qty+' '+unitTxt(af))})});L.push('('+mealLine(sum(m.items))+')')});
   L.push('','*الإجمالي:* '+mealLine(sum([].concat.apply([],ms.map(function(m){return m.items})))))}
  function copyTxt(){
   var L=[];if(cid())L.push('*النظام الغذائي — '+who()+'*');
   var n=L.length,B=bothMeals(),b=curTg(),has=!!(B.rest&&B.rest.some(function(m){return m.items.length}));
   var D=allDays();
   if(D.length>1)D.forEach(function(ms,i){dayTxt(ms,'🏋️ '+DAYN[i],b,L)});else dayTxt(B.train,has?'🏋️ يوم التمرين':'الوجبات',has&&b?b:null,L);
   if(has)dayTxt(B.rest,'😴 يوم الراحة',b?restTg(b):null,L);
   if(L.length<=n){toast('النظام فاضي');return}
   L.push('','(تقديري — راجع دكتور لو عندك مرض مزمن أو حمل)');
   var txt=L.join('\n');
   if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){toast('تم نسخ النظام')},function(){toast('تعذّر النسخ')});else toast('تعذّر النسخ')}
  function pk(fid,q){var f=FM[fid],x=calc(fid,q);return {n:f.name,u:unitTxt(f),q:+q,g:Math.round(x.grams),k:Math.round(x.kcal),p:Math.round(x.p*10)/10,c:Math.round(x.c*10)/10,f:Math.round(x.f*10)/10}}
 function buildMeals(ms){return ms.filter(function(m){return m.items.some(function(it){return FM[it.fid]})}).map(function(m){var items=m.items.filter(function(it){return FM[it.fid]});
    return {name:m.name,total:(function(t){return {k:Math.round(t.kcal),p:Math.round(t.p),c:Math.round(t.c),f:Math.round(t.f)}})(sum(items)),
     items:items.map(function(it){var o=pk(it.fid,it.qty);o.alts=(it.alts||[]).filter(function(a){return FM[a.fid]}).map(function(a){return pk(a.fid,a.qty)});return o})}})}
  function dietTg(id){try{var n=JSON.parse(localStorage.getItem('csh_nutrition_v1')||'{}')||{};return n[id]||null}catch(e){return null}}
  function restTgC(b,cutv){var cut=Math.max(0,Math.min(80,+cutv||0)),c=Math.round(b.carbs*(1-cut/100));return {kcal:Math.round(b.protein*4+c*4+b.fat*9),protein:b.protein,carbs:c,fat:b.fat,goal:b.goal||''}}
  function payloadFor(id){
   var d=rd()[id];if(!d||!Array.isArray(d.meals))return null;
   var live=(id===cid()),B=live?bothMeals():null,train=live?B.train:d.meals,rest=live?B.rest:(d.rest&&Array.isArray(d.rest.meals)?d.rest.meals:null);
   var meals=buildMeals(train||[]);if(!meals.length)return null;
   var tg=(live?(curTg()||st.planTg):(dietTg(id)||d.planTg))||null,rm=rest?buildMeals(rest):[],cutv=live?st.cut:(d.cut!=null&&isFinite(+d.cut)?+d.cut:30);
   var p={v:2,sentAt:Date.now(),target:tg?{kcal:tg.kcal,protein:tg.protein,carbs:tg.carbs,fat:tg.fat,goal:tg.goal||''}:null,meals:meals};if(live?st.ram:d.ram)p.ramadan=true;
   var wk=(live?allDays().slice(1):(d.week||[]).map(function(w){return w.meals})).map(function(ms){return {meals:buildMeals(ms||[])}}).filter(function(w){return w.meals.length});if(wk.length)p.week=wk;
   if(rm.length)p.rest={target:tg?restTgC(tg,cutv):null,meals:rm};
   return p}
  function wasSent(id){var d=rd()[id];return !!(d&&d.sentAt)}
  function pending(id){var d=rd()[id];return !!(d&&d.sentAt&&(d.upd||0)>d.sentAt)}
  function markSent(id,pl){var o=rd();if(o[id]){o[id].sentAt=pl.sentAt;if(pl.target)o[id].sentTarget=tgKey(pl.target);try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
   if(id===cid()){st.sentAt=pl.sentAt;if(pl.target)st.sentTarget=tgKey(pl.target);label()}}
  async function send(){
  var id=cid();if(!id){toast('اختار متدرب الأول');return}
  var B=bothMeals(),meals=buildMeals(B.train);
   if(!meals.length){toast('نظام يوم التمرين فاضي — أضف أصناف الأول');return}
   var tg=curTg()||st.planTg||null,rm=B.rest?buildMeals(B.rest):[];
   var payload={v:2,sentAt:Date.now(),target:tg?{kcal:tg.kcal,protein:tg.protein,carbs:tg.carbs,fat:tg.fat,goal:tg.goal}:null,meals:meals};if(st.ram)payload.ramadan=true;
   if(rm.length&&tg){var r=restTg(tg);payload.rest={target:{kcal:r.kcal,protein:r.protein,carbs:r.carbs,fat:r.fat,goal:r.goal},meals:rm}}
  var wk=allDays().slice(1).map(function(ms){return {meals:buildMeals(ms)}}).filter(function(w){return w.meals.length});if(wk.length)payload.week=wk;
  var O=window.cshOnline;if(!O){toast('الإرسال الأونلاين مش متاح في الصفحة دي');return}
  toast('جاري الإرسال…');
  var r=await O.sendNutrition(id,payload);
  if(r.ok){st.sentAt=payload.sentAt;st.sentTarget=payload.target?tgKey(payload.target):'';st.upd=Math.min(st.upd,st.sentAt);var o=rd();if(o[id]){o[id].sentAt=st.sentAt;o[id].sentTarget=st.sentTarget;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}label();
   if(r.created)O.open('النظام اتبعت ✓ — واتعمل للمتدرب رابط جديد، ابعته له من "إرسال الرابط واتساب"');else toast('اتبعت النظام للمتدرب ✓ هيظهر عنده فورًا');return}
  var why={config:'لسه محتاج تضبط Firebase من "المتدربين أونلاين" عشان يتبعت.',offline:'مفيش نت دلوقتي — جرّب تاني لما النت يرجع.',login:'سجّل دخول الكابتن من "المتدربين أونلاين" الأول.',perm:'Firebase رفض الإرسال — راجع قواعد Firestore.',error:'حصل خطأ في الإرسال — جرّب تاني.'}[r.reason]||'الإرسال ما تمش.';
  if(r.reason==='login'||r.reason==='config')O.open(why);else toast(why)}
 function toRamadan(ms){
   var out=[{id:uid(),name:'الفطار',items:[]},{id:uid(),name:'سناك',items:[]},{id:uid(),name:'السحور',items:[]}];
   var hasLunch=ms.some(function(m){return kindOf(m.name)==='l'&&m.items.length});
   ms.forEach(function(m){var k=kindOf(m.name),to=out[k==='s'?1:k==='l'||(k==='d'&&!hasLunch)?0:2];
     JSON.parse(JSON.stringify(m.items)).forEach(function(it){var same=to.items.filter(function(x){return x.fid===it.fid})[0];if(same)same.qty=Math.round((+same.qty+ +it.qty)*100)/100;else to.items.push(it)})});
   return out}
 function toggleRamadan(){
   if(!cid()){toast('اختار متدرب الأول');return}
   var B=bothMeals(),days=allDays();
   if(st.ram){
     if(!confirm('الرجوع للوجبات العادية هيرجّع النظام اللي قبل رمضان. تكمل؟'))return;
     var o=st.ram;st.ram=null;st.meals=o.train;st.alt=o.rest;st.days=o.week?[null].concat(o.week):null;
   }else{
     if(!allItems().length){toast('أضف أصناف أو اعمل نظام الأول');return}
     var old={train:JSON.parse(JSON.stringify(days[0])),rest:B.rest?JSON.parse(JSON.stringify(B.rest)):null,week:days.length>1?JSON.parse(JSON.stringify(days.slice(1))):null};
     var train=toRamadan(days[0]),rest=B.rest?toRamadan(B.rest):null,week=days.slice(1).map(toRamadan);
     st.ram=old;st.meals=train;st.alt=rest;st.days=week.length?[null].concat(week):null;
   }
   st.dt='train';st.vi=0;adjBak=null;closePick();render();save();dayUI();ramUI();
   toast(st.ram?'🌙 وضع رمضان: فطار وسناك وسحور بنفس السعرات — ابعت النظام للمتدرب':'رجعت للوجبات العادية')}
 function ramUI(){var b=$('dietRam');if(!b){var a=$('dietDay');if(!a)return;b=document.createElement('button');b.type='button';b.id='dietRam';b.className='btn';b.style.cssText='width:100%;margin:8px 0';b.onclick=toggleRamadan;a.parentNode.insertBefore(b,a)}
   b.textContent=st.ram?'🌙 رمضان شغال — ارجع للوجبات العادية':'🌙 وضع رمضان (فطار وسناك وسحور)'}
 /* أول مرة: علّم الأكل المتاح اللي المتدرب اختاره في رابط التسجيل */
 function intakeFoods(){var c=cl().find(function(x){return x.id===cid()}),t=String(c&&c.intake&&c.intake.foodLikes||''),m=t.match(/المتاح: ([^|]*)/);if(!m)return [];
   return m[1].split('،').map(function(n){n=n.trim();var f=FOODS.filter(function(f){return f.name===n})[0];return f&&okFood(f.id)?{fid:f.id,meal:null}:null}).filter(Boolean)}
 function init(){
  $('dietMeals').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
   if(b.dataset.add!=null)return openPick(+b.dataset.add);
   if(b.dataset.alt){var q=b.dataset.alt.split('-');return openPick(+q[0],+q[1])}
   if(b.dataset.del){var p=b.dataset.del.split('-');st.meals[+p[0]].items.splice(+p[1],1);render();return save()}
   if(b.dataset.adel){var a=b.dataset.adel.split('-');st.meals[+a[0]].items[+a[1]].alts.splice(+a[2],1);render();return save()}
   if(b.dataset.rm!=null){var i=+b.dataset.rm;if(st.meals[i].items.length&&!confirm('حذف وجبة '+st.meals[i].name+' بأصنافها؟'))return;st.meals.splice(i,1);render();return save()}
   if(b.dataset.ren!=null){var j=+b.dataset.ren,n=prompt('اسم الوجبة',st.meals[j].name);if(n&&n.trim()){st.meals[j].name=n.trim();render();save()}}});
  $('dietMeals').addEventListener('input',function(e){var d=e.target.dataset||{},v=parseFloat(e.target.value),qv=isFinite(v)&&v>=0?v:0;
   if(d.q){var p=d.q.split('-');st.meals[+p[0]].items[+p[1]].qty=qv;refresh(+p[0],+p[1]);save()}
   else if(d.aq){var a=d.aq.split('-'),al=st.meals[+a[0]].items[+a[1]].alts[+a[2]];al.qty=qv;var x=calc(al.fid,qv),sp=document.querySelector('[data-ac="'+d.aq+'"]');if(sp)sp.textContent=r0(x.kcal)+' سعر • ب '+r1(x.p)+' • ك '+r1(x.c)+' • د '+r1(x.f);save()}});
  $('fpQ').addEventListener('input',list);
  $('fpCats').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;pc=b.dataset.c||'';[].forEach.call($('fpCats').children,function(x){x.classList.toggle('on',x===b)});list()});
  $('fpList').addEventListener('click',function(e){var r=e.target.closest('[data-f]');if(r)addFood(+r.dataset.f)});
  $('foodPick').addEventListener('click',function(e){if(e.target===$('foodPick'))closePick()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closePick();closeSug();closeShop();closeMine()}});
  $('nutClient').addEventListener('change',load);
   $('shopDt').addEventListener('input',shopRender);$('shopDr').addEventListener('input',shopRender);
   $('shopPick').addEventListener('click',function(e){if(e.target===$('shopPick'))closeShop()});
   $('dietDay').addEventListener('click',function(e){var b=e.target.closest('[data-dt]');if(b)setDt(b.dataset.dt)});
   $('dietCut').addEventListener('input',function(e){var v=parseFloat(e.target.value);st.cut=isFinite(v)?Math.max(0,Math.min(80,v)):0;summary();save()});
   $('sugRows').addEventListener('input',function(e){var d=e.target.dataset||{};if(d.sp!=null){sp[+d.sp]=parseFloat(e.target.value)||0;sugSum()}});
   $('sugPick').addEventListener('click',function(e){if(e.target===$('sugPick'))closeSug()});
  document.addEventListener('nut:calc',function(){summary();label()});
  mineInit();
  load()}
 /*ADJ-START*/
  function stepOf(f){return f.unit==='جرام'?(f.kcal>400?5:10):(/^(بيضة|تمرة|موزة|تفاحة|قطعة|بياضة)$/.test(f.unit)?1:0.5)}
  function adjustDay(meals,tg){
   var its=[];
   meals.forEach(function(m){m.items.forEach(function(it){var f=FM[it.fid];if(!f)return;var s=stepOf(f),q=+it.qty||0;
    its.push({it:it,f:f,s:s,lo:Math.min(q,Math.max(s,q*0.4)),hi:Math.max(q,Math.min(q*2.2,f.unit==='جرام'?(f.kcal>400?60:600):8))})})});
   function err(){var t={kcal:0,p:0,c:0,f:0};its.forEach(function(o){var x=foodCalc(o.f,o.it.qty);t.kcal+=x.kcal;t.p+=x.p;t.c+=x.c;t.f+=x.f});
    function r(a,b,w){return b>0?w*Math.pow((a-b)/b,2):0}
    return r(t.kcal,tg.kcal,2)+r(t.p,tg.protein,3)+r(t.c,tg.carbs,2)+r(t.f,tg.fat,1.5)}
   var cur=err(),guard=400;
   while(guard-->0){var bi=-1,bd=0,bs=0;
    its.forEach(function(o,i){[1,-1].forEach(function(dir){var nq=o.it.qty+dir*o.s;if(nq<o.lo-1e-9||nq>o.hi+1e-9)return;var old=o.it.qty;o.it.qty=nq;var e=err();o.it.qty=old;if(cur-e>bd+1e-12){bd=cur-e;bi=i;bs=dir}})});
    if(bi<0)break;its[bi].it.qty+=bs*its[bi].s;cur-=bd}
   its.forEach(function(o){o.it.qty=Math.round(o.it.qty*100)/100;(o.it.alts||[]).forEach(function(a){var af=FM[a.fid];if(af)a.qty=matchQty(o.it,af)})});
   return cur}
/*ADJ-END*/
  var adjBak=null;
  function undoUI(){var b=$('dietUndo');if(b)b.style.display=(adjBak&&adjBak.dt===st.dt)?'':'none'}
  function runAdjust(){
   var tg=dayTg();if(!tg){toast('احسب هدف المتدرب في الحاسبة الأول');return}
   if(!allItems().length){toast('أضف أصناف الأول أو استخدم اقترح نظام');return}
   var bak={dt:st.dt,json:JSON.stringify(st.meals)},b0=sum(allItems());
   adjustDay(st.meals,tg);closePick();render();save();adjBak=bak;undoUI();
   var a=sum(allItems());toast('اتظبطت: '+r0(a.kcal)+' من '+r0(tg.kcal)+' سعر • ب '+r0(a.p)+' من '+r0(tg.protein)+' (قبل: '+r0(b0.kcal)+')')}
  function undoAdj(){if(!adjBak||adjBak.dt!==st.dt)return;var b=adjBak;if(b.days!==undefined){st.days=b.days?JSON.parse(b.days):null;st.vi=b.vi||0}st.meals=JSON.parse(b.json);pm=null;pi=null;render();save();dayUI();toast('رجّعت النظام زي ما كان')}
  /*SUG-START*/
  var rot=0,sp=[];
  var DEFP={3:[30,40,30],4:[25,15,35,25],5:[25,10,30,10,25],6:[20,10,25,10,25,10]};
  function kindOf(n){n=String(n||'');if(st.ram&&/فطار/.test(n))return 'l';if(/سحور/.test(n))return 'b';if(/فطار|صباح/.test(n))return 'b';if(/سناك|خفيف/.test(n))return 's';if(/عشا/.test(n))return 'd';return 'l'}
  var TPL={
   b:{prot:[73,82,80],carb:[1,18,4],fat:[134,141,90],veg:[[92,1],[93,1]]},
   s:{prot:[80,81,164,82],carb:[114,115,125,18],fat:[134,135,138],veg:[]},
   l:{prot:[30,31,33,53,38,40],carb:[5,8,14,16,13,6],fat:[163,134,90],veg:[[95,100],[92,1]]},
   d:{prot:[64,82,73,30,31],carb:[1,4,16,14],fat:[163,134,141],veg:[[95,100],[93,1]]}};
  function mu(f,k){return foodCalc(f,1)[k]}
  function roundQ(f,q){var s=f.unit==='جرام'?(f.kcal>400?5:10):(/^(بيضة|تمرة|موزة|تفاحة|قطعة|بياضة)$/.test(f.unit)?1:0.5);return Math.round(q/s)*s}
  function capQ(f){return f.unit==='جرام'?500:(f.unit==='بيضة'?5:6)}
  function solveMeal(kind,mi,T){
   var tp=TPL[kind],pick=function(a,role){var l=a.filter(okFood);if(!l.length)l=POOL.filter(function(id){return okFood(id)&&mineRole(FM[id])===role});return FM[l[(rot+mi)%l.length]]},
    pf=pick(tp.prot,'prot'),cf=pick(tp.carb,'carb'),ff=pick(tp.fat,'fat'),
    veg=tp.veg.filter(function(v){return okFood(v[0])}).map(function(v){return {f:FM[v[0]],q:v[1]}});
   if(!pf||!cf)return [];
   var vt={p:0,c:0,f:0};veg.forEach(function(v){var x=foodCalc(v.f,v.q);vt.p+=x.p;vt.c+=x.c;vt.f+=x.f});
   var qp=0,qc=0,i,P=T.p-vt.p,C=T.c-vt.c;
   for(i=0;i<4;i++){
    qc=Math.max(0,(C-foodCalc(pf,qp).c)/(mu(cf,'c')||1));
    qp=Math.max(0,(P-foodCalc(cf,qc).p)/(mu(pf,'p')||1))}
   qp=roundQ(pf,Math.min(qp,capQ(pf)));qc=roundQ(cf,Math.min(qc,capQ(cf)));
   var rf=T.f-vt.f-foodCalc(pf,qp).f-foodCalc(cf,qc).f,qf=0;
   if(ff&&rf>2)qf=roundQ(ff,Math.min(rf/(mu(ff,'f')||1),ff.unit==='جرام'?50:3));
   var out=[];
   if(qp>0)out.push({fid:pf.id,qty:qp,alts:[]});
   if(qc>0)out.push({fid:cf.id,qty:qc,alts:[]});
   veg.forEach(function(v){out.push({fid:v.f.id,qty:v.q,alts:[]})});
   if(qf>0)out.push({fid:ff.id,qty:qf,alts:[]});
   return out}
/*SUG-END*/
  /*MINE-START*/
  /* نظام من أكلي: المدرب يعلّم الأكل، والكود يوزّعه على الوجبات ويحسب الموازين على هدف اليوم */
  function mineRole(f){
   if(f.cat==='خضار')return f.id===112||f.id===113?'fat':'veg';
   if(f.cat==='فاكهة')return 'fruit';
   if(f.p*4/(f.kcal||1)>=0.3||(f.id>=22&&f.id<=29))return 'prot';
   if(f.f*9/(f.kcal||1)>=0.55)return 'fat';
   return f.c*4/(f.kcal||1)>=0.45?'carb':'mix'}
  function mineKinds(f){
   var id=f.id,c=f.cat;
   if(c==='فاكهة')return 'sb';
   if(c==='خضار')return 'ldb';
   if(c==='مكسرات وبذور')return id===141?'bld':'sb';
   if(c==='مكملات')return 'sb';
   if(c==='حلويات ومشروبات')return id===163?'ld':'sb';
   if(c==='أكلات شعبية')return 'ld';
   if(c==='ألبان وبيض وجبن')return id>=89&&id<=91?'bld':'bds';
   if(c==='أسماك وتونة')return id>=64&&id<=71||id===62?'ldb':'ld';
   if(c==='لحوم وطيور')return id===50||id===51?'bd':'ld';
   if(c==='بقوليات')return id===22||id===23||id===29?'bd':(id===28?'s':'ld');
   if(id<=4)return 'bdls';
   if(id===18||id===19||id===165)return 'bs';
   if(id===14||id===16)return 'ldbs';
   if(id===20||id===21)return 'bs';
   return 'ld'}
  function mineBounds(f){
   var u=f.unit,r=mineRole(f),s=stepOf(f),lo,hi,q0;
   if(u==='جرام'){
    if(f.id===18||f.id===19||f.id===165){lo=20;hi=150;q0=50}
    else if(f.kcal>400){lo=10;hi=60;q0=20}
    else if(r==='veg'){lo=50;hi=250;q0=100}
    else if(r==='fruit'){lo=80;hi=400;q0=150}
    else{lo=50;hi=r==='prot'?350:450;q0=150}}
   else if(u==='رغيف'){lo=0.5;hi=3;q0=1}
   else if(u==='ملعقة كبيرة'||u==='ملعقة صغيرة'){lo=0.5;hi=3;q0=1}
   else if(u==='سكوب'){lo=0.5;hi=2;q0=1}
   else if(u==='تمرة'){lo=1;hi=8;q0=3}
   else if(u==='بيضة'||u==='بياضة'){lo=1;hi=u==='بياضة'?8:4;q0=2}
   else if(u==='قطعة'||u==='شريحة'||u==='قرص'){lo=1;hi=6;q0=2}
   else{lo=s<1?0.5:1;hi=3;q0=1}
   return {s:s,lo:lo,hi:hi,q0:q0}}
  function mineAssign(picks,meals){
   var M=meals.map(function(m){return {kind:kindOf(m.name),ids:[]}}),used={};
   function has(m,r){return m.ids.some(function(id){return mineRole(FM[id])===r})}
   function put(m,id){m.ids.push(id);used[id]=(used[id]||0)+1}
   var free=[];
   picks.forEach(function(p){var f=FM[p.fid];if(!f)return;if(p.meal!=null&&M[p.meal])put(M[p.meal],f.id);else free.push(f)});
   function fits(f){var k=mineKinds(f),r=M.filter(function(m){return k.indexOf(m.kind)>-1});return r.length?r:M}
   free.sort(function(a,b){return fits(a).length-fits(b).length});
   free.forEach(function(f){var r=mineRole(f),best=null,bs=1e9;
    fits(f).forEach(function(m){var sc=(has(m,r)?10:0)+m.ids.length+(m.kind==='s'?0.5:0);if(sc<bs){bs=sc;best=m}});
    put(best,f.id)});
   var all=picks.filter(function(p){return p.meal==null&&FM[p.fid]}).map(function(p){return FM[p.fid]});
   function fill(m,roles){
    var c=all.filter(function(f){return roles.indexOf(mineRole(f))>-1&&mineKinds(f).indexOf(m.kind)>-1&&m.ids.indexOf(f.id)<0});
    if(!c.length)return;c.sort(function(a,b){return (used[a.id]||0)-(used[b.id]||0)});put(m,c[0].id)}
   M.forEach(function(m){
    if(m.kind==='s'){if(!m.ids.length)fill(m,['fruit','prot','fat','carb','mix']);return}
    if(!has(m,'prot'))fill(m,['prot']);
    if(!has(m,'carb')&&!has(m,'mix'))fill(m,['carb','mix']);
    if(!m.ids.length)fill(m,['fruit','fat','veg'])});
   return M}
  function mineShares(M){
   var n=M.length,d=DEFP[n],a=M.map(function(m,i){return !m.ids.length?0:(d?d[i]:100/n)}),s=a.reduce(function(x,y){return x+y},0)||1;
   return a.map(function(v){return v/s})}
  function mineSolve(picks,meals,tg){
   var M=mineAssign(picks,meals),sh=mineShares(M),V=[];
   M.forEach(function(m,mi){m.ids.forEach(function(id){var f=FM[id],b=mineBounds(f);V.push({mi:mi,f:f,s:b.s,lo:b.lo,hi:b.hi,q:b.q0,q0:b.q0,u:foodCalc(f,1)})})});
   /* كل معادلة: (المجموع - الهدف) / الهدف، بوزن */
   var E=[];
   function eq(w,goal,coef){if(goal>0)E.push({w:w,a:V.map(function(v){return coef(v)/goal}),b:1})}
   eq(8,tg.kcal,function(v){return v.u.kcal});
   eq(6,tg.protein,function(v){return v.u.p});
   eq(3,tg.carbs,function(v){return v.u.c});
   eq(3,tg.fat,function(v){return v.u.f});
   sh.forEach(function(x,mi){eq(0.6,x*tg.kcal,function(v){return v.mi===mi?v.u.kcal:0})});
   V.forEach(function(v,i){E.push({w:0.03,a:V.map(function(_,j){return i===j?1/v.q0:0}),b:1})});
   var res=E.map(function(e){return e.a.reduce(function(s,c,j){return s+c*V[j].q},0)-e.b});
   function move(i,nq){var d=nq-V[i].q;if(!d)return;V[i].q=nq;E.forEach(function(e,k){res[k]+=e.a[i]*d})}
   for(var it=0;it<600;it++)V.forEach(function(v,i){var g=0,h=0;E.forEach(function(e,k){g+=e.w*e.a[i]*res[k];h+=e.w*e.a[i]*e.a[i]});if(h>0)move(i,Math.min(v.hi,Math.max(v.lo,v.q-g/h)))});
   V.forEach(function(v,i){move(i,Math.min(v.hi,Math.max(v.lo,Math.round(v.q/v.s)*v.s)))});
   function err(){return E.reduce(function(s,e,k){return s+e.w*res[k]*res[k]},0)}
   for(var guard=0;guard<400;guard++){var cur=err(),bi=-1,bq=0;
    V.forEach(function(v,i){var old=v.q;[old+v.s,old-v.s].forEach(function(nq){if(nq<v.lo-1e-9||nq>v.hi+1e-9)return;move(i,nq);var e=err();move(i,old);if(e<cur-1e-12){cur=e;bi=i;bq=nq}})});
    if(bi<0)break;move(bi,bq)}
   return M.map(function(m,mi){return V.filter(function(v){return v.mi===mi}).map(function(v){return {fid:v.f.id,qty:Math.round(v.q*100)/100,alts:[]}})})}
  function mineAdvice(t,tg){
   var out=[],add={p:'زوّد صنف بروتين (فراخ / تونة / بيض / قريش)',c:'زوّد صنف نشويات (أرز / عيش / شوفان / بطاطس)',f:'زوّد مصدر دهون (زيت / طحينة / مكسرات)',kcal:'زوّد أصناف أو وجبة'};
   var less={p:'شيل صنف بروتين أو بدّله بأقل',c:'شيل صنف نشويات أو حلويات',f:'بدّل الأصناف الدسمة (مقلي / جبنة رومي / مكسرات) بأخف',kcal:'قلّل عدد الأصناف أو الوجبات'};
   [['kcal','السعرات','kcal'],['p','البروتين','protein'],['c','الكارب','carbs'],['f','الدهون','fat']].forEach(function(r){
    var g=tg[r[2]],d=t[r[0]]-g;if(!g||Math.abs(d/g)<=(r[0]==='kcal'?0.05:0.1))return;
    out.push(r[1]+(d<0?' ناقص ':' زيادة ')+r0(Math.abs(d))+(r[0]==='kcal'?' سعر':' جم')+' — '+(d<0?add:less)[r[0]]+'.')});
   return out}
  var POOL=[30,31,33,40,53,64,73,82,80,81,22,24,1,4,5,8,14,16,18,13,163,134,135,141,114,115,116,92,93,95];
  /* بديلين لكل صنف: نفس النوع، مناسبين للوجبة، ونفس السعرات تقريبًا. أكل المتدرب المختار ليه أولوية */
  function grp(f){var r=mineRole(f);return r==='mix'?'carb':r}
  function addAlts(meals,picks,subs){
   var missing=[];
   if(subs&&subs.length){
    meals.forEach(function(m,mi){var k=kindOf(m.name),inMeal=m.items.map(function(it){return it.fid});
     m.items.forEach(function(it){var main=FM[it.fid];if(!main)return;var b=calc(it.fid,it.qty),base=Math.max(b.kcal,1);
      it.alts=subs.filter(function(p){var f=FM[p.fid];return f&&okFood(f.id)&&inMeal.indexOf(f.id)<0&&grp(f)===grp(main)&&(p.meal!=null?p.meal===mi:mineKinds(f).indexOf(k)>-1)})
       .map(function(p){var q=matchQty(it,FM[p.fid]),x=calc(p.fid,q),B=mineBounds(FM[p.fid]);
        return {fid:p.fid,qty:q,ok:q<=B.hi*2,d:(Math.abs(x.p-b.p)*4+Math.abs(x.c-b.c)*4+Math.abs(x.f-b.f)*9+Math.abs(x.kcal-b.kcal))/base}})
       .filter(function(a){return a.ok}).sort(function(a,b){return a.d-b.d}).slice(0,3).map(function(a){return {fid:a.fid,qty:a.qty}});
      if(!it.alts.length&&grp(main)!=='veg'&&missing.indexOf(main.name)<0)missing.push(main.name)})});
    return missing}
   var chosen=picks.map(function(p){return p.fid}),pool=chosen.concat(POOL.filter(function(id){return chosen.indexOf(id)<0}));
   meals.forEach(function(m){var k=kindOf(m.name),inMeal=m.items.map(function(it){return it.fid});
    m.items.forEach(function(it){var main=FM[it.fid];if(!main)return;var r=mineRole(main),b=calc(it.fid,it.qty),base=Math.max(b.kcal,1);
     it.alts=pool.filter(function(id){var f=FM[id];return f&&id!==it.fid&&okFood(id)&&inMeal.indexOf(id)<0&&mineRole(f)===r&&mineKinds(f).indexOf(k)>-1})
      .map(function(id){var q=matchQty(it,FM[id]),x=calc(id,q),B=mineBounds(FM[id]);
       return {fid:id,qty:q,ok:q>=B.lo*0.5&&q<=B.hi*1.3,d:(Math.abs(x.p-b.p)*4+Math.abs(x.c-b.c)*4+Math.abs(x.f-b.f)*9+Math.abs(x.kcal-b.kcal))/base*(chosen.indexOf(id)>-1?0.7:1)}})
      .filter(function(a){return a.ok&&a.d<1.2}).sort(function(a,b){return a.d-b.d}).slice(0,2).map(function(a){return {fid:a.fid,qty:a.qty}})})});
   return missing}
  /* 3 أيام مختلفة: كل يوم ياخد جزء من كل نوع بالتناوب. لو الجزء مش كفاية للهدف بيرجع لكل الاختيارات */
  function mineWeek(picks,meals,tg){
   function totals(res){return sum([].concat.apply([],res))}
   var full=mineSolve(picks,meals,tg),base=mineAdvice(totals(full),tg).length,groups={};
   picks.forEach(function(p){if(p.meal!=null)return;var r=mineRole(FM[p.fid]);if(r==='mix')r='carb';(groups[r]=groups[r]||[]).push(p)});
   var days=[],seen={};
   for(var k=0;k<3;k++){
    var sub=picks.filter(function(p){return p.meal!=null});
    Object.keys(groups).forEach(function(r){var g=groups[r],n=g.length,m=Math.max(1,Math.round(n/2));for(var j=0;j<m;j++)sub.push(g[(k*m+j)%n])});
    var res=mineSolve(sub,meals,tg);if(mineAdvice(totals(res),tg).length>base)res=full;
    var key=res.map(function(it){return it.map(function(x){return x.fid}).sort().join(',')}).join('|');
    if(!seen[key]){seen[key]=1;days.push(res)}}
   return days}
  /* يضيف تلقائيًا الأصناف الناقصة: لو بعد الحل لسه بروتين/نشويات/دهون/سعرات ناقصين، بنضيف صنف مناسب من القايمة الجاهزة (غير الممنوع) ونحل تاني */
  function mineAutoFill(picks,meals,tg,skip){
   var P=picks.slice(),added=[],pool=POOL.filter(okFood).filter(function(id){return FM[id]&&(skip||[]).indexOf(id)<0});
   function tot(ps){return sum([].concat.apply([],mineSolve(ps,meals,tg)))}
   function lack(t){var r=[{k:'p',g:tg.protein,v:t.p,role:['prot']},{k:'c',g:tg.carbs,v:t.c,role:['carb','mix']},{k:'f',g:tg.fat,v:t.f,role:['fat']},{k:'kcal',g:tg.kcal,v:t.kcal,role:['carb','mix','fat']}]
    .filter(function(x){return x.g&&(x.g-x.v)/x.g>(x.k==='kcal'?0.07:0.12)}).sort(function(a,b){return (b.g-b.v)/b.g-(a.g-a.v)/a.g});return r[0]}
   function score(t){return ['kcal','protein','carbs','fat'].reduce(function(s,k){var v=k==='kcal'?t.kcal:k==='protein'?t.p:k==='carbs'?t.c:t.f;return s+(tg[k]?Math.abs(v-tg[k])/tg[k]:0)},0)}
   var cur=tot(P);
   for(var i=0;i<4;i++){var L=lack(cur);if(!L)break;
    var have=P.map(function(p){return p.fid}),best=null,bs=score(cur);
    pool.filter(function(id){return have.indexOf(id)<0&&L.role.indexOf(mineRole(FM[id]))>-1}).forEach(function(id){
     var t=tot(P.concat([{fid:id,meal:null,auto:true}])),sc=score(t);if(sc<bs-0.02){bs=sc;best=id}});
    if(best==null)break;P.push({fid:best,meal:null,auto:true});added.push(best);cur=tot(P)}
   return {picks:P,added:added}}
  /*MINE-END*/
  var MKEY='csh_mine_v1',mine=[],mc='';
  function mineRead(){try{return JSON.parse(localStorage.getItem(MKEY)||'{}')||{}}catch(e){return {}}}
  function mineKeep(){var o=mineRead();o[cid()||'_']=mine;try{localStorage.setItem(MKEY,JSON.stringify(o))}catch(e){}}
  function mineSel(lastFid){
   var box=$('mineSel');if(!mine.length){box.innerHTML='';box.classList.remove('has');$('mineGo').textContent='علّم الأكل الأول';return}
   var h=mine.map(function(p,i){var f=FM[p.fid];
    return '<div class="ms'+(lastFid!=null&&p.fid===lastFid?' new':'')+'" data-fid="'+p.fid+'"><span>'+esc(f.name)+'</span><select data-mm="'+i+'" aria-label="الوجبة"><option value="">تلقائي</option>'+st.meals.map(function(m,mi){return '<option value="'+mi+'"'+(p.meal===mi?' selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select><select data-mr="'+i+'" aria-label="أساسي أو بديل"><option value="">أساسي</option><option value="1"'+(p.sub?' selected':'')+'>بديل</option></select><button type="button" data-mx="'+i+'" aria-label="حذف">✕</button></div>'}).join('');
   var keep=box.querySelector('.msb'),top=keep?keep.scrollTop:0;
   box.innerHTML='<div class="msh"><b>✅ الأصناف اللي اخترتها ('+mine.length+')</b><button type="button" data-mclear="1">مسح الكل</button></div><div class="msb">'+h+'</div>';
   box.classList.add('has');
   var body=box.querySelector('.msb');body.scrollTop=top;
   if(lastFid!=null){var n=body.querySelector('.ms.new');if(n)body.scrollTop=n.offsetTop-body.offsetTop-4}
   $('mineGo').textContent='⚡ اعمل النظام ('+mine.length+' صنف)'}
  function mineList(){
   var q=norm($('mineQ').value.trim()),r=FOODS.filter(function(f){return(!mc||f.cat===mc)&&(!q||norm(f.name).indexOf(q)>-1)});
   $('mineList').innerHTML=r.length?r.map(function(f){var on=mine.some(function(p){return p.fid===f.id});
    var no=!okFood(f.id);return '<div class="fr'+(on?' on':'')+(no?' no':'')+'" data-mf="'+f.id+'"><div>'+(on?'✓ ':'')+esc(f.name)+'<small>'+esc(f.cat)+(no?' • ممنوع':'')+'</small></div><b>'+r0(f.kcal)+' سعر/100 جم</b><button type="button" class="bn" data-mb="'+f.id+'" aria-label="'+(no?'اسمح بالصنف':'امنع الصنف')+'">'+(no?'↩︎':'🚫')+'</button></div>'}).join(''):'<div class="empty">مفيش صنف بالاسم ده.</div>';
   var cb=$('mineBanCat'),ids=catIds();cb.style.display=ids.length?'':'none';cb.textContent=ids.length&&ids.every(function(i){return !okFood(i)})?'↩︎ اسمح بالقسم كله':'🚫 امنع القسم كله';
   var nb=banned().length;$('mineBanN').textContent=nb?'ممنوع على المتدرب ده: '+nb+' صنف (مش هيظهر في أي اقتراح).':'اضغط 🚫 على أي صنف ما بيحبوش أو عنده منه حساسية.'}
  function catIds(){return mc?FOODS.filter(function(f){return f.cat===mc}).map(function(f){return f.id}):[]}
  function banIds(ids,on){var b=banned().filter(function(i){return ids.indexOf(i)<0});if(on){b=b.concat(ids);mine=mine.filter(function(p){return ids.indexOf(p.fid)<0});mineKeep()}setBan(b)}
  async function minePull(){
   var id=cid();if(!id){toast('اختار متدرب الأول');return}
   var O=window.cshOnline;if(!O||!O.getFoodPick){toast('الأونلاين مش متاح في الصفحة دي');return}
   toast('بيجيب اختيارات المتدرب…');var r=await O.getFoodPick(id);if(cid()!==id)return;
   if(!r.ok){toast(r.reason==='offline'?'مفيش نت دلوقتي':r.reason==='login'?'سجّل دخول الكابتن الأول':r.reason==='none'||r.reason==='nolink'?'المتدرب لسه ما بعتش اختياراته':'تعذّر جلب الاختيارات');return}
   var no=(r.pick.no||[]).map(Number).filter(function(i){return FM[i]});if(no.length)banIds(no,true);
   var old={};mine.forEach(function(p){old[p.fid]=p});mine=(r.pick.picks||[]).map(Number).filter(okFood).map(function(i){return old[i]||{fid:i,meal:null}});mineKeep();mineSel();mineList();
   toast('اتحمّلت اختياراته بتاريخ '+new Date(r.pick.createdAt).toLocaleDateString('ar-EG-u-nu-latn')+': '+mine.length+' صنف'+(no.length?' • '+no.length+' ممنوع':''))}
  function needTarget(){
   alert('لازم تحسب السعرات الأول: اختار المتدرب واكتب العمر والطول والوزن في الحاسبة اللي فوق.');
   var e=['nutAge','nutHeight','nutWeight'].map($).filter(function(x){return x&&!parseFloat(x.value)})[0]||$('nutAge');
   if(e){e.scrollIntoView({block:'center',behavior:'smooth'});e.focus({preventScroll:true})}}
  function openMine(){
   var tg=dayTg();if(!tg){needTarget();return}
   if(!st.meals.length){toast('أضف وجبة الأول');return}
   var saved=mineRead()[cid()||'_'];if(!saved&&cid())saved=intakeFoods();mine=(Array.isArray(saved)?saved:[]).filter(function(p){return okFood(p.fid)}).map(function(p){return {fid:p.fid,meal:p.meal!=null&&p.meal<st.meals.length?p.meal:null,sub:!!p.sub}});
   mc='';$('mineQ').value='';
   $('mineTg').textContent='الهدف: '+r0(tg.kcal)+' سعر • ب '+r0(tg.protein)+' • ك '+r0(tg.carbs)+' • د '+r0(tg.fat)+' — على '+st.meals.length+' وجبات';
   $('mineCats').innerHTML=['الكل'].concat(FOOD_CATS).map(function(c,i){return '<button type="button" data-c="'+(i?esc(c):'')+'" class="'+(i?'':'on')+'">'+esc(c)+'</button>'}).join('');
   mineSel();mineList();$('minePick').classList.add('open')}
  function closeMine(){var e=$('minePick');if(e)e.classList.remove('open')}
  function runMine(){
   var tg=dayTg();if(!tg){closeMine();return}
   if(!mine.length){toast('علّم الأكل الأول');return}
   var mains=mine.filter(function(p){return !p.sub}),subs=mine.filter(function(p){return p.sub});
   if(!mains.length){toast('لازم صنف أساسي واحد على الأقل');return}
   if(allItems().length&&!confirm('النظام الجديد هيستبدل الأصناف الحالية. تكمل؟'))return;
   var bak={dt:st.dt,json:JSON.stringify(st.meals),days:st.days?JSON.stringify(st.days):null,vi:st.vi},wantWeek=st.dt==='train'&&$('mineWk').checked;
   var af=$('mineAuto')&&$('mineAuto').checked?mineAutoFill(mains,st.meals,tg,subs.map(function(p){return p.fid})):{picks:mains,added:[]},pk=af.picks;
   var list=wantWeek?mineWeek(pk,st.meals,tg):[mineSolve(pk,st.meals,tg)],alts=$('mineAlt').checked;
   var noAlt=[],built=list.map(function(res){var ms=clone(st.meals);ms.forEach(function(m,i){m.items=res[i]});if(alts)addAlts(ms,pk,subs).forEach(function(x){if(noAlt.indexOf(x)<0)noAlt.push(x)});return ms});
   clearWeek();st.meals=built[0];if(built.length>1){st.days=built;st.vi=0}
   closeMine();closePick();render();save();dayUI();adjBak=bak;undoUI();
   var t=sum(allItems()),adv=mineAdvice(t,tg),n=$('mineNote');
   if(adv.length){var nbn=banned().length,left=POOL.filter(okFood).length;
    if(nbn>0&&left<POOL.length*0.6)adv.push('⚠️ عندك '+nbn+' صنف ممنوع، فاختيارات الاقتراح التلقائي قلّت ('+left+' من '+POOL.length+') ومش قادر يغطي الهدف كله. فكّ منع صنف أو اتنين، أو ضيف أصناف بإيدك من القايمة.')}
   if(alts&&subs.length&&noAlt.length)adv.push('مفيش بديل مناسب من اختياراتك لـ: '+noAlt.join('، ')+' — علّم صنف من نفس النوع «بديل».');
   if(wantWeek&&built.length<2)adv.push('اختياراتك مش كفاية لأيام مختلفة — علّم صنفين على الأقل من البروتين والنشويات.');
   var au=af.added.length?'<b>🤖 اتضاف تلقائيًا (كانوا ناقصين):</b> '+af.added.map(function(i){return esc(FM[i].name)}).join('، ')+'<br>':'';
   n.innerHTML=(au||adv.length)?au+(adv.length?'<b>ملاحظات على اختياراتك:</b><br>'+adv.map(esc).join('<br>'):''):'';n.style.display=n.innerHTML?'':'none';
   toast((af.added.length?'ضفت '+af.added.length+' صنف ناقص تلقائي • ':'')+(built.length>1?'اتعملت '+built.length+' أيام — ':'اتعمل النظام: ')+r0(t.kcal)+' من '+r0(tg.kcal)+' سعر • ب '+r0(t.p)+' من '+r0(tg.protein))}
  /* لوحة «اختياراتك»: كل صنف اخترناه واتحط فين وكام، أو إنه ما اتحطش */
  function mineUsedUI(){
   var el=$('mineUsed'),n=$('mineNote');if(!n)return;
   if(!el){el=document.createElement('div');el.id='mineUsed';el.className='dstat';el.style.cssText='font-size:13px;line-height:1.9;margin-top:8px';n.insertAdjacentElement('afterend',el)}
   var saved=mineRead()[cid()||'_'];
   if(!Array.isArray(saved)||!saved.length||!allItems().length){el.style.display='none';return}
   var days=st.days?st.days.map(function(d,i){return i===st.vi?st.meals:d}).filter(Boolean):[st.meals],D=days.length,use=0,rows=[];
   saved.forEach(function(p){var f=FM[p.fid];if(!f)return;
    var hit=[],alt=0,inDays=0;
    days.forEach(function(ms,di){var found=false;ms.forEach(function(m){m.items.forEach(function(it){
     if(it.fid===p.fid){found=true;if(di===0)hit.push(m.name+': '+r0(it.qty)+' '+unitTxt(f))}
     else if((it.alts||[]).some(function(a){return a.fid===p.fid})){found=true;if(di===0)alt++}})});if(found)inDays++});
    if(inDays)use++;
    var line=hit.length?'✅ '+esc(f.name)+' — '+esc(hit.join('، '))+(D>1?' <small>('+inDays+' من '+D+' أيام)</small>':''):
     inDays?'🔁 '+esc(f.name)+' — ظاهر كبديل'+(D>1?' <small>('+inDays+' من '+D+' أيام)</small>':''):
     '⚠️ '+esc(f.name)+' — ما اتحطش في النظام (الهدف اتغطى بأصناف تانية) — ضيفه بزرار + في الوجبة لو عاوزه';
    rows.push(line)});
   el.innerHTML='<details open><summary style="cursor:pointer;font-weight:800">📋 اختياراتك ('+rows.length+' صنف) — مستخدم '+use+' • غير مستخدم '+(rows.length-use)+'</summary>'+rows.join('<br>')+'</details>';
   el.style.display=''}
  var _render0=render;render=function(){var x=_render0.apply(this,arguments);try{mineUsedUI()}catch(e){}return x};
  function mineInit(){
   $('mineQ').addEventListener('input',mineList);
   $('mineCats').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;mc=b.dataset.c||'';[].forEach.call($('mineCats').children,function(x){x.classList.toggle('on',x===b)});mineList()});
   $('mineBanCat').addEventListener('click',function(){var ids=catIds();banIds(ids,!ids.every(function(i){return !okFood(i)}));mineSel();mineList()});
   $('minePull').addEventListener('click',minePull);
   $('mineList').addEventListener('click',function(e){var x=e.target.closest('[data-mb]');if(x){var bid=+x.dataset.mb;banIds([bid],okFood(bid));mineSel();mineList();return}var r=e.target.closest('[data-mf]');if(r&&!okFood(+r.dataset.mf)){toast('الصنف ممنوع — اضغط ↩︎ لو عاوز ترجّعه');return}if(!r)return;var id=+r.dataset.mf,i=mine.findIndex(function(p){return p.fid===id});
    if(i<0)mine.push({fid:id,meal:null});else mine.splice(i,1);mineKeep();mineSel(i<0?id:null);mineList()});
   $('mineSel').addEventListener('click',function(e){if(e.target.closest('[data-mclear]')){if(mine.length&&confirm('تمسح كل الأصناف المختارة؟')){mine=[];mineKeep();mineSel();mineList()}return}var b=e.target.closest('[data-mx]');if(!b)return;mine.splice(+b.dataset.mx,1);mineKeep();mineSel();mineList()});
   $('mineSel').addEventListener('change',function(e){var k=e.target.dataset.mr;if(k!=null){mine[+k].sub=!!e.target.value;mineKeep();return}var i=e.target.dataset.mm;if(i==null)return;mine[+i].meal=e.target.value===''?null:+e.target.value;mineKeep()});
   $('minePick').addEventListener('click',function(e){if(e.target===$('minePick'))closeMine()});
   $('dietVar').addEventListener('click',function(e){var b=e.target.closest('[data-var]');if(!b)return;if(b.dataset.var==='x')dropWeek();else setVar(+b.dataset.var)});
   $('nutClient').addEventListener('change',function(){$('mineNote').style.display='none'})}
  function spTotal(){return sp.reduce(function(a,b){return a+(+b||0)},0)}
  function sugSum(){var s=spTotal(),e=$('sugTot');if(!e)return;e.textContent='المجموع: '+r0(s)+'٪'+(Math.round(s)===100?' ✓':' — هيتظبط تلقائيًا على 100٪')}
  function sugRows(){var h='';st.meals.forEach(function(m,i){h+='<div class="sgr"><span>'+esc(m.name)+'</span><input class="dq" type="number" min="0" max="100" step="5" inputmode="decimal" value="'+sp[i]+'" data-sp="'+i+'"><span>٪</span></div>'});$('sugRows').innerHTML=h;sugSum()}
  function openSug(){
   var tg=dayTg();if(!tg){toast('احسب هدف المتدرب في الحاسبة الأول');return}
   if(!st.meals.length){toast('أضف وجبة الأول');return}
   var n=st.meals.length,d=DEFP[n];sp=st.meals.map(function(m,i){return d?d[i]:Math.round(100/n)});
   sugRows();$('sugPick').classList.add('open')}
  function closeSug(){var e=$('sugPick');if(e)e.classList.remove('open')}
  function runSug(){
   var tg=dayTg();if(!tg){closeSug();return}
   var tot=spTotal();if(!(tot>0)){toast('اكتب نسب الوجبات');return}
   if(allItems().length&&!confirm('الاقتراح هيستبدل الأصناف الحالية في كل الوجبات. تكمل؟'))return;
   rot++;
   st.meals.forEach(function(m,i){var sh=(+sp[i]||0)/tot;m.items=sh>0?solveMeal(kindOf(m.name),i,{p:tg.protein*sh,c:tg.carbs*sh,f:tg.fat*sh}):[]});
   addAlts(st.meals,[]);
   closeSug();render();save();
   var t=sum(allItems());toast('اتولّد النظام: '+r0(t.kcal)+' من '+r0(tg.kcal)+' سعر — راجع الباقي/الزيادة وعدّل')}
  /*PDF-START*/
  function pdfNum(n){return Math.round(n).toLocaleString('en-US')}
  function pdfBar(t){var p=t.p*4,c=t.c*4,f=t.f*9,s=p+c+f||1,pp=Math.round(p/s*100),cp=Math.round(c/s*100),fp=Math.max(0,100-pp-cp);
   return '<div class="ds-bar"><i style="width:'+(p/s*100)+'%;background:#593e23"></i><i style="width:'+(c/s*100)+'%;background:#f2a45c"></i><i style="width:'+(f/s*100)+'%;background:#ddb55e"></i></div>'
    +'<div class="ds-leg"><span><i style="background:#593e23"></i>بروتين '+pp+'٪</span><span><i style="background:#f2a45c"></i>كارب '+cp+'٪</span><span><i style="background:#ddb55e"></i>دهون '+fp+'٪</span></div>'}
  function pdfKpi(t,tg){var R=[['سعرات','kcal','kcal'],['بروتين (جم)','p','protein'],['كارب (جم)','c','carbs'],['دهون (جم)','f','fat']];
   return '<div class="ds-kpi">'+R.map(function(r){return '<div><span>'+r[0]+'</span><b>'+pdfNum(t[r[1]])+'</b>'+(tg?'<small>الهدف: '+pdfNum(tg[r[2]])+'</small>':'')+'</div>'}).join('')+'</div>'}
  function pdfMeal(m){
   var rows=m.items.map(function(it,i){
    var alts=(it.alts||[]).map(function(a){return '<em>أو: '+esc(a.n)+' — '+a.q+' '+esc(a.u)+' • '+a.k+' سعر</em>'}).join('');
    return '<tr><td class="n">'+(i+1)+'</td><td class="ex"><b>'+esc(it.n)+'</b>'+alts+'</td><td class="qt">'+it.q+' '+esc(it.u)+(it.u!=='جم'&&it.g?'<small>≈ '+it.g+' جم</small>':'')+'</td><td class="nu">'+it.k+'</td><td class="nu">'+it.p+'</td><td class="nu">'+it.c+'</td><td class="nu">'+it.f+'</td><td class="w"></td></tr>'}).join('');
   var T=m.total||{k:0,p:0,c:0,f:0};
   return '<section class="ps-day"><div class="ps-dh"><span>'+esc(m.name)+'</span><small>'+T.k+' سعر • ب '+T.p+' • ك '+T.c+' • د '+T.f+'</small></div>'
    +'<table class="dt"><thead><tr><th>#</th><th>الصنف</th><th>الكمية</th><th>سعرات</th><th>بروتين</th><th>كارب</th><th>دهون</th><th>✓</th></tr></thead><tbody>'+rows+'</tbody></table></section>'}
  function dietSheetHtml(o){
   var multi=o.days.length>1,isRest=o.days.some(function(x){return x.label==='يوم الراحة'});
   var kc=o.days.map(function(x){return pdfNum(x.tg?x.tg.kcal:x.tot.kcal)});
   var info=[['المتدرب',o.client],['الهدف',o.goal],['السعرات اليومية',multi&&isRest?'تمرين '+kc[0]+' • راحة '+kc[kc.length-1]:kc[0]+' سعر'],['الوجبات',o.days[0].meals.length+' وجبات'],['التاريخ',o.date]].filter(function(i){return i[1]})
    .map(function(i){return '<div><span>'+esc(i[0])+'</span>'+esc(i[1])+'</div>'}).join('');
   var R=function(h){return '<div class="ps-tr dtr"><div class="ps-tc">'+h+'</div></div>'},rows=[];
   rows.push('<div class="ps-head"><img class="ps-logo" src="../assets/logo/logo-mark.png" alt="CS"><div class="ps-bt"><b>COACH SHSHTAWY</b><small>'+(o.coach&&o.coach!=='Coach Shshtawy'?esc(o.coach)+' • ':'')+'Train Smart .. Get Stronger</small></div><div class="ps-title">'+esc(o.title)+'</div></div><div class="ps-info">'+info+'</div>');
   o.days.forEach(function(x,di){
    var head='<div class="ds-day'+(di>0?' ds-np':'')+'"><div class="ds-head">'+(multi?'<div class="ds-ban"><b>'+esc(x.label)+'</b>'+(x.tg?'<small>الهدف: '+pdfNum(x.tg.kcal)+' سعر • ب '+pdfNum(x.tg.protein)+' • ك '+pdfNum(x.tg.carbs)+' • د '+pdfNum(x.tg.fat)+'</small>':'')+'</div>':'')+pdfKpi(x.tot,x.tg)+pdfBar(x.tot)+'</div></div>';
    x.meals.forEach(function(m,mi){rows.push(mi===0?head+pdfMeal(m):pdfMeal(m))})});
   rows.push('<div class="ps-legend">القيم تقديرية. الكميات بالجرام للأصناف المطبوخة بعد التسوية. <b>أو:</b> بديل بنفس السعرات تقريبًا. علّم ✓ على كل وجبة بعد ما تاكلها. لو عندك مرض مزمن أو حمل راجع دكتور قبل ما تطبّق النظام.</div>');
   var wa=String(o.wa||'').replace(/\D/g,'');
   return '<div class="ps-bg"></div><div class="ps-page"><div class="ps-th"><i class="ps-sp"></i></div><div class="ps-tf"><i class="ps-sp2"></i></div><div class="ps-tb">'+rows.map(R).join('')+'</div></div>'
    +'<div class="ps-foot">COACH SHSHTAWY • Train Smart .. Get Stronger • <a class="ps-ig" href="https://www.instagram.com/coach_shshtawy" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg>@coach_shshtawy</a> <a href="https://www.tiktok.com/@coach_shshtawy" target="_blank" rel="noopener noreferrer" aria-label="تيك توك"><svg viewBox="0 0 24 24"><path d="M15 4c.3 2.1 1.6 3.5 3.8 3.8v2.4c-1.4.1-2.7-.3-3.9-1.1v5.6a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .9.1v2.5a2.7 2.7 0 1 0 1.9 2.6V4H15z"/></svg>TikTok</a>'
    +(wa.length>=8?' • <a class="ps-ig" href="https://wa.me/'+wa+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6L3 21z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 8.5z"/></svg>WhatsApp</a>':'')+'</div>'}
/*PDF-END*/
  function printDiet(){
   var B=bothMeals(),tg=curTg(),tm=B.train?buildMeals(B.train):[],rm=B.rest?buildMeals(B.rest):[];
   if(!tm.length&&!rm.length){toast('النظام فاضي — أضف أصناف الأول');return}
   function rawTot(ms){return sum([].concat.apply([],ms.map(function(m){return m.items})))}
   var days=[];
   var D=allDays();
   D.forEach(function(ms,i){var bm=buildMeals(ms);if(bm.length)days.push({label:D.length>1?'يوم التمرين — '+DAYN[i]:'يوم التمرين',tg:tg,meals:bm,tot:rawTot(ms)})});
   if(rm.length)days.push({label:'يوم الراحة',tg:tg?restTg(tg):null,meals:rm,tot:rawTot(B.rest)});
   if(days.length===1)days[0].label=days[0].label;
   var prof={};try{prof=JSON.parse(localStorage.getItem('csh_coach_profile_v1')||'{}')||{}}catch(e){}
   var goal=tg&&tg.goal?{cut:'تخسيس',keep:'ثبات الوزن',bulk:'زيادة الكتلة'}[tg.goal]:'';
   var o={title:'النظام الغذائي',client:cid()?who():'',goal:goal||'',coach:prof.name||'Coach Shshtawy',wa:window.CSH_WA,
    date:new Date().toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'}),days:days};
   doPrint(dietSheetHtml(o),'COACH SHSHTAWY - النظام الغذائي'+(o.client?' - '+o.client:''))}
  /*SHOP-START*/
  function shopQty(o){var f=o.f;
   function w(g){g=Math.round(g/10)*10;return g>=1000?(+(g/1000).toFixed(2))+' كجم':g+' جم'}
   if(f.unit==='جرام')return w(o.q);
   var n=Math.ceil(o.q*2-1e-9)/2;return n+' '+f.unit+(o.g?' (≈ '+w(o.g)+')':'')}
  function shopList(B,dT,dR){
   var tot={};
   function add(ms,mult){if(!ms||!(mult>0))return;ms.forEach(function(m){m.items.forEach(function(it){var f=FM[it.fid];if(!f)return;var o=tot[it.fid]||(tot[it.fid]={f:f,q:0,g:0});o.q+=it.qty*mult;o.g+=foodCalc(f,it.qty).grams*mult})})}
   var D=allDays();D.forEach(function(ms){add(ms,dT/D.length)});add(B.rest,dR);
   var cats={},CC=(typeof FOOD_CATS!=='undefined'?FOOD_CATS:[]);
   Object.keys(tot).forEach(function(k){var o=tot[k];(cats[o.f.cat]=cats[o.f.cat]||[]).push(o)});
   return CC.filter(function(c){return cats[c]}).concat(Object.keys(cats).filter(function(c){return CC.indexOf(c)<0})).map(function(c){
    return {cat:c,items:cats[c].sort(function(a,b){return a.f.name<b.f.name?-1:1}).map(function(o){return {n:o.f.name,q:shopQty(o)}})}})}
  function shopSheetHtml(o){
   var info=[['المتدرب',o.client],['المدة',o.period],['الأصناف',o.count+' صنف'],['التاريخ',o.date]].filter(function(i){return i[1]})
    .map(function(i){return '<div><span>'+esc(i[0])+'</span>'+esc(i[1])+'</div>'}).join('');
   var R=function(h){return '<div class="ps-tr dtr"><div class="ps-tc">'+h+'</div></div>'},rows=[];
   rows.push('<div class="ps-head"><img class="ps-logo" src="../assets/logo/logo-mark.png" alt="CS"><div class="ps-bt"><b>COACH SHSHTAWY</b><small>'+(o.coach&&o.coach!=='Coach Shshtawy'?esc(o.coach)+' • ':'')+'Train Smart .. Get Stronger</small></div><div class="ps-title">'+esc(o.title)+'</div></div><div class="ps-info">'+info+'</div>');
   o.cats.forEach(function(c){rows.push('<section class="ps-day"><div class="ps-dh"><span>'+esc(c.cat)+'</span><small>'+c.items.length+' صنف</small></div><table class="dt"><thead><tr><th>#</th><th>الصنف</th><th>الكمية</th><th>✓</th></tr></thead><tbody>'
    +c.items.map(function(it,i){return '<tr><td class="n">'+(i+1)+'</td><td class="ex"><b>'+esc(it.n)+'</b></td><td class="sq">'+esc(it.q)+'</td><td class="w"></td></tr>'}).join('')+'</tbody></table></section>')});
   rows.push('<div class="ps-legend">الكميات تقريبية للمدة المحددة وحسب نظامك الأساسي (من غير البدائل). الأصناف المطبوخة كميتها بعد التسوية، فاشتريها خام بزيادة بسيطة.</div>');
   var wa=String(o.wa||'').replace(/\D/g,'');
   return '<div class="ps-bg"></div><div class="ps-page"><div class="ps-th"><i class="ps-sp"></i></div><div class="ps-tf"><i class="ps-sp2"></i></div><div class="ps-tb">'+rows.map(R).join('')+'</div></div>'
    +'<div class="ps-foot">COACH SHSHTAWY • Train Smart .. Get Stronger • <a class="ps-ig" href="https://www.instagram.com/coach_shshtawy" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg>@coach_shshtawy</a> <a href="https://www.tiktok.com/@coach_shshtawy" target="_blank" rel="noopener noreferrer" aria-label="تيك توك"><svg viewBox="0 0 24 24"><path d="M15 4c.3 2.1 1.6 3.5 3.8 3.8v2.4c-1.4.1-2.7-.3-3.9-1.1v5.6a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .9.1v2.5a2.7 2.7 0 1 0 1.9 2.6V4H15z"/></svg>TikTok</a>'
    +(wa.length>=8?' • <a class="ps-ig" href="https://wa.me/'+wa+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6L3 21z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 8.5z"/></svg>WhatsApp</a>':'')+'</div>'}
/*SHOP-END*/
  function shopDays(){var B=bothMeals(),has=!!(B.rest&&B.rest.some(function(m){return m.items.length}));
   var dT=Math.max(0,Math.min(7,parseInt($('shopDt').value,10)||0)),dR=has?Math.max(0,Math.min(7,parseInt($('shopDr').value,10)||0)):0;
   return {B:B,has:has,dT:dT,dR:dR}}
  function shopData(){var s=shopDays();return {s:s,cats:shopList(s.B,s.dT,s.dR)}}
  function shopTxt(x){var L=[];L.push('*قايمة المشتريات'+(cid()?' — '+who():'')+'*');L.push('(لمدة '+(x.s.dT+x.s.dR)+' أيام)');
   x.cats.forEach(function(c){L.push('','*'+c.cat+'*');c.items.forEach(function(it){L.push('- '+it.n+': '+it.q)})});return L.join('\n')}
  function shopRender(){var x=shopData(),el=$('shopOut');
   if(!x.cats.length){el.textContent='مفيش أصناف — أضف أكل للنظام أو زوّد عدد الأيام.';return}
   el.textContent=x.cats.map(function(c){return c.cat+'\n'+c.items.map(function(it){return '  • '+it.n+': '+it.q}).join('\n')}).join('\n\n')}
  function openShop(){
   var B=bothMeals(),any=[B.train,B.rest].some(function(ms){return ms&&ms.some(function(m){return m.items.length})});
   if(!any){toast('النظام فاضي — أضف أصناف الأول');return}
   var has=!!(B.rest&&B.rest.some(function(m){return m.items.length}));
   $('shopRestRow').style.display=has?'':'none';$('shopDtL').textContent=has?'أيام التمرين في الأسبوع':'عدد الأيام';
   $('shopDt').value=has?4:7;$('shopDr').value=3;shopRender();$('shopPick').classList.add('open')}
  function closeShop(){var e=$('shopPick');if(e)e.classList.remove('open')}
  /* الطباعة بقت في مكان واحد: window.cshPrintSheet في js/data-safety-v7.js (نفس الورقة ونفس التنضيف) */
  function doPrint(html,title){return window.cshPrintSheet(html,title,'ds-pg')}
  function shopPdf(){
   var x=shopData();if(!x.cats.length){toast('مفيش أصناف للطباعة');return}
   var prof={};try{prof=JSON.parse(localStorage.getItem('csh_coach_profile_v1')||'{}')||{}}catch(e){}
   var n=0;x.cats.forEach(function(c){n+=c.items.length});
   var o={title:'قايمة المشتريات',client:cid()?who():'',period:(x.s.dT+x.s.dR)+' أيام',count:n,coach:prof.name||'Coach Shshtawy',wa:window.CSH_WA,cats:x.cats,
    date:new Date().toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'})};
   closeShop();doPrint(shopSheetHtml(o),'COACH SHSHTAWY - قايمة المشتريات'+(o.client?' - '+o.client:''))}
  function shopCopy(){var x=shopData();if(!x.cats.length){toast('مفيش أصناف للنسخ');return}
   var txt=shopTxt(x);
   if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){toast('تم نسخ القايمة')},function(){toast('تعذّر النسخ')});else toast('تعذّر النسخ')}
  /* ===== الأنظمة الجاهزة (CSH_PLANS من diet-plans.js): بتتحوّل لوجبات المتدرب بنفس شكل الأصناف والبدائل ===== */
  var FNAME={};FOODS.forEach(function(f){FNAME[f.name]=f});
  function planItems(p){return p.meals.map(function(m){return {id:uid(),name:m.name,items:m.items.filter(function(it){return FNAME[it.n]}).map(function(it){return {fid:FNAME[it.n].id,qty:+it.q,alts:(it.alts||[]).filter(function(a){return FNAME[a.n]}).map(function(a){return {fid:FNAME[a.n].id,qty:+a.q}})}})}})}
  function noBanned(ms){ms.forEach(function(m){m.items=m.items.map(function(it){var alts=(it.alts||[]).filter(function(a){return okFood(a.fid)});
    if(okFood(it.fid)){it.alts=alts;return it}var a=alts.shift();return a?{fid:a.fid,qty:a.qty,alts:alts}:null}).filter(Boolean)});return ms}
  function plansUI(){var el=$('planList');if(!el)return;var P=window.CSH_PLANS;
   if(!Array.isArray(P)||!P.length){el.innerHTML='<div class="empty">ملف الأنظمة الجاهزة (diet-plans.js) مش متحمّل.</div>';return}
   el.innerHTML=P.map(function(p){var t=p.target||{};return '<button type="button" class="pl" data-plan="'+esc(p.id)+'"><b>'+esc(p.name)+'</b><small>'+esc(p.goal||'')+' • بروتين '+r0(t.protein||0)+' • كارب '+r0(t.carbs||0)+' • دهون '+r0(t.fat||0)+'</small><small>'+esc(p.desc||'')+'</small></button>'}).join('')}
  function openPlans(){if(!cid()){toast('اختار متدرب الأول');return}plansUI();var e=$('planPick');if(e)e.classList.add('open')}
  function closePlans(){var e=$('planPick');if(e)e.classList.remove('open')}
  function usePlan(id){var p=(window.CSH_PLANS||[]).find(function(x){return x.id===id});if(!p)return;
   if(allItems().length&&!confirm('الوجبات الحالية هتتستبدل بـ '+p.name+'. تكمّل؟'))return;
   clearWeek();st.meals=noBanned(planItems(p));st.planTg=p.target?{kcal:p.target.kcal,protein:p.target.protein,carbs:p.target.carbs,fat:p.target.fat,goal:p.goal||''}:null;
   pm=null;pi=null;render();save();dayUI();closePlans();toast('اتحمّل '+p.name+' — عدّل وابعته للمتدرب')}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-plan]');if(b)usePlan(b.dataset.plan)});
  window.CSH_DIET={
  mine:openMine,closeMine:closeMine,runMine:runMine,
  plans:openPlans,closePlans:closePlans,
  addMeal:function(){var n=prompt('اسم الوجبة','وجبة '+(st.meals.length+1));if(n&&n.trim()){st.meals.push({id:uid(),name:n.trim(),items:[]});render();save()}},
  reset:function(){if(!confirm('مسح وجبات '+(st.dt==='rest'?'يوم الراحة':'يوم التمرين')+' والرجوع للوجبات الافتراضية؟'))return;clearWeek();st.meals=fresh();render();save()},
  payloadFor:payloadFor,wasSent:wasSent,pending:pending,markSent:markSent,
  copy:copyTxt,send:send,closePick:closePick,load:load,suggest:openSug,pdf:printDiet,adjust:runAdjust,undoAdj:undoAdj,shop:openShop,closeShop:closeShop,shopCopy:shopCopy,shopPdf:shopPdf,closeSug:closeSug,runSug:runSug};
 var _g=window.go;if(typeof _g==='function'&&!_g.__cd){window.go=function(p){var r=_g.apply(this,arguments);if(p==='nutrition')setTimeout(load,0);return r};window.go.__cd=1;}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
