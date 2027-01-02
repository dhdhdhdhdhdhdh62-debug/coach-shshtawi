/* زرار ✕ للنوافذ + زرار الرجوع يقفل النافذة أو يرجع للرئيسية بدل ما يخرج */
(function(){
'use strict';
const SEL='#cshAudioPanel,#cshSafetyPanel,#cshAiModal,.csh-modal,#cshFeaturesModal,#cshHistoryModal,#cshPkgSheet,#cshRenewSheet,#cshSocialOv,#encModal,#hx2Modal,#lmSheetHost>*,#moreSheet,#onlineSheet,#cshB4Sheet,#cshObSheet,.rate-ov,#cshPrintSheet';
const seen=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>.05&&r.width>40&&r.height>40&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
const open=()=>[...document.querySelectorAll(SEL)].filter(seen);
const own=el=>[...el.querySelectorAll('button,[role=button]')].find(b=>!b.classList.contains('csh-x')&&(/^(✕|×|✖|إغلاق|اغلاق|إلغاء|قفل)$/.test(b.textContent.trim())||/إغلاق|close/i.test(b.getAttribute('aria-label')||'')||b.hasAttribute('data-close')));
function close(el){
  const b=own(el);if(b){b.click();if(!el.isConnected||!seen(el))return}
  if(el.classList.contains('open')||el.classList.contains('show'))el.classList.remove('open','show');
  else if(el.parentElement===document.body||el.parentElement.id==='lmSheetHost')el.remove();
  if(el.isConnected&&seen(el)){el.classList.add('hidden');setTimeout(()=>el.classList.remove('hidden'),400)}
}
function addX(){
  open().forEach(el=>{
    if(own(el)||el.querySelector('.csh-x'))return;
    const r=el.getBoundingClientRect(),full=r.width>innerWidth*.9&&r.height>innerHeight*.9;
    const box=full&&el.firstElementChild||el;
    const x=document.createElement('button');x.type='button';x.className='csh-x';x.textContent='✕';x.setAttribute('aria-label','إغلاق');
    x.style.cssText='float:left;position:sticky;top:0;z-index:5;width:36px;height:36px;min-width:36px;padding:0;margin:0 0 6px;border-radius:50%;border:1px solid #b8862f;background:#fff;color:#3b2108;font-size:18px;line-height:1;cursor:pointer';
    x.onclick=e=>{e.preventDefault();e.stopPropagation();close(el)};
    box.prepend(x);
  });
}
setInterval(addX,300);
/* الرجوع */
const coach=()=>typeof window.go==='function'&&!!document.getElementById('page-home');
const arm=()=>{if(!(history.state&&history.state.cshBack))try{history.pushState({csh:1,cshBack:1},'')}catch(e){}};
addEventListener('pointerdown',arm,true);
/* الرجوع من صفحة جوه تاب بيرجع للتاب بتاعها، مش للرئيسية */
const PARENT={saved:'builder','client-profile':'clients',dashboard:'progress',intelligence:'progress',
  followup:'home','client-portal':'clients','trainee':'clients','archive':'home',loadmgmt:'membership',
  beforeafter:'progress',trprog:'progress',reviews:'home',weekly:'home',numbers:'home'};
const visPage=()=>{const s=document.querySelector('main > section:not(.hidden)');return s&&s.id&&s.id.indexOf('page-')===0?s.id.slice(5):''};
function stepBack(){
  const cur=visPage(), p=PARENT[cur];
  if(!p||!document.getElementById('page-'+p))return false;
  try{window.go(p)}catch(e){return false}
  try{scrollTo(0,0)}catch(e){}
  return true;
}
let warned=0;
addEventListener('popstate',e=>{
  const top=open().pop();
  if(top){e.stopImmediatePropagation();close(top);arm();return}
  if(coach()){
    const h=document.getElementById('page-home');
    if(h.classList.contains('hidden')){ if(stepBack()){arm();return} window.go('home');scrollTo(0,0);arm();return }
  }else{
    const p=document.getElementById('prog');
    if(p&&p.classList.contains('hidden')){setTimeout(arm,0);return}
  }
  if(Date.now()-warned>4000){warned=Date.now();const t=document.createElement('div');t.textContent='دوس رجوع تاني للخروج';t.style.cssText='position:fixed;bottom:110px;left:50%;transform:translateX(-50%);z-index:2147483000;background:#3b2108;color:#fff;padding:10px 18px;border-radius:999px;font:14px Cairo,sans-serif;white-space:nowrap';document.body.appendChild(t);setTimeout(()=>t.remove(),2500)}
});
})();
