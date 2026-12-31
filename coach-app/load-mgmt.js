/* Coach Shshtawy — إدارة الحمل التدريبي (Training Load Management)
   منطق مشترك بين تطبيق الكابتن والمتدرب. كل التوصيات اقتراحات قابلة للتعديل من الكابتن،
   وتخفيض الحمل لا يُطبَّق أبدًا دون موافقة الكابتن. */
(function(root){
'use strict';
const DAY=864e5;
const num=v=>{if(v===''||v==null)return null;const n=Number(v);return Number.isFinite(n)?n:null};
const rirNum=r=>{r=String(r==null?'':r).trim();if(!r)return null;if(r==='5+')return 5;const v=parseFloat(r);return Number.isFinite(v)?v:null};
const ts=d=>Date.parse(String(d||'').slice(0,10)+'T12:00:00Z');
const dayDiff=(a,b)=>Math.round((ts(a)-ts(b))/DAY);
const round=(v,s)=>Math.round(v/s)*s;
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const r1=v=>v==null?null:Math.round(v*10)/10;

const LEVELS={
 beginner:{ar:'مبتدئ',en:'Beginner',pct:5,need:1,sets:[10,14]},
 intermediate:{ar:'متوسط',en:'Intermediate',pct:2.5,need:1,sets:[12,18]},
 advanced:{ar:'متقدم',en:'Advanced',pct:2.5,need:2,sets:[14,22]}
};
const levelOf=v=>{v=String(v||'');if(LEVELS[v])return v;if(/مبتد|beginner|novice/i.test(v))return 'beginner';if(/متقدم|advanced|elite/i.test(v))return 'advanced';return 'intermediate'};

/* ===== الوحدات: التخزين دائمًا كجم ===== */
const LB=2.20462;
const toU=(kg,u)=>u==='lb'?kg*LB:kg;
const fromU=(v,u)=>u==='lb'?v/LB:v;
const stepU=(v,u)=>u==='lb'?5:(v<25?1:2.5);
const fmtW=(kg,u)=>{if(kg==null)return '—';const v=toU(kg,u),s=u==='lb'?1:0.25;return (Math.round(v/s)*s).toString().replace(/\.0+$/,'')+(u==='lb'?' lb':' كجم')};

/* ===== نوع التمرين والهدف ===== */
const ISO=/curl|extension|raise|fly|flye|kickback|pushdown|crunch|calf|shrug|lateral|face pull|pec deck|crossover|wrist|pullover|abduct|adduct|plank/i;
const COMP=/press|squat|deadlift|row|pull[- ]?up|chin[- ]?up|lunge|dip|clean|snatch|thrust|bench|push[- ]?up|pulldown|rdl|romanian|good morning|step[- ]?up/i;
function isCompound(ex){
 const n=String((ex&&(ex.en||ex.ar||ex.exercise))||'');
 if(ISO.test(n))return false;if(COMP.test(n))return true;
 return !!(ex&&ex.secondary&&String(ex.secondary).trim());
}
function parseRange(rp){const m=String(rp==null?'':rp).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/^\s*(\d+)(?:\s*[-–to]+\s*(\d+))?\s*(?:تكرار|reps?)?\s*$/i);if(!m)return null;const a=+m[1],b=+(m[2]||m[1]);return a>0&&b>0?{lo:Math.min(a,b),hi:Math.max(a,b)}:null}
function goalOf(range){if(!range)return 'hyper';if(range.hi<=5)return 'strength';if(range.hi>=15)return 'endurance';return 'hyper'}
const GOALS={strength:'قوة قصوى (Maximal Strength)',hyper:'تضخم عضلي (Hypertrophy)',endurance:'تحمل عضلي (Muscular Endurance)'};

/* ===== الراحة بين المجموعات: قابلة للتعديل ولا تُثبَّت رقمًا واحدًا لكل التمارين ===== */
function restRecommend(o){
 o=o||{};const comp=!!o.compound,goal=o.goal||'hyper',lv=o.level||'intermediate';
 let lo,hi,mid;
 if(goal==='strength'){if(comp){lo=180;hi=300;mid=240}else{lo=90;hi=150;mid=120}}
 else if(goal==='endurance'){lo=30;hi=90;mid=comp?75:60}
 else{if(comp){lo=120;hi=240;mid=(o.repsHi&&o.repsHi<=8)?180:150}else{lo=60;hi=120;mid=90}}
 if(lv==='beginner')mid*=0.9;else if(lv==='advanced')mid*=1.1;
 const r=rirNum(o.lastRir);if(r!=null&&r<=1)mid+=30;
 mid=Math.max(lo,Math.min(hi,round(mid,15)));
 const why=(comp?'تمرين مركّب (Compound)':'تمرين عزل (Isolation)')+' • '+GOALS[goal]+(r!=null&&r<=1?' • آخر جولة قريبة من الفشل فزدنا الراحة':'');
 return {sec:mid,lo,hi,goal,comp,why};
}
function parseRestStr(t){t=String(t==null?'':t).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));const n=parseFloat(t.replace(',','.'));if(!(n>0))return 0;if(/د|min/i.test(t))return Math.round(n*60);if(/ث|s/i.test(t))return Math.round(n);return n<=5?Math.round(n*60):Math.round(n)}
const fmtSec=s=>{s=Math.round(s||0);const m=Math.floor(s/60),x=s%60;return m+':'+String(x).padStart(2,'0')};
const rirTarget=(goal,lv)=>goal==='strength'?{lo:1,hi:2}:goal==='endurance'?{lo:1,hi:2}:(lv==='beginner'?{lo:2,hi:3}:{lo:1,hi:3});

/* ===== تطبيع السجلات ===== */
function sessionsFrom(logs){
 const m=new Map();
 (logs||[]).forEach(l=>{
  if(!l||l.deleted||(l.kind&&l.kind!=='workout'))return;
  const exId=l.exerciseId!=null?String(l.exerciseId):'',date=String(l.date||'').slice(0,10);if(!exId||exId==='0'||!date)return;
  let sets=[];
  if(Array.isArray(l.perSet)&&l.perSet.length)sets=l.perSet.map(s=>({w:num(s&&s.weight),r:num(s&&s.reps),rest:(s&&s.rest&&num(s.rest.a)!=null)?{t:num(s.rest.t),a:num(s.rest.a)}:null}));
  else{const n=Math.max(1,num(l.sets)||1);sets=Array.from({length:n},()=>({w:num(l.weight),r:num(l.reps),rest:null}))}
  sets=sets.filter(s=>s.w!=null&&s.w>=0&&s.r!=null&&s.r>0);if(!sets.length)return;
  const k=exId+'|'+date,at=num(l.createdAt)||num(l.at)||0;
  let s=m.get(k);if(!s){s={exId,name:l.exercise||'',date,at,sets:[],rir:null,parts:[]};m.set(k,s)}
  s.parts.push({at,sets,rir:rirNum(l.rir)});s.at=Math.max(s.at,at);if(l.exercise&&!s.name)s.name=l.exercise;
 });
 const out=[];
 m.forEach(s=>{s.parts.sort((a,b)=>a.at-b.at);s.parts.forEach(p=>{s.sets.push(...p.sets);if(p.rir!=null)s.rir=p.rir});delete s.parts;out.push(s)});
 return out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.at-b.at);
}
const byEx=ss=>{const o={};ss.forEach(s=>{(o[s.exId]=o[s.exId]||[]).push(s)});return o};

/* ===== القوة التقديرية: Epley على أول 12 تكرار فقط؛ الجولة الأخيرة تُعدَّل بالـ RIR ===== */
function e1rmSet(w,r,rir){if(!(w>0)||!(r>0))return null;const eff=r+(rir!=null?rir:0);if(eff>12)return null;return w*(1+eff/30)}
function sessE1(s){let b=null;s.sets.forEach((x,i)=>{const e=e1rmSet(x.w,x.r,i===s.sets.length-1?s.rir:null);if(e!=null&&(b==null||e>b))b=e});return b}
const sessVol=s=>s.sets.reduce((n,x)=>n+x.w*x.r,0);
const sessTop=s=>s.sets.reduce((a,b)=>(b.w>a.w||(b.w===a.w&&b.r>a.r))?b:a,s.sets[0]);

/* ===== الأرقام القياسية ===== */
function prsOf(ss){
 const o={maxW:null,bestE1:null,bestVol:null,bestSet:null,repsAt:{}};
 ss.forEach(s=>{
  s.sets.forEach(x=>{
   if(x.w>0&&(!o.maxW||x.w>o.maxW.w||(x.w===o.maxW.w&&x.r>o.maxW.r)))o.maxW={w:x.w,r:x.r,date:s.date};
   const k=String(x.w);if(!o.repsAt[k]||x.r>o.repsAt[k].r)o.repsAt[k]={w:x.w,r:x.r,date:s.date};
   const e=e1rmSet(x.w,x.r,null);if(e!=null&&(!o.bestSet||e>o.bestSet.e))o.bestSet={w:x.w,r:x.r,e,date:s.date};
  });
  const e=sessE1(s);if(e!=null&&(!o.bestE1||e>o.bestE1.v))o.bestE1={v:e,date:s.date};
  const v=sessVol(s);if(v>0&&(!o.bestVol||v>o.bestVol.v))o.bestVol={v,date:s.date};
 });
 return o;
}
function newPRs(ss){
 if(ss.length<2)return [];const last=ss[ss.length-1],p=prsOf(ss.slice(0,-1)),c=prsOf([last]),out=[];
 if(c.maxW&&(!p.maxW||c.maxW.w>p.maxW.w))out.push({k:'w',txt:'أعلى وزن'});
 if(c.bestE1&&p.bestE1&&c.bestE1.v>p.bestE1.v*1.005)out.push({k:'e1',txt:'أفضل 1RM تقديري'});
 if(c.bestVol&&p.bestVol&&c.bestVol.v>p.bestVol.v*1.02)out.push({k:'vol',txt:'أعلى حجم تدريبي في حصة'});
 const lt=sessTop(last),pr=p.repsAt[String(lt.w)];if(pr&&lt.w>0&&lt.r>pr.r)out.push({k:'reps',txt:'أكبر تكرارات بوزن '+lt.w});
 return out;
}

/* ===== جاهزية وتعافي ===== */
function readiness(readyLogs,today,days){
 days=days||3;const rows=(readyLogs||[]).filter(r=>r&&r.date&&dayDiff(today,r.date)>=0&&dayDiff(today,r.date)<days);
 if(!rows.length)return {n:0,low:false,score:null};
 const sc=rows.map(r=>{const v=[r.s,r.t,r.p,r.st,r.fa].map(num).filter(x=>x!=null);return v.length?avg(v)/2:null}).filter(x=>x!=null);
 const s=avg(sc);return {n:rows.length,score:s,low:s!=null&&s<=0.5};
}

