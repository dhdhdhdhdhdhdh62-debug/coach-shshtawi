/* =====================================================================
   COACH SHSHTAWI — صور التمارين الثابتة (Exercise Stills)
   بدل الصور المتحركة والفيديوهات: صورة حقيقية ثابتة لكل تمرين.
   الترتيب: صورة محلية (بداية/نهاية) ← لقطة من YouTube ← أول لقطة من الفيديو ← لا شيء
   (لو مفيش صورة، الصفحة بترجع للرسم التشريحي القديم).
   ===================================================================== */
(function(w,d){
'use strict';
if(w.CSH_STILL)return;
const SVG_ANIM=new Set([24,41,53,68,70,71,102,104,107,110,113,159,172,181,192,196,199,202,204,216,223,238,250,259,267,295,309,315,403,411,429,430,220,35,161,87,137,421,282,85,233,144,76,427,318,195,56,418,154,428,82,425,11,15,20,28,39,44,48,50,51,54,73,86,92,95,96,111,125,127,130,135,138,142,145,155,156,173,188,194,225,227,228,229,248,253,254,266,275,277,278,288,293,294,296,297,405,412,415,1,5,6,42,63,97,136,193,314,2,4,29,84,132,191,207,212,413,10,151,264,77,119,7,13,16,47,98,109,116,117,134,187,209,222,252,316,409]);
const LOCAL=new Set([1, 2, 11, 12, 17, 18, 24, 40, 46, 53, 56, 57, 62, 82, 91, 92, 95, 107, 110, 118, 121, 125, 130, 133, 134, 136, 138, 142, 149, 151, 154, 156, 162, 165, 166, 184, 187, 192, 202, 207, 214, 218, 222, 225, 228, 229, 233, 235, 237, 248, 250, 252, 253, 254, 259, 261, 264, 266, 267, 268, 288, 292, 293, 296, 320]);
const BASE=(/\/(coach-app|trainee-app)\//.test(location.pathname)?'../trainee-app/':'trainee-app/')+'assets/still/';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const item=id=>(w.CSH_REAL_VIDEOS&&w.CSH_REAL_VIDEOS[String(id)])||null;
function ytId(it){
  if(!it)return '';
  if(it.videoId)return String(it.videoId);
  const m=String(it.url||'').match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m?m[1]:'';
}
function vUrl(it){
  const u=it&&it.url?String(it.url):'';
  if(!u||ytId(it))return '';
  if(/dvidshub\.net/.test(u))return '';
  if(/\.(mp4|webm)(\?|#|$)/i.test(u)||/ymove\.app\/api\/free\//.test(u)||/Special:Redirect\/file\//.test(u))return u;
  return '';
}
/* مسار الصورة المحلية: which = 'start' | 'end' */
function src(id,which){
  id=Number(id);if(!LOCAL.has(id))return '';
  return BASE+id+(which==='end'?'b':'')+'.jpg';
}
const gif=id=>{if((w.CSH_GIF_APPROX||[]).includes(String(id)))return '';const u=(w.CSH_GIFD||{})[id]||'';return /assets\/\d+\.webp$/.test(u)&&!/github\.io/.test(u)?u:''};
function has(id){return !!(gif(id)||LOCAL.has(Number(id))||ytId(item(id))||vUrl(item(id)))}
/* أفضل صورة ثابتة للتمرين كـ HTML (أو '' لو مفيش) */
function html(id,o){
  o=o||{};id=String(id);
  const alt=esc(o.alt||'صورة التمرين'),cls='csh-still'+(o.cls?' '+o.cls:'');
  if(SVG_ANIM.has(Number(id))){
    const base='./assets/exercise-svg/'+Number(id)+'/';
    return `<img class="${cls} csh-svg-anim" loading="lazy" decoding="async" width="300" height="200" src="${base}frame-0.svg" data-frames="${base}frame-0.svg|${base}frame-1.svg|${base}frame-2.svg" data-seq="0,1,2,1" data-frame-ms="180" alt="${alt}">`;
  }
  if(LOCAL.has(Number(id)))
    return `<img class="${cls}" loading="lazy" decoding="async" width="300" height="200" src="${src(id,'start')}" alt="${alt}" onerror="CSH_STILL.fail(this)">`;
  if(gif(id))return `<img class="${cls}" loading="lazy" decoding="async" src="${gif(id)}" alt="${alt}" onerror="CSH_STILL.fail(this)">`;
  const it=item(id),yt=ytId(it);
  if(yt)
    return `<img class="${cls}" loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${yt}/hq2.jpg" data-alt-src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg" alt="${alt}" onerror="CSH_STILL.fail(this)">`;
  const v=vUrl(it);
  if(v)return `<span class="${cls} csh-still-v" data-svid="${esc(v)}" role="img" aria-label="${alt}"></span>`;
  return '';
}
/* صورتين جنب بعض: بداية الحركة ونهايتها (لو متاحين) */
function pair(id,o){
  o=o||{};id=String(id);
  if(LOCAL.has(Number(id))){
    const alt=esc(o.alt||'التمرين');
    return `<div class="csh-st-pair"><figure><img class="csh-still" loading="lazy" decoding="async" width="300" height="200" src="${src(id,'start')}" alt="بداية الحركة — ${alt}" onerror="CSH_STILL.fail(this)"><figcaption>بداية الحركة</figcaption></figure><figure><img class="csh-still" loading="lazy" decoding="async" width="300" height="200" src="${src(id,'end')}" alt="نهاية الحركة — ${alt}" onerror="CSH_STILL.fail(this)"><figcaption>نهاية الحركة</figcaption></figure></div>`;
  }
  const h=html(id,o);
  return h?`<div class="csh-st-pair one"><figure>${h}</figure></div>`:'';
}
/* زرار صورة التمرين (يُفتح بالضغط عليه) — للمتدرب */
function card(id,name){
  const h=html(id,{alt:name||''});
  if(!h)return '';
  return `<button type="button" class="exst" data-xst="${esc(id)}" data-xname="${esc(name||'')}" aria-label="تكبير صورة التمرين">${h}</button>`;
}
function fail(el){
  if(el.dataset.altSrc&&!el.dataset.tried){el.dataset.tried='1';el.src=el.dataset.altSrc;return}
  el.style.display='none';
  const host=el.closest('.exc-anat,.exst,.csh-st-pair figure');
  if(host){host.classList.add('csh-still-failed');if(host.classList.contains('exst'))host.style.display='none'}
  const art=el.closest('.exc');if(art)art.classList.remove('has-still');
}
/* ---------- أول لقطة من الفيديو (بدون تشغيل) — بتتحمل لما تظهر على الشاشة ---------- */
let io=null;
function upgrade(el){
  if(el.dataset.h)return;el.dataset.h='1';
  const v=d.createElement('video');
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='metadata';v.tabIndex=-1;
  v.setAttribute('disablepictureinpicture','');v.setAttribute('aria-hidden','true');
  v.src=el.dataset.svid+(el.dataset.svid.indexOf('#')<0?'#t=0.8':'');
  v.addEventListener('loadeddata',()=>{try{v.pause()}catch(e){}},{once:true});
  v.addEventListener('error',()=>{el.style.display='none';const host=el.closest('.exc-anat,.exst,.csh-st-pair figure');if(host){host.classList.add('csh-still-failed');if(host.classList.contains('exst'))host.style.display='none'}const art=el.closest('.exc');if(art)art.classList.remove('has-still')},{once:true});
  el.appendChild(v);
}
function hydrate(root){
  const svgList=(root||d).querySelectorAll('.csh-svg-anim:not([data-svg-ready])');
  svgList.forEach(el=>{
    el.dataset.svgReady='1';
    const frames=(el.dataset.frames||'').split('|'),seq=(el.dataset.seq||'0,1,2,1').split(',').map(Number);
    if(frames.length<3||w.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let n=0,timer=null,observer=null;
    const stop=()=>{if(timer){clearInterval(timer);timer=null}};
    const start=()=>{if(timer||d.hidden)return;timer=setInterval(()=>{n=(n+1)%seq.length;el.src=frames[seq[n]]},Math.max(120,Number(el.dataset.frameMs)||180))};
    if('IntersectionObserver' in w){observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)start();else stop()}),{rootMargin:'80px'});observer.observe(el)}else start();
    d.addEventListener('visibilitychange',()=>{if(d.hidden)stop();else if(!observer)start()});
  });
  const list=(root||d).querySelectorAll('.csh-still-v:not([data-h])');
  if(!list.length)return;
  if(!('IntersectionObserver' in w)){list.forEach(upgrade);return}
  if(!io)io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);upgrade(e.target)}}),{rootMargin:'200px'});
  list.forEach(el=>io.observe(el));
}
let tm=0;
function schedule(){clearTimeout(tm);tm=setTimeout(()=>hydrate(d),60)}
/* ---------- تكبير الصورة ---------- */
function open(id,name){
  close();
  const local=LOCAL.has(Number(id));
  const box=d.createElement('div');box.className='csh-lb';box.id='cshLb';
  const big=html(id,{alt:name||'',cls:'csh-lb-img'});
  box.innerHTML=`<button type="button" class="csh-lb-x" aria-label="إغلاق">✕</button>${name?`<div class="csh-lb-t" dir="auto">${esc(name)}</div>`:''}<div class="csh-lb-m">${big}</div>${local?'<div class="csh-lb-tabs"><button type="button" class="on" data-w="start">بداية الحركة</button><button type="button" data-w="end">نهاية الحركة</button></div>':''}`;
  box.addEventListener('click',e=>{
    if(e.target.closest('.csh-lb-x')||e.target===box){close();return}
    const t=e.target.closest('.csh-lb-tabs button');
    if(t){box.querySelectorAll('.csh-lb-tabs button').forEach(b=>b.classList.toggle('on',b===t));const im=box.querySelector('.csh-lb-m img');if(im)im.src=src(id,t.dataset.w)}
  });
  d.body.appendChild(box);hydrate(box);
  d.addEventListener('keydown',esc_);
}
function esc_(e){if(e.key==='Escape')close()}
function close(){const b=d.getElementById('cshLb');if(b)b.remove();d.removeEventListener('keydown',esc_)}
d.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.exst');if(b){e.preventDefault();open(b.dataset.xst,b.dataset.xname)}});
/* ---------- CSS ---------- */
const css=`
.csh-still{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;background:#0a1018;border-radius:10px}
.csh-still-v{position:relative;overflow:hidden}
.csh-still-v video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
.csh-st-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.csh-st-pair.one{grid-template-columns:minmax(0,420px);justify-content:center}
.csh-st-pair figure{margin:0;min-width:0}
.csh-st-pair figcaption{text-align:center;font-size:12px;opacity:.8;margin-top:4px}
.csh-st-pair figure.csh-still-failed{display:none}
.exst{display:block;width:100%;max-width:440px;margin:8px auto 4px;padding:0;border:1px solid var(--line,#33465f);border-radius:12px;overflow:hidden;background:#0a1018;cursor:zoom-in;position:relative}
.exst::after{content:'تكبير ⤢';position:absolute;bottom:6px;inset-inline-start:6px;background:rgba(0,0,0,.6);color:#fff;font-size:11px;padding:2px 8px;border-radius:20px;pointer-events:none}
.exst .csh-still{border-radius:0}
.csh-lb{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px}
.csh-lb-x{position:absolute;top:12px;inset-inline-end:12px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:20px;cursor:pointer}
.csh-lb-t{color:#fff;font-weight:700;font-size:16px;text-align:center;max-width:92vw}
.csh-lb-m{width:min(92vw,720px)}
.csh-lb-m .csh-still{aspect-ratio:3/2;object-fit:contain;background:#000;border-radius:12px}
.csh-lb-tabs{display:flex;gap:8px}
.csh-lb-tabs button{border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;padding:8px 16px;border-radius:30px;font:inherit;font-size:13px;cursor:pointer}
.csh-lb-tabs button.on{background:#e2bd58;color:#1a1305;border-color:#e2bd58;font-weight:700}

#exerciseList .exc.has-still{grid-template-columns:132px minmax(0,1fr);align-items:start}
#exerciseList .exc.has-still .exc-anat{grid-column:1;grid-row:1/5;width:132px;max-width:132px;padding:0;overflow:hidden;border-radius:12px}
#exerciseList .exc.has-still .exc-anat .csh-still{border-radius:0;height:100%;min-height:88px}
#exerciseList .exc.has-still .exc-anat .anat-pair{display:none}
#exerciseList .exc.has-still .exc-anat.csh-still-failed .anat-pair{display:block;padding:3px}
#exerciseList .exc.has-still .exc-body>h3{grid-column:2;grid-row:1}
#exerciseList .exc.has-still .exc-body>small{grid-column:2;grid-row:2}
#exerciseList .exc.has-still .exc-tags{grid-column:2;grid-row:3}
#exerciseList .exc.has-still .exc-mus{grid-column:2;grid-row:4}
#exerciseList .exc.has-still .exercise-actions{grid-column:1/-1;grid-row:5}
html[data-theme=light] .csh-still,html[data-theme=light] .exst{background:#e7d2b7}
`;
const st=d.createElement('style');st.id='csh-still-css';st.textContent=css;(d.head||d.documentElement).appendChild(st);
w.CSH_STILL={src,has,html,pair,card,fail,hydrate,open,close,local:id=>LOCAL.has(Number(id))};
const start=()=>{try{new MutationObserver(schedule).observe(d.body,{childList:true,subtree:true})}catch(e){}schedule()};
if(d.body)start();else d.addEventListener('DOMContentLoaded',start);
})(window,document);
