/* قوالب البرامج: احفظ برنامج أي متدرب كقالب، وطبّقه على متدرب جديد بضغطة */
(function(){
'use strict';
var TK='csh_prog_templates_v1', PK='coachShshtawyPrograms', CK='csh_clients_v1';
var $=function(id){return document.getElementById(id)};
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function progs(){var a=jget(PK,[]);return Array.isArray(a)?a:[]}
function clients(){var a=jget(CK,[]);return Array.isArray(a)?a:[]}
function tpls(){var a=jget(TK,[]);return Array.isArray(a)?a:[]}
function ex(id){
  try{var arr=(typeof EXERCISES!=='undefined'?EXERCISES:[]);for(var i=0;i<arr.length;i++){if(Number(arr[i].id)===Number(id))return arr[i]}}catch(e){}
  return null;
}
function exName(id){var e=ex(id);return e?((e.alias&&/[\u0600-\u06FF]/.test(e.alias)?e.alias:'')||e.ar||e.name||String(id)):String(id)}
function sections(items){
  var m={};(items||[]).forEach(function(it){var e=ex(it.id);var s=(e&&(e.section||e.group||e.muscle||e.bodyPart))||'';if(s)m[s]=(m[s]||0)+1});
  return Object.keys(m).sort(function(a,b){return m[b]-m[a]}).slice(0,4);
}
function dayCount(items){
  var s={};(items||[]).forEach(function(it){s[Number(it.day)||0]=1});return Object.keys(s).length||1
}
function deepItems(items){return (items||[]).map(function(it){var o={};for(var k in it)if(Object.prototype.hasOwnProperty.call(it,k))o[k]=it[k];return o})}

/* ===== حفظ برنامج كقالب ===== */
function saveFrom(pid,name){
  var p=progs().filter(function(x){return String(x.id)===String(pid)})[0];
  if(!p){say('البرنامج مش موجود');return null}
  if(!p.items||!p.items.length){say('البرنامج فاضي — مفيش تمارين تتحفظ');return null}
  var nm=String(name||'').trim()||String(p.name||'قالب');
  var all=tpls();
  var t={id:'tpl_'+Date.now(),name:nm,goal:p.goal||'',level:p.level||'',note:p.notes||'',
    muscles:(p.muscles&&p.muscles.length?p.muscles.slice(0,6):sections(p.items)),
    days:dayCount(p.items),count:(p.items||[]).length,items:deepItems(p.items),
    from:String(p.name||''),created:new Date().toISOString()};
  all.unshift(t);jset(TK,all);
  say('اتحفظ القالب «'+nm+'» ✓');
  render();return t;
}

/* ===== تطبيق قالب على متدرب ===== */
async function applyTo(tid,cid){
  var t=tpls().filter(function(x){return String(x.id)===String(tid)})[0];
  if(!t)return say('القالب مش موجود');
  var c=clients().filter(function(x){return String(x.id)===String(cid)})[0];
  if(!c)return say('اختار المتدرب الأول');
  var all=progs();
  var pid=Date.now();
  var p={id:pid,name:t.name,clientId:String(c.id),goal:t.goal||'',level:t.level||'',
    notes:(t.note||'')+(t.note?'':'')+'',muscles:(t.muscles||[]).slice(0,6),
    items:deepItems(t.items),created:new Date().toLocaleDateString('ar-EG-u-nu-latn'),updated:new Date().toISOString(),
    fromTemplate:t.id};
  all.unshift(p);jset(PK,all);
  say('اتنسخ البرنامج لـ '+c.name+' ✓ — تقدر تعدّل عليه من غير ما القالب يتأثر');
  render();
  var O=window.cshOnline;
  if(O&&O.sendTo){
    try{
      var r=await O.sendTo(String(c.id),pid);
      if(r&&r.ok)say('ووصل للمتدرب ✓');
      else say('اتحفظ في ملفه — والإرسال هيتعمل لما النت/الدخول يبقى جاهز');
    }catch(e){say('اتحفظ في ملفه — الإرسال مش جاهز دلوقتي')}
  }
}

/* ===== الواجهة ===== */
function panelHTML(){
  var all=tpls(),cl=clients();
  var opts=cl.map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.name||'')+'</option>'}).join('');
  var rows=all.map(function(t){
    return '<div class="tpl-row" data-tpl="'+esc(t.id)+'" style="border:1px solid var(--line,#e6d8c3);border-radius:12px;padding:10px 12px;margin:8px 0">'
      +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap">'
      +'<div><b style="font-size:15px">'+esc(t.name)+'</b>'
      +'<div class="muted" style="font-size:12.5px;margin-top:3px">'+esc(t.days)+' أيام · '+esc(t.count)+' تمرين'
      +(t.muscles&&t.muscles.length?' · '+esc(t.muscles.join(' / ')):'')+(t.level?' · '+esc(t.level):'')+'</div></div>'
      +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
      +'<button class="btn primary" data-tpluse="'+esc(t.id)+'" style="font-size:13px;padding:6px 10px">استخدم قالب</button>'
      +'<button class="btn" data-tplren="'+esc(t.id)+'" style="font-size:13px;padding:6px 10px">إعادة تسمية</button>'
      +'<button class="btn" data-tpldel="'+esc(t.id)+'" style="font-size:13px;padding:6px 10px">حذف</button>'
      +'</div></div></div>';
  }).join('');
  var pick=progs().map(function(p){
    var c=clients().filter(function(x){return String(x.id)===String(p.clientId)})[0];
    return '<option value="'+esc(p.id)+'">'+esc(p.name||'برنامج')+(c?' — '+esc(c.name):'')+'</option>'
  }).join('');
  return '<div class="panel" id="cshTplPanel" style="margin:10px 0">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
    +'<h3 style="margin:0">📋 قوالب البرامج</h3><span class="tag">'+all.length+' قالب</span></div>'
    +'<div class="muted" style="font-size:12.5px;margin:6px 0 10px">احفظ برنامج أي متدرب كقالب، وطبّقه على متدرب جديد بضغطة. التعديل بعد كده مبيأثرش على القالب.</div>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">'
    +'<div class="field" style="flex:1;min-width:180px"><label style="font-size:12.5px">البرنامج</label><select id="cshTplSrc" style="width:100%">'+(pick||'<option value="">مفيش برامج محفوظة</option>')+'</select></div>'
    +'<div class="field" style="flex:1;min-width:160px"><label style="font-size:12.5px">اسم القالب</label><input id="cshTplName" placeholder="مثال: علوي/سفلي 4 أيام" style="width:100%"></div>'
    +'<button class="btn primary" id="cshTplSave" style="min-height:38px">احفظ كقالب</button>'
    +'</div>'
    +(rows||'<div class="empty" style="margin-top:10px">مفيش قوالب لسه. اختار برنامج واحفظه كقالب.</div>')
    +'<div id="cshTplApply" style="display:none;margin-top:10px;padding:10px;border:1px dashed var(--line,#e6d8c3);border-radius:12px">'
    +'<b style="font-size:14px">طبّق القالب على:</b>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin-top:8px">'
    +'<select id="cshTplClient" style="flex:1;min-width:180px">'+(opts||'<option value="">مفيش متدربين</option>')+'</select>'
    +'<button class="btn primary" id="cshTplGo">انسخ البرنامج له</button>'
    +'<button class="btn" id="cshTplCancel">إلغاء</button></div></div>'
    +'</div>';
}
function render(){
  var host=$('page-saved');
  if(!host)return;
  var old=$('cshTplPanel');
  var wrap=document.createElement('div');wrap.innerHTML=panelHTML();
  var fresh=wrap.firstChild;
  if(old)old.parentNode.replaceChild(fresh,old);else host.insertBefore(fresh,host.firstChild);
  bind();
}
var pendingApply=null;
function bind(){
  var s=$('cshTplSave');
  if(s)s.onclick=function(){var pid=($('cshTplSrc')||{}).value;if(!pid)return say('مفيش برنامج تختاره');saveFrom(pid,($('cshTplName')||{}).value);var n=$('cshTplName');if(n)n.value=''};
  var host=$('cshTplPanel');if(!host)return;
  host.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
    if(b.dataset.tpluse){pendingApply=b.dataset.tpluse;var ap=$('cshTplApply');if(ap)ap.style.display='block';return}
    if(b.id==='cshTplCancel'){pendingApply=null;var ap2=$('cshTplApply');if(ap2)ap2.style.display='none';return}
    if(b.id==='cshTplGo'){var cid=($('cshTplClient')||{}).value;if(!pendingApply)return say('اختار قالب الأول');applyTo(pendingApply,cid);return}
    if(b.dataset.tplren){
      var t=tpls().filter(function(x){return String(x.id)===String(b.dataset.tplren)})[0];if(!t)return;
      var nm=prompt('اسم القالب الجديد:',t.name);if(nm==null)return;nm=String(nm).trim();if(!nm)return;
      var all=tpls().map(function(x){if(String(x.id)===String(t.id))x.name=nm;return x});jset(TK,all);render();return;
    }
    if(b.dataset.tpldel){
      var id=b.dataset.tpldel;var t2=tpls().filter(function(x){return String(x.id)===String(id)})[0];
      if(!t2)return;if(!confirm('تحذف القالب «'+t2.name+'»؟ البرامج اللي اتنسخت منه مش هتتأثر.'))return;
      jset(TK,tpls().filter(function(x){return String(x.id)!==String(id)}));render();say('اتحذف القالب');
    }
  });
}
/* زرار «احفظ كقالب» جنب كل برنامج في «برامجي» */
function injectCardButtons(){
  var host=$('savedPrograms');if(!host)return;
  var cards=host.querySelectorAll('article.saveditem');
  Array.prototype.forEach.call(cards,function(card){
    if(card.querySelector('[data-saveastpl]'))return;
    var open=card.querySelector('button[onclick^="loadProgram("]');
    var m=open?String(open.getAttribute('onclick')).match(/loadProgram\((\d+)\)/):null;
    if(!m)return;
    var pid=m[1];
    var b=document.createElement('button');b.type='button';b.className='btn';b.setAttribute('data-saveastpl',pid);
    b.textContent='📋 احفظ كقالب';
    b.onclick=function(ev){ev.stopPropagation();
      var nm=prompt('اسم القالب:',(card.querySelector('strong')||{}).textContent||'');
      if(nm==null)return;saveFrom(pid,nm);};
    var acts=card.querySelector('.actions')||card;
    acts.appendChild(b);
  });
}
setInterval(function(){try{injectCardButtons()}catch(e){}},4000);
document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){try{render();injectCardButtons()}catch(e){}},1200)});
setTimeout(function(){try{render();injectCardButtons()}catch(e){}},1500);
window.CSH_TPL={save:saveFrom,apply:applyTo,list:tpls,render:render};
})();
