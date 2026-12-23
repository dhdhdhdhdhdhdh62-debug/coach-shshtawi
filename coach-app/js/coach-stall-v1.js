window.cshChime=function(k){try{if(localStorage.getItem('csh_cs_off')==='1')return;var n=Date.now();if(window.__cl&&n-window.__cl<1200)return;window.__cl=n;
 var A=window.AudioContext||window.webkitAudioContext;if(!A)return;var c=window.__cc||(window.__cc=new A());if(c.state==='suspended')c.resume();
 var seq={pain:[[660,0],[494,.16]],pr:[[784,0],[988,.1],[1319,.2]],ready:[[523,0],[440,.14]]}[k]||[[880,0]];
 seq.forEach(function(p){var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+p[1];o.type='triangle';o.frequency.setValueAtTime(p[0],t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.35)});
 if(navigator.vibrate)navigator.vibrate(k==='pain'?[80,40,80]:30)}catch(e){}};
(function(){function mk(){var g=document.getElementById('homeGreeting');if(!g||!g.parentNode||document.getElementById('csnBtn'))return;var b=document.createElement('button');b.id='csnBtn';b.type='button';b.className='btn';b.style.cssText='margin-top:6px;padding:4px 10px;font-size:12px';
 function off(){return localStorage.getItem('csh_cs_off')==='1'}function lab(){b.textContent=off()?'🔕 صوت التنبيهات: مقفول':'🔔 صوت التنبيهات: شغال'}lab();
 b.onclick=function(){localStorage.setItem('csh_cs_off',off()?'0':'1');lab();if(!off())window.cshChime('pr')};g.parentNode.appendChild(b)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mk);else mk()})();
window.qrList=function(){var d=['🔥 برافو على الرقم الجديد','👏 شغل ممتاز','💪 كمّل كده يا بطل','🎯 ركّز على التكنيك'];try{var a=JSON.parse(localStorage.getItem('csh_qr_v1')||'null');if(Array.isArray(a)&&a.length)return a.slice(0,6)}catch(e){}return d};
window.cshQrSave=function(v){var a=String(v||'').split('|').map(function(x){return x.trim().slice(0,80)}).filter(Boolean).slice(0,6);try{if(a.length)localStorage.setItem('csh_qr_v1',JSON.stringify(a));else localStorage.removeItem('csh_qr_v1')}catch(e){}};
window.cshReadyLine=function(cid){var R=[];try{R=JSON.parse(localStorage.getItem('csh_ready_v1')||'[]')}catch(e){}
 var cut=new Date(Date.now()-14*864e5).toISOString().slice(0,10),a=R.filter(function(r){return r.clientId===cid&&r.date>=cut});if(a.length<3)return '';
 var av=function(k){return Math.round(a.reduce(function(n,r){return n+(Number(r[k])||0)},0)/a.length/2*100)};
 var tot=Math.round(a.reduce(function(n,r){return n+(r.s+r.t+r.p)},0)/a.length/6*100),low=a.filter(function(r){return r.low}).length;
 return '<div class="ol-s">🩺 جاهزيته آخر ١٤ يوم ('+a.length+' مرة): نوم '+av('s')+'٪ • طاقة '+av('t')+'٪ • راحة العضلات '+av('p')+'٪ — '+(tot<50||low>=a.length/2?'⚠️ نازلة، فكّر في تخفيف الحمل':'✅ كويسة')+'</div>'};
function cshNeed(){if(!window.cshOnline){window.toast&&window.toast('الإرسال الأونلاين مش جاهز — افتح «المتدربين أونلاين» الأول');return false}return true}
window.cshStallAct=function(cid,exId,kind){if(!cshNeed())return;
 var t=kind==='deload'?'الأسبوع ده نزّل الوزن حوالي ١٠٪ ونفّذ النزول بتحكم ٣ ثواني — وبعدها نرجع نزوّد. 💪':'الوزن ثابت بقاله ٣ حصص — في آخر جولة جرّب Rest-Pause: لقرب الفشل، ارتاح ١٥ ثانية وكمّل تكرارات بنفس الوزن. 🔥';
 window.cshOnline.fb(cid,'e'+exId,t)};
