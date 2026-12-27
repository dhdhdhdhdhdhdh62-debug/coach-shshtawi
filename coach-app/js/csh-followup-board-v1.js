/* لوحة المتابعة الأسبوعية: مين تمرّن ومين لأ، ونسبة الالتزام، والمتغيب من ٧ أيام فوق */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var FIX='csh_fixture_board_v1';
function say(m){try{typeof toast==='function'?toast(m):alert(m)}catch(e){}}
function dayOf(v){
 if(v==null)return null;
 try{
  if(typeof v==='number')return new Date(v<1e12?v*1000:v);
  if(v&&typeof v.toDate==='function')return v.toDate();
  if(v&&v.seconds)return new Date(v.seconds*1000);
  var d=new Date(v);return isNaN(d)?null:d;
 }catch(e){return null}
}
function logDate(l){
 var keys=['date','day','ts','createdAt','when','at','updatedAt'];
 for(var i=0;i<keys.length;i++){var d=dayOf(l[keys[i]]);if(d)return d}
 return null;
}
/* نفس المسار الحقيقي: Firestore. لو مرفوض أو فاضي، نرجع لبيانات تجريبية محلية فقط */
function realData(){
 return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js').then(function(app){
  return import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js').then(function(Fs){
   var a=app.getApp(),db=(window.cshDb?window.cshDb(Fs,a):Fs.getFirestore(a));
   return Fs.getDocs(Fs.collection(db,'trainees')).then(function(snap){
    var out=[];snap.forEach(function(doc){var c=doc.data()||{};out.push({id:doc.id,name:c.name||c.contact||doc.id})});
    return Promise.all(out.map(function(c){
     return Fs.getDocs(Fs.collection(db,'trainees',c.id,'logs')).then(function(ls){
      var dates=[];ls.forEach(function(l){var d=logDate(l.data()||{});if(d)dates.push(d)});
      return {id:c.id,name:c.name,dates:dates};
     }).catch(function(){return {id:c.id,name:c.name,dates:[]}});
    }));
   });
  });
 }).catch(function(){return null});
}
function fixture(){
 try{var f=JSON.parse(localStorage.getItem(FIX)||'null');if(f&&f.length)return Promise.resolve(f)}catch(e){}
 return Promise.resolve(null);
}
function weekStart(){var d=new Date();var wd=(d.getDay()+1)%7;d.setHours(0,0,0,0);d.setDate(d.getDate()-wd);return d}
function score(c){
 var now=new Date(),ws=weekStart();
 var dates=(c.dates||[]).map(function(x){return (x&&typeof x.getTime==='function')?x:dayOf(x)}).filter(Boolean).sort(function(a,b){return b-a});
 var thisWeek=dates.filter(function(d){return d>=ws}).length;
 var last=dates[0]||null;
 var days=last?Math.floor((now-last)/86400000):null;
 return {name:c.name,thisWeek:thisWeek,last:last,days:days,absent:days===null?true:days>=7};
}
function render(host,rows,isFix){
 rows=rows.map(score).sort(function(a,b){
  if(a.absent!==b.absent)return a.absent?-1:1;
  if(a.thisWeek!==b.thisWeek)return a.thisWeek-b.thisWeek;
  return (b.days||999)-(a.days||999);
 });
 var trained=rows.filter(function(r){return r.thisWeek>0}).length;
 host.innerHTML='<h3 style="margin:0 0 6px">📊 لوحة المتابعة الأسبوعية</h3>'
  +'<div class="muted" style="font-size:12.5px;margin-bottom:8px">'+(isFix?'بيانات تجريبية للعرض':'من السجلات المسجلة')+' · '
  +rows.length+' متدرب · تمرّن هذا الأسبوع '+trained+' · متغيب '+rows.filter(function(r){return r.absent}).length+'</div>'
  +(rows.length?rows.map(function(r){
    var pct=r.thisWeek>=3?100:Math.round(r.thisWeek/3*100);
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #0002;padding:7px 0">'
     +'<div><b>'+r.name+'</b>'+(r.absent?' <span style="background:#b3261e;color:#fff;border-radius:99px;padding:1px 8px;font-size:11.5px">متغيب '+(r.days===null?'من الأول':r.days+' يوم')+'</span>':'')
     +'<div class="muted" style="font-size:12.5px">'+(r.last?'آخر تمرين: '+r.last.toLocaleDateString('ar-EG'):'مفيش سجل')+'</div></div>'
     +'<div style="min-width:96px;text-align:left"><b>'+r.thisWeek+'</b> <span class="muted" style="font-size:12px">/ ٣ هذا الأسبوع</span>'
     +'<div style="background:#0001;border-radius:4px;height:7px;margin-top:4px"><div style="width:'+pct+'%;height:7px;border-radius:4px;background:'+(r.absent?'#b3261e':'#2e7d32')+'"></div></div></div></div>';
   }).join(''):'<div class="muted">مفيش متدربين لسه.</div>');
}
function mount(){
 var host=document.querySelector('#page-home');
 if(!host||$('cshFollowBoard'))return;
 var hdr=document.querySelector('header.sticky, header, .topbar, .appbar, #topbar');
 var hh=hdr?Math.round(hdr.getBoundingClientRect().height):56;if(!hh||hh<30)hh=56;
 var box=document.createElement('div');box.id='cshFollowBoard';box.className='panel';box.style.cssText='margin:'+(hh+12)+'px 0 12px';
 host.insertBefore(box,host.firstChild);
 box.innerHTML='<div class="muted">بحسب اللوحة…</div>';
 realData().then(function(rows){
  if(rows&&rows.length){render(box,rows,false);return}
  fixture().then(function(f){render(box,f||[],!!f)});
 }).catch(function(){fixture().then(function(f){render(box,f||[],!!f)})});
}
function boot(){mount();setTimeout(mount,1500);setInterval(mount,4000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
