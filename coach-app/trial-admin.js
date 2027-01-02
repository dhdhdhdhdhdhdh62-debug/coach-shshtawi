/* صفحة «التجريبيين» عند الكابتن (من «المزيد»): الأيام المتبقية، النشاط، وأزرار: حوّله لمشترك / جمّد / مدّد.
   بالإضافة لكل لينكات المنصات وبيانات المتدرب وحاسبة السعرات اللي سجّلها. */
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const $=id=>document.getElementById(id);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=86400000;
let subs=null,soonOnly=false,showHidden=false,converted=null,convErr=false,db=null,F=null,unsub=null,unsubCfg=null,items=[],defDays=15,signed=false;
const counts={}; /* tid -> {n, at} */
const cntFail={}; /* tid -> true لو القراءة فشلت */
/* كاش عدد المشتركين: مفيش استعلام عدّ غير لما صفحة التجريبيين تتفتح، وبحد أقصى مرة كل ساعة */
const CNT_KEY='csh_tr_count_v1',CNT_TTL=3600000,CNT_RETRY=600000;
function cachedCount(){const c=LS(CNT_KEY,null);if(c&&typeof c.n==='number'){converted=c.n;convErr=false;return true}return false}
const say=m=>{try{if(typeof window.toast==='function')return window.toast(m)}catch(e){}alert(m)};
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'')||d}catch(e){return d}};

function root(){return new URL(location.pathname.indexOf('/coach-app/')>=0?'../':'./',location.href).href}
const LINKS=()=>[['📱 تطبيق المتدرب','trainee-app/'],['👨‍🏫 تطبيق الكابتن','coach-app/'],['🛒 صفحة العرض والاشتراك','offer/'],['🎁 التسجيل التجريبي','trainee-app/trial.html'],['📝 التسجيل العادي (بيانات المتدرب)','trainee-app/join.html']].map(x=>[x[0],root()+x[1]]);
const CSH_CANON='https://coach-shshtawy.pages.dev';
function trialLink(){return CSH_CANON+'/trainee-app/trial.html'}
function appLink(tid){return CSH_CANON+'/trainee-app/#'+tid}
function startMs(t){const v=t.trialStartedAt;if(v&&typeof v.toMillis==='function')return v.toMillis();return typeof v==='number'?v:Date.now()}
function info(t){
  const days=Number(t.trialDays)||7,end=startMs(t)+days*DAY,left=Math.ceil((end-Date.now())/DAY);
  return {days,end,left,expired:Date.now()>=end};
}
function normPhone(p){let ph=String(p||'').replace(/[^\d]/g,'');if(ph.indexOf('00')===0)ph=ph.slice(2);if(ph.length===11&&ph.charAt(0)==='0')ph='20'+ph.slice(1);return ph}
const isEmail=c=>/@/.test(String(c||''));

function css(){
  if($('cshTrialAdmCss'))return;
  const s=document.createElement('style');s.id='cshTrialAdmCss';
  s.textContent='#cshTrialAdm{margin:0 0 14px}#cshTrialAdm .tr{padding:10px 0;border-top:1px solid rgba(226,176,78,.22)}#cshTrialAdm .tr b{display:block}#cshTrialAdm .tr small{opacity:.78;display:block}'
  +'#cshTrialAdm .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#cshTrialAdm .ac button,#cshTrialAdm .ac a{padding:7px 10px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none}'
  +'#cshTrialAdm .chip{display:inline-block;padding:1px 9px;border-radius:99px;font-size:12px;font-weight:800;background:#e2b04e;color:#1a1405}#cshTrialAdm .chip.stop{background:#c0392b;color:#fff}#cshTrialAdm .chip.off{background:#8a8a8a;color:#fff}'
  +'#cshTrialAdm .cfg{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}#cshTrialAdm .cfg input{width:70px;padding:7px;border-radius:10px;border:1px solid #d9bf9c}#cshTrialAdm .cfg button,#cshTrialAdm .ac button{border:1px solid #d9bf9c;background:#fff7ea;color:#3b2108;font-family:inherit}#cshTrialAdm .cfg button{padding:7px 14px;border-radius:10px;font-weight:700}';
  document.head.appendChild(s);
}
function card(){
  const sec=$('page-trials');if(!sec)return null;
  let c=$('cshTrialAdm');
  if(!c){
    css();c=document.createElement('div');c.id='cshTrialAdm';
    sec.appendChild(c);
    c.addEventListener('click',onClick);
  }
  return c;
}

