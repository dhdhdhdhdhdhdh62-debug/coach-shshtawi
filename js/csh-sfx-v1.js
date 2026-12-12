/* ===== csh-sfx-v1: مؤثرات صوتية (حديد، عصافير، صراصير، تنبيهات) — Web Audio، بدون ملفات ===== */
(function(){
if(window.cshSfx)return;
var ctx=null,nb=null,rvc={},ext={},extAudio={},extTried=false,activeAudio=null;
var GROUP={birds:'theme',crickets:'theme',drink:'habit',eat:'habit',click:'ui',iron:'workout'};
function S(){try{var role=location.pathname.toLowerCase().includes('trainee')?'trainee':'coach',g=JSON.parse(localStorage.getItem('csh_snd_v1_'+role)||localStorage.getItem('csh_snd_v1')||'{}')||{};var mult=g.mode==='quiet' ? .65 : g.mode==='strong' ? 1.15 : 1;return{v:Math.max(0,Math.min(1,((typeof g.v==='number'?g.v:.8)*mult))),off:g.muted?{theme:1,habit:1,ui:1,workout:1}:g.off||{}}}catch(e){return{v:.8,off:{}}}}
function fxOn(){try{return localStorage.getItem('csh_fx')!=='0'}catch(e){return true}}
function allowed(k){return fxOn()&&!S().off[GROUP[k]||k]}
function AC(){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;if(!ctx)ctx=new A();return ctx}catch(e){return null}}
function rnd(a,b){return a+Math.random()*(b-a)}
function noise(c){if(nb&&nb.sampleRate===c.sampleRate)return nb;var n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(var i=0;i<n;i++)a[i]=Math.random()*2-1;nb=b;return b}
function rvBuf(c,s,d){var k=s+'_'+d+'_'+c.sampleRate;if(rvc[k])return rvc[k];var n=Math.floor(c.sampleRate*s),b=c.createBuffer(2,n,c.sampleRate);for(var ch=0;ch<2;ch++){var a=b.getChannelData(ch);for(var i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,d)}rvc[k]=b;return b}
var CURVE=null;
function curve(){if(CURVE)return CURVE;var n=1024,a=new Float32Array(n);for(var i=0;i<n;i++){var x=i/(n-1)*2-1;a[i]=Math.tanh(x*1.6)}CURVE=a;return a}
/* ممر الخرج: مستوى الصوت ← تشبّع خفيف ← كومبريسور ← السماعة، مع إرسال ريفيرب اختياري */
function bus(c,level,rv){
 var out=c.createGain();out.gain.value=level*S().v;
 var sh=c.createWaveShaper();sh.curve=curve();
 var cp=c.createDynamicsCompressor();cp.threshold.value=-16;cp.knee.value=10;cp.ratio.value=8;cp.attack.value=.002;cp.release.value=.3;
 out.connect(sh);sh.connect(cp);cp.connect(c.destination);
 var dry=c.createGain();dry.connect(out);var send=null;
 if(rv){var cv=c.createConvolver();cv.buffer=rvBuf(c,rv.s,rv.d);var wet=c.createGain();wet.gain.value=rv.w;send=c.createGain();send.connect(cv);cv.connect(wet);wet.connect(out)}
 return{dry:dry,send:send}}
function wire(c,node,b,s,pn){
 var tail=node;
 if(pn!=null&&c.createStereoPanner){var p=c.createStereoPanner();p.pan.value=pn;node.connect(p);tail=p}
 tail.connect(b.dry);
 if(b.send&&s){var g=c.createGain();g.gain.value=s;tail.connect(g);g.connect(b.send)}}
function osc(c,b,type,f0,f1,t,d,v,att,s,pn){
 var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);
 if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,v),t+(att||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);wire(c,g,b,s,pn);o.start(t);o.stop(t+d+.05)}
function nz(c,b,type,f0,f1,q,t,d,v,att,s,pn){
 var n=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
 n.buffer=noise(c);n.loop=true;fl.type=type;fl.Q.value=q||1;fl.frequency.setValueAtTime(f0,t);
 if(f1&&f1!==f0)fl.frequency.exponentialRampToValueAtTime(f1,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,v),t+(att||.005));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 n.connect(fl);fl.connect(g);wire(c,g,b,s,pn);n.start(t,Math.random()*.8);n.stop(t+d+.05)}

