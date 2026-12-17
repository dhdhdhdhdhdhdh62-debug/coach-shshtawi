(function(w,d){
'use strict';
if(w.CSH_MOTION)return;
const appBase=/\/(coach-app|trainee-app)\//.test(location.pathname)?'../trainee-app/':'trainee-app/';
function loadMap(globalName,file,promiseName){
  if(w[globalName])return Promise.resolve(w[globalName]);
  if(w[promiseName])return w[promiseName];
  w[promiseName]=new Promise((resolve,reject)=>{
    const s=d.createElement('script');
    s.src=appBase+file;
    s.onload=()=>resolve(w[globalName]||{});
    s.onerror=reject;
    d.head.appendChild(s);
  });
  return w[promiseName];
}
const loadReal=()=>loadMap('CSH_REAL_VIDEOS','real-exercise-videos.js','CSH_REAL_VIDEOS_PROMISE');
const loadGif=()=>loadMap('CSH_GIFD','gifd.js','CSH_GIFD_PROMISE');
const localMotionIds=new Set([1,2,3,4,5,6,7,8,10,11,12,13,15,16,17,18,20,21,24,25,28,29,33,35,36,37,38,39,40,41,42,44,46,47,48,50,51,52,53,54,56,57,58,60,61,62,63,64,65,68,70,71,73,75,76,77,78,82,83,84,85,86,87,89,91,92,95,96,97,98,99,101,102,104,105,107,109,110,111,113,116,117,118,119,121,124,125,127,128,130,132,133,134,135,136,137,138,139,142,144,145,149,151,154,155,156,159,161,162,165,166,168,169,170,172,173,176,177,178,179,180,181,184,187,188,191,192,193,194,195,196,199,202,204,207,208,209,212,213,214,216,217,218,220,222,223,225,227,228,229,231,233,235,236,237,238,239,246,247,248,250,252,253,254,258,259,261,262,264,266,267,268,275,277,278,282,283,284,288,292,293,294,295,296,297,299,300,302,303,304,306,309,310,314,315,316,318,319,320,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434]);
function mount(id,host,exercise){
  if(!host||host.dataset.cshMotion===String(id))return;
  host.dataset.cshMotion=String(id);
  const old=host.querySelector('.csh-motion-box');
  if(old)old.remove();
  const box=d.createElement('section');
  box.className='csh-motion-box';
  box.style.cssText='margin:14px 0;padding:12px;border:1px solid var(--line,#303846);border-radius:14px;background:var(--panel,#111827)';
  const h=d.createElement('h4');
  h.textContent='الحركة التوضيحية';
  h.style.cssText='margin:0 0 9px;color:var(--gold2,#e2bd58);font-size:14px';
  box.appendChild(h);
  const media=d.createElement('div');
  media.style.cssText='width:100%;max-width:560px;margin:auto;overflow:hidden;border-radius:10px;background:#080b12';
  box.appendChild(media);
  const message=(msg)=>{
    media.textContent='';
    const p=d.createElement('p');
    p.textContent=msg;
    p.style.cssText='margin:0;padding:16px;color:#aab4c3;font-size:13px;text-align:center';
    media.appendChild(p);
  };
  const showGif=()=>loadGif().then(map=>{
    const src=map&&map[String(id)];
    if(!src){message('الفيديو الحقيقي لهذا التمرين لم يُضف بعد. لن نعرض حركة بديلة غير مطابقة.');return}
    media.textContent='';
    const img=d.createElement('img');
    img.src=src;
    img.alt='الأداء الحركي للتمرين '+id;
    img.loading='lazy';
    img.decoding='async';
    img.style.cssText='display:block;width:100%;aspect-ratio:3/2;object-fit:contain';
    media.appendChild(img);
  }).catch(()=>message('تعذر تحميل الحركة التوضيحية حاليًا. حاول مرة أخرى مع اتصال بالإنترنت.'));
  1,2,3,4,5,6,7,8,10,11,12,13,15,16,18,20,21,24,28,29,35,36,37,38,39,40,41,42,44,46,47,48,50,51,52,53,54,56,57,58,60,62,63,64,68,70,71,73,75,76,77,78,82,83,84,85,86,87,89,91,92,95,96,97,98,99,102,104,105,107,110,111,113,116,117,118,119,121,124,125,127,130,132,133,134,135,136,137,138,142,144,145,149,151,154,155,156,159,161,162,165,166,168,169,170,172,173,179,180,181,184,187,188,191,192,193,194,195,196,199,202,204,207,208,209,212,213,216,218,220,222,223,225,227,228,229,233,235,236,238,239,246,248,250,252,253,254,258,259,261,264,266,267,268,275,277,278,282,283,284,288,292,293,294,295,296,297,309,310,314,315,316,318,319,320,402,403,405,409,410,411,412,413,414,415,416,417,418,421,425,427,428,429,430,432;
  const showLocalMotion=()=>{
    media.textContent='';
    const img=d.createElement('img');
    const prefix=location.pathname.indexOf('/coach-app/')>=0?'../trainee-app/':'';
    const motionUrl=new URL(prefix+'assets/motion/'+id+'.svg',location.href).href;
    img.alt='الحركة التوضيحية للتمرين '+id;
    img.loading='lazy';img.decoding='async';
    img.style.cssText='display:block;width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff';
    media.appendChild(img);
    // Slow the 3-pose loop to a readable, natural pace (~3.2 seconds per cycle).
    const cachedMotion=('caches' in w?caches.match(motionUrl):Promise.resolve(null));
    cachedMotion.then(cached=>cached||fetch(motionUrl))
      .then(r=>{if(!r||!r.ok)throw new Error('motion-unavailable');return r.text();})
      .then(svg=>{const paced=svg.replace(/\.72s/g,'3.2s');const blob=new Blob([paced],{type:'image/svg+xml'});const objectUrl=URL.createObjectURL(blob);img.src=objectUrl;})
      .catch(()=>{img.src=motionUrl;});
  };
  if(localMotionIds.has(Number(id))) showLocalMotion();
  else loadReal().then(map=>{
    const item=map&&map[String(id)];
    if(!item||!item.url)return showGif();
    media.textContent='';
    const video=d.createElement('video');
    video.controls=true;
    video.loop=true;
    video.muted=true;
    video.playsInline=true;
    video.preload='metadata';
    video.style.cssText='display:block;width:100%;aspect-ratio:16/9;object-fit:contain';
    video.src=item.url;
    video.addEventListener('error',()=>{video.remove();showGif()},{once:true});
    media.appendChild(video);
    if(item.credit||item.creditText){
      const credit=d.createElement('p');
      credit.style.cssText='margin:7px 2px 0;color:#9aa7b8;font-size:11px;text-align:center';
      credit.textContent='المصدر: '+(item.creditText||item.credit);
      if(item.creditUrl){
        const a=d.createElement('a');
        a.href=item.creditUrl;
        a.target='_blank';
        a.rel='noopener noreferrer';
        a.textContent=' تفاصيل الترخيص';
        a.style.color='var(--gold2,#e2bd58)';
        credit.appendChild(a);
      }
      media.appendChild(credit);
    }
  }).catch(showGif);
  const chips=d.createElement('div');
  chips.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;font-size:12px';
  function chip(label,value,main){
    if(!value||value==='—')return;
    const el=d.createElement('span');
    el.textContent=label+value;
    el.style.cssText='padding:4px 9px;border-radius:30px;background:'+(main?'rgba(249,171,0,.14);color:#f6d36d;border:1px solid #98721b':'rgba(88,166,255,.12);color:#8fc5ff;border:1px solid #315b83');
    chips.appendChild(el);
  }
  chip('العضلة الأساسية: ',exercise&&exercise.primary,true);
  chip('العضلات المساعدة: ',exercise&&exercise.secondary,false);
  if(chips.childNodes.length)box.appendChild(chips);
  host.appendChild(box);
}
w.CSH_MOTION={mount:mount};
})(window,document);
