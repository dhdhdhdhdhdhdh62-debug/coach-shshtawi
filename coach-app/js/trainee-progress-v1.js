/* صفحة تطور المتدرب */
(function(){
const $=id=>document.getElementById(id),main=document.querySelector('main'),nav=document.querySelector('.nav');
if(!main||!nav)return;
const get=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}};
const E=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S={c:'',w:0,a:0,b:0,p:null,q:null};
const sec=document.createElement('section');sec.id='page-trprog';sec.className='hidden';
sec.innerHTML='<div class="sectionhead"><div><h2>تطور المتدرب</h2><div class="muted">الأوزان أسبوع بأسبوع، الصور، ووزن الجسم (نسخة ٤)</div></div></div><div class="field"><label>المتدرب</label><select id="tpClient"></select></div><div id="tpBody"></div>';
main.appendChild(sec);
const btn=document.createElement('button');btn.dataset.page='trprog';btn.textContent='تطور المتدرب';
btn.onclick=()=>window.go('trprog');
nav.insertBefore(btn,nav.querySelector('[data-page="progress"]'));

const day=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5);
const muscle=l=>{let s=l.section;if(!s&&typeof EXERCISES!=='undefined'){const x=EXERCISES.find(e=>e.id===Number(l.exerciseId)||e.ar===l.exercise);s=x&&x.section}return String(s||'').split('/')[0].trim()};
const sets=l=>l.perSet&&l.perSet.length?l.perSet.map(s=>s.weight+'×'+s.reps).join('، '):(l.sets||0)+' جولات • '+(l.weight||0)+'×'+(l.reps||0);
const panel=(t,h)=>'<div class="panel" style="margin:12px 0"><h3>'+t+'</h3>'+h+'</div>';
const opts=(list,v,f)=>list.map(x=>'<option value="'+x+'"'+(x==v?' selected':'')+'>'+E(f(x))+'</option>').join('');
const sel=(k,list,f)=>'<select data-k="'+k+'" style="flex:1;min-width:0">'+opts(list,S[k],f)+'</select>';
const row=h=>'<div style="display:flex;gap:8px;margin-bottom:8px">'+h+'</div>';
const diff=(a,b)=>{const d=Math.round((b-a)*10)/10;return d>0?'<b style="color:#3ecf8e">▲ '+d+'</b>':d<0?'<b style="color:#ff6b6b">▼ '+(-d)+'</b>':'<b>= ثابت</b>'};


const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const satOf=d=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()-(x.getDay()+1)%7);return iso(x)};
const endOf=ws=>{const x=new Date(ws+'T12:00:00');x.setDate(x.getDate()+6);return iso(x)};
const wts=l=>l.perSet&&l.perSet.length?l.perSet.map(q=>Number(q.weight)||0):[Number(l.weight)||0];
function weekStats(logs,ws){const e=endOf(ws),W=logs.filter(l=>l.date>=ws&&l.date<=e),mus={},ex={};let sets=0,vol=0;
 W.forEach(l=>{const n=l.perSet&&l.perSet.length?l.perSet.length:(Number(l.sets)||0);sets+=n;vol+=Number(l.volume)||0;const m=String(l.primary||l.section||'أخرى').split(' / ')[0].split('/')[0].trim();mus[m]=(mus[m]||0)+n;const t=Math.max(0,...wts(l)),o=ex[l.exercise]||(ex[l.exercise]={n:l.exercise,id:l.exerciseId,top:0});if(t>o.top)o.top=t});
 const rows=Object.values(ex).map(o=>{const prior=Math.max(0,...logs.filter(l=>l.date<ws&&(l.exerciseId&&o.id?l.exerciseId===o.id:l.exercise===o.n)).flatMap(wts));return {...o,prior,pr:prior>0&&o.top>prior}});
 return {days:new Set(W.map(l=>l.date)).size,sets,vol:Math.round(vol),top:Object.entries(mus).sort((a,b)=>b[1]-a[1])[0],rows,heavy:rows.slice().sort((a,b)=>b.top-a.top)[0]}}
