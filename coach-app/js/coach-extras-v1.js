/* تقرير الشهر للمتدرب + تنبيه ثبات الوزن */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ago=n=>new Date(Date.parse(cairoToday()+'T00:00:00Z')-n*864e5).toISOString().slice(0,10);
const days=(a,b)=>(Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5;
const measures=id=>rd('csh_measurements_v1',[]).filter(x=>x.clientId===id&&/^\d{4}-\d{2}-\d{2}/.test(x.date)).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
/* الالتزام بالأكل بين تاريخين: آخر تسجيل في كل يوم */
function adherence(id,from,to){
  const by={};
  rd('csh_habits_v1',[]).forEach(x=>{if(x.clientId!==id||!x.food||x.date<from||x.date>to)return;const o=by[x.date];if(!o||(x.at||0)>(o.at||0))by[x.date]=x});
  const a=Object.values(by);
  return {days:a.length,pct:a.length?Math.round(a.reduce((s,x)=>s+({good:1,mid:.5}[x.food]||0),0)/a.length*100):null};
}
const client=id=>rd('csh_clients_v1',[]).find(c=>c.id===id);
function phone(c){let p=String(rd('csh_phones_v1',{})[c.id]||c.phone||'').replace(/\D/g,'');if(p.length===11&&p[0]==='0')p='2'+p;return p}
const wa=(c,text)=>window.open('https://wa.me/'+phone(c)+'?text='+encodeURIComponent(text),'_blank','noopener');

/* ---------- تقرير الشهر ---------- */
function monthData(id){
  const from=ago(30),to=cairoToday(),all=measures(id);
  const rows=[['weight','الوزن','كجم'],['waist','الوسط','سم'],['chest','الصدر','سم'],['arm','الذراع','سم'],['thigh','الفخذ','سم']].map(([k,label,unit])=>{
    const v=all.filter(x=>parseFloat(x[k])>0);
    const inside=v.filter(x=>x.date>=from);if(!inside.length)return null;
    const before=v.filter(x=>x.date<=from).pop(),a=before&&days(before.date,from)<=14?before:inside[0],b=inside[inside.length-1];
    return a===b?{label,unit,b:+b[k]}:{label,unit,a:+a[k],b:+b[k],d:Math.round((b[k]-a[k])*10)/10};
  }).filter(Boolean);
  const logs=rd('csh_logs_v1',[]).filter(l=>l.clientId===id&&l.date>=from);
  return {from,to,rows,sessions:new Set(logs.map(l=>l.date)).size,first:adherence(id,from,ago(16)),last:adherence(id,ago(15),to),all:adherence(id,from,to)};
}
const sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
const pct=a=>a.pct==null?'مفيش تسجيل':a.pct+'٪ ('+a.days+' يوم)';
function text(c,m){
  return ['📊 تقرير الشهر — '+c.name,'من '+m.from+' لـ '+m.to,'',
    ...m.rows.map(r=>r.label+': '+(r.a==null?r.b+' '+r.unit:r.a+' ← '+r.b+' '+r.unit+' ('+sign(r.d)+')')),
    'أيام التمرين: '+m.sessions,'الالتزام بالأكل: '+pct(m.all),'',note(m),'— الكابتن ششتاوي'].join('\n');
}
function note(m){
  if(m.all.pct!=null&&m.all.pct>=75)return 'شهر ممتاز 💪 كمّل بنفس الالتزام.';
  if(m.sessions>=8)return 'تمرينك منتظم 👏 الشهر الجاي نركز أكتر على الأكل.';
  return 'بداية الشهر الجديد فرصة نظبطها سوا 🔥';
}
function report(id){
  const c=client(id);if(!c){toast('اختار متدرب الأول');return}
  const m=monthData(id);
  close();
  const d=document.createElement('div');d.id='cshMonth';
  d.innerHTML=`<div class="sheet"><div class="mhead"><img src="../assets/logo/logo-mark.png" alt="CS" onerror="this.style.display='none'"><div><h1>COACH SHSHTAWI</h1><small>Train Smart .. Get Stronger</small></div></div><h2>تقرير الشهر — ${E(c.name)}</h2><p>من ${m.from} إلى ${m.to}</p>
  ${m.rows.length?`<table><tr><th>القياس</th><th>قبل</th><th>بعد</th><th>الفرق</th></tr>${m.rows.map(r=>`<tr><td>${r.label} (${r.unit})</td><td>${r.a??'—'}</td><td>${r.b}</td><td dir="ltr">${r.d==null?'—':sign(r.d)}</td></tr>`).join('')}</table>`:'<p>مفيش قياسات متسجلة الشهر ده.</p>'}
  <table><tr><th>الالتزام بالأكل</th><th>أول أسبوعين</th><th>آخر أسبوعين</th></tr><tr><td></td><td>${pct(m.first)}</td><td>${pct(m.last)}</td></tr></table>
  <p><b>أيام التمرين المسجلة:</b> ${m.sessions}</p><p>${E(note(m))}</p>
  <div class="ac"><button type="button" class="btn primary" data-a="pdf">📄 حفظ PDF</button><button type="button" class="btn" data-a="wa">واتساب (ملخص)</button><button type="button" class="btn" data-a="x">✕ إغلاق</button></div></div>`;
  d.onclick=e=>{const a=e.target.dataset.a;
    if(a==='x'||e.target===d)close();
    if(a==='wa')wa(c,text(c,m));
    if(a==='pdf'){const t=document.title;document.title='تقرير '+c.name+' '+m.to;document.body.classList.add('csh-month-print');
      const done=()=>{document.title=t;document.body.classList.remove('csh-month-print')};
      window.addEventListener('afterprint',done,{once:true});window.print()}};
  document.body.appendChild(d);
}
function close(){$('cshMonth')?.remove()}
function reportPanel(){
  const host=$('page-nutrition');if(!host||$('cshMonthBtn'))return;
  const sel=$('nutClient');if(!sel)return;
  const b=document.createElement('button');b.type='button';b.id='cshMonthBtn';b.className='btn primary';b.style.cssText='width:100%;margin:8px 0';
  b.textContent='📊 تقرير الشهر للمتدرب';b.onclick=()=>report(sel.value);
  sel.closest('.field').insertAdjacentElement('afterend',b);
}

/* ---------- ثبات الوزن ٣ أسابيع مع التزام ---------- */
function stalled(){
  const nut=rd('csh_nutrition_v1',{}),off=rd('csh_stallw_off',{});
  return rd('csh_clients_v1',[]).map(c=>{
    const t=nut[c.id];if(!t||t.goal==='keep'||off[c.id]>ago(14))return null;
    const w=measures(c.id).filter(x=>parseFloat(x.weight)>0&&x.date>=ago(28));if(w.length<3)return null;
    const last=w[w.length-1],base=w.filter(x=>days(x.date,last.date)>=20).pop();if(!base||days(last.date,cairoToday())>10)return null;
    const v=w.filter(x=>x.date>=base.date).map(x=>+x.weight);
    if(Math.max(...v)-Math.min(...v)>0.8||Math.abs(v[v.length-1]-v[0])>=0.4)return null;
    const a=adherence(c.id,base.date,cairoToday());if(a.days<10||a.pct<70)return null;
    return {c,t,w:+last.weight,pct:a.pct,cut:t.goal==='cut'};
  }).filter(Boolean);
}
function paint(){
  let box=$('cshStallW');
  if(!box){const a=$('homeExtra')||document.querySelector('#page-home .home-weekpanel');if(!a)return;box=document.createElement('div');box.id='cshStallW';box.className='home-priority';a.parentNode.insertBefore(box,a);box.addEventListener('click',act)}
  const l=stalled();
  box.innerHTML=l.length?`<article class="home-panel"><div class="home-panel-head"><div><h3>⚖️ وزن ثابت من ٣ أسابيع</h3><p>ملتزمين بالأكل والوزن مش بيتحرك</p></div></div><div class="home-list">${l.map(r=>{
    const min=r.t.sex==='f'?1200:1500,canCut=r.cut&&r.t.kcal-150>=min;
    return `<div class="home-item" style="flex-wrap:wrap" data-id="${E(r.c.id)}"><div style="flex:1 1 100%"><strong>${E(r.c.name)}</strong><small>${r.w} كجم • التزام ${r.pct}٪ • ${E(Math.round(r.t.kcal))} سعر</small></div>${r.cut?(canCut?'<button type="button" class="btn" data-s="cut">قلّل ١٥٠ سعر</button>':''):'<button type="button" class="btn" data-s="add">زوّد ١٥٠ سعر</button>'}<button type="button" class="btn" data-s="steps">زوّد خطوات</button>${r.cut?'<button type="button" class="btn" data-s="break">أسبوع راحة دايت</button>':''}<button type="button" class="btn" data-s="off">تجاهل</button></div>`}).join('')}</div></article>`:'';
}
function act(e){
  const k=e.target.dataset.s;if(!k)return;
  const id=e.target.closest('[data-id]').dataset.id,c=client(id),first=String(c.name).split(' ')[0];
  if(k==='off'){const o=rd('csh_stallw_off',{});o[id]=cairoToday();localStorage.setItem('csh_stallw_off',JSON.stringify(o));paint();return}
  if(k==='steps'){wa(c,'أهلًا '+first+' 👋 وزنك ثابت وأنت ملتزم، برافو. الأسبوعين الجايين زوّد حوالي ٢٠٠٠ خطوة في اليوم عن المعتاد. 🚶');return}
  if(k==='break'){const t=rd('csh_nutrition_v1',{})[id]||{};wa(c,'أهلًا '+first+' 👋 هناخد أسبوع راحة من الدايت: كُل حوالي '+Math.round(t.tdee||t.kcal)+' سعر في اليوم (سعرات الثبات) بنفس البروتين، وبعده نرجع للتخسيس.');return}
  window.go('nutrition');
  setTimeout(()=>{const s=$('nutClient');s.value=id;s.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>window.CSH_NUT.applyAdj(k==='cut'?-150:150),900)},200);
}

