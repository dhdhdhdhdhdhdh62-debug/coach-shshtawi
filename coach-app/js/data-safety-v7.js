(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var E=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var LAST='csh_last_backup_v1',META='csh_encyclopedia_meta_v1',QUOTA=5000000;
function say(m){try{toast(m)}catch(e){}}
/* إصلاح: التوست الأصلي كان مؤقّته القديم بيقفل الرسالة الجديدة بدري */
var _tt;
/* اللوجو بيتحمّل بدري، عشان أي طباعة/PDF أول ما تدوس تلاقي الصورة جاهزة */
try{var _cshLogo=new Image();_cshLogo.src='../assets/logo/logo-mark.png'}catch(e){}
/* رسايل الكابتن بقت على الموديول الموحّد (assets/csh-msg-v1.js): العادية فوق الشاشة
   3 ثواني، والتحذير بيفضل بإطار أحمر وزر إغلاق. اللوجو القديم تحت بيفضل كخطة احتياطية
   لو الموديول ما اتحمّلش. */
window.toast=function(msg){try{if(window.cshMsg)return window.cshMsg(msg)}catch(e){}var t=$('toast');if(!t)return;t.textContent=msg;t.classList.remove('hidden');clearTimeout(_tt);_tt=setTimeout(function(){t.classList.add('hidden')},String(msg).length>60?4500:2600)};

/* ---------- تنظيف النسخ المؤقتة قبل الدمج ----------
   كل مرة cshDedupePrograms بتشيل تكرار بتكتب نسخة كاملة من البرامج قبل المسح
   بمفتاح csh_backup_before_dedupe_<time> — ومحدش بيقراها بعد كده، فبتتراكم وتاكل
   من حد localStorage (5 ميجا) لحد ما الكتابة تبدأ تفشل. بنسيب أحدث نسخة واحدة
   كأمان ونشيل الباقي. البرامج نفسها في مكانها وفي النسخة السحابية. */
function cshCleanupDedupeBackups(){
 try{
  var keys=[];
  for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('csh_backup_before_dedupe_')===0)keys.push(k)}
  if(keys.length<2)return 0;
  keys.sort();
  var removed=0;
  for(var j=0;j<keys.length-1;j++){try{localStorage.removeItem(keys[j]);removed++}catch(e){}}
  return removed;
 }catch(e){return 0}
}
window.cshCleanupDedupeBackups=cshCleanupDedupeBackups;
try{setTimeout(function(){try{var n=cshCleanupDedupeBackups();if(n)window.__cshDedupeCleaned=n}catch(e){}},1200)}catch(e){}

