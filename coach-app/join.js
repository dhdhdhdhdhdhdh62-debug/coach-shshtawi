/* طلبات الانضمام: المتدرب يسجّل بياناته من الرابط، وتظهر هنا للكابتن عشان يضيفه بضغطة. */
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const $=id=>document.getElementById(id);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db=null,F=null,unsub=null,items=[],first=true,showAll=false,signed=false,authReady=false,AUTH=null;
/* طلبات اتشالت من الشاشة: بنخفيها فورًا من غير ما نستنى السيرفر،
   عشان لو القواعد رفضت الحذف مايفضلش الصف ظاهر كأن الزرار ما اشتغلش. */
const HIDE=new Set();
const BOOT_AT=Date.now();
const say=m=>{try{if(typeof window.toast==='function')return window.toast(m)}catch(e){}alert(m)};
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'')||d}catch(e){return d}};
function joinLink(){return 'https://coach-shshtawy.pages.dev/trainee-app/join.html'}
function waLink(){return 'https://wa.me/?text='+encodeURIComponent('أهلًا بيك مع الكابتن ششتاوي 💪\nسجّل بياناتك من اللينك ده (دقيقتين) وهتوصل للكابتن على طول:\n'+joinLink())}
const GIFT={'شهري':1,'ربع سنوي':2,'نصف سنوي':3,'سنوي':6};
/* شهور الهدية = وعد صفحة العرض بالظبط (شهر ← شهر، 3 شهور ← شهرين، 6 ← 3، سنة ← 6)
   والمصدر واحد: csh-referral-core.js، وهو اللي بيتختبر. */
const RC=window.CSHReferral||null;
const giftOf=r=>RC?RC.giftFor(r):(GIFT[r&&r.plan]||0);
const PRICE_DEF={'شهري':250,'ربع سنوي':500,'نصف سنوي':750,'سنوي':1000};
/* الأسعار من شاشة «الباقات والعروض» (لو الكابتن عدّلها)، وإلا الافتراضي */
const PRICE=new Proxy(PRICE_DEF,{get(t,k){try{const nm={1:'شهري',3:'ربع سنوي',6:'نصف سنوي',12:'سنوي'};if(typeof window.cshPkgs==='function'){const hit=window.cshPkgs(true).find(x=>nm[Number(x.m)]===k&&Number(x.p)>0);if(hit)return Number(hit.p)}}catch(e){}return t[k]}});
const DISC_RE=/كود خصم ([A-Z0-9]{2,12}) \((\d{1,2})%\)/;
function discOf(r){const m=String((r&&r.notes)||'').match(DISC_RE);return m?{code:m[1],pct:Number(m[2])}:null}
function afterOff(plan,pct){const p=PRICE[plan];return p?Math.round(p*(100-pct)/100):0}
/* نص الخطة للعرض: القيمة «تجريبي» تظهر للكابتن والمتدرب بالنص الكامل */
const PLAN_TXT={'تجريبي':'تجربة مجانية — الكابتن هيكلمك','جلسات':'باقة جلسات — السعر على واتساب'};
const planTxt=p=>PLAN_TXT[String(p||'').trim()]||String(p||'');
/* مصدر الطلب: تجربة مجانية / باقة (شهري، 3، 6، سنة) / تمرين بس / تغذية بس — بيتعرض في الصف وجوه الاستمارة */
function srcOf(r){
  r=r||{};
  const notes=String(r.notes||''),plan=String(r.plan||'').trim(),pkgLen=String(r.pkgLen||'');
  if(r.trial||/تجريبي|تجربة/.test(plan)||/تجربة/.test(pkgLen))return {k:'trial',t:'تجربة مجانية ٧ أيام'};
  if(/غذائ|تغذي/.test(plan)||/غذائ|تغذي/.test(String(r.pkg||'')))return {k:'diet',t:'نظام غذائي بس'};
  if(r.split||/تمرين بس/.test(plan)||/تمرين بس/.test(notes))return {k:'train',t:'نظام تمرين بس'};
  const M={'شهري':'اشتراك شهري','ربع سنوي':'باقة ٣ شهور','نصف سنوي':'باقة ٦ شهور','سنوي':'باقة سنة'};
  if(M[plan])return {k:'pkg',t:M[plan]};
  return {k:'other',t:plan||'طلب'};
}
const SRC_CHIP={trial:'background:#efe6ff;color:#4b2f7a;border:1px solid #b7a3d8',pkg:'background:#fdeccd;color:#7a4a08;border:1px solid #d8a24a',train:'background:#e6eefb;color:#1f3f7a;border:1px solid #9fb6d8',diet:'background:#e7f3e9;color:#1f5c39;border:1px solid #9cc9a8',other:'background:#eee;color:#444;border:1px solid #ccc'};
let codes=[],unsubCodes=null,codesOpen=false;
const mTxt=n=>n===1?'شهر':n===2?'شهرين':n+' شهور';
async function findReferrer(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^CS/,'');
  if(code.length<4||!F||!db)return null;
  const snap=await F.getDocs(F.collection(db,'trainees'));
  const hits=snap.docs.filter(d=>d.id.slice(0,code.length).toUpperCase()===code);
  return hits.length===1?{id:hits[0].id,data:hits[0].data()}:null;
}
async function creditReferral(r,clientId){
  if(!r.ref)return null;
  try{
    const ref=await findReferrer(r.ref);
    if(!ref)return {err:'كود الإحالة '+r.ref+' مش مطابق لأي متدرب — سجّلها يدويًا من 🎁'};
    const list=Array.isArray(ref.data.referrals)?ref.data.referrals:[];
    if(list.some(x=>x&&(x.reqId===r.id||x.name===r.name)))return {name:ref.data.name,dup:true};
    await F.updateDoc(F.doc(db,'trainees',ref.id),{referrals:F.arrayUnion({name:r.name,at:Date.now(),plan:GIFT[r.plan]?r.plan:'',months:giftOf(r),reqId:r.id,clientId:clientId,status:'pending'}),updatedAt:Date.now()});
    return {name:ref.data.name,months:giftOf(r)};
  }catch(e){console.error(e);return {err:'مقدرتش أسجّل الإحالة — سجّلها يدويًا من 🎁'}}
}