async function countOf(id){
  const c=counts[id];if(c&&Date.now()-c.at<60000)return c.n;
  try{const r=await F.getCountFromServer(F.query(F.collection(db,'trainees',id,'logs'),F.where('kind','==','workout')));counts[id]={n:r.data().count,at:Date.now()};return counts[id].n}
  catch(e){return c?c.n:null}
}
const isSoon=t=>{const i=info(t);return t.frozen!==true&&!i.expired&&i.left<=3};
function exportCsv(){
  const q=v=>{let s=String(v==null?'':v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  const rows=[['الاسم','التواصل','جاي منين','تاريخ البدء','المدة','الباقي']].concat(items.map(t=>{const i=info(t);return [t.name,t.contact,t.from||'',new Date(startMs(t)).toLocaleDateString('en-GB'),i.days,Math.max(0,i.left)]}));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download='trials.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const codes={}; /* tid -> كود الدعوة */
async function makeCodes(){
  let added=false;
  for(const t of items){if(codes[t.id])continue;const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t.id));codes[t.id]=Array.from(new Uint8Array(h).slice(0,4),b=>b.toString(16).padStart(2,'0')).join('');added=true}
  if(added)render();
}
const referrer=t=>t.ref?items.find(x=>x.id!==t.id&&codes[x.id]===t.ref):null;
function render(){
  const c=card();if(!c)return;
  const alive=items.filter(t=>t.hidden!==true);
  const hiddenN=items.length-alive.length;
  const activeTrials=alive.filter(t=>!info(t).expired&&t.frozen!==true).length;
  const list=(showHidden?items.filter(t=>t.hidden===true):alive).filter(t=>showHidden||!soonOnly||isSoon(t)).sort((a,b)=>startMs(b)-startMs(a));
  let h='<div class="panel"><h3>🔗 لينكات المنصات</h3>'
   +LINKS().map((l,i)=>'<div class="tr"><b>'+l[0]+'</b><small dir="ltr" style="text-align:right;word-break:break-all">'+E(l[1])+'</small><div class="ac"><button type="button" data-a="lcopy" data-i="'+i+'">📋 نسخ</button><button type="button" data-a="lwa" data-i="'+i+'">📤 واتساب</button><a href="'+E(l[1])+'" target="_blank" rel="noopener">↗ فتح</a></div></div>').join('')
   +'<div class="muted" style="margin-top:8px">رابط كل متدرب بيبقى ليه كود خاص (زرار 🔗 رابطه تحت).</div></div>'
   +'<div class="panel"><h3>🎁 المتدربين التجريبيين '+(list.length?'<span class="chip">'+list.length+'</span>':'')+'</h3>'
   +'<div class="cfg"><label>مدة التجربة الافتراضية (يوم):</label><input type="number" id="cshTrDays" min="1" max="365" value="'+defDays+'"><button type="button" data-a="savedays">حفظ</button><span class="muted">بتأثر على التسجيلات الجديدة بس</span></div>'
   +'<div class="muted">📊 سجّلوا: '+(converted==null?(convErr?'<b style="color:#c0392b">مش قادر أقرأ العدد دلوقتي</b> <button type="button" data-a="recnt">جرّب تاني</button>':'…'):(items.length+converted))+' — اشتركوا: '+(converted==null?(convErr?'<b style="color:#c0392b">مش قادر أقرأ العدد دلوقتي</b>':'…'):converted)+' — النشطون: '+(converted==null?(convErr?'<b style="color:#c0392b">مش قادر أقرأ العدد دلوقتي</b>':'…'):(activeTrials+converted))+'</div>'
   +'<div class="cfg"><button type="button" data-a="soon">'+(soonOnly?'عرض الكل':'⏳ قربت تخلص ('+items.filter(isSoon).length+')')+'</button><button type="button" data-a="csv">📄 تصدير Excel</button><button type="button" data-a="notify">🔔 فعّل التنبيهات</button><button type="button" data-a="hidden">'+(showHidden?'↩ ارجع للقايمة':'🗂 اعرض المحذوفين'+(hiddenN?' ('+hiddenN+')':''))+'</button></div>';
  if(!signed)h+='<div class="muted" style="color:#c0392b;font-weight:700">⚠️ سجّل دخول الكابتن (Google) من قايمة الكابتن فوق عشان تظهر القائمة وتشتغل الأزرار.</div>';
  else if(!list.length)h+='<div class="muted">'+(soonOnly?'مفيش حد قربت تجربته تخلص.':'لسه محدش سجّل تجربة.')+'</div>';
  for(const t of list){
    const i=info(t),frozen=t.frozen===true;
    const chip=frozen?'<span class="chip off">مجمّد</span>':i.expired?'<span class="chip stop">انتهت</span>':'<span class="chip">باقي '+i.left+' يوم</span>';
    const ct=String(t.contact||''),n=counts[t.id]?counts[t.id].n:null;
    const contactHtml=isEmail(ct)?'<a href="mailto:'+E(ct)+'">'+E(ct)+'</a>':E(ct);
    h+='<div class="tr"><b>'+E(t.name||'بدون اسم')+' '+chip+'</b>'
      +'<small dir="ltr" style="text-align:right">'+contactHtml+'</small>'+(t.from?'<small>📍 جاي من: '+E(t.from)+'</small>':'')+(referrer(t)?'<small>👥 دعوة من: '+E(referrer(t).name)+'</small>':'')
      +(t.profile?'<small>📋 '+(t.profile.gender==='f'?'أنثى':'ذكر')+' • '+E(t.profile.age)+' سنة • '+E(t.profile.height)+' سم • '+E(t.profile.weight)+' كجم • هدف: '+({cut:'تنزيل',keep:'ثبات',gain:'زيادة'}[t.profile.goal]||'')+' • 🔥 '+E(t.profile.kcal)+' سعر (ب '+E(t.profile.protein)+' / ك '+E(t.profile.carbs)+' / د '+E(t.profile.fat)+')'+(t.profile.injuries?' • إصابات: '+E(t.profile.injuries):'')+(t.profile.notes?' • ملاحظة: '+E(t.profile.notes):'')+'</small>':'<small>لسه ما كمّلش بياناته</small>')
      +((t.program&&t.program.items||[]).some(x=>x.custom)?'<small style="color:#c0392b;font-weight:700">⚠️ تمارين مش في المكتبة، ضيفها: '+E(t.program.items.filter(x=>x.custom).map(x=>x.en).join('، '))+'</small>':'')
      +'<small>بدأ: '+new Date(startMs(t)).toLocaleDateString('ar-EG-u-nu-latn')+' — المدة: '+i.days+' يوم — تمارين مسجلة: '+(counts[t.id]?counts[t.id].n+' <button type="button" data-a="cnt" data-id="'+E(t.id)+'">↻</button>':(cntFail[t.id]?'<b style="color:#c0392b">مش قادر أقرأه</b> <button type="button" data-a="cnt" data-id="'+E(t.id)+'">جرّب تاني</button>':'<button type="button" data-a="cnt" data-id="'+E(t.id)+'">اعرض العدد</button>'))+'</small>'
      +'<div class="ac">'
      +'<button type="button" data-a="convert" data-id="'+E(t.id)+'">✅ حوّله لمشترك</button>'
      +'<button type="button" data-a="freeze" data-id="'+E(t.id)+'">'+(frozen?'▶️ فعّل':'⏸️ جمّد')+'</button>'
      +'<button type="button" data-a="extend" data-id="'+E(t.id)+'">➕ 7 أيام</button>'
      +'<button type="button" data-a="reduce" data-id="'+E(t.id)+'">➖ 7 أيام</button>'
      +(isEmail(ct)||!normPhone(ct)?'':'<a href="https://wa.me/'+normPhone(ct)+'?text='+encodeURIComponent('أهلًا '+String(t.name||'').split(' ')[0]+(isSoon(t)?'، تجربتك قربت تخلص، تحب تشترك؟ 💪':'، معاك الكابتن ششتاوي 💪 عامل إيه مع التجربة؟'))+'" target="_blank" rel="noopener">💬 واتساب</a>')
      +(referrer(t)&&!t.refRewarded?'<button type="button" data-a="reward" data-id="'+E(t.id)+'">🎁 +3 أيام للي دعاه</button>':'')
      +'<button type="button" data-a="applink" data-id="'+E(t.id)+'">🔗 رابطه</button>'+'<button type="button" data-a="'+(t.hidden===true?'unhide':'hide')+'" data-id="'+E(t.id)+'">'+(t.hidden===true?'↩ رجّعه':'🗑 حذف')+'</button>'
      +'</div></div>';
  }
  h+='</div><div class="panel"><h3>⏸️ تجميد المشتركين</h3><div class="ac"><button type="button" data-a="subs">'+(subs?'حدّث القايمة':'اعرض المشتركين')+'</button></div>'
   +(subs||[]).map(t=>'<div class="tr"><b>'+E(t.name||'بدون اسم')+(t.frozen===true?' <span class="chip off">مجمّد</span>':'')+'</b><div class="ac"><button type="button" data-a="freeze" data-id="'+E(t.id)+'">'+(t.frozen===true?'▶️ فعّل':'⏸️ جمّد')+'</button></div></div>').join('')+'</div>';
  c.innerHTML=h;
}

const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Object.assign(new Error('timeout'),{code:'timeout'})),ms))]);
async function onClick(ev){
  const b=ev.target.closest('button[data-a]');if(!b)return;
  const a=b.dataset.a,t=items.concat(subs||[]).find(x=>x.id===b.dataset.id);
  if(a==='lcopy'||a==='lwa'){const l=LINKS()[Number(b.dataset.i)];if(!l)return;
    if(a==='lwa'){window.open('https://wa.me/?text='+encodeURIComponent(l[0].replace(/^\S+\s/,'')+'\n'+l[1]),'_blank','noopener');return}
    try{await navigator.clipboard.writeText(l[1]);say('اتنسخ')}catch(e){prompt('انسخ اللينك:',l[1])}return}
  if(a==='soon'){soonOnly=!soonOnly;render();return}
  if(a==='hidden'){showHidden=!showHidden;render();return}
  if(a==='hide'&&t){
    if(!confirm('هيختفي «'+String(t.name||'بدون اسم')+'» من القايمة، وبياناته وسجله بيفضلوا محفوظين. تحذفه؟'))return;
    b.disabled=true;
    try{await withTimeout(F.updateDoc(F.doc(db,'trainees',t.id),{hidden:true,hiddenAt:Date.now()}),9000);say('اتشال '+String(t.name||'')+' من القايمة — بياناته محفوظة');}
    catch(e){say('مقدرتش أحذفه — '+String((e&&(e.code||e.message))||'جرّب تاني'));b.disabled=false;return}
    return}
  if(a==='unhide'&&t){
    b.disabled=true;
    try{await withTimeout(F.updateDoc(F.doc(db,'trainees',t.id),{hidden:false,hiddenAt:null}),9000);say('رجع '+String(t.name||'')+' للقايمة');}
    catch(e){say('مقدرتش أرجّعه — '+String((e&&(e.code||e.message))||'جرّب تاني'));b.disabled=false;return}
    return}
  if(a==='recnt'){convErr=false;converted=null;render();refreshCount(true);return}
  if(a==='cnt'){const id=b.dataset.id;delete cntFail[id];delete counts[id];render();countOf(id).then(n=>{if(n==null)cntFail[id]=true;render()}).catch(()=>{cntFail[id]=true;render()});return}
  if(a==='csv'){exportCsv();return}
  if(a==='notify'){if(!('Notification' in window)){say('المتصفح ده مش بيدعم التنبيهات');return}say((await Notification.requestPermission())==='granted'?'التنبيهات اتفعّلت ✅':'التنبيهات مرفوضة من المتصفح');return}
  if(!db||!F){say('لسه بيتحمّل… جرّب بعد ثانية');return}
  if(!signed&&a!=='copylink'&&a!=='walink'){say('سجّل دخول الكابتن (Google) الأول');return}
  const wasDis=b.disabled;b.disabled=true;
  try{
    if(a==='copylink'){try{await navigator.clipboard.writeText(trialLink());say('اتنسخ لينك التجربة')}catch(e){prompt('انسخ اللينك:',trialLink())}}
    else if(a==='walink'){window.open('https://wa.me/?text='+encodeURIComponent('جرّب تطبيق الكابتن ششتاوي مجانًا 💪\n'+trialLink()),'_blank','noopener')}
    else if(a==='savedays'){
      const d=Math.round(Number($('cshTrDays').value));if(!(d>=1&&d<=365)){say('اكتب عدد أيام من 1 لـ 365');return}
      await withTimeout(F.setDoc(F.doc(db,'appConfig','trial'),{days:d,updatedAt:Date.now()}),9000);defDays=d;say('المدة الافتراضية بقت '+d+' يوم');
    }
    else if(a==='subs'){await loadSubs();render()}
    else if(a==='reward'&&t&&referrer(t)){
      const r=referrer(t),w=F.writeBatch(db);
      w.update(F.doc(db,'trainees',r.id),{trialDays:info(r).days+3,updatedAt:Date.now()});w.update(F.doc(db,'trainees',t.id),{refRewarded:true});
      await withTimeout(w.commit(),9000);say(r.name+' خد 3 أيام ✅');
    }
    else if(a==='applink'&&t){try{await navigator.clipboard.writeText(appLink(t.id));say('اتنسخ رابط '+t.name)}catch(e){prompt('انسخ الرابط:',appLink(t.id))}}
    else if(a==='freeze'&&t){
      const to=t.frozen!==true;
      if(to&&!confirm('تجمّد حساب '+t.name+'؟ هيقدر يشوف بياناته بس ومش هيقدر يسجّل.'))return;
      await withTimeout(F.updateDoc(F.doc(db,'trainees',t.id),{frozen:to,updatedAt:Date.now()}),9000);say(to?'اتجمّد '+t.name:'اتفعّل '+t.name);if(subs&&subs.some(x=>x.id===t.id)){t.frozen=to;render()}
    }
    else if(a==='extend'&&t){
      const i=info(t);await withTimeout(F.updateDoc(F.doc(db,'trainees',t.id),{trialDays:i.days+7,updatedAt:Date.now()}),9000);say('اتمدّدت تجربة '+t.name+' 7 أيام');
    }
    else if(a==='reduce'&&t){
      const i=info(t),d=Math.max(1,i.days-7);
      if(startMs(t)+d*DAY<=Date.now()&&!confirm('كده تجربة '+t.name+' هتنتهي فورًا. متأكد؟'))return;
      await withTimeout(F.updateDoc(F.doc(db,'trainees',t.id),{trialDays:d,updatedAt:Date.now()}),9000);say('مدة تجربة '+t.name+' بقت '+d+' يوم');
    }
    else if(a==='convert'&&t){await convert(t)}
  }catch(e){
    console.error(e);const c=String(e&&e.code||'');
    say(c==='timeout'?'النت ضعيف — الطلب هيتنفّذ أول ما الاتصال يرجع (متكررش الضغط)':c==='permission-denied'?'مرفوض: اتأكد إنك داخل بإيميل الكابتن وإن قواعد Firestore الجديدة منشورة':'تعذر التنفيذ — تأكد من الإنترنت')
  }finally{b.disabled=wasDis}
}

