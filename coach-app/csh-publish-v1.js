/* زرار «يظهر في صفحة العرض» في المصمم + قائمة المنشور جوه تطبيق الكابتن */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var KEY='coachShshtawyPrograms';
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
function progs(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function write(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function nameOf(id){try{var e=(typeof EXERCISES!=='undefined'?EXERCISES:[]).find(function(x){return Number(x.id)===Number(id)});return e?(e.ar||e.name||String(id)):String(id)}catch(e){return String(id)}}
function snapshot(rec){
 return {id:'mine-'+rec.id,name:rec.name||'برنامج',level:rec.level||'',goal:rec.goal||'',note:rec.notes||'',desc:rec.desc||'',descBy:rec.descBy||'',
  from:'mine',at:new Date().toISOString(),
  days:(rec.days||[]).map(function(d,di){return {name:d.name||('يوم '+(di+1)),focus:d.focus||'',
   items:(rec.items||[]).filter(function(x){return Number(x.day)===di}).map(function(x){return {id:x.id,name:nameOf(x.id),sets:x.sets,reps:x.reps,rest:x.rest}})}})};
}
function findRec(){
 var all=progs(),eid=null;
 try{eid=(typeof editingProgramId!=='undefined'&&editingProgramId)?editingProgramId:(window.editingProgramId||null)}catch(e){}
 if(eid!=null){var r=all.find(function(x){return String(x.id)===String(eid)});if(r)return r}
 var nm=($('programName')||{}).value||'';
 var m=all.filter(function(x){return String(x.name||'').trim()===nm.trim()});
 return m.length?m[m.length-1]:null;
}
/* ===== checkbox في المصمم ===== */
function mountBox(){
 var host=document.querySelector('#page-builder .builder')||$('page-builder');
 if(!host||$('cshShowWrap'))return;
 var anchor=$('programName');
 var box=document.createElement('div');
 box.id='cshShowWrap';box.className='panel';box.style.cssText='margin:10px 0;padding:12px 14px';
 box.innerHTML='<label style="display:flex;gap:10px;align-items:center;font-weight:800;cursor:pointer">'
  +'<input type="checkbox" id="cshShowcase" style="width:20px;height:20px;accent-color:#7d420e">'
  +'<span>يظهر في صفحة العرض</span></label>'
  +'<div class="muted" style="font-size:12.5px;margin-top:6px">لو علّمت عليه، البرنامج يظهر في «برامج جاهزة من الكابتن» على صفحة العرض أول ما تحفظه. شيل العلامة ويرجع يختفي.</div>'
  +'<div class="field" style="margin-top:8px"><label style="font-size:12.5px">وصف البرنامج لصفحة العرض (سطر واحد)</label>'
  +'<textarea id="cshDesc" rows="2" placeholder="مثال: ثلاثة أيام جسم كامل ويوم راحة بينهم" style="width:100%;padding:8px;border-radius:10px"></textarea></div>'
  +'<div id="cshShowState" style="font-size:12.5px;margin-top:6px;opacity:.85"></div>';
 if(anchor&&anchor.closest('.field'))anchor.closest('.field').insertAdjacentElement('afterend',box);
 else if(anchor)anchor.insertAdjacentElement('afterend',box);
 else host.insertAdjacentElement('afterbegin',box);
}
/* ===== الحفظ: نعلّم السجل وننشر ===== */
function wrapSave(){
 var sp=window.saveProgram;
 if(typeof sp!=='function'||sp.__cshPub)return;
 var w=function(){
  var r=sp.apply(this,arguments);
  try{
   var box=$('cshShowcase'),on=!!(box&&box.checked);
   var dv=($('cshDesc')||{}).value;
   var all=progs(),rec=findRec();
   if(rec){rec.showcase=on;if(dv!=null&&String(dv).trim()){rec.desc=String(dv).trim();rec.descBy='coach'}write(all);
    var rid=rec.id;
    setTimeout(function(){try{var a2=progs(),r2=a2.find(function(x){return String(x.id)===String(rid)});if(r2&&r2.showcase!==on){r2.showcase=on;write(a2)}}catch(e){}},700);
    if(window.CSH_SHOW){
     var item=snapshot(rec);
     var p=on?window.CSH_SHOW.publish(item):window.CSH_SHOW.unpublish(item.id);
     if(p&&p.then)p.then(function(res){setState(on,res&&res.cloud);paintPublished()},function(e){setState(on,{ok:false,err:(e&&(e.code||e.message))||''});paintPublished()});
    }
   }
  }catch(e){try{console.warn('publish',e)}catch(_){}}
  return r;
 };
 w.__cshPub=1;window.saveProgram=w;
}
function setState(on,cloud,err){
 var s=$('cshShowState');if(!s)return;
 if(!on){s.textContent='';s.style.color='';return}
 var ok=(cloud===true)||(cloud&&cloud.ok===true);
 if(ok){s.textContent='منشور على صفحة العرض ✓';s.style.color='';return}
 var code=String((cloud&&cloud.err)||err||'');
 var why=/permission/i.test(code)?'مفيش صلاحية للرفع — سجّل دخول الكابتن أو راجع قواعد Firestore'
   :/network|unavailable|offline/i.test(code)?'النت وقع — الرفع هيتم أول ما يرجع'
   :(code||'سبب غير معروف');
 s.textContent='النشر فشل — '+why;
 s.style.color='#f08a8a';
}
/* ===== رجوع حالة العلامة لما يفتح برنامج محفوظ ===== */
function wrapLoad(){
 var lp=window.loadProgram;
 if(typeof lp!=='function'||lp.__cshPub)return;
 var w=function(){
  var r=lp.apply(this,arguments);
  setTimeout(function(){
   try{var box=$('cshShowcase');if(!box)return;var rec=findRec();
    var isPub=!!(rec&&window.CSH_SHOW&&window.CSH_SHOW.base().some(function(p){return String(p.id)==='mine-'+rec.id}));
    box.checked=!!(rec&&rec.showcase)||isPub;var de=$('cshDesc');if(de&&rec)de.value=rec.desc||'';setState(box.checked,true)}catch(e){}
  },120);
  return r;
 };
 w.__cshPub=1;window.loadProgram=w;
}
/* ===== قائمة المنشور جوه التطبيق ===== */
function openPublished(item){
 try{
  if(typeof currentItems!=='undefined'){currentItems.length=0;
   (item.days||[]).forEach(function(d,di){(d.items||[]).forEach(function(x){
    currentItems.push({uid:'p'+Math.random().toString(36).slice(2),id:x.id,day:di,sets:x.sets,reps:x.reps,rest:x.rest||'',load:'حسب القدرة',tempo:'',notes:''})})})}
  if(window.PB){PB.days=(item.days||[]).map(function(d){return {name:d.name,focus:d.focus||''}});PB.day=0}
  var set=function(id,v){var e=$(id);if(e)e.value=v};
  set('programName',(item.name||'برنامج')+' — من صفحة العرض');set('programNotes','');
  set('programLevel',item.level||'');
  if(window.PB&&PB.render)PB.render();
  if(typeof renderBuilderChoices==='function')renderBuilderChoices();
  try{go('builder')}catch(e){}
  say('اتفتح في المصمم — احفظه لو عايز تعدّل عليه');
 }catch(e){try{console.warn(e)}catch(_){}say('مش قادر أفتح البرنامج ده')}
}
function openEmptyPublished(item){
 try{
  if(typeof currentItems!=='undefined'){currentItems.length=0}
  if(window.PB){PB.days=(item.days||[]).map(function(d){return {name:d.name,focus:d.focus||''}});PB.day=0}
  var set=function(id,v){var e=$(id);if(e)e.value=v};
  set('programName',(item.name||'برنامج')+' — فاضي');set('programNotes','');
  set('programLevel',item.level||'');
  if(window.PB&&PB.render)PB.render();
  if(typeof renderBuilderChoices==='function')renderBuilderChoices();
  try{go('builder')}catch(e){}
  say('اتفتح فاضي — ضيف التمارين من المكتبة');
 }catch(e){say('مش قادر أفتح البرنامج ده')}
}
function paintPublished(){
 var host=$('page-saved');if(!host)return;
 var box=$('cshPublished');
 if(!box){box=document.createElement('div');box.id='cshPublished';box.className='panel';box.style.cssText='margin:12px 0';
  var t=$('savedPrograms');if(t&&t.parentNode)t.parentNode.insertBefore(box,t);else host.insertBefore(box,host.firstChild)}
 var pub=window.CSH_SHOW?window.CSH_SHOW.base():[];
 box.innerHTML='<h3 style="margin:0 0 6px">📢 المنشور على صفحة العرض</h3>'
  +'<div class="muted" style="font-size:12.5px;margin-bottom:8px">دي البرامج اللي الزائر بيشوفها في «برامج جاهزة من الكابتن».</div>'
  +(pub.length?pub.map(function(p){
    return '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #0002;padding:7px 0">'
     +'<div style="flex:1 1 180px;min-width:0"><b>'+p.name+'</b> <span class="muted" style="font-size:12.5px">'+(p.level||'')+' · '+(p.days||[]).length+' أيام</span></div>'
     +'<span style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-start">'
     +'<button type="button" class="btn" data-open="'+p.id+'" style="flex:1 1 120px;padding:8px 12px;font-size:13px;white-space:nowrap">افتح في المصمم</button>'
     +'<button type="button" class="btn" data-empty="'+p.id+'" style="flex:1 1 100px;padding:8px 12px;font-size:13px;white-space:nowrap">افتح فاضي</button>'
     +'<button type="button" class="btn" data-unpub="'+p.id+'" style="flex:0 0 auto;padding:8px 12px;font-size:13px;white-space:nowrap">شيله</button></span></div>'}).join('')
   :'<div class="muted">مفيش برامج منشورة.</div>');
 [...box.querySelectorAll('[data-open]')].forEach(function(b){
  b.onclick=function(){var id=b.getAttribute('data-open');var it=(window.CSH_SHOW?window.CSH_SHOW.base():[]).find(function(x){return String(x.id)===String(id)});if(it)openPublished(it)};
 });
 [...box.querySelectorAll('[data-empty]')].forEach(function(b){
  b.onclick=function(){var id=b.getAttribute('data-empty');var it=(window.CSH_SHOW?window.CSH_SHOW.base():[]).find(function(x){return String(x.id)===String(id)});if(it)openEmptyPublished(it)};
 });
 [...box.querySelectorAll('[data-unpub]')].forEach(function(b){
  b.onclick=function(){
   var id=b.getAttribute('data-unpub');
   if(window.CSH_SHOW){window.CSH_SHOW.unpublish(id).then(function(){paintPublished();say('اتشال من صفحة العرض')})}
  };
 });
}
function boot(){
 mountBox();wrapSave();wrapLoad();
 if(!$('cshPublished')&&$('page-saved'))paintPublished();
 var rs=window.renderSaved;
 if(typeof rs==='function'&&!rs.__cshPub){var w=function(){var r=rs.apply(this,arguments);try{paintPublished()}catch(e){}return r};w.__cshPub=1;window.renderSaved=w}
 setTimeout(function(){mountBox();wrapSave();wrapLoad()},1500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setInterval(function(){try{mountBox();wrapSave();wrapLoad()}catch(e){}},2500);
})();
