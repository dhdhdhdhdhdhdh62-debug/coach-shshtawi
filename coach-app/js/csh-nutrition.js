/* حاسبة التغذية: Mifflin-St Jeor (أو Katch-McArdle لو نسبة الدهون معروفة) + ماكروز + معدل كجم/أسبوع + مراجعة أسبوعية + حفظ تلقائي. بتتخزن في csh_nutrition_v1 مفتاحها clientId */
(function(){
 var KEY='csh_nutrition_v1',$=function(i){return document.getElementById(i)},last=null,loading=false,saveT=0;
 var DEF_ADJ={cut:-500,keep:0,bulk:300},KCAL_KG=7700,ADJ_MAX=1500;
 function rd(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return {}}}
 function wr(o){try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}}
 function jg(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
 function num(id){var v=parseFloat($(id).value);return isFinite(v)?v:0}
 function fmt(n){return Math.round(n).toLocaleString('en-US')}
 function clients(){return jg('csh_clients_v1',[])}
 function ymdL(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function dayN(s){return Date.parse(String(s).slice(0,10)+'T00:00:00Z')/864e5}
 function sgn(r){return (r>0.004?'+':(r<-0.004?'−':''))+Math.abs(r).toFixed(2)+' كجم/أسبوع'}
 function bmrOf(w,h,age,sex,bf){if(bf>=3&&bf<=60)return 370+21.6*(w*(1-bf/100));return 10*w+6.25*h-5*age+(sex==='m'?5:-161)}
 function weights(cid){var by={};jg('csh_measurements_v1',[]).forEach(function(x){var w=parseFloat(x.weight);if(x.clientId===cid&&w>0&&isFinite(w)&&/^\d{4}-\d{2}-\d{2}/.test(String(x.date)))by[String(x.date).slice(0,10)]=w});
  return Object.keys(by).sort().map(function(d){return {d:d,w:by[d]}})}
 function adherence(id){
  var from=new Date();from.setDate(from.getDate()-6);var f=ymdL(from),by={};
  jg('csh_habits_v1',[]).forEach(function(x){if(x.clientId!==id||!x.food||String(x.date)<f)return;var o=by[x.date];if(!o||(x.at||0)>(o.at||0))by[x.date]=x});
  var ks=Object.keys(by),sc=0;ks.forEach(function(k){sc+=({good:1,mid:0.5,bad:0})[by[k].food]||0});
  return {days:ks.length,pct:ks.length?Math.round(sc/ks.length*100):null}}
 function fillClients(){
  var el=$('nutClient');if(!el)return;var prev=el.value;
  el.innerHTML='<option value="">بدون متدرب (حساب سريع)</option>'+clients().map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>'}).join('');
  if(clients().some(function(c){return c.id===prev}))el.value=prev}
 function pick(){
  var id=$('nutClient').value,c=clients().find(function(x){return x.id===id}),wn=$('nutWNote');
  if(!c){if(wn)wn.textContent='';calc();review();return}
  var st=rd()[id]||{},ws=weights(id),lw=ws.length?ws[ws.length-1]:null,g=(jg('csh_goals_v1',{})||{})[id]||{};
  loading=true;
  try{
   $('nutAge').value=c.age||'';$('nutHeight').value=c.height||'';
   $('nutWeight').value=lw?lw.w:(c.weight||'');
   if(wn)wn.textContent=lw?'الوزن مسحوب من آخر قياس متسجل ('+lw.d+').':(c.weight?'الوزن من ملف المتدرب — مفيش قياسات متسجلة لسه.':'');
   $('nutSex').value=st.sex||'m';$('nutAct').value=st.act||'1.55';$('nutGoal').value=st.goal||'keep';
   $('nutAdj').value=st.adjK!=null?st.adjK:(st.kcal&&st.tdee?Math.round(st.kcal-st.tdee):DEF_ADJ[$('nutGoal').value]);
   $('nutProt').value=st.protPerKg||2;$('nutFat').value=st.fatPct||25;
   $('nutBF').value=st.bf||'';$('nutPBase').value=st.pBase||'a';
   $('nutTargetW').value=st.targetW||parseFloat(g.target)||'';
   calc()
  }finally{loading=false}
  review()}
 function goalChanged(){$('nutAdj').value=DEF_ADJ[$('nutGoal').value];calc()}
 function rateChanged(){
  var age=num('nutAge'),h=num('nutHeight'),w=num('nutWeight');if(!age||!h||!w)return;
  var t=bmrOf(w,h,age,$('nutSex').value,num('nutBF'))*num('nutAct'),r=parseFloat($('nutRate').value);
  if(!t||!isFinite(r))return;
  $('nutAdj').value=Math.max(-ADJ_MAX,Math.min(ADJ_MAX,Math.round(r*KCAL_KG/7)));calc(true)}
 function calc(fromRate){
  fromRate=fromRate===true;
  var sex=$('nutSex').value,age=num('nutAge'),h=num('nutHeight'),w=num('nutWeight'),act=num('nutAct'),adjK=num('nutAdj'),pk=num('nutProt'),fp=num('nutFat'),bf=num('nutBF'),base=$('nutPBase').value,tw=num('nutTargetW'),box=$('nutResult');
  if(!age||!h||!w){last=null;document.dispatchEvent(new Event('nut:calc'));box.innerHTML='<div class="empty">اكتب العمر والطول والوزن عشان تظهر النتيجة.</div>';return}
  var useK=bf>=3&&bf<=60,lbm=useK?w*(1-bf/100):0,bmr=bmrOf(w,h,age,sex,bf),tdee=bmr*act,kcal=Math.max(0,tdee+adjK),adj=Math.round(adjK/tdee*1000)/10,warn=[],note=[];
  var bmi=w/Math.pow(h/100,2),ideal=25*Math.pow(h/100,2),ref=w,refName='الوزن الفعلي';
  if(base==='l'){if(useK){ref=lbm;refName='الكتلة الخالية';note.push('على الكتلة الخالية المعتاد 2٫2–2٫6 جم/كجم.')}else warn.push('اكتب نسبة الدهون عشان تتحسب الكتلة الخالية — البروتين اتحسب على الوزن الفعلي.')}
  else if(base==='j'){if(w>ideal){ref=ideal+0.25*(w-ideal);refName='الوزن المعدّل'}}
  else if(bmi>=30)note.push('وزن المتدرب زايد (BMI ≈ '+Math.round(bmi)+') — فكّر تحسب البروتين على "وزن معدّل" أو "كتلة خالية".');
  var p=pk*ref,f=kcal*fp/100/9,pk4=p*4,fk=f*9,ck=kcal-pk4-fk,c=ck/4;
  if(c<0){warn.push('البروتين والدهون أكبر من السعرات المستهدفة — قلّل أحدهم.');c=0;ck=0}
  if(kcal<bmr)warn.push('السعرات المستهدفة أقل من معدل الحرق الأساسي — راجع نسبة التخسيس.');
  if(kcal<(sex==='m'?1500:1200))warn.push('السعرات أقل من الحد الأدنى المعتاد ('+(sex==='m'?'1500':'1200')+') — غالبًا مش مناسب بدون إشراف.');
  if(age<18)warn.push('المتدرب أقل من 18 سنة — ما تعملش عجز سعرات حاد، والأفضل مراجعة دكتور أو أخصائي تغذية.');
  if(f/w<0.6)warn.push('الدهون أقل من 0٫6 جم/كجم — ممكن تأثر على الهرمونات والامتصاص، زوّد نسبة الدهون.');
  if(pk>3)warn.push('البروتين أعلى من 3 جم/كجم — غالبًا مفيش فايدة زيادة.');
  var rate=(kcal-tdee)*7/KCAL_KG;
  if(rate<0&&-rate>w*0.01)warn.push('النزول المتوقع أسرع من 1٪ من وزن الجسم أسبوعيًا — غالبًا هيخسّر عضل.');
  if(rate>w*0.005)warn.push('الزيادة المتوقعة أسرع من 0٫5٪ من وزن الجسم أسبوعيًا — غالبًا هتبقى دهون.');
  var eta='';
  if(tw>0){var df=tw-w;
   if(Math.abs(df)<0.3)eta='وصل لوزن الهدف تقريبًا ✓';
   else if(Math.abs(rate)<0.05)eta='المعدل قريب من الصفر — مش هيوصل للهدف بالسعرات دي';
   else if(df*rate<0)eta='السعرات دي عكس اتجاه الهدف';
   else{var wk=Math.ceil(Math.abs(df/rate)),dt=new Date(Date.now()+wk*7*864e5);eta='حوالي '+wk+' أسبوع (تقريبًا '+dt.toLocaleDateString('ar-EG-u-nu-latn',{month:'long',year:'numeric'})+') — تقدير ثابت، راجعه كل أسبوع'}}
  var tot=pk4+fk+ck||1,pp=pk4/tot*100,fpp=fk/tot*100,cp=ck/tot*100;
  last={sex:sex,age:age,height:h,weight:w,act:String(act),goal:$('nutGoal').value,adj:adj,adjK:adjK,protPerKg:pk,fatPct:fp,bf:bf||0,pBase:base,targetW:tw||0,rate:Math.round(rate*100)/100,bmr:Math.round(bmr),tdee:Math.round(tdee),kcal:Math.round(kcal),protein:Math.round(p),fat:Math.round(f),carbs:Math.round(c)};
  document.dispatchEvent(new Event('nut:calc'));
  box.innerHTML='<div class="nut-big">'+
   '<div class="nut-box"><small>معدل الحرق الأساسي</small><b>'+fmt(bmr)+'</b></div>'+
   '<div class="nut-box"><small>سعرات الصيانة</small><b>'+fmt(tdee)+'</b></div>'+
   '<div class="nut-box main"><small>السعرات المستهدفة ('+(adjK>0?'+':adjK<0?'−':'')+fmt(Math.abs(adjK))+' سعر)</small><b>'+fmt(kcal)+' سعر</b></div>'+
   '<div class="nut-box"><small>بروتين</small><b>'+fmt(p)+' جم</b></div>'+
   '<div class="nut-box"><small>دهون</small><b>'+fmt(f)+' جم</b></div>'+
   '<div class="nut-box" style="grid-column:1/-1"><small>كربوهيدرات</small><b>'+fmt(c)+' جم</b></div></div>'+
   '<div class="nut-bar"><i style="width:'+pp+'%;background:#6bd6a1"></i><i style="width:'+fpp+'%;background:#f0cc87"></i><i style="width:'+cp+'%;background:#7aa8f0"></i></div>'+
   '<div class="nut-leg"><span style="--c:#6bd6a1">بروتين '+Math.round(pp)+'٪</span><span style="--c:#f0cc87">دهون '+Math.round(fpp)+'٪</span><span style="--c:#7aa8f0">كارب '+Math.round(cp)+'٪</span></div>'+
   '<div class="metric"><span>المعادلة</span><strong>'+(useK?'Katch-McArdle • دهون '+bf+'٪':'Mifflin-St Jeor')+'</strong></div>'+
   '<div class="metric"><span>البروتين</span><strong>'+pk+' جم/كجم على '+refName+' ('+(Math.round(ref*10)/10)+' كجم) • '+fmt(pk4)+' سعر</strong></div>'+
   '<div class="metric"><span>الدهون</span><strong>'+fp+'٪ • '+fmt(fk)+' سعر</strong></div>'+
   '<div class="metric"><span>الكربوهيدرات</span><strong>الباقي • '+fmt(ck)+' سعر</strong></div>'+
   '<div class="metric"><span>المعدل المتوقع</span><strong>'+sgn(rate)+'</strong></div>'+
   (eta?'<div class="metric"><span>الوصول لوزن الهدف ('+tw+' كجم)</span><strong>'+eta+'</strong></div>':'')+
   note.map(function(t){return '<div class="nut-note">ℹ '+t+'</div>'}).join('')+
   warn.map(function(t){return '<div class="nut-warn">⚠ '+t+'</div>'}).join('');
  if(!fromRate&&document.activeElement!==$('nutRate'))$('nutRate').value=Math.round(rate*100)/100;
  if(!loading){autoSave();review()}}
 function autoSave(){
  if(loading)return;var id=$('nutClient').value;if(!id||!last)return;
  var snap=Object.assign({},last);clearTimeout(saveT);
  saveT=setTimeout(function(){
   var o=rd();o[id]=Object.assign({},snap,{updated:new Date().toISOString()});
   if(wr(o)){var e=$('nutAutoSave');if(e)e.textContent='اتحفظ تلقائيًا للمتدرب ✓ '+new Date().toLocaleTimeString('ar-EG-u-nu-latn',{hour:'2-digit',minute:'2-digit'})}},600)}
 function review(){
  var box=$('nutReviewBody');if(!box)return;
  var id=$('nutClient').value;
  if(!id){box.innerHTML='<div class="empty">اختار متدرب عشان تظهر مراجعته الأسبوعية.</div>';return}
  if(!last){box.innerHTML='<div class="empty">كمّل بيانات المتدرب فوق الأول.</div>';return}
  var ws=weights(id),lw=ws[ws.length-1];
  if(!lw){box.innerHTML='<div class="empty">مفيش قياسات وزن متسجلة للمتدرب لسه.</div>';return}
  var ago=Math.round(dayN(ymdL(new Date()))-dayN(lw.d)),ad=adherence(id);
  var h='<div class="metric"><span>آخر وزن</span><strong>'+lw.w+' كجم • '+lw.d+(ago>0?' (من '+ago+' يوم)':'')+'</strong></div>'+
   '<div class="metric"><span>الالتزام بالأكل (7 أيام)</span><strong>'+(ad.pct==null?'مفيش تسجيل':ad.pct+'٪ • '+ad.days+' أيام متسجلة')+'</strong></div>';
  var pts=ws.filter(function(x){return dayN(lw.d)-dayN(x.d)<=21}),span=pts.length>1?dayN(pts[pts.length-1].d)-dayN(pts[0].d):0;
  if(pts.length<2||span<7){box.innerHTML=h+'<div class="dstat">محتاج قياسين وزن على الأقل بينهم 7 أيام (خلال آخر 3 أسابيع) عشان نحسب المعدل الفعلي.</div>';return}
  var xs=pts.map(function(p){return dayN(p.d)}),ys=pts.map(function(p){return p.w}),n=xs.length,mx=xs.reduce(function(a,b){return a+b},0)/n,my=ys.reduce(function(a,b){return a+b},0)/n,sxy=0,sxx=0;
  for(var i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)*(xs[i]-mx)}
  var slope=sxx?sxy/sxx*7:0,exp=last.rate,diff=slope-exp;
  h+='<div class="metric"><span>المعدل الفعلي</span><strong>'+sgn(slope)+' • من '+n+' قياسات خلال '+Math.round(span)+' يوم</strong></div>'+
     '<div class="metric"><span>المعدل المتوقع</span><strong>'+sgn(exp)+'</strong></div>';
  var corr=Math.max(-300,Math.min(300,Math.round(-diff*KCAL_KG/7/50)*50)),min=last.sex==='m'?1500:1200,nk=last.kcal+corr,msg,btn='';
  if(Math.abs(diff)<0.15||Math.abs(corr)<100)msg='ماشي على الخطة ✓ — مفيش تعديل مطلوب.';
  else if(ad.pct!=null&&ad.pct<60)msg='المعدل الفعلي مختلف عن المتوقع، لكن التزامه بالأكل ضعيف ('+ad.pct+'٪) — اتأكد إنه ماشي على النظام قبل ما تغيّر السعرات.';
  else if(corr<0&&nk<min)msg='محتاج تقليل سعرات، بس الهدف الجديد هينزل تحت الحد الأدنى ('+fmt(min)+') — الأفضل تزوّد النشاط بدل ما تقلل الأكل.';
  else{
   msg='المقترح: '+(corr>0?'زوّد ':'قلّل ')+Math.abs(corr)+' سعر يوميًا (الهدف الجديد ≈ '+fmt(nk)+').'+(ad.pct==null?' (مفيش تسجيل التزام أكل — اتأكد إنه ماشي على النظام الأول.)':'');
   btn='<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn primary" type="button" onclick="CSH_NUT.applyAdj('+corr+')">عدّل وظبّط وابعت ('+(corr>0?'+':'−')+Math.abs(corr)+' سعر)</button></div><div class="muted" style="margin-top:6px">بعد التطبيق افتح النظام الغذائي وابعته للمتدرب تاني.</div>'}
  box.innerHTML=h+'<div class="dstat">'+msg+'</div>'+btn}
 function applyAdj(corr){
  corr=Number(corr);if(!last||!isFinite(corr)||!last.tdee)return;
  var nk=last.kcal+corr,id=$('nutClient').value,D=window.CSH_DIET,full=!!(D&&D.hasDiet&&D.hasDiet(id));
  if(full&&!confirm('هيتعدّل الهدف إلى '+fmt(nk)+' سعر، وتتظبط كميات النظام، ويتبعت للمتدرب. تكمل؟'))return;
  $('nutAdj').value=Math.max(-ADJ_MAX,Math.min(ADJ_MAX,Math.round(nk-last.tdee)));calc();
  if(full)D.reAdjust();else toast('اتعدّل هدف السعرات إلى '+fmt(last.kcal)+' — المتدرب لسه مالوش نظام')}
 function save(){
  var id=$('nutClient').value;if(!id){toast('اختار متدرب الأول عشان تحفظ');return}
  if(!last){toast('كمّل البيانات الأول');return}
  var o=rd();o[id]=Object.assign({},last,{updated:new Date().toISOString()});
  if(wr(o))toast('تم حفظ حساب التغذية للمتدرب');else toast('تعذّر الحفظ')}
 function copy(){
  if(!last){toast('كمّل البيانات الأول');return}
  var c=clients().find(function(x){return x.id===$('nutClient').value}),g={cut:'تخسيس',keep:'ثبات',bulk:'زيادة'}[last.goal];
  var t=(c?'*'+c.name+'*\n':'')+'الهدف: '+g+'\nالسعرات اليومية: '+fmt(last.kcal)+' سعر\nبروتين: '+last.protein+' جم\nكربوهيدرات: '+last.carbs+' جم\nدهون: '+last.fat+' جم\n\n(تقديري — راجع دكتور لو عندك مرض مزمن أو حمل)';
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast('تم نسخ الملخص')},function(){toast('تعذّر النسخ')});else toast('تعذّر النسخ')}
 function onIn(){calc()}
 function init(){
  fillClients();
  ['nutSex','nutAge','nutHeight','nutWeight','nutAct','nutAdj','nutProt','nutFat','nutBF','nutPBase','nutTargetW'].forEach(function(i){var e=$(i);if(!e)return;e.addEventListener('input',onIn);e.addEventListener('change',onIn)});
  $('nutRate').addEventListener('input',rateChanged);$('nutRate').addEventListener('change',rateChanged);
  $('nutAdj').addEventListener('change',function(){var v=num('nutAdj');if($('nutGoal').value==='cut'&&v>0){$('nutAdj').value=-v;calc()}});
  $('nutGoal').addEventListener('change',goalChanged);$('nutClient').addEventListener('change',pick);
  if(!$('nutAdj').value)$('nutAdj').value=DEF_ADJ[$('nutGoal').value];calc();review()}
 window.CSH_NUT={target:function(){return last},save:save,copy:copy,applyAdj:applyAdj,refresh:function(){fillClients();pick()}};
 var _g=window.go;if(typeof _g==='function'&&!_g.__cn){window.go=function(p){var r=_g.apply(this,arguments);if(p==='nutrition')window.CSH_NUT.refresh();return r};window.go.__cn=1;}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
