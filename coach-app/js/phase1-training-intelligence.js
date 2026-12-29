(()=>{
'use strict';
const $=id=>document.getElementById(id);
const KEY='csh_training_intelligence_settings_v1';
const safe=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k)=>{try{const x=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(x)?x:[]}catch(e){return []}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const logs=()=>read('csh_logs_v1');
const clients=()=>read('csh_clients_v1');
const programs=()=>read('coachShshtawyPrograms');
const exs=()=>typeof EXERCISES!=='undefined'?EXERCISES:[];
const date=(d)=>new Date((d||'')+'T00:00:00');
const dayDiff=(a,b)=>Math.floor((date(b)-date(a))/86400000);
const today=()=>cairoToday();
const esc=(v)=>safe(v);
const settings=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
const muscleName=e=>String(e?.primary||e?.section||'عضلة غير محددة').split(/[+،,]/)[0].trim();
const secondaryNames=e=>String(e?.secondary||'').split(/[+،,]/).map(x=>x.trim()).filter(Boolean);
const findExercise=x=>exs().find(e=>Number(e.id)===Number(x.exerciseId))||{};
const notify=m=>typeof toast==='function'?toast(m):alert(m);

// 1) Extend the existing training log with real effort metadata; preserve all legacy fields.
function addEffortFields(){
 const note=$('logNotes');if(!note||$('logRir'))return;
 const wrap=document.createElement('div');wrap.className='controls';wrap.style.gridTemplateColumns='repeat(auto-fit,minmax(130px,1fr))';wrap.style.marginTop='8px';
 wrap.innerHTML=`<div class="field" style="grid-column:1/-1"><label>تفاصيل كل جولة (اختياري)</label><input id="logSetDetails" placeholder="مثال: 40x12, 42.5x10, 45x8 — الوزن × التكرارات"></div><div class="field"><label>RIR — تكرارات متبقية</label><input id="logRir" type="number" min="0" max="10" step="1" placeholder="مثال: 2"></div><div class="field"><label>RPE — شدة المجموعة</label><input id="logRpe" type="number" min="1" max="10" step="0.5" placeholder="1 إلى 10"></div><div class="field"><label>Tempo — إيقاع التكرار</label><input id="logTempo" placeholder="مثال: 3-1-1"></div><div class="field"><label>جودة الأداء</label><select id="logQuality"><option value="">غير محدد</option><option>ممتاز</option><option>جيد</option><option>متوسط</option><option>ضعيف</option></select></div>`;
 note.parentElement.insertAdjacentElement('afterend',wrap);
}
function installLogSave(){
 if(window.__phase1LogInstalled||typeof window.saveTrainingLog!=='function')return;
 window.saveTrainingLog=function(){
  const cid=$('logClient')?.value,eid=Number($('logExercise')?.value);let sets=Number($('logSets')?.value),reps=Number($('logReps')?.value),weight=Number($('logWeight')?.value);const rawSets=$('logSetDetails')?.value?.trim()||'';let perSet=[];if(rawSets){perSet=rawSets.split(/[;,،\n]+/).map(v=>v.trim()).filter(Boolean).map(v=>{const m=v.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/i);return m?{weight:Number(m[1]),reps:Number(m[2])}:null});if(perSet.some(v=>!v)||!perSet.length||perSet.some(v=>v.weight<0||v.reps<=0)){notify('تفاصيل الجولات غير واضحة. استخدم الصيغة 40x12, 42.5x10');return}sets=perSet.length;reps=Math.round(perSet.reduce((n,x)=>n+x.reps,0)/sets);weight=perSet.reduce((n,x)=>n+x.weight,0)/sets;}
  if(!cid||!eid||!Number.isFinite(sets)||sets<1||!Number.isFinite(reps)||reps<1||!Number.isFinite(weight)||weight<0){notify('راجع المتدرب والتمرين والجولات والتكرارات والوزن');return}
  const ex=exs().find(e=>Number(e.id)===eid);if(!ex){notify('التمرين المحدد غير موجود في المكتبة');return}
  const rir=$('logRir')?.value??'',rpe=$('logRpe')?.value??'',tempo=$('logTempo')?.value??'',quality=$('logQuality')?.value??'';
  if(rir!==''&&(Number(rir)<0||Number(rir)>10)){notify('قيمة RIR يجب أن تكون من 0 إلى 10');return}
  if(rpe!==''&&(Number(rpe)<1||Number(rpe)>10)){notify('قيمة RPE يجب أن تكون من 1 إلى 10');return}
  const item={id:'lg_'+Date.now(),clientId:cid,exerciseId:eid,exercise:ex.ar,section:ex.section,primary:ex.primary,secondary:ex.secondary||'',date:$('logDate')?.value||today(),sets,reps,weight,perSet,volume:perSet.length?perSet.reduce((n,x)=>n+x.weight*x.reps,0):sets*reps*weight,rir:rir===''?'':Number(rir),rpe:rpe===''?'':Number(rpe),tempo,quality,notes:$('logNotes')?.value||''};
  const arr=logs();arr.unshift(item);write('csh_logs_v1',arr);
  ['logNotes','logRir','logRpe','logTempo','logSetDetails'].forEach(id=>{if($(id))$(id).value=''});if($('logQuality'))$('logQuality').value='';
  if(typeof window.renderProgress==='function')window.renderProgress();notify('تم حفظ سجل الأداء بكل تفاصيل الشدة');
 };
 window.__phase1LogInstalled=true;
}

// 2) Weekly working-set calculator: primary muscle = 1 set, secondary muscle = 0.5 set.
function calcMuscleVolume(entries){
 const out={};entries.forEach(x=>{
  const n=Number(x.sets)||0;if(n<=0)return;
  const e=findExercise(x);const p=muscleName({...e,primary:x.primary||e.primary,section:x.section||e.section});
  if(p)out[p]=(out[p]||0)+n;
  const sec=String(x.secondary||e.secondary||'').split(/[+،,]/).map(v=>v.trim()).filter(Boolean);
  sec.forEach(m=>{if(m&&m!==p)out[m]=(out[m]||0)+n*.5});
 });return out;
}
function periodEntries(cid,from,to){return logs().filter(x=>(!cid||x.clientId===cid)&&date(x.date)>=from&&date(x.date)<to)}
function dateBack(n){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-n);return d}
function intelligence(cid){
 const end=dateBack(-1),start14=dateBack(14),start28=dateBack(28);
 const last=periodEntries(cid,start14,end),prev=periodEntries(cid,start28,start14);
 const all=logs().filter(x=>(!cid||x.clientId===cid)&&date(x.date)>=start28);
 const weekly=calcMuscleVolume(last),previous=calcMuscleVolume(prev);
 const activeDays=new Set(last.map(x=>x.date)).size;
 const out=[];
 const cfg=settings(),targets=cfg.targets||{};
 const muscles=[...new Set([...Object.keys(weekly),...Object.keys(previous)])];
 muscles.forEach(m=>{
  const sets=weekly[m]||0,prior=previous[m]||0,weeklyAvg=sets/2,delta=prior?((sets-prior)/prior)*100:null;
  const target=targets[m];
  if(sets===0&&prior>0)out.push({kind:'info',title:m,body:'لا توجد جولات مسجلة في آخر 14 يومًا رغم وجود تدريب في الفترة السابقة. راجع الالتزام أو تحديث السجل.'});
  else if(target&&Number.isFinite(Number(target.max))&&weeklyAvg>Number(target.max))out.push({kind:'warn',title:m,body:`متوسط ${weeklyAvg.toFixed(1)} مجموعة محسوبة أسبوعيًا، أعلى من الحد الأعلى الذي حدده الكابتن (${target.max}). راجع الاستشفاء والأداء قبل إضافة مجموعات أخرى.`});
  else if(target&&Number.isFinite(Number(target.min))&&weeklyAvg>0&&weeklyAvg<Number(target.min))out.push({kind:'info',title:m,body:`متوسط ${weeklyAvg.toFixed(1)} مجموعة أسبوعيًا، أقل من الحد الأدنى الذي حدده الكابتن (${target.min}). إذا كان الهدف تضخيم هذه العضلة والاستشفاء جيدًا، راجع إمكانية زيادة الحجم تدريجيًا.`});
  if(delta!==null&&delta>=30)out.push({kind:'warn',title:m,body:`حجم التدريب ارتفع ${delta.toFixed(0)}% مقارنة بالـ14 يومًا السابقة. راقب الأداء والإجهاد ولا ترفع الحمل والحجم معًا تلقائيًا.`});
  if(delta!==null&&delta<=-30&&prior>=4)out.push({kind:'info',title:m,body:`حجم التدريب انخفض ${Math.abs(delta).toFixed(0)}% عن الفترة السابقة. تحقق هل الانخفاض مقصود ضمن الخطة أم بسبب حصص فائتة.`});
 });
 // Repeated near-failure signals and performance trends.
 const recent=last.filter(x=>x.rir!==''&&x.rir!==undefined&&Number(x.rir)<=1||x.rpe!==''&&x.rpe!==undefined&&Number(x.rpe)>=9.5);
 if(recent.length>=3)out.push({kind:'warn',title:'شدة المجهود',body:`تم تسجيل ${recent.length} مجموعات بمجهود قريب جدًا من الفشل (RIR ≤ 1 أو RPE ≥ 9.5) خلال آخر 14 يومًا. راجع توزيع الشدة والاستشفاء وجودة الأداء.`});
 const byEx={};all.sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(x=>{const k=x.exerciseId||x.exercise;(byEx[k]??=[]).push(x)});
 let improved=0,declined=0;
 Object.values(byEx).forEach(a=>{const r=a.slice(-2);if(r.length<2)return;const score=x=>x.perSet?.length?Math.max(...x.perSet.map(s=>Number(s.weight||0)*(1+Number(s.reps||0)/30))):Number(x.weight||0)*(1+Number(x.reps||0)/30);if(score(r[1])>score(r[0])*1.025)improved++;else if(score(r[1])<score(r[0])*.95)declined++});
 if(improved)out.push({kind:'good',title:'تطور القوة',body:`هناك ${improved} تمرين/تمارين تحسن فيها مؤشر القوة التقديري بين آخر تسجيلين. حافظ على التقنية وسجل الأداء بنفس الطريقة للمقارنة.`});
 if(declined>=2)out.push({kind:'info',title:'مراجعة الأداء',body:`هناك ${declined} تمارين انخفض فيها مؤشر القوة التقديري في آخر تسجيلين. راجع النوم والاستشفاء ودقة التسجيل والبرنامج قبل تغيير الخطة.`});
 if(!last.length)out.push({kind:'info',title:'بيانات غير كافية',body:'سجل حصصًا خلال آخر 14 يومًا حتى تظهر ملاحظات تدريب Intelligence مبنية على بيانات فعلية.'});
 return {last,prev,weekly,previous,out,activeDays};
}
function renderIntelligence(){
 const root=$('trainingIntelligence');if(!root)return;
 const cid=$('volumeClient')?.value||$('logClient')?.value||'';const d=intelligence(cid);const names=clients();
 const total=Object.values(d.weekly).reduce((a,b)=>a+b,0)/2;
 const labels={warn:'مراجعة مطلوبة',info:'ملاحظة للكابتن',good:'تقدم إيجابي'};
 root.innerHTML=`<div class="ti-head"><div><h3>Training Intelligence</h3><p class="muted">تحليل آخر 14 يومًا مقارنة بالـ14 يومًا السابقة. التوصيات للمراجعة فقط والقرار النهائي للكابتن.</p></div><span class="ti-chip">${cid?esc(names.find(c=>c.id===cid)?.name||'المتدرب المحدد'):'كل المتدربين'}</span></div>
 <div class="ti-kpis"><div><b>${d.last.length}</b><small>سجلات آخر 14 يومًا</small></div><div><b>${d.activeDays}</b><small>أيام تدريب مسجلة</small></div><div><b>${total.toFixed(1)}</b><small>متوسط الجولات الأسبوعي المكافئ</small></div><div><b>${d.out.length}</b><small>ملاحظات الكابتن</small></div></div>
 <div class="ti-volume"><h4>حجم التدريب حسب العضلة</h4>${Object.keys(d.weekly).length?Object.entries(d.weekly).sort((a,b)=>b[1]-a[1]).map(([m,n])=>`<div class="ti-vol-row"><span>${esc(m)}</span><div class="ti-bar"><i style="width:${Math.min(100,n/32*100)}%"></i></div><b>${(n/2).toFixed(1)} / أسبوع</b></div>`).join(''):'<p class="muted">لا توجد مجموعات مسجلة في الفترة المحددة.</p>'}</div>
 <div class="ti-notes"><h4>ملاحظات واقتراحات الكابتن</h4>${d.out.map(x=>`<article class="ti-note ${x.kind}"><b>${labels[x.kind]} — ${esc(x.title)}</b><p>${esc(x.body)}</p></article>`).join('')||'<p class="muted">لا توجد إشارات تستدعي المراجعة وفق البيانات الحالية والإعدادات.</p>'}</div>
 <details class="ti-settings"><summary>إعداد أهداف حجم التدريب الأسبوعي حسب العضلة</summary><p class="muted">حدد النطاق الأسبوعي المستهدف لكل عضلة بنفسك. لن يصدر تنبيه أعلى/أقل من الحجم قبل إدخال نطاقك؛ لا توجد أرقام افتراضية مفروضة.</p><button class="btn" id="tiPreset" type="button" style="margin-bottom:10px">اقتراح سريع: ١٠–٢٠ جولة أسبوعيًا لكل العضلات</button><p class="muted" style="font-size:11px;margin:0 0 8px">الزرار بيملا الخانات بس، راجعها وعدّل اللي تحتاجه وبعدين اضغط حفظ. ١٠–٢٠ نطاق شائع للتضخيم ومش مناسب لكل متدرب.</p><div id="tiTargetFields"></div><button class="btn primary" id="tiSaveTargets" type="button">حفظ حدود الحجم</button></details>
 <p class="ti-foot">طريقة الحساب: الجولات للعضلة الأساسية = 1 مجموعة، والعضلة المساعدة = 0.5 مجموعة. يعتمد التحليل على اسم العضلة المسجل في بيانات التمرين. لا يستنتج النظام الإصابة أو الجاهزية الطبية، ولا يغير البرنامج تلقائيًا.</p>`;
 renderTargetFields();
 $('tiPreset')?.addEventListener('click',()=>{document.querySelectorAll('[data-ti-min]').forEach(el=>{el.value='10'});document.querySelectorAll('[data-ti-max]').forEach(el=>{el.value='20'});notify('اتملت الخانات ١٠–٢٠ — راجعها واضغط حفظ')});
}
function renderTargetFields(){
 const root=$('tiTargetFields');if(!root)return;const cfg=settings(),targets=cfg.targets||{};const names=[...new Set(exs().map(e=>muscleName(e)).filter(Boolean))].sort();
 root.innerHTML=names.map(m=>{const t=targets[m]||{};return `<div class="ti-target"><span>${esc(m)}</span><label>أقل <input type="number" min="0" max="60" step="1" data-ti-min="${esc(m)}" value="${t.min??''}" placeholder="—"></label><label>أعلى <input type="number" min="1" max="80" step="1" data-ti-max="${esc(m)}" value="${t.max??''}" placeholder="—"></label></div>`}).join('');
 $('tiSaveTargets')?.addEventListener('click',()=>{const next={...settings(),targets:{...targets}};root.querySelectorAll('[data-ti-min]').forEach(el=>{const m=el.dataset.tiMin,minText=el.value,maxText=Array.from(root.querySelectorAll('[data-ti-max]')).find(x=>x.dataset.tiMax===m)?.value??'',min=Number(minText),max=Number(maxText);if(minText!==''&&maxText!==''&&Number.isFinite(min)&&Number.isFinite(max)&&min>=0&&max>=min)next.targets[m]={min,max};else delete next.targets[m]});write(KEY,next);renderIntelligence();notify('تم حفظ حدود حجم التدريب التي حددها الكابتن')});
}
function addIntelligencePanel(){
 const host=$('volumeComparison');if(!host||$('trainingIntelligence'))return;
 const panel=document.createElement('section');panel.className='panel';panel.id='trainingIntelligence';panel.style.marginTop='14px';host.insertAdjacentElement('afterend',panel);
}

