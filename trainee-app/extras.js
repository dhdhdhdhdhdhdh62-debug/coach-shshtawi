/* الأكل من برّه (قايمة جاهزة) + الوجبة الحرة + وضع رمضان */
(function(){
'use strict';
/* الدوال دي جوه سكريبت التطبيق (module)، وبتوصلنا من __XA */
const A=()=>window.__XA;
const today=()=>A().today(),esc=v=>A().esc(v),fN=v=>A().fN(v),toast=m=>A().toast(m),b4Open=h=>A().b4Open(h),b4Close=()=>A().b4Close(),xItems=()=>A().xItems(),xStore=a=>A().xStore(a),renderFood=()=>A().render();
const AR_DAYS=['السبت','الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast('تعذر الحفظ')}};

/* ---------- أكل برّه: [الاسم، وزن الطلب العادي بالجرام، سعرات، بروتين، كارب، دهون] للطلب كله ---------- */
const OUT=[
['ساندوتش شاورما فراخ',250,480,28,45,20],['ساندوتش شاورما لحمة',250,560,28,42,31],['وجبة شاورما فراخ بالرز',450,800,42,85,32],
['كشري وسط',400,650,20,120,10],['كشري كبير',550,900,28,165,14],['ساندوتش فول',180,330,13,50,9],['ساندوتش طعمية',180,390,12,48,17],
['برجر لحمة',220,540,28,40,30],['برجر دبل',320,820,48,42,51],['برجر فراخ كرسبي',230,560,25,52,28],['بطاطس محمرة وسط',130,400,5,50,20],
['بيتزا (شريحتين)',220,580,24,68,23],['قطعتين فراخ مقلية',260,650,45,22,42],['ربع فرخة مشوية',250,480,55,0,28],['كباب وكفتة (ربع كيلو)',250,650,48,5,48],
['حواوشي',300,850,35,70,47],['ساندوتش كبدة',180,380,24,35,16],['ساندوتش سجق',200,560,20,40,35],['مكرونة بشاميل (طبق)',350,650,28,60,33],
['محشي (طبق)',350,550,10,80,21],['سوشي ٨ قطع',220,350,14,60,6],['كريب فراخ',350,800,38,75,38],['أم علي',250,620,11,65,35],['كنافة (قطعة)',120,450,6,55,23],
['آيس كريم (كوباية)',150,300,5,35,16],['مشروب غازي (كانز)',330,140,0,35,0],['عصير قصب (كوباية)',300,210,0,53,0]];
function outSheet(){
  const sh=b4Open('<h3>🍔 أكلت من برّه</h3><div class="b4m">دوس على الأكلة وتتحسب في يومك. القيم تقريبية لحجم الطلب العادي.</div><div style="max-height:55vh;overflow-y:auto">'
    +OUT.map((o,i)=>`<button type="button" class="btn b4alt" data-out="${i}" style="width:100%;display:flex;justify-content:space-between;gap:8px;margin:4px 0"><span>${esc(o[0])}</span><span>${o[2]} سعر</span></button>`).join('')+'</div>');
  sh.addEventListener('click',e=>{
    const b=e.target.closest('[data-out]');if(!b)return;
    const [name,g,k,p,c,f]=OUT[b.dataset.out],per=v=>v*100/g;
    const a=xItems();a.push({cust:{name,k:per(k),p:per(p),c:per(c),f:per(f)},g});xStore(a);b4Close();renderFood();toast('اتحسبت في يومك ✓');
  });
}

/* ---------- الوجبة الحرة: الأسبوع من السبت للجمعة، ومتوسطه ما يتغيرش ---------- */
const FKEY=()=>'csh_freeday_'+A().tid;
const addDays=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const idx=d=>(new Date(d+'T00:00:00Z').getUTCDay()+1)%7;
const weekStart=d=>addDays(d,-idx(d));
function freeInfo(target){
  const s=read(FKEY(),null);if(!s||s.day==null)return null;
  const td=today(),ws=weekStart(td);
  if(s.from>addDays(ws,6))return {day:s.day,next:true,delta:0,save:0};
  const first=s.from>ws?idx(s.from):0;
  if(first>s.day)return {day:s.day,next:true,delta:0,save:0};
  const save=Math.max(0,Math.min(150,Math.round(target*0.07),target-1400));
  const n=7-first-1,i=idx(td);
  const delta=i===s.day?save*n:i>=first?-save:0;
  return {day:s.day,delta,save,extra:save*n};
}
function setFree(day){
  if(day===''){localStorage.removeItem(FKEY());renderFood();return}
  const td=today(),old=read(FKEY(),null),ws=weekStart(td);
  let from=td;
  if(old&&old.from<=addDays(ws,6)){
    const usedDate=addDays(ws,old.day);
    if(old.from<=usedDate&&usedDate<=td){from=addDays(ws,7);toast('الوجبة الحرة للأسبوع ده خلصت — التغيير هيبدأ من الأسبوع الجاي')}
    else from=old.from;
  }
  write(FKEY(),{day:Number(day),from});
  if(window.__reply)window.__reply({kind:'freeday',ref:'freeday',text:'🎉 حددت يوم الوجبة الحرة: '+AR_DAYS[Number(day)]});
  renderFood();
}
function freeCard(N){
  if(!N||!N.target||!N.target.kcal)return '';
  const s=read(FKEY(),null),f=N.free;
  let msg='عندك عزومة أو خروجة؟ حدد اليوم، وهنوفّر له سعرات من باقي الأيام من غير ما متوسط الأسبوع يزيد.';
  if(f){
    if(f.next)msg='هتبدأ من الأسبوع الجاي.';
    else if(!f.save)msg='سعراتك قليلة أصلًا، فمش هنقلل من باقي الأيام. كلّم الكابتن.';
    else if(f.delta>0)msg=`النهارده يومك الحر 🎉 ليك ${fN(f.delta)} سعر زيادة.`;
    else if(f.delta<0)msg=`بنوفّر النهارده ${fN(f.save)} سعر (حوالي ${fN(Math.round(f.save/1.3/10)*10)} جم رز مطبوخ أقل). اليوم الحر هياخد ${fN(f.extra)} سعر زيادة.`;
    else msg=`يومك الحر ${AR_DAYS[f.day]}.`;
  }
  return `<section class="ex" data-xcard><h3>🎉 الوجبة الحرة</h3><div class="hmut">${msg}</div><select data-free aria-label="يوم الوجبة الحرة" style="width:100%;margin-top:8px"><option value="">من غير يوم حر</option>${AR_DAYS.map((d,i)=>`<option value="${i}"${s&&s.day===i?' selected':''}>${d}</option>`).join('')}</select></section>`;
}
function adjust(N){
  if(!N||!N.target||!N.target.kcal)return N;
  const f=freeInfo(Number(N.target.kcal));if(!f)return N;
  const t=Object.assign({},N.target,{kcal:Math.round(Number(N.target.kcal)+f.delta),carbs:Math.max(0,Math.round(Number(N.target.carbs||0)+f.delta*0.6/4)),fat:Math.max(0,Math.round(Number(N.target.fat||0)+f.delta*0.4/9))});
  return Object.assign({},N,{target:t,free:f});
}

/* ---------- رمضان: مية بين المغرب والفجر ---------- */
const TKEY='csh_ramadan_times';
const times=()=>read(TKEY,{m:'17:45',f:'05:10'});
const mins=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+m};
const hhmm=n=>{n=((Math.round(n/5)*5)%1440+1440)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
function cupTimes(){
  const t=times(),a=mins(t.m),span=((mins(t.f)-a)+1440)%1440-30;
  return Array.from({length:8},(_,i)=>hhmm(a+span*i/7));
}
function ramCard(){
  if(!(A()&&A().T&&A().T.nutrition&&A().T.nutrition.ramadan))return '';
  const t=times();
  return `<section class="ex" data-xcard><h3>🌙 رمضان: المية بين المغرب والفجر</h3><div class="hmut">كوباية في كل ميعاد. اضبط المغرب والفجر حسب إمساكية بلدك.</div><div style="display:flex;gap:10px;margin:8px 0"><label style="flex:1">المغرب<input type="time" data-ram="m" value="${esc(t.m)}" style="width:100%"></label><label style="flex:1">الفجر<input type="time" data-ram="f" value="${esc(t.f)}" style="width:100%"></label></div><div dir="ltr" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end">${cupTimes().map(x=>`<span class="tick">💧 ${x}</span>`).join('')}</div><button type="button" class="btn" data-ics style="margin-top:8px">⏰ ضيف التنبيهات لتقويم الموبايل</button></section>`;
}
function ics(){
  const d=today().replace(/-/g,''),next=addDays(today(),1).replace(/-/g,''),m=mins(times().m);
  const ev=cupTimes().map((t,i)=>`BEGIN:VEVENT\r\nUID:csh-water-${i}@coach-shshtawi\r\nDTSTAMP:${d}T000000Z\r\nDTSTART:${mins(t)<m?next:d}T${t.replace(':','')}00\r\nDURATION:PT5M\r\nRRULE:FREQ=DAILY;COUNT=30\r\nSUMMARY:💧 اشرب كوباية مية\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:مية\r\nTRIGGER:PT0M\r\nEND:VALARM\r\nEND:VEVENT`).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Coach Shshtawi//AR\r\n${ev}\r\nEND:VCALENDAR\r\n`],{type:'text/calendar'}));
  a.download='ramadan-water.ics';document.body.appendChild(a);a.click();a.remove();
  toast('افتح الملف اللي نزل عشان التنبيهات تتضاف للتقويم');
}
/* تنبيه جوه التطبيق وهو مفتوح */
let lastCup='';
setInterval(()=>{
  if(!ramCard())return;
  const n=new Date(),now=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');
  if(now!==lastCup&&cupTimes().includes(now)){lastCup=now;toast('💧 ميعاد كوباية المية')}
},30000);

function paint(el,N){
  const add=el.querySelector('[data-xadd]');
  if(add&&!el.querySelector('[data-outopen]'))add.closest('section').insertAdjacentHTML('beforeend','<button type="button" class="btn b4alt" data-outopen style="width:100%;margin-top:8px">🍔 أكلت من برّه (قايمة جاهزة)</button>');
  const h=ramCard()+freeCard(N);
  if(h)el.insertAdjacentHTML('afterbegin',h);
}
window.CSH_X={adjust,paint};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-outopen]'))outSheet();
  if(e.target.closest('[data-ics]'))ics();
});
document.addEventListener('change',e=>{
  if(e.target.matches('[data-free]'))setFree(e.target.value);
  if(e.target.matches('[data-ram]')&&e.target.value){const t=times();t[e.target.dataset.ram]=e.target.value;write(TKEY,t);renderFood()}
});
if(A()&&A().T)renderFood();
})();
