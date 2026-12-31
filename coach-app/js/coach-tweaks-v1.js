/* إضافات الكابتن: فلتر العضلة المحددة، قفل التمرين المستخدم في يوم تاني، ترتيب سهل، وزرار إغلاق الصفحة */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const escH=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const short=s=>String(s||'').split(' / ')[0].trim();
const say=m=>{if(typeof toast==='function')toast(m)};
const PB=window.PB;

/* ---------- 1) اختيار العضلة المحددة ---------- */
const regions=new Set();
function renderRegions(){
  const host=$('muscleChoices');if(!host)return;
  let box=$('regionChoices');
  if(!box){box=document.createElement('div');box.id='regionChoices';host.insertAdjacentElement('afterend',box)}
  const secs=SECTIONS.filter(s=>chosenMuscles.has(s));
  regions.forEach(r=>{if(!EXERCISES.some(e=>e.region===r&&chosenMuscles.has(e.section)))regions.delete(r)});
  box.innerHTML=secs.map(s=>{
    const list=[...new Set(EXERCISES.filter(e=>e.section===s).map(e=>e.region))];
    if(list.length<2)return '';
    return `<div class="rg-row"><b>${escH(short(s))}:</b>${list.map(r=>`<button type="button" class="rg${regions.has(r)?' on':''}" aria-pressed="${regions.has(r)}" data-r="${escH(r)}">${escH(short(r))}</button>`).join('')}</div>`;
  }).join('');
  box.querySelectorAll('.rg').forEach(b=>b.onclick=()=>{const r=b.dataset.r;regions.has(r)?regions.delete(r):regions.add(r);renderRegions();window.renderBuilderChoices()});
}

/* ---------- 2) قائمة التمارين + القفل ---------- */
const usedElsewhere=id=>PB.items().find(x=>Number(x.id)===Number(id)&&x.day!==PB.day);
window.renderBuilderChoices=function(){
  const host=$('builderChoices');if(!host)return;
  if(typeof EXERCISES==='undefined')return;
  PB.ensure();
  const q=clean($('builderSearch').value).toLowerCase();
  const narrowed=new Set(EXERCISES.filter(e=>regions.has(e.region)).map(e=>e.section));
  /* فلتر مكان التمرين (جيم/بيت) بيتطبّق هنا كمان، والأرقام بتتحسب قبل الفلتر
     عشان شرايط المكان تعرض عدّ كل جهة للعضلات والبحث المختارين دلوقتي. */
  const placeOf=e=>(typeof window.cshExPlace==='function')?window.cshExPlace(e):((e&&e.loc&&e.loc.indexOf('home')>=0)?'home':'gym');
  const base=EXERCISES.filter(e=>(window.CSH_FIT?window.CSH_isFit(e):(chosenMuscles.size===0||chosenMuscles.has(e.section))
    &&(!narrowed.has(e.section)||regions.has(e.region)))
    &&(!q||[e.ar,e.en,e.alias||'',e.primary,e.equipment].join(' ').toLowerCase().includes(q)));
  const counts={all:base.length,gym:0,home:0};
  for(let i=0;i<base.length;i++)counts[placeOf(base[i])]++;
  window.CSH_B_PLACE_COUNTS=counts;
  const list=window.CSH_PLACE?base.filter(e=>placeOf(e)===window.CSH_PLACE):base;
  const top=host.scrollTop;
  host.innerHTML=list.map(e=>{
    const other=usedElsewhere(e.id),here=PB.dayItems().some(x=>Number(x.id)===e.id);
    const label=other?'🔒 في '+PB.days[other.day].name:here?'✓ مضاف':'+ أضف';
    return `<article class="builder-choice${other?' locked':''}">${(()=>{const V=(window.CSH_REAL_VIDEOS||{})[String(e.id)]||{};const src=V.poster||(V.url?String(V.url).replace(/\.mp4(\?.*)?$/,'.jpg'):'');return src?`<img class="csh-still" loading="lazy" src="${escH(src)}" alt="${escH(e.ar)}">`:'<div class="ccx-novid ccx-card-ph">مفيش فيديو</div>'})()}<div><strong>${(typeof cshExTitle==="function")?cshExTitle(e):escH(e.en)}</strong><small class="muted" style="display:block">${escH(short(e.region))}</small></div><button class="btn" onclick="addExercise(${e.id})"${other||here?' disabled':''}>${escH(label)}</button></article>`;
  }).join('')||'<div class="empty">مفيش تمارين مطابقة، جرّب عضلة أو بحث تاني.</div>';
  host.scrollTop=top;
  window.CSH_ENC._internals.Prog.decorate();
};
const toggle=window.toggleMuscle;
window.toggleMuscle=function(el){toggle(el);renderRegions()};
const muscles=window.renderMuscleChoices;
window.renderMuscleChoices=function(){muscles.apply(this,arguments);renderRegions()};

const add=PB.add;
PB.add=function(id,p){
  PB.ensure();const other=usedElsewhere(id);
  if(other){say('التمرين ده مقفول لأنه موجود في «'+PB.days[other.day].name+'»');return false}
  return add.call(PB,id,p);
};