/* ===== 🏋️ بار حديد وزنه تقيل بيقع على الأرض ===== */
function hit(c,b,t,s,first){
 osc(c,b,'sine',120,38,t,.5,1.0*s,.003,.15);               // خبطة الأرض
 osc(c,b,'sine',64,28,t,.75,.9*s,.003,.15);                 // دوي الأرضية
 nz(c,b,'lowpass',1600,140,.7,t,.32,1.0*s,.002,.5);         // صفعة البلاطة
 nz(c,b,'highpass',3800,3800,.7,t,.045,.7*s,.001,.3);       // لحظة الاصطدام المعدنية
 var k=first?1:rnd(.985,1.02);
 [[245,.95,.45],[610,.75,.34],[1130,.6,.28],[1790,.5,.2],[2620,.4,.14],[3550,.3,.1]].forEach(function(p){ // رنين الصلب (توافقيات غير منتظمة)
  osc(c,b,'sine',p[0]*k,p[0]*k*.996,t,p[1]*(.5+.5*s),p[2]*s,.002,.6)})}
function iron(c,t){
 var b=bus(c,.62,{s:1.5,d:2.6,w:.4});
 [[0,1],[.2,.55],[.335,.3],[.44,.15],[.52,.07]].forEach(function(h,i){hit(c,b,t+h[0],h[1],i===0)});
 for(var i=0;i<8;i++)nz(c,b,'bandpass',rnd(2600,5200),1800,3,t+.06+i*.05+rnd(0,.02),.05,.16*(1-i/10),.002,.3); // خشخشة الأطباق
 try{navigator.vibrate&&navigator.vibrate([70,30,120,40,60,30,30])}catch(e){}}

/* ===== 🐦 عصافير الصبح ===== */
function chirp(c,b,t,pts,v,pn,harm){
 var d=pts[pts.length-1][0],o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(pts[0][1],t);
 for(var i=1;i<pts.length;i++)o.frequency.linearRampToValueAtTime(pts[i][1],t+pts[i][0]);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.18);g.gain.linearRampToValueAtTime(0,t+d);
 o.connect(g);
 if(harm){var o2=c.createOscillator(),g2=c.createGain();o2.type='sine';o2.frequency.setValueAtTime(pts[0][1]*2,t);for(var j=1;j<pts.length;j++)o2.frequency.linearRampToValueAtTime(pts[j][1]*2,t+pts[j][0]);g2.gain.value=.18;o2.connect(g2);g2.connect(g);o2.start(t);o2.stop(t+d+.05)}
 wire(c,g,b,.5,pn);o.start(t);o.stop(t+d+.05)}
function sparrow(c,b,t,pn,v){var n=4+Math.floor(Math.random()*4),f=rnd(2800,3500),x=t;for(var i=0;i<n;i++){var ff=f*rnd(.92,1.1);chirp(c,b,x,[[0,ff],[.03,ff*1.28],[.075,ff*.9]],v,pn,true);x+=rnd(.09,.14)}return x-t}
function whistle(c,b,t,pn,v){var f=rnd(2600,3100);chirp(c,b,t,[[0,f],[.13,f*1.3]],v,pn,true);chirp(c,b,t+.2,[[0,f*1.25],[.13,f*.95]],v,pn,true);chirp(c,b,t+.42,[[0,f*1.2],[.38,f*.72]],v*1.1,pn,true);return .85}
function trill(c,b,t,pn,v){
 var o=c.createOscillator(),lf=c.createOscillator(),ld=c.createGain(),g=c.createGain(),d=rnd(.55,.8);
 o.type='sine';o.frequency.setValueAtTime(rnd(3600,4300),t);lf.frequency.value=rnd(26,34);ld.gain.value=520;lf.connect(ld);ld.connect(o.frequency);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.45);g.gain.linearRampToValueAtTime(0,t+d);
 o.connect(g);wire(c,g,b,.5,pn);o.start(t);lf.start(t);o.stop(t+d+.05);lf.stop(t+d+.05);
 chirp(c,b,t+d,[[0,4300],[.14,3000]],v*.9,pn,true);return d+.2}
function dove(c,b,t,pn,v){ // هديل حمامة
 [[0,.2,500],[.28,.22,520],[.58,.5,480]].forEach(function(p){
  var o=c.createOscillator(),vb=c.createOscillator(),vd=c.createGain(),lp=c.createBiquadFilter(),g=c.createGain(),tt=t+p[0],d=p[1];
  o.type='sine';o.frequency.setValueAtTime(p[2]*.93,tt);o.frequency.linearRampToValueAtTime(p[2],tt+d*.3);o.frequency.linearRampToValueAtTime(p[2]*.9,tt+d);
  vb.frequency.value=7;vd.gain.value=6;vb.connect(vd);vd.connect(o.frequency);lp.type='lowpass';lp.frequency.value=1100;
  g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(v,tt+.05);g.gain.linearRampToValueAtTime(0,tt+d);
  o.connect(lp);lp.connect(g);wire(c,g,b,.7,pn);o.start(tt);vb.start(tt);o.stop(tt+d+.05);vb.stop(tt+d+.05)});return 1.2}