/* ===== هدية الإحالة بتتضاف لوحدها لما الكابتن يأكد الدفع =====
   اللي بيحصل: صاحب الكود بياخد شهور مجانية على اشتراكه، الشهور بتتزود على آخر اشتراكه
   (أو من النهاردة لو اشتراكه خلص)، وبتتسجّل في ملفه عشان تظهر في تطبيقه، وبتوصله رسالة.
   كل ده بيحصل مرة واحدة لكل طلب — لو اتعاد التأكيد مش هيتضاعف. */
function pushWorker(){const c=(window.CSH_PUSH_CFG&&window.CSH_PUSH_CFG.worker)||'https://csh-push.cshcoach.workers.dev';return String(c||'').replace(/\/+$/,'')}
async function coachToken(){
  try{if(typeof window.cshAiGetToken==='function'){const t=await window.cshAiGetToken(true);if(t)return t}}catch(e){}
  const u=AUTH&&AUTH.currentUser;if(!u||u.isAnonymous)return '';
  try{return await u.getIdToken()}catch(e){return ''}
}
async function notifyGift(tid,months,end){
  const tk=await coachToken();if(!tk)return false;
  const body='🎁 كسبت '+mTxt(months)+' مجانًا — صاحبك اللي سجّل بكودك اشترك، والشهور اتضافت على اشتراكك. اشتراكك ساري لحد '+end;
  try{
    const r=await fetch(pushWorker()+'/send',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},
      body:JSON.stringify({tid:tid,title:'🎁 شهور مجانية على اشتراكك',body:body})});
    const j=await r.json().catch(()=>null);
    return !!(j&&j.ok&&Number(j.sent)>0);
  }catch(e){return false}
}
function clientIdOfTid(tid){try{const L=LS('csh_online_links_v1',{});for(const k in L){if(L[k]&&String(L[k].tid)===String(tid))return k}}catch(e){}return ''}
async function creditGift(r){
  if(!r||!r.ref)return null;
  const months=giftOf(r);
  if(!months)return {skip:true};
  const ref=await findReferrer(r.ref);
  if(!ref)return {err:'كود الإحالة '+r.ref+' مش مطابق لأي متدرب — سجّلها يدويًا من 🎁'};
  const list=Array.isArray(ref.data.referrals)?ref.data.referrals.slice():[];
  const i=list.findIndex(x=>x&&x.reqId===r.id);
  if(i>=0&&list[i].status==='given'&&Number(list[i].months)>0)return {dup:true,name:ref.data.name,months:Number(list[i].months),end:list[i].end||''};
  const sub=(ref.data.sub&&typeof ref.data.sub==='object')?ref.data.sub:{};
  const today=RC.ymd();
  const end=RC.nextEnd(sub.end,today,months);
  const patch={name:r.name,months:months,at:Date.now(),end:end,reqId:r.id,plan:GIFT[r.plan]?r.plan:''};
  const entry=RC.entry(i>=0?list[i]:null,patch);
  if(i>=0)list[i]=entry;else list.push(entry);
  const newSub=Object.assign({},sub,{end:end,status:'نشط'});
  if(!RC.isYmd(newSub.start))newSub.start=today;
  const gift={months:months,at:Date.now(),from:String(r.name||'').slice(0,40),reqId:r.id,end:end};
  /* subEndTs = تاريخ نهاية الاشتراك كـTimestamp، عشان القواعد تقدر تفحصه (مع 3 أيام سماح).
     لو القواعد القديمة رفضت الحقل، بنعيد الكتابة من غيره عشان التجديد ما يقفش. */
  var subEndTs=null;try{var dparts=String(end||'').split('-');if(dparts.length===3){var dObj=new Date(Date.UTC(+dparts[0],+dparts[1]-1,+dparts[2],21,0,0));if(!isNaN(dObj.getTime()))subEndTs=F.Timestamp.fromDate(dObj)}}catch(e){subEndTs=null}
  var subPatch={sub:newSub,referrals:list,giftLog:F.arrayUnion(gift),updatedAt:Date.now()};
  if(subEndTs)subPatch.subEndTs=subEndTs;
  try{await F.updateDoc(F.doc(db,'trainees',ref.id),subPatch)}
  catch(eSub){if(!subEndTs)throw eSub;delete subPatch.subEndTs;await F.updateDoc(F.doc(db,'trainees',ref.id),subPatch)}
  /* قايمة الكابتن على الجهاز لازم تعرف التاريخ الجديد كمان، وإلا المزامنة ترجّع القديم */
  const cid=ref.data.clientId||clientIdOfTid(ref.id);
  if(cid){
    try{
      if(window.cshStore&&typeof window.cshStore.patchClient==='function'){
        const patch={membershipEnd:end,membershipStatus:'نشط',updated:new Date().toISOString()};
        const cl=(LS('csh_clients_v1',[]).find(c=>c&&String(c.id)===String(cid))||{});
        if(!/^\d{4}-\d{2}-\d{2}$/.test(String(cl.membershipStart||'')))patch.membershipStart=today;
        window.cshStore.patchClient(cid,patch);
      }
      const L=LS('csh_online_links_v1',{});if(L[cid]){L[cid].subSent=null;localStorage.setItem('csh_online_links_v1',JSON.stringify(L))}
      if(typeof window.renderClients==='function')window.renderClients();
    }catch(e){console.warn('referrer client patch',e)}
  }
  const pushed=await notifyGift(ref.id,months,end);
  return {name:ref.data.name,months:months,end:end,pushed:pushed};
}

