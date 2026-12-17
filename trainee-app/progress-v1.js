/* تطوري + تذكير كل أسبوعين */
(function(){
const $=id=>document.getElementById(id),E=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const logs=()=>(window.__CSH&&window.__CSH.LOGS)||[],day=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5);
let A=0,B=0;
function compare(){
 const h=$('hist');if(!h||$('pvCard'))return;
 const l=logs().filter(x=>x.kind==='workout'&&x.date&&x.exercise).sort((a,b)=>a.date.localeCompare(b.date));
 if(!l.length)return;
 const W={};l.forEach(x=>{const n=Math.floor((day(x.date)-day(l[0].date))/7)+1,o=W[n]||(W[n]={});o[x.exercise]=Math.max(o[x.exercise]||0,Number(x.weight)||0)});
 const ws=Object.keys(W).map(Number);
 if(!W[B])B=ws[ws.length-1];if(!W[A])A=ws[ws.length-2]||ws[0];
 const sel=(id,v)=>'<select id="'+id+'" style="flex:1">'+ws.map(n=>'<option value="'+n+'"'+(n===v?' selected':'')+'>أسبوع '+n+'</option>').join('')+'</select>';
 const rows=Object.keys(W[B]).filter(k=>k in W[A]).map(k=>{const d=Math.round((W[B][k]-W[A][k])*10)/10;return '<div style="padding:6px 0">'+E(k)+': '+W[A][k]+' ← '+W[B][k]+' كجم '+(d>0?'▲':d<0?'▼':'=')+'</div>'}).join('');
 const c=document.createElement('details');c.id='pvCard';c.open=true;c.style.margin='12px 0';
 c.innerHTML='<summary><b>📈 تطوري أسبوع بأسبوع</b></summary><div style="display:flex;gap:8px;margin:8px 0">'+sel('pvA',A)+sel('pvB',B)+'</div>'+(rows||'<div class="empty">مفيش تمارين مشتركة.</div>');
 c.onchange=()=>{A=+$('pvA').value;B=+$('pvB').value;c.remove();compare()};
 h.prepend(c);
}
const lastPhoto=()=>new Promise(ok=>{try{const r=indexedDB.open('csh_photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onerror=()=>ok(0);
 r.onsuccess=()=>{const q=r.result.transaction('p').objectStore('p').getAll();q.onsuccess=()=>ok(Math.max(0,...q.result.map(x=>x.ts||0)));q.onerror=()=>ok(0)}}catch(e){ok(0)}});
async function remind(){
 const tabs=$('tabs');if(!tabs||tabs.classList.contains('hidden')||!logs().length)return;
 const now=Date.now(),need=[];
 if(!logs().some(x=>x.kind==='body'&&x.weight&&now/864e5-day(x.date)<14))need.push(['body','وزنك']);
 if(now-await lastPhoto()>14*864e5)need.push(['photos','صورة جديدة']);
 let b=$('pvRemind');
 if(!need.length){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='pvRemind';b.style.cssText='margin:10px;padding:12px;border:1px solid #d4a443;border-radius:12px';tabs.after(b)}
 const key=need.map(n=>n[0]).join();if(b.dataset.k===key)return;b.dataset.k=key;
 b.innerHTML='⏰ ميعاد المتابعة: سجّل '+need.map(n=>n[1]).join(' و')+' <div></div>';
 need.forEach(n=>{const t=document.createElement('button');t.type='button';t.className='btn';t.textContent=n[1];
  t.onclick=()=>{const x=document.querySelector('#tabs [data-t="'+n[0]+'"]')||document.querySelector('#tabs [data-t="body"]');if(x)x.click()};b.lastChild.append(t)});
}
const h=$('hist');if(h){new MutationObserver(compare).observe(h,{childList:true});compare()}
setTimeout(remind,4000);setInterval(remind,30000);
/* قفل التجربة المجانية: بعد المدة أو بعد ٣ أيام تمرين */
function trial(){
 const T=window.__CSH&&window.__CSH.T;if(!T)return;
 let over=false;
 if(T.trialEnds){const today=window.__CSH.today(),from=new Date(T.trialStart-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  const days=new Set(logs().filter(x=>x.kind==='workout'&&x.date>=from&&x.date<today).map(x=>x.date));
  over=Date.now()>T.trialEnds||days.size>=(T.trialSessions||3)}
 let o=$('pvLock');
 if(!over){if(o)o.remove();return}
 if(o)return;
 o=document.createElement('div');o.id='pvLock';o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#0d1526;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center';
 o.innerHTML='<h2>التجربة المجانية خلصت</h2><p>عجبك التمرين؟ اشترك وكمّل، وسجلاتك زي ما هي.</p><a href="https://wa.me/201066382935?text='+encodeURIComponent('خلصت التجربة وعايز أشترك يا كابتن')+'" style="background:#d4a443;color:#111;padding:14px 28px;border-radius:12px;font-weight:700;text-decoration:none">اشترك على واتساب</a>';
 document.body.append(o);
}
setInterval(trial,2000);
})();
