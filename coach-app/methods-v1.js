/* =====================================================================
   Training Methods (v1) — Drop Set, Superset, Pre-Exhaust, ...
   Additive: adds a "Training Method" selector to every program item
   (item.method / item.methodNote, reusing item.superset as the group
   letter) and a reference page. Does not rename any existing function.
   ===================================================================== */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var say=function(m){try{window.toast(m)}catch(e){}};
var M=window.TRAINING_METHODS||[],BY=window.TRAINING_METHODS_BY||{};
var CATS={structure:'هيكل الجولات',intensity:'تقنيات شدة',grouping:'تجميع تمارين',tempo:'إيقاع وأسلوب التكرار'};
var CAT_ORDER=['structure','intensity','grouping','tempo'];
var LETTERS=['A','B','C','D'];
var state={cat:'all',q:''};

/* ---------------- builder: per-item method selector ---------------- */
function options(sel){
 return CAT_ORDER.map(function(c){
  var list=M.filter(function(m){return m.cat===c});
  return '<optgroup label="'+CATS[c]+'">'+list.map(function(m){return '<option value="'+m.k+'"'+(sel===m.k?' selected':'')+'>'+esc(m.an||m.en)+'</option>'}).join('')+'</optgroup>';
 }).join('');
}
function itemBlock(it){
 var key=it.method||'straight',m=BY[key]||BY.straight;
 var linkBtn=m.grp?'<button type="button" class="btn" onclick="METH.linkPrev(\''+it.uid+'\')">🔗 اربط مع التمرين اللي قبله</button>':'';
 var grp=it.superset?' <span class="mt-badge">مجموعة '+esc(it.superset)+'</span>':'';
 var hint=it.method?'<div class="mt-hint"><b>'+esc(m.an||m.en)+'</b> — '+esc(m.ar)+grp+'</div>':(it.superset?'<div class="mt-hint">'+grp+'</div>':'');
 return '<div class="mt-block" data-mt="1"><div class="mt-row"><div class="field"><label>طريقة التدريب</label>'+
  '<select aria-label="طريقة التدريب" onchange="METH.set(\''+it.uid+'\',this.value)">'+options(key)+'</select></div>'+
  '<div class="field"><label>تفاصيل الطريقة</label><input value="'+esc(it.methodNote||'')+'" placeholder="'+esc(m.note||'اختياري')+'" onchange="PB.set(\''+it.uid+'\',\'methodNote\',this.value)"></div></div>'+hint+linkBtn+'</div>';
}
function wrapBuilder(){
 var PB=window.PB;if(!PB||PB.__mt)return false;
 var old=PB.itemHtml;
 PB.itemHtml=function(it,k,n){
  var h=old.call(PB,it,k,n),mark='<div class="pb-act">',i=h.indexOf(mark);
  if(i<0)return h;
  h=h.slice(0,i)+itemBlock(it)+h.slice(i);
  return h.replace('<label>سوبر-ست</label>','<label>مجموعة الربط (A–D)</label>');
 };
 PB.__mt=1;return true;
}
function linkPrev(uid,quiet){
 var PB=window.PB,it=PB&&PB.find(uid);if(!it)return false;
 var day=PB.dayItems(it.day),k=day.indexOf(it);
 if(k<=0){if(!quiet)say('ده أول تمرين في اليوم — مفيش تمرين سابق للربط');return false}
 var prev=day[k-1],L=prev.superset||it.superset;
 if(!L){var used={};day.forEach(function(x){if(x.superset)used[x.superset]=1});L=LETTERS.filter(function(x){return !used[x]})[0];
  if(!L){say('كل حروف الربط (A–D) مستخدمة في اليوم ده');return false}}
 prev.superset=L;it.superset=L;
 if(!prev.method&&it.method)prev.method=it.method;
 PB.render();if(!quiet)say('تم ربط التمرينين في مجموعة '+L);return true;
}
function setMethod(uid,val){
 var PB=window.PB,it=PB&&PB.find(uid);if(!it)return;
 var m=BY[val]||BY.straight,old=BY[it.method||'straight'];
 it.method=val==='straight'?'':val;
 if(!it.methodNote||(old&&it.methodNote===old.note))it.methodNote=m.note||'';
 if(m.grp&&!it.superset)linkPrev(uid,true);
 PB.render();
 if(m.grp&&!it.superset)say('اضغط «اربط مع التمرين اللي قبله» لربط التمرين بالتمرين اللي قبله');
}

