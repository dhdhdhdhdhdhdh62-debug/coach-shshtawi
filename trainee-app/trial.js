/* وضع التجربة داخل تطبيق المتدرب.
   مش بيعمل أي حاجة للمتدرب المشترك العادي (الحقل trial مش موجود عنده).
   للتجريبي: شريط الأيام المتبقية، قفل «نظامي» والشات والمدرب الذكي، وبناء تمارينه بنفسه.
   للتجريبي المنتهي أو أي حساب الكابتن جمّده: عرض فقط (الكتابة مقفولة من قواعد Firestore كمان). */
(function(){
'use strict';
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=86400000;
let fsMod=null,dbRef=null,lastKey='';

function tidNow(){
  const h=(location.hash||'').slice(1).trim();
  if(/^[a-z0-9]{16,40}$/.test(h))return h;
  try{return localStorage.getItem('csh_tid')||''}catch(e){return ''}
}
function startMs(T){
  const v=T&&T.trialStartedAt;
  if(v&&typeof v.toMillis==='function')return v.toMillis();
  if(typeof v==='number')return v;
  return Date.now(); /* لسه مستني وقت السيرفر */
}
function state(T){
  if(!T)return null;
  const trial=T.trial===true,frozen=T.frozen===true;
  if(!trial&&!frozen)return null;
  const days=Number(T.trialDays)||15,end=startMs(T)+days*DAY;
  const left=Math.max(0,Math.ceil((end-Date.now())/DAY));
  const expired=trial&&Date.now()>=end;
  return {trial,frozen,left,expired,readOnly:frozen||expired};
}
function waUrl(msg){
  const n=String(window.CSH_WA||'').replace(/\D/g,'');
  return n?'https://wa.me/'+n+'?text='+encodeURIComponent(msg):'';
}
const OFFER='../offer/#plans';
function subscribeBtn(label){return '<a class="cshTrBtn" href="'+OFFER+'">'+esc(label||'اشترك الآن')+'</a>'}
/* الشات والمساعد والترتيب مقفولين للتجريبي: الضغط يفتح صفحة الباقات */
window.addEventListener('click',ev=>{
  if(!document.body.classList.contains('csh-trial'))return;
  if(!ev.target.closest('#cshFeaturesBtn,#cshAiFab,#cshSocialBtn'))return;
  ev.preventDefault();ev.stopImmediatePropagation();location.href=OFFER;
},true);

function css(){
  if($('cshTrialCss'))return;
  const s=document.createElement('style');s.id='cshTrialCss';
  s.textContent=
  '#cshTrialBar{margin:8px 12px;padding:10px 12px;border-radius:14px;background:#fff1d6;color:#5a2d08;border:1px solid #e3b774;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px}'
  +'#cshTrialBar.stop{background:#fde4e1;border-color:#e5a29b;color:#7a1c14}'
  +'.cshTrBtn{display:inline-block;padding:8px 14px;border-radius:10px;background:#FFA451;color:#1f1503!important;text-decoration:none;font-weight:800;font-size:14px;border:0;cursor:pointer;font-family:inherit}'
  +'body.csh-trial #cshFeaturesBtn,body.csh-trial #cshAiFab,body.csh-trial #cshSocialBtn{opacity:.6}'
  +'#cshExMod .row input{width:54px;padding:6px;border-radius:8px;border:1px solid #d9bf9c;font:inherit;text-align:center}'
  +'body.csh-trial #tabs button[data-t=food] span::after,body.csh-trial #tabs button[data-t=habits] span::after,body.csh-trial #tabs button[data-t=hist] span::after,body.csh-trial #tabs button[data-t=body] span::after,body.csh-trial #tabs button[data-t=photos] span::after{content:" 🔒"}'
  +'body.csh-trial #food>:not(.cshTrLock),body.csh-trial #habits>:not(.cshTrLock),body.csh-trial #hist>:not(.cshTrLock),body.csh-trial #body>:not(.cshTrLock),body.csh-trial #photos>:not(.cshTrLock){pointer-events:none;opacity:.55}'
  +'.cshTrLock{margin:12px;padding:14px;border-radius:16px;background:#fff7ea;border:1px dashed #d9bf9c;text-align:center;color:#3b2108;font-weight:800}.cshTrLock p{margin:0 0 8px}'
  +'body.csh-ro #prog form,body.csh-ro #habits,body.csh-ro #body,body.csh-ro #photos{pointer-events:none;opacity:.6}'
  +'#cshAddEx{display:block;width:calc(100% - 24px);margin:12px;padding:13px;border-radius:14px;border:2px dashed #d9731a;background:transparent;color:#7d420e;font-weight:800;font-size:16px;font-family:inherit;cursor:pointer}'
  +'.cshTrEmpty{margin:16px 12px;padding:20px 14px;border-radius:16px;background:#fff7ea;text-align:center;color:#3b2108;line-height:1.8}'
  +'#cshExMod{position:fixed;inset:0;z-index:99990;background:#000b;display:flex;align-items:flex-end;justify-content:center}'
  +'#cshExMod .sh{width:100%;max-width:560px;max-height:88vh;display:flex;flex-direction:column;background:#F7E7D0;color:#3b2108;border-radius:20px 20px 0 0;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 14px);direction:rtl}'
  +'#cshExMod .sh{overflow-y:auto}#cshExMod .sh>*{flex-shrink:0}#cshExMod .mine .row{flex-wrap:wrap}#cshExMod .mine .row>span:first-child{flex:1 0 100%}'
  +'#cshExMod h3{margin:0 0 8px}#cshExMod input[type=search]{width:100%;padding:12px;border-radius:12px;border:2px solid #d9bf9c;font:inherit;background:#fff;color:#3b2108}'
  +'#cshExMod .lst{margin-top:8px}'
  +'#cshExMod .row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 4px;border-bottom:1px solid #e8d6bb}'
  +'#cshExMod .row small{display:block;opacity:.7}#cshExMod .row button{border:0;border-radius:10px;padding:8px 12px;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer;background:#FFA451;color:#1f1503}'
  +'#cshExMod .row button.rm{background:#b3261e}#cshExMod .row button.sw{background:#7d420e;color:#fff;margin-inline-end:6px}#cshExMod .swh{background:#fff1d6;border-radius:12px;padding:8px;border-bottom:0}#cshExMod .swh button{background:#e4cdb1;color:#3b2108}#cshExMod .mine{margin:8px 0;padding:8px;border-radius:12px;background:#fff}'
  +'#cshExMod .close{margin-top:10px;width:100%;padding:12px;border:0;border-radius:12px;background:#3b2108;color:#fff;font-weight:800;font-size:15px;font-family:inherit;cursor:pointer}';
  document.head.appendChild(s);
}

/* ===== الشريط العلوي ===== */
function bar(st){
  let b=$('cshTrialBar');
  const tabs=$('tabs');
  if(!tabs||!tabs.parentNode)return;
  if(!b){b=document.createElement('div');b.id='cshTrialBar';tabs.parentNode.insertBefore(b,tabs)}
  let html,cls='';
  if(st.frozen){cls='stop';html='<span>⏸️ الحساب موقوف مؤقتًا — تقدر تشوف بياناتك بس. كلّم الكابتن.</span>'}
  else if(st.expired){cls='stop';html='<span>⌛ انتهت فترة التجربة. بياناتك محفوظة وهتفضل معاك لما تشترك.</span>'+subscribeBtn('اشترك')}
  else{html='<span>🎁 تجربة مجانية — باقي '+(st.left===1?'يوم واحد':st.left===2?'يومين':st.left+' يوم')+(st.left<=3?' · 🔥 خصم 30% بكود CS30':'')+'</span><span><a class="cshTrBtn" style="background:#7d420e;margin-inline-end:6px" href="trial.html?profile=1">🧮 سعراتي</a>'+subscribeBtn('اشترك')+'</span><span><button type="button" class="cshTrBtn" id="cshRep">📊 تقريري</button> <button type="button" class="cshTrBtn" id="cshInv">👥 ادعُ صاحبك</button></span>'}
  const key=cls+html;if(b.dataset.k!==key){b.dataset.k=key;b.className=cls;b.innerHTML=html}
}

/* ===== التقرير الأسبوعي ودعوة صاحب ===== */
function report(){
  const logs=((window.__CSH&&window.__CSH.LOGS)||[]).filter(l=>l.kind==='workout'&&l.date);
  const from=new Date(Date.now()-6*DAY).toLocaleDateString('en-CA');
  const week=logs.filter(l=>l.date>=from),best={},old={};
  logs.forEach(l=>{const m=l.date>=from?best:old,w=Number(l.weight)||0;m[l.exercise]=Math.max(m[l.exercise]||0,w)});
  const up=Object.keys(best).filter(k=>old[k]&&best[k]>old[k]).map(k=>'<div class="row"><span>'+esc(k)+'</span><b>+'+Math.round((best[k]-old[k])*100)/100+' كجم</b></div>').join('');
  const m=document.createElement('div');m.id='cshExMod';
  m.innerHTML='<div class="sh"><h3>📊 آخر ٧ أيام</h3><p>أيام التمرين: <b>'+new Set(week.map(l=>l.date)).size+'</b> · التمارين المسجلة: <b>'+week.length+'</b></p><div class="lst">'+(up||'<p>سجّل أوزانك كل مرة عشان تشوف تقدمك هنا.</p>')+'</div><button type="button" class="close">تمام</button></div>';
  m.onclick=e=>{if(e.target===m||e.target.closest('.close'))m.remove()};
  document.body.appendChild(m);
}
async function invite(){
  const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(tidNow()));
  const code=Array.from(new Uint8Array(h).slice(0,4),b=>b.toString(16).padStart(2,'0')).join('');
  const url=new URL('trial.html?ref='+code,location.href).href;
  try{if(navigator.share)await navigator.share({text:'جرّب التطبيق ده معايا 💪',url});else{await navigator.clipboard.writeText(url);alert('اتنسخ لينك الدعوة')}}catch(e){}
}
window.addEventListener('click',ev=>{if(ev.target.closest('#cshRep'))report();else if(ev.target.closest('#cshInv'))invite()});

/* ===== قفل كل التبويبات ما عدا «برنامجي»: معاينة بس ===== */
const LOCKED=['food','habits','hist','body','photos'];
function lockTabs(on){
  LOCKED.forEach(id=>{
    const p=$(id);if(!p)return;
    let d=p.querySelector(':scope>.cshTrLock');
    if(on&&!d){d=document.createElement('div');d.className='cshTrLock';d.innerHTML='<p>🔒 معاينة بس — بتتفتح مع الاشتراك</p>'+subscribeBtn('اشترك الآن');p.prepend(d)}
    if(!on&&d)d.remove();
    Array.from(p.children).forEach(c=>{if(c!==d)c.inert=on});
  });
}

/* ===== بناء التمارين الحرة ===== */
function myProgram(){
  const T=window.__CSH&&window.__CSH.T,p=T&&T.program;
  return {name:(p&&p.name)||'تمريني',days:p&&p.days&&p.days.length?p.days.slice():['تمريني'],items:(p&&Array.isArray(p.items)?p.items:[]).map(it=>({...(it.custom?{custom:true,en:it.en}:{}),id:Number(it.id),day:it.day||0,sets:it.sets||3,reps:it.reps||'10',rest:it.rest||'90 ث'}))};
}
async function save(prog){
  const tid=tidNow();if(!tid)return;
  if(!fsMod){
    const [A,F]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-firestore.js')]);
    const app=A.getApps().find(a=>a.name==='[DEFAULT]');if(!app)throw new Error('no-app');
    fsMod=F;dbRef=F.getFirestore(app);
  }
  /* بدون await: أوفلاين الكتابة بتتحط في الطابور وتتزامن لما النت يرجع */
  fsMod.updateDoc(fsMod.doc(dbRef,'trainees',tid),{program:prog,updatedAt:Date.now()}).catch(e=>{
    console.error('trial program save',e);
    try{typeof toast==='function'&&toast('تعذر حفظ التمرين — حاول تاني')}catch(_){}
  });
}
function exLib(){return Array.isArray(window.CSH_EX)?window.CSH_EX:[]}
function exLabel(e){let ar=false;try{ar=localStorage.getItem('csh_lang')==='ar'}catch(_){}return (ar?e.eg||e.en:e.en||e.eg)||('تمرين '+e.id)}
function muscle(e){return e&&e.primary?String(e.primary).split(' + ').map(x=>x.split(' / ')[0]).join(' + '):''}

function openModal(){
  if($('cshExMod'))return;
  const m=document.createElement('div');m.id='cshExMod';
  m.innerHTML='<div class="sh"><h3>تمريني</h3><div class="mine" id="cshMine"></div><input type="search" id="cshExQ" placeholder="دوّر على تمرين (مثال: بنش، سكوات، Biceps)"><div class="lst" id="cshExL"></div><button type="button" class="close" id="cshExX">تمام</button></div>';
  document.body.appendChild(m);
  const q=$('cshExQ'),L=$('cshExL'),mine=$('cshMine');
  const lib=exLib(),byId=new Map(lib.map(e=>[Number(e.id),e]));
  let swapIx=-1;
  function drawMine(){
    const cur=(window.__CSH&&window.__CSH.day)||0,items=myProgram().items.map((it,ix)=>({...it,ix})).filter(it=>it.day===cur);
    mine.style.display=items.length?'':'none';
    mine.innerHTML=items.map(it=>{const e=byId.get(it.id);return '<div class="row"><span>'+esc(e?exLabel(e):(it.en||('تمرين '+it.id)))+'</span><span><input type="number" min="1" max="10" aria-label="جولات" data-ix="'+it.ix+'" data-k="sets" value="'+esc(it.sets)+'"> × <input maxlength="7" aria-label="عدّات" data-ix="'+it.ix+'" data-k="reps" value="'+esc(it.reps)+'"></span><button type="button" class="sw" data-swap="'+it.ix+'">بدّل</button><button type="button" class="rm" data-rm="'+it.ix+'">حذف</button></div>'}).join('');
  }
  function drawList(){
    const t=q.value.trim().toLowerCase(),cur=(window.__CSH&&window.__CSH.day)||0,all=myProgram().items;
    const target=swapIx>=0?all[swapIx]:null,te=target?byId.get(target.id):null;
    const have=new Set(all.filter(i=>i.day===cur&&i!==target).map(i=>i.id));
    let r=lib.filter(e=>!have.has(Number(e.id)));
    /* في وضع التبديل: تمارين نفس العضلة الأول، والبحث بيفتح المكتبة كلها */
    if(target&&!t)r=r.filter(e=>te&&e.section===te.section);
    if(t)r=r.filter(e=>(String(e.eg||'')+' '+String(e.en||'')+' '+String(e.primary||'')).toLowerCase().indexOf(t)>-1);
    r=r.slice(0,60);
    const head=target?'<div class="row swh"><span>بدّل «'+esc(te?exLabel(te):'')+'»<small>دي تمارين نفس العضلة — أو دوّر في المكتبة كلها</small></span><button type="button" data-swapx="1">إلغاء</button></div>':'';
    L.innerHTML=head+(r.length?r.map(e=>'<div class="row"><span>'+esc(exLabel(e))+(muscle(e)?'<small>'+esc(muscle(e))+'</small>':'')+'</span><button type="button" '+(target?'data-swapadd="'+e.id+'"':'data-add="'+e.id+'"')+'>'+(target?'بدّل':'+ أضف')+'</button></div>').join(''):'<p style="opacity:.7;text-align:center">مفيش نتائج</p>');
    if(t&&!target)L.innerHTML+='<div class="row"><span>مش لاقي تمرينك؟<small>'+esc(q.value.trim())+'</small></span><button type="button" data-custom="1">+ أضفه بإيدك</button></div>';
  }
  m.addEventListener('click',ev=>{
    const a=ev.target.closest('[data-add]'),r=ev.target.closest('[data-rm]');
    const sw=ev.target.closest('[data-swap]'),sx=ev.target.closest('[data-swapx]'),sa=ev.target.closest('[data-swapadd]');
    if(sw){swapIx=Number(sw.dataset.swap);q.value='';drawList()}
    else if(sx){swapIx=-1;drawList()}
    else if(sa){
      const p=myProgram(),it=p.items[swapIx];
      if(it){it.id=Number(sa.dataset.swapadd);delete it.custom;delete it.en;save(p)}
      swapIx=-1;q.value='';setTimeout(()=>{drawMine();drawList()},250);
    }
    else if(ev.target.closest('[data-custom]')){
      const name=q.value.trim().slice(0,50),p=myProgram();if(!name)return;
      if(p.items.length>=40){alert('وصلت لأقصى عدد تمارين (40)');return}
      p.items.push({id:Date.now(),en:name,custom:true,day:(window.__CSH&&window.__CSH.day)||0,sets:3,reps:'10',rest:'90 ث'});save(p);q.value='';setTimeout(()=>{drawMine();drawList()},250);
    }
    else if(a){const p=myProgram();p.items.push({id:Number(a.dataset.add),day:(window.__CSH&&window.__CSH.day)||0,sets:3,reps:'10',rest:'90 ث'});save(p);setTimeout(()=>{drawMine();drawList()},250)}
    else if(r){const p=myProgram();p.items.splice(Number(r.dataset.rm),1);save(p);setTimeout(()=>{drawMine();drawList()},250)}
    else if(ev.target.id==='cshExX'||ev.target===m)m.remove();
  });
  q.addEventListener('input',drawList);
  mine.addEventListener('change',ev=>{
    const i=ev.target,p=myProgram(),it=p.items[Number(i.dataset.ix)];if(!it)return;
    if(i.dataset.k==='sets'){it.sets=Math.min(10,Math.max(1,Math.round(Number(i.value))||3));i.value=it.sets}
    else{it.reps=i.value.trim()||'10';i.value=it.reps}
    save(p);
  });
  drawMine();drawList();
}

function ensureProgUi(st){
  const p=$('prog');if(!p)return;
  const items=(window.__CSH&&window.__CSH.T&&window.__CSH.T.program&&window.__CSH.T.program.items)||[];
  const empty=p.querySelector('.empty');
  if(!items.length&&empty&&!p.querySelector('.cshTrEmpty')){
    if(st.readOnly){empty.outerHTML='<div class="cshTrEmpty">مفيش تمارين متسجلة.</div>'}
    else empty.outerHTML='<div class="cshTrEmpty"><b>ابدأ تمرينك 💪</b><br>أهلًا بيك! ١) اضغط «أضف تمرين» ٢) ظبّط الجولات والعدّات ٣) سجّل أوزانك كل تمرينة.</div>';
  }
  const pn=(window.__CSH&&window.__CSH.T&&window.__CSH.T.program&&window.__CSH.T.program.name)||'';
  if(pn.indexOf('نظام جاهز')===0&&!p.querySelector(':scope>.cshTrEmpty')){
    const n=document.createElement('div');n.className='cshTrEmpty';n.innerHTML='ده نظام جاهز ومتاح للجميع. عايز نظام على هدفك؟ اشترك مع الكابتن.<br>'+subscribeBtn('اشترك');p.prepend(n);
  }
  const btn=$('cshAddEx');
  let rb=$('cshReady');
  if(st.readOnly){if(btn)btn.remove();if(rb)rb.remove();return}
  if(items.length){if(rb)rb.remove()}
  else if(!rb){rb=document.createElement('button');rb.type='button';rb.id='cshReady';rb.className='cshTrBtn';rb.style.cssText='display:block;width:calc(100% - 24px);margin:12px';rb.textContent='📋 تمارين جاهزة للجميع';rb.onclick=useReady;p.appendChild(rb)}
  if(!btn){
    const b=document.createElement('button');b.type='button';b.id='cshAddEx';b.textContent='＋ بدّل أو أضف تمرين';
    b.onclick=openModal;p.appendChild(b);
  }else if(btn.parentNode===p&&p.lastElementChild!==btn){p.appendChild(btn)}
}

async function useReady(){
  const cur=myProgram();
  if(cur.items.length&&!confirm('التمارين الجاهزة هتحل محل التمارين اللي اخترتها. نكمل؟'))return;
  try{
    const all=(await import('./trial-programs.js')).default,lv=all[cur.name.indexOf('متوسط')>-1?'i':'b'];
    const n=(cur.name.match(/\d/)||['3'])[0],p=lv[n]||lv['4'];
    await save({name:p.name,days:p.days,items:p.items});
  }catch(e){console.error(e);alert('تعذر تحميل التمارين الجاهزة، جرّب تاني')}
}

/* ===== الحلقة الرئيسية ===== */
let obs=null;
function apply(){
  const T=window.__CSH&&window.__CSH.T,st=state(T);
  const tabs=$('tabs');
  if(!st){
    document.body.classList.remove('csh-trial','csh-ro');
    const b=$('cshTrialBar');if(b)b.remove();
    lockTabs(false);
    return;
  }
  if(!tabs||tabs.classList.contains('hidden'))return;
  css();
  document.body.classList.toggle('csh-trial',st.trial);
  document.body.classList.toggle('csh-ro',st.readOnly);
  bar(st);
  lockTabs(st.trial);
  if(st.trial)ensureProgUi(st);
  if(!obs&&$('prog')){
    let busy=false;
    obs=new MutationObserver(()=>{if(busy)return;busy=true;setTimeout(()=>{busy=false;try{const s=state(window.__CSH&&window.__CSH.T);if(s&&s.trial)ensureProgUi(s);if(s&&s.trial)lockTabs(true)}catch(e){}},60)});
    obs.observe($('prog'),{childList:true});
    LOCKED.forEach(id=>{if($(id))obs.observe($(id),{childList:true})});
  }
}
setInterval(apply,1500);
window.addEventListener('csh:program',()=>setTimeout(apply,80));
document.addEventListener('DOMContentLoaded',()=>setTimeout(apply,500));
})();
