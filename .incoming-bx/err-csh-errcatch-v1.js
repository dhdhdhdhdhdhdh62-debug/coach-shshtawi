/* csh-errcatch-v1: بيسجّل أي خطأ JavaScript بيحصل في التطبيق (الرسالة، الملف، السطر، الـstack)
   في localStorage تحت csh_err_v1، عشان نعرف سببه بدل ما نقول "حصل خطأ". تشخيص مؤقت. */
(function(){
  'use strict';
  var KEY='csh_err_v1', MAX=20;
  function save(o){
    try{
      var a=[];
      try{a=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){a=[]}
      a.push(o); if(a.length>MAX)a=a.slice(a.length-MAX);
      localStorage.setItem(KEY,JSON.stringify(a));
    }catch(e){}
  }
  function rec(msg,file,line,col,stack,extra){
    save({t:new Date().toISOString(),msg:String(msg||''),file:String(file||''),line:line||0,col:col||0,
      stack:String(stack||'').slice(0,1200),page:(location.hash||location.pathname||'').slice(0,80),extra:extra||''});
  }
  window.addEventListener('error',function(e){
    try{
      if(e&&e.target&&e.target!==window){
        rec('RESOURCE: '+((e.target.currentSrc||e.target.src||e.target.href||e.target.tagName)+''),'','','','','');
        return;
      }
      rec(e&&e.message,e&&e.filename,e&&e.lineno,e&&e.colno,(e&&e.error&&e.error.stack)||'','');
    }catch(_){}
  },true);
  window.addEventListener('unhandledrejection',function(e){
    try{
      var r=(e&&e.reason)||{};
      rec('REJECT: '+((r&&(r.code||r.message))||String(r)),'','','',(r&&r.stack)||'','');
    }catch(_){}
  });
  window.cshErrRead=function(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}};
  window.cshErrClear=function(){try{localStorage.removeItem(KEY)}catch(e){}};
})();
