/* الفيديوهات بتتحفظ أوفلاين لوحدها في الخلفية، والمعاينة بتتحمل بس لما الفيديو يظهر. */
(function(){
'use strict';
const CACHE='csh-exercise-videos-v1';
const DONE='csh-videos-ready';
const failed=new Set();
/* تمارين ليها صورة متحركة خاصة بالكابتن */
const ANIM=new Set([18,40,42,44,46,50,52,56,57,58,60,61,62,64,65,68,70,71,76,77,78,82,83,84,85,87,89,118,121,439]);
const OED='https://laurentwu.github.io/open-exercises-dataset/';
let running=false,again=false,timer=0;
const conn=()=>navigator.connection||{};
const metered=()=>conn().saveData||conn().type==='cellular'||/2g/.test(conn().effectiveType||'');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* تمارين برنامج المتدرب الأول، وبعدها باقي المكتبة (على الواي فاي بس) */
function wanted(){
  const map=window.CSH_REAL_VIDEOS||{};
  const list=(window.CSH_PROGRAM_IDS||[]).map(id=>map[id]&&map[id].url).filter(Boolean);
  if(!window.CSH_PROGRAM_IDS&&!metered())for(const v of Object.values(window.CSH_REAL_VIDEOS||{}))if(v&&v.url)list.push(v.url);
  const vids=list.filter(u=>!embedUrl(u));
  const gifs=(window.CSH_PROGRAM_IDS?window.CSH_PROGRAM_IDS.map(id=>(window.CSH_GIFD||{})[id]):Object.values(window.CSH_GIFD||{})).filter(u=>u&&u.startsWith(OED));
  return [...new Set([...gifs,...vids])];
}
async function save(cache,url){
  if(failed.has(url)||await cache.match(url))return false;
  try{
    const r=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store'});
    if(r.status!==200)throw new Error('unavailable');
    await cache.put(url,r);
    return true;
  }catch(e){if(navigator.onLine)failed.add(url);return false}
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
      if(await save(cache,url)){added++;await wait(400)}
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
/* لوحة الكابتن: عدّاد المحفوظ وزرار تحميل يدوي (يشتغل حتى على باقة الموبايل) */
function everything(){
  const vids=Object.values(window.CSH_REAL_VIDEOS||{}).map(v=>v&&v.url).filter(u=>u&&!embedUrl(u));
  const gifs=Object.values(window.CSH_GIFD||{}).filter(u=>u&&u.startsWith(OED));
  return [...new Set([...gifs,...vids])];
}
async function panel(){
  const host=document.getElementById('page-library');
  if(!host||!('caches' in window))return;
  let box=document.getElementById('cshVideoPanel');
  if(!box){
    box=document.createElement('div');box.id='cshVideoPanel';box.className='panel';box.style.cssText='margin-bottom:10px;clear:both';
    box.innerHTML='<strong>🎥 الفيديوهات الأوفلاين</strong><div class="muted" data-st style="font-size:12.5px;margin:4px 0"></div><button type="button" class="btn primary">حمّل الفيديوهات للأوفلاين</button><div class="muted" style="font-size:11.5px;margin-top:4px">فيديوهات YouTube وVimeo مش بتتحفظ؛ لو التمرين ليه صورة متحركة هتظهر بدلها.</div>';
    const head=host.querySelector('.sectionhead');head?head.insertAdjacentElement('afterend',box):host.prepend(box);
    const btn=box.querySelector('button'),st=box.querySelector('[data-st]');
    btn.onclick=async()=>{
      if(!navigator.onLine){st.textContent='محتاج إنترنت للتحميل أول مرة.';return}
      btn.disabled=true;failed.clear();
      const cache=await caches.open(CACHE),list=everything();let ok=0,bad=0;
      for(const url of list){
        await save(cache,url);
        (await cache.match(url))?ok++:bad++;
        st.textContent='جاري التحميل… '+(ok+bad)+' من '+list.length;
      }
      btn.disabled=false;await refreshHave();repaint();
      st.textContent='محفوظ '+ok+' من '+list.length+(bad?' · تعذر تحميل '+bad:' ✓');
    };
  }
  const cache=await caches.open(CACHE),list=everything();let ok=0;
  for(const url of list)if(await cache.match(url))ok++;
  if(!box.querySelector('button').disabled)box.querySelector('[data-st]').textContent='محفوظ '+ok+' من '+list.length+' ملف';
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
  if(ANIM.has(Number(id)))st.push(['anim',(/\/(coach-app|trainee-app)\//.test(location.pathname)?'../trainee-app/':'trainee-app/')+'assets/anim/'+id+'.webp']);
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
    v.controls=true;v.playsInline=true;v.loop=true;v.preload='metadata';v.src=val;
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
    document.querySelectorAll('video[src]').forEach(v=>{if(v.closest('.csh-embed'))return;if(!embed(v)&&!seen.has(v)){seen.add(v);fresh=true;if(io)io.observe(v)}});
    if(fresh)schedule();
  };
  new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(scan)}}).observe(document.body,{childList:true,subtree:true});
  scan();
  /* أي فيديو بيتشغّل بيتحفظ، حتى على باقة الموبايل */
  document.addEventListener('play',e=>{const u=e.target.tagName==='VIDEO'&&e.target.src;if(u&&/^https?:/.test(u))caches.open(CACHE).then(c=>save(c,u)).catch(()=>{})},true);
  window.addEventListener('online',()=>{failed.clear();repaint();schedule()});
  window.addEventListener('offline',repaint);
  refreshHave().then(repaint);
  setTimeout(repaint,1500);setTimeout(repaint,4500);
  window.addEventListener('csh:gifd',()=>{repaint();schedule()});
  window.addEventListener('csh:program',schedule);
  if(conn().addEventListener)conn().addEventListener('change',schedule);
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  schedule();
  if(!window.CSH_PROGRAM_IDS){panel();window.addEventListener('csh:gifd',panel)}
}
if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
