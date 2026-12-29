/* محتاجين انتباه: كل متدرب ماسجلش تمرين من ٤ أيام أو أكتر، مرتب بالأطول غياب، مع رسالة واتساب جاهزة */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function today(){var d=new Date();d.setHours(12,0,0,0);return d}
function daysSince(s){
  if(!s)return null;
  var d=new Date(String(s).length<=10?s+'T12:00:00':s);
  if(isNaN(d))return null;
  d.setHours(12,0,0,0);
  return Math.round((today()-d)/864e5);
}
function phoneOf(c){
  var p=(c&&(c.phone||c.whatsapp||c.contact||c.mobile||c.tel))||'';
  p=String(p).replace(/[^\d+]/g,'');
  if(p.indexOf('+')===0)return p.slice(1);
  if(p.indexOf('00')===0)return p.slice(2);
  if(/^01\d{9}$/.test(p))return '2'+p;         /* 01xxxxxxxxx → 201xxxxxxxxx */
  return p.replace(/\D/g,'');
}
function lastLogs(){
  var logs=jget('csh_logs_v1',[]),links=jget('csh_online_links_v1',{}),remote=jget('csh_needs_lastseen_v1',{});
  var by={};
  (Array.isArray(logs)?logs:[]).forEach(function(l){
    if(!l||!l.clientId||!l.date)return;
    var d=String(l.date);
    if(!by[l.clientId]||d>by[l.clientId])by[l.clientId]=d;
  });
  Object.keys(remote||{}).forEach(function(cid){
    var d=String(remote[cid]||'');if(!d)return;
    if(!by[cid]||d>by[cid])by[cid]=d;
  });
  return {by:by,links:links||{}};
}
function collect(){
  var cl=jget('csh_clients_v1',[]),L=lastLogs(),out=[];
  (Array.isArray(cl)?cl:[]).forEach(function(c){
    if(!c||!c.id)return;
    if(c.deleted||c.archived)return;
    var last=L.by[c.id]||'';
    var gap=daysSince(last);
    var link=L.links[c.id]||{};
    var row={id:c.id,name:c.name||'متدرب',phone:phoneOf(c),last:last,gap:gap,linked:!!(link&&link.tid)};
    if(gap===null){row.never=true;row.gap=null}
    if(row.never||gap>=4)out.push(row);
  });
  out.sort(function(a,b){
    var av=a.never?9999:a.gap,bv=b.never?9999:b.gap;
    return bv-av;
  });
  return out;
}
function msgFor(r){
  if(r.never)return 'أهلاً '+r.name+' 👋 لسه مسجلتش أول تمرين في التطبيق. لو محتاج أي مساعدة في التطبيق أو البرنامج أنا موجود.';
  return 'أهلاً '+r.name+' 👋 وحشتنا في الجيم — بقالك '+r.gap+' يوم من غير تسجيل. لو في حاجة موقفة تمرينك قوللي وأنا أظبط البرنامج معاك.';
}
function render(){
  var host=$('followupHost');if(!host)return;
  var rows=collect();
  var html='<div class="panel" id="cshAbsent"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
    +'<h3 style="margin:0">🚨 محتاجين انتباه</h3><span class="tag">'+rows.length+' متدرب</span></div>'
    +'<div class="muted" style="font-size:12.5px;margin:6px 0 10px">كل متدرب ماسجلش تمرين من ٤ أيام أو أكتر — الأطول غياب الأول. زرار «رسالة» بيفتح واتساب برسالة جاهزة باسمه.</div>';
  if(!rows.length){
    html+='<div class="empty">تمام 👌 مفيش حد غايب ٤ أيام أو أكتر.</div>';
  }else{
    html+='<div style="display:flex;flex-direction:column;gap:8px">';
    rows.forEach(function(r){
      var when=r.never?'مفيش تسجيل محفوظ على الجهاز':'آخر تسجيل: '+esc(r.last)+' · '+r.gap+' يوم';
      var badge=r.never?'<span class="tag">لسه مبدأش</span>':'<span class="tag">'+r.gap+' يوم غايب</span>';
      html+='<div class="absent-row" data-absent="'+esc(r.id)+'" style="border:1px solid var(--line,#e6d8c3);border-radius:12px;padding:10px 12px">'
        +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">'
        +'<div><b style="font-size:15px">'+esc(r.name)+'</b><div class="muted" style="font-size:12.5px;margin-top:3px">'+when+'</div></div>'
        +'<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+badge
        +(r.phone?'<button class="btn primary" data-wa="'+esc(r.id)+'" style="font-size:13px;padding:6px 12px">💬 رسالة</button>'
                :'<span class="tag" style="background:#7a2e00;color:#fff">الرقم ناقص في ملفه</span>')
        +'</div></div></div>';
    });
    html+='</div>';
  }
  html+='</div>';
  host.innerHTML=html;
  host.onclick=function(e){
    var b=e.target.closest?e.target.closest('[data-wa]'):null;if(!b)return;
    var id=b.getAttribute('data-wa');
    var r=collect().filter(function(x){return String(x.id)===String(id)})[0];
    if(!r)return;
    if(!r.phone)return say('الرقم ناقص في ملف المتدرب — ضيفه من ملفه الأول');
    var url='https://wa.me/'+r.phone+'?text='+encodeURIComponent(msgFor(r));
    window.open(url,'_blank','noopener');
  };
}
window.renderFollowup=render;
/* كارت في الرئيسية: نفس القايمة جوه الصفحة الرئيسية عشان تبقى ظاهرة على طول */
function renderHome(){
  var home=$('page-home');if(!home)return;
  var rows=collect();
  var box=$('cshAbsentCard'),sig=JSON.stringify(rows.map(function(r){return r.id+':'+(r.never?'x':r.gap)}))+'|'+(function(){try{return sessionStorage.getItem('cshAbsentOpen')||'0'}catch(e){return '0'}})();
  if(!box){
    box=document.createElement('article');box.className='home-panel';box.id='cshAbsentCard';
    var ref=$('cshNeeds');
    if(ref&&ref.parentNode)ref.parentNode.insertBefore(box,ref.nextSibling);
    else home.insertBefore(box,home.children[1]||null);
  }
  if(box.dataset.sig===sig)return;
  box.dataset.sig=sig;
  /* الرئيسية ملخص بس: سطر فيه العدد وزرار يفتح القائمة. القائمة نفسها بتفضل مقفولة
     لحد ما الكابتن يطلبها، عشان الرئيسية تبان في شاشة واحدة. */
  var open=false;try{open=sessionStorage.getItem('cshAbsentOpen')==='1'}catch(e){}
  var head='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
    +'<h3 style="margin:0">🚨 محتاجين انتباه</h3><span class="tag">'+rows.length+' متدرب</span></div>';
  if(!rows.length){box.innerHTML=head+'<div class="empty">تمام 👌 مفيش حد غايب ٤ أيام أو أكتر.</div>';return}
  head+='<button class="btn primary" type="button" data-tgl="1" style="width:100%;margin-top:8px;font-size:13px;padding:8px 12px">'
    +(open?('اقفل القائمة ▲'):('اعرض الـ'+rows.length+' كلهم ▼'))+'</button>';
  var body='';
  if(open){
    body='<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">'+rows.map(function(r){
      var when=r.never?'مفيش تسجيل محفوظ على الجهاز':('آخر تسجيل: '+esc(r.last)+' · '+r.gap+' يوم');
      return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;border:1px solid var(--line,#e6d8c3);border-radius:10px;padding:8px 10px;flex-wrap:wrap">'
        +'<div><b style="font-size:14px">'+esc(r.name)+'</b><div class="muted" style="font-size:12px;margin-top:2px">'+when+'</div></div>'
        +(r.phone?'<button class="btn primary" data-wa="'+esc(r.id)+'" style="font-size:12.5px;padding:6px 12px">💬 رسالة</button>'
                :'<span class="tag" style="background:#7a2e00;color:#fff">الرقم ناقص في ملفه</span>')
        +'</div>';
    }).join('')+'</div>';
  }
  box.innerHTML=head+body;
  box.onclick=function(e){
    var t=e.target.closest?e.target.closest('[data-tgl]'):null;
    if(t){try{var o=sessionStorage.getItem('cshAbsentOpen')==='1';sessionStorage.setItem('cshAbsentOpen',o?'0':'1')}catch(err){}
      box.dataset.sig='';try{renderHome()}catch(err){};return}
    var b=e.target.closest?e.target.closest('[data-wa]'):null;if(!b)return;
    var r=collect().filter(function(x){return String(x.id)===String(b.getAttribute('data-wa'))})[0];
    if(!r)return;if(!r.phone)return say('الرقم ناقص في ملف المتدرب — ضيفه من ملفه الأول');
    window.open('https://wa.me/'+r.phone+'?text='+encodeURIComponent(msgFor(r)),'_blank','noopener');
  };
}
setInterval(function(){try{renderHome()}catch(e){}},5000);
setTimeout(function(){try{renderHome()}catch(e){}},2000);

setTimeout(function(){try{var p=$('page-followup');if(p&&!p.classList.contains('hidden'))render()}catch(e){}},1500);
document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('[data-page="followup"]'):null;
  if(b)setTimeout(render,250);
});
window.CSH_ABSENT={list:collect,render:render};
})();
