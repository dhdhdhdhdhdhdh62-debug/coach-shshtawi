/* مزامنة ملفات الكابتن مع السحابة
   المحلي هو الأصل. السحابة مرآة عند coachData/{uid}.
   قواعد: ممنوع نمسح محلي، وممنوع نكتب سحابي فوق محلي فيه بيانات.
   اللي بيتزامن: ملفات الكابتن اللي مش موجودة في السحابة أصلاً.
   اللي مش بيتزامن: سجلات المتدربين والصور والقياسات — دي أصلها في السحابة تحت كل متدرب. */
(function(){
'use strict';
var KEYS=['csh_clients_v1','coachShshtawyPrograms','csh_phones_v1','csh_nutrition_v1','csh_payments_v1',
          'csh_goals_v1','csh_attendance_v1','csh_online_links_v1','csh_link_prog_v1','csh_coach_profile_v1'];
var COL='coachData', MAXDOC=900000;
var timer=null, dirty=false, busy=false, ready=false, db=null, uid=null, lastPush=0, lastErr='';

function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){console.error("[csh]",e)}}
function isEmpty(v){return v==null||v===''||v==='[]'||v==='{}'||v==='null'}

/* نلتقط أي كتابة على المفاتيح دي */
var _set=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){
  var r=_set.apply(this,arguments);
  try{if(KEYS.indexOf(k)>=0){dirty=true;clearTimeout(timer);timer=setTimeout(function(){push()},2500)}}catch(e){}
  return r;
};

async function gz(s){
  var st=new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'));
  var buf=new Uint8Array(await new Response(st).arrayBuffer());
  var bin='';for(var i=0;i<buf.length;i++)bin+=String.fromCharCode(buf[i]);
  return btoa(bin);
}
async function unz(b64){
  var bin=atob(b64),arr=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
  var st=new Blob([arr]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(st).text();
}

async function readDoc(){
  var F=await fsApi(); var sn=await F.getDoc(F.doc(db,COL,uid));
  return sn.exists()?sn.data():null;
}

var _fs=null;
async function fsApi(){
  if(_fs)return _fs;
  var app=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
  var fs=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
  var au=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
  var a=app.getApp();db=fs.getFirestore(a);
  var A=au.getAuth(a);if(A.authStateReady)await A.authStateReady();
  var u=A.currentUser;if(!u||u.isAnonymous)return null;
  uid=u.uid;_fs=fs;return fs;
}

/* استرجاع: بيحط السحابي في المحلي بس لو المحلي فاضي. عمره ما يكتب فوق محلي فيه بيانات */
async function restore(){
  var F=await fsApi();if(!F)return {ok:false,why:'signed-out'};
  var d=await readDoc();if(!d||!d.stores)return {ok:true,restored:0,empty:true};
  var n=0;
  for(var i=0;i<KEYS.length;i++){
    var k=KEYS[i],pack=d.stores[k];if(!pack||!pack.b64)continue;
    if(!isEmpty(get(k)))continue;                    /* المحلي فيه بيانات — سيبناها */
    try{var txt=await unz(pack.b64);if(txt&&!isEmpty(txt)){set(k,txt);n++}}catch(e){}
  }
  return {ok:true,restored:n};
}

/* رفع: بياخد المحلي كله ويكتبه مرآة */
async function push(){
  if(busy)return {ok:false,why:'busy'};
  busy=true;dirty=false;
  try{
    var F=await fsApi();if(!F)return {ok:false,why:'signed-out'};
    var stores={},total=0,skipped=[];
    for(var i=0;i<KEYS.length;i++){
      var k=KEYS[i],v=get(k);
      if(isEmpty(v))continue;
      var b64=await gz(v);
      if(total+b64.length>MAXDOC){skipped.push(k);continue}
      total+=b64.length;stores[k]={b64:b64,len:v.length,at:Date.now()};
    }
    await F.setDoc(F.doc(db,COL,uid),{v:1,at:Date.now(),enc:'gzip-b64',keys:Object.keys(stores),skipped:skipped,stores:stores},{merge:true});
    lastPush=Date.now();
    try{localStorage.setItem('csh_sync_last_v1',String(lastPush))}catch(e){}
    return {ok:true,keys:Object.keys(stores),bytes:total,skipped:skipped};
  }catch(e){lastErr=String(e&&e.code||e);return {ok:false,why:lastErr}}
  finally{busy=false}
}

async function boot(){
  try{
    var F=await fsApi();
    if(!F){setTimeout(boot,10000);return}
    ready=true;
    var r=await restore();
    await push();                                   /* backfill أول مرة + مرآة دائمة */
    setInterval(function(){if(dirty)push()},20000);
    window.CSH_SYNC={push:push,restore:restore,readDoc:readDoc,status:function(){return {uid:uid,ready:ready,lastPush:lastPush,lastErr:lastErr}}};
  }catch(e){lastErr=String(e&&e.code||e);setTimeout(boot,12000)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,2500)});else setTimeout(boot,2500);
})();

/* ===== بند 3: شبكة أمان للسحب التلقائي — الكابتن مايحتاجش يدوس «سحب سجلاته» =====
   السحب التلقائي الأصلي بيشتغل أول فتح وعند الرجوع للواجهة بعد ١٠ دقايق.
   دي شبكة أمان كل ٣٠ دقيقة لو الصفحة فضلت مفتوحة، مع احترام وضع عدم الاتصال. */
(function(){
  var LAST = 0, EVERY = 30 * 60 * 1000;
  function links(){ try{ return JSON.parse(localStorage.getItem('csh_online_links_v1') || '{}') || {}; }catch(e){ return {}; } }
  function pullAll(force){
    try{
      if(!window.cshPullClient) return;
      if(!navigator.onLine) return;
      if(!force && document.visibilityState === 'hidden') return;
      var now = Date.now();
      if(!force && now - LAST < EVERY) return;
      var l = links(), ids = Object.keys(l).filter(function(cid){ return l[cid] && l[cid].tid; });
      if(!ids.length) return;
      LAST = now;
      var i = 0;
      (function step(){
        if(i >= ids.length) return;
        var cid = ids[i++];
        try{ Promise.resolve(window.cshPullClient(cid)).catch(function(){}).then(step, step); }
        catch(e){ step(); }
      })();
    }catch(e){}
  }
  setTimeout(function(){ pullAll(true); }, 8000);
  setInterval(function(){ pullAll(false); }, 60000);
  addEventListener('online', function(){ pullAll(true); });
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'visible') pullAll(false); });
})();
