/* أيام تمرين المتدرب — الكابتن بيحدد أي أيام الأسبوع يوصله تنبيه «النهاردة تمرينك».
   بيتحفظ في مستند المتدرب (reminderDays) وبيقره تطبيق المتدرب ويبعته للووركر.
   مفيش أيام = مفيش تنبيه خالص. */
(function(){
  'use strict';
  var DAYS=[['الأحد',0],['الإثنين',1],['الثلاثاء',2],['الأربعاء',3],['الخميس',4],['الجمعة',5],['السبت',6]];
  var LS='csh_reminder_days_v1';
  function $(id){ return document.getElementById(id) }
  function st(){ return window.__cshS||{} }
  function toastMsg(t){ try{ if(typeof window.toast==='function'){ window.toast(t); return } }catch(e){} }
  function readLS(){ try{ return JSON.parse(localStorage.getItem(LS)||'{}') }catch(e){ return {} } }
  function writeLS(o){ try{ localStorage.setItem(LS,JSON.stringify(o)) }catch(e){} }
  function tidOf(cid){ var S=st(), l=(S.links||{})[cid]; return (l&&l.tid)||'' }
  function state(cid){ var a=readLS()[cid]; return Array.isArray(a)?a:[] }

  function paint(root,cid,days){
    var old=$('cshReminderDays'); if(old) old.remove();
    var d=document.createElement('div');
    d.id='cshReminderDays'; d.className='panel'; d.style.margin='12px 0';
    var chips=DAYS.map(function(x){
      var on=days.indexOf(x[1])>=0;
      return '<button type="button" class="btn" data-wd="'+x[1]+'" style="margin:4px 4px 0 0;'+(on?'background:#e2b04e!important;color:#17130c!important;font-weight:700;box-shadow:inset 0 0 0 2px #17130c':'')+'">'+x[0]+'</button>';
    }).join('');
    d.innerHTML='<h3>🗓️ أيام تمرين المتدرب</h3>'
      +'<div class="ol-s" style="margin:4px 0 8px">التنبيه «النهاردة تمرينك» بيوصل في الأيام اللي تختارها بس. مفيش أيام محددة = مفيش تنبيه.</div>'
      +'<div id="cshWdChips">'+chips+'</div>'
      +'<div class="actions" style="margin-top:10px;display:flex;gap:8px;align-items:center">'
      +'<button type="button" class="btn primary" id="cshWdSave">حفظ الأيام</button>'
      +'<small id="cshWdState" class="ol-s">'+(days.length?('محدد: '+days.length+' يوم'):'مفيش أيام محددة — التنبيه مقفول')+'</small></div>';
    root.insertBefore(d,root.firstChild);
    d.setAttribute('data-cid',cid);
    var cur=days.slice();
    d.querySelectorAll('[data-wd]').forEach(function(b){
      b.onclick=function(){
        var w=Number(b.getAttribute('data-wd'));
        var i=cur.indexOf(w);
        if(i>=0) cur.splice(i,1); else cur.push(w);
        cur.sort(function(a,b){return a-b});
        var on=cur.indexOf(w)>=0;
        if(on){ b.style.setProperty('background','#e2b04e','important'); b.style.setProperty('color','#17130c','important'); b.style.setProperty('box-shadow','inset 0 0 0 2px #17130c','important'); b.style.setProperty('font-weight','700','important') }
        else { b.style.removeProperty('background'); b.style.removeProperty('color'); b.style.removeProperty('box-shadow'); b.style.removeProperty('font-weight') }
        var s=$('cshWdState'); if(s) s.textContent=cur.length?('محدد: '+cur.length+' يوم'):'مفيش أيام محددة — التنبيه مقفول';
      };
    });
    var btn=$('cshWdSave');
    if(btn) btn.onclick=function(){ save(cid,cur.slice(),btn) };
  }

  async function save(cid,days,btn){
    var S=st(), l=(S.links||{})[cid], tid=(l&&l.tid)||'';
    if(!tid){ toastMsg('مفيش رابط للمتدرب ده — اعمل الرابط الأول'); return }
    if(!S.api||!S.db){ toastMsg('سجّل دخول الكابتن الأول'); return }
    if(btn){ btn.disabled=true; btn.textContent='بيتحفظ…' }
    try{
      await S.api.updateDoc(S.api.doc(S.db,'trainees',tid),{reminderDays:days,updatedAt:Date.now()});
      var o=readLS(); o[cid]=days; writeLS(o);
      toastMsg(days.length?('اتحفظت '+days.length+' أيام ✓'):'اتقفل التنبيه — مفيش أيام ✓');
    }catch(e){
      toastMsg('متحفظش — جرّب تاني');
    }
    if(btn){ btn.disabled=false; btn.textContent='حفظ الأيام' }
    var root=$('clientProfileContent'); if(root) paint(root,cid,days);
  }

  async function load(cid){
    var S=st(), tid=tidOf(cid);
    if(!tid||!S.api||!S.db) return;
    try{
      var snap=await S.api.getDoc(S.api.doc(S.db,'trainees',tid));
      if(snap&&snap.exists&&snap.exists()){
        var d=snap.data()||{};
        if(Array.isArray(d.reminderDays)){
          var o=readLS(); o[cid]=d.reminderDays; writeLS(o);
          var root=$('clientProfileContent');
          if(root&&$('profileClient')&&$('profileClient').value===cid) paint(root,cid,d.reminderDays);
        }
      }
    }catch(e){}
  }

  function deco(){
    var root=$('clientProfileContent'), sel=$('profileClient');
    if(!root||!sel||!sel.value) return;
    var cid=sel.value, box=$('cshReminderDays');
    if(box&&box.getAttribute('data-cid')===cid) return;
    paint(root,cid,state(cid));
    load(cid);
  }

  var orig=window.renderClientProfile;
  if(typeof orig==='function'){
    window.renderClientProfile=function(){ var r=orig.apply(this,arguments); try{ deco() }catch(e){} return r };
  } else {
    document.addEventListener('DOMContentLoaded',function(){
      var o=window.renderClientProfile;
      if(typeof o==='function') window.renderClientProfile=function(){ var r=o.apply(this,arguments); try{ deco() }catch(e){} return r };
    });
  }
  window.CSHReminderDays={deco:deco,save:save};
})();