/* ---------- 3) ترتيب التمارين بالسحب ---------- */
let sorting=false;
function reorder(from,to){
  const day=PB.dayItems();
  if(to<0||to>=day.length||from===to)return;
  const all=PB.items(),slots=day.map(x=>all.indexOf(x));
  day.splice(to,0,day.splice(from,1)[0]);
  slots.forEach((pos,i)=>{all[pos]=day[i]});
  PB.render();
}
function decorateSort(){
  const day=document.querySelector('#programItems .pb-day');if(!day)return;
  const items=PB.dayItems();
  if(items.length<2)return;
  const btn=document.createElement('button');
  btn.type='button';btn.className='btn primary pb-sortbtn';
  btn.textContent=sorting?'✓ خلصت ترتيب':'↕ رتّب التمارين';
  btn.onclick=()=>{sorting=!sorting;PB.render()};
  $('pbSummary').insertAdjacentElement('afterend',btn);
  if(!sorting)return;
  day.querySelectorAll('.pb-item').forEach(c=>c.hidden=true);
  const ul=document.createElement('ol');ul.id='pbSortList';
  ul.innerHTML=items.map((it,k)=>{const e=EXERCISES.find(x=>x.id===Number(it.id));
    return `<li><span class="grip" aria-hidden="true">☰</span><b>${k+1}</b><span class="nm" dir="auto">${(e&&typeof cshExTitle==='function')?cshExTitle(e):escH(e?e.en:it.id)}</span><button type="button" class="btn" data-d="-1" aria-label="لأعلى"${k?'':' disabled'}>↑</button><button type="button" class="btn" data-d="1" aria-label="لأسفل"${k<items.length-1?'':' disabled'}>↓</button></li>`}).join('');
  btn.insertAdjacentElement('afterend',ul);
  [...ul.children].forEach((li,k)=>{
    li.querySelectorAll('button').forEach(b=>b.onclick=()=>reorder(k,k+Number(b.dataset.d)));
    const grip=li.querySelector('.grip');
    grip.onpointerdown=ev=>{
      ev.preventDefault();grip.setPointerCapture(ev.pointerId);li.classList.add('drag');
      const start=ev.clientY,mids=[...ul.children].map(x=>{const r=x.getBoundingClientRect();return r.top+r.height/2});
      let to=k;
      grip.onpointermove=m=>{
        li.style.transform=`translateY(${m.clientY-start}px)`;
        const y=mids[k]+m.clientY-start;
        to=mids.reduce((best,mid,i)=>Math.abs(mid-y)<Math.abs(mids[best]-y)?i:best,0);
        [...ul.children].forEach((x,i)=>x.classList.toggle('over',i===to&&i!==k));
      };
      const end=ok=>{grip.onpointermove=null;li.style.transform='';li.classList.remove('drag');[...ul.children].forEach(x=>x.classList.remove('over'));if(ok)reorder(k,to)};
      grip.onpointerup=()=>end(true);grip.onpointercancel=()=>end(false);
    };
  });
}
const render=PB.render;
PB.render=function(){render.apply(PB,arguments);decorateSort();window.renderBuilderChoices()};

/* ---------- 4) زرار إغلاق لكل صفحة ---------- */
const trail=[];
let current='home';
const go=window.go;
function addClose(page){
  const s=$('page-'+page);
  if(!s||page==='home'||s.querySelector(':scope>.csh-x'))return;
  const b=document.createElement('button');
  b.type='button';b.className='csh-x';b.textContent='✕';b.setAttribute('aria-label','إغلاق الصفحة');
  b.onclick=()=>{const back=trail.pop()||'home';current=back;go(back);addClose(back);window.scrollTo(0,0)};
  s.prepend(b);
}
if(typeof go==='function'&&!go.__ct){window.go=function(page){
  go.apply(this,arguments);
  if(page==='home')trail.length=0;
  else if(page!==current)trail.push(current);
  current=page;addClose(page);
};window.go.__ct=1;}

const style=document.createElement('style');
style.textContent=`
#regionChoices{margin-top:8px}
.rg-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;font-size:12.5px}
.rg{min-height:34px;padding:4px 12px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--txt);font:inherit;cursor:pointer}
.rg.on{background:var(--gold);border-color:var(--gold);color:#1b1206;font-weight:700}
.builder-choice.locked{opacity:.5}
#builderChoices .builder-choice:has(.csh-still){grid-template-columns:1fr 1fr!important;gap:8px!important;padding:8px!important}
#builderChoices .builder-choice:has(.csh-still)>.csh-still{grid-column:1/-1;width:100%!important;height:auto!important;aspect-ratio:3/2;object-fit:cover}
#builderChoices .builder-choice:has(.csh-still)>div{grid-column:1/-1}
#builderChoices .builder-choice:has(.csh-still)>button{width:100%;margin:0;white-space:nowrap}
#builderChoices .builder-choice:has(.csh-still)>button:only-of-type{grid-column:1/-1}
.pb-sortbtn{width:100%;margin:8px 0}
#pbSortList{list-style:none;margin:0;padding:0}
#pbSortList li{display:flex;align-items:center;gap:8px;padding:8px;margin-bottom:6px;border:1px solid var(--line);border-radius:12px;background:var(--panel2)}
#pbSortList li.drag{position:relative;z-index:5;box-shadow:0 8px 20px #0006;border-color:var(--gold)}
#pbSortList li.over{border:2px dashed var(--gold)}
#pbSortList .grip{touch-action:none;cursor:grab;font-size:22px;padding:4px 10px;user-select:none}
#pbSortList .nm{flex:1;min-width:0;font-size:13px}
#pbSortList .btn{min-width:38px;padding:6px}
main>section>.csh-x{position:sticky;top:calc(env(safe-area-inset-top,0px) + 8px);float:left;z-index:60;width:38px;height:38px;margin:0 8px 8px 0;border-radius:50%;border:1px solid var(--gold);background:var(--panel);color:var(--txt);font-size:17px;cursor:pointer}
body.trainee-kiosk .csh-x{display:none}`;
document.head.appendChild(style);
renderRegions();
window.renderBuilderChoices();
})();
