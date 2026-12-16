/* صفحة تطور المتدرب */
(function(){
const $=id=>document.getElementById(id),main=document.querySelector('main'),nav=document.querySelector('.nav');
if(!main||!nav)return;
const get=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}};
const E=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S={c:'',w:0,a:0,b:0,p:null,q:null};
const sec=document.createElement('section');sec.id='page-trprog';sec.className='hidden';
sec.innerHTML='<div class="sectionhead"><div><h2>تطور المتدرب</h2><div class="muted">الأوزان أسبوع بأسبوع، الصور، ووزن الجسم</div></div></div><div class="field"><label>المتدرب</label><select id="tpClient"></select></div><div id="tpBody"></div>';
main.appendChild(sec);
const btn=document.createElement('button');btn.dataset.page='trprog';btn.textContent='تطور المتدرب';
btn.onclick=()=>{window.go('trprog');render()};
nav.insertBefore(btn,nav.querySelector('[data-page="progress"]'));

const day=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5);
const muscle=l=>{let s=l.section;if(!s&&typeof EXERCISES!=='undefined'){const x=EXERCISES.find(e=>e.id===Number(l.exerciseId)||e.ar===l.exercise);s=x&&x.section}return String(s||'').split('/')[0].trim()};
const sets=l=>l.perSet&&l.perSet.length?l.perSet.map(s=>s.weight+'×'+s.reps).join('، '):(l.sets||0)+' جولات • '+(l.weight||0)+'×'+(l.reps||0);
const panel=(t,h)=>'<div class="panel" style="margin:12px 0"><h3>'+t+'</h3>'+h+'</div>';
const opts=(list,v,f)=>list.map(x=>'<option value="'+x+'"'+(x==v?' selected':'')+'>'+E(f(x))+'</option>').join('');
const sel=(k,list,f)=>'<select data-k="'+k+'" style="flex:1;min-width:0">'+opts(list,S[k],f)+'</select>';
const row=h=>'<div style="display:flex;gap:8px;margin-bottom:8px">'+h+'</div>';
const diff=(a,b)=>{const d=Math.round((b-a)*10)/10;return d>0?'<b style="color:#3ecf8e">▲ '+d+'</b>':d<0?'<b style="color:#ff6b6b">▼ '+(-d)+'</b>':'<b>= ثابت</b>'};