/* ---------- حارس المساحة: أي حفظ يفشل بسبب امتلاء التخزين يطلّع تحذير واضح ---------- */
var rawSet=Storage.prototype.setItem;
(function(){
 var lastWarn=0;
 function isQuota(e){return !!e&&(e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED'||e.code===22||e.code===1014)}
 Storage.prototype.setItem=function(k,v){
  try{return rawSet.call(this,k,v)}
  catch(e){
   if(isQuota(e)&&Date.now()-lastWarn>4000){lastWarn=Date.now();say('تحذير: المساحة ممتلئة والتعديل الأخير ما اتحفظش. خد نسخة احتياطية وامسح صور قديمة.')}
   throw e;
  }
 };
})();
function rawStore(k,v){return rawSet.call(localStorage,k,v)}

/* ---------- مخزن واحد للبيانات المشتركة (csh_clients_v1 / csh_phones_v1) ----------
   قبل كده كل شاشة كانت بتقرا القايمة كلها، تعدّلها، وتكتبها كلها — فأي تعديل تاني في نفس
   اللحظة (تاب تاني أو شاشة تانية) كان بيتكتب فوقه ويضيع. الكتابة بقت من مكان واحد:
   بيقرا آخر نسخة محفوظة في نفس اللحظة، يعدّل المطلوب بس، وبعدين يكتب. */
window.cshStore=(function(){
 function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
 function jset(k,v){localStorage.setItem(k,JSON.stringify(v))}
 function tell(k){try{window.dispatchEvent(new CustomEvent('csh-store-changed',{detail:{key:k}}))}catch(e){}}
 function clients(){var a=jget('csh_clients_v1',[]);return Array.isArray(a)?a:[]}
 function phones(){var m=jget('csh_phones_v1',{});return (m&&typeof m==='object')?m:{}}
 /* بصمة لكل حقل: بنقارن السجل قبل التعديل وبعده، وبنختم وقت التعديل على الحقول اللي اتغيرت بس.
    كده لما جهازين يعدّلوا نفس المتدرب، كل حقل بياخد أحدث قيمة بتاعته بدل ما السجل كله يتبدل.
    الختم ده بيستخدمه الدمج في csh-clients-cloud-v1، والكود القديم بيتجاهله. */
 function stampFields(prev,row){
  try{
   if(!row||row.id==null)return;
   var f=(row.f&&typeof row.f==='object')?row.f:{};
   var now=Date.now();
   Object.keys(row).forEach(function(k){
    if(k==='f'||k==='dup')return;
    var a=prev?prev[k]:undefined,b=row[k];
    var same=(typeof a==='object'&&a!==null)||(typeof b==='object'&&b!==null)?JSON.stringify(a)===JSON.stringify(b):a===b;
    if(!prev||!same)f[k]=now;
   });
   if(prev)Object.keys(f).forEach(function(k){if(!(k in row))delete f[k]});
   if(Object.keys(f).length)row.f=f;
  }catch(e){}
 }
 function writeClients(fn){
  var a=clients(),before={};
  a.forEach(function(r){if(r&&r.id!=null)before[String(r.id)]=r});
  var out=fn(a);
  if(out!==false){
   a.forEach(function(r){if(!r||r.id==null)return;stampFields(before[String(r.id)],r)});
   jset('csh_clients_v1',a);
  }
  tell('csh_clients_v1');return out;
 }
 function writePhones(fn){var m=phones(),out=fn(m);if(out!==false)jset('csh_phones_v1',m);tell('csh_phones_v1');return out}
 function sameId(x,id){return x&&String(x.id)===String(id)}
 return {
  clients:clients,phones:phones,
  updateClients:writeClients,updatePhones:writePhones,
  upsertClient:function(c){if(!c||!c.id)return false;return writeClients(function(a){var i=a.findIndex(function(x){return sameId(x,c.id)});if(i>=0)a[i]=c;else a.unshift(c);return c})},
  patchClient:function(id,patch){return writeClients(function(a){var c=a.find(function(x){return sameId(x,id)});if(!c)return false;for(var k in patch){if(Object.prototype.hasOwnProperty.call(patch,k))c[k]=patch[k]}return c})},
  removeClient:function(id){return writeClients(function(a){var i=a.findIndex(function(x){return sameId(x,id)});if(i<0)return false;a.splice(i,1);return true})},
  phoneOf:function(id){return phones()[id]||''},
  setPhone:function(id,phone){return writePhones(function(m){var d=String(phone||'');if(d)m[id]=d;else delete m[id];return d})},
  delPhone:function(id){return writePhones(function(m){delete m[id];return true})}
 };
})();

/* ---------- بيانات التخزين ---------- */
var LABELS={csh_progress_photos_v1:'صور التقدم',csh_exercise_media_v1:'صور التمارين',csh_clients_v1:'ملفات المتدربين (والصور الشخصية)',csh_custom_templates_v1:'قوالبي',csh_logs_v1:'سجل الأداء',coachShshtawyPrograms:'البرامج',csh_payments_v1:'المدفوعات',csh_measurements_v1:'القياسات',csh_attendance_v1:'الحضور'};
function isDataKey(k){return k!==LAST&&k!==META&&(/^csh_/.test(k)||k==='coachShshtawyPrograms')}
function allKeys(){var a=[];for(var i=0;i<localStorage.length;i++)a.push(localStorage.key(i));return a}
/* الحجم الحقيقي اللي في localStorage — بالقراءة الأصلية مش المعدّلة.
   المفاتيح اللي اتنقلت لـIndexedDB بيفضل مكانها في localStorage []، فبتتحسب بحجمها الحقيقي بس.
   الكارت غرضه ينبّه قبل ما localStorage يتملى، فالرقم لازم يكون اللي بيتخزن فعلًا. */
var rawGet=Storage.prototype.getItem;
function storedGet(k){try{return rawGet.call(localStorage,k)}catch(e){return null}}
function sizeOf(k){var v=storedGet(k);return k.length+(v?v.length:0)}
function usage(){var t=0;allKeys().forEach(function(k){t+=sizeOf(k)});return t}
function topKey(){var best=null,bs=0;allKeys().forEach(function(k){var s=sizeOf(k);if(s>bs){bs=s;best=k}});return best?{label:LABELS[best]||best,size:bs}:null}
function hasData(){return allKeys().some(function(k){if(!isDataKey(k)||k==='csh_exercise_favorites_v1')return false;var v=localStorage.getItem(k);return !!v&&v.length>20})}
function lastBackup(){try{var v=localStorage.getItem(LAST);var d=v?new Date(v):null;return d&&!isNaN(d)?d:null}catch(e){return null}}
function daysSince(d){return Math.floor((Date.now()-d.getTime())/864e5)}
function fmtSize(n){return n>=1e6?(n/1e6).toFixed(1)+' ميجا':Math.round(n/1e3)+' كيلو'}
/* مساحة الجهاز الحقيقية (IndexedDB + الكاش + الكل) من المتصفح نفسه — مش تقدير.
   localStorage سقفه 5 ميجا بس، فبنعرضه كسطر فرعي لما يقرب من حدّه، والرقم الأساسي
   هو مساحة الجهاز عشان ما يبانش إن التطبيق متملي وهو مش متملي. */
var DEV={usage:0,quota:0,pct:0,at:0};
function refreshDevEstimate(cb){
 try{
  if(!navigator.storage||!navigator.storage.estimate){if(cb)cb();return}
  navigator.storage.estimate().then(function(e){
   DEV.usage=e.usage||0;DEV.quota=e.quota||0;
   DEV.pct=DEV.quota?Math.min(100,Math.round(DEV.usage/DEV.quota*100)):0;
   DEV.at=Date.now();
   if(cb)cb();
  }).catch(function(){if(cb)cb()});
 }catch(e){if(cb)cb()}
}
/* نصيحة على حسب اللي مالي المكان فعلًا — ممنوع نقول «احذف صور» وده مش السبب */
function spaceAdvice(top){
 var l=String(top&&top.label||'');
 if(/صور التقدم/.test(l))return 'صغّر الصور القديمة من الزرار اللي تحت';
 if(/قبل الدمج/.test(l))return 'نسخ مؤقتة قديمة بتتنضف لوحدها مع فتح التطبيق';
 if(/صور التمارين/.test(l))return 'صور التمارين — صغّرها من الزرار اللي تحت';
 if(l)return 'الأكبر: '+l+' — خد نسخة احتياطية قبل أي تنظيف';
 return 'شوف أكبر بند تحت';
}

function status(){
 var used=usage(),pct=Math.min(100,Math.round(used/QUOTA*100)),lb=lastBackup(),has=hasData(),bk,cb=Number(localStorage.getItem('cshx_bk_at'))||0,cloud=false;
 if(cb&&(!lb||cb>lb.getTime())){lb=new Date(cb);cloud=true}
 if(!has)bk={level:'ok',text:'لسه مفيش بيانات تحتاج نسخة احتياطية'};
 else if(!lb)bk={level:'bad',text:'لم تأخذ نسخة احتياطية بعد'};
 else{var d=daysSince(lb),nm=cloud?'آخر نسخة سحابية':'آخر نسخة احتياطية';bk={level:d>=7?'warn':'ok',text:d<=0?nm+': النهارده':nm+' من '+d+' يوم'}}
 var sl=pct>=90?'bad':pct>=70?'warn':'ok';
 var worst=(bk.level==='bad'||sl==='bad')?'bad':(bk.level==='warn'||sl==='warn')?'warn':'ok';
 return {used:used,pct:pct,bk:bk,sl:sl,worst:worst,top:topKey(),has:has,quota:QUOTA};
}

/* ---------- كارت "حماية بياناتك" في الرئيسية ---------- */
function ensureCard(){
 var home=$('page-home');if(!home)return null;
 var c=$('cshDataCard');
 if(!c){c=document.createElement('section');c.id='cshDataCard';c.className='home-panel csh-data';
  var kp=home.querySelector('.home-kpis');if(kp&&kp.parentNode)kp.parentNode.insertBefore(c,kp.nextSibling);else home.insertBefore(c,home.firstChild)}
 return c;
}
function refreshCard(){
 var c=ensureCard();if(!c)return;var s=status();
 try{c.dataset.pct=String(s.pct);c.dataset.used=String(s.used);c.dataset.quota=String(s.quota);c.dataset.bk=s.bk.level;c.dataset.has=s.has?'1':'0'}catch(e){}
 var pill={ok:'مطمئن',warn:'محتاج انتباه',bad:'محتاج إجراء'}[s.worst];
 c.innerHTML='<div class="home-panel-head"><div><h3>حماية بياناتك</h3><p>'+(Number(localStorage.getItem('cshx_bk_at'))?'بياناتك على الجهاز ده ومعاها نسخة سحابية مشفرة بتتحدث تلقائيًا':'بياناتك محفوظة على الجهاز ده فقط — النسخة الاحتياطية هي أمانك')+'</p></div><span class="csh-pill '+s.worst+'">'+pill+'</span></div>'
  +'<div class="csh-row"><span class="csh-dot '+s.bk.level+'"></span><span>'+E(s.bk.text)+'</span></div>'
  +'<div class="csh-bar '+s.sl+'" role="progressbar" aria-valuenow="'+s.pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="المساحة المستخدمة في التخزين المحلي"><i style="width:'+Math.max(2,s.pct)+'%"></i></div>'
  +'<div class="csh-sub">'+((DEV.quota)?('مساحة الجهاز: '+fmtSize(DEV.usage)+' من '+(Math.round(DEV.quota/1e9*10)/10)+' جيجا ('+DEV.pct+'٪) • '):'')+'التخزين المحلي (localStorage): '+s.pct+'٪ من 5 ميجا'+(s.top&&s.pct>=30?' • الأكبر: '+E(s.top.label):'')+(s.sl!=='ok'?' — '+E(spaceAdvice(s.top)):'')+' • الصور والسجلات الكبيرة في مخزن IndexedDB على نفس الجهاز ومش محسوبة في رقم localStorage</div>'
  +'<div class="csh-row" id="cshCloudRow"><span class="csh-dot" id="cshCloudDot"></span><span id="cshCloudTxt">النسخة السحابية: بنتحقق…</span></div>'
  +'<div class="csh-actions"><button type="button" class="btn primary" id="cshCloudBtn" data-csh="cloudauto">تشغيل النسخ التلقائي</button><button type="button" class="btn" data-csh="export">نسخة احتياطية الآن</button><button type="button" class="btn" data-csh="restore">استعادة نسخة</button><button type="button" class="btn" data-csh="trash">سلة المحذوفات</button><button type="button" class="btn" data-csh="audit">سجل التغييرات</button><button type="button" class="btn" data-shrink>صغّر الصور القديمة</button></div>';
 try{cloudStatus()}catch(e){}
 try{if(Date.now()-DEV.at>60000)refreshDevEstimate(function(){try{refreshCard()}catch(e){}})}catch(e){}
}

/* ---------- تصدير ---------- */
function ymd(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function exportBackup(){
 var data={app:'Coach Shshtawy Training System',version:3,schema:2,createdAt:new Date().toISOString(),lastBackup:new Date().toISOString(),data:{},raw:[]};
 allKeys().filter(isDataKey).sort().forEach(function(k){var v=localStorage.getItem(k);if(v===null)return;
  try{data.data[k]=JSON.parse(v)}catch(e){data.data[k]=v;data.raw.push(k)}});
 var n=Object.keys(data.data).length;
 if(!n){say('مفيش بيانات تتحفظ في نسخة احتياطية لسه');return}
 var blob=new Blob([JSON.stringify(data)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='Coach-Shshtawy-Backup-'+ymd()+'.json';document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){URL.revokeObjectURL(url)},1500);
 try{rawStore(LAST,new Date().toISOString())}catch(e){}
 refreshCard();say('تم تنزيل النسخة الاحتياطية — احتفظ بالملف في مكان آمن (Drive أو واتساب لنفسك)');
}

/* ---------- استعادة (مع تراجع تلقائي لو فشلت) ---------- */
function fail(m){say(m)}
function restoreFromFile(file){
 if(!file)return;
 var r=new FileReader();
 r.onerror=function(){fail('تعذر قراءة الملف')};
 r.onload=function(){
  var obj;try{obj=JSON.parse(r.result)}catch(e){return fail('الملف ده مش نسخة احتياطية صالحة')}
  if(!obj||typeof obj.data!=='object'||!obj.data)return fail('الملف مش نسخة من التطبيق ده');
  var keys=Object.keys(obj.data).filter(isDataKey);
  if(!keys.length)return fail('الملف لا يحتوي بيانات متوافقة');
  var when='';try{when=obj.createdAt?new Date(obj.createdAt).toLocaleString('ar-EG-u-nu-latn'):''}catch(e){}
  if(!confirm('استعادة '+keys.length+' مجموعة بيانات'+(when?' من نسخة بتاريخ '+when:'')+'؟\nالبيانات الحالية في نفس المجموعات هتتبدل. لو حصل خطأ هنرجّع بياناتك زي ما كانت.'))return;
  var snap={};keys.forEach(function(k){snap[k]=localStorage.getItem(k)});
  var raw=Array.isArray(obj.raw)?obj.raw:[];
  try{
   keys.forEach(function(k){var v=obj.data[k];rawStore(k,raw.indexOf(k)>-1&&typeof v==='string'?v:JSON.stringify(v))});
  }catch(e){
   keys.forEach(function(k){try{if(snap[k]===null)localStorage.removeItem(k);else rawStore(k,snap[k])}catch(_){}});
   return fail('المساحة مش كفاية لاستعادة النسخة — بياناتك الحالية ما اتغيرتش');
  }
  /* ختم النسخة بييجي مع الملف نفسه، فجهاز تاني مايفضلش فاكر إن مفيش نسخة */
  try{if(obj.lastBackup){var lbd=new Date(obj.lastBackup);if(!isNaN(lbd))rawStore(LAST,lbd.toISOString())}}catch(e){}
  say('تمت استعادة البيانات — جاري تحديث التطبيق');setTimeout(function(){location.reload()},700);
 };
 r.readAsText(file);
}
var fileInput=null;
function pickRestore(){
 if(!fileInput){fileInput=document.createElement('input');fileInput.type='file';fileInput.accept='.json,application/json';fileInput.id='cshRestoreFile';fileInput.style.display='none';
  fileInput.addEventListener('change',function(){var f=fileInput.files&&fileInput.files[0];fileInput.value='';restoreFromFile(f)});document.body.appendChild(fileInput)}
 fileInput.click();
}
/* المكتبة دي مابتقعش لو app-main.js ماحمّلش: سلة المحذوفات والسجل بيتربطوا لو موجودين بس */
try{window.cshOpenTrash=cshOpenTrash}catch(e){}
try{window.cshOpenAudit=cshOpenAudit}catch(e){}
/* الدالة الوحيدة للتصدير في التطبيق — الباقي بينادي عليها */
window.cshExportAll=exportBackup;window.coachExportBackup=exportBackup;
/* الدالة الوحيدة للاستعادة — الباقي بينادي عليها */
window.cshRestoreAll=pickRestore;window.coachImportBackup=pickRestore;
window.addEventListener('cshx-backup',function(){try{refreshCard()}catch(e){}});

/* ---------- مشاركة البرنامج ---------- */
function itemLine(x){
 var p=[];
 if(x.sets!==''&&x.sets!=null)p.push(x.sets+' جولات');
 if(x.reps)p.push('التكرارات '+x.reps);
 if(x.rest)p.push('الراحة '+x.rest);
 if(x.load)p.push('الحمل: '+x.load);
 var rr=(x.rirTarget!=null&&x.rirTarget!=='')?x.rirTarget:x.rir;if(rr!==''&&rr!=null)p.push('RIR '+rr);
 if(x.rpeTarget||x.rpe)p.push('RPE '+(x.rpeTarget||x.rpe));
 if(x.tempo)p.push('الإيقاع '+x.tempo);
 return p.join(' • ');
}
function exOf(id){try{return EXERCISES.find(function(z){return z.id===id})||{}}catch(e){return {}}}
function clientName(p){try{var c=p.clientId&&loadClients().find(function(c){return c.id===p.clientId});return c?c.name:''}catch(e){return ''}}
function programText(p){
 var L=['*الكابتن ششتاوي — COACH SHSHTAWY*','*البرنامج:* '+(p.name||'برنامج تدريبي')],cl=clientName(p);
 if(cl)L.push('*المتدرب:* '+cl);
 var meta=[p.goal&&('الهدف: '+p.goal),p.level&&('المستوى: '+p.level)].filter(Boolean).join(' | ');if(meta)L.push(meta);
 var dys=(Array.isArray(p.days)&&p.days.length>1)?p.days:null;
 function pushItems(list){list.forEach(function(x,i){var e=exOf(x.id);
  L.push((i+1)+') '+(e.en||e.ar||'تمرين')+(x.superset?' [سوبر-ست '+x.superset+']':'')+(cshMethodText(x)?'  ⚡ '+cshMethodText(x):''));
  var d=itemLine(x);if(d)L.push('   '+d);
  if(x.notes)L.push('   ملاحظة: '+x.notes)})}
 if(dys){dys.forEach(function(d,di){var li=(p.items||[]).filter(function(x){return (Number.isInteger(x.day)?x.day:0)===di});if(!li.length)return;L.push('','*'+d.name+(d.focus?' — '+d.focus:'')+'*');pushItems(li)})}
 else{L.push('','*التمارين*');pushItems(p.items||[])}
 if(p.notes&&String(p.notes).trim())L.push('','*ملاحظات المدرب:*',String(p.notes).trim());
 return L.join('\n');
}
function builderProgram(){
 var g=function(id){var e=$(id);return e?e.value:''};
 var nm='';try{nm=clean(g('programName'))}catch(e){nm=g('programName')}
 return {id:null,name:nm,clientId:g('builderClient'),goal:g('programGoal'),level:g('programLevel'),notes:g('programNotes'),items:(typeof currentItems!=='undefined'?currentItems:[]).slice(),days:(typeof PB!=='undefined'&&PB.days)?PB.days.map(function(d){return {name:d.name,focus:d.focus||''}}):null};
}
function closeShare(){var w=$('cshShare');if(w)w.remove()}
function copyText(t){
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){say('تم نسخ النص')},function(){legacyCopy(t)})}else legacyCopy(t)
}
function legacyCopy(t){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();say(ok?'تم نسخ النص':'تعذر النسخ — انسخ النص يدويًا')}
function openShare(p){
 closeShare();
 var w=document.createElement('div');w.id='cshShare';w.className='csh-modal';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','مشاركة البرنامج');
 w.innerHTML='<div class="csh-sheet"><div class="csh-sheet-head"><h3>مشاركة البرنامج</h3><button type="button" class="csh-x" data-x="1" aria-label="إغلاق">×</button></div>'
  +'<p class="muted" style="margin:0 0 8px;font-size:12px">تقدر تعدّل النص قبل ما تبعته.</p><textarea id="cshShareText" dir="rtl" aria-label="نص البرنامج"></textarea>'
  +'<div class="csh-share-actions"><button type="button" class="btn primary" data-s="wa">إرسال واتساب</button>'+(navigator.share?'<button type="button" class="btn" data-s="share">مشاركة…</button>':'')
  +'<button type="button" class="btn" data-s="copy">نسخ النص</button><button type="button" class="btn" data-s="pdf">PDF / طباعة</button></div></div>';
 document.body.appendChild(w);$('cshShareText').value=programText(p);w._p=p;
}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeShare()});