/* ===== المحرك: متى نزوّد ومتى نثبّت ومتى نخفّض ===== */
function analyze(ss,tgt,ctx){
 ctx=ctx||{};const lv=LEVELS[levelOf(ctx.level)],u=ctx.unit||'kg';
 if(!ss||!ss.length)return {kind:'none',color:'gray',why:['لا توجد حصص مسجلة لهذا التمرين بعد.'],conf:0};
 const last=ss[ss.length-1],prev=ss.length>1?ss[ss.length-2]:null;
 const W=Math.max(...last.sets.map(s=>s.w)),top=last.sets.filter(s=>s.w===W);
 const planned=Math.max(1,(tgt&&tgt.sets)||last.sets.length);
 const R=tgt&&tgt.lo?tgt:null,hi=R?R.hi:null,lo=R?R.lo:null;
 const minR=Math.min(...top.map(s=>s.r)),full=top.length>=planned;
 const rir=last.rir,why=[],sig=[];
 let prevTop=null;if(prev){const pw=Math.max(...prev.sets.map(s=>s.w));prevTop={W:pw,sets:prev.sets.filter(s=>s.w===pw)}}
 const sameW=prevTop&&prevTop.W===W;
 /* إشارات التراجع — نحتاج أكثر من إشارة، وليس حصة واحدة فقط */
 if(!full)sig.push('لم يُكمل كل المجموعات المخططة ('+top.length+' من '+planned+')');
 if(sameW){const a=top.reduce((n,s)=>n+s.r,0),b=prevTop.sets.reduce((n,s)=>n+s.r,0);if(b>0&&a<=b*0.85)sig.push('انخفاض ملحوظ في التكرارات ('+a+' مقابل '+b+' بنفس الوزن)')}
 else if(prev){const e1=sessE1(last),e0=sessE1(prev);if(e1&&e0&&e1<e0*0.93)sig.push('انخفاض القوة التقديرية (Estimated 1RM) أكثر من 7%')}
 if(rir===0&&prev&&prev.rir===0)sig.push('وصل للفشل (RIR 0) في حصتين متتاليتين')
 else if(rir===0&&ctx.rirTarget&&ctx.rirTarget.lo>=1)sig.push('RIR 0 أقل من المستهدف ('+ctx.rirTarget.lo+'–'+ctx.rirTarget.hi+')');
 if(ctx.ready&&ctx.ready.low)sig.push('مؤشرات الجاهزية والتعافي ضعيفة (نوم/طاقة/إجهاد/ألم)');
 if(ctx.pain)sig.push('ألم مُبلَّغ عنه في هذا التمرين');
 const base={W,top:top.length,planned,minR,rir,lastDate:last.date};
 if(sig.length>=2||(ctx.pain&&sig.length>=1)){
  const pct=sig.length>=4||ctx.pain?10:sig.length===3?5:2.5,dW=toU(W,u),st=stepU(dW,u);
  const dec=Math.max(st,round(dW*pct/100,st));
  return Object.assign(base,{kind:'down',color:'red',pct,w:W>0?fromU(Math.max(0,dW-dec),u):null,why:sig,alt:'أو قلّل جولة واحدة مع الإبقاء على الوزن',conf:Math.min(3,sig.length),needsCoach:true});
 }
 if(R&&full&&minR>=hi&&rir!==0){
  const need=lv.need;let ok=true;
  if(need>=2&&sameW){const pf=prevTop.sets.length>=planned&&Math.min(...prevTop.sets.map(s=>s.r))>=hi;ok=pf}else if(need>=2)ok=false;
  if(ok){
   let pct=lv.pct;if(rir!=null&&rir>=3)pct=Math.max(pct,5);if(ctx.compound===false)pct=Math.min(pct,2.5);
   if(W<=0){return Object.assign(base,{kind:'up',color:'green',pct:0,w:0,why:['وصل لأعلى التكرارات بوزن الجسم — جرّب نسخة أصعب أو أضف حملًا.'],conf:2})}
   const dW=toU(W,u),st=stepU(dW,u),inc=Math.max(st,round(dW*pct/100,st));
   why.push('حقق '+hi+' تكرار في كل الجولات ('+planned+' مجموعات) بوزن '+fmtW(W,u));
   why.push(rir!=null?('الجهد مناسب: RIR '+rir+' (RPE ≈ '+(10-rir)+')'):'لم يُسجَّل RIR — تأكد أن الجهد مناسب قبل الزيادة');
   why.push('تأكد أن التكنيك سليم قبل رفع الوزن');
   if(ss.length<2)why.push('الاعتماد على حصة واحدة — ثقة متوسطة');
   return Object.assign(base,{kind:'up',color:'green',pct:Math.round(inc/dW*1000)/10,w:fromU(dW+inc,u),why,conf:ss.length>=2?3:2});
  }
  why.push('حقق الحد الأعلى ('+hi+') — المستوى '+lv.ar+' يتطلب تكراره في حصتين قبل الزيادة');
  return Object.assign(base,{kind:'hold',color:'yellow',w:W,nextReps:hi,why,conf:2});
 }
 if(R&&full&&minR>=hi&&rir===0){return Object.assign(base,{kind:'hold',color:'yellow',w:W,nextReps:hi,why:['حقق '+hi+' تكرار لكن بجهد أقصى (RIR 0) — ثبّت الوزن وحاول بجهد أقل قبل الزيادة'],conf:2})}
 if(!R){return Object.assign(base,{kind:'hold',color:'yellow',w:W,why:['لا يوجد نطاق تكرارات مستهدف لهذا التمرين — حدّده في البرنامج ليُحسب القرار.'],conf:1})}
 if(!full)why.push('لم تكتمل كل المجموعات بنفس الوزن — كمّلها قبل أي زيادة');
 else if(minR<lo)why.push('أقل جولة ('+minR+') تحت الحد الأدنى '+lo+' — ثبّت الوزن حتى تصل إليه');
 else why.push('ثبّت الوزن وزوّد التكرارات: الهدف '+hi+' في كل الجولات (الآن أقل جولة '+minR+')');
 if(sig.length===1)why.push('إشارة واحدة للمراقبة: '+sig[0]+' — لا يكفي وحدها لتخفيض الحمل');
 return Object.assign(base,{kind:'hold',color:'yellow',w:W,nextReps:Math.min(hi,minR+(rir!=null&&rir>=3?2:1)),why,conf:2});
}

/* ===== تجميعات أسبوعية ===== */
function weekAgg(ss,today,from,to){
 const rows=ss.filter(s=>{const d=dayDiff(today,s.date);return d>=from&&d<to});
 let sets=0,vol=0,rirs=[],rest={n:0,ok:0};
 rows.forEach(s=>{sets+=s.sets.length;vol+=sessVol(s);if(s.rir!=null)rirs.push(s.rir);s.sets.forEach(x=>{if(x.rest&&x.rest.t>0){rest.n++;if(x.rest.a>=x.rest.t*0.85)rest.ok++}})});
 return {sessions:rows.length,sets,vol:Math.round(vol),rir:r1(avg(rirs)),rest};
}
const pctChange=(a,b)=>b>0?Math.round((a-b)/b*100):null;

/* ===== توصية التعب والاستشفاء للكابتن ===== */
function fatigueAdvice(o){
 const out=[];const rd=o.ready||{},down=o.downCount||0,avgRir=o.avgRir,ra=o.restAdh;
 if(o.deloadOn)return [{k:'deload',c:'red',t:'Deload مفعّل من الكابتن'}];
 if(rd.low&&down>=2)out.push({k:'deload',c:'red',t:'فكّر في أسبوع Deload: تعافٍ ضعيف مع تراجع في أكثر من تمرين'});
 else if(rd.low)out.push({k:'reduce',c:'yellow',t:'تعافٍ ضعيف: قلّل الحمل أو المجموعات حصة أو حصتين وراقب'});
 if(down>=1&&!rd.low)out.push({k:'review',c:'yellow',t:down+' تمرين يحتاج مراجعة حمل'});
 if(avgRir!=null&&avgRir<=0.8&&down>=1)out.push({k:'sets',c:'yellow',t:'الجهد قريب من الفشل باستمرار: قلّل المجموعات أو ثبّت الأوزان'});
 if(ra!=null&&ra<60)out.push({k:'rest',c:'yellow',t:'الالتزام بالراحة منخفض ('+ra+'%): ذكّره بالراحة أو عدّل المدة'});
 if(!out.length)out.push({k:'ok',c:'green',t:'استمر بنفس الحمل — لا مؤشرات تعب مقلقة'});
 return out;
}

root.CSHLMCore={LEVELS,levelOf,num,rirNum,ts,dayDiff,round,avg,r1,toU,fromU,fmtW,fmtSec,isCompound,parseRange,goalOf,GOALS,restRecommend,parseRestStr,rirTarget,sessionsFrom,byEx,e1rmSet,sessE1,sessVol,sessTop,prsOf,newPRs,readiness,analyze,weekAgg,pctChange,fatigueAdvice};
if(typeof module!=='undefined')module.exports=root.CSHLMCore;
})(typeof window!=='undefined'?window:globalThis);
/* ===================== واجهة المتدرب والكابتن ===================== */
(function(){
'use strict';
const C=window.CSHLMCore;if(!C||window.CSHLM)return;
const IS_TRAINEE=/trainee/i.test(location.pathname);
const $=id=>document.getElementById(id);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jget=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(_){return f}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const libOf=id=>{try{return (typeof EXERCISES!=='undefined'?EXERCISES:[]).find(e=>String(e.id)===String(id))||null}catch(_){return null}};
const COLORS={green:'#7fe0a8',yellow:'#f0c97a',red:'#ff8a8a',gray:'#93a1b8'};
const DOT={green:'🟢',yellow:'🟡',red:'🔴',gray:'⚪'};
const KIND_AR={up:'زيادة الحمل',hold:'تثبيت الحمل',down:'مراجعة/تخفيض الحمل',none:'لا بيانات'};
const sectionAr=s=>String(s||'').split('/')[0].trim()||'أخرى';
const L=s=>'<bdi dir="ltr">'+s+'</bdi>';
const rirHelp=()=>'<p class="lm-help">💡 <b>يعني إيه RIR؟</b> هو عدد التكرارات اللي كان لسه ممكن تعملها بعد آخر تكرار عملته، قبل ما تعجز خالص. مثال: لو وقفت وكنت تقدر تعمل تكراريين كمان اختار «2». لو مقدرتش تكمل ولا تكرار اختار «0». ومش لازم توصل للفشل في كل جولة.</p>';
const GLOSS=()=>'<details class="lm-gl"><summary>❓ يعني إيه المصطلحات دي؟</summary><dl>'
 +'<dt>RIR</dt><dd>كام تكرار كان لسه ممكن تعمله قبل ما توصل للفشل في آخر جولة. RIR 2 يعني كنت تقدر تعمل تكراريين كمان.</dd>'
 +'<dt>RPE</dt><dd>مقياس الجهد من 1 لـ 10. بيتحسب كده: RPE = 10 − RIR، يعني RIR 2 = RPE 8.</dd>'
 +'<dt>1RM التقديري (Estimated 1RM)</dt><dd>أقصى وزن تقدر ترفعه مرة واحدة بس. التطبيق بيقدّره من وزنك وتكراراتك، وهو مؤشر على قوتك من غير ما تجرّب وزن أقصى.</dd>'
 +'<dt>الحجم التدريبي (Volume)</dt><dd>الوزن × التكرارات × الجولات. بيقيس كمية الشغل اللي عملتها.</dd>'
 +'<dt>الرقم القياسي (PR)</dt><dd>أحسن أداء ليك في التمرين (أعلى وزن، أو أكتر تكرارات بوزن معين).</dd>'
 +'<dt>الراحة المستهدفة والفعلية</dt><dd>المستهدفة هي اللي التطبيق أو الكابتن حددها بين الجولات. الفعلية هي اللي التزمت بيها فعلًا تقريبًا.</dd>'
 +'<dt>تمرين مركّب (Compound) / عزل (Isolation)</dt><dd>المركّب بيشغّل أكتر من عضلة ومفاصل (زي الضغط والسكوات) وراحته أطول. العزل بيشغّل عضلة واحدة (زي الباي) وراحته أقصر.</dd>'
 +'<dt>أسبوع تخفيف (Deload)</dt><dd>أسبوع بتخفف فيه الأوزان أو الجولات عشان جسمك يرتاح ويرجع أقوى.</dd>'
 +'<dt>التدرج في الحمل (Progressive Overload)</dt><dd>إنك تزوّد الوزن أو التكرارات خطوة خطوة بدل ما تثبت على نفس الشغل.</dd>'
 +'</dl></details>';
const dstr=d=>{try{return new Date(C.ts(d)).toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'short'})}catch(_){return d}};

/* ===== بيئة المتدرب / الكابتن ===== */
const TE={
 st:()=>window.__CSH||null,
 logs:()=>TE.st()?TE.st().LOGS||[]:[],
 today:()=>TE.st()?TE.st().today():(typeof cairoToday==='function'?cairoToday():new Date().toISOString().slice(0,10)),
 plan:()=>{const T=TE.st()&&TE.st().T;return (T&&T.loadPlan)||{}},
 items:()=>{const T=TE.st()&&TE.st().T;return (T&&T.program&&T.program.items)||[]},
 day:()=>TE.st()?TE.st().day:0,
 ready:()=>TE.logs().filter(l=>l.kind==='ready'),
 pains:id=>TE.logs().some(l=>l.kind==='pain'&&String(l.exerciseId)===String(id)&&C.dayDiff(TE.today(),l.date)<=7),
 workouts:()=>TE.logs().filter(l=>l.kind==='workout')
};
const CS={cid:'',period:'30',sel:''};
const CE={
 clients:()=>jget('csh_clients_v1',[]),
 today:()=>{try{return typeof cairoToday==='function'?cairoToday():(typeof cairoToday==='function'?cairoToday():new Date().toISOString().slice(0,10))}catch(_){return (typeof cairoToday==='function'?cairoToday():new Date().toISOString().slice(0,10))}},
 plan:cid=>jget('csh_lm_plan_'+cid,{}),
 items:cid=>{const ps=jget('coachShshtawyPrograms',[]).filter(p=>p&&p.clientId===cid&&Array.isArray(p.items));const o=[];ps.forEach(p=>p.items.forEach(it=>o.push(it)));return o},
 ready:cid=>jget('csh_ready_v1',[]).filter(r=>r.clientId===cid),
 workouts:cid=>jget('csh_logs_v1',[]).filter(l=>l&&l.clientId===cid),
 pains:(cid,name)=>jget('csh_pain_v1',[]).some(p=>p.clientId===cid&&!p.done&&name&&p.exercise===name&&C.dayDiff(CE.today(),p.date||CE.today())<=7)
};
const env=()=>IS_TRAINEE?{today:TE.today(),plan:TE.plan(),items:TE.items(),ready:TE.ready(),logs:TE.workouts(),pain:(id)=>TE.pains(id),coach:false}
 :{today:CE.today(),plan:CE.plan(CS.cid),items:CE.items(CS.cid),ready:CE.ready(CS.cid),logs:CE.workouts(CS.cid),pain:(id,n)=>CE.pains(CS.cid,n),coach:true,cid:CS.cid};