/* صيغ العدد بالعربي: ١ يوم، ٢ يومين، ٣-١٠ أيام، ١١+ يوم */
function arDays(n){n=Number(n)||0;return n===1?'يوم تمرين':n===2?'يومين تمرين':(n>=3&&n<=10?n+' أيام تمرين':n+' يوم تمرين')}
function dayWord(n){n=Number(n)||0;return n===1?'يوم تمرين':n===2?'يومين تمرين':(n>=3&&n<=10)?'أيام تمرين':'يوم تمرين'}
function setWord(n){n=Number(n)||0;return n===1?'جولة واحدة':n===2?'جولتين':(n>=3&&n<=10)?'جولات':'جولة'}
function arSets(n){n=Number(n)||0;return n===1?'جولة واحدة':n===2?'جولتين':(n>=3&&n<=10?n+' جولات':n+' جولة')}
function weekSum(){
 const logs=get('csh_logs_v1').filter(l=>l.clientId===S.c&&l.exercise&&/^\d{4}-\d\d-\d\d$/.test(l.date));
 if(!logs.length)return '';
 const weeks=[...new Set(logs.map(l=>satOf(l.date)))].sort().reverse().slice(0,8);
 if(!weeks.includes(S.ws))S.ws=weeks[0];
 const a=weekStats(logs,S.ws),pv=weeks[weeks.indexOf(S.ws)+1],b=pv?weekStats(logs,pv):null,prs=a.rows.filter(r=>r.pr);
 const cmp=b&&b.vol?(a.vol>=b.vol?'▲ ':'▼ ')+Math.abs(Math.round((a.vol-b.vol)/b.vol*100))+'٪ في الحجم عن الأسبوع اللي قبله':'';
 const c=get('csh_clients_v1').find(x=>x.id===S.c)||{};
 S.wmsg='ملخص أسبوعك يا '+(c.name||'بطل')+' 💪\n✅ '+arDays(a.days)+' • '+arSets(a.sets)+'\n'+(a.heavy&&a.heavy.top?'🏆 أعلى وزن: '+a.heavy.top+' كجم — '+a.heavy.n+'\n':'')+(prs.length?'⭐ أرقام قياسية: '+prs.map(r=>r.n+' '+r.top+' كجم (كان '+r.prior+')').join('، ')+'\n':'')+(a.top?'🔥 أكتر عضلة اشتغلت: '+a.top[0]+' ('+a.top[1]+' جولة)\n':'')+(cmp?cmp+'\n':'')+'كمّل كده! \n— الكابتن ششتاوي';
 S.pdfCache=null;
 S.wpdf={name:(c.name||'بطل'),week:S.ws,end:endOf(S.ws),days:a.days,sets:a.sets,vol:a.vol,muscle:a.top,heavy:a.heavy,cmp:cmp,prs:prs.map(function(r){return r.n+' '+r.top+' كجم (كان '+r.prior+')'})};
 const stat=(t,v)=>'<div style="flex:1;min-width:90px;text-align:center;padding:8px;border-radius:10px;background:#8881"><b style="font-size:18px">'+v+'</b><br><small>'+t+'</small></div>';
 return panel('ملخص الأسبوع','<select data-ws="1" style="width:100%;margin-bottom:8px">'+weeks.map(w=>'<option value="'+w+'"'+(w===S.ws?' selected':'')+'>'+w+' ← '+endOf(w)+'</option>').join('')+'</select>'
  +'<div style="display:flex;gap:6px;flex-wrap:wrap">'+stat(dayWord(a.days),a.days)+stat(setWord(a.sets),a.sets)+stat('حجم كجم',a.vol)+'</div>'
  +'<p>🔥 أكتر عضلة: <b>'+E(a.top?a.top[0]+' ('+a.top[1]+' جولة)':'—')+'</b> — حسب عدد الجولات<br>🏆 أعلى وزن: <b>'+E(a.heavy&&a.heavy.top?a.heavy.top+' كجم — '+a.heavy.n:'—')+'</b>'+(cmp?'<br>'+cmp:'')+'</p>'
  +(prs.length?'<p>⭐ أرقام قياسية: '+E(prs.map(r=>r.n+' '+r.top+' كجم (كان '+r.prior+')').join(' • '))+'</p>':'')
  +'<div style="display:flex;gap:8px"><button type="button" class="btn primary" data-wsend="1" style="flex:1">📲 ابعته واتساب</button><button type="button" class="btn" data-wpdf="1" style="flex:1">📄 PDF</button></div>')}
