/* التقرير الأسبوعي: كل متدرب — التزامه بالأسبوع، وزنه، واشتراكه، مع رسالة جاهزة تتبعتله.
   الأرقام بتيجي من الخطة اللي تطبيق المتدرب بيرفعها للعامل (أيام التمرين من سجله في السحابة
   + تغيّر الوزن من قياساته)، وبتتقري بتوكن الكابتن من /coach/plans.
   ومفيش إرسال تلقائي من هنا: الكابتن هو اللي يدوس «إشعار» أو «واتساب». */
(function(){
'use strict';
var W='https://csh-push.cshcoach.workers.dev';
var $=function(id){return document.getElementById(id)};
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
var LRM='\u200E';
function ar(n){return LRM+Number(n||0).toLocaleString('en-US')}
function first(n){return String(n||'').trim().split(/\s+/)[0]||''}
function clients(){
  try{ if(typeof window.loadClients==='function'){var a=window.loadClients();if(Array.isArray(a))return a} }catch(e){}
  var b=jget('csh_clients_v1',[]);return Array.isArray(b)?b:[];
}
function links(){return jget('csh_online_links_v1',{})||{}}
function plans(){try{return (window.CSH_ABSENT&&window.CSH_ABSENT.planMap())||{}}catch(e){return {}}}
function fsMap(){try{return (window.CSH_ABSENT&&window.CSH_ABSENT.fsMap())||{}}catch(e){return {}}}
function fsAt(){try{return (window.CSH_ABSENT&&window.CSH_ABSENT.fsAt())||0}catch(e){return 0}}
function plansAt(){try{return (window.CSH_ABSENT&&window.CSH_ABSENT.plansAt())||0}catch(e){return 0}}
function coachToken(){
  return new Promise(function(res){
    var S=window.__cshS;
    if(!S||!S.auth||!S.auth.currentUser)return res('');
    try{S.auth.currentUser.getIdToken().then(function(t){res(t||'')},function(){res('')})}catch(e){res('')}
  });
}
function daysFromYmd(s){
  s=String(s||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;
  var t=new Date();t.setHours(12,0,0,0);
  var d=new Date(s+'T12:00:00');if(isNaN(d.getTime()))return null;
  /* موجب = التاريخ لسه جاي، سالب = عدّى */
  return Math.round((d-t)/864e5);
}
function weekStartYmd(){
  var p;
  try{
    var f=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'});
    var o={};f.formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});
    p=[o.year,o.month,o.day];
  }catch(e){var d=new Date();p=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')]}
  var u=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
  u.setUTCDate(u.getUTCDate()-((u.getUTCDay()+1)%7));
  return u.toISOString().slice(0,10);
}
function collect(){
  var L=links(),P=plans(),FS=fsMap(),rows=[],unlinked=0,nodata=0,stale=0,wsNow=weekStartYmd();
  clients().forEach(function(c){
    if(!c||!c.id||c.deleted||c.archived)return;
    var link=L[c.id]||{};
    if(!link.tid){unlinked++;return}
    var p=P[link.tid], f=FS[link.tid];
    /* السحابة أولاً: بتدي أيام التمرين الحقيقية الأسبوع ده حتى لو التطبيق ماتفتحش من أيام */
    if(f&&(f.planned>0||f.done>0||f.lastLog)){
      rows.push({id:c.id,name:c.name||f.name||'متدرب',tid:link.tid,phone:phoneOf(c),
        done:Number(f.done)||0,planned:Number(f.planned)||0,
        dw:(f.dw===null||f.dw===undefined||!isFinite(Number(f.dw)))?null:Number(f.dw),
        wnow:(f.wnow===null||f.wnow===undefined||!isFinite(Number(f.wnow)))?null:Number(f.wnow),
        end:f.end||(p&&p.end)||c.membershipEnd||'',ready:true,src:'fs'});
      return;
    }
    if(!p){nodata++;rows.push({id:c.id,name:c.name||'متدرب',tid:link.tid,phone:phoneOf(c),
      done:null,planned:null,dw:null,wnow:null,end:c.membershipEnd||'',ready:false});return}
    var w=p.week||{};
    /* الأسبوع اللي في الخطة بيتحسب من جهاز المتدرب — لو قديم يبقى مفتحش التطبيق الأسبوع ده */
    if(w.ws && String(w.ws)!==wsNow){
      stale++;
      rows.push({id:c.id,name:c.name||p.name||'متدرب',tid:link.tid,phone:phoneOf(c),
        done:null,planned:null,dw:null,wnow:null,end:p.end||c.membershipEnd||'',ready:false,stale:true});
      return;
    }
    rows.push({id:c.id,name:c.name||p.name||'متدرب',tid:link.tid,phone:phoneOf(c),
      done:Number(w.done)||0,planned:Number(w.planned)||0,
      dw:(w.dw===null||w.dw===undefined||!isFinite(Number(w.dw)))?null:Number(w.dw),
      wnow:(w.wnow===null||w.wnow===undefined||!isFinite(Number(w.wnow)))?null:Number(w.wnow),
      end:p.end||c.membershipEnd||'',ready:true});
  });
  var known=rows.filter(function(r){return r.ready&&r.planned>0});
  var avg=known.length?Math.round(known.reduce(function(s,r){return s+Math.min(100,Math.round(r.done/r.planned*100))},0)/known.length):0;
  rows.sort(function(a,b){
    var av=a.ready?(a.planned?Math.min(100,a.done/a.planned*100):a.done*10):-1;
    var bv=b.ready?(b.planned?Math.min(100,b.done/b.planned*100):b.done*10):-1;
    return av-bv;
  });
  return {
    rows:rows, unlinked:unlinked, nodata:nodata, stale:stale, avg:avg, known:known.length, ws:wsNow, at:plansAt(),
    committed:known.filter(function(r){return r.done>=r.planned}),
    missed:rows.filter(function(r){return r.ready&&r.done===0}),
    ending:rows.filter(function(r){var d=daysFromYmd(r.end);return d!==null&&d>=0&&d<=7}),
    weighed:rows.filter(function(r){return r.dw!==null})
  };
}
function phoneOf(c){
  var p=(c&&(c.phone||c.whatsapp||c.contact||c.mobile||c.tel))||'';
  p=String(p).replace(/[^\d+]/g,'');
  if(p.indexOf('+')===0)return p.slice(1);
  if(p.indexOf('00')===0)return p.slice(2);
  if(/^01\d{9}$/.test(p))return '2'+p;
  return p.replace(/\D/g,'');
}
function reportMsg(r){
  var t='تقرير أسبوعك يا '+first(r.name)+' 👋\n';
  var done=Number(r.done)||0, planned=Number(r.planned)||0;
  t+= planned ? ('التمرين: '+done+' من '+planned+' حصص\n') : ('التمرين: '+done+' حصة\n');
  if(r.dw!==null){
    if(r.dw<0)t+='الوزن: نزلت '+Math.abs(r.dw)+' كجم'+(r.wnow?(' (بقيت '+r.wnow+' كجم)'):'')+'\n';
    else if(r.dw>0)t+='الوزن: زدت '+r.dw+' كجم'+(r.wnow?(' (بقيت '+r.wnow+' كجم)'):'')+'\n';
    else t+='الوزن: ثابت'+(r.wnow?(' ('+r.wnow+' كجم)'):'')+'\n';
  }else if(r.wnow){
    t+='الوزن: '+r.wnow+' كجم\n';
  }
  var d=daysFromYmd(r.end);
  if(d!==null&&d>=0&&d<=7)t+='اشتراكك باقي فيه '+d+' يوم\n';
  t+='كمّل كده 💪\n— كابتن ششتاوي';
  return t;
}
function pushTo(tid,title,body,btn){
  coachToken().then(function(tk){
    if(!tk)return say('سجّل دخول الكابتن الأول');
    var old=btn.textContent;btn.disabled=true;btn.textContent='بيبعت…';
    fetch(W+'/send',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tk},
      body:JSON.stringify({tid:tid,title:title,body:body})}).then(function(r){return r.json()}).then(function(j){
        btn.disabled=false;btn.textContent=old;
        if(j&&j.ok&&j.sent)say('اتبعت ✓ ('+j.sent+' جهاز)');
        else if(j&&j.ok)say('المتدرب ده مفيش جهاز مسجّل عنده إشعارات');
        else say('مقدرتش أبعت — جرّب تاني');
      }).catch(function(){btn.disabled=false;btn.textContent=old;say('النت وقع — جرّب تاني')});
  });
}
function rowHtml(r){
  if(!r.ready){
    var msg=r.stale?'لسه مافتحش التطبيق الأسبوع ده — ابعتله رسالة':'مفيش بيانات منه لسه — لازم يفتح تطبيقه مرة';
    return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;border:1px solid var(--line,#e6d8c3);border-radius:12px;padding:9px 11px;flex-wrap:wrap">'
     +'<div style="min-width:0"><b style="font-size:14.5px">'+esc(r.name)+'</b><div class="muted" style="font-size:12px;margin-top:2px">'+esc(msg)+'</div></div>'
     +(r.phone?'<button class="btn primary" data-wa="'+esc(r.id)+'" style="font-size:13px;padding:6px 12px">💬 واتساب</button>':'')
     +'</div>';
  }
  var pct=r.planned?Math.min(100,Math.round(r.done/r.planned*100)):null;
  var bits=[r.planned?(r.done+'/'+r.planned+' حصة'):(r.done+' حصة')];
  if(r.dw!==null)bits.push(r.dw<0?('نزل '+Math.abs(r.dw)+' كجم'):(r.dw>0?('زاد '+r.dw+' كجم'):'الوزن ثابت'));
  else if(r.wnow)bits.push('وزنه '+r.wnow+' كجم');
  var d=daysFromYmd(r.end);
  if(d!==null&&d>=0&&d<=7)bits.push('الاشتراك باقي '+d+' يوم');
  return '<div style="border:1px solid var(--line,#e6d8c3);border-radius:12px;padding:9px 11px">'
   +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">'
   +'<div style="min-width:0"><b style="font-size:14.5px">'+esc(r.name)+'</b>'
   +'<div class="muted" style="font-size:12px;margin-top:2px">'+esc(bits.join(' · '))+'</div></div>'
   +'<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'
   +(pct===null?'':'<span class="tag">'+ar(pct)+'%</span>')
   +(r.phone?'<button class="btn primary" data-wa="'+esc(r.id)+'" style="font-size:13px;padding:6px 12px">💬 واتساب</button>':'')
   +'<button class="btn" data-push="'+esc(r.id)+'" style="font-size:13px;padding:6px 12px">🔔 إشعار</button>'
   +'</div></div></div>';
}
function render(){
  var host=$('weeklyHost');if(!host)return;
  var o=collect();
  var card=function(t,n,sub){return '<div style="border:1px solid var(--line,#e6d8c3);border-radius:14px;padding:11px;text-align:center;flex:1;min-width:112px">'
   +'<div style="font-size:23px;font-weight:900">'+n+'</div><div style="font-size:12.5px;margin-top:2px">'+t+'</div>'
   +(sub?'<div class="muted" style="font-size:11px;margin-top:3px">'+sub+'</div>':'')+'</div>'};
  var at=Math.max(o.at,fsAt());
  var when=at?('آخر تحديث: '+new Date(at).toLocaleString('ar-EG-u-nu-latn',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})):'لسه مفيش تحديث — دوس «تحديث»';
  var html='<div class="panel">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<span class="tag">أسبوع '+esc(o.ws)+'</span><button class="btn" type="button" id="wrRefresh">تحديث</button></div>'
   +'<div class="muted" style="font-size:12px;margin:6px 0 10px">'+esc(when)+'</div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
   +card('نسبة الالتزام',ar(o.avg)+'%','من '+ar(o.known)+' متدرب ببرنامج')
   +card('التزموا',ar(o.committed.length),'كمّلوا حصصهم')
   +card('غابوا',ar(o.missed.length),'صفر تمرين')
   +card('اشتراك بيخلص',ar(o.ending.length),'خلال 7 أيام')
   +'</div>';
  if(!o.rows.length){
    html+='<div class="empty" style="margin-top:12px">مفيش متدربين مربوطين بالتطبيق لسه.</div>';
  }else{
    html+='<div style="display:flex;flex-direction:column;gap:7px;margin-top:12px">'+o.rows.map(rowHtml).join('')+'</div>';
  }
  var notes=[];
  if(o.unlinked)notes.push(ar(o.unlinked)+' متدرب مش مربوط بالتطبيق');
  if(o.stale)notes.push(ar(o.stale)+' مفتحوش التطبيق الأسبوع ده');
  if(o.nodata)notes.push(ar(o.nodata)+' مربوطين ولسه مفتحوش تطبيقهم');
  if(notes.length)html+='<div class="muted" style="font-size:12px;margin-top:10px">'+notes.join(' · ')+'</div>';
  html+='</div>';
  host.innerHTML=html;
  var rb=$('wrRefresh');if(rb)rb.onclick=refresh;
  host.onclick=function(e){
    var wa=e.target.closest?e.target.closest('[data-wa]'):null;
    var ps=e.target.closest?e.target.closest('[data-push]'):null;
    var o2=collect();
    if(wa){
      var r1=o2.rows.filter(function(x){return String(x.id)===String(wa.getAttribute('data-wa'))})[0];
      if(!r1)return;
      if(!r1.phone)return say('الرقم ناقص في ملف المتدرب');
      if(!r1.ready)r1={id:r1.id,name:r1.name,phone:r1.phone,tid:r1.tid,done:0,planned:0,dw:null,wnow:null,end:r1.end||''};
      window.open('https://wa.me/'+r1.phone+'?text='+encodeURIComponent(reportMsg(r1)),'_blank','noopener');
      return;
    }
    if(ps){
      var r2=o2.rows.filter(function(x){return String(x.id)===String(ps.getAttribute('data-push'))})[0];
      if(!r2||!r2.ready)return say('المتدرب ده لسه مفتحش تطبيقه');
      var body=reportMsg(r2).split('\n').slice(1).filter(function(x){return x&&x.indexOf('— كابتن')<0}).join(' · ').slice(0,200);
      pushTo(r2.tid,'تقرير أسبوعك',body||'افتح تطبيقك وشوف تقرير أسبوعك',ps);
    }
  };
}
function refresh(){
  var host=$('weeklyHost');
  if(host)host.innerHTML='<div class="panel"><div class="muted">بنجيب آخر تحديث من أجهزة المتدربين…</div></div>';
  var A=window.CSH_ABSENT||{};
  var jobs=[];
  jobs.push(A.pull?A.pull(true):Promise.resolve());
  jobs.push(A.pullFirestore?A.pullFirestore(true):Promise.resolve());
  Promise.all(jobs).then(function(){render()},function(){render()});
}
function addCss(){
  if($('cshWeeklyCss'))return;
  var st=document.createElement('style');st.id='cshWeeklyCss';
  st.textContent='#page-weekly .sectionhead{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}'
   +'#cshWeeklyCard h3{font-size:17px}';
  document.head.appendChild(st);
}
function ensurePage(){
  if($('page-weekly'))return;
  var main=document.querySelector('main')||document.body;
  var sec=document.createElement('section');sec.id='page-weekly';sec.className='hidden';
  sec.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0 10px">'
   +'<div><div style="font-size:11.5px;letter-spacing:.08em;opacity:.65">WEEKLY REPORT</div>'
   +'<h2 style="margin:2px 0 0;font-size:22px;line-height:1.5">التقرير الأسبوعي</h2></div></div>'
   +'<div id="weeklyHost"></div>';
  var ref=$('page-followup');
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(sec,ref.nextSibling);else main.appendChild(sec);
  var anchorBtn=document.querySelector('[data-page="home"]');
  var nav=anchorBtn&&anchorBtn.parentNode?anchorBtn.parentNode:document.querySelector('nav.nav');
  if(nav&&!document.querySelector('[data-page="weekly"]')){
    var b=document.createElement('button');b.type='button';b.setAttribute('data-page','weekly');b.textContent='التقرير الأسبوعي';
    b.onclick=function(){try{window.go('weekly')}catch(e){var s=$('page-weekly');if(s)s.classList.remove('hidden')}setTimeout(function(){refresh()},120)};
    nav.appendChild(b);
  }
}
function homeCard(){
  var home=$('page-home');if(!home)return;
  var o=collect();
  var box=$('cshWeeklyCard');
  var sig=JSON.stringify([o.avg,o.committed.length,o.missed.length,o.ending.length,o.ws,o.rows.length]);
  if(box&&box.dataset.sig===sig)return;
  if(!box){
    box=document.createElement('article');box.className='home-panel';box.id='cshWeeklyCard';
    var ref=$('cshNeeds')||$('cshAbsentCard');
    if(ref&&ref.parentNode)ref.parentNode.insertBefore(box,ref.nextSibling);
    else home.insertBefore(box,home.children[1]||null);
  }
  box.dataset.sig=sig;
  box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
   +'<h3 style="margin:0">📊 التقرير الأسبوعي</h3><span class="tag">أسبوع '+esc(o.ws)+'</span></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;font-size:13px">'
   +'<span class="tag">الالتزام '+ar(o.avg)+'%</span><span class="tag">التزموا '+ar(o.committed.length)+'</span>'
   +'<span class="tag">غابوا '+ar(o.missed.length)+'</span><span class="tag">اشتراك بيخلص '+ar(o.ending.length)+'</span></div>'
   +'<button class="btn primary" type="button" id="cshWeeklyOpen" style="margin-top:10px">افتح التقرير كامل</button>';
  var b=$('cshWeeklyOpen');
  if(b)b.onclick=function(){try{window.go('weekly')}catch(e){}setTimeout(refresh,150)};
}
function boot(){
  try{addCss();ensurePage();render();homeCard()}catch(e){console.warn('weekly',e)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setInterval(function(){try{homeCard()}catch(e){}},9000);
setInterval(function(){try{var p=$('page-weekly');if(p&&!p.classList.contains('hidden'))render()}catch(e){}},20000);
window.CSH_WEEKLY={collect:collect,render:render,refresh:refresh,reportMsg:reportMsg};
})();
