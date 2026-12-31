/* قبل / بعد: صورة واحدة فيها أول وآخر صور التقدم جنب بعض بالتواريخ وفرق الوزن — جاهزة للتحميل والإرسال */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
function clients(){var a=jget('csh_clients_v1',[]);return Array.isArray(a)?a:[]}
function photos(cid){
  var a=jget('csh_progress_photos_v1',[]);
  return (Array.isArray(a)?a:[]).filter(function(p){return p&&String(p.clientId)===String(cid)&&typeof p.data==='string'&&p.data.length>50})
    .sort(function(x,y){return String(x.date||'').localeCompare(String(y.date||''))});
}
function measures(cid){
  var a=jget('csh_measurements_v1',[]);
  return (Array.isArray(a)?a:[]).filter(function(m){return m&&String(m.clientId)===String(cid)&&Number(m.weight)>0})
    .sort(function(x,y){return String(x.date||'').localeCompare(String(y.date||''))});
}
function clientOf(cid){return clients().filter(function(c){return String(c.id)===String(cid)})[0]||null}
function fmtDate(d){return d?String(d).slice(0,10):''}

var S={cid:'',picked:[],img:null};

function modalHTML(cid){
  var c=clientOf(cid)||{name:'متدرب'};
  var ps=photos(cid);
  var rows=ps.map(function(p,i){
    return '<label style="display:flex;gap:8px;align-items:center;border:1px solid var(--line,#e6d8c3);border-radius:10px;padding:6px;margin:6px 0;cursor:pointer">'
      +'<input type="checkbox" data-bapick="'+i+'" style="width:18px;height:18px;accent-color:#d4a443">'
      +'<img src="'+esc(p.data)+'" alt="" style="width:44px;height:58px;object-fit:cover;border-radius:8px">'
      +'<span style="font-size:13px">'+esc(fmtDate(p.date))+(p.label?' · '+esc(p.label):'')+(p.weight?' · '+esc(p.weight)+' كجم':'')+'</span>'
      +'</label>';
  }).join('');
  return '<div class="cshba-ov" id="cshBaOv" style="position:fixed;inset:0;background:#000b;z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:14px;overflow:auto">'
    +'<div style="background:var(--panel,#fff8ea);border:1px solid var(--line,#e6d8c3);border-radius:18px;padding:14px;width:100%;max-width:640px">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
    +'<h3 style="margin:0;font-size:18px">🖼 قبل / بعد — '+esc(c.name)+'</h3>'
    +'<button class="btn" type="button" data-baclose="1" style="padding:4px 10px">×</button></div>'
    +'<div class="muted" style="font-size:12.5px;margin:6px 0 8px">اختار من 2 لـ 4 صور — أول صورة في الشمال وآخر صورة في اليمين، والتواريخ وفرق الوزن بيتكتبوا لوحدهم.</div>'
    +(ps.length?'<div style="max-height:220px;overflow:auto">'+rows+'</div>':'<div class="empty">مفيش صور تقدم محفوظة للمتدرب ده.</div>')
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
    +'<button class="btn primary" type="button" id="cshBaMake">اعمل الصورة</button>'
    +'<button class="btn" type="button" id="cshBaAll">أول وآخر صورة</button></div>'
    +'<div id="cshBaPrev" style="margin-top:12px"></div>'
    +'</div></div>';
}

function open(cid){
  cid=cid||window.activeProfileClientId||(document.getElementById('profileClient')||{}).value||'';
  if(!cid)return say('اختار متدرب الأول');
  S={cid:cid,picked:[],img:null};
  var old=$('cshBaOv');if(old)old.remove();
  var d=document.createElement('div');d.innerHTML=modalHTML(cid);
  document.body.appendChild(d.firstChild);
  var ov=$('cshBaOv');
  ov.addEventListener('click',function(e){
    if(e.target.closest('[data-baclose]')){ov.remove();return}
    if(e.target.id==='cshBaAll'){
      var ps=photos(cid);
      if(ps.length<2)return say('محتاج صورتين على الأقل');
      /* نفس الوضعية: أكتر وضعية فيها صور، وأول وآخر صورة فيها */
      var byLabel={};
      ps.forEach(function(p,i){var k=String(p.label||'بدون');(byLabel[k]=byLabel[k]||[]).push(i)});
      var best=null;
      Object.keys(byLabel).forEach(function(k){var arr=byLabel[k];if(arr.length>=2&&(!best||arr.length>best.length))best=arr});
      var aIdx=0,bIdx=ps.length-1;
      if(best){aIdx=best[0];bIdx=best[best.length-1]}
      ov.querySelectorAll('[data-bapick]').forEach(function(x){x.checked=false});
      var a=ov.querySelector('[data-bapick="'+aIdx+'"]'),b=ov.querySelector('[data-bapick="'+bIdx+'"]');
      if(a)a.checked=true;if(b)b.checked=true;
      return;
    }
    if(e.target.id==='cshBaMake'){make(ov);return}
  });
}