/* ---------- طباعة / PDF بدون نافذة منبثقة ---------- */
function printHtml(p){
 var items=p.items||[],days=(Array.isArray(p.days)&&p.days.length)?p.days:[{name:'التمارين',focus:''}];
 var prof={};try{prof=JSON.parse(localStorage.getItem('csh_coach_profile_v1')||'{}')||{}}catch(e){}
 var coach=prof.name||'Coach Shshtawy',cl=clientName(p),R=null;try{R=window.CSH_ENC._internals}catch(e){}
 var date=new Date().toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Cairo'});
 function mus(id){try{var r=R.rec(id);return r?r.primary_muscles.map(function(k){return R.MUSCLES[k]?R.MUSCLES[k][0]:k}).join('، '):''}catch(e){return ''}}
 function mins(li){try{return window.PB.minutes(li)}catch(e){return 0}}
 var info=[['المتدرب',cl],['الهدف',p.goal],['المستوى',p.level],['الأيام',days.length>1?days.length+' أيام':''],['التاريخ',date]].filter(function(i){return i[1]})
  .map(function(i){return '<div><span>'+E(i[0])+'</span>'+E(i[1])+'</div>'}).join('');
 var anySS=false;
 var secs=days.map(function(d,di){
  var li=days.length===1?items:items.filter(function(x){return (Number.isInteger(x.day)?x.day:0)===di});
  if(!li.length)return '';
  var rows=li.map(function(x,i){var e=exOf(x.id),m=mus(x.id),meth=(typeof cshMethodText==='function'&&cshMethodText(x))||'',rir=(x.rirTarget!=null&&x.rirTarget!=='')?x.rirTarget:x.rir;
   if(x.superset)anySS=true;
   var load=(x.load&&String(x.load).indexOf('حسب')!==0)?'الحمل: '+x.load:'';
   return '<tr><td class="n">'+(i+1)+(x.superset?'<span class="ss">'+E(x.superset)+'</span>':'')+'</td><td class="ex"><b>'+E(e.en||e.ar||'')+'</b>'+(m?'<small>'+E(m)+'</small>':'')+(meth?'<em>⚡ '+E(meth)+'</em>':'')+(load?'<em>'+E(load)+'</em>':'')+(x.notes?'<em>'+E(x.notes)+'</em>':'')+'</td><td>'+E(x.sets)+'</td><td dir="ltr">'+E(x.reps)+'</td><td>'+E(x.rest)+'</td><td dir="ltr">'+E(x.tempo||'')+'</td><td>'+E(rir==null?'':rir)+'</td><td class="w"></td></tr>'}).join('');
  var mm=mins(li);
  return '<section class="ps-day"><div class="ps-dh"><span>'+E(d.name)+(d.focus?' — '+E(d.focus):'')+'</span><small>'+li.length+' تمارين'+(mm?' • ≈ '+mm+' دقيقة':'')+'</small></div>'
   +'<table><thead><tr><th>#</th><th>التمرين</th><th>الجولات</th><th>التكرارات</th><th>الراحة</th><th>Tempo</th><th>RIR</th><th>الوزن (كجم)</th></tr></thead><tbody>'+rows+'</tbody></table></section>'}).join('');
 return '<div class="ps-bg"></div><div class="ps-wm"><img src="../assets/logo/logo-mark.png" alt=""><b>COACH SHSHTAWY</b></div><div class="ps-page"><div class="ps-th"><i class="ps-sp"></i></div><div class="ps-tf"><i class="ps-sp2"></i></div><div class="ps-tb"><div class="ps-tr"><div class="ps-tc"><div class="ps-head"><img class="ps-logo" src="../assets/logo/logo-mark.png" alt="CS"><div class="ps-bt"><b>COACH SHSHTAWY</b><small>'+(coach!=='Coach Shshtawy'?E(coach)+' • ':'')+'Train Smart .. Get Stronger</small></div><div class="ps-title">'+E(p.name||'برنامج تدريبي')+'</div></div>'
  +'<div class="ps-info">'+info+'</div>'
  +(p.notes&&String(p.notes).trim()?'<div class="ps-notes"><b>ملاحظات المدرب:</b> '+E(String(p.notes).trim()).replace(/\n/g,'<br>')+'</div>':'')
  +secs
  +'<div class="ps-legend"><b>Tempo:</b> النزول - توقف أسفل - الصعود - توقف أعلى (بالثواني) • <b>RIR:</b> عدد التكرارات اللي تفضل قبل الفشل'+(anySS?' • <b>نفس الحرف (A/B/C):</b> سوبر-ست، نفّذ التمرينين بالتبادل وارتاح بعد الزوج':'')+'</div>'
  +'</div></div></div></div>'
  +'<div class="ps-foot">COACH SHSHTAWY • Train Smart .. Get Stronger • <a class="ps-ig" href="https://www.instagram.com/coach_shshtawy" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg>@coach_shshtawy</a> <a href="https://www.tiktok.com/@coach_shshtawy" target="_blank" rel="noopener noreferrer" aria-label="تيك توك"><svg viewBox="0 0 24 24"><path d="M15 4c.3 2.1 1.6 3.5 3.8 3.8v2.4c-1.4.1-2.7-.3-3.9-1.1v5.6a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .9.1v2.5a2.7 2.7 0 1 0 1.9 2.6V4H15z"/></svg>TikTok</a>'+(String(window.CSH_WA||'').replace(/\D/g,'').length>=8?' • <a class="ps-ig" href="https://wa.me/'+String(window.CSH_WA).replace(/\D/g,'')+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6L3 21z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 8.5z"/></svg>WhatsApp</a>':'')+'</div>';
}
/* ورقة الطباعة الوحيدة في التطبيق (#cshPrintSheet): البرنامج والنظام الغذائي وقايمة المشتريات كلهم بيطبعوا من هنا */
/* مانفتحش نافذة الطباعة قبل ما صور الورقة (اللوجو) تخلص تحميل — بحد أقصى 1.5 ثانية */
function whenPrintImagesReady(root,done){
 var imgs=[].slice.call(root.querySelectorAll('img')),left=imgs.length,fired=false,t=setTimeout(fire,1500);
 function fire(){if(fired)return;fired=true;clearTimeout(t);done()}
 function tick(){if(--left<=0)fire()}
 if(!left)return fire();
 imgs.forEach(function(im){if(im.complete&&im.naturalWidth)return tick();im.addEventListener('load',tick,{once:true});im.addEventListener('error',tick,{once:true})});
}
window.cshPrintSheet=function(html,title,cls){
 var d=$('cshPrintSheet');if(!d){d=document.createElement('div');d.id='cshPrintSheet';document.body.appendChild(d)}
 d.className=cls||'';d.innerHTML=html;
 document.body.classList.add('csh-printing');document.documentElement.classList.add('csh-printing');
 var t=document.title;if(title)document.title=title;
 var done=function(){document.body.classList.remove('csh-printing');document.documentElement.classList.remove('csh-printing');document.title=t;d.className='';window.removeEventListener('afterprint',done)};
 window.addEventListener('afterprint',done);setTimeout(done,120000);
 setTimeout(function(){whenPrintImagesReady(d,function(){window.print()})},80);
};
function printProgramSheet(p){
 if(!p||!p.items||!p.items.length){say('أضف تمارين قبل الطباعة');return}
 window.cshPrintSheet(printHtml(p),'COACH SHSHTAWY - '+(p.name||'برنامج'),'');
}
window.printProgram=function(){printProgramSheet(builderProgram())};

/* ---------- أزرار المشاركة في القايمة المحفوظة والبيلدر ---------- */
function decorateSaved(){
 [].forEach.call(document.querySelectorAll('#savedPrograms .saveditem'),function(it){
  var act=it.querySelector('.actions');if(!act||act.querySelector('.csh-share-btn'))return;
  var op=act.querySelector('button[onclick^="loadProgram("]'),m=op&&op.getAttribute('onclick').match(/loadProgram\((\d+)\)/);if(!m)return;
  var b=document.createElement('button');b.type='button';b.className='btn csh-share-btn';b.textContent='مشاركة';b.setAttribute('data-pid',m[1]);
  act.insertBefore(b,act.querySelector('.danger')||null);
 });
}
function decorateBuilder(){
 var pb=document.querySelector('button[onclick="printProgram()"]');
 if(pb&&!$('cshShareBuilder')){var b=document.createElement('button');b.id='cshShareBuilder';b.type='button';b.className='btn';b.textContent='مشاركة';pb.parentNode.insertBefore(b,pb)}
}
function decorateMenu(){
 var m=$('coachMenu');if(!m||m.querySelector('[data-csh]'))return;
 [['export','نسخة احتياطية'],['restore','استعادة نسخة']].forEach(function(a){var b=document.createElement('button');b.type='button';b.setAttribute('data-csh',a[0]);b.textContent=a[1];m.appendChild(b)});
}


/* ---------- النسخة السحابية التلقائية: مفتاح مشتق من حساب الكابتن، من غير كلمة سر ----------
   نفس مفاتيح التخزين ونفس شكل الميتا بتاع كارت "نسخة احتياطية سحابية" في coach-app/index.html
   (cshx_bk_pass / cshx_bk_at / cshx_bk_sig / cshx_device + coachBackup/meta فيها auto و keep)،
   فأي نسخة بتتعمل من هنا بتتفتح من هناك والعكس. */
var FBV='https://www.gstatic.com/firebasejs/10.12.2/',BK='coachBackup',BK_PASS='cshx_bk_pass',BK_AT='cshx_bk_at',BK_SIG='cshx_bk_sig',BK_DEV='cshx_device',BK_KEEP=7*24*3600e3;
var BK_SKIP=/^(csh_progress_photos_v1|csh_exercise_media_v1|csh_last_backup_v1|csh_online_cfg_v1|csh_online_links_v1|csh_exlib_v2_notice|csh_photo_pull_.*|csh_nudged.*)$/;
var isBkKey=function(k){return (/^csh_/.test(k)||k==='coachShshtawyPrograms')&&!BK_SKIP.test(k)};
var autoKey=function(uid){return 'csk1:'+uid};
function devId(){var d=null;try{d=localStorage.getItem(BK_DEV)}catch(e){}if(!d){d=Math.random().toString(36).slice(2)+Date.now().toString(36);try{rawStore(BK_DEV,d)}catch(e){}}return d}
var TE=new TextEncoder();
function b64(u){var s='',i;for(i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
async function deriveKey(pass,salt){var m=await crypto.subtle.importKey('raw',TE.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:200000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt'])}
async function sealText(text,pass){
 var body=TE.encode(text),z=0;
 if(typeof CompressionStream!=='undefined'){try{var cs=new CompressionStream('gzip'),w=cs.writable.getWriter();w.write(body);w.close();body=new Uint8Array(await new Response(cs.readable).arrayBuffer());z=1}catch(e){body=TE.encode(text);z=0}}
 var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await deriveKey(pass,salt);
 var ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,body));
 return {z:z,salt:b64(salt),iv:b64(iv),data:b64(ct)};
}
function collectForCloud(){
 var d={},ks=[],i;for(i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(isBkKey(k))ks.push(k)}
 ks.sort().forEach(function(k){var v=localStorage.getItem(k);if(v==null)return;var j;
  try{j=JSON.parse(v)}catch(e){d[k]={__raw:v};return}
  if(k==='csh_clients_v1'&&Array.isArray(j))j=j.map(function(c){var r={};for(var q in c)if(q!=='photo')r[q]=c[q];return r});
  d[k]=j});
 return d;
}
var FBM=null;
async function fbMods(){
 if(FBM)return FBM;
 var A=await import(FBV+'firebase-app.js'),Au=await import(FBV+'firebase-auth.js'),Fs=await import(FBV+'firebase-firestore.js');
 var app=A.getApps().filter(function(a){return a.name==='[DEFAULT]'})[0]||A.initializeApp(window.FIREBASE_CONFIG||window.firebaseConfig);
 var auth=Au.getAuth(app),db=(window.cshDb?window.cshDb(Fs,app):Fs.getFirestore(app));
 FBM={A:A,Au:Au,Fs:Fs,app:app,auth:auth,db:db};return FBM;
}
function currentUser(M){return new Promise(function(res){var u=M.auth.currentUser;if(u)return res(u);var off=M.Au.onAuthStateChanged(M.auth,function(x){try{off()}catch(e){}res(x)});setTimeout(function(){try{off()}catch(e){}res(M.auth.currentUser)},7000)})}
var CLOUD={meta:null,loaded:false,busy:false};
async function cloudMeta(){
 if(CLOUD.loaded)return CLOUD.meta;
 var M=await fbMods(),d=await M.Fs.getDoc(M.Fs.doc(M.db,BK,'meta'));
 CLOUD.meta=d.exists()?d.data():null;CLOUD.loaded=true;return CLOUD.meta;
}
function cloudSay(level,text){
 var dot=$('cshCloudDot'),tx=$('cshCloudTxt'),b=$('cshCloudBtn');
 if(dot)dot.className='csh-dot'+(level&&level!=='ok'?' '+level:'');
 if(tx)tx.textContent=text;
 if(b)b.style.display=level==='auto'?'none':'';
}
/* مين مسجّل دخول دلوقتي؟ بنستنى ثانية ونص بالكتير لو الجلسة لسه بتترجع */
async function whoAmI(M){
 var u=M.auth.currentUser;
 if(u)return u;
 return await new Promise(function(res){
  var done=false;
  var off=M.Au.onAuthStateChanged(M.auth,function(x){if(done)return;done=true;try{off()}catch(e){}res(x||null)});
  setTimeout(function(){if(done)return;done=true;try{off()}catch(e){}res(M.auth.currentUser||null)},1500);
 });
}
async function cloudStatus(){
 var tx=$('cshCloudTxt');if(!tx)return;
 try{
  var M=await fbMods(),u=await whoAmI(M);
  /* قواعد coachBackup مقفولة على الكابتن بس. لو مفيش حد مسجّل، المشكلة مش القواعد. */
  if(!u)return cloudSay('warn','محتاجة تسجيل دخول الكابتن — سجّل من شاشة المتدربين أونلاين');
  var m=await cloudMeta();
  if(m&&m.auto===true)return cloudSay('auto','شغالة تلقائي — النسخة السحابية بتتحفظ لوحدها من غير كلمة سر');
  if(m)return cloudSay('warn','محتاجة كلمة سر — اضغط «تشغيل النسخ التلقائي» عشان تبقى من غير كلمة سر');
  return cloudSay('warn','لسه ما اتعملتش نسخة سحابية على الحساب ده');
 }catch(e){
  if(e&&e.code==='permission-denied'){
   var uu=null;try{var M2=await fbMods();uu=M2.auth.currentUser}catch(_){}
   if(!uu)return cloudSay('warn','محتاجة تسجيل دخول الكابتن — سجّل من شاشة المتدربين أونلاين');
   if(uu.isAnonymous)return cloudSay('warn','الحساب ده زائر مش حساب الكابتن — سجّل دخول الكابتن من شاشة المتدربين أونلاين');
   return cloudSay('bad','القواعد مش سامحة لحساب الكابتن ده (coachBackup) — شوف شاشة المتدربين أونلاين');
  }
  cloudSay('warn','النسخة السحابية: محتاجة تسجيل دخول الكابتن');
 }
}
async function cloudAuto(){
 if(CLOUD.busy)return;CLOUD.busy=true;
 try{
  var M=await fbMods(),u=await currentUser(M);
  if(!u)throw {code:'auth'};
  if(!hasData()){say('مفيش بيانات تتحفظ لسه');return}
  if(!confirm('هنعمل نسخة سحابية جديدة مقفولة بمفتاح حسابك (من غير كلمة سر)، وتقدر تفتحها من أي جهاز تدخل بيه بحسابك.\nالنسخة القديمة مش هتتمسح غير لما النسخة الجديدة تنجح. نكمّل؟'))return;
  var dref=M.Fs.doc(M.db,BK,'meta'),ms=await M.Fs.getDoc(dref),cur=ms.exists()?ms.data():null;
  if(cur&&cur.device!==devId()&&Number(cur.updatedAt)>(Number(localStorage.getItem(BK_AT))||0)){
   var when='';try{when=new Date(Number(cur.updatedAt)).toLocaleString('ar-EG-u-nu-latn')}catch(e){}
   if(!confirm('فيه نسخة سحابية أحدث من جهاز تاني'+(when?' ('+when+')':'')+'.\nتحب تكتب فوقها ببيانات الجهاز ده؟'))return;
  }
  var dataObj=collectForCloud(),counts=window.CSHBkPolicy?window.CSHBkPolicy.countsOf(dataObj):null;
  /* نفس سياسة index.html: النسخ التلقائي مبيوقفش. لو الأعداد قلت، النسخة اللي قبلها
     بتتثبت فمش هتتمسح، والكابتن بيشوف تحذير واضح بدل ما الحماية تسكت. */
  if(counts&&window.CSHBkPolicy){var as=window.CSHBkPolicy.assess(cur&&cur.counts,counts);
   if(as.dropped||as.empty)say('⚠️ '+as.msg);}
  var sealed=await sealText(JSON.stringify({v:1,data:dataObj}),autoKey(u.uid));
  var CH=600000,parts=[],i,gen=Date.now().toString(36);
  for(i=0;i<sealed.data.length;i+=CH)parts.push(sealed.data.slice(i,i+CH));
  for(i=0;i<parts.length;i++)await M.Fs.setDoc(M.Fs.doc(M.db,BK,'p_'+gen+'_'+i),{d:parts[i],gen:gen,i:i});
  var at=Date.now(),keep=[],drop=[];
  /* آخر 7 نسخ + نسخة لكل شهر للأبد — نفس السياسة المشتركة */
  var dropNote='';
  if(window.CSHBkPolicy){var pl=window.CSHBkPolicy.plan(cur,{gen:gen,parts:parts.length,at:at,counts:counts},counts);
   keep=pl.keep.map(function(x){return {gen:x.gen,parts:x.parts,at:x.at,counts:x.counts,pinned:!!x.pinned}});drop=pl.drop;dropNote=pl.note||'';}
  else{var cand=(cur&&Array.isArray(cur.keep))?cur.keep.slice():[];
   if(cur&&cur.gen&&cur.gen!==gen)cand.push({gen:cur.gen,parts:Number(cur.parts)||0,at:Number(cur.updatedAt)||0});
   cand.forEach(function(k){if(!k||!k.gen||k.gen===gen)return;
    if(keep.some(function(x){return x.gen===k.gen})||drop.some(function(x){return x.gen===k.gen}))return;
    (at-Number(k.at||0)<BK_KEEP?keep:drop).push({gen:k.gen,parts:Number(k.parts)||0,at:Number(k.at)||0})});}
  await M.Fs.setDoc(dref,{v:1,gen:gen,parts:parts.length,z:sealed.z,salt:sealed.salt,iv:sealed.iv,updatedAt:at,device:devId(),size:sealed.data.length,auto:true,counts:counts,dropNote:dropNote,keep:keep});
  /* عدد الأجزاء + 3 عشان مايفضلش جزء يتيم من نسخة قديمة مسجّلة غلط */
  for(i=0;i<drop.length;i++){var kk=drop[i],j,dn=(Number(kk.parts)||0)+3;for(j=0;j<dn;j++){try{await M.Fs.deleteDoc(M.Fs.doc(M.db,BK,'p_'+kk.gen+'_'+j))}catch(e){}}}
  try{rawStore(BK_AT,String(at));localStorage.removeItem(BK_SIG)}catch(e){}
  CLOUD.loaded=false;
  say('☁️ النسخة السحابية بقت تلقائي — مش محتاجة كلمة سر');
  refreshCard();try{window.dispatchEvent(new Event('cshx-backup'))}catch(e){}
 }catch(e){
  if(e&&e.code==='auth')say('سجّل دخول الكابتن الأول من شاشة المتدربين أونلاين');
  else if(e&&e.code==='permission-denied'){
   var _u=null;try{var _M=await fbMods();_u=_M.auth.currentUser}catch(_){}
   if(!_u)say('سجّل دخول الكابتن الأول من شاشة المتدربين أونلاين');
   else if(_u.isAnonymous)say('الحساب ده زائر — سجّل دخول الكابتن من شاشة المتدربين أونلاين');
   else say('قواعد Firebase مش سامحة لحساب الكابتن ده على coachBackup — شوف شاشة المتدربين أونلاين');
  }
  else say('حصل خطأ والنسخة القديمة زي ما هي — جرّب تاني');
  try{console.error(e)}catch(_){}
 }finally{CLOUD.busy=false}
}
window.addEventListener('cshx-backup',function(){CLOUD.loaded=false;setTimeout(function(){try{cloudStatus()}catch(e){}},400)});

/* ---------- ربط الأحداث ---------- */
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('[data-csh],.csh-share-btn,#cshShareBuilder,#cshShare [data-s],#cshShare [data-x]');if(!t)return;
 var c=t.getAttribute('data-csh');
 if(c){var m=$('coachMenu');if(m)m.classList.add('hidden');if(c==='cloudauto')cloudAuto();else if(c==='export')exportBackup();else if(c==='restore')pickRestore();else if(c==='trash'){try{cshOpenTrash()}catch(e){say('سلة المحذوفات محتاجة تحديث الصفحة')}}else if(c==='audit'){try{cshOpenAudit()}catch(e){say('سجل التغييرات محتاج تحديث الصفحة')}}return}
 if(t.classList.contains('csh-share-btn')){var pid=t.getAttribute('data-pid'),p;try{p=loadPrograms().filter(function(x){return String(x.id)===pid})[0]}catch(_){}
  if(p)openShare(p);else say('تعذر فتح البرنامج');return}
 if(t.id==='cshShareBuilder'){var bp=builderProgram();if(!bp.items.length){say('أضف تمارين قبل المشاركة');return}openShare(bp);return}
 var w=$('cshShare');if(!w)return;
 if(t.hasAttribute('data-x')){closeShare();return}
 var s=t.getAttribute('data-s'),txt=$('cshShareText').value;
 if(s==='wa'){var u='https://wa.me/?text='+encodeURIComponent(txt);var win=window.open(u,'_blank','noopener');if(!win)say('تعذر فتح واتساب — استخدم نسخ النص')}
 else if(s==='share'){navigator.share({title:(w._p&&w._p.name)||'برنامج تدريبي',text:txt}).catch(function(){})}
 else if(s==='copy')copyText(txt);
 else if(s==='pdf'){var p2=w._p;closeShare();printProgramSheet(p2)}
});
document.addEventListener('mousedown',function(e){if(e.target.id==='cshShare')closeShare()});

var _go=window.go;
if(typeof _go==='function'&&!_go.__ds){window.go=function(pg){var r=_go.apply(this,arguments);
 if(pg==='home')setTimeout(refreshCard,30);if(pg==='saved')decorateSaved();if(pg==='builder')decorateBuilder();return r};window.go.__ds=1;}
var _rs=window.renderSaved;
if(typeof _rs==='function')window.renderSaved=function(){var r=_rs.apply(this,arguments);decorateSaved();return r};

function boot(){
 decorateMenu();decorateBuilder();decorateSaved();refreshCard();
 try{if(!sessionStorage.getItem('csh_nudged')){sessionStorage.setItem('csh_nudged','1');var s=status();
  if(s.bk.level!=='ok')setTimeout(function(){say(s.bk.level==='bad'?'خد نسخة احتياطية من بياناتك — من كارت "حماية بياناتك" في الرئيسية':s.bk.text+' — يستحسن تاخد نسخة جديدة')},1800)}}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

