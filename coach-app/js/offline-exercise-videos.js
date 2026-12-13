/* الفيديوهات بتتحفظ أوفلاين لوحدها في الخلفية، والمعاينة بتتحمل بس لما الفيديو يظهر. */
(function(){
'use strict';
const CACHE='csh-exercise-videos-v1';
const DONE='csh-videos-ready';
const failed=new Set();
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
  finally{running=false;if(again){again=false;schedule()}}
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
      btn.disabled=false;
      st.textContent='محفوظ '+ok+' من '+list.length+(bad?' · تعذر تحميل '+bad:' ✓');
    };
  }
  const cache=await caches.open(CACHE),list=everything();let ok=0;
  for(const url of list)if(await cache.match(url))ok++;
  if(!box.querySelector('button').disabled)box.querySelector('[data-st]').textContent='محفوظ '+ok+' من '+list.length+' ملف';
}
function schedule(){clearTimeout(timer);timer=setTimeout(run,4000)}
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
function paint(box){
  const src=box.dataset.video,online=navigator.onLine,gif=online?'':gifFor(src);
  const state=online?'online':gif?'gif':'none';
  if(box.dataset.state===state)return;
  box.dataset.state=state;
  box.textContent='';
  if(online){
    const f=document.createElement('iframe');
    f.src=embedUrl(src);
    f.title='فيديو التمرين';
    f.loading='lazy';
    f.allow='accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share';
    f.allowFullscreen=true;
    f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0';
    box.appendChild(f);
  }else if(gif){
    const i=document.createElement('img');
    i.src=gif;
    i.alt='صورة متحركة للتمرين';
    i.style.cssText='width:100%;height:100%;object-fit:contain';
    box.appendChild(i);
    i.onerror=()=>{box.textContent='الفيديو ده محتاج إنترنت'};
    if(gif.startsWith(OED)){
      const c=document.createElement('small');
      const hit=Object.entries(window.CSH_REAL_VIDEOS||{}).find(([,v])=>v&&v.url===src);
      c.textContent=(hit&&(window.CSH_GIF_APPROX||[]).includes(hit[0])?'صورة تقريبية · ':'')+'Open Exercises Dataset · Laurent Wu · CC BY 4.0';
      c.style.cssText='position:absolute;bottom:2px;left:6px;right:6px;direction:ltr;font-size:10px;color:#fff;background:rgba(0,0,0,.6);border-radius:6px';
      box.appendChild(c);
    }
  }else box.textContent='الفيديو ده محتاج إنترنت';
}
const repaint=()=>document.querySelectorAll('.csh-embed').forEach(paint);
function embed(v){
  const src=v.getAttribute('src')||'';
  if(!embedUrl(src))return false;
  const box=document.createElement('div');
  box.className='csh-embed';
  box.dataset.video=src;
  box.style.cssText='position:relative;width:100%;max-width:560px;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000;display:flex;align-items:center;justify-content:center;color:#cbd5e1;font-size:13px;text-align:center';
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
    document.querySelectorAll('video[src]').forEach(v=>{if(!embed(v)&&!seen.has(v)){seen.add(v);fresh=true;if(io)io.observe(v)}});
    if(fresh)schedule();
  };
  new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(scan)}}).observe(document.body,{childList:true,subtree:true});
  scan();
  /* أي فيديو بيتشغّل بيتحفظ، حتى على باقة الموبايل */
  document.addEventListener('play',e=>{const u=e.target.tagName==='VIDEO'&&e.target.src;if(u&&/^https?:/.test(u))caches.open(CACHE).then(c=>save(c,u)).catch(()=>{})},true);
  window.addEventListener('online',()=>{failed.clear();repaint();schedule()});
  window.addEventListener('offline',repaint);
  window.addEventListener('csh:gifd',()=>{repaint();schedule()});
  window.addEventListener('csh:program',schedule);
  if(conn().addEventListener)conn().addEventListener('change',schedule);
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  schedule();
  if(!window.CSH_PROGRAM_IDS){panel();window.addEventListener('csh:gifd',panel)}
}
if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