/* ===== بناء سياق التمرين ===== */
function itemFor(E,exId){
 const its=E.items.filter(x=>String(x.id)===String(exId));
 return (IS_TRAINEE&&its.find(x=>(Number(x.day)||0)===TE.day()))||its[0]||null;
}
function build(E,exId,ss){
 const lib=libOf(exId),it=itemFor(E,exId),pe=(E.plan.ex&&E.plan.ex[exId])||{};
 const level=C.levelOf(E.plan.level||(IS_TRAINEE?'':(function(){const c=CE.clients().find(x=>x.id===CS.cid);return c&&c.level})())),unit=E.plan.unit==='lb'?'lb':'kg';
 const range=it?C.parseRange(it.reps):null,compound=C.isCompound(lib||{en:(ss[0]&&ss[0].name)||(it&&(it.en||it.ar))||''}),goal=C.goalOf(range);
 const last=ss[ss.length-1],name=(lib&&(lib.ar||lib.en))||(ss[0]&&ss[0].name)||(it&&(it.ar||it.en))||('تمرين '+exId);
 const rest=C.restRecommend({compound,goal,level,repsHi:range&&range.hi,lastRir:last&&last.rir});
 const rt=pe.rir&&pe.rir.lo!=null?pe.rir:C.rirTarget(goal,level);
 const sets=it?Math.max(1,parseInt(it.sets)||0)||(last?last.sets.length:3):(last?last.sets.length:3);
 const ready=C.readiness(E.ready,E.today,3);
 const pain=E.pain(exId,name);
 const tgt=range?{lo:range.lo,hi:range.hi,sets}:{sets};
 const a=C.analyze(ss,tgt,{level,unit,compound,ready,pain,rirTarget:rt});
 const dec=E.plan.dec&&E.plan.dec[exId];
 const decActive=!!(dec&&last&&Number(dec.at)>=Number(last.at||0));
 const progRest=it?C.parseRestStr(it.rest):0,restSec=Number(pe.rest)>0?Number(pe.rest):(progRest>0?progRest:rest.sec);
 return {exId,name,lib,it,pe,level,unit,range,compound,goal,tgt,sets,rest,restSec,restOver:Number(pe.rest)>0||progRest>0,rt,ready,pain,a,dec,decActive,ss,prs:C.prsOf(ss),newp:C.newPRs(ss),last};
}
const sessionsAll=E=>C.byEx(C.sessionsFrom(E.logs));

/* ===== رسم بياني خفيف SVG ===== */
function chart(pts,o){
 o=o||{};if(!pts.length)return '<div class="lm-empty">لا بيانات في هذه الفترة</div>';
 const W=300,H=118,P=24,col=o.color||'#e2b04e';
 let x0=Math.min(...pts.map(p=>p.t)),x1=Math.max(...pts.map(p=>p.t)),y0=Math.min(...pts.map(p=>p.y)),y1=Math.max(...pts.map(p=>p.y));
 if(x0===x1){x0-=864e5;x1+=864e5}if(y0===y1){y0-=1;y1+=1}
 const X=t=>(P+(t-x0)/(x1-x0)*(W-2*P)).toFixed(1),Y=v=>(H-P-(v-y0)/(y1-y0)*(H-2*P)).toFixed(1);
 const f=o.fmt||(v=>Math.round(v*10)/10);
 const line=pts.map((p,i)=>(i?'L':'M')+X(p.t)+' '+Y(p.y)).join(' ');
 const lp=pts[pts.length-1];
 return `<svg viewBox="0 0 ${W} ${H}" class="lm-chart" role="img" aria-label="${esc(o.label||'')}" style="direction:ltr"><path d="${line}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`
 +pts.map(p=>`<circle cx="${X(p.t)}" cy="${Y(p.y)}" r="3.2" fill="${col}"><title>${esc(p.d)} • ${esc(f(p.y))}</title></circle>`).join('')
 +`<text x="${P}" y="11" class="lm-ax">${esc(f(y1))}</text><text x="${P}" y="${H-8}" class="lm-ax">${esc(f(y0))}</text>`
 +`<text x="${W-P}" y="${H-8}" text-anchor="end" class="lm-ax">${esc(pts[pts.length-1].d)}</text><text x="${P+40}" y="${H-8}" class="lm-ax">${esc(pts[0].d)}</text>`
 +`<text x="${W-P}" y="11" text-anchor="end" class="lm-ax lm-last" fill="${col}">${esc(f(lp.y))}</text></svg>`;
}

/* ===== الراحة: تُستخدم من مؤقت المتدرب ===== */
const RT={};
function restFor(it,gi){
 if(gi||!it)return '';
 const E=env(),pe=(E.plan.ex&&E.plan.ex[it.id])||{};
 if(Number(pe.rest)>0)return Math.round(pe.rest)+' ث';
 if(it.rest)return '';
 const lib=libOf(it.id),range=C.parseRange(it.reps),lv=C.levelOf(E.plan.level);
 const ss=C.byEx(C.sessionsFrom(E.logs))[it.id]||[],last=ss[ss.length-1];
 return C.restRecommend({compound:C.isCompound(lib||{en:it.en||it.ar}),goal:C.goalOf(range),level:lv,repsHi:range&&range.hi,lastRir:last&&last.rir}).sec+' ث';
}
function restStart(exId,secs){RT[String(exId)]={start:Date.now(),t:Math.round(secs),used:false}}
function tagSet(exId,s){
 const r=RT[String(exId)];if(!r||r.used||!s)return;
 const a=Math.round((Date.now()-r.start)/1000);if(a<5||a>1500)return;
 s.rest={t:r.t,a};r.used=true;
}

/* ===== شريط التمرين داخل صفحة المتدرب ===== */
function stripHtml(c){
 const a=c.a,col=c.decActive?(c.dec.kind==='up'?'green':c.dec.kind==='down'?'red':'yellow'):a.color;
 let adv='';
 if(c.decActive){const d=c.dec,lbl=d.kind==='up'?'زوّد':d.kind==='down'?'خفّف':'ثبّت';adv=`${DOT[col]} قرار الكابتن: ${lbl}${d.w>0?' إلى '+C.fmtW(d.w,c.unit):''}${d.note?' — '+esc(d.note):''}`}
 else if(a.kind==='up')adv=`${DOT.green} جاهز للتقدم: جرّب ${C.fmtW(a.w,c.unit)} (+${a.pct}%)`;
 else if(a.kind==='hold')adv=`${DOT.yellow} ثبّت ${C.fmtW(a.w,c.unit)}${a.nextReps?' وحاول '+a.nextReps+' تكرار في كل الجولات':''}`;
 else if(a.kind==='down')adv=`${DOT.red} الأداء نازل — الكابتن هيراجع حملك. اشتغل بحذر وبلّغه لو في وجع`;
 const lastTxt=c.last?`آخر مرة ${esc(dstr(c.last.date))}: ${L(c.last.sets.map(s=>s.r).join('/'))} × ${C.fmtW(C.sessTop(c.last).w,c.unit)}${c.last.rir!=null?' • RIR '+c.last.rir:''}`:'أول مرة لك في التمرين ده';
 return `<div class="lm-row"><span>⏱ راحة ${C.fmtSec(c.restSec)}${c.restOver?' (حددها الكابتن)':''}</span><span>🎯 RIR ${L(c.rt.lo+'–'+c.rt.hi)} • RPE ${L((10-c.rt.hi)+'–'+(10-c.rt.lo))}</span></div>`
 +`<div class="lm-last">يعني تسيب ${c.rt.lo}–${c.rt.hi} تكرار فاضلين في آخر جولة (RIR) — مش لازم توصل للفشل</div><div class="lm-last">${lastTxt}</div>`+(adv?`<div class="lm-adv" style="border-color:${COLORS[col]}55;color:${COLORS[col]}">${adv}</div>`:'')
 +(c.newp.length?`<div class="lm-pr">🏆 رقم قياسي: ${c.newp.map(x=>esc(x.txt)).join(' • ')}</div>`:'')
 +`<button type="button" class="lm-btn" data-lm-open="${esc(c.exId)}">📈 السجل والتحليل</button>`;
}
let decoBusy=false;
function decorate(){
 if(!IS_TRAINEE||decoBusy)return;const root=$('prog');if(!root)return;
 decoBusy=true;
 try{
  const E=env(),all=sessionsAll(E);
  root.querySelectorAll('article.ex[data-id]').forEach(art=>{
   const id=art.dataset.id;let box=art.querySelector(':scope > .lmx');
   const c=build(E,id,all[id]||[]);const html=stripHtml(c);
   if(!box){box=document.createElement('div');box.className='lmx';box.dataset.lmid=id;art.appendChild(box)}
   if(box.dataset.sig!==html){box.innerHTML=html;box.dataset.sig=html}
   if(!art.querySelector('.rest')&&c.restSec&&!art.querySelector('.lm-rest')){
    const b=document.createElement('button');b.type='button';b.className='rest lm-rest';b.dataset.rest=c.restSec+' ث';b.textContent='⏱ ابدأ الراحة ('+C.fmtSec(c.restSec)+')';box.insertBefore(b,box.firstChild);
   }
  });
 }catch(e){console.error('lm decorate',e)}
 decoBusy=false;
}

/* ===== ملخص المتدرب في تبويب السجل ===== */
function dashHtml(E,cid){
 const all=sessionsAll(E),ids=Object.keys(all),flat=[].concat(...ids.map(k=>all[k]));
 if(!flat.length)return '';
 const cur=C.weekAgg(flat,E.today,0,7),prev=C.weekAgg(flat,E.today,7,14);
 const lv=C.levelOf(E.plan.level),unit=E.plan.unit==='lb'?'lb':'kg';
 const prog=[],stag=[],dec=[],prsw=[];const mus={};
 ids.forEach(id=>{
  const c=build(E,id,all[id]);
  if(c.a.kind==='up')prog.push(c.name);else if(c.a.kind==='down')dec.push(c.name);
  else if(all[id].length>=3&&(function(){const s=all[id].slice(-3).map(C.sessE1).filter(Boolean);return s.length===3&&Math.max(...s)<=s[0]*1.01&&C.dayDiff(E.today,all[id][all[id].length-3].date)>=10})())stag.push(c.name);
  if(c.newp.length&&C.dayDiff(E.today,c.last.date)<=14)prsw.push(c.name+' ('+c.newp[0].txt+')');
  all[id].forEach(s=>{if(C.dayDiff(E.today,s.date)<7){const g=sectionAr(c.lib&&c.lib.section);mus[g]=(mus[g]||0)+s.sets.length}});
 });
 const lim=C.LEVELS[lv].sets[1],mk=Object.keys(mus).sort((a,b)=>mus[b]-mus[a]);
 const vc=C.pctChange(cur.vol,prev.vol),ra=cur.rest.n?Math.round(cur.rest.ok/cur.rest.n*100):null;
 const li=a=>a.length?a.map(esc).join('، '):'—';
 return `<section class="lm-card" id="lmDash"><h3>🏋️ إدارة الحمل التدريبي <small>${C.LEVELS[lv].ar} • ${C.LEVELS[lv].en}</small></h3>`
 +(E.plan.deload&&E.plan.deload.on?`<div class="lm-deload">🔻 الكابتن فعّل أسبوع تخفيف (Deload)${E.plan.deload.note?' — '+esc(E.plan.deload.note):''}</div>`:'')
 +`<div class="lm-grid"><div><b>${cur.sets}</b><small>مجموعة هذا الأسبوع${prev.sets?' ('+(cur.sets>=prev.sets?'+':'')+(cur.sets-prev.sets)+')':''}</small></div>`
 +`<div><b>${esc(C.fmtW(cur.vol,unit).replace(/ (كجم|lb)$/,''))}</b><small>حجم التدريب (${unit==='lb'?'lb':'كجم'})${vc!=null?' '+(vc>=0?'+':'')+vc+'%':''}</small></div>`
 +`<div><b>${cur.rir!=null?cur.rir:'—'}</b><small>متوسط RIR${cur.rir!=null?' • RPE '+C.r1(10-cur.rir):''}</small></div>`
 +`<div><b>${ra!=null?ra+'%':'—'}</b><small>الالتزام بالراحة</small></div></div>`
 +`<p class="lm-l">🟢 جاهز للتقدم: ${li(prog)}</p><p class="lm-l">🟡 لم يتحسن مؤخرًا: ${li(stag)}</p><p class="lm-l">🔴 يحتاج مراجعة: ${li(dec)}</p>`
 +(prsw.length?`<p class="lm-l">🏆 أرقام قياسية: ${li(prsw)}</p>`:'')
 +(mk.length?`<div class="lm-mus">${mk.map(g=>`<div><span>${esc(g)}</span><i style="width:${Math.min(100,Math.round(mus[g]/lim*100))}%;background:${mus[g]>lim?COLORS.red:mus[g]>=lim*0.6?COLORS.green:COLORS.yellow}"></i><em>${mus[g]}</em></div>`).join('')}</div><small class="lm-n">عدد المجموعات الأسبوعية لكل عضلة — الأحمر فوق ${lim} (حسب مستواك).</small>`:'')
 +GLOSS()+`</section>`;
}
function decorateHist(){
 if(!IS_TRAINEE)return;const h=$('hist');if(!h)return;
 try{
  const html=dashHtml(env());const old=h.querySelector(':scope > #lmDash');
  if(!html){if(old)old.remove();return}
  const sig=html;if(old&&old.dataset.sig===sig)return;
  const tmp=document.createElement('div');tmp.innerHTML=html;const n=tmp.firstElementChild;n.dataset.sig=sig;
  if(old)old.replaceWith(n);else h.insertBefore(n,h.firstChild);
 }catch(e){console.error('lm hist',e)}
}

