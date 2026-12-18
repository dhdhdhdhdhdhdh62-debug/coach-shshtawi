/* كارت «أسبوع المتدربين» في الرئيسية: مين خلّص أسبوعه، مين متأخر، ومين في أسبوع ديلود */
(function(){
  const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
  const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
  const E=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  function collect(){
    const cl=get('csh_clients_v1',[]),links=get('csh_online_links_v1',{}),logs=get('csh_logs_v1',[]),progs=get('coachShshtawyPrograms',[]);
    const ws=new Date();ws.setHours(12,0,0,0);ws.setDate(ws.getDate()-(ws.getDay()+1)%7);
    const wsS=iso(ws),now=new Date();now.setHours(12,0,0,0);const idx=Math.round((now-ws)/864e5);
    const out={done:[],behind:[],deload:[],soon:[]};
    cl.forEach(c=>{const l=links[c.id];if(!l||!l.days)return;
      const dates=new Set(logs.filter(x=>x.clientId===c.id&&x.exercise&&x.date>=wsS).map(x=>x.date)).size;
      const p=progs.find(q=>String(q.id)===String(l.pid)),cy=p&&p.cycle;let wk=0,weeks=0;
      if(cy&&cy.weeks>=3&&cy.start){weeks=Number(cy.weeks);const w0=Math.floor((ws-new Date(cy.start+'T12:00:00'))/6048e5);if(w0>=0)wk=w0%weeks+1}
      const r={id:c.id,name:c.name,dates,days:l.days,wk,weeks};
      if(dates>=l.days)out.done.push(r);else if(dates+1<l.days*(idx+1)/7)out.behind.push(r);
      if(wk&&wk===weeks)out.deload.push(r);else if(wk&&wk+1===weeks)out.soon.push(r)});
    return out}
  function render(){
    const home=document.getElementById('page-home');if(!home||home.classList.contains('hidden'))return;
    const o=collect(),sig=JSON.stringify(o);let box=document.getElementById('cshWkBoard');
    if(box&&box.dataset.sig===sig)return;
    if(!o.done.length&&!o.behind.length&&!o.deload.length&&!o.soon.length){if(box)box.remove();return}
    if(!box){box=document.createElement('article');box.className='home-panel';box.id='cshWkBoard';
      const ref=document.getElementById('cshNeeds');ref?ref.insertAdjacentElement('afterend',box):home.insertBefore(box,home.children[1]||null)}
    box.dataset.sig=sig;
    const grp=(t,a,f)=>a.length?'<div class="wb-g"><b>'+t+'</b>'+a.map(r=>'<button type="button" class="btn" data-wbgo="'+E(r.id)+'">'+E(r.name)+f(r)+'</button>').join('')+'</div>':'';
    box.innerHTML='<h3>📅 أسبوع المتدربين</h3>'+grp('✅ خلّصوا أسبوعهم',o.done,r=>' '+r.dates+'/'+r.days)+grp('⚠️ متأخرين',o.behind,r=>' '+r.dates+'/'+r.days)+grp('🌿 أسبوع ديلود',o.deload,r=>' (أ'+r.wk+'/'+r.weeks+')')+grp('⏭️ الديلود الأسبوع الجاي',o.soon,()=>'')+'<small class="muted">تقريبي: بيعدّ أيام التسجيل من أول السبت. دوس على الاسم تفتح تطوره.</small>';
  }
  const st=document.createElement('style');st.textContent='#cshWkBoard{margin:12px 0}#cshWkBoard h3{margin:0 0 6px;font-size:18px;font-weight:800}#cshWkBoard .wb-g{margin:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center}#cshWkBoard .btn{padding:6px 10px;min-height:34px;font-size:13px}';document.head.appendChild(st);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wbgo]');if(!b)return;window.go('trprog');setTimeout(()=>{const s=document.getElementById('tpClient');if(s){s.value=b.dataset.wbgo;s.dispatchEvent(new Event('change',{bubbles:true}))}},150)});
  setInterval(render,4000);setTimeout(render,1500);
})();