/* حوّله لمشترك: يفتح كل شاشاته، يحتفظ ببياناته، ويتضاف لقايمة المتدربين بحالة «معلق» لحد ما تسجّل اشتراكه */
async function convert(t){
  if(!confirm('تحوّل '+t.name+' لمشترك؟ هتتفتح له كل الشاشات وبياناته القديمة تفضل معاه.'))return;
  const ct=String(t.contact||''),ph=isEmail(ct)?'':normPhone(ct);
  let cid=t.clientId||'';
  if(!cid){
    const all=LS('csh_clients_v1',[]);
    const dup=ph&&all.find(c=>normPhone(c.phone)===ph);
    if(dup){cid=dup.id}
    else{
      cid='cl_'+Date.now();
      cshStore.upsertClient({id:cid,name:t.name,phone:ph,age:'',height:'',weight:'',notes:'جاي من التجربة المجانية'+(isEmail(ct)?' — الإيميل: '+ct:''),
        membershipType:'شهري',membershipStatus:'معلق',membershipStart:'',membershipEnd:'',membershipFee:'',photo:'',source:'trial',updated:new Date().toISOString()});
      if(ph)cshStore.setPhone(cid,ph)
    }
  }
  await withTimeout(F.updateDoc(F.doc(db,'trainees',t.id),{trial:false,frozen:false,clientId:cid,convertedAt:Date.now(),updatedAt:Date.now()}),9000);
  try{if(typeof window.renderClients==='function')window.renderClients();if(typeof window.refreshClientSelectors==='function')window.refreshClientSelectors()}catch(e){}
  say('اتحوّل '+t.name+' لمشترك ✅ — حدّث اشتراكه من بطاقته (الحالة «معلق» لحد ما تجدده)');
}