const go=window.go;
if(typeof go==='function'&&!go.__ce){window.go=function(p){const r=go.apply(this,arguments);if(p==='home')setTimeout(paint,50);if(p==='nutrition')reportPanel();return r};window.go.__ce=1;}
const style=document.createElement('style');
style.textContent=`#cshMonth{position:fixed;inset:0;z-index:10060;background:#000b;overflow:auto;padding:14px;direction:rtl}
#cshMonth .sheet{max-width:640px;margin:auto;background:#fff;color:#1d1408;border-radius:16px;padding:18px;line-height:1.8}
#cshMonth .mhead{display:flex;align-items:center;gap:10px;margin-bottom:6px}#cshMonth .mhead img{width:46px;height:46px;flex:none;object-fit:contain;border-radius:50%}#cshMonth .mhead small{display:block;color:#8a6a3a;font-size:11px;letter-spacing:.06em}
#cshMonth h1{font-size:15px;color:#a8701c;margin:0;letter-spacing:1px}#cshMonth h2{font-size:19px;margin:4px 0}
#cshMonth table{width:100%;border-collapse:collapse;margin:10px 0;font-size:13.5px}#cshMonth th,#cshMonth td{border:1px solid #d9c39c;padding:6px;text-align:center;color:#1d1408}#cshMonth th{background:#f6e8cc}
#cshMonth .ac{display:flex;gap:8px;flex-wrap:wrap}#cshMonth .btn{color:#1d1408}
@media print{body.csh-month-print>*:not(#cshMonth){display:none!important}body.csh-month-print{background:#fff!important}body.csh-month-print #cshMonth{position:static;background:#fff;padding:0}body.csh-month-print #cshMonth .ac{display:none}}`;
document.head.appendChild(style);
window.CSH_MONTH={report,data:monthData,stalled,paint};
reportPanel();setTimeout(paint,800);
})();