function pickedFrom(ov){
  var ps=photos(S.cid),out=[];
  ov.querySelectorAll('[data-bapick]').forEach(function(x){if(x.checked)out.push(ps[Number(x.getAttribute('data-bapick'))])});
  return out.slice(0,4);
}

function loadImg(src){
  return new Promise(function(res,rej){var i=new Image();i.crossOrigin='anonymous';i.onload=function(){res(i)};i.onerror=rej;i.src=src});
}

async function make(ov){
  var sel=pickedFrom(ov);
  if(sel.length<2)return say('اختار صورتين على الأقل');
  var prev=$('cshBaPrev');
  prev.innerHTML='<div class="muted" style="font-size:13px">بجهّز الصورة…</div>';
  try{
    var c=clientOf(S.cid)||{name:'متدرب'};
    var W=1080,pad=36,head=170,foot=110,gap=18;
    var cw=Math.floor((W-pad*2-gap*(sel.length-1))/sel.length),ch=Math.floor(cw*4/3);
    var H=head+ch+86+70+foot;
    var cv=document.createElement('canvas');cv.width=W;cv.height=H;
    var x=cv.getContext('2d');
    var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1a1206');g.addColorStop(1,'#2d1d0a');
    x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='#d4a443';x.lineWidth=6;x.strokeRect(14,14,W-28,H-28);
    /* الهوية */
    try{
      var logo=await loadImg('../assets/logo/logo-mark.png');
      x.drawImage(logo,pad,34,92,92);
    }catch(e){}
    x.direction='rtl';x.textAlign='right';x.fillStyle='#f3d38a';
    x.font='800 40px Cairo, Tahoma, sans-serif';x.fillText('قبل / بعد',W-pad,74);
    x.fillStyle='#e8e0d0';x.font='600 26px Cairo, Tahoma, sans-serif';
    x.fillText(String(c.name||'متدرب'),W-pad,116);
    x.fillStyle='#b9a98c';x.font='500 22px Cairo, Tahoma, sans-serif';
    x.fillText('COACH SHSHTAWY',W-pad,150);
    /* الصور */
    var imgs=[];
    for(var i=0;i<sel.length;i++){try{imgs.push(await loadImg(sel[i].data))}catch(e){imgs.push(null)}}
    for(var j=0;j<sel.length;j++){
      var px=pad+j*(cw+gap),py=head;
      x.save();x.beginPath();
      var r=18;x.moveTo(px+r,py);x.lineTo(px+cw-r,py);x.quadraticCurveTo(px+cw,py,px+cw,py+r);
      x.lineTo(px+cw,py+ch-r);x.quadraticCurveTo(px+cw,py+ch,px+cw-r,py+ch);
      x.lineTo(px+r,py+ch);x.quadraticCurveTo(px,py+ch,px,py+ch-r);
      x.lineTo(px,py+r);x.quadraticCurveTo(px,py,px+r,py);x.closePath();x.clip();
      x.fillStyle='#0e0a04';x.fillRect(px,py,cw,ch);
      var im=imgs[j];
      if(im){
        var s=Math.max(cw/im.width,ch/im.height),dw=im.width*s,dh=im.height*s;
        x.drawImage(im,px+(cw-dw)/2,py+(ch-dh)/2,dw,dh);
      }
      x.restore();
      x.direction='rtl';x.textAlign='center';x.fillStyle='#e9dfcc';x.font='600 22px Cairo, Tahoma, sans-serif';
      x.fillText(fmtDate(sel[j].date)||'',px+cw/2,py+ch+34);
      x.fillStyle='#8d7d63';x.font='600 20px Cairo, Tahoma, sans-serif';
      var tag=(j===0?'البداية':(j===sel.length-1?'آخر صورة':('صورة '+(j+1))));
      x.fillText(tag,px+cw/2,py+ch+64);
    }
    /* فرق الوزن */
    var ms=measures(S.cid);
    var first=sel[0].date,last=sel[sel.length-1].date;
    var inRange=ms.filter(function(m){var d=String(m.date||'').slice(0,10);return (!first||d>=first)&&(!last||d<=last)});
    var w1=inRange.length?Number(inRange[0].weight):null,w2=inRange.length?Number(inRange[inRange.length-1].weight):null;
    var line='';
    if(w1&&w2&&inRange.length>1){
      var diff=Math.round((w2-w1)*10)/10;
      line='الوزن: '+w1+' ← '+w2+' كجم ('+(diff>0?'+':'')+diff+' كجم)';
    }else{
      var days=Math.round((new Date(last)-new Date(first))/864e5);
      line=isFinite(days)&&days>0?(days+' يوم بين الصورتين'):'';
    }
    if(line){x.direction='rtl';x.textAlign='center';x.fillStyle='#f3d38a';x.font='700 28px Cairo, Tahoma, sans-serif';x.fillText(line,W/2,head+ch+120)}
    var labels={};sel.forEach(function(p){labels[String(p.label||'')]=1});
    if(Object.keys(labels).length>1){x.direction='rtl';x.textAlign='center';x.fillStyle='#c9a26a';x.font='600 20px Cairo, Tahoma, sans-serif';x.fillText('ملاحظة: الصور بوضعيات مختلفة — للمقارنة الأدق اختار نفس الوضعية',W/2,head+ch+158)}
    x.fillStyle='#8d7d63';x.font='500 20px Cairo, Tahoma, sans-serif';
    x.fillText('coach-shshtawy.pages.dev',W/2,H-40);
    S.img=cv;
    var url=cv.toDataURL('image/png');
    prev.innerHTML='<img src="'+url+'" alt="قبل وبعد" style="width:100%;border-radius:14px;border:1px solid var(--line,#e6d8c3)">'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
      +'<button class="btn primary" type="button" id="cshBaDl">⬇️ تحميل الصورة</button>'
      +'<button class="btn" type="button" id="cshBaWa">💬 ابعتها واتساب</button></div>';
    $('cshBaDl').onclick=function(){
      var a=document.createElement('a');a.href=url;a.download='قبل-بعد-'+(c.name||'متدرب')+'.png';document.body.appendChild(a);a.click();a.remove();
      say('اتحملت الصورة');
    };
    $('cshBaWa').onclick=function(){
      var a=document.createElement('a');a.href=url;a.download='قبل-بعد-'+(c.name||'متدرب')+'.png';document.body.appendChild(a);a.click();a.remove();
      var ph=String((c.phone||c.whatsapp||c.contact||'')).replace(/[^\d]/g,'');
      if(ph){if(/^01\d{9}$/.test(ph))ph='2'+ph;window.open('https://wa.me/'+ph,'_blank','noopener')}
      else say('الرقم ناقص في ملف المتدرب — الصورة اتحملت وابعتلها بنفسك');
    };
  }catch(e){
    prev.innerHTML='<div class="empty">تعذر تجهيز الصورة — جرّب تاني.</div>';
    try{console.warn('before-after',e)}catch(_){}
  }
}

/* زرار في ملف المتدرب (جوه صف الأزرار الثابت بتاع الصفحة) */
function inject(){
  if($('cshBaBtn'))return;
  var host=document.querySelector('#page-client-profile .panel .actions')||document.querySelector('#page-client-profile .actions');
  if(!host)return;
  var b=document.createElement('button');
  b.type='button';b.className='btn primary';b.id='cshBaBtn';b.textContent='🖼 قبل/بعد';
  b.onclick=function(){open(window.activeProfileClientId)};
  host.appendChild(b);
}
setInterval(function(){try{inject()}catch(e){}},3000);
setTimeout(function(){try{inject()}catch(e){}},1500);
window.CSH_BA={open:open,photos:photos};
})();