async function loadSubs(){const s=await withTimeout(F.getDocs(F.collection(db,'trainees')),9000);subs=s.docs.map(d=>({id:d.id,...d.data()})).filter(t=>t.trial!==true)}
function alertNew(){
  const seen=LS('csh_trial_seen',null),ids=items.map(t=>t.id);
  const fresh=seen?items.filter(t=>seen.indexOf(t.id)<0):[];
  try{localStorage.setItem('csh_trial_seen',JSON.stringify(Array.from(new Set((seen||[]).concat(ids)))))}catch(e){}
  if(!fresh.length)return;
  const msg='🎁 تجربة جديدة: '+fresh.map(t=>t.name).join('، ');say(msg);
  if(window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification(msg)).catch(()=>{});
}
function stop(){subs=null;if(unsub){unsub();unsub=null}if(unsubCfg){unsubCfg();unsubCfg=null}items=[];render()}
function refreshCount(force){
  const c=LS(CNT_KEY,null)||{},age=Date.now()-(c.at||0);
  if(!force&&typeof c.n==='number'&&age<CNT_TTL){converted=c.n;convErr=false;return}
  /* لو آخر محاولة فشلت (429 أو نت) مانسألش تاني قبل 10 دقايق — آخر رقم معروف بيفضل ظاهر */
  if(!force&&c.failAt&&Date.now()-Number(c.failAt)<CNT_RETRY){if(typeof c.n==='number'){converted=c.n;convErr=false}else{convErr=true}return}
  F.getCountFromServer(F.query(F.collection(db,'trainees'),F.where('convertedAt','>',0))).then(r=>{
    converted=r.data().count;convErr=false;
    try{localStorage.setItem(CNT_KEY,JSON.stringify({n:converted,at:Date.now()}))}catch(e){}
    render();
  }).catch(()=>{convErr=true;
    try{const o=LS(CNT_KEY,null)||{};if(typeof o.n==='number')converted=o.n;
      localStorage.setItem(CNT_KEY,JSON.stringify({n:typeof o.n==='number'?o.n:null,at:Number(o.at)||0,failAt:Date.now()}))}catch(e){}
    render()});
}
function onTrialsPage(){const p=$('page-trials');return !!(p&&(p.offsetWidth||p.offsetHeight||p.getClientRects().length))}
function listen(){
  if(unsub)return;
  unsub=F.onSnapshot(F.query(F.collection(db,'trainees'),F.where('trial','==',true)),snap=>{
    items=snap.docs.map(d=>({id:d.id,...d.data()}));if(!snap.metadata.fromCache)alertNew();render();makeCodes();
  },e=>console.error('trial list',e));
  refreshCount(false);
  unsubCfg=F.onSnapshot(F.doc(db,'appConfig','trial'),s=>{if(s.exists()){const d=Number(s.data().days);if(d>=1)defDays=d;render()}},()=>{});
}
async function boot(){
  render();
  try{const _g=window.go;if(typeof _g==='function'&&!_g.__tr){const w=function(pg){const r=_g.apply(this,arguments);if(pg==='trials'){setTimeout(render,0);if(signed&&db&&F)setTimeout(listen,0)}return r};w.__tr=1;window.go=w}}catch(e){}
  const c=window.FIREBASE_CONFIG;if(!c||!c.apiKey)return;
  const [A,Au,Fs]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-auth.js'),import(FB+'firebase-firestore.js')]);
  const app=A.getApps().find(a=>a.name==='[DEFAULT]')||A.initializeApp(c);
  F=Fs;const auth=Au.getAuth(app);db=(window.cshDb?window.cshDb(Fs,app):Fs.getFirestore(app));
  Au.onAuthStateChanged(auth,u=>{signed=!!(u&&!u.isAnonymous);if(signed){cachedCount();if(onTrialsPage())listen()}else stop();render()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>boot().catch(console.error));else boot().catch(console.error);
