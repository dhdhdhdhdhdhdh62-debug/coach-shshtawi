/* ذكر الراحة — «اللهم صل على محمد»
   يتكرر طول الراحة: يشتغل لآخره ← سكوت ثانيتين ← يبدأ من الأول، ويفضل كده لحد ما الراحة تخلص.
   ولما الراحة تخلص يشتغل ذكر الختام بدل صوت الراحة القديم.
   بيحترم كتم المؤثرات ومستوى الصوت، وبيقف فورًا لو المؤقت اتقفل أو المستخدم خرج. */
(function(){
  'use strict';
  var GAP=2000, cur=null, timer=null, running=false;
  function cfg(){try{return JSON.parse(localStorage.getItem('csh_snd_v1_trainee')||localStorage.getItem('csh_snd_v1')||'{}')||{}}catch(e){return{}}}
  function on(){try{return localStorage.getItem('csh_fx')!=='0'}catch(e){return true}}
  function ok(){var g=cfg();return !(g.off&&g.off.rest)}
  function vol(){var g=cfg(),v=typeof g.v==='number'?g.v:.8,m=g.mode==='quiet'?.65:g.mode==='strong'?1.15:1;return Math.max(0,Math.min(1,v*m))}
  function src(k){var S=window.CSH_EMBEDDED_SFX||{};return S[k]||''}
  function stopOne(){if(cur){try{cur.onended=null;cur.pause();cur.currentTime=0}catch(e){}cur=null}}
  function stop(){running=false;if(timer){clearTimeout(timer);timer=null}stopOne()}
  function playRest(){
    if(!running||!on()||!ok())return;
    var u=src('dhikr_rest'); if(!u)return;
    stopOne();
    var a=new Audio(u); a.preload='auto'; a.volume=vol(); cur=a;
    a.onended=function(){ if(!running)return; if(timer)clearTimeout(timer); timer=setTimeout(playRest,GAP) };
    var p=a.play(); if(p&&p.catch)p.catch(function(){});
  }
  function start(){ if(running)return; if(!on()||!ok())return; running=true; playRest() }
  function done(){
    stop(); if(!on()||!ok())return;
    var u=src('dhikr_done'); if(!u)return;
    var a=new Audio(u); a.volume=vol(); var p=a.play(); if(p&&p.catch)p.catch(function(){});
  }
  /* أي تنقل بين صفحات التطبيق بيوقف الذكر فورًا */
  function hook(){
    try{
      var g=window.go;
      if(typeof g==='function'&&!g.__dhikr){
        window.go=function(){ stop(); return g.apply(this,arguments) };
        window.go.__dhikr=1;
      }
    }catch(e){}
  }
  hook();
  /* لو مؤقت الراحة اختفى من الصفحة (المستخدم قفل المؤقت أو خرج من التمرين) الذكر يقف فورًا */
  setInterval(function(){ if(running&&!document.getElementById('rt')) stop() },400);
  document.addEventListener('visibilitychange',function(){ if(document.hidden) stop() });
  window.CSH_DHIKR={start:function(){hook();start()},stop:stop,done:done,isOn:function(){return running}};
})();