function normPhone(p){let ph=String(p||'').replace(/[^\d]/g,'');if(ph.indexOf('00')===0)ph=ph.slice(2);if(ph.length===11&&ph.charAt(0)==='0')ph='20'+ph.slice(1);return ph}
function lines(r){
  const L=[];const add=(t,v)=>{if(v)L.push(t+': '+v)};
  add('الهدف',r.goal);
  if(r.daysPerWeek)L.push('أيام التمرين: '+r.daysPerWeek+' أيام في الأسبوع'+(r.trainDays?' ('+r.trainDays+')':''));else add('الأيام المناسبة',r.trainDays);
  add('المستوى',r.level);add('مكان التمرين',r.place);add('بيحب يتمرن',r.likesTrain);add('إصابات / ظروف صحية',r.injuries);
  add('بيحب ياكل',r.foodLikes);add('مبياكلش',r.foodDislikes);add('حساسية أكل',r.allergies);add('عدد الوجبات',r.mealsPerDay);
  add('الاشتراك المطلوب',planTxt(r.plan));
  {const d=discOf(r);if(d){const a=afterOff(r.plan,d.pct);L.push('🏷️ كود الخصم: '+d.code+' ('+d.pct+'%)'+(a?' — السعر بعد الخصم: '+a+' جنيه بدل '+PRICE[r.plan]:''))}}
  add('ملاحظات المتدرب',r.notes);add('جاي من كود إحالة',r.ref);
  return L;
}
function css(){
  if($('cshJoinCss'))return;const s=document.createElement('style');s.id='cshJoinCss';
  s.textContent='#cshJoinCard{margin:0 0 14px}#cshJoinCard .jr{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap;padding:10px 0;border-top:1px solid rgba(226,176,78,.22)}#cshJoinCard .jr b{display:block}#cshJoinCard .jr small{opacity:.75}#cshJoinCard .jb{display:inline-block;min-width:22px;padding:1px 8px;border-radius:99px;background:#e2b04e;color:#1a1405;font-weight:800;font-size:13px;text-align:center}'
  +'#cshJoinMod{position:fixed;inset:0;z-index:99991;background:#000b;display:flex;align-items:flex-end;justify-content:center}#cshJoinMod .sh{width:100%;max-width:560px;max-height:88vh;overflow:auto;background:#101a2c;color:#eef2f8;border-radius:20px 20px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 18px);direction:rtl}html[data-theme=light] #cshJoinMod .sh{background:#fff7ea;color:#3b2108}#cshJoinMod pre{white-space:pre-wrap;font:inherit;line-height:1.8;margin:8px 0 12px}#cshJoinMod .ac{display:flex;gap:8px;flex-wrap:wrap}';
  document.head.appendChild(s);
}
function hostEl(){return $('reqRoot')||$('page-clients')}
function card(){
  const sec=hostEl();if(!sec)return null;
  let c=$('cshJoinCard');
  if(!c){css();c=document.createElement('div');c.id='cshJoinCard';c.className='panel';
    if(sec.id==='reqRoot'){sec.appendChild(c)}
    else{const h=sec.querySelector('.sectionhead');if(h)h.insertAdjacentElement('afterend',c);else sec.prepend(c)}}
  return c;
}
function num(s){return Number(String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g,''))||0}
function tidySplit(s){
  /* «أمامي / خلفي — 4 أيام — 4 أيام» ← الجزء المكرر بيتشال */
  const parts=String(s||'').replace(/\s+/g,' ').split('—').map(x=>x.trim()).filter(Boolean);
  const seen={},out=[];
  parts.forEach(p=>{const k=p.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s/g,'');if(seen[k])return;seen[k]=1;out.push(p)});
  return out.join(' — ');
}
function buyOf(r){
  if(r&&(r.pkg||r.split)){
    const price=Number(r.pkgPrice)||0,amt=price||PRICE[r.plan]||(r.split?150:0);
    const label=r.pkg?('باقة '+r.pkg+(r.pkgLen?' — '+r.pkgLen:'')):(r.split?('نظام تمرين — '+tidySplit(r.split)):'');
    return {pkg:r.pkg?{name:r.pkg,len:r.pkgLen||'',price}:null,split:r.split||'',amt,label};
  }
  const notes=String(r.notes||''),p=notes.match(/الباقة:\s*([^\n]+)/),sp=notes.match(/البرنامج:\s*([^\n]+)/);
  let pkg=null;
  if(p){const a=p[1].split('—').map(x=>x.trim());pkg={name:a[0]||'',len:a[1]||'',price:num(a[2]||'')}}
  const split=sp?sp[1].trim():'';
  const amt=pkg&&pkg.price?pkg.price:(PRICE[r.plan]||(split?150:0));
  const label=pkg?('باقة '+pkg.name+(pkg.len?' — '+pkg.len:'')):(split?('نظام تمرين — '+tidySplit(split)):(planTxt(r.plan)||'من غير باقة'));
  return {pkg,split,amt,label};
}
function payState(r){
  if(r.payStatus==='rejected')return {k:'rej',t:'اترفض — '+String(r.rejectReason||'من غير سبب')};
  if(r.payStatus==='paid')return {k:'paid',t:'مدفوع ✓'};
  if(r.status==='imported')return {k:'done',t:'اتضاف ✓'};
  return {k:'wait',t:'في انتظار تأكيدك'};
}
const CHIP={rej:'background:#f7d9d9;color:#7a1f1f;border:1px solid #c98b8b',wait:'background:#fdeccd;color:#7a4a08;border:1px solid #d8a24a',paid:'background:#d9f0e0;color:#1f5c39;border:1px solid #4f9a6a',free:'background:#efe2cd;color:#6b5335;border:1px solid #cbb08a',done:'background:#efe2cd;color:#6b5335;border:1px solid #cbb08a'};
async function confirmPaid(id){
  const r=items.find(x=>x.id===id);if(!r||!F||!db)return;
  const b=buyOf(r),g=r.ref?giftOf(r):0;
  if(!confirm('أكّد إنك استلمت '+(b.amt?b.amt+' جنيه':'المبلغ')+' من '+r.name+'؟'+(g?'\n\n🎁 ومعاها هدية إحالة: '+mTxt(g)+' مجانًا هتتضاف لوحدها على اشتراك صاحب الكود.':'')))return;
  try{await F.updateDoc(F.doc(db,'joinRequests',id),{payStatus:'paid',paidAt:Date.now(),paidAmount:b.amt||0});say('اتسجّل مدفوع ✓ — '+r.name)}
  catch(e){console.error(e);say('تعذر تسجيل الدفع');return}
  if(!g)return;
  /* الشهور مش بتتضاف غير بعد تأكيد الدفع — ووعد الصفحة بيتنفّذ هنا بالظبط */
  try{
    const res=await creditGift(r);
    if(!res)return;
    if(res.err)say('اتسجّل مدفوع ✓ — '+r.name+'\n⚠️ '+res.err);
    else if(res.dup)say('اتسجّل مدفوع ✓ — '+r.name+'\n🎁 هدية '+res.name+' كانت متسجّلة قبل كده');
    else say('اتسجّل مدفوع ✓ — '+r.name+'\n🎁 '+res.name+' كسب '+mTxt(res.months)+' مجانًا — اشتراكه بقى لحد '+res.end+(res.pushed?' ووصلته رسالة.':'\n(الإشعارات مش مفعّلة عنده — بلّغه على واتساب)'));
  }catch(e){console.error('referral gift',e);say('اتسجّل مدفوع ✓ — بس مقدرتش أضيف هدية الإحالة. زوّدها من 🎁 الإحالات.')}
}
async function unconfirmPaid(id){
  const r=items.find(x=>x.id===id);if(!r||!F||!db)return;
  const g=r.ref?giftOf(r):0;
  if(!confirm('ترجّع الطلب لـ«في انتظار تأكيدك»؟'+(g?'\n\n⚠️ هدية الإحالة ('+mTxt(g)+') لو اتضافت مش هتتشال لوحدها — شيلها من 🎁 الإحالات لو اتضافت بالغلط.':'')))return;
  try{await F.updateDoc(F.doc(db,'joinRequests',id),{payStatus:'waiting',paidAt:0,paidAmount:0});say('رجع في انتظار التأكيد')}
  catch(e){say('تعذر التعديل')}
}
async function rejectPay(id){
  const r=items.find(x=>x.id===id);if(!r||!F||!db)return;
  const why=prompt('سبب الرفض (هيبان للمتدرب):','مفيش تحويل وصل');
  if(why==null)return;
  try{await F.updateDoc(F.doc(db,'joinRequests',id),{payStatus:'rejected',rejectReason:String(why).slice(0,120),rejectedAt:Date.now()});say('اترفض — '+r.name)}
  catch(e){console.error(e);say('تعذر الرفض')}
}
function waChat(r,txt){return 'https://wa.me/'+normPhone(r.phone)+'?text='+encodeURIComponent(txt)}
let DUP={};
/* طلبات مكررة بنفس الرقم: بنعلّم الأقدم بس، والأحدث هو اللي بيتابع عليه */
function computeDup(){
  DUP={};
  const by={};
  (items||[]).forEach(r=>{
    const p=String(r.phone||'').replace(/\D/g,'').slice(-10);
    if(p.length<8)return;
    (by[p]=by[p]||[]).push(r);
  });
  Object.keys(by).forEach(p=>{
    const arr=by[p].slice().sort((a,b)=>(Number(b.createdAt)||0)-(Number(a.createdAt)||0));
    if(arr.length<2)return;
    arr.forEach((r,i)=>{if(i>0)DUP[r.id]={n:arr.length,newer:arr[0]}});
  });
}
function dupHtml(r){
  const d=DUP[r.id];if(!d)return '';
  const when=Number(d.newer.createdAt)?new Date(Number(d.newer.createdAt)).toLocaleDateString('ar-EG-u-nu-latn'):'';
  return '<div style="margin-top:5px">'
   +'<span style="font:800 11.5px/1.9 Cairo,system-ui;padding:2px 9px;border-radius:99px;background:#f7d9d9;color:#7a1f1f;border:1px solid #e0b0b0">🔁 طلب مكرر — نفس الرقم ('+d.n+')</span>'
   +'<div style="margin-top:3px;font-size:12px;line-height:1.6;color:#7a1f1f">فيه طلب أحدث بنفس الرقم'+(when?' بتاريخ '+when:'')+' — ده الأقدم، راجعه قبل ما تأكده.</div></div>';
}
function rowHtml(r){
  const st=payState(r),b=buyOf(r);
  const money=b.amt?(' — <b style="color:#8a4a12">'+b.amt.toLocaleString('ar-EG-u-nu-latn')+' جنيه</b>'):'';
  const pending=r.status!=='imported'&&r.payStatus!=='paid';
  return '<div class="jr" style="display:block">'
   +'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap">'
     +'<b style="font-size:15px">'+E(r.name)+'</b>'
     +(r.phone?'<small dir="ltr" style="color:var(--muted);font-size:12.5px">'+E(r.phone)+'</small>':'')
   +'</div>'
   +'<div style="margin-top:5px"><span style="font:800 11.5px/1.9 Cairo,system-ui;padding:2px 9px;border-radius:99px;'+SRC_CHIP[srcOf(r).k]+'">'+E(srcOf(r).t)+'</span></div>'
   +dupHtml(r)
   +'<div style="margin-top:3px;font-size:13px;line-height:1.7">'+E(b.label)+money+'</div>'
   +((r.splitName||r.split)?'<div style="margin-top:2px;font-size:12.5px;color:#7d420e">النظام اللي اختاره: <b>'+E(r.splitName||r.split)+'</b>'+(r.splitDays?(' · '+E(r.splitDays)+' أيام'):'')+'</div>':'')
   +((r.level||r.goal)?'<div style="margin-top:2px;font-size:12.5px;color:#6b5335">'+[r.level,r.goal].filter(Boolean).map(E).join(' · ')+'</div>':'')
   +((r.payRef||(String(r.notes||'').match(/رقم العملية:\s*(\S+)/)||[])[1])?'<div style="margin-top:4px;font-size:12.5px"><b>رقم العملية:</b> <span dir="ltr">'+E(r.payRef||(String(r.notes||'').match(/رقم العملية:\s*(\S+)/)||[])[1])+'</span></div>':'')
   +'<div style="margin-top:7px"><span style="font:800 11.5px/1.9 Cairo,system-ui;padding:2px 9px;border-radius:99px;'+CHIP[st.k]+'">'+st.t+'</span></div>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">'
     +(pending?'<button class="btn primary" type="button" data-cp="'+E(r.id)+'" style="flex:1 1 150px">أكّد الدفع</button>':'')
     +(st.k==='paid'?'<button class="btn" type="button" data-cu="'+E(r.id)+'">تراجع</button>':'')
     +(st.k!=='rej'?'<button class="btn" type="button" data-cr="'+E(r.id)+'">رفض</button>':'')
     +'<button class="btn" type="button" data-jv="'+E(r.id)+'">📋 استمارة التسجيل</button>'
     +'<button class="btn" type="button" data-jw="'+E(r.id)+'">واتساب</button>'
     +'<button class="btn" type="button" data-jd="'+E(r.id)+'">حذف</button>'
   +'</div></div>';
}
function wireCodes(c){
  const dt=$('jnCodes');if(dt){dt.ontoggle=()=>{codesOpen=dt.open};$('dcAdd').onclick=addCode;c.querySelectorAll('[data-dct]').forEach(b=>b.onclick=()=>toggleCode(b.dataset.dct));c.querySelectorAll('[data-dcd]').forEach(b=>b.onclick=()=>delCode(b.dataset.dcd))}
}
function copyJoin(say2){const l=joinLink();if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(l).then(()=>say('تم نسخ الرابط'),()=>prompt('انسخ الرابط:',l));else prompt('انسخ الرابط:',l)}
function render(){
  const c=card();if(!c)return;
  computeDup();
  if(!$('reqRoot')){renderMini(c);return}
  const pend=items.filter(r=>r.status!=='imported'),done=items.filter(r=>r.status==='imported');
  const wait=pend.filter(r=>payState(r).k==='wait'),paid=pend.filter(r=>payState(r).k==='paid');
  const sec=(t,n,rows)=>rows.length?'<div style="margin-top:12px"><h4 style="margin:0 0 2px;font-size:14px">'+t+(n?' <span class="jb">'+n+'</span>':'')+'</h4>'+rows.map(rowHtml).join('')+'</div>':'';
  let h='<h3 style="margin:0 0 4px">📥 طلبات المتدربين'+(pend.length?' <span class="jb">'+pend.length+'</span>':'')+'</h3>'
   +'<div class="muted" style="margin-bottom:8px">الطلب بيفضل «في انتظار تأكيدك» لحد ما أنت تأكده بنفسك بعد ما تشوف التحويل على واتساب.</div>';
  if(!authReady)h+='<div class="muted" style="margin-top:10px">بنتأكد من جلسة الكابتن…</div>';
  else if(!signed)h+='<div class="muted" style="margin-top:10px">سجّل دخول الكابتن فوق عشان تظهر الطلبات.</div>';
  else if(!pend.length)h+='<div class="muted" style="margin-top:10px">مفيش طلبات جديدة دلوقتي.</div>';
  h+=sec('⏳ في انتظار تأكيدك',wait.length,wait);
  h+=sec('✅ مدفوع',paid.length,paid);
  if(done.length){h+='<div style="margin-top:12px"><button class="btn" type="button" id="jnMore">'+(showAll?'إخفاء اللي اتضافوا':'اللي اتضافوا ('+done.length+')')+'</button></div>';
    if(showAll)done.forEach(r=>{h+=rowHtml(r)})}
  h+='<div class="actions" style="margin-top:12px"><button class="btn primary" type="button" id="jnWa">📤 ابعت رابط التسجيل واتساب</button><button class="btn" type="button" id="jnCp">📋 نسخ الرابط</button></div>';
  h+=codesPanel();
  const keep={c:($('dcCode')||{}).value||'',p:($('dcPct')||{}).value||''};
  c.innerHTML=h;
  if($('dcCode')){$('dcCode').value=keep.c;$('dcPct').value=keep.p}
  wireCodes(c);
  $('jnWa').onclick=()=>window.open(waLink(),'_blank','noopener');
  $('jnCp').onclick=()=>copyJoin();
  const mo=$('jnMore');if(mo)mo.onclick=()=>{showAll=!showAll;render()};
  c.querySelectorAll('[data-jv]').forEach(b=>b.onclick=()=>open(b.dataset.jv));
  c.querySelectorAll('[data-jd]').forEach(b=>b.onclick=()=>del(b.dataset.jd));
  c.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>confirmPaid(b.dataset.cp));
  c.querySelectorAll('[data-cu]').forEach(b=>b.onclick=()=>unconfirmPaid(b.dataset.cu));
  c.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>rejectPay(b.dataset.cr));
  c.querySelectorAll('[data-jw]').forEach(b=>b.onclick=()=>{
    const r=items.find(x=>x.id===b.dataset.jw);if(!r)return;const st=payState(r),bb=buyOf(r);
    const txt=st.k==='paid'?('تسلم يا '+String(r.name).split(' ')[0]+'، استلمت التحويل واشتراكك اتفعّل 💪 — الكابتن ششتاوي')
      :('أهلًا '+String(r.name).split(' ')[0]+'، وصلني طلبك: '+bb.label+(bb.amt?' — '+bb.amt+' جنيه':'')+'. ابعت صورة التحويل هنا وأنا أأكد الاشتراك — الكابتن ششتاوي');
    window.open(waChat(r,txt),'_blank','noopener')});
  badge(pend.length);
}
function renderMini(c){
  const pend=items.filter(r=>r.status!=='imported');
  c.innerHTML=(pend.length?'<h3 style="margin:0 0 6px"><span class="jb">'+pend.length+'</span> في انتظار تأكيدك</h3>':'')
   +'<div class="muted" style="margin-bottom:8px">الطلبات بقت في صفحة لوحدها: كل طلب، اللي اشتراه، وحالة الدفع.</div>'
   +'<div class="actions"><button class="btn primary" type="button" id="jnOpen">افتح طلبات'+(pend.length?' ('+pend.length+')':'')+'</button><button class="btn" type="button" id="jnWa">📤 ابعت الرابط واتساب</button><button class="btn" type="button" id="jnCp">📋 نسخ الرابط</button></div>'
   +(authReady&&!signed?'<div class="muted" style="margin-top:10px">سجّل دخول الكابتن من القايمة عشان تظهر الطلبات.</div>':'')
   +codesPanel();
  $('jnOpen').onclick=()=>{location.href='requests.html'};
  $('jnWa').onclick=()=>window.open(waLink(),'_blank','noopener');
  $('jnCp').onclick=()=>copyJoin();
  wireCodes(c);
  badge(pend.length);
}
function usageRows(){
  const rows=[],cl=LS('csh_clients_v1',[]),nm=id=>(cl.find(c=>c.id===id)||{}).name||'متدرب';
  items.forEach(r=>{const d=discOf(r);if(d){const g=PRICE[r.plan]||0,n=g?afterOff(r.plan,d.pct):0;rows.push({code:d.code,pct:d.pct,name:r.name,src:'انضمام'+(r.plan?' — '+r.plan:''),at:Number(r.createdAt)||0,gross:g,net:n})}});
  LS('csh_renew_req_v1',[]).forEach(q=>{const d=discOf({notes:q.note});if(d){const n=Number(q.price)||0,g=n?Math.round(n*100/(100-d.pct)):0;rows.push({code:d.code,pct:d.pct,name:nm(q.clientId),src:'تجديد'+(q.pkg?' — '+q.pkg:'')+(q.price?' — '+q.price+' ج':''),at:Number(q.at)||0,gross:g,net:n})}});
  return rows.sort((a,b)=>b.at-a.at)}