window.cshPainReply=function(cid){if(!cshNeed())return;window.cshOnline.fb(cid,'general','وصلني بلاغ الألم 🙏 وقّف التمرين اللي بيوجعك وخليك على الخفيف لحد ما نظبطه سوا.')};
window.cshPrCheck=function(cid,logs,l,did){if(!l||!l.exerciseId||!(Number(l.weight)>0))return;var prev=0,has=false;
 logs.forEach(function(q){if(q!==l&&q.clientId===cid&&q.exerciseId===l.exerciseId&&q.date<l.date){has=true;prev=Math.max(prev,Number(q.weight)||0)}});
 if(!has||l.weight<=prev||(Date.now()-new Date(l.date).getTime())/864e5>3)return;
 var P=[];try{P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]')}catch(e){}var id='pr_'+did;if(P.some(function(x){return x.id===id}))return;
 P.unshift({id:id,lid:did,clientId:cid,exercise:l.exercise,w:l.weight,prev:prev,date:l.date});try{localStorage.setItem('csh_prnew_v1',JSON.stringify(P.slice(0,50)))}catch(e){}try{window.cshChime&&window.cshChime('pr')}catch(e){}};
window.cshPrItems=function(clients){var P=[];try{P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]')}catch(e){}
 var seen={};return P.filter(function(p){var k=p.clientId+'|'+p.exercise+'|'+p.w;if(p.done||seen[k])return false;seen[k]=1;return true}).map(function(p){var c=(clients||[]).filter(function(x){return x.id===p.clientId})[0];return c?Object.assign({c:c},p):null}).filter(Boolean)};
window.cshPrDone=function(id){try{var P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]');var t=P.filter(function(p){return p.id===id})[0];P.forEach(function(p){if(t&&p.clientId===t.clientId&&p.exercise===t.exercise&&p.w===t.w)p.done=true});localStorage.setItem('csh_prnew_v1',JSON.stringify(P))}catch(e){}try{window.renderHomeDashboard&&window.renderHomeDashboard()}catch(e){}};
window.cshPrCheer=function(id){if(!cshNeed())return;var P=[];try{P=JSON.parse(localStorage.getItem('csh_prnew_v1')||'[]')}catch(e){}var p=P.filter(function(x){return x.id===id})[0];if(!p)return;
 Promise.resolve(window.cshOnline.note(p.clientId,p.lid,'🔥 برافو على الرقم الجديد!')).then(function(ok){if(ok)window.cshPrDone(id)})};
window.cshReadyLow=function(clients){var R=[];try{R=JSON.parse(localStorage.getItem('csh_ready_v1')||'[]')}catch(e){}
 var d=new Date(),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),seen={},out=[];
 R.forEach(function(r){if(r.date!==k||seen[r.clientId])return;seen[r.clientId]=1;var c=(clients||[]).filter(function(x){return x.id===r.clientId})[0];if(c&&r.low)out.push({c:c})});return out};
window.cshStalled=function(clients,logs){var out=[];
 (clients||[]).forEach(function(c){var by={};
  (logs||[]).forEach(function(l){if(l.clientId!==c.id||!l.exerciseId||!(Number(l.weight)>0)||!l.date)return;
   var o=by[l.exerciseId]=by[l.exerciseId]||{ex:l.exercise,d:{}};o.d[l.date]=Math.max(o.d[l.date]||0,Number(l.weight))});
  Object.keys(by).forEach(function(k){var ds=Object.keys(by[k].d).sort().reverse().slice(0,3);if(ds.length<3)return;
   if((Date.now()-new Date(ds[0]).getTime())/864e5>21)return;
   var w=ds.map(function(d){return by[k].d[d]});if(w[0]===w[1]&&w[1]===w[2])out.push({c:c,ex:by[k].ex,w:w[0],last:ds[0],id:k})})});
 out.sort(function(a,b){return a.last<b.last?1:-1});return out};
