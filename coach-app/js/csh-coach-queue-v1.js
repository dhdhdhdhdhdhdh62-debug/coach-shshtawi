/* طابور المتدربين في تطبيق الكوتش — بعد ما تسجّل حصة متدرب، التطبيق يفتح اللي بعده.
   بيشتغل على بيانات التطبيق نفسها: قائمة #logClient، وحصص النهارده في #homeToday. */
(function(){
'use strict';
function listOf(){
  var sel=document.getElementById('logClient');
  if(!sel)return [];
  return Array.prototype.slice.call(sel.options||[]).filter(function(o){return o.value});
}
function todayNames(){
  var box=document.getElementById('homeToday');
  if(!box)return [];
  return Array.prototype.slice.call(box.querySelectorAll('.home-item')).map(function(x){
    return (x.textContent||'').replace(/\s+/g,' ').trim();
  }).filter(Boolean);
}
function pickNext(list,curId,names){
  if(!list||!list.length)return null;
  var pool=list;
  if(names&&names.length){
    var m=list.filter(function(o){
      var t=(o.textContent||'').replace(/\s+/g,' ').trim();
      if(!t)return false;
      return names.some(function(n){return n.indexOf(t)>=0||t.indexOf(n)>=0});
    });
    if(m.length)pool=m;
  }
  var i=-1;
  for(var k=0;k<pool.length;k++){if(String(pool[k].value)===String(curId)){i=k;break}}
  if(i<0)return pool[0]||null;
  return pool[i+1]||null;
}
function say(t){try{if(window.say)window.say(t);else if(window.toast)window.toast(t)}catch(e){}}
function openLogFor(opt){
  var sel=document.getElementById('logClient');
  if(!sel||!opt)return;
  sel.value=opt.value;
  try{if(sel.dispatchEvent)sel.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}
  try{if(window.renderLogExerciseOptions)window.renderLogExerciseOptions()}catch(e){}
  ['logWeight','logNotes','logSets','logReps'].forEach(function(id){
    var x=document.getElementById(id);
    if(!x)return;
    if(id==='logSets')x.value='3';
    else if(id==='logReps')x.value='10';
    else if(id==='logWeight')x.value='0';
    else x.value='';
  });
  try{sel.focus()}catch(e){}
  try{if(sel.scrollIntoView)sel.scrollIntoView({block:'center'})}catch(e){}
}
function wire(){
  if(!window.saveTrainingLog||window.saveTrainingLog.__cshQueue)return !!window.saveTrainingLog;
  var orig=window.saveTrainingLog;
  var wrapped=function(){
    var sel=document.getElementById('logClient');
    var cur=sel&&sel.value;
    var r=orig.apply(this,arguments);
    setTimeout(function(){
      var next=pickNext(listOf(),cur,todayNames());
      if(!next){
        say('خلصت متدربين النهارده ✓');
        try{if(window.go)window.go('clients')}catch(e){}
        return;
      }
      openLogFor(next);
      say('التالي: '+((next.textContent||'').replace(/\s+/g,' ').trim()));
    },700);
    return r;
  };
  wrapped.__cshQueue=1;
  window.saveTrainingLog=wrapped;
  return true;
}
if(window.__cshQueueTest){window.__cshQueuePick=pickNext;return}
function boot(){
  if(!wire()){var n=0,iv=setInterval(function(){if(wire()||++n>80)clearInterval(iv)},250)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