function codesPanel(){
  const use=usageRows(),cnt=c=>use.filter(u=>u.code===c).length,fm=n=>Number(n||0).toLocaleString('ar-EG-u-nu-latn'),agg=a=>({n:a.length,off:a.reduce((t,u)=>t+(u.gross&&u.net?u.gross-u.net:0),0),net:a.reduce((t,u)=>t+(u.net||0),0)}),tot=agg(use);
  const all=[{id:'CS30',pct:30,active:true,builtin:true}].concat(codes.filter(x=>x.id!=='CS30'));
  let h='<details id="jnCodes" style="margin-top:12px"'+(codesOpen?' open':'')+'><summary style="cursor:pointer;font-weight:800">🏷️ أكواد الخصم'+(use.length?' <span class="jb">'+use.length+'</span>':'')+'</summary>'
   +'<div class="muted" style="margin:6px 0">كل مرة متدرب يستخدم كود (في التسجيل أو التجديد) بيظهر هنا باسمه وبتاخد تنبيه.</div>'
   +(use.length?'<div class="jr" style="background:rgba(226,176,78,.12);border-radius:10px;padding:10px"><div><b>📊 تقرير الكوبونات</b><small>'+fm(tot.n)+' استخدام • إجمالي الخصومات '+fm(tot.off)+' ج • الإيراد بعد الخصم '+fm(tot.net)+' ج</small></div></div>':'');
  all.forEach(c=>{h+='<div class="jr"><div><b>'+E(c.id)+' — '+E(c.pct)+'%'+(c.active===false?' (موقوف)':'')+'</b><small>'+(()=>{const g=agg(use.filter(u=>u.code===c.id));return g.n+' استخدام'+(g.n?' • خصم '+fm(g.off)+' ج • إيراد '+fm(g.net)+' ج':'')})()+(c.builtin?' • أساسي':'')+'</small></div>'
    +(c.builtin?'':'<div><button class="btn" type="button" data-dct="'+E(c.id)+'">'+(c.active===false?'تفعيل':'إيقاف')+'</button> <button class="btn" type="button" data-dcd="'+E(c.id)+'">حذف</button></div>')+'</div>'});
  h+='<div class="jr"><div style="display:flex;gap:6px;flex-wrap:wrap;width:100%"><input id="dcCode" maxlength="12" dir="ltr" placeholder="الكود (حروف وأرقام)" style="flex:2;min-width:120px"><input id="dcPct" type="number" min="1" max="90" inputmode="numeric" placeholder="الخصم %" style="flex:1;min-width:80px"><button class="btn primary" type="button" id="dcAdd">➕ إضافة كود</button></div></div>';
  if(authReady&&!signed)h+='<div class="muted">سجّل دخول الكابتن عشان تضيف أكواد جديدة.</div>';
  h+='<div style="margin-top:8px"><b>مين استخدم كود؟</b></div>';
  h+=use.length?use.map(u=>'<div class="jr"><div><b>'+E(u.name)+'</b><small>'+E(u.code)+' ('+u.pct+'%) • '+E(u.src)+(u.at?' • '+new Date(u.at).toLocaleDateString('ar-EG-u-nu-latn'):'')+'</small></div></div>').join(''):'<div class="muted">لسه محدش استخدم كود.</div>';
  return h+'</details>'}
