/* csh-devices-v1: قفل رابط المتدرب على أجهزة معيّنة.
   - القايمة في trainees/{tid}/devices/{uid} — الكابتن وحده يكتبها (قواعد Firestore).
   - الجهاز اللي مش في القايمة بيتقفل عليه الرابط ويقول للمتدرب يكلّم الكابتن.
   - كل الدوال هنا عالمية (window) عشان تطبيق الكابتن يستدعيها من الكارت.
   مفيش أي مكتبة خارجية ومفيش أي خدمة مدفوعة. */
(function(){
  'use strict';
  function S(){ return window.__cshS || null; }
  function api(){ var s=S(); return s && s.api ? s.api : null; }
  function db(){ var s=S(); return s && s.db ? s.db : null; }
  function note(m){ try{ (typeof window.toast==='function') ? window.toast(m) : console.warn(m); }catch(e){} }
  function withTimeout(p,ms,label){ return new Promise(function(res,rej){ var t=setTimeout(function(){rej(new Error((label||'net')+'-timeout'))},ms||12000); Promise.resolve(p).then(function(v){clearTimeout(t);res(v)},function(e){clearTimeout(t);rej(e)}) }); }
  function esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}) }

  /* اسم مقروء للجهاز بدل سطر المتصفح الطويل */
  function devShort(ua){
    var s=String(ua||'').replace(/^جهاز\s*\|\s*/,''),os='',br='';
    if(/iPhone/i.test(s))os='آيفون';else if(/iPad/i.test(s))os='آيباد';else if(/Android/i.test(s))os='أندرويد';
    else if(/Windows/i.test(s))os='ويندوز';else if(/Macintosh|Mac OS/i.test(s))os='ماك';else if(/Linux/i.test(s))os='لينكس';
    if(/Edg\//i.test(s))br='Edge';else if(/Chrome\//i.test(s))br='كروم';else if(/Firefox\//i.test(s))br='فايرفوكس';else if(/Safari\//i.test(s))br='سفاري';
    if(!os&&!br)return s?('جهاز '+s.slice(0,22)):'جهاز';
    return [os,br].filter(Boolean).join(' • ');
  }

  /* طلبات الأجهزة الجديدة (الجهاز بيسجّل نفسه في accessRequests، والكابتن بس يقراها) */
  window.syncDevices = async function(){
    var A=api(); if(!A||!db())return;
    try{
      var snap=await withTimeout(A.getDocs(A.collection(db(),'accessRequests')),12000,'devices');
      var m={};
      snap.forEach(function(d){
        var x=d.data()||{}; if(!x.tid)return;
        var e=m[x.tid]||(m[x.tid]={pend:[],last:0});
        e.pend.push({uid:String(x.uid||''),at:Number(x.requestedAt)||0,platform:String(x.platform||'')});
        e.last=Math.max(e.last,Number(x.requestedAt)||0);
      });
      window.__cshDevices=m;
      try{ window.renderClients&&window.renderClients(); }catch(e){}
    }catch(e){ console.warn('devices',e&&e.code||e); }
  };

  async function loadDevices(tid){
    var A=api(),D=db(); if(!A||!D)return {allowed:[],pend:[],locked:false};
    var res=await Promise.all([
      withTimeout(A.getDocs(A.collection(D,'trainees',tid,'devices')),12000,'devices').catch(function(){return {forEach:function(){}}}),
      withTimeout(A.getDoc(A.doc(D,'trainees',tid,'linkAccess','status')),12000,'devices').catch(function(){return null})
    ]);
    var dv=res[0],st=res[1],allowed=[];
    try{ dv.forEach(function(d){ var x=d.data()||{}; allowed.push({uid:d.id,at:Number(x.addedAt)||0,label:String(x.label||x.platform||'')}); }); }catch(e){}
    var pend=(((window.__cshDevices||{})[tid]||{}).pend||[]).slice();
    var locked=!!(st&&st.exists&&st.exists()&&st.data().enabled===true&&st.data().devicesOnly===true);
    window.__cshDevData=window.__cshDevData||{};
    window.__cshDevData[tid]={allowed:allowed,pend:pend,locked:locked};
    return window.__cshDevData[tid];
  }

  function panelHTML(tid,d){
    var allowed=(d&&d.allowed)||[];
    var pend=((d&&d.pend)||[]).filter(function(p){return p.uid&&!allowed.some(function(a){return a.uid===p.uid})});
    var btn='border:1px solid var(--line);background:var(--panel2,#efd8b8);color:var(--txt);border-radius:10px;padding:6px 9px;font:700 11.5px Cairo,system-ui;cursor:pointer';
    var okBtn='border:0;background:linear-gradient(135deg,var(--gold2,#f0cc87),var(--gold,#d7ad62));color:#211600;border-radius:10px;padding:6px 10px;font:800 11.5px Cairo,system-ui;cursor:pointer';
    function row(inner){ return '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px dashed var(--line)">'+inner+'</div>'; }
    function lbl(t,sub){ return '<div style="min-width:0"><div style="font:700 12.5px Cairo,system-ui;overflow-wrap:anywhere">'+esc(t)+'</div>'+(sub?'<div style="font:600 11px Cairo,system-ui;color:var(--muted)">'+esc(sub)+'</div>':'')+'</div>'; }
    var aRows=allowed.map(function(a){
      return row(lbl(devShort(a.label), a.at?('اتضاف '+new Date(a.at).toLocaleDateString('ar-EG-u-nu-latn')):'مسموح')
        +'<button type="button" style="'+btn+'" onclick="cshDevRemove(\''+tid+'\',\''+esc(a.uid)+'\')">✕ إزالة</button>');
    }).join('');
    var pRows=pend.map(function(p){
      var safe=devShort(p.platform).replace(/'/g,'');
      return row(lbl(devShort(p.platform), 'طالب يدخل'+(p.at?' • '+new Date(p.at).toLocaleDateString('ar-EG-u-nu-latn'):''))
        +'<button type="button" style="'+okBtn+'" onclick="cshDevAllow(\''+tid+'\',\''+esc(p.uid)+'\',\''+esc(safe)+'\')">✓ اسمح</button>');
    }).join('');
    return '<div style="margin-top:8px;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--panel)">'
      +'<div style="font:800 12.5px Cairo,system-ui;margin-bottom:2px">📱 أجهزة الرابط</div>'
      +'<div style="font:600 11.5px Cairo,system-ui;color:var(--muted);margin-bottom:6px">'+(d&&d.locked?'مقفول على '+allowed.length+' جهاز — أي جهاز تاني مايفتحش':'مفتوح لأي جهاز يفتح الرابط')+'</div>'
      +(aRows||'<div style="font:600 12px Cairo,system-ui;color:var(--muted);padding:5px 0">مفيش أجهزة مسموحة لسه</div>')
      +(pRows?'<div style="font:800 12px Cairo,system-ui;margin:9px 0 2px">طلبات جديدة</div>'+pRows:'')
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'
      +(d&&d.locked
        ? '<button type="button" style="'+btn+'" onclick="cshLinkAccess(\''+tid+'\',\'open\')">🔓 افتح لأي جهاز</button>'
        : '<button type="button" style="'+okBtn+'" onclick="cshLinkAccess(\''+tid+'\',\'lock\')">🔒 اقفل على الأجهزة دي</button>')
      +'</div></div>';
  }

  async function paint(tid){
    var box=document.querySelector('[data-devpanel="'+tid+'"]'); if(!box)return;
    box.innerHTML='<div style="font:600 12px Cairo,system-ui;color:var(--muted);padding:8px 0">بتحميل الأجهزة…</div>';
    try{ var d=await loadDevices(tid); box.innerHTML=panelHTML(tid,d); }
    catch(e){ box.innerHTML='<div style="font:600 12px Cairo,system-ui;color:var(--muted);padding:8px 0">تعذر تحميل الأجهزة — جرّب تاني</div>'; }
  }

  /* حالة الرابط (مفعّل/مش مفعّل) تظهر في كارت المتدرب — من غير ما الكابتن يفتح صفحة تانية */
  window.__cshLinkState=window.__cshLinkState||{};
  var linkLoading={};
  window.cshLoadLinkState=function(tid){
    var A=api(),D=db(); if(!A||!D||!tid)return;
    if(linkLoading[tid])return; linkLoading[tid]=1;
    withTimeout(A.getDoc(A.doc(D,'trainees',tid,'linkAccess','status')),12000,'link')
      .then(function(s){ window.__cshLinkState[tid]=!!(s&&s.exists&&s.exists()&&s.data().enabled===true); })
      .catch(function(){ /* فشل شبكة: ما بنعلّمش حالة غلط */ })
      .then(function(){ linkLoading[tid]=0; try{ window.renderClients&&window.renderClients(); }catch(e){} });
  };

  /* تفعيل الرابط بضغطة من الكارت — من غير أي تأكيد، لأنه قابل للإلغاء في أي وقت */
  window.cshEnableLink=async function(tid){
    var A=api(),D=db(); if(!A||!D||!tid)return;
    try{
      await A.setDoc(A.doc(D,'trainees',tid,'linkAccess','status'),{enabled:true,devicesOnly:false,approvedAt:Date.now(),approvedBy:'coach'},{merge:true});
      window.__cshLinkState[tid]=true;
      note('الرابط اتفعّل ✓ — المتدرب يقدر يسجّل تمرينه دلوقتي');
      try{ window.renderClients&&window.renderClients(); }catch(e){}
    }catch(e){ note('تعذر تفعيل الرابط: '+((e&&e.code)||'خطأ')); }
  };

  window.cshDevPanel=function(tid){    var box=document.querySelector('[data-devpanel="'+tid+'"]'); if(!box)return;
    if(!box.hidden){ box.hidden=true; box.innerHTML=''; return; }
    box.hidden=false; paint(tid);
  };

  window.cshDevAllow=async function(tid,uid,label){
    var A=api(),D=db(); if(!A||!D)return;
    try{
      await A.setDoc(A.doc(D,'trainees',tid,'devices',uid),{uid:uid,addedAt:Date.now(),label:String(label||'').slice(0,120),addedBy:'coach'},{merge:true});
      try{ await A.deleteDoc(A.doc(D,'accessRequests',tid+'_'+uid)); }catch(_){}
      if(window.__cshDevices&&window.__cshDevices[tid])window.__cshDevices[tid].pend=(window.__cshDevices[tid].pend||[]).filter(function(p){return p.uid!==uid});
      note('تم السماح للجهاز');
      paint(tid);
    }catch(e){ note('تعذر السماح للجهاز: '+((e&&e.code)||'خطأ')); }
  };

  window.cshDevRemove=async function(tid,uid){
    var A=api(),D=db(); if(!A||!D)return;
    if(!confirm('الجهاز ده هيتشال من القايمة، وهيتقفل عليه الرابط. نكمّل؟'))return;
    try{
      try{ await A.deleteDoc(A.doc(D,'trainees',tid,'devices',uid)); }catch(_){}
      try{ await A.deleteDoc(A.doc(D,'trainees',tid,'members',uid)); }catch(_){}
      try{ await A.deleteDoc(A.doc(D,'accessRequests',tid+'_'+uid)); }catch(_){}
      note('الجهاز اتشال من القايمة');
      paint(tid);
    }catch(e){ note('تعذر إزالة الجهاز: '+((e&&e.code)||'خطأ')); }
  };

  /* قفل الرابط: بنسجّل كل جهاز معروف قبل ما نقفل (members + الطلبات + القايمة الحالية)
     عشان مفيش جهاز شغّال يتقفل عليه بالغلط. */
  window.cshLinkAccess=async function(tid,mode){
    var A=api(),D=db(); if(!A||!D||!tid)return;
    if(mode==='lock'){
      var uids={};
      try{
        var ms=await withTimeout(A.getDocs(A.collection(D,'trainees',tid,'members')),12000,'members');
        ms.forEach(function(d){ var x=d.data()||{}; uids[d.id]={label:'جهاز مسجّل قبل كده',at:Number(x.addedAt)||0}; });
      }catch(e){}
      (((window.__cshDevices||{})[tid]||{}).pend||[]).forEach(function(p){ if(p.uid&&!uids[p.uid])uids[p.uid]={label:devShort(p.platform),at:p.at}; });
      try{ var cur=await loadDevices(tid); (cur.allowed||[]).forEach(function(a){ if(a.uid)uids[a.uid]={label:a.label,at:a.at}; }); }catch(e){}
      var ids=Object.keys(uids);
      if(!ids.length){ note('لسه مفيش جهاز معروف للمتدرب ده — خليه يفتح الرابط مرة، وبعدها اقفله على أجهزته'); return; }
      if(!confirm('هنقفل الرابط على '+ids.length+' جهاز معروف. أي جهاز تاني مش هيفتح، وهيقول للمتدرب يكلّمك. نكمّل؟'))return;
      try{
        var b=A.writeBatch(D);
        ids.forEach(function(uid){ b.set(A.doc(D,'trainees',tid,'devices',uid),{uid:uid,addedAt:Number(uids[uid].at)||Date.now(),label:String(uids[uid].label||'').slice(0,120),addedBy:'coach'},{merge:true}); });
        await b.commit();
        await A.setDoc(A.doc(D,'trainees',tid,'linkAccess','status'),{enabled:true,devicesOnly:true,approvedAt:Date.now(),approvedBy:'coach'},{merge:true});
        note('الرابط بقى مقفول على '+ids.length+' جهاز');
        paint(tid);
      }catch(e){ note('تعذر قفل الرابط: '+((e&&e.code)||'خطأ')); }
      return;
    }
    if(!confirm('هنفتح الرابط لأي جهاز يفتحه. الأجهزة المسجلة تفضل زي ما هي، وتقدر تقفله تاني في أي وقت. نكمّل؟'))return;
    try{
      await A.setDoc(A.doc(D,'trainees',tid,'linkAccess','status'),{enabled:true,devicesOnly:false,approvedAt:Date.now(),approvedBy:'coach'},{merge:true});
      note('الرابط مفتوح لأي جهاز');
      paint(tid);
    }catch(e){ note('تعذر فتح الرابط: '+((e&&e.code)||'خطأ')); }
  };

  /* أول ما الكابتن يسجّل دخوله، بنجيب عدد الطلبات الجديدة لعرضها في الكارت */
  var tries=0;
  var t=setInterval(function(){
    tries++;
    if(window.__cshS&&window.__cshS.user&&api()){ clearInterval(t); window.syncDevices(); }
    else if(tries>60)clearInterval(t);
  },3000);
})();