/* ---------------- reference page ---------------- */
function card(m){
 return '<article class="mt-card"><div class="mt-top"><h3>'+esc(m.an||m.en)+' <small dir="ltr" style="font-weight:400;opacity:.65">'+esc(m.en)+'</small></h3><div class="mt-tags"><span class="tag">'+CATS[m.cat]+'</span><span class="tag">'+esc(m.lvlA||m.lvl)+'</span><span class="tag">'+esc(m.goalA||m.goal)+'</span>'+(m.grp?'<span class="tag">مجمّعة</span>':'')+'</div></div>'+
  '<p class="mt-sum">'+esc(m.ar)+'</p>'+
  '<details><summary>طريقة التنفيذ</summary><ol>'+m.how.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol></details>'+
  '<div class="mt-best"><b>الأنسب لـ:</b> '+esc(m.best)+'</div>'+
  '<div class="mt-ex">'+esc(m.ex)+'</div>'+
  '<div class="mt-warn">⚠ '+esc(m.warn)+'</div></article>';
}
function renderPage(){
 var host=$('methodsHost');if(!host)return;
 var q=state.q.trim().toLowerCase();
 var list=M.filter(function(m){return (state.cat==='all'||m.cat===state.cat)&&(!q||[m.en,m.an,m.ar,m.best,m.ex,m.goal,m.goalA].join(' ').toLowerCase().indexOf(q)>-1)});
 var chips=['all'].concat(CAT_ORDER).map(function(c){return '<button type="button" class="mt-chip'+(state.cat===c?' on':'')+'" onclick="METH.cat(\''+c+'\')">'+(c==='all'?'الكل':CATS[c])+'</button>'}).join('');
 host.innerHTML=
  '<div class="mt-rules panel"><h3>قواعد سريعة</h3><ul>'+
  '<li>استخدم 1–2 تقنية شدة فقط في الجلسة، وغالبًا على <b>آخر جولة</b> من التمرين.</li>'+
  '<li>الأجهزة والكابل وتمارين العزل أنسب للتقنيات عالية الشدة؛ التمارين المركبة الثقيلة خليها جولات عادية أو مع سبوتر.</li>'+
  '<li>المبتدئ: جولات عادية وسوبر سيت بسيط يكفي. باقي الطرق للمتوسط والمتقدم.</li>'+
  '<li>اختار الطريقة لكل تمرين من «تصميم البرامج»، وهتظهر للمتدرب في برنامجه.</li></ul>'+
  '<div class="mt-pairs"><b>أزواج Superset جاهزة:</b> <span dir="ltr">Chest + Back</span> • <span dir="ltr">Biceps + Triceps</span> • <span dir="ltr">Quads + Hamstrings</span> • <span dir="ltr">Shoulders + Lats</span> • <span dir="ltr">Abs + Lower Back</span></div></div>'+
  '<div class="controls mt-controls"><div class="field"><label>بحث</label><input id="mtSearch" value="'+esc(state.q)+'" placeholder="مثال: Drop / سوبر" oninput="METH.search(this.value)"></div></div>'+
  '<div class="mt-chips">'+chips+'</div>'+
  '<div class="muted" style="margin:6px 0 12px;font-size:12px">'+list.length+' من '+M.length+' طريقة</div>'+
  (list.length?'<div class="mt-grid">'+list.map(card).join('')+'</div>':'<div class="empty">مفيش نتائج.</div>');
 var inp=$('mtSearch');if(inp&&document.activeElement===inp){}
}
function search(v){state.q=v;renderPage();var i=$('mtSearch');if(i){i.focus();var l=i.value.length;try{i.setSelectionRange(l,l)}catch(e){}}}
function cat(c){state.cat=c;renderPage()}

/* ---------------- boot ---------------- */
function boot(){
 wrapBuilder();
 var _go=window.go;
 if(typeof _go==='function'&&!_go.__mt){window.go=function(page){var r=_go.apply(this,arguments);if(page==='methods')renderPage();return r};window.go.__mt=1}
 var mg=window.__exMigrated;
 if(mg&&(mg.changed||mg.dropped)){
  try{if(!localStorage.getItem('csh_exlib_v2_notice')){localStorage.setItem('csh_exlib_v2_notice','1');
   setTimeout(function(){say('اتحدّثت مكتبة التمارين: '+mg.changed+' تمرين محذوف اتبدّل ببديل مشابه في برامجك')},1200)}}catch(e){}
 }
}
window.METH={set:setMethod,linkPrev:linkPrev,cat:cat,search:search,render:renderPage,wrap:wrapBuilder};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