async function addCode(){
  if(!signed||!F||!db){say('سجّل دخول الكابتن الأول');return}
  const id=String($('dcCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12),pct=Math.round(Number($('dcPct').value));
  if(id.length<3){say('الكود لازم 3 حروف/أرقام على الأقل');return}
  if(!(pct>=1&&pct<=90)){say('نسبة الخصم من 1 إلى 90');return}
  if(id==='CS30'){say('CS30 كود أساسي موجود');return}
  try{await F.setDoc(F.doc(db,'discountCodes',id),{pct,active:true,createdAt:Date.now()});$('dcCode').value='';$('dcPct').value='';say('اتضاف كود '+id+' ('+pct+'%)')}
  catch(e){console.error(e);say('تعذر إضافة الكود — تأكد إنك نشرت قواعد Firestore الجديدة')}}
async function toggleCode(id){const c=codes.find(x=>x.id===id);if(!c)return;try{await F.updateDoc(F.doc(db,'discountCodes',id),{active:c.active===false})}catch(e){say('تعذر التعديل')}}
async function delCode(id){if(!confirm('حذف الكود '+id+'؟ (استخداماته القديمة هتفضل ظاهرة)'))return;try{await F.deleteDoc(F.doc(db,'discountCodes',id))}catch(e){say('تعذر الحذف')}}
function listenCodes(){
  if(unsubCodes)return;
  unsubCodes=F.onSnapshot(F.collection(db,'discountCodes'),snap=>{codes=snap.docs.map(d=>({id:d.id,...d.data()}));render()},e=>console.error('discountCodes',e))}
function badge(n){
  const b=document.querySelector('[onclick*="page-clients"],[onclick*="\'clients\'"],[data-page="clients"]');if(!b)return;
  let s=b.querySelector('.jb');if(!n){if(s)s.remove();return}
  if(!s){s=document.createElement('span');s.className='jb';s.style.marginInlineStart='6px';s.style.cssText+=';display:inline-block;min-width:18px;padding:0 6px;border-radius:99px;background:#e2b04e;color:#1a1405;font-weight:800;font-size:12px;text-align:center';b.appendChild(s)}
  s.textContent=n;
}
function close(){const m=$('cshJoinMod');if(m)m.remove()}
function open(id){
  const r=items.find(x=>x.id===id);if(!r)return;close();
  const m=document.createElement('div');m.id='cshJoinMod';
  const body=['المصدر: '+srcOf(r).t,['الاسم',r.name],['الواتساب',r.phone],['السن',r.age],['الطول',r.height&&r.height+' سم'],['الوزن',r.weight&&r.weight+' كجم']].filter(x=>x[1]).map(x=>Array.isArray(x)?x[0]+': '+x[1]:x).concat(lines(r)).join('\n');
  m.innerHTML='<div class="sh"><h3 style="margin:0">'+E(r.name)+'</h3><pre>'+E(body)+'</pre><div class="ac"><button class="btn primary" type="button" id="jmAdd">➕ إضافة كمتدرب</button><button class="btn" type="button" id="jmWa">واتساب</button><button class="btn" type="button" id="jmDel">حذف الطلب</button><button class="btn" type="button" id="jmX">قفل</button></div></div>';
  m.addEventListener('click',e=>{if(e.target===m)close()});document.body.appendChild(m);
  if(r.ref){const pre=m.querySelector('pre');findReferrer(r.ref).then(x=>{if(!pre)return;pre.textContent+='\n'+(x?'🎁 صاحب الكود: '+x.data.name+(giftOf(r)?' — هديته '+mTxt(giftOf(r))+' مجانًا لما يتفعّل اشتراكك':''):'⚠️ الكود مش مطابق لأي متدرب')}).catch(()=>{})}
  $('jmX').onclick=close;$('jmAdd').onclick=()=>add(r);$('jmDel').onclick=()=>del(r.id);
  $('jmWa').onclick=()=>{const p=normPhone(r.phone);window.open('https://wa.me/'+p+'?text='+encodeURIComponent('أهلًا '+String(r.name).split(' ')[0]+'، وصلتني بياناتك 💪 هنبدأ على طول.\n— الكابتن ششتاوي'),'_blank','noopener')};
}
function progList(){try{var a=JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function progDays(p){return Array.isArray(p&&p.days)?p.days.length:0}
/* عدد الأيام اللي المتدرب اختارها فعلاً: تقسيم جاهز، وإلا عدد أيام الأسبوع، وإلا أيام التمرين المختارة */
function daysOf(r){
  var sd=Number((r&&r.splitDays)||0)||0;
  if(sd)return sd;
  var dpw=Number((r&&r.daysPerWeek)||0)||0;
  if(dpw)return dpw;
  return String((r&&r.trainDays)||'').split(/[،,\/|]/).map(function(x){return x.trim()}).filter(Boolean).length;
}
/* البرنامج بيتحدد بالمستوى + عدد الأيام اللي المتدرب اختارها، والشكل بيرجّح الاختيار لو موجود */
function resolveProg(r){
  var all=progList();
  var lv=String((r&&r.level)||'').trim();
  var pid=String((r&&r.splitPid)||'').trim();
  var snm=String((r&&r.splitName)||'').trim();
  var sd=daysOf(r);
  var miss=[];
  if(!sd)miss.push('عدد الأيام');
  if(!lv)miss.push('المستوى');
  if(miss.length)return {none:true,missing:miss,level:lv,sd:sd,list:all};
  var same=all.filter(function(p){return String(p.level||'').trim()===lv&&progDays(p)===sd});
  var byId=pid?same.filter(function(p){return String(p.id)===pid}):[];
  if(byId.length===1)return {p:byId[0],level:lv,sd:sd};
  if(byId.length>1)return {many:byId,level:lv,sd:sd};
  var byName=snm?same.filter(function(p){return String(p.name||'').trim()===snm}):[];
  if(byName.length===1)return {p:byName[0],level:lv,sd:sd};
  if(byName.length>1)return {many:byName,level:lv,sd:sd};
  if(same.length===1)return {p:same[0],level:lv,sd:sd};
  if(same.length>1)return {many:same,level:lv,sd:sd};
  return {none:true,level:lv,sd:sd,list:all};
}
function pickProgram(r,res){
  close();
  var list=res.many||res.list||progList();
  var want='«'+E(res.level||'')+'»'+(res.sd?(' و'+res.sd+' أيام'):'');
  var head=(res.missing?('الطلب ناقص: '+res.missing.join(' و')+' — اختار برنامج من برامجك')
    :(res.many?('فيه '+res.many.length+' برنامج بنفس المستوى والأيام — اختار واحد')
      :('مفيش برنامج '+want+' في برامجك — اختار برنامج تاني')));
  var m=document.createElement('div');m.id='cshJoinMod';
  m.innerHTML='<div class="sh"><h3 style="margin:0">📋 اختار البرنامج</h3><div class="muted" style="margin:6px 0 10px">'+head+'</div>'
   +(list.length?list.map(function(p){return '<div class="jr"><div><b>'+E(p.name||'بدون اسم')+'</b><small>'+progDays(p)+' أيام'+(p.level?' • '+E(p.level):' • من غير مستوى')+'</small></div><button class="btn primary" type="button" data-pick="'+E(p.id)+'">اختار</button></div>'}).join(''):'<div class="muted">مفيش برامج محفوظة على الجهاز ده.</div>')
   +'<div class="ac"><button class="btn" type="button" id="pkNo">من غير برنامج دلوقتي</button><button class="btn" type="button" id="pkX">قفل</button></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-pick]'):null;if(b){var id=b.getAttribute('data-pick');close();add(r,id);return}if(e.target===m)close()});
  var n=m.querySelector('#pkNo');if(n)n.onclick=function(){close();add(r,'__none__')};
  var x=m.querySelector('#pkX');if(x)x.onclick=close;
}
async function add(r,chosen){
 try{
  const res=resolveProg(r);
  if(chosen===undefined&&res.many){pickProgram(r,res);return}
  const prog=(chosen&&chosen!=='__none__')?progList().find(function(p){return String(p.id)===String(chosen)}):(chosen==='__none__'?null:(res.p||null));
  const ph=normPhone(r.phone),all=LS('csh_clients_v1',[]);
  const dup=ph&&all.find(c=>normPhone(c.phone)===ph);
  if(dup&&!confirm('فيه متدرب بنفس الرقم ('+dup.name+'). تضيفه برضه؟'))return;
  const id='cl_'+Date.now(),types=['شهري','ربع سنوي','نصف سنوي','سنوي','جلسات','تجريبي'];
  const intake={};['goal','plan','daysPerWeek','trainDays','place','level','likesTrain','foodLikes','foodDislikes','allergies','injuries','mealsPerDay','notes','ref'].forEach(k=>{if(r[k])intake[k]=r[k]});
  const obj={id,name:r.name,phone:ph,age:r.age||'',height:r.height||'',weight:r.weight||'',notes:lines(r).join('\n'),
    membershipType:types.includes(r.plan)?r.plan:'شهري',membershipStatus:'معلق',membershipStart:'',membershipEnd:'',membershipFee:(function(){const d=discOf(r);return d&&afterOff(r.plan,d.pct)?String(afterOff(r.plan,d.pct)):''})(),discount:discOf(r)||undefined,photo:'',intake,source:'join',progPid:prog?prog.id:null,progName:prog?String(prog.name||''):'',progDays:prog?progDays(prog):0,updated:new Date().toISOString()};
  /* لو طبقة التخزين لسه ما اتحمّلتش (نسخة كاش قديمة أو سكربت متأخر) بنكتب في localStorage مباشرة
     بدل ما العملية تفشل في صمت. */
  const _store=(window.cshStore&&typeof window.cshStore.upsertClient==='function')?window.cshStore:null;
  if(_store){_store.upsertClient(obj);if(ph)_store.setPhone(id,ph)}
  else{const _a=LS('csh_clients_v1',[]);_a.push(obj);localStorage.setItem('csh_clients_v1',JSON.stringify(_a));
    if(ph){const _m=LS('csh_phones_v1',{});_m[id]=ph;localStorage.setItem('csh_phones_v1',JSON.stringify(_m))}}
  try{await F.updateDoc(F.doc(db,'joinRequests',r.id),{status:'imported',importedAs:id,importedAt:Date.now()})}
  catch(e){console.error('joinRequests mark imported',e);
    say('⚠️ المتدرب اتضاف عندك، بس الطلب مااتعلّمش مستورد ('+((e&&(e.code||e.message))||e)+') — لو لسه ظاهر في الطلبات يبقى محتاج نت لوحة الكابتن مسجّل دخول.');}
  close();
  try{if(typeof window.renderClients==='function')window.renderClients();if(typeof window.refreshClientSelectors==='function')window.refreshClientSelectors()}catch(e){}
  let extra='';
  if(r.ref){const cr=await creditReferral(r,id);if(cr)extra=cr.err?'\n⚠️ '+cr.err:cr.dup?'\n🎁 الإحالة متسجّلة قبل كده لـ '+cr.name:'\n🎁 اتسجّلت إحالة لـ '+cr.name+(cr.months?' — هديته '+mTxt(cr.months)+' مجانًا':'')}
  {const d=discOf(r),a=d?afterOff(r.plan,d.pct):0;if(d)extra+='\n🏷️ استخدم كود خصم '+d.code+' ('+d.pct+'%)'+(a?' — الاشتراك بعد الخصم '+a+' جنيه (اتسجّل في خانة السعر)':'')}
  var progMsg=prog?('\n📋 هيتنسخ برنامج «'+String(prog.name||'')+'» ('+progDays(prog)+' أيام) أول ما تعمل رابطه')
    :('\n📋 اتسجّل من غير برنامج'+(res.sd?(' — الأيام اللي اختارها: '+res.sd):'')+' — اعمله برنامج من «البرامج» بعدين');
  say('اتضاف '+r.name+' لقايمة المتدربين (الاشتراك معلّق لحد ما تجدده)'+progMsg+extra);
 }catch(err){
  console.error('join add failed',err);
  try{say('تعذر إضافة المتدرب: '+String((err&&(err.message||err.code))||err))}catch(e){}
  /* نرميه كخطأ عادي كمان عشان يتحفظ في سجل أخطاء التطبيق (csh_err_v1 / coachBackup) */
  try{setTimeout(function(){throw err},0)}catch(e){}
 }
}
async function del(id){
  if(!id)return;
  if(!confirm('تحذف الطلب ده؟'))return;
  /* الاستبعاد المحلي الأول: الصف يختفي من الشاشة على طول */
  HIDE.add(String(id));
  items=items.filter(x=>String(x.id)!==String(id));
  render();
  try{
    await F.deleteDoc(F.doc(db,'joinRequests',String(id)));
    say('اتحذف الطلب ✓');
  }catch(e){
    console.error('joinRequests delete failed',e);
    const code=(e&&(e.code||e.message))||String(e);
    /* بنسجّل الخطأ في سجل أخطاء التطبيق كمان بدل ما نبلعه */
    try{localStorage.setItem('csh_join_del_err',JSON.stringify({id:String(id),code:String(code).slice(0,120),at:Date.now()}))}catch(_){}
    try{if(window.cshLogErr)cshLogErr('joinRequests.delete',e)}catch(_){}
    say('اتشال من الشاشة، بس السيرفر رفض الحذف ('+String(code).slice(0,60)+') — الطلب لسه موجود في قاعدة البيانات.');
    return;
  }
  close();
}
function stop(){if(unsub){unsub();unsub=null}items=[];first=true;render()}
function listen(){
  if(unsub)return;
  unsub=F.onSnapshot(F.query(F.collection(db,'joinRequests'),F.orderBy('createdAt','desc'),F.limit(100)),snap=>{
    const fresh=[],cache=!!(snap.metadata&&snap.metadata.fromCache);
    snap.docChanges().forEach(ch=>{const d=ch.doc.data()||{};if(!first&&!cache&&ch.type==='added'&&d.status!=='imported'&&(Number(d.createdAt)||0)>=BOOT_AT)fresh.push(d.name+(discOf(d)?' 🏷️ (كود خصم '+discOf(d).code+')':''))});
    items=snap.docs.map(d=>({id:d.id,...d.data()})).filter(x=>!HIDE.has(String(x.id)));first=false;render();
    if(fresh.length)say('🔔 طلب انضمام جديد: '+fresh.join('، '));
  },e=>console.error('joinRequests',e));
}
async function boot(){
  render();
  try{const _g=window.go;if(typeof _g==='function'&&!_g.__jn){const w=function(pg){const r=_g.apply(this,arguments);if(pg==='clients')setTimeout(render,0);return r};w.__jn=1;window.go=w}}catch(e){}
  const c=window.FIREBASE_CONFIG;if(!c||!c.apiKey)return;
  const [A,Au,Fs]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-auth.js'),import(FB+'firebase-firestore.js')]);
  const app=A.getApps().find(a=>a.name==='[DEFAULT]')||A.initializeApp(c);
  F=Fs;const auth=Au.getAuth(app);AUTH=auth;db=(window.cshDb?window.cshDb(Fs,app):Fs.getFirestore(app));
  try{if(typeof Au.authStateReady==='function')await Au.authStateReady(auth)}catch(e){}
  Au.onAuthStateChanged(auth,u=>{signed=!!(u&&!u.isAnonymous);authReady=true;if(signed){listen();listenCodes()}else{stop();if(unsubCodes){unsubCodes();unsubCodes=null}codes=[]}render()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>boot().catch(console.error));else boot().catch(console.error);
