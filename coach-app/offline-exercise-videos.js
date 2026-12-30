/* الفيديوهات بتتحفظ أوفلاين لوحدها في الخلفية، والمعاينة بتتحمل بس لما الفيديو يظهر. */
(function(){
'use strict';
const CACHE='csh-exercise-videos-v1';
const DONE='csh-videos-ready';
const failed=new Set();
/* تمارين ليها صورة متحركة خاصة بالكابتن */
const ANIM=new Set([]);
const OED='https://laurentwu.github.io/open-exercises-dataset/';
let running=false,again=false,timer=0;
const conn=()=>navigator.connection||{};
const metered=()=>{const c=conn();return !!(c.saveData||c.type==='cellular'||/2g/.test(c.effectiveType||'')||(c.downlink&&c.downlink<1.5)||(c.rtt&&c.rtt>400))};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* صور التمارين المحلية (البداية والنهاية وصورة الحركة) */
function images(ids){
  const out=[],gifs=window.CSH_GIFD||{},st=window.CSH_STILL;
  /* صور التمارين المحلية (الغلاف اللي جنب كل فيديو) — دي اللي كانت بتتكسر أوفلاين
     في تطبيق المدرب، لأن CSH_STILL مقفول هناك فمكانش بيجمعها. */
  const vids=window.CSH_REAL_VIDEOS||{};
  for(const id of ids){
    const v=vids[String(id)];
    if(v&&v.poster&&!/^https?:/i.test(v.poster)){try{out.push(new URL(v.poster,location.href).href)}catch(e){}}
  }
  for(const id of ids){
    if(st&&st.local(id))for(const w of ['start','end'])out.push(new URL(st.src(id,w),location.href).href);
    const g=gifs[id];
    if(g&&/\/assets\/\d+\.webp$/.test(g)&&!/github\.io\/open-exercises/.test(g))out.push(new URL(g,location.href).href);
  }
  return out;
}
const ALL=()=>Array.from({length:500},(_,i)=>String(i+1));
/* تمارين برنامج المتدرب الأول، وبعدها باقي المكتبة (على الواي فاي بس) */
function wanted(){
  const map=window.CSH_REAL_VIDEOS||{};
  const list=(window.CSH_PROGRAM_IDS||[]).map(id=>map[id]&&map[id].url).filter(Boolean);
  if(!window.CSH_PROGRAM_IDS&&!metered())for(const v of Object.values(window.CSH_REAL_VIDEOS||{}))if(v&&v.url)list.push(v.url);
  const vids=list.filter(u=>!embedUrl(u));
  const gifs=(window.CSH_PROGRAM_IDS||[]).map(id=>(window.CSH_GIFD||{})[id]).filter(u=>u&&u.startsWith(OED));
  const pics=images(window.CSH_PROGRAM_IDS||[]);
  if(!metered())pics.push(...images(ALL()));
  return [...new Set([...pics,...gifs,...vids])];
}
/* تجديد الفيديوهات المحفوظة: أي فيديو عدّى عليه أكتر من 7 أيام بيتحمّل تاني لما النت يكون واي فاي، والنسخة القديمة تفضل لحد ما الجديدة تنزل كاملة. */
const STAMP='csh-videos-stamp',MAXAGE=7*864e5;
function stamps(){try{return JSON.parse(localStorage.getItem(STAMP)||'{}')}catch(e){return {}}}
function mark(url){try{const s=stamps();s[url]=Date.now();localStorage.setItem(STAMP,JSON.stringify(s))}catch(e){}}
async function save(cache,url){
  if(failed.has(url))return false;
  const have=await cache.match(url);
  if(have){
    const t=stamps()[url];
    if(!t){mark(url);return false}
    if(Date.now()-t<MAXAGE||metered()||!navigator.onLine)return false;
  }
  try{
    const r=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined)});
    if(r.status!==200)throw new Error('unavailable');
    await cache.put(url,r);
    mark(url);
    return !have;
  }catch(e){if(!have&&navigator.onLine)failed.add(url);return false}
}
function toast(msg){
  const t=document.createElement('div');
  t.setAttribute('role','status');
  t.textContent=msg;
  t.style.cssText='position:fixed;left:16px;right:16px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:9998;margin:auto;max-width:360px;padding:11px 14px;border-radius:12px;background:#101827;color:#ffe0a0;text-align:center;font:13px/1.6 system-ui,sans-serif;direction:rtl;pointer-events:none';
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),5000);
}
async function run(){
  if(!('caches' in window)||!navigator.onLine)return;
  if(running){again=true;return}
  running=true;
  try{
    const cache=await caches.open(CACHE);
    let added=0;
    for(const url of wanted()){
      if(!navigator.onLine)break;
      if(await save(cache,url)){added++;await wait(/\.(jpg|webp)$/.test(url)?40:400)}
    }
    if(added&&!metered()){
      let ready=true;
      for(const url of wanted())if(!await cache.match(url)){ready=false;break}
      let told=false;try{told=!!localStorage.getItem(DONE)}catch(e){}
      if(ready&&!told){toast('فيديوهات التمارين بقت متاحة أوفلاين ✓');try{localStorage.setItem(DONE,'1')}catch(e){}}
    }
  }catch(e){console.warn('offline videos',e)}
  finally{running=false;await refreshHave();repaint();if(again){again=false;schedule()}}
}
function schedule(){clearTimeout(timer);timer=setTimeout(run,2500)}
/* اللي اتحفظ فعلًا على الجهاز: بنعتمد عليه أوفلاين عشان الفيديو/الصورة المحفوظة تشتغل من غير نت */
const have=new Set();
async function refreshHave(){
  try{if(!('caches' in window))return;const c=await caches.open(CACHE);(await c.keys()).forEach(r=>have.add(r.url));}catch(e){}
}
/* فيديوهات YouTube وVimeo وDVIDS محتاجة مشغّل الموقع نفسه، ومش بتتحفظ أوفلاين */
const EMBEDS=[
  [/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/,m=>'https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0'],
  [/^https:\/\/(?:player\.vimeo\.com\/video|vimeo\.com)\/(\d+)/,m=>'https://player.vimeo.com/video/'+m[1]+'?dnt=1'],
  [/^https:\/\/www\.dvidshub\.net\/video\/embed\/(\d+)/,m=>'https://www.dvidshub.net/video/embed/'+m[1]]
];
function embedUrl(src){
  for(const [re,to] of EMBEDS){const m=re.exec(src);if(m)return to(m)}
  return '';
}
/* أونلاين: مشغّل الموقع. أوفلاين: الصورة المتحركة المحفوظة جوه التطبيق لو موجودة. */
function gifFor(src){
  const hit=Object.entries(window.CSH_REAL_VIDEOS||{}).find(([,v])=>v&&v.url===src);
  return hit&&(window.CSH_GIFD||{})[hit[0]]||'';
}
function localAnimationFor(src){
  const hit=Object.entries(window.CSH_REAL_VIDEOS||{}).find(([,v])=>v&&v.url===src);
  const id=hit&&hit[0];
  if(id && Object.prototype.hasOwnProperty.call(window.CSH_GIFD||{},id)){
    const u=window.CSH_GIFD[id];
    if(u){ try { const resolved=new URL(u,location.href); if(resolved.origin===location.origin) return resolved.href; } catch(e){} }
  }
  return '';
}
function exIdOf(box){
  if(box.dataset.id)return box.dataset.id;
  const src=box.dataset.video||'';
  const hit=Object.entries(window.CSH_REAL_VIDEOS||{}).find(([,v])=>v&&v.url===src);
  return hit?hit[0]:'';
}
/* سلسلة بدائل: صورة محلية ← صورة متحركة أونلاين ← الفيديو نفسه ← صور ثابتة ← زر يوتيوب. مفيش طريق مسدود. */
function pickState(box){
  const id=exIdOf(box),src=box.dataset.video||'',skip=(box.dataset.skip||'').split(',');
  const g=id&&(window.CSH_GIFD||{})[id]||'';
  let local='';
  try{if(g){const r=new URL(g,location.href);if(r.origin===location.origin)local=r.href}}catch(e){}
  const st=[];
  if(ANIM.has(Number(id)))st.push(['anim','assets/anim/'+id+'.webp']);
  /* فيديو الكابتن المحلي (نفس الموقع) له الأولوية دايمًا، أونلاين وأوفلاين */
  try{if(src&&!embedUrl(src)&&new URL(src,location.href).origin===location.origin)st.push(['video',src])}catch(e){}
  if(local)st.push(['local',local]);
  if(g&&!local&&/^https?:/.test(g)&&(navigator.onLine||have.has(g)))st.push(['ext',g]);
  const eu=src&&embedUrl(src);
  if(eu&&navigator.onLine)st.push(['iframe',eu]);
  else if(src&&(navigator.onLine||have.has(src)))st.push(['video',src]);
  if(id)st.push(['still',id]);
  st.push(['none','']);
  return st.find(x=>!skip.includes(x[0]))||['none',''];
}
function failed_(box,kind){box.dataset.skip=((box.dataset.skip||'')+','+kind).replace(/^,/,'');box.dataset.state='';paint(box)}
function paint(box){
  const [state,val]=pickState(box);
  if(box.dataset.state===state)return;
  box.dataset.state=state;box.textContent='';
  if(state==='anim'||state==='local'||state==='ext'){
    const i=document.createElement('img');i.src=val;i.alt='الحركة الصحيحة للتمرين';
    i.loading='lazy';i.decoding='async';i.style.cssText='width:100%;height:100%;object-fit:contain';
    i.onerror=()=>failed_(box,state);box.appendChild(i);
  }else if(state==='iframe'){
    const f=document.createElement('iframe');f.src=val;f.loading='lazy';f.allowFullscreen=true;
    f.allow='accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy='strict-origin-when-cross-origin';f.style.cssText='width:100%;height:100%;border:0';box.appendChild(f);
  }else if(state==='video'){
    const v=document.createElement('video');
    v.poster=val.replace(/\.mp4$/,'.jpg');v.controls=true;v.playsInline=true;v.loop=true;v.preload='metadata';v.src=val;
    v.style.cssText='width:100%;height:100%;object-fit:contain;background:#000';
    v.onerror=()=>failed_(box,'video');box.appendChild(v);
  }else if(state==='still'){
    const base=(/\/(coach-app|trainee-app)\//.test(location.pathname)?'../trainee-app/':'trainee-app/')+'assets/still/';
    const ok=window.CSH_STILL&&CSH_STILL.local&&CSH_STILL.local(val);
    if(!ok){failed_(box,'still');return}
    const w=document.createElement('div');w.style.cssText='display:flex;gap:6px;width:100%;height:100%';
    for(const suf of ['','b']){
      const i=document.createElement('img');i.src=base+val+suf+'.jpg';i.alt='صورة ثابتة للحركة';
      i.style.cssText='flex:1;min-width:0;height:100%;object-fit:contain';
      if(suf==='b')i.onerror=()=>i.remove();else i.onerror=()=>failed_(box,'still');
      w.appendChild(i);
    }
    box.appendChild(w);
  }else{
    const art=box.closest&&box.closest('article');
    const nm=(art&&art.querySelector('h3')&&art.querySelector('h3').textContent.trim())||'';
    const p=document.createElement('div');
    p.style.cssText='padding:14px;display:grid;gap:10px;justify-items:center';
    p.innerHTML='<span>مفيش فيديو محفوظ للتمرين ده لسه</span>';
    const b=document.createElement('button');b.type='button';b.className='mini vidbtn';
    b.textContent='🎥 دوّر على فيديو في YouTube';b.dataset.vq=nm+' exercise proper form technique';
    p.appendChild(b);box.appendChild(p);
  }
}

const repaint=()=>document.querySelectorAll('.csh-embed').forEach(paint);
/* أوفلاين: لو فيديو الملف مش محفوظ، اعرض الصورة المتحركة بدل مشغّل فاضي */
async function swapOffline(v){
  if(navigator.onLine||!('caches' in window))return;
  const src=v.getAttribute('src')||'',gif=gifFor(src);
  if(!gif||await (await caches.open(CACHE)).match(src)||!v.isConnected)return;
  const i=document.createElement('img');
  i.src=gif;
  i.alt='صورة متحركة للتمرين';
  i.style.cssText='width:100%;max-width:560px;border-radius:12px';
  v.replaceWith(i);
}
const swapAll=()=>document.querySelectorAll('video[src]').forEach(swapOffline);
/* كل تمارين المكتبة: الصورة المتحركة (أو الفيديو لو مفيش صورة) + فيديوهات برنامجك */
function library(){
  const gifs=window.CSH_GIFD||{},vids=window.CSH_REAL_VIDEOS||{},list=wanted();
  list.push(...images(ALL()));
  for(const u of Object.values(gifs))if(u.startsWith(OED))list.push(u);
  for(const [id,v] of Object.entries(vids))if(!gifs[id]&&v&&v.url&&!embedUrl(v.url))list.push(v.url);
  return [...new Set(list)];
}
let downloading=false;
async function downloadAll(btn){
  if(downloading)return;
  if(!('caches' in window)){btn.textContent='المتصفح ده مش بيدعم الحفظ';return}
  if(!navigator.onLine){btn.textContent='افتح النت الأول وجرّب تاني';return}
  downloading=true;btn.disabled=true;
  let done=0,bad=0;
  try{
    const cache=await caches.open(CACHE),list=library();
    for(const url of list){
      failed.delete(url);
      await save(cache,url);
      if(await cache.match(url))done++;else bad++;
      btn.textContent='جاري التحميل… '+(done+bad)+' / '+list.length;
    }
    btn.textContent=bad?'اتحفظ '+done+' وفشل '+bad+' — اضغط للمحاولة تاني':'✓ التمارين اتحفظت أوفلاين';
  }catch(e){console.warn('download all',e);btn.textContent='حصلت مشكلة (ممكن المساحة خلصت) — اضغط تاني'}
  finally{downloading=false;btn.disabled=false}
}
function addButton(){
  const host=document.getElementById('prog');
  if(!host||!host.firstElementChild||document.getElementById('csh-dl'))return;
  const b=document.createElement('button');
  b.id='csh-dl';b.type='button';
  b.textContent='⬇️ حمّل التمارين أوفلاين';
  b.style.cssText='display:block;width:100%;margin:14px 0;padding:13px;border-radius:14px;border:1px solid var(--gold,#e2bd58);background:var(--panel,#111827);color:var(--gold2,#e2bd58);font:inherit;font-weight:700';
  b.onclick=()=>downloadAll(b);
  host.appendChild(b);
}
function embed(v){
  const src=v.getAttribute('src')||'';
  if(!src)return false;
  const box=document.createElement('div');
  box.className='csh-embed';
  box.dataset.video=src;
  {const a=v.closest&&v.closest('article[data-id]');if(a&&a.dataset.id)box.dataset.id=a.dataset.id}
  box.style.cssText='position:relative;width:100%;max-width:560px;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000;display:flex;align-items:center;justify-content:center;color:#cbd5e1;font-size:13px;text-align:center';
  try{if(!embedUrl(src)&&new URL(src,location.href).origin===location.origin){box.style.aspectRatio='3/4';box.style.maxWidth='340px';box.style.margin='0 auto'}}catch(e){}
  paint(box);
  v.replaceWith(box);
  return true;
}
function start(){
  const seen=new WeakSet();
  const io='IntersectionObserver' in window&&new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;
    io.unobserve(e.target);
    if(e.target.preload==='none'&&e.target.paused){e.target.preload='metadata';e.target.load()}
  }),{rootMargin:'150px'});
  let queued=false;
  const scan=()=>{
    queued=false;
    let fresh=false;
    addButton();
    document.querySelectorAll('video[src]').forEach(v=>{if(v.closest('.csh-embed'))return;if(!embed(v)&&!seen.has(v)){seen.add(v);fresh=true;if(io)io.observe(v);swapOffline(v)}});
    if(fresh)schedule();
  };
  new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(scan)}}).observe(document.body,{childList:true,subtree:true});
  scan();
  /* أي فيديو بيتشغّل بيتحفظ، حتى على باقة الموبايل */
  document.addEventListener('play',e=>{const u=e.target.tagName==='VIDEO'&&e.target.src;if(u&&/^https?:/.test(u))caches.open(CACHE).then(c=>save(c,u)).catch(()=>{})},true);
  window.addEventListener('online',()=>{failed.clear();document.querySelectorAll('.csh-embed').forEach(b=>{b.dataset.skip='';b.dataset.state=''});repaint();schedule()});
  window.addEventListener('offline',()=>{repaint();swapAll()});
  refreshHave().then(repaint);
  setTimeout(repaint,1500);setTimeout(repaint,4500);
  window.addEventListener('csh:gifd',()=>{repaint();schedule()});
  window.addEventListener('csh:program',schedule);
  if(conn().addEventListener)conn().addEventListener('change',schedule);
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  schedule();
  setInterval(schedule,6*36e5);
}
if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