function birds(c,t){
 var b=bus(c,.5,{s:1.4,d:3,w:.22});
 sparrow(c,b,t,-.5,.16);whistle(c,b,t+.55,.45,.15);trill(c,b,t+1.45,-.2,.12);
 sparrow(c,b,t+2.15,.6,.13);whistle(c,b,t+2.8,-.6,.13);dove(c,b,t+3.35,.1,.2);sparrow(c,b,t+4.1,.35,.09);
 try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}}

/* ===== 🦗 صراصير الليل ===== */
function cricket(c,b,t,dur,f,pn,v,per,nP,step){
 var o=c.createOscillator(),o2=c.createOscillator(),g2=c.createGain(),g=c.createGain();
 o.type='sine';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.01;g2.gain.value=.18;o2.connect(g2);g2.connect(g);o.connect(g);
 g.gain.setValueAtTime(0,t);
 for(var ct=t+rnd(0,.3);ct<t+dur-.1;ct+=per){
  for(var p=0;p<nP;p++){var pt=ct+p*step;if(pt>t+dur-.1)break;var env=Math.min(1,(pt-t)/.7,(t+dur-pt)/.9);if(env<=0)continue;
   g.gain.setValueAtTime(0,pt);g.gain.linearRampToValueAtTime(v*env,pt+.006);g.gain.linearRampToValueAtTime(0,pt+step*.7)}}
 wire(c,g,b,.4,pn);o.start(t);o2.start(t);o.stop(t+dur+.1);o2.stop(t+dur+.1)}
function crickets(c,t){
 var b=bus(c,.5,{s:1.6,d:2.5,w:.2}),dur=5;
 [[4350,-.85,.07,.46,4,.026],[4600,-.4,.06,.5,3,.03],[4850,.05,.07,.43,5,.024],[5100,.45,.055,.52,4,.027],[5350,.85,.06,.47,3,.029]]
  .forEach(function(p,i){cricket(c,b,t+i*.12,dur,p[0]*rnd(.985,1.015),p[1],p[2],p[3]*rnd(.95,1.08),p[4],p[5])});
 cricket(c,b,t+.3,dur-.3,3900,-.15,.045,1.9,34,.0175); // جرّة مستمرة (trill)
 nz(c,b,'lowpass',380,240,.5,t,dur,.012,1.2,.2);        // نسمة هوا خفيفة
 try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}

/* ===== تنبيهات قصيرة للكابتن ===== */
function ok(c,t){var b=bus(c,.5);osc(c,b,'sine',660,0,t,.16,.35,.012);osc(c,b,'sine',990,0,t+.07,.2,.3,.012)}
function warn(c,t){var b=bus(c,.5);osc(c,b,'triangle',392,0,t,.16,.4,.01);osc(c,b,'triangle',294,0,t+.14,.26,.4,.01);try{navigator.vibrate&&navigator.vibrate([40,40,40])}catch(e){}}
function send(c,t){var b=bus(c,.5,{s:1,d:2.5,w:.2});nz(c,b,'bandpass',500,3200,1.2,t,.28,.5,.1,.4);osc(c,b,'triangle',1175,0,t+.22,.35,.3,.01,.5);osc(c,b,'triangle',1568,0,t+.3,.45,.28,.01,.5)}
function del(c,t){var b=bus(c,.5);osc(c,b,'sine',200,70,t,.22,.6,.005);nz(c,b,'lowpass',900,200,.7,t,.16,.4,.004)}
var SYN={iron:iron,birds:birds,crickets:crickets,ok:ok,warn:warn,send:send,del:del};

/* ===== لو في تسجيلات حقيقية في فولدر sounds/ بتتستخدم بدل الصوت المُولَّد ===== */
function loadExt(c){
 if(extTried)return;extTried=true;
 ['iron','birds','crickets','drink','eat','click','notification','success','rest','save','message','open','warning','delete','del','warn'].forEach(function(n){
  ['mp3'].reduce(function(p,e){return p.then(function(ok){if(ok)return true;return fetch('sounds/'+n+'.'+e).then(function(r){if(!r.ok)return false;return r.arrayBuffer().then(function(a){return new Promise(function(res){c.decodeAudioData(a,function(buf){ext[n]=buf;res(true)},function(){res(false)})})})}).catch(function(){return false})})},Promise.resolve(false))})}
function playExt(c,buf,k){
 var s=c.createBufferSource(),g=c.createGain();s.buffer=buf;g.gain.value=S().v;s.connect(g);g.connect(c.destination);var T0=c.currentTime;g.gain.setValueAtTime(S().v,T0+1.85);g.gain.linearRampToValueAtTime(0,T0+2);s.start(T0);s.stop(T0+2);
 try{if(k==='iron'&&navigator.vibrate)navigator.vibrate([70,30,120,40,60])}catch(e){}}