/* ---------- ملخص الأسبوع PDF ----------
   بيرسم نفس أرقام ملخص الأسبوع على كانفس، ويلفّها في PDF صفحة واحدة (صورة JPEG جوه PDF)
   عشان يتبعت من شيت المشاركة على الموبايل. مفيش مكتبة ولا سيرفر. */
function pdfEnc(s){var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a}
function pdfB64(b64){var bin=atob(b64),n=bin.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);return u}
function pdfBlob(jpg,w,h){
 var parts=[],offs=[],len=0;
 var push=function(u){parts.push(u);len+=u.length};
 var mark=function(){offs.push(len)};
 push(pdfEnc('%PDF-1.4\n'));
 mark();push(pdfEnc('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'));
 mark();push(pdfEnc('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n'));
 mark();push(pdfEnc('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n'));
 mark();push(pdfEnc('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'));
 push(jpg);push(pdfEnc('\nendstream\nendobj\n'));
 var c='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n';
 mark();push(pdfEnc('5 0 obj\n<< /Length '+c.length+' >>\nstream\n'+c+'endstream\nendobj\n'));
 var xr=len,s='xref\n0 6\n0000000000 65535 f \n';
 for(var i=0;i<offs.length;i++)s+=('0000000000'+offs[i]).slice(-10)+' 00000 n \n';
 s+='trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF\n';
 push(pdfEnc(s));
 return new Blob(parts,{type:'application/pdf'});
}
function weekPal(){
 var cs=getComputedStyle(document.documentElement);
 var g=function(n,f){var v=(cs.getPropertyValue(n)||'').trim();return v||f};
 /* الألوان بتتقرا من متغيرات التطبيق نفسها وقت بناء الملف، فبتتبع الثيم الحالي.
    لو مفيش متغيرات (مفيش ثيم معروف) بنرجع لألوان الوضع الفاتح. */
 return {bg:g('--bg','#e4cdb1'),panel:g('--panel','#f7e7d0'),panel2:g('--panel2','#efd8b8'),
  line:g('--line','#d4b48a'),txt:g('--txt','#3b2108'),muted:g('--muted','#7a5a3a'),
  gold:g('--gold','#ffa552'),gold2:g('--gold2','#8a4a12')};
}
function weekCanvas(){
 var d=S.wpdf;if(!d)return null;
 var P=weekPal();
 var W=1240,H=1754,cv=document.createElement('canvas');cv.width=W;cv.height=H;
 var x=cv.getContext('2d'),F='Cairo, Tahoma, Arial, sans-serif',R=W-96,M=96;
 var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,P.panel);g.addColorStop(1,P.bg);
 x.fillStyle=g;x.fillRect(0,0,W,H);x.direction='rtl';x.textBaseline='alphabetic';
 var T=function(v,px,py,o){o=o||{};x.font=(o.w||500)+' '+(o.s||34)+'px '+F;x.fillStyle=o.c||P.txt;x.textAlign=o.a||'right';x.fillText(String(v),px,py)};
 var fit=function(v,mw,s,w){x.font=(w||500)+' '+s+'px '+F;v=String(v);if(x.measureText(v).width<=mw)return v;while(v.length>2&&x.measureText(v+'…').width>mw)v=v.slice(0,-1);return v+'…'};
 var rr=function(px,py,w,h,r,fill){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();if(fill){x.fillStyle=fill;x.fill()}};
 rr(0,0,W,20,0,P.gold);
 T('ملخص أسبوعك',R,182,{w:800,s:74,c:P.gold2});
 T('COACH SHSHTAWY',M,178,{a:'left',w:800,s:26,c:P.muted});
 T(fit(d.name,W-2*M,52,700),R,266,{w:700,s:52,c:P.txt});
 x.direction='ltr';T(d.week+'   \u2190   '+d.end,R,326,{s:30,c:P.muted});x.direction='rtl';
 x.fillStyle=P.line;x.fillRect(M,366,W-2*M,3);
 var bw=(W-2*M-2*26)/3,y=422;
 [[String(d.days),dayWord(d.days)],[String(d.sets),setWord(d.sets)],[Number(d.vol||0).toLocaleString('en'),'حجم كجم']].forEach(function(b,i){
  var bx=R-(i+1)*bw-i*26;rr(bx,y,bw,214,28,P.panel2);
  T(fit(b[0],bw-24,62,800),bx+bw/2,y+128,{a:'center',w:800,s:62,c:P.gold2});
  T(b[1],bx+bw/2,y+178,{a:'center',s:28,c:P.muted});
 });
 var yy=y+214+140;
 var head=function(v){T(v,R,yy,{w:800,s:38,c:P.gold2});x.fillStyle=P.line;x.fillRect(M,yy+26,W-2*M,2);yy+=104};
 var line=function(v){T(fit(v,W-2*M,33),R,yy,{s:33,c:P.txt});yy+=72};
 var bullet=function(v){T('\u2022',R,yy,{s:33,c:P.gold});T(fit(v,W-2*M-42,33),R-42,yy,{s:33,c:P.txt});yy+=72};
 head('التفاصيل');
 line('🔥 أكتر عضلة اشتغلت: '+(d.muscle?d.muscle[0]+' ('+d.muscle[1]+' جولة)':'—'));
 line('🏆 أعلى وزن: '+(d.heavy&&d.heavy.top?d.heavy.top+' كجم — '+d.heavy.n:'—'));
 if(d.cmp)line(d.cmp);
 yy+=26;
 if(d.prs&&d.prs.length){
  head('⭐ أرقام قياسية');
  var room=Math.max(1,Math.floor((H-290-yy)/72)),list=d.prs.slice(0,Math.min(8,room));
  if(d.prs.length>list.length&&list.length>1){list=d.prs.slice(0,list.length-1)}
  list.forEach(function(v){bullet(v)});
  if(d.prs.length>list.length)bullet('و'+(d.prs.length-list.length)+' غيرهم');
 }
 x.fillStyle=P.line;x.fillRect(M,H-250,W-2*M,2);
 T('الأرقام دي من سجل التمارين اللي المتدرب سجله على التطبيق.',R,H-186,{s:28,c:P.muted});
 T('كمّل كده!',R,H-118,{s:36,c:P.txt});
 T('— الكابتن ششتاوي',M,H-118,{a:'left',w:700,s:38,c:P.gold2});
 T('Coach Shshtawy • مبني على الأداء المسجل',W/2,H-52,{a:'center',s:24,c:P.muted});
 return cv;
}
function weekPdfKey(){return S.c+'|'+S.ws+'|'+weekPal().bg}
function weekPdfFile(){
 var cv=weekCanvas();if(!cv)return null;
 var du=cv.toDataURL('image/jpeg',0.9);
 var blob=pdfBlob(pdfB64(du.slice(du.indexOf(',')+1)),cv.width,cv.height);
 var nm='coach-weekly-'+(S.wpdf&&S.wpdf.week?S.wpdf.week:'report')+'.pdf';
 try{return new File([blob],nm,{type:'application/pdf'})}catch(e){return blob}
}
function weekPdfWarm(){
 try{document.fonts&&document.fonts.load('700 40px Cairo')}catch(e){}
 if(!S.wpdf)return;
 if(S.pdfCache&&S.pdfCache.k===weekPdfKey())return;
 try{var f=weekPdfFile();if(f)S.pdfCache={k:weekPdfKey(),f:f}}catch(e){}
}
function weekPdfSave(f,msg){
 try{
  var u=URL.createObjectURL(f),a=document.createElement('a');
  a.href=u;a.download=f.name||'coach-weekly.pdf';document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},5000);
 }catch(e){}
 (window.toast||function(m){alert(m)})(msg);
}
function weekPdfSend(){
 var f=(S.pdfCache&&S.pdfCache.k===weekPdfKey())?S.pdfCache.f:weekPdfFile();
 if(!f){alert('مفيش بيانات للأسبوع ده');return}
 var can=false;
 try{can=!!(navigator.canShare&&navigator.share&&navigator.canShare({files:[f]}))}catch(e){can=false}
 if(!can){weekPdfSave(f,'الشير مش متاح هنا — نزّلت الملف: '+(f.name||'coach-weekly.pdf')+' — ابعته من واتساب');return}
 try{
  var pr=navigator.share({files:[f],title:'ملخص الأسبوع'});
  if(pr&&pr.catch)pr.catch(function(err){
   if(err&&err.name==='AbortError')return;
   weekPdfSave(f,'الشير مفتحش — نزّلت الملف: '+(f.name||'coach-weekly.pdf')+' — ابعته من واتساب');
  });
 }catch(e){weekPdfSave(f,'الشير مفتحش — نزّلت الملف: '+(f.name||'coach-weekly.pdf')+' — ابعته من واتساب')}
}
function weights(){
 const logs=get('csh_logs_v1').filter(l=>l.clientId===S.c&&l.exercise&&/^\d{4}-\d\d-\d\d$/.test(l.date)).sort((a,b)=>a.date.localeCompare(b.date));
 if(!logs.length)return panel('الأوزان','<div class="empty">لسه مفيش أوزان متسجلة للمتدرب ده.</div>');
 const first=day(logs[0].date),W={};
 logs.forEach(l=>{const n=Math.floor((day(l.date)-first)/7)+1;(W[n]=W[n]||[]).push(l)});
 const ws=Object.keys(W).map(Number),name=n=>'أسبوع '+n;
 if(!W[S.w])S.w=ws[ws.length-1];
 if(!W[S.b])S.b=ws[ws.length-1];
 if(!W[S.a])S.a=ws[ws.length-2]||ws[0];
 const D={};W[S.w].forEach(l=>(D[l.date]=D[l.date]||[]).push(l));
 const days=Object.keys(D).map((d,i)=>{const m=[...new Set(D[d].map(muscle).filter(Boolean))].join(' + ');
  return '<details style="margin:8px 0"'+(i?'':' open')+'><summary><b>اليوم '+(i+1)+(m?' — '+E(m):'')+'</b> <span class="muted">'+d+'</span></summary>'+D[d].map(l=>'<div style="padding:6px 0;border-bottom:1px solid #8883">'+E(l.exercise)+'<div class="muted" dir="auto">'+E(sets(l))+'</div></div>').join('')+'</details>'}).join('');
 const top=n=>{const o={};W[n].forEach(l=>{const w=Number(l.weight)||0,r=Number(l.reps)||0,p=o[l.exercise];if(!p||w>p.w||(w===p.w&&r>p.r))o[l.exercise]={w,r}});return o};
 const A=top(S.a),B=top(S.b),both=Object.keys(B).filter(k=>A[k]);
 const cmp=both.map(k=>'<div style="padding:7px 0;border-bottom:1px solid #8883">'+E(k)+'<div>'+A[k].w+'×'+A[k].r+' ← '+B[k].w+'×'+B[k].r+' • وزن: '+diff(A[k].w,B[k].w)+' • عدّات: '+diff(A[k].r,B[k].r)+'</div></div>').join('')||'<div class="empty">مفيش تمارين مشتركة بين الأسبوعين.</div>';
 return panel('الأوزان',row(sel('w',ws,name))+days)+panel('مقارنة أسبوعين (أعلى وزن)',row(sel('a',ws,name)+sel('b',ws,name))+cmp);
}
function photos(){
 const ps=get('csh_progress_photos_v1').filter(p=>p.clientId===S.c&&p.data).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 if(!ps.length)return panel('صور قبل وبعد','<div class="empty">مفيش صور لسه.</div>');
 const ids=ps.map((p,i)=>i),name=i=>ps[i].date+' • '+(ps[i].label||'صورة');
 if(S.p===null||!ps[S.p])S.p=0;
 if(S.q===null||!ps[S.q]){S.q=ps.length-1;for(let i=ps.length-1;i>0;i--)if(ps[i].label===ps[0].label){S.q=i;break}}
 const fig=(i,t)=>'<figure style="flex:1;margin:0;min-width:0"><img src="'+E(ps[i].data)+'" alt="'+t+'" style="width:100%;border-radius:10px"><figcaption>'+t+' • '+E(ps[i].date)+'</figcaption></figure>';
 return panel('صور قبل وبعد',row(sel('p',ids,name)+sel('q',ids,name))+row(fig(S.p,'قبل')+fig(S.q,'بعد'))+'<button class="btn" id="tpCard">اعمل كارت قبل وبعد</button>');
}
function body(){
 const ms=get('csh_measurements_v1').filter(m=>m.clientId===S.c&&m.date).sort((a,b)=>a.date.localeCompare(b.date));
 const h=[['weight','الوزن (كجم)'],['waist','الوسط'],['chest','الصدر'],['arm','الدراع'],['thigh','الفخذ']].map(([k,t])=>{
  const v=ms.filter(m=>Number(m[k])>0).map(m=>Number(m[k]));if(!v.length)return'';
  let g='';if(v.length>1){const lo=Math.min(...v),r=Math.max(...v)-lo||1;g='<svg viewBox="0 0 300 60" style="width:100%" fill="none" stroke="#d4a443" stroke-width="2"><polyline points="'+v.map((x,i)=>(i*296/(v.length-1)+2)+','+(55-(x-lo)*50/r)).join(' ')+'"/></svg>'}
  return '<div style="margin:8px 0">'+t+': '+v[0]+' ← '+v[v.length-1]+' • '+diff(v[0],v[v.length-1])+(k==='weight'?g:'')+'</div>'}).join('');
 return panel('وزن الجسم والمقاسات',h||'<div class="empty">مفيش قياسات لسه.</div>');
}
function overview(){
 const all=get('csh_logs_v1'),now=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
 const rows=get('csh_clients_v1').map(c=>{
  const l=all.filter(x=>x.clientId===c.id&&x.exercise&&x.date);
  if(!l.length)return{c,r:1,t:'⚪ لسه ما سجلش'};
  const age=now-Math.max(...l.map(x=>day(x.date)));
  if(age>=7)return{c,r:0,t:'🔴 بطّل يسجل من '+age+' يوم'};
  const top=(a,b)=>{const o={};l.forEach(x=>{const d=now-day(x.date);if(d>=a&&d<b)o[x.exercise]=Math.max(o[x.exercise]||0,Number(x.weight)||0)});return o};
  const n=top(0,7),p=top(7,14),k=Object.keys(n).filter(e=>e in p),up=k.filter(e=>n[e]>p[e]).length,dn=k.filter(e=>n[e]<p[e]).length;
  if(!k.length)return{c,r:4,t:'⚪ مفيش مقارنة لسه'};
  return up>dn?{c,r:5,t:'🟢 بيزيد ('+up+' تمرين)'}:dn>up?{c,r:2,t:'🟠 أوزانه نازلة ('+dn+' تمرين)'}:{c,r:3,t:'🟡 ثابت'};
 }).sort((a,b)=>a.r-b.r);
 return rows.map(x=>'<button type="button" class="btn" data-go="'+E(x.c.id)+'" style="display:flex;justify-content:space-between;gap:8px;width:100%;margin:4px 0"><span>'+E(x.c.name)+'</span><span>'+x.t+'</span></button>').join('');
}
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
async function card(){
 const ps=get('csh_progress_photos_v1').filter(p=>p.clientId===S.c&&p.data).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const a=ps[S.p],b=ps[S.q];if(!a||!b||a===b)return alert('اختار صورتين مختلفتين');
 if(!confirm('المتدرب موافق إن صوره تتنشر؟'))return;
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const g=cv.getContext('2d');
 g.fillStyle='#0d1526';g.fillRect(0,0,1080,1350);g.textAlign='center';g.direction='rtl';
 const txt=(t,y,size,col,x)=>{g.fillStyle=col||'#fff';g.font='bold '+size+'px sans-serif';g.fillText(t,x||540,y)};
 txt('COACH SHSHTAWY',90,54,'#d4a443');
 for(const [p,x,t] of [[a,30,'قبل'],[b,550,'بعد']]){
  const i=await img(p.data),k=Math.min(500/i.width,800/i.height),w=i.width*k,h=i.height*k;
  g.drawImage(i,x+(500-w)/2,140+(800-h)/2,w,h);txt(t+' • '+p.date,990,34,'#d4a443',x+250);
 }
 const inRange=x=>x.clientId===S.c&&x.date>=a.date&&x.date<=b.date;
 const w=get('csh_measurements_v1').filter(m=>inRange(m)&&Number(m.weight)>0).sort((x,y)=>x.date.localeCompare(y.date));
 if(w.length>1)txt('وزن الجسم: من '+w[0].weight+' إلى '+w[w.length-1].weight+' كجم',1070,40);
 const ex={};get('csh_logs_v1').filter(l=>inRange(l)&&Number(l.weight)>0).sort((x,y)=>x.date.localeCompare(y.date)).forEach(l=>{const o=ex[l.exercise]||(ex[l.exercise]={f:+l.weight,l:+l.weight});o.l=+l.weight});
 Object.entries(ex).filter(e=>e[1].l>e[1].f).sort((x,y)=>(y[1].l-y[1].f)-(x[1].l-x[1].f)).slice(0,3).forEach(([n,o],i)=>txt(n+': من '+o.f+' إلى '+o.l+' كجم',1140+i*60,34));
 cv.toBlob(async blob=>{
  const f=new File([blob],'progress.png',{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
  const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=f.name;l.click();
 },'image/png');
}
const FB='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const linkOf=()=>{try{return JSON.parse(localStorage.getItem('csh_online_links_v1'))[S.c].tid}catch(e){return''}};
async function fire(){const a=await import(FB+'app.js'),f=await import(FB+'firestore.js'),app=a.getApps()[0];if(!app)throw new Error('الاتصال لسه ما فتحش');return{f,ref:f.doc(f.getFirestore(app),'trainees',linkOf())}}
function trialPanel(){
 if(!linkOf())return panel('التجربة المجانية','<div class="empty">اعمل لينك للمتدرب وابعته الأول.</div>');
 return panel('التجربة المجانية','<p class="muted">٣ حصص تمرين خلال أسبوع، وبعدها اللينك يقفل.</p><div id="tpTrial" class="muted">بحمّل الحالة…</div><button class="btn" data-trial="start">ابدأ تجربة</button> <button class="btn" data-trial="stop">اشترك (فك القفل)</button>');
}
async function trialState(){
 const el=()=>$('tpTrial');if(!el())return;
 try{const {f,ref}=await fire(),d=(await f.getDoc(ref)).data()||{};el().textContent=d.trialEnds?'تجربة لحد '+new Date(d.trialEnds).toLocaleDateString('ar-EG-u-nu-latn'):'مفيش تجربة شغالة'}
 catch(e){el().textContent='تعذر قراءة الحالة، تأكد من النت'}
}
async function setTrial(on){
 if(!confirm(on?'تبدأ تجربة للمتدرب ده؟':'تفك قفل التجربة؟'))return;
 try{const {f,ref}=await fire(),now=Date.now();
  await f.updateDoc(ref,on?{trialStart:now,trialEnds:now+7*864e5,trialSessions:3}:{trialStart:f.deleteField(),trialEnds:f.deleteField(),trialSessions:f.deleteField()});trialState()}
 catch(e){alert('ما اتحفظش: '+e.message)}
}
function render(){
 const cl=get('csh_clients_v1');
 if(!cl.some(c=>c.id===S.c))S.c=cl.length?cl[0].id:'';
 $('tpClient').innerHTML=cl.map(c=>'<option value="'+E(c.id)+'"'+(c.id===S.c?' selected':'')+'>'+E(c.name)+'</option>').join('');
 $('tpBody').innerHTML=S.c?panel('كل المتدربين',overview())+trialPanel()+weekSum()+weights()+photos()+body()+panel('الحمل والاقتراحات','<p class="muted">المخطط مقابل المنفذ، قفزة الحجم، الراحة، اقتراحات النظام، وتقرير الصورة.</p><button class="btn" id="tpLoad">افتحهم للمتدرب ده</button>'):'<div class="empty">ضيف متدرب الأول.</div>';
 trialState();syncNow();
 setTimeout(weekPdfWarm,400);
}
const lastPull={};
function syncNow(){const c=S.c;if(!c||!window.cshPullClient||Date.now()-(lastPull[c]||0)<30000)return;lastPull[c]=Date.now();
 Promise.resolve(window.cshPullClient(c)).then(n=>{if(n>0&&S.c===c&&!sec.classList.contains('hidden'))render()}).catch(()=>{})}
sec.addEventListener('change',e=>{const t=e.target;
 if(t.id==='tpClient'){Object.assign(S,{c:t.value,w:0,a:0,b:0,p:null,q:null});render()}
 else if(t.dataset.ws!==undefined){S.ws=t.value;render()}
 else if(t.dataset.k){S[t.dataset.k]=Number(t.value);render()}});
sec.addEventListener('click',e=>{
 if(e.target.dataset.wpdf){weekPdfSend();return}
 if(e.target.dataset.wsend){let pm={};try{pm=JSON.parse(localStorage.getItem('csh_phones_v1')||'{}')||{}}catch(x){}const c=get('csh_clients_v1').find(x=>x.id===S.c)||{},p=String(c.phone||pm[S.c]||'').replace(/[^\d]/g,'');if(!p){alert('مفيش رقم واتساب — ضيفه من تعديل ملف المتدرب');return}window.open('https://wa.me/'+p+'?text='+encodeURIComponent(S.wmsg||''),'_blank','noopener');return}
 const tr=e.target.dataset.trial;if(tr){setTrial(tr==='start');return}
 const g=e.target.closest('[data-go]');if(g){Object.assign(S,{c:g.dataset.go,w:0,a:0,b:0,p:null,q:null});render();return}
 if(e.target.id==='tpCard'){card().catch(()=>alert('تعذر عمل الكارت'));return}
 if(e.target.id!=='tpLoad')return;window.go('loadmgmt');
 setTimeout(()=>{const s=$('lmClient');if(s){s.value=S.c;s.dispatchEvent(new Event('change',{bubbles:true}))}},150)});
/* ارسم كل ما الصفحة تظهر، مهما كان الزرار اللي فتحها (زي قايمة المزيد) */
new MutationObserver(()=>{const open=!sec.classList.contains('hidden');if(open&&!S.open)render();S.open=open}).observe(sec,{attributes:true,attributeFilter:['class']});
/* ارسم من أول التحميل، ولو حصل غلط اظهره على الشاشة */
const draw=render;render=()=>{try{draw()}catch(e){$('tpBody').innerHTML='<div class="empty">خطأ: '+E(e.message)+'</div>'}};
render();
})();
