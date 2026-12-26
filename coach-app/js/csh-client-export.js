/* تصدير ملف متدرب واحد: البرنامج والغذاء والسجلات بتاعته هو بس */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
  function ymd(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  var SKIP=/^(csh_last_backup_v1|csh_encyclopedia_meta_v1|csh_chat_|csh_progress_photos_v1|csh_photo_pull_|csh_needs_seen_v1|csh_needs_lastseen_v1|csh_theme|csh_lang|csh_fx|csh_snd|csh_splash|csh_autosync_v1|csh_online_cfg_v1|csh_online_links_v1|csh_nudged)/;
  function mine(v,cid){
    if(Array.isArray(v))return v.filter(function(x){return x&&typeof x==='object'&&(x.clientId===cid||x.cid===cid)});
    if(v&&typeof v==='object'){
      if(v[cid]!=null){var o={};o[cid]=v[cid];return o}
      return null;
    }
    return null;
  }
  function build(cid){
    var clients=jget('csh_clients_v1',[]),client=(clients||[]).filter(function(c){return c&&c.id===cid})[0]||null;
    var out={app:'Coach Shshtawi Training System',version:3,schema:2,scope:'client',clientId:cid,clientName:client?String(client.name||''):'',createdAt:new Date().toISOString(),data:{},raw:[]};
    if(client)out.data.csh_clients_v1=[client];
    for(var i=0;i<localStorage.length;i++){
      var k=localStorage.key(i);
      if(!k||k.indexOf('csh_')!==0||SKIP.test(k))continue;
      if(k==='csh_clients_v1')continue;
      var raw=localStorage.getItem(k);if(raw==null||raw.length<3)continue;
      var v;try{v=JSON.parse(raw)}catch(e){continue}
      var f=mine(v,cid);if(f&&(!Array.isArray(f)||f.length))out.data[k]=f;
    }
    var progs=jget('coachShshtawyPrograms',[]),pid=client?(client.programId||client.program||client.progId||''):'';
    var myp=(progs||[]).filter(function(p){return p&&(p.clientId===cid||(pid&&(p.id===pid||p.pid===pid||p.name===pid)))});
    if(myp.length)out.data.coachShshtawyPrograms=myp;
    var logs=out.data.csh_logs_v1||[];
    out.summary={logs:logs.length,measurements:(out.data.csh_measurements_v1||[]).length,programs:myp.length,keys:Object.keys(out.data).length};
    return out;
  }
  function run(cid){
    if(!cid)return;
    var data;
    try{data=build(cid)}catch(e){console.error('client export',e);try{window.toast&&window.toast('تعذر تجهيز ملف المتدرب')}catch(_){}return}
    var name=data.clientName||'client';
    var blob=new Blob([JSON.stringify(data)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='Coach-Shshtawi-'+name.replace(/[\\/:*?"<>|]/g,'-')+'-'+ymd()+'.json';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(url)},1500);
    try{window.toast&&window.toast('تم تنزيل ملف '+name+' — البرنامج والسجلات بتاعته بس')}catch(e){}
  }
  window.cshExportClient=run;
  function currentCid(){
    try{if(typeof activeProfileClientId!=='undefined'&&activeProfileClientId)return activeProfileClientId}catch(e){}
    var s=$('profileClient');return s&&s.value?s.value:'';
  }
  function inject(){
    var root=$('clientProfileContent');if(!root)return;
    var cid=currentCid();if(!cid)return;
    if(root.querySelector('#cshClientExport'))return;
    var host=root.querySelector('.profile-hero')||root.querySelector('.profile-stat-grid')||root;
    var box=document.createElement('div');
    box.id='cshClientExport';
    box.className='profile-panel';
    box.style.cssText='margin:12px 0';
    box.innerHTML='<h3>ملف المتدرب</h3><div class="profile-empty" style="margin:0 0 8px">نزّل ملف فيه بيانات المتدرب ده بس: البرنامج والغذاء والسجلات والقياسات — تقدر تبعته له أو تحتفظ بيه.</div><button type="button" class="btn" id="cshClientExportBtn" style="min-height:40px">⬇️ تصدير ملف المتدرب</button>';
    if(host.classList&&host.classList.contains('profile-hero'))host.insertAdjacentElement('afterend',box);else host.insertBefore(box,host.firstChild);
    var b=$('cshClientExportBtn');
    if(b)b.addEventListener('click',function(){run(cid)});
  }
  var o=window.renderClientProfile;
  if(typeof o==='function'){
    window.renderClientProfile=function(){var r=o.apply(this,arguments);try{inject()}catch(e){console.error(e)}return r};
  }
  document.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    if(t.closest('#clientProfileContent')||t.closest('#profileClient'))setTimeout(inject,300);
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(inject,800)});else setTimeout(inject,800);
})();