/* ===== شاشة سجل التمرين (للمتدرب والكابتن) ===== */
function sheetHtml(exId){
 const E=env(),all=sessionsAll(E),ss=all[exId]||[],c=build(E,exId,ss),P=CS.period,u=c.unit;
 const inP=ss.filter(s=>P==='all'||C.dayDiff(E.today,s.date)<=Number(P));
 const pt=f=>inP.map(s=>({t:C.ts(s.date),y:f(s),d:dstr(s.date)})).filter(p=>p.y!=null);
 const a=c.a,col=c.decActive?(c.dec.kind==='up'?'green':c.dec.kind==='down'?'red':'yellow'):a.color;
 const cur=C.weekAgg(ss,E.today,0,7),prev=C.weekAgg(ss,E.today,7,14),coach=E.coach;
 const showAdv=coach||a.kind!=='down'||c.decActive;
 const sugW=c.decActive?c.dec.w:a.w;
 const pr=c.prs;
 let h=`<div class="lm-bg" data-lm-act="close"><div class="lm-sheet" role="dialog" aria-modal="true"><div class="lm-hd"><b>${esc(c.name)}</b><button type="button" class="lm-x" data-lm-act="close" aria-label="إغلاق">✕</button></div>`;
 h+=`<div class="lm-tgt"><div><small>الوزن المستهدف للحصة القادمة</small><b>${sugW!=null&&showAdv?C.fmtW(sugW,u):(a.W?C.fmtW(a.W,u):'—')}</b></div><div><small>المجموعات × التكرارات</small><b>${L(c.sets+' × '+(c.range?(c.range.lo===c.range.hi?c.range.lo:c.range.lo+'–'+c.range.hi):'—'))}</b></div><div><small>الراحة المقترحة</small><b>${C.fmtSec(c.restSec)}</b></div><div><small>RIR / RPE المستهدف</small><b>${L(c.rt.lo+'–'+c.rt.hi+' / '+(10-c.rt.hi)+'–'+(10-c.rt.lo))}</b></div></div>`;
 h+=`<p class="lm-why">RIR ${L(c.rt.lo+'–'+c.rt.hi)} يعني تسيب ${c.rt.lo}–${c.rt.hi} تكرار فاضلين في آخر جولة قبل الفشل، وRPE هو نفس الفكرة من 10 (RPE = 10 − RIR).</p><p class="lm-why">${esc(c.rest.why)}${c.restOver?' • محدّدة من الكابتن':' • مقترحة وقابلة للتعديل من الكابتن'}</p>`;
 /* التوصية */
 if(c.decActive){h+=`<div class="lm-rec" style="border-color:${COLORS[col]}"><b>${DOT[col]} قرار الكابتن: ${KIND_AR[c.dec.kind]}${c.dec.w>0?' → '+C.fmtW(c.dec.w,u):''}</b>${c.dec.note?`<p>${esc(c.dec.note)}</p>`:''}</div>`}
 else if(a.kind!=='none'){
  const title=a.kind==='up'?`اقتراح: زيادة الوزن إلى ${C.fmtW(a.w,u)} (+${a.pct}%)`:a.kind==='down'?(coach?`اقتراح: مراجعة الحمل — ${a.w!=null?'تخفيض إلى '+C.fmtW(a.w,u)+' (−'+a.pct+'%)':'تخفيض '+a.pct+'%'}`:'الكابتن سيراجع حملك في هذا التمرين'):`اقتراح: تثبيت الوزن${a.nextReps?' وهدف '+a.nextReps+' تكرار':''}`;
  h+=`<div class="lm-rec" style="border-color:${COLORS[col]}"><b>${DOT[col]} ${title}</b>`+(coach||a.kind!=='down'?`<ul>${a.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:'')+(coach&&a.alt?`<p>${esc(a.alt)}</p>`:'')+`<small>${coach?'التوصية اقتراح فقط — القرار النهائي للكابتن':'اقتراح مبني على أدائك وجهدك (RIR) — الكابتن يستطيع تعديله'}</small></div>`;
 }else h+=`<div class="lm-rec" style="border-color:${COLORS.gray}"><b>⚪ سجّل أول حصة لهذا التمرين ليبدأ التحليل</b></div>`;
 if(c.pain)h+=`<div class="lm-deload">⚠️ ألم مُبلَّغ عنه في هذا التمرين خلال آخر 7 أيام</div>`;
 /* الأرقام القياسية */
 if(ss.length){
  h+=`<div class="lm-prs"><h4>🏆 الأرقام القياسية (Personal Records)</h4><div class="lm-grid">`
  +`<div><b>${pr.maxW?C.fmtW(pr.maxW.w,u)+' × '+pr.maxW.r:'—'}</b><small>أعلى وزن${pr.maxW?' • '+esc(dstr(pr.maxW.date)):''}</small></div>`
  +`<div><b>${pr.bestE1?C.fmtW(pr.bestE1.v,u):'—'}</b><small>أفضل 1RM تقديري${pr.bestE1?' • '+esc(dstr(pr.bestE1.date)):''}</small></div>`
  +`<div><b>${pr.bestSet?C.fmtW(pr.bestSet.w,u)+' × '+pr.bestSet.r:'—'}</b><small>أفضل مجموعة${pr.bestSet?' • '+esc(dstr(pr.bestSet.date)):''}</small></div>`
  +`<div><b>${pr.bestVol?Math.round(C.toU(pr.bestVol.v,u)).toLocaleString('en'):'—'}</b><small>أعلى حجم في حصة${pr.bestVol?' • '+esc(dstr(pr.bestVol.date)):''}</small></div></div>`
  +(c.newp.length?`<p class="lm-pr">🏆 في آخر حصة: ${c.newp.map(x=>esc(x.txt)).join(' • ')}</p>`:'')+`</div>`;
 }
 /* مقارنة الأسبوع */
 if(ss.length){const vc=C.pctChange(cur.vol,prev.vol);h+=`<p class="lm-why">هذا الأسبوع: ${cur.sets} مجموعة • حجم ${Math.round(C.toU(cur.vol,u)).toLocaleString('en')}${vc!=null?' ('+(vc>=0?'+':'')+vc+'% عن الأسبوع السابق)':''}. زيادة الحجم وحدها لا تعني تحسّن القوة.</p>`}
 /* الفترة */
 h+=`<div class="lm-chips">${[['7','7 أيام'],['30','30 يومًا'],['90','3 أشهر'],['180','6 أشهر'],['all','الكل']].map(x=>`<button type="button" class="${P===x[0]?'on':''}" data-lm-act="period" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 h+=`<h4>الوزن (أعلى جولة)</h4>${chart(pt(s=>C.toU(C.sessTop(s).w,u)),{label:'الوزن'})}`;
 h+=`<h4>القوة التقديرية Estimated 1RM</h4>${chart(pt(s=>{const e=C.sessE1(s);return e==null?null:C.toU(e,u)}),{color:'#7fe0a8',label:'1RM'})}`;
 h+=`<h4>إجمالي التكرارات</h4>${chart(pt(s=>s.sets.reduce((n,x)=>n+x.r,0)),{color:'#8ab4ff',label:'التكرارات',fmt:v=>Math.round(v)})}`;
 h+=`<h4>الحجم التدريبي (Volume)</h4>${chart(pt(s=>C.toU(C.sessVol(s),u)),{color:'#c79bff',label:'الحجم',fmt:v=>Math.round(v)})}`;
 /* الجدول */
 if(inP.length){h+=`<h4>الحصص السابقة</h4><div class="lm-tw"><table class="lm-t"><thead><tr><th>التاريخ</th><th>المجموعات</th><th>RIR/RPE</th><th>الراحة الفعلية*</th></tr></thead><tbody>`
  +inP.slice().reverse().map(s=>{const rs=s.sets.filter(x=>x.rest);const rtxt=rs.length?rs.map(x=>C.fmtSec(x.rest.a)).join(' • ')+' / '+C.fmtSec(rs[0].rest.t):'—';
   return `<tr><td>${esc(dstr(s.date))}</td><td dir="ltr">${s.sets.map(x=>Math.round(C.toU(x.w,u)*10)/10+'×'+x.r).join('  ')}</td><td>${s.rir!=null?s.rir+' / '+(10-s.rir):'—'}</td><td>${rtxt}</td></tr>`}).join('')
  +`</tbody></table></div><small class="lm-n">* الراحة الفعلية = الزمن من بدء مؤقت الراحة حتى تسجيل الجولة التالية (يشمل وقت أداء الجولة تقريبًا) مقابل الراحة المستهدفة.</small>`}
 /* أدوات الكابتن */
 if(coach&&CS.cid){
  const pe=c.pe||{};
  h+=`<div class="lm-co"><h4>قرار الكابتن</h4><div class="lm-f"><select id="lmDK"><option value="up"${a.kind==='up'?' selected':''}>زيادة</option><option value="hold"${a.kind==='hold'||a.kind==='none'?' selected':''}>تثبيت</option><option value="down"${a.kind==='down'?' selected':''}>تخفيض</option></select><input id="lmDW" type="number" step="any" inputmode="decimal" placeholder="الوزن (${u==='lb'?'lb':'كجم'})" value="${a.w!=null&&a.kind!=='none'?Math.round(C.toU(a.w,u)*10)/10:''}"><input id="lmDN" type="text" maxlength="160" placeholder="ملاحظة للمتدرب"></div><button type="button" class="lm-btn on" data-lm-act="decide" data-id="${esc(exId)}">حفظ القرار وإرساله للمتدرب</button>`
  +`<h4>إعدادات هذا التمرين لهذا المتدرب</h4><div class="lm-f"><input id="lmRS" type="number" min="15" max="600" step="15" inputmode="numeric" placeholder="الراحة (ثانية)" value="${pe.rest||''}"><input id="lmR1" type="number" min="0" max="5" inputmode="numeric" placeholder="RIR من" value="${pe.rir&&pe.rir.lo!=null?pe.rir.lo:''}"><input id="lmR2" type="number" min="0" max="5" inputmode="numeric" placeholder="RIR إلى" value="${pe.rir&&pe.rir.hi!=null?pe.rir.hi:''}"></div><button type="button" class="lm-btn" data-lm-act="exset" data-id="${esc(exId)}">حفظ الإعدادات</button><small class="lm-n">اترك الراحة فارغة للعودة للقيمة المقترحة تلقائيًا.</small></div>`;
 }
 return h+GLOSS()+`</div></div>`;
}
let openId=null;
function openSheet(id){openId=String(id);CS.period=CS.period||'30';let m=$('lmSheetHost');if(!m){m=document.createElement('div');m.id='lmSheetHost';document.body.appendChild(m)}m.innerHTML=sheetHtml(id);document.documentElement.classList.add('lm-lock')}
function closeSheet(){openId=null;const m=$('lmSheetHost');if(m)m.innerHTML='';document.documentElement.classList.remove('lm-lock')}

/* ===== حفظ خطة الحمل (الكابتن فقط) ===== */
async function savePlan(plan){
 const cid=CS.cid;if(!cid)throw new Error('اختر متدربًا أولًا');
 plan.v=1;plan.hist=(plan.hist||[]).slice(-300);jset('csh_lm_plan_'+cid,plan);
 const links=jget('csh_online_links_v1',{}),l=links[cid];
 if(!l||!l.tid)return 'local';
 const S=window.__cshS,fb=window.__cshFb;if(!S||!fb)return 'local';
 const api=await fb();await api.updateDoc(api.doc(S.db,'trainees',l.tid),{loadPlan:plan,updatedAt:Date.now()});
 return 'cloud';
}
async function pullPlan(cid){
 try{const links=jget('csh_online_links_v1',{}),l=links[cid];if(!l||!l.tid||!window.__cshFb)return;
  const api=await window.__cshFb(),s=await api.getDoc(api.doc(window.__cshS.db,'trainees',l.tid));
  const lp=s.exists()?s.data().loadPlan:null;if(lp&&JSON.stringify(lp)!==JSON.stringify(CE.plan(cid))){jset('csh_lm_plan_'+cid,lp);if(CS.cid===cid)coachRender(true)}}catch(_){}
}
function toast(m){try{if(typeof window.toast==='function')return window.toast(m)}catch(_){}try{const t=document.createElement('div');t.className='lm-toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}catch(_){}}

async function decide(id){
 const E=env(),all=sessionsAll(E),ss=all[id]||[],c=build(E,id,ss),u=c.unit;
 const kind=$('lmDK').value,wv=C.num($('lmDW').value),note=String($('lmDN').value||'').trim().slice(0,160);
 const plan=JSON.parse(JSON.stringify(CE.plan(CS.cid)));plan.dec=plan.dec||{};plan.hist=plan.hist||[];
 const w=wv!=null?C.fromU(wv,u):null,from=c.a.W!=null?c.a.W:null;
 plan.dec[id]={kind,w,note,at:Date.now(),by:'coach'};
 plan.hist.push({at:Date.now(),id:String(id),n:c.name,kind,from,to:w,note,sug:c.a.kind});
 try{const r=await savePlan(plan);toast(r==='cloud'?'تم حفظ القرار وإرساله للمتدرب ✓':'تم الحفظ على الجهاز — اربط المتدرب لإرساله');}catch(e){console.error(e);toast('تم الحفظ محليًا فقط — تعذر الإرسال')}
 closeSheet();coachRender(true);
}
async function exSet(id){
 const plan=JSON.parse(JSON.stringify(CE.plan(CS.cid)));plan.ex=plan.ex||{};const o=plan.ex[id]||{};
 const rs=C.num($('lmRS').value),a=C.num($('lmR1').value),b=C.num($('lmR2').value);
 if(rs&&rs>=15&&rs<=600)o.rest=Math.round(rs);else delete o.rest;
 if(a!=null&&b!=null&&a>=0&&b>=a&&b<=5)o.rir={lo:a,hi:b};else delete o.rir;
 plan.ex[id]=o;
 try{const r=await savePlan(plan);toast(r==='cloud'?'تم حفظ الإعدادات ✓':'تم الحفظ على الجهاز')}catch(e){toast('تم الحفظ محليًا فقط')}
 openSheet(id);coachRender(true);
}

/* ===== صفحة الكابتن: Training Load Management ===== */
function alertsFor(E,all){
 const out=[];const ids=Object.keys(all);let down=0;
 ids.forEach(id=>{
  const ss=all[id],c=build(E,id,ss),last=ss[ss.length-1],nm=c.name;
  if(c.a.kind==='down'&&!c.decActive){down++;out.push({c:'red',t:'يحتاج مراجعة حمل: '+nm+' — '+c.a.why.slice(0,2).join(' + '),id})}
  else if(c.a.kind==='up'&&!c.decActive)out.push({c:'green',t:'جاهز لزيادة الحمل: '+nm+' → '+C.fmtW(c.a.w,c.unit),id});
  if(c.newp.length&&C.dayDiff(E.today,last.date)<=7)out.push({c:'green',t:'رقم قياسي جديد في '+nm+' ('+c.newp[0].txt+')',id});
  if(ss.length>=4){const e=ss.slice(-4).map(C.sessE1);if(e.every(x=>x)&&Math.max(e[1],e[2],e[3])<=e[0]*1.01&&C.dayDiff(E.today,ss[ss.length-4].date)>=10)out.push({c:'yellow',t:'ثبات الأداء لفترة: '+nm,id})}
  if(ss.length>=3){const e=ss.slice(-3).map(C.sessE1);if(e.every(x=>x)&&e[1]<e[0]*0.98&&e[2]<e[1]*0.98)out.push({c:'red',t:'انخفاض متكرر في الأداء: '+nm,id})}
 });
 const flat=[].concat(...ids.map(k=>all[k])),cur=C.weekAgg(flat,E.today,0,7),prev=C.weekAgg(flat,E.today,7,14),vc=C.pctChange(cur.vol,prev.vol);
 if(vc!=null&&vc>=30&&cur.sets>=prev.sets+4)out.push({c:'yellow',t:'ارتفاع كبير في الحجم التدريبي هذا الأسبوع (+'+vc+'%)'});
 const w2=C.weekAgg(flat,E.today,0,14);if(w2.rest.n>=6&&w2.rest.ok/w2.rest.n<0.6)out.push({c:'yellow',t:'عدم الالتزام بفترات الراحة المحددة ('+Math.round(w2.rest.ok/w2.rest.n*100)+'%)'});
 try{muscleAlerts(all,ids,E.today).forEach(x=>out.push(x))}catch(_){}
 return {out,down,cur,prev,flat};
}
/* ===== حجم العضلات: الفعلي + المخطط + قفزات الحجم + أيام الراحة (للكابتن) ===== */
const fxn=n=>Number.isInteger(n)?String(n):(Math.round(n*10)/10).toString();
function muscleTargets(id){
 const X=window.CSH_ENC&&window.CSH_ENC._internals,rec=X&&X.rec,GR=X&&X.GROUPS;
 const r=(rec&&GR)?rec(id):null;let tg=[];
 if(r){GR.forEach((g,ix)=>{if(r.primary_muscles.some(k=>g.m.includes(k)))tg.push({g,w:1,ix});else if(r.secondary_muscles.some(k=>g.m.includes(k)))tg.push({g,w:.5,ix})})}
 if(!tg.length){const lib=libOf(id),nm=sectionAr(lib&&lib.section);tg=[{g:{k:'s_'+nm,ar:nm,r:null},w:1,ix:99}]}
 return tg;
}
const newAgg=(t)=>({g:t.g,ix:t.ix,d:[0,0,0,0],i:[0,0,0,0],day:{},dates:{},last:null,plan:0});
function muscleAgg(all,ids,today){
 const agg={};
 ids.forEach(id=>{const tg=muscleTargets(id);
  (all[id]||[]).forEach(s=>{const d=C.dayDiff(today,s.date);if(!(d>=0))return;const n=(s.sets||[]).length;if(!n)return;
   tg.forEach(t=>{const a=agg[t.g.k]||(agg[t.g.k]=newAgg(t));
    if(t.w===1&&(a.last===null||d<a.last))a.last=d;
    if(d>=28)return;
    const w=Math.floor(d/7);
    if(t.w===1){a.d[w]+=n;a.dates[s.date]=1}else a.i[w]+=n*.5;
    if(w===0)a.day[s.date]=(a.day[s.date]||0)+n*t.w})})});
 return agg;
}
/* جولات البرنامج المخطط (أحدث برنامج مربوط بالمتدرب) لكل عضلة، والبرنامج بكل أيامه = أسبوع */
function addPlanned(agg,cid){
 const p=jget('coachShshtawyPrograms',[]).filter(x=>x&&x.clientId===cid&&Array.isArray(x.items))[0];
 if(!p)return null;
 p.items.forEach(it=>{const id=it.id!==undefined?it.id:it.exerciseId,n=Math.max(0,Number(it.sets)||0);if(!n)return;
  muscleTargets(id).forEach(t=>{const a=agg[t.g.k]||(agg[t.g.k]=newAgg(t));a.plan+=n*t.w})});
 return p.name||'البرنامج';
}
/* قفزة الحجم: +25% أو أكثر عن الأسبوع السابق وبفارق 3 جولات على الأقل */
function jumpOf(a){const t=a.d[0]+a.i[0],pv=a.d[1]+a.i[1];return (pv>0&&t>=pv*1.25&&t-pv>=3)?{t,pv,pct:Math.round((t-pv)/pv*100)}:null}
/* تدريب نفس العضلة (مباشر) في يومين متتاليين أو أقل خلال آخر 7 أيام */
function shortGap(a,today){
 const ds=Object.keys(a.dates).filter(x=>C.dayDiff(today,x)<7).sort();
 for(let i=1;i<ds.length;i++)if(C.dayDiff(ds[i],ds[i-1])<=1)return [ds[i-1],ds[i]];
 return null;
}
function muscleAlerts(all,ids,today){
 const agg=muscleAgg(all,ids,today),out=[];
 Object.values(agg).sort((x,y)=>x.ix-y.ix).forEach(a=>{
  const j=jumpOf(a);
  if(j)out.push({c:'yellow',t:'قفزة في حجم '+a.g.ar+': '+fxn(j.pv)+' ← '+fxn(j.t)+' جولة (زيادة '+j.pct+'%) — راقب التعافي وفكّر في تثبيت الحجم'});
  const g=shortGap(a,today);
  if(g)out.push({c:'yellow',t:a.g.ar+' اتدربت مباشرة في يومين متقاربين ('+dstr(g[0])+' و'+dstr(g[1])+') — أقل من 48 ساعة راحة'});
 });
 return out;
}
function muscleCard(all,ids,today,lv){
 const X=window.CSH_ENC&&window.CSH_ENC._internals,rg=X&&X.rangeOf;
 const lim=C.LEVELS[lv].sets[1],DAYMS=864e5,fx=fxn;
 const agg=muscleAgg(all,ids,today),progName=addPlanned(agg,CS.cid);
 const rows=Object.values(agg).filter(a=>a.d[0]+a.i[0]>0||a.plan>0).sort((x,y)=>x.ix-y.ix||(y.d[0]+y.i[0])-(x.d[0]+x.i[0]));
 if(!rows.length)return '';
 const days=[];for(let k=6;k>=0;k--){const t=C.ts(today)-k*DAYMS,iso=new Date(t).toISOString().slice(0,10);let nm='';try{nm=new Date(t).toLocaleDateString('ar-EG-u-nu-latn',{weekday:'short',timeZone:'UTC'})}catch(_){}days.push({iso,nm})}
 const rngOf=a=>{if(a.g.r&&rg){const x=rg(a.g);return [x[0],x[1]]}return null};
 const scale=Math.max(1,...rows.map(a=>{const r=rngOf(a);return Math.max(a.d[0]+a.i[0],a.plan,r?r[1]:lim)}));
 let D=0,I=0,pT=0,PL=0;rows.forEach(a=>{D+=a.d[0];I+=a.i[0];pT+=a.d[1]+a.i[1];PL+=a.plan});
 const ago=n=>n===0?'النهارده':n===1?'امبارح':'منذ '+n+' أيام';
 const rest=[],hot=[];
 const body=rows.map(a=>{
  const t=a.d[0]+a.i[0],pv=a.d[1]+a.i[1],r=rngOf(a),j=jumpOf(a),gp=shortGap(a,today);
  let st='ok';if(r){if(t>r[1])st='high';else if(r[0]>0&&t<r[0])st='low'}else{st=t>lim?'high':t>=lim*.6?'ok':'low'}
  const lab={ok:'في النطاق',low:'أقل من المرجعي',high:'أعلى من المرجعي'}[st];
  const col=st==='high'?COLORS.red:st==='low'?COLORS.yellow:COLORS.green;
  const df=t-pv,chg=pv===0?'جديدة هذا الأسبوع':df===0?'ثابتة عن الأسبوع السابق':(df>0?'▲ زيادة ':'▼ نقص ')+fx(Math.abs(df))+' عن الأسبوع السابق';
  const trend=[3,2,1,0].map(w=>fx(a.d[w]+a.i[w])).join(' ← ');
  const ready=a.last!==null&&a.last>=2;if(a.last!==null){(ready?rest:hot).push(a.g.ar)}
  const rcv=a.last===null?'':`<span class="lm-bdg ${ready?'ok':'warn'}">${ready?'✓ مرتاحة':'⏳ بتتعافى'} • آخر تدريب مباشر ${ago(a.last)}</span>`;
  const pct=a.plan>0?Math.round(t/a.plan*100):null,pcol=pct==null?'':(pct<70?COLORS.yellow:pct>130?COLORS.red:COLORS.green);
  const pl=a.plan>0?`<div class="lm-mv-m"><span>المخطط في البرنامج: <b>${fx(a.plan)}</b> • المنفذ: <b>${fx(t)}</b></span><span style="color:${pcol};font-weight:700">${pct}% ${pct<70?'تقصير':pct>130?'أعلى من الخطة':'ملتزم'}</span></div>`:'';
  const flags=(j?`<span class="lm-bdg bad">⚠ قفزة حجم بنسبة ${j.pct}%</span>`:'')+(gp?`<span class="lm-bdg warn">أقل من 48 ساعة بين حصتين</span>`:'')+rcv;
  return `<div class="lm-mv"><div class="lm-mv-h"><span class="lm-mv-n">${esc(a.g.ar)}</span><b style="color:${col}">${fx(t)}<small> جولة</small></b></div>`
  +`<div class="lm-mv-bar">${a.plan>0?`<u style="inset-inline-start:${Math.min(100,a.plan/scale*100)}%"></u>`:''}<i class="d" style="width:${Math.min(100,a.d[0]/scale*100)}%;background:${col}"></i><i class="s" style="width:${Math.min(100,a.i[0]/scale*100)}%;background:${col}"></i></div>`
  +`<div class="lm-mv-m"><span>${a.i[0]>0?fx(a.d[0])+' مباشرة + '+fx(a.i[0])+' غير مباشرة':(t>0?'كلها مباشرة':'لم تُنفَّذ هذا الأسبوع')}</span><span style="color:${col};font-weight:700">${lab}${r?' ('+r[0]+'–'+r[1]+')':''}</span></div>`
  +pl+`<div class="lm-mv-m"><span>${chg}</span><span>آخر 4 أسابيع: ${L(trend)}</span></div>`
  +(flags?`<div class="lm-mv-f">${flags}</div>`:'')
  +`<div class="lm-mv-d">${days.map(d=>{const c=a.day[d.iso]||0;return `<span class="${c?'on':''}" title="${esc(d.iso)}"><b>${c?fx(c):'·'}</b><small>${esc(d.nm)}</small></span>`}).join('')}</div></div>`}).join('');
 const wd=pT?C.pctChange(D+I,pT):null;
 return `<div class="lm-card"><h3>الحجم الأسبوعي لكل عضلة</h3><div class="lm-grid"><div><b>${fx(D+I)}</b><small>إجمالي جولات آخر 7 أيام${wd!=null?' '+L('('+(wd>=0?'+':'')+wd+'%)'):''}</small></div><div><b>${fx(D)}</b><small>مباشرة</small></div><div><b>${fx(I)}</b><small>غير مباشرة (نصف جولة)</small></div>${PL>0?`<div><b>${PL>0?Math.round((D+I)/PL*100):0}%</b><small>الالتزام بالبرنامج (${fx(D+I)} من ${fx(PL)})</small></div>`:''}</div>`
  +((rest.length||hot.length)?`<div class="lm-rcv">${hot.length?`<p>⏳ بتتعافى (أقل من 48 ساعة): <b>${hot.map(esc).join('، ')}</b></p>`:''}${rest.length?`<p>✓ مرتاحة وجاهزة: <b>${rest.map(esc).join('، ')}</b></p>`:''}</div>`:'')
  +`<div class="lm-mvs">${body}</div><small class="lm-n">العضلة الأساسية = جولة والمساعدة = نصف جولة. الخط الرأسي على الشريط = جولات البرنامج المخطط${progName?' ('+esc(progName)+')':''}. المربعات السبعة توزيع آخر 7 أيام. كلها مؤشرات للكابتن ولا يتغير شيء تلقائيًا.</small></div>`;
}

/* ===== صندوق اقتراحات النظام: اعتمد / تجاهل ===== */
function inboxItems(E,all,ids,plan,fa){
 const out=[],ign=plan.ign||{};
 const ignored=(key,lastDate)=>{const g=ign[key];if(!g||!g.d)return false;return lastDate?String(g.d)>=String(lastDate):C.dayDiff(E.today,g.d)<7};
 ids.forEach(id=>{
  const ss=all[id],c=build(E,id,ss);
  if(c.decActive||(c.a.kind!=='up'&&c.a.kind!=='down')||!c.last||ignored('ex:'+id,c.last.date))return;
  const w=(typeof c.a.w==='number'&&c.a.w>0)?c.a.w:null;
  out.push({key:'ex:'+id,id,kind:c.a.kind,ord:c.a.kind==='down'?0:2,
   t:c.name,act:c.a.kind==='up'?'زيادة الحمل'+(w!=null?' → '+C.fmtW(w,c.unit):''):'مراجعة / تخفيض الحمل'+(w!=null?' → '+C.fmtW(w,c.unit):''),why:(c.a.why||[]).slice(0,2).join(' + ')});
 });
 const dl=fa.find(x=>x.k==='deload');
 if(dl&&!(plan.deload&&plan.deload.on)&&!ignored('deload'))out.push({key:'deload',kind:'deload',ord:1,t:'أسبوع تخفيف (Deload)',act:'تفعيل Deload للمتدرب',why:dl.t});
 return out.sort((x,y)=>x.ord-y.ord);
}
function inboxCard(E,all,ids,plan,fa){
 const it=inboxItems(E,all,ids,plan,fa),COL={down:COLORS.red,deload:COLORS.red,up:COLORS.green};
 const rows=it.slice(0,10).map(x=>`<div class="lm-inb" style="border-color:${COL[x.kind]}66"><div class="lm-inb-t"><b>${x.kind==='up'?DOT.green:DOT.red} ${esc(x.t)}</b><span style="color:${COL[x.kind]}">${esc(x.act)}</span>${x.why?`<small>${esc(x.why)}</small>`:''}</div><div class="lm-inb-a"><button type="button" class="lm-btn on" data-lm-act="inb" data-op="ok" data-key="${esc(x.key)}">اعتمد</button><button type="button" class="lm-btn" data-lm-act="inb" data-op="ign" data-key="${esc(x.key)}">تجاهل</button>${x.id?`<button type="button" class="lm-btn" data-lm-open="${esc(x.id)}">تفاصيل</button>`:''}</div></div>`).join('');
 return `<div class="lm-card"><h3>اقتراحات النظام${it.length?` <span class="lm-cnt">${it.length}</span>`:''}</h3><p class="lm-l">لا يتغير أي شيء إلا بعد اعتمادك. «اعتمد» يسجّل قرارك ويرسله للمتدرب، و«تجاهل» يخفي الاقتراح لحد ما يظهر أداء جديد.</p>${rows||'<p class="lm-l">لا اقتراحات معلّقة الآن ✅</p>'}${it.length>10?`<small class="lm-n">و${it.length-10} اقتراحات أخرى — افتح التمرين من جدول التمارين.</small>`:''}`
  +`<div class="lm-rep"><button type="button" class="lm-btn on" data-lm-act="report">📤 تقرير أسبوعي للمتدرب (صورة للواتساب)</button></div></div>`;
}
async function inboxAct(op,key){
 const E=env(),all=sessionsAll(E),today=E.today;
 const plan=JSON.parse(JSON.stringify(CE.plan(CS.cid)));plan.dec=plan.dec||{};plan.hist=plan.hist||[];plan.ign=plan.ign||{};
 let msg='تم';
 if(op==='ign'){plan.ign[key]={d:today,at:Date.now()};msg='تم تجاهل الاقتراح'}
 else if(key==='deload'){plan.deload={on:true,note:'اقتراح النظام — اعتمده الكابتن',at:Date.now()};plan.hist.push({at:Date.now(),id:'deload',n:'أسبوع Deload',kind:'down',from:null,to:null,note:'تفعيل Deload بعد اعتماد الاقتراح',sug:'down'});delete plan.ign.deload;msg='تم تفعيل الـ Deload'}
 else if(key.indexOf('ex:')===0){
  const id=key.slice(3),ss=all[id];if(!ss)return;const c=build(E,id,ss);if(c.a.kind!=='up'&&c.a.kind!=='down')return;
  const w=(typeof c.a.w==='number'&&c.a.w>0)?c.a.w:null,from=c.a.W!=null?c.a.W:null;
  plan.dec[id]={kind:c.a.kind,w,note:'اعتمد الكابتن اقتراح النظام',at:Date.now(),by:'coach'};
  plan.hist.push({at:Date.now(),id:String(id),n:c.name,kind:c.a.kind,from,to:w,note:'اعتماد اقتراح النظام',sug:c.a.kind});
  delete plan.ign[key];msg='تم اعتماد القرار';
 }else return;
 try{const r=await savePlan(plan);toast(r==='cloud'?msg+' وإرساله للمتدرب ✓':msg+' على الجهاز — اربط المتدرب لإرساله')}catch(e){console.error(e);toast(msg+' محليًا فقط')}
 coachRender(true);
}

/* ===== تقرير أسبوعي كصورة (Canvas) ===== */
async function weeklyReport(){
 try{
  const E=env(),all=sessionsAll(E),ids=Object.keys(all);
  if(!ids.length){toast('لا توجد سجلات لعمل تقرير');return}
  const cl=CE.clients().find(c=>c.id===CS.cid)||{},plan=E.plan,u=plan.unit==='lb'?'lb':'kg';
  const A=alertsFor(E,all),cur=A.cur,prev=A.prev,vc=C.pctChange(cur.vol,prev.vol);
  const agg=muscleAgg(all,ids,E.today),rows=Object.values(agg).filter(a=>a.d[0]+a.i[0]>0).sort((x,y)=>x.ix-y.ix||(y.d[0]+y.i[0])-(x.d[0]+x.i[0])).slice(0,9);
  const prs=[],imp=[];
  ids.forEach(id=>{const ss=all[id],c=build(E,id,ss);
   if(c.newp.length&&c.last&&C.dayDiff(E.today,c.last.date)<=7)prs.push(c.name+' — '+c.newp[0].txt);
   const wk=ss.filter(s=>C.dayDiff(E.today,s.date)<7).map(C.sessE1).filter(Boolean),old=ss.filter(s=>C.dayDiff(E.today,s.date)>=7).map(C.sessE1).filter(Boolean);
   if(wk.length&&old.length){const a=Math.max(...wk),b=Math.max(...old);if(a>b*1.005)imp.push({n:c.name,p:Math.round((a-b)/b*100)})}});
  imp.sort((x,y)=>y.p-x.p);
  const decs=(plan.hist||[]).filter(x=>Date.now()-Number(x.at)<7*864e5).slice(-4).reverse();
  const W=1080,M=56,R=W-M,F='Cairo, Tahoma, Arial, sans-serif';
  try{await Promise.all([document.fonts.load('700 30px Cairo'),document.fonts.load('500 26px Cairo')])}catch(_){}
  const sec=(n,h)=>n?h+n*(h===70?54:50)+34:0;
  const H=300+190+(rows.length?80+rows.length*62:0)+(prs.length?80+Math.min(4,prs.length)*50:0)+(imp.length?80+Math.min(3,imp.length)*50:0)+(decs.length?80+decs.length*50:0)+110;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101a2e');g.addColorStop(1,'#080d17');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.direction='rtl';x.textBaseline='alphabetic';
  const T=(t,px,py,o)=>{o=o||{};x.font=(o.w||500)+' '+(o.s||26)+'px '+F;x.fillStyle=o.c||'#eef2f8';x.textAlign=o.a||'right';x.fillText(t,px,py)};
  const fit=(t,mw,s,w)=>{x.font=(w||500)+' '+s+'px '+F;t=String(t);if(x.measureText(t).width<=mw)return t;while(t.length>2&&x.measureText(t+'…').width>mw)t=t.slice(0,-1);return t+'…'};
  const rr=(px,py,w,h,r,fill,stroke)=>{x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=2;x.stroke()}};
  const iso=t=>new Date(t).toISOString().slice(0,10),end=C.ts(E.today),start=end-6*864e5;
  let y=0;
  rr(0,0,W,12,0,'#e2b04e');
  T('تقرير الأسبوع',R,110,{w:800,s:58,c:'#f0c97a'});
  T(fit(cl.name||'المتدرب',W-2*M,40,700),R,176,{w:700,s:40});
  T(dstr(iso(start))+' ← '+dstr(iso(end)),R,226,{s:26,c:'#93a1b8'});
  y=270;
  const bw=(W-2*M-3*18)/4,rd=cur.rest.n?Math.round(cur.rest.ok/cur.rest.n*100):null;
  const boxes=[[String(cur.sets),'جولة هذا الأسبوع',cur.sets>=prev.sets?'#7fe0a8':'#f0c97a'],[Math.round(C.toU(cur.vol,u)).toLocaleString('en')+(vc!=null?'  '+(vc>=0?'▲ ':'▼ ')+Math.abs(vc)+'%':''),'حجم التدريب ('+(u==='lb'?'lb':'كجم')+')','#f0c97a'],[cur.rir!=null?String(cur.rir):'—','متوسط RIR','#eef2f8'],[rd!=null?rd+'%':'—','الالتزام بالراحة',rd!=null&&rd<60?'#ff8a8a':'#7fe0a8']];
  boxes.forEach((b,i)=>{const bx=R-(i+1)*bw-i*18;rr(bx,y,bw,150,22,'#13203a','#22304a');T(fit(b[0],bw-16,b[0].length>8?24:40,800),bx+bw/2,y+70,{a:'center',w:800,s:b[0].length>8?24:40,c:b[2]});T(fit(b[1],bw-16,20),bx+bw/2,y+115,{a:'center',s:20,c:'#93a1b8'})});
  y+=150+50;
  const head=t=>{T(t,R,y+34,{w:800,s:34,c:'#f0c97a'});x.fillStyle='#22304a';x.fillRect(M,y+52,W-2*M,2);y+=84};
  if(rows.length){head('الجولات الأسبوعية لكل عضلة');
   const sc=Math.max(1,...rows.map(a=>a.d[0]+a.i[0]));
   rows.forEach(a=>{const t=a.d[0]+a.i[0];T(fit(a.g.ar,330,28,700),R,y+30,{w:700,s:28});
    const bx=M+110,bwid=R-330-12-bx;rr(bx,y+10,bwid,22,11,'#21314b');rr(bx,y+10,Math.max(22,bwid*t/sc),22,11,'#e2b04e');
    T(fxn(t),M+90,y+32,{a:'right',w:800,s:30,c:'#f0c97a'});y+=62});y+=20}
  if(prs.length){head('🏆 أرقام قياسية');prs.slice(0,4).forEach(t=>{T(fit('• '+t,W-2*M,26),R,y+28,{s:26});y+=50});y+=20}
  if(imp.length){head('📈 أفضل تحسن في القوة (1RM تقديري)');imp.slice(0,3).forEach(t=>{T(fit('• '+t.n,W-2*M-150,26),R,y+28,{s:26});T('▲ '+t.p+'%',M+10,y+28,{a:'left',w:800,s:28,c:'#7fe0a8'});y+=50});y+=20}
  if(decs.length){head('قرارات الكابتن هذا الأسبوع');decs.forEach(d=>{const t=(d.n||'')+': '+(KIND_AR[d.kind]||d.kind)+(d.to>0?' → '+C.fmtW(d.to,u):'');T(fit('• '+t,W-2*M,26),R,y+28,{s:26});y+=50});y+=20}
  T('Coach Shshtawy • مبني على الأداء المسجل',W/2,H-44,{a:'center',s:22,c:'#6d7b91'});
  const blob=await new Promise(res=>cv.toBlob(res,'image/png'));if(!blob)throw new Error('canvas');
  const fn='weekly-report-'+E.today+'.png',file=new File([blob],fn,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'تقرير أسبوعي'});return}catch(e){if(e&&e.name==='AbortError')return}}
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
  toast('اتحفظت صورة التقرير — ابعتها للمتدرب على واتساب');
 }catch(e){console.error(e);toast('تعذر إنشاء التقرير')}
}
function coachPage(){
 const cl=CE.clients();
 if(!CS.cid||!cl.some(c=>c.id===CS.cid))CS.cid=(cl[0]&&cl[0].id)||'';
 const sel=`<div class="lm-f"><select id="lmClient">${cl.map(c=>`<option value="${esc(c.id)}"${c.id===CS.cid?' selected':''}>${esc(c.name||c.id)}</option>`).join('')}</select></div>`;
 if(!CS.cid)return sel+'<div class="lm-empty">لا يوجد متدربون بعد.</div>';
 const E=env(),all=sessionsAll(E),ids=Object.keys(all),A=alertsFor(E,all),plan=E.plan,u=plan.unit==='lb'?'lb':'kg';
 const cl0=cl.find(c=>c.id===CS.cid)||{},lv=C.levelOf(plan.level||cl0.level);
 let h=sel;
 h+=`<div class="lm-card"><h3>إعدادات الحمل لهذا المتدرب</h3><div class="lm-f"><select id="lmLv">${Object.keys(C.LEVELS).map(k=>`<option value="${k}"${k===lv?' selected':''}>${C.LEVELS[k].ar} (${C.LEVELS[k].en})</option>`).join('')}</select><select id="lmUn"><option value="kg"${u==='kg'?' selected':''}>كجم</option><option value="lb"${u==='lb'?' selected':''}>رطل (lb)</option></select></div>`
 +`<label class="lm-ck"><input type="checkbox" id="lmDl"${plan.deload&&plan.deload.on?' checked':''}> تفعيل أسبوع تخفيف (Deload) — يظهر للمتدرب</label><input id="lmDn" type="text" maxlength="120" placeholder="ملاحظة الـ Deload (اختياري)" value="${esc(plan.deload&&plan.deload.note||'')}"><button type="button" class="lm-btn on" data-lm-act="plan">حفظ</button></div>`;
 if(!ids.length)return h+'<div class="lm-empty">لا توجد سجلات تمرين لهذا المتدرب بعد. ستظهر هنا بمجرد تسجيله جولات.</div>';
 const rdyAll=E.ready.slice().sort((a,b)=>a.date<b.date?1:-1),rd=C.readiness(E.ready,E.today,3);
 const fa=C.fatigueAdvice({ready:rd,downCount:A.down,avgRir:A.cur.rir,restAdh:A.cur.rest.n?Math.round(A.cur.rest.ok/A.cur.rest.n*100):null,deloadOn:plan.deload&&plan.deload.on});
 const vc=C.pctChange(A.cur.vol,A.prev.vol),ra=A.cur.rest.n?Math.round(A.cur.rest.ok/A.cur.rest.n*100):null;
 h+=`<div class="lm-card"><h3>ملخص الأسبوع</h3><div class="lm-grid"><div><b>${A.cur.sets}</b><small>مجموعة (السابق ${A.prev.sets})</small></div><div><b>${Math.round(C.toU(A.cur.vol,u)).toLocaleString('en')}</b><small>حجم التدريب${vc!=null?' '+(vc>=0?'+':'')+vc+'%':''}</small></div><div><b>${A.cur.rir!=null?A.cur.rir:'—'}</b><small>متوسط RIR${A.cur.rir!=null?' • RPE '+C.r1(10-A.cur.rir):''}</small></div><div><b>${ra!=null?ra+'%':'—'}</b><small>الالتزام بالراحة</small></div></div>`
 +`<h4>التعب والاستشفاء</h4>${rdyAll.length?`<p class="lm-l">آخر إجابات الجاهزية: ${rdyAll.slice(0,3).map(r=>esc(dstr(r.date))+' — '+(r.low?'ضعيفة':'جيدة')).join(' • ')}</p>`:'<p class="lm-l">لم يسجّل المتدرب جاهزيته بعد.</p>'}`
 +fa.map(x=>`<div class="lm-adv" style="border-color:${COLORS[x.c]}66;color:${COLORS[x.c]}">${DOT[x.c]} ${esc(x.t)}</div>`).join('')+`</div>`;
 try{h+=inboxCard(E,all,ids,plan,fa)}catch(e){console.error('lm inbox',e)}
 /* العضلات */
 let mc='';try{mc=muscleCard(all,ids,E.today,lv)}catch(_){mc=''}
 h+=mc;
 /* تنبيهات */
 h+=`<div class="lm-card"><h3>التنبيهات</h3>${A.out.length?A.out.slice(0,14).map(x=>`<div class="lm-al" data-lm-open="${esc(x.id||'')}" style="border-color:${COLORS[x.c]}66"><span>${DOT[x.c]}</span> ${esc(x.t)}</div>`).join(''):'<p class="lm-l">لا تنبيهات الآن ✅</p>'}</div>`;
 /* جدول التمارين */
 h+=`<div class="lm-card"><h3>التمارين والتوصيات</h3><div class="lm-tw"><table class="lm-t"><thead><tr><th>التمرين</th><th>آخر أداء</th><th>الحالة</th><th></th></tr></thead><tbody>`
 +ids.sort((a,b)=>all[b][all[b].length-1].date<all[a][all[a].length-1].date?-1:1).map(id=>{const c=build(E,id,all[id]),l=c.last,col=c.decActive?(c.dec.kind==='up'?'green':c.dec.kind==='down'?'red':'yellow'):c.a.color;
  return `<tr><td>${esc(c.name)}</td><td dir="ltr">${C.fmtW(C.sessTop(l).w,u)} • ${l.sets.map(s=>s.r).join('/')}${l.rir!=null?' • RIR '+l.rir:''}</td><td>${DOT[col]} ${c.decActive?'قرار: '+KIND_AR[c.dec.kind]:(c.a.kind==='up'?'يصلح للزيادة → '+C.fmtW(c.a.w,u):c.a.kind==='down'?'مراجعة':'تثبيت')}</td><td><button type="button" class="lm-btn" data-lm-open="${esc(id)}">تفاصيل</button></td></tr>`}).join('')
 +`</tbody></table></div></div>`;
 /* سجل التعديلات */
 const hist=(plan.hist||[]).slice().reverse().slice(0,25);
 h+=`<div class="lm-card"><h3>سجل تعديلات الكابتن</h3>${hist.length?hist.map(x=>`<p class="lm-l">${esc(new Date(x.at).toLocaleDateString('ar-EG-u-nu-latn'))} — ${esc(x.n)}: ${KIND_AR[x.kind]||x.kind}${x.to>0?' → '+C.fmtW(x.to,u):''}${x.note?' ('+esc(x.note)+')':''}${x.sug&&x.sug!==x.kind?' <small>(الاقتراح كان: '+KIND_AR[x.sug]+')</small>':''}</p>`).join(''):'<p class="lm-l">لا قرارات مسجلة بعد.</p>'}</div>`;
 return h;
}
function coachRender(keep){
 const el=$('lmCoachBody');if(!el)return;
 const y=window.scrollY;el.innerHTML=coachPage();if(keep)window.scrollTo(0,y);
}
async function savePlanSettings(){
 const plan=JSON.parse(JSON.stringify(CE.plan(CS.cid)));
 plan.level=$('lmLv').value;plan.unit=$('lmUn').value;plan.deload={on:$('lmDl').checked,note:String($('lmDn').value||'').slice(0,120),at:Date.now()};
 try{const r=await savePlan(plan);toast(r==='cloud'?'تم الحفظ ✓':'تم الحفظ على الجهاز')}catch(e){toast('تم الحفظ محليًا فقط')}
 coachRender(true);
}

/* ===== استمارة التعب الإضافية للمتدرب: إجهاد + تعب عام ===== */
function decorateReady(){
 if(!IS_TRAINEE)return;const body=document.querySelector('.rdy .rbody');if(!body||body.querySelector('.lm-rdx'))return;
 const key='csh_lm_rdx_'+TE.today();let r=jget(key,{});
 const row=(k,n)=>`<div class="rq"><span>${n}</span>${['كتير','شوية','مفيش'].map((x,v)=>`<button type="button" class="rb${r[k]===v?' on':''}" data-lm-rdx="${k}" data-v="${v}">${x}</button>`).join('')}</div>`;
 const d=document.createElement('div');d.className='lm-rdx';d.innerHTML=row('st','😰 الإجهاد والضغط')+row('fa','🥱 التعب العام');
 body.appendChild(d);
}
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-lm-rdx]');if(!b)return;
 const key='csh_lm_rdx_'+TE.today(),r=jget(key,{});r[b.dataset.lmRdx]=Number(b.dataset.v);jset(key,r);
 b.parentNode.querySelectorAll('.rb').forEach(x=>x.classList.toggle('on',x===b));
 try{const base=JSON.parse(localStorage.getItem('csh_rdy_'+TE.today())||'null')||{};
  if(r.st!=null&&r.fa!=null&&base.s!=null&&base.t!=null&&base.p!=null&&window.__save){const sg=[base.s,base.t,base.p,r.st,r.fa].join('');
   if(r.sent!==sg){r.sent=sg;jset(key,r);window.__save({kind:'ready',date:TE.today(),s:base.s,t:base.t,p:base.p,st:r.st,fa:r.fa,low:(base.s+base.t+base.p+r.st+r.fa)<=5})}}}catch(_){}
});

/* ===== أحداث عامة ===== */
document.addEventListener('click',e=>{
 const t=e.target.closest&&e.target.closest('[data-lm-open],[data-lm-act]');if(!t)return;
 if(t.dataset.lmOpen!==undefined){if(t.dataset.lmOpen)openSheet(t.dataset.lmOpen);return}
 const a=t.dataset.lmAct;
 if(a==='close'){if(e.target===t||t.classList.contains('lm-x'))closeSheet();return}
 if(a==='period'){CS.period=t.dataset.v;if(openId)openSheet(openId);return}
 if(a==='decide')decide(t.dataset.id);
 else if(a==='exset')exSet(t.dataset.id);
 else if(a==='plan')savePlanSettings();
 else if(a==='inb')inboxAct(t.dataset.op,t.dataset.key);
 else if(a==='report')weeklyReport();
});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='lmClient'){CS.cid=e.target.value;coachRender();pullPlan(CS.cid)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openId)closeSheet()});

/* ===== CSS ===== */
const css=`.lm-lock{overflow:hidden}
.lm-help{margin:6px 0 10px;padding:9px 11px;border-radius:12px;background:rgba(226,176,78,.1);border:1px solid rgba(226,176,78,.35);font-size:12.5px;line-height:1.8;color:var(--txt,#eef2f8)}
.lm-gl{margin-top:14px;border:1px solid var(--line,#22304a);border-radius:12px;padding:8px 12px;font-size:13px}.lm-gl summary{cursor:pointer;font-weight:700;min-height:32px;display:flex;align-items:center}.lm-gl dt{font-weight:800;color:var(--gold2,#f0c97a);margin-top:10px}.lm-gl dd{margin:3px 0 0;line-height:1.8;color:var(--mut,var(--muted,#93a1b8))}
.lmx{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line,#22304a);display:grid;gap:7px;font-size:13px;color:var(--txt,#eef2f8)}
.lm-row{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--mut,var(--muted,#93a1b8))}
.lm-last{color:var(--mut,var(--muted,#93a1b8))}
.lm-adv,.lm-pr{border:1px solid;border-radius:12px;padding:8px 10px;font-weight:700;line-height:1.6}
.lm-pr{border-color:#e2b04e66;color:#f0c97a}
.lm-btn{font:inherit;font-size:13px;min-height:40px;padding:8px 14px;border-radius:12px;border:1px solid var(--line,#22304a);background:var(--panel2,#111d33);color:var(--txt,#eef2f8);cursor:pointer}
.lm-btn.on{background:var(--gold,#e2b04e);color:#1a1405;border-color:transparent;font-weight:800}
.lm-card{background:var(--panel,#0d1626);border:1px solid var(--line,#22304a);border-radius:18px;padding:14px;margin:12px 0;color:var(--txt,#eef2f8);direction:rtl}
.lm-card h3{margin:0 0 10px;font-size:16px}.lm-card h3 small{color:var(--mut,var(--muted,#93a1b8));font-weight:500;font-size:12px}
.lm-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.lm-grid>div{background:var(--panel2,#111d33);border-radius:12px;padding:10px;text-align:center}
.lm-grid b{display:block;font-size:18px;color:var(--gold2,#f0c97a)}.lm-grid small,.lm-n{color:var(--mut,var(--muted,#93a1b8));font-size:11.5px}
.lm-l{margin:8px 0 0;font-size:13px;line-height:1.7}.lm-why{font-size:12.5px;color:var(--mut,var(--muted,#93a1b8));line-height:1.7;margin:8px 0}
.lm-deload{border:1px solid #ff8a8a66;color:#ff8a8a;border-radius:12px;padding:9px 11px;margin:8px 0;font-weight:700;font-size:13px}
.lm-mus{display:grid;gap:7px;margin-top:10px}.lm-mus>div{display:grid;grid-template-columns:96px 1fr 28px;align-items:center;gap:8px;font-size:12.5px}
.lm-mus i{display:block;height:9px;border-radius:9px}.lm-mus em{font-style:normal;color:var(--mut,var(--muted,#93a1b8))}
.lm-mvs{display:grid;gap:10px;margin-top:10px}.lm-mv{border:1px solid var(--line,#22304a);border-radius:14px;padding:10px 12px}.lm-mv-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.lm-mv-n{font-weight:800;font-size:13.5px}.lm-mv-h b{font-size:19px}.lm-mv-h small{font-size:11px;font-weight:500;color:var(--mut,var(--muted,#93a1b8))}
.lm-mv-bar{display:flex;height:9px;background:rgba(147,161,184,.2);border-radius:9px;overflow:hidden;margin:7px 0 6px}.lm-mv-bar i{display:block;height:100%}.lm-mv-bar i.s{opacity:.45}
.lm-mv-m{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11.5px;color:var(--mut,var(--muted,#93a1b8));margin-top:2px}
.lm-mv-d{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px}.lm-mv-d span{display:flex;flex-direction:column;align-items:center;border-radius:8px;padding:3px 0;background:rgba(147,161,184,.1);color:var(--mut,var(--muted,#93a1b8))}.lm-mv-d span.on{background:rgba(215,173,98,.22);color:inherit}.lm-mv-d b{font-size:13px}.lm-mv-d small{font-size:9.5px}
.lm-mv-bar{position:relative}.lm-mv-bar u{position:absolute;inset-block:-2px;width:3px;background:#fff;opacity:.85;border-radius:2px;z-index:2;text-decoration:none}
.lm-mv-f{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.lm-bdg{font-size:11px;padding:2px 9px;border-radius:999px;border:1px solid rgba(147,161,184,.4);color:var(--mut,var(--muted,#93a1b8))}.lm-bdg.ok{color:#7fe0a8;border-color:#7fe0a866}.lm-bdg.warn{color:#f0c97a;border-color:#f0c97a66}.lm-bdg.bad{color:#ff8a8a;border-color:#ff8a8a66;font-weight:700}
.lm-rcv{margin:10px 0 2px;font-size:12.5px}.lm-rcv p{margin:3px 0;line-height:1.8}.lm-rcv b{color:var(--gold2,#f0c97a)}
.lm-cnt{display:inline-block;min-width:22px;text-align:center;background:var(--gold,#e2b04e);color:#1a1405;border-radius:999px;font-size:12px;padding:0 7px;margin-inline-start:6px}
.lm-inb{border:1px solid;border-radius:14px;padding:10px 12px;margin:8px 0;display:grid;gap:8px}.lm-inb-t{display:grid;gap:2px;font-size:13.5px}.lm-inb-t small{color:var(--mut,var(--muted,#93a1b8));line-height:1.6}.lm-inb-a{display:flex;flex-wrap:wrap;gap:8px}.lm-inb-a .lm-btn{min-height:38px;padding:6px 14px}
.lm-rep{margin-top:12px;padding-top:12px;border-top:1px dashed var(--line,#22304a)}
.lm-empty{padding:14px;text-align:center;color:var(--mut,var(--muted,#93a1b8));font-size:13px}
.lm-bg{position:fixed;inset:0;z-index:99990;background:rgba(3,6,12,.72);display:flex;align-items:flex-end;justify-content:center}
.lm-sheet{width:min(720px,100%);max-height:92vh;overflow:auto;background:var(--bg,#070d18);border:1px solid var(--line,#22304a);border-radius:22px 22px 0 0;padding:14px 14px calc(22px + env(safe-area-inset-bottom,0px));color:var(--txt,#eef2f8);direction:rtl;-webkit-overflow-scrolling:touch}
@media(min-width:760px){.lm-bg{align-items:center}.lm-sheet{border-radius:22px;max-height:88vh}}
.lm-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:-14px;background:var(--bg,#070d18);padding:6px 0 10px;font-size:16px;z-index:2}
.lm-x{border:0;background:var(--panel2,#111d33);color:var(--txt,#eef2f8);width:40px;height:40px;border-radius:12px;font-size:16px;cursor:pointer}
.lm-tgt{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.lm-tgt>div{background:var(--panel2,#111d33);border-radius:12px;padding:10px}.lm-tgt small{display:block;color:var(--mut,var(--muted,#93a1b8));font-size:11.5px}.lm-tgt b{font-size:16px;color:var(--gold2,#f0c97a)}
.lm-rec{border:2px solid;border-radius:14px;padding:10px 12px;margin:10px 0;line-height:1.7}.lm-rec ul{margin:6px 0;padding-inline-start:20px;font-size:13px}.lm-rec p{margin:6px 0;font-size:13px}.lm-rec small{color:var(--mut,var(--muted,#93a1b8))}
.lm-sheet h4{margin:14px 0 6px;font-size:14px}
.lm-chart{width:100%;height:auto;background:var(--panel,#0d1626);border-radius:12px}.lm-ax{font:10px system-ui;fill:#93a1b8}.lm-last{font-weight:800;font-size:12px}
.lm-chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 4px}.lm-chips button{font:inherit;font-size:12.5px;min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid var(--line,#22304a);background:var(--panel,#0d1626);color:var(--txt,#eef2f8);cursor:pointer}.lm-chips button.on{background:var(--gold,#e2b04e);color:#1a1405;font-weight:800}
.lm-tw{overflow-x:auto}.lm-t{width:100%;border-collapse:collapse;font-size:12.5px}.lm-t th,.lm-t td{padding:7px 6px;border-bottom:1px solid var(--line,#22304a);text-align:right;vertical-align:top}.lm-t th{color:var(--mut,var(--muted,#93a1b8));font-weight:600}
.lm-f{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.lm-f select,.lm-f input,.lm-card>input{font:inherit;font-size:14px;min-height:42px;padding:8px 10px;border-radius:12px;border:1px solid var(--line,#22304a);background:var(--panel2,#111d33);color:var(--txt,#eef2f8);flex:1 1 110px;min-width:0}
.lm-card>input{width:100%;box-sizing:border-box;margin:8px 0}.lm-ck{display:flex;gap:8px;align-items:center;font-size:13px;margin:8px 0}
.lm-co{border-top:1px solid var(--line,#22304a);margin-top:14px;padding-top:6px}
.lm-al{display:flex;gap:8px;border:1px solid;border-radius:12px;padding:9px 10px;margin:7px 0;font-size:13px;line-height:1.6;cursor:pointer}
.lm-rdx{margin-top:6px}.lm-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:90px;background:#111d33;color:#eef2f8;border:1px solid #22304a;border-radius:14px;padding:10px 16px;z-index:99999;font-size:14px}`;
const st=document.createElement('style');st.id='lm-css';st.textContent=css;document.head.appendChild(st);

/* ===== تشغيل ===== */
function sched(fn){let q=0;return()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;fn()})}}
if(IS_TRAINEE){
 const run=sched(()=>{decorate();decorateHist();decorateReady()});
 const boot=()=>{['prog','hist'].forEach(id=>{const el=$(id);if(el&&!el.__lmOb){el.__lmOb=new MutationObserver(run);el.__lmOb.observe(el,{childList:true,subtree:true})}});const rd=document.body;if(rd&&!rd.__lmOb){rd.__lmOb=new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&(n.classList.contains('rdy')||n.querySelector&&n.querySelector('.rdy')))))run()});rd.__lmOb.observe(rd,{childList:true,subtree:true})}run()};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 window.addEventListener('csh:program',run);
}else{
 const boot=()=>{
  const pg=$('page-progress');
  if(pg&&!$('page-loadmgmt')){
   const s=document.createElement('section');s.id='page-loadmgmt';s.className='hidden';
   s.innerHTML='<div class="sectionhead"><div><div class="eyebrow">TRAINING LOAD MANAGEMENT</div><h2>إدارة الحمل التدريبي</h2><div class="muted">الأحمال، الراحة، التدرج، التعب والاستشفاء — التوصيات اقتراحات والقرار لك</div></div></div><div id="lmCoachBody"></div>';
   pg.parentNode.insertBefore(s,pg.nextSibling);
  }
  /* لو المستخدم داس «إدارة الحمل» قبل ما الملف يتحمّل، الصفحة كانت بتفضل فاضية
     (القسم بيتعمل وهو مخفي). هنا بنعرضه ونرسمه لو هو الصفحة المطلوبة حاليًا. */
  try{
   if(window.__cshPage==='loadmgmt'){
    var _s=$('page-loadmgmt');
    if(_s){_s.classList.remove('hidden');try{coachRender();pullPlan(CS.cid)}catch(e){}}
   }
  }catch(e){}
  const nav=document.querySelector('.nav');
  if(nav&&!nav.querySelector('[data-page="loadmgmt"]')){const b=document.createElement('button');b.dataset.page='loadmgmt';b.setAttribute('onclick',"go('loadmgmt')");b.textContent='إدارة الحمل';const ref=nav.querySelector('[data-page="progress"]');ref?ref.after(b):nav.appendChild(b)}
  const g=window.go;
  if(typeof g==='function'&&!g.__lm){window.go=function(p){const r=g.apply(this,arguments);if(p==='loadmgmt'){coachRender();pullPlan(CS.cid)}return r};window.go.__lm=1}
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
}
window.CSHLM={rirHelp,restFor,restStart,tagSet,open:openSheet,coachRender,_build:build};
})();