function play(k){
 if(!allowed(k))return;
 var c=AC();if(!c)return;
 var go=function(){
  if(c.state!=='running')return;
  loadExt(c);
  if(ext[k]){playExt(c,ext[k],k);return}
  if(!extAudio[k]){extAudio[k]=new Audio((window.CSH_EMBEDDED_SFX&&window.CSH_EMBEDDED_SFX[k==='del'?'delete':k==='warn'?'warning':k])||'');extAudio[k].preload='auto'}
  if(extAudio[k]){try{if(activeAudio&&activeAudio!==extAudio[k]){activeAudio.pause();activeAudio.currentTime=0}activeAudio=extAudio[k];extAudio[k].currentTime=0;extAudio[k].volume=S().v;var pr=extAudio[k].play();if(pr&&pr.catch)pr.catch(function(){});clearTimeout(window.__cshSfxT);var _ea=extAudio[k];window.__cshSfxT=setTimeout(function(){try{_ea.pause();_ea.currentTime=0}catch(e){}},2000)}catch(e){}}
  else if(SYN[k])SYN[k](c,c.currentTime+.04);
 };
 if(c.state==='running')go();else{try{var r=c.resume();if(r&&r.then)r.then(go,function(){});else go()}catch(e){}}}
window.cshSfx={play:play,ctx:AC};

/* فك قفل الصوت عند أول لمسة (iOS/Chrome) وتحميل التسجيلات الحقيقية لو موجودة */
['pointerdown','touchstart','keydown'].forEach(function(ev){window.addEventListener(ev,function h(){var c=AC();if(c){try{c.resume()}catch(e){}loadExt(c)}window.removeEventListener(ev,h,true)},true)});

/* لمس اللوجو = برق ⚡ */
document.addEventListener('click',function(e){var l=e.target&&e.target.closest&&e.target.closest('.hrow .logo,.brand-v3 .logo-svg,.brand-v3 .wordmark');if(!l||!window.cshZap||!fxOn()||S().off.logo)return;window.cshZap()},false);

/* تبديل الثيم: ليل→نهار = عصافير، نهار→ليل = صراصير */
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest&&e.target.closest('#thm');if(!b)return;
 var toLight=document.documentElement.dataset.theme!=='light';
 play(toLight?'birds':'crickets')},true);
})();

/* ===== الكابتن: برق عند أول لمسة + مؤثرات على رسائل التطبيق + زرار تشغيل/إيقاف ===== */
(function(){
var P=window.cshSfx;if(!P)return;
function fxOn(){try{return localStorage.getItem('csh_fx')!=='0'}catch(e){return true}}
function lgOn(){try{var g=JSON.parse(localStorage.getItem('csh_snd_v1')||'{}')||{};return !(g.off&&g.off.logo)}catch(e){return true}}
window.addEventListener('pointerdown',function(){var k='csh_zap_gest';try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}
 if(window.__zapTry||!window.cshZap||!fxOn()||!lgOn())return;window.cshZap()},{once:true,capture:true});
var last=0;
function cls(m){
 if(/^تم حذف/.test(m))return 'del';
 if(/مش جاهز/.test(m))return 'ok';
 if(/^(اكتب|أضف|اختار|راجع|افتح برنامج)|تعذّر|تعذر|ممتلئة/.test(m))return 'warn';
 if(/^تم حفظ البرنامج/.test(m))return 'iron';
 if(/اتبعت|اتحفظ وبعت|بيتبعت/.test(m))return 'send';
 if(/^تم (حفظ|تسجيل|إضافة|نسخ|فتح|ربط)|^تمت إضافة|^اتحفظ|^اتنسخ|✓|✅/.test(m))return 'ok';
 return ''}
var T=window.toast;
if(typeof T==='function'&&!T.__sfx){var w=function(m){var r=T.apply(this,arguments);try{var k=cls(String(m==null?'':m)),n=Date.now();if(k&&n-last>350){last=n;P.play(k)}}catch(e){}return r};w.__sfx=1;window.toast=w}
function mk(){var a=document.getElementById('csnBtn');if(!a)return false;if(document.getElementById('sfxBtn'))return true;
 var b=document.createElement('button');b.id='sfxBtn';b.type='button';b.className='btn';b.style.cssText=a.style.cssText+';margin-inline-start:6px';
 function lab(){b.textContent=fxOn()?'🔊 المؤثرات الصوتية: شغالة':'🔇 المؤثرات الصوتية: مقفولة'}lab();
 b.onclick=function(){try{localStorage.setItem('csh_fx',fxOn()?'0':'1')}catch(e){}lab();if(fxOn())P.play('ok')};
 a.parentNode.insertBefore(b,a.nextSibling);return true}
var n=0;(function t(){if(mk()||++n>20)return;setTimeout(t,300)})();
})();