// 3) Program preview: per-muscle sets and weekly frequency based on the program's schedule assumptions.
function addBuilderAnalysis(){
 return; // replaced by the weekly per-muscle panel (encProgramVolume) in encyclopedia-v2.js
 const host=$('programItems');if(!host||$('programTrainingAnalysis'))return;
 const p=document.createElement('section');p.className='panel';p.id='programTrainingAnalysis';p.style.marginTop='14px';p.innerHTML='<h3>تحليل البرنامج قبل الحفظ</h3><div id="programTrainingAnalysisBody" class="muted">أضف التمارين لعرض إجمالي الجولات وتوزيعها حسب العضلة.</div>';
 host.insertAdjacentElement('afterend',p);
}
function renderBuilderAnalysis(){
 const old=$('programTrainingAnalysis');if(old)old.remove();
 const root=$('programTrainingAnalysisBody');if(!root)return;
 const items=typeof currentItems!=='undefined'?currentItems:[];const agg={};let total=0;
 items.forEach(it=>{const e=exs().find(x=>Number(x.id)===Number(it.id));if(!e)return;const sets=Math.max(0,Number(it.sets)||0);total+=sets;const p=muscleName(e);agg[p]=(agg[p]||0)+sets;secondaryNames(e).forEach(m=>{agg[m]=(agg[m]||0)+sets*.5})});
 root.innerHTML=items.length?`<div class="ti-kpis"><div><b>${total}</b><small>مجموعات أساسية بالبرنامج</small></div><div><b>${items.length}</b><small>تمارين</small></div><div><b>${Object.keys(agg).length}</b><small>عضلات مشاركة</small></div></div>${Object.entries(agg).sort((a,b)=>b[1]-a[1]).map(([m,n])=>`<div class="ti-vol-row"><span>${esc(m)}</span><div class="ti-bar"><i style="width:${Math.min(100,n/24*100)}%"></i></div><b>${n.toFixed(1)}</b></div>`).join('')}<p class="muted" style="font-size:11px">الجولات المساعدة محسوبة بنصف مجموعة. الأرقام تخص البرنامج المعروض ولا تتحول إلى حجم أسبوعي إلا بعد تحديد عدد مرات تنفيذه أسبوعيًا.</p>`:'أضف التمارين لعرض تحليل توزيع الجولات.';
}
function installWrappers(){
 if(typeof window.renderProgress==='function'&&!window.__phase1ProgressWrapped){const old=window.renderProgress;window.renderProgress=function(){old();const table=$('progressHistory')?.querySelector('table');if(table&&!table.dataset.phase1Columns){const h=table.querySelector('thead tr');['RIR','RPE','Tempo'].forEach(v=>{const th=document.createElement('th');th.textContent=v;h.appendChild(th)});const shown=logs().filter(x=>!($('volumeClient')?.value||$('logClient')?.value)||x.clientId===($('volumeClient')?.value||$('logClient')?.value)).slice(0,100);table.querySelectorAll('tbody tr').forEach((tr,i)=>{const x=shown[i]||{};[x.rir??'—',x.rpe??'—',x.tempo||'—'].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td)})});table.dataset.phase1Columns='1'}renderIntelligence()};window.__phase1ProgressWrapped=true}
 if(typeof window.addExercise==='function'&&!window.__phase1AddExerciseWrapped){const oldAdd=window.addExercise;window.addExercise=function(id){const before=(typeof currentItems!=='undefined'?currentItems.length:0);oldAdd(id);if(typeof currentItems!=='undefined'&&currentItems.length>before){const it=currentItems[currentItems.length-1];if(it.rirTarget===undefined)it.rirTarget=2;if(it.tempo===undefined)it.tempo='2-0-2'}renderBuilderAnalysis()};window.__phase1AddExerciseWrapped=true}
 if(typeof window.renderProgramItems==='function'&&!window.__phase1BuilderWrapped){const old=window.renderProgramItems;window.renderProgramItems=function(){old();document.querySelectorAll('#programItems .program-item').forEach(card=>{if(card.querySelector('[data-phase1-extra]'))return;const btn=card.querySelector('button[onclick^=\"removeExercise\"]');const m=btn?.getAttribute('onclick')?.match(/removeExercise\((\d+)\)/);if(!m)return;const id=Number(m[1]),it=(typeof currentItems!=='undefined'?currentItems:[]).find(x=>Number(x.id)===id);if(!it)return;const box=document.createElement('div');box.dataset.phase1Extra='1';box.className='program-fields';box.innerHTML=`<div class=\"field\"><label>RIR مستهدف</label><input type=\"number\" min=\"0\" max=\"10\" value=\"${esc(it.rirTarget??2)}\" onchange=\"updateItem(${id},'rirTarget',this.value)\"></div><div class=\"field\"><label>Tempo مستهدف</label><input value=\"${esc(it.tempo||'2-0-2')}\" onchange=\"updateItem(${id},'tempo',this.value)\"></div>`;card.appendChild(box)});renderBuilderAnalysis()};window.__phase1BuilderWrapped=true}
}
function setup(){addEffortFields();installLogSave();addIntelligencePanel();addBuilderAnalysis();installWrappers();renderIntelligence();renderBuilderAnalysis()}
 document.addEventListener('DOMContentLoaded',setup);setup();setTimeout(setup,200);
 // Backup compatibility: include the actual keys used by this application and never overwrite unknown data.
 window.coachExportBackupLegacy=()=>{const keys=['csh_clients_v1','csh_schedule_v1','csh_weekly_schedule_v1','csh_logs_v1','coachShshtawyPrograms','csh_attendance_v1','csh_payments_v1','csh_measurements_v1','csh_progress_photos_v1','csh_exercise_favorites_v1',KEY];const data={app:'Coach Shshtawy Training System',version:3,createdAt:new Date().toISOString(),data:{}};keys.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){try{data.data[k]=JSON.parse(v)}catch(e){data.data[k]=v}}});const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Coach-Shshtawy-Backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('تم تصدير نسخة احتياطية من مفاتيح البيانات الفعلية')};
 window.coachImportBackupLegacy=()=>{const f=$('coachBackupFile')?.files?.[0];if(!f){notify('اختار ملف النسخة الاحتياطية');return}const r=new FileReader();r.onload=()=>{try{const obj=JSON.parse(r.result);if(!obj?.data||typeof obj.data!=='object')throw 0;const allowed=['csh_clients_v1','csh_schedule_v1','csh_weekly_schedule_v1','csh_logs_v1','coachShshtawyPrograms','csh_attendance_v1','csh_payments_v1','csh_measurements_v1','csh_progress_photos_v1','csh_exercise_favorites_v1',KEY];const entries=Object.entries(obj.data).filter(([k])=>allowed.includes(k));if(!entries.length)throw 0;if(!confirm('سيتم استبدال البيانات الموجودة بالمفاتيح المطابقة للنسخة. هل أخذت نسخة احتياطية من بياناتك الحالية؟'))return;entries.forEach(([k,v])=>localStorage.setItem(k,JSON.stringify(v)));notify('تمت استعادة البيانات. سيتم تحديث التطبيق.');setTimeout(()=>location.reload(),500)}catch(e){notify('ملف النسخة غير صالح أو لا يحتوي بيانات متوافقة')}};r.readAsText(f)};
})();