function weights(){
 const logs=get('csh_logs_v1').filter(l=>l.clientId===S.c&&l.exercise&&/^\d{4}-\d\d-\d\d$/.test(l.date)).sort((a,b)=>a.date.localeCompare(b.date));
 if(!logs.length)return panel('الأوزان','<div class="empty">لسه مفيش أوزان متسجلة للمتدرب ده.</div>');
 const first=day(logs[0].date),W={};
 logs.forEach(l=>{const n=Math.floor((day(l.date)-first)/7)+1;(W[n]=W[n]||[]).push(l)});
 const ws=Object.keys(W).map(Number),name=n=>'أسبوع '+n;
 if(!W[S.w])S.w=ws[ws.length-1];
 if(!W[S.b])S.b=ws[ws.length-1];
 if(!W[S.a])S.a=ws[ws.length-2]||ws[0];
 const D={};W[S.w].forEach(l=>(D[l.date]=D[l.date]||[]).push(l));
 const days=Object.keys(D).map((d,i)=>{const m=[...new Set(D[d].map(muscle).filter(Boolean))].join(' + ');
  return '<details style="margin:8px 0"'+(i?'':' open')+'><summary><b>اليوم '+(i+1)+(m?' — '+E(m):'')+'</b> <span class="muted">'+d+'</span></summary>'+D[d].map(l=>'<div style="padding:6px 0;border-bottom:1px solid #8883">'+E(l.exercise)+'<div class="muted" dir="auto">'+E(sets(l))+'</div></div>').join('')+'</details>'}).join('');
 const top=n=>{const o={};W[n].forEach(l=>{const w=Number(l.weight)||0,r=Number(l.reps)||0,p=o[l.exercise];if(!p||w>p.w||(w===p.w&&r>p.r))o[l.exercise]={w,r}});return o};
 const A=top(S.a),B=top(S.b),both=Object.keys(B).filter(k=>A[k]);
 const cmp=both.map(k=>'<div style="padding:7px 0;border-bottom:1px solid #8883">'+E(k)+'<div>'+A[k].w+'×'+A[k].r+' ← '+B[k].w+'×'+B[k].r+' • وزن: '+diff(A[k].w,B[k].w)+' • عدّات: '+diff(A[k].r,B[k].r)+'</div></div>').join('')||'<div class="empty">مفيش تمارين مشتركة بين الأسبوعين.</div>';
 return panel('الأوزان',row(sel('w',ws,name))+days)+panel('مقارنة أسبوعين (أعلى وزن)',row(sel('a',ws,name)+sel('b',ws,name))+cmp);
}
function photos(){
 const ps=get('csh_progress_photos_v1').filter(p=>p.clientId===S.c&&p.data).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 if(!ps.length)return panel('صور قبل وبعد','<div class="empty">مفيش صور لسه.</div>');
 const ids=ps.map((p,i)=>i),name=i=>ps[i].date+' • '+(ps[i].label||'صورة');
 if(S.p===null||!ps[S.p])S.p=0;
 if(S.q===null||!ps[S.q]){S.q=ps.length-1;for(let i=ps.length-1;i>0;i--)if(ps[i].label===ps[0].label){S.q=i;break}}
 const fig=(i,t)=>'<figure style="flex:1;margin:0;min-width:0"><img src="'+E(ps[i].data)+'" alt="'+t+'" style="width:100%;border-radius:10px"><figcaption>'+t+' • '+E(ps[i].date)+'</figcaption></figure>';
 return panel('صور قبل وبعد',row(sel('p',ids,name)+sel('q',ids,name))+row(fig(S.p,'قبل')+fig(S.q,'بعد')));
}
function body(){
 const ms=get('csh_measurements_v1').filter(m=>m.clientId===S.c&&m.date).sort((a,b)=>a.date.localeCompare(b.date));
 const h=[['weight','الوزن (كجم)'],['waist','الوسط'],['chest','الصدر'],['arm','الدراع'],['thigh','الفخذ']].map(([k,t])=>{
  const v=ms.filter(m=>Number(m[k])>0).map(m=>Number(m[k]));if(!v.length)return'';
  let g='';if(v.length>1){const lo=Math.min(...v),r=Math.max(...v)-lo||1;g='<svg viewBox="0 0 300 60" style="width:100%" fill="none" stroke="#d4a443" stroke-width="2"><polyline points="'+v.map((x,i)=>(i*296/(v.length-1)+2)+','+(55-(x-lo)*50/r)).join(' ')+'"/></svg>'}
  return '<div style="margin:8px 0">'+t+': '+v[0]+' ← '+v[v.length-1]+' • '+diff(v[0],v[v.length-1])+(k==='weight'?g:'')+'</div>'}).join('');
 return panel('وزن الجسم والمقاسات',h||'<div class="empty">مفيش قياسات لسه.</div>');
}
function render(){
 const cl=get('csh_clients_v1');
 if(!cl.some(c=>c.id===S.c))S.c=cl.length?cl[0].id:'';
 $('tpClient').innerHTML=cl.map(c=>'<option value="'+E(c.id)+'"'+(c.id===S.c?' selected':'')+'>'+E(c.name)+'</option>').join('');
 $('tpBody').innerHTML=S.c?weights()+photos()+body()+panel('الحمل والاقتراحات','<p class="muted">المخطط مقابل المنفذ، قفزة الحجم، الراحة، اقتراحات النظام، وتقرير الصورة.</p><button class="btn" id="tpLoad">افتحهم للمتدرب ده</button>'):'<div class="empty">ضيف متدرب الأول.</div>';
}
sec.addEventListener('change',e=>{const t=e.target;
 if(t.id==='tpClient'){Object.assign(S,{c:t.value,w:0,a:0,b:0,p:null,q:null});render()}
 else if(t.dataset.k){S[t.dataset.k]=Number(t.value);render()}});
sec.addEventListener('click',e=>{if(e.target.id!=='tpLoad')return;window.go('loadmgmt');
 setTimeout(()=>{const s=$('lmClient');if(s){s.value=S.c;s.dispatchEvent(new Event('change',{bubbles:true}))}},150)});
})();
