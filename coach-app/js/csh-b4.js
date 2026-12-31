(function(){
 var $=function(id){return document.getElementById(id)};
 function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function N(v){return Number(v||0).toLocaleString('en-US')}
 function rd(k){try{var v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:[]}catch(e){return []}}
 function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
 function say(m){try{window.toast(m)}catch(e){alert(m)}}
 function todayIso(){try{return typeof cairoToday==='function'?cairoToday():(typeof cairoToday==='function'?cairoToday():new Date().toISOString().slice(0,10))}catch(e){return (typeof cairoToday==='function'?cairoToday():new Date().toISOString().slice(0,10))}}
 function addM(iso,n){var p=iso.split('-').map(Number),t=new Date(Date.UTC(p[0],p[1]-1+n,1)),last=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();t.setUTCDate(Math.min(p[2],last));return t.toISOString().slice(0,10)}

 /* ===== الباقات والعروض ===== */
 var PK='csh_packages_v1',TYPES={1:'شهري',3:'ربع سنوي',6:'نصف سنوي',12:'سنوي'};
 window.cshPkgs=function(all){var a=null;try{a=JSON.parse(localStorage.getItem(PK))}catch(e){}
  if(!Array.isArray(a)||!a.length)a=[{n:'شهر',m:1,p:250,o:'',on:1},{n:'3 شهور',m:3,p:500,o:'',on:1},{n:'6 شهور',m:6,p:750,o:'',on:1},{n:'سنة',m:12,p:1000,o:'',on:1}];
  a=a.filter(function(p){return p&&p.n&&Number(p.m)>0});
  return all?a:a.filter(function(p){return p.on!==0&&p.on!==false})};
 window.cshPkgType=function(m,cur){return TYPES[Number(m)]||cur};
 function optTxt(p){return E(p.n)+' — '+N(p.m)+' شهر'+(p.p>0?' • '+N(p.p)+' ج':'')+(p.o?' • '+E(p.o):'')}
 window.cshPkgSel=function(c){var L=window.cshPkgs();if(!L.length)return '';
  return '<label>الباقة / العرض<select id="rnPkg"><option value="">— مخصص —</option>'+L.map(function(p,i){return '<option value="'+i+'">'+optTxt(p)+'</option>'}).join('')+'</select></label><div class="rn-s"><a href="#" id="rnPkgEdit" style="color:#f0c97a">⚙ إدارة الباقات والأسعار</a></div>'};
 window.cshPkgBind=function(cid,upd){var s=$('rnPkg');if(!s)return;
  var pe=$('rnPkgEdit');if(pe)pe.onclick=function(e){e.preventDefault();window.cshPkgEdit()};
  function apply(){var p=window.cshPkgs()[s.value];if(!p)return;$('rnMonths').value=p.m;if(p.p>0)$('rnAmount').value=p.p;upd()}
  s.onchange=apply;
  var rq=rd('csh_renew_req_v1').filter(function(r){return r.clientId===cid&&!r.done})[0];
  if(rq){var L=window.cshPkgs(),i=L.findIndex(function(p){return p.n===rq.pkg});if(i<0&&rq.months)i=L.findIndex(function(p){return Number(p.m)===Number(rq.months)});
   if(i>=0){s.value=String(i);apply()}}};
 function pkgFill(){var s=$('clientPackage');if(!s)return;var cur=s.value;
  s.innerHTML='<option value="">— من غير باقة (اكتب يدوي) —</option>'+window.cshPkgs().map(function(p,i){return '<option value="'+i+'">'+optTxt(p)+'</option>'}).join('');
  if(cur&&s.querySelector('option[value="'+cur+'"]'))s.value=cur}
 function pkgApply(){var s=$('clientPackage'),p=s&&window.cshPkgs()[s.value];if(!p)return;
  var st=$('clientMembershipStart');if(!st.value)st.value=todayIso();
  $('clientMembershipEnd').value=addM(st.value,Number(p.m));
  if(p.p>0&&$('clientMembershipFee'))$('clientMembershipFee').value=p.p;
  var t=window.cshPkgType(p.m,'');if(t&&$('clientMembershipType'))$('clientMembershipType').value=t;
  say('اتحسب انتهاء الاشتراك: '+$('clientMembershipEnd').value)}
 function injectForm(){var ty=$('clientMembershipType');if(!ty||$('clientPackage'))return;var ctr=ty.closest('.controls');if(!ctr)return;
  var f=document.createElement('div');f.className='controls';
  f.innerHTML='<div class="field"><label>الباقة (بتحسب النهاية والسعر تلقائي)</label><select id="clientPackage"></select></div><div class="field" style="align-self:flex-end"><button type="button" class="btn" id="clientPkgEdit">⚙ إدارة الباقات</button></div>';
  ctr.parentNode.insertBefore(f,ctr);pkgFill();
  $('clientPackage').onchange=pkgApply;$('clientPkgEdit').onclick=function(){window.cshPkgEdit()};
  var st=$('clientMembershipStart');if(st)st.addEventListener('change',function(){if($('clientPackage')&&$('clientPackage').value!=='')pkgApply()})}
 window.cshPkgEdit=function(){
  var rows=window.cshPkgs(true).map(function(p){return {n:p.n,m:Number(p.m),p:Number(p.p)||0,o:p.o||'',on:p.on===0||p.on===false?0:1}});
  var old=$('cshPkgSheet');if(old)old.remove();
  var s=document.createElement('div');s.id='cshPkgSheet';document.body.appendChild(s);
  function grab(){var out=[];s.querySelectorAll('.pk-row').forEach(function(r){out.push({n:r.querySelector('[data-f=n]').value.trim(),m:Math.round(Number(r.querySelector('[data-f=m]').value)||0),p:Math.max(0,Number(r.querySelector('[data-f=p]').value)||0),o:r.querySelector('[data-f=o]').value.trim(),on:r.querySelector('[data-f=on]').checked?1:0})});return out}
  function draw(){s.innerHTML='<div class="pk-box"><h3>⚙ الباقات والعروض</h3><div class="pk-s">كل باقة ليها مدة وسعر. لما تختارها في التجديد أو ملف المتدرب بتتحسب نهاية الاشتراك والسعر تلقائي، والباقات المفعّلة بتظهر للمتدرب في طلب التجديد. اكتب العرض في خانة العرض (مثال: خصم ١٠٪).</div>'
   +rows.map(function(p,i){return '<div class="pk-row"><div class="pk-g"><label>الاسم<input type="text" data-f="n" maxlength="40" value="'+E(p.n)+'"></label><label>المدة (شهور)<input type="number" data-f="m" min="1" max="24" value="'+p.m+'"></label><label>السعر (جنيه)<input type="number" data-f="p" min="0" value="'+(p.p||'')+'"></label><label>العرض (اختياري)<input type="text" data-f="o" maxlength="60" value="'+E(p.o)+'"></label></div><div class="pk-r"><label style="flex:1"><input type="checkbox" data-f="on"'+(p.on?' checked':'')+'> مفعّلة</label><button type="button" class="btn" data-del="'+i+'">حذف</button></div></div>'}).join('')
   +'<div class="pk-r"><button type="button" class="btn" id="pkAdd">＋ باقة جديدة</button></div><div class="pk-r"><button type="button" class="btn primary" id="pkSave">حفظ</button><button type="button" class="btn" id="pkX">إلغاء</button></div></div>';
   s.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){rows=grab();rows.splice(Number(b.dataset.del),1);draw()}});
   $('pkAdd').onclick=function(){rows=grab();rows.push({n:'',m:1,p:0,o:'',on:1});draw()};
   $('pkX').onclick=function(){s.remove()};
   $('pkSave').onclick=function(){var a=grab();
    for(var i=0;i<a.length;i++){if(!a[i].n){say('اكتب اسم لكل باقة');return}if(a[i].m<1||a[i].m>24){say('مدة الباقة من 1 لـ 24 شهر');return}}
    if(!a.length){say('سيب باقة واحدة على الأقل');return}
    if(!wr(PK,a)){say('مساحة التخزين ممتلئة');return}
    s.remove();pkgFill();say('اتحفظت الباقات ✓');
    try{window.cshSyncSubAll&&window.cshSyncSubAll()}catch(e){}};
  }
  s.onclick=function(e){if(e.target===s)s.remove()};draw()};

 /* ===== طلبات التجديد ===== */
 window.cshRenewDone=function(cid){var R=rd('csh_renew_req_v1'),ch=false;R.forEach(function(r){if(r.clientId===cid&&!r.done){r.done=true;ch=true}});if(ch)wr('csh_renew_req_v1',R);
  try{window.cshSyncSub&&window.cshSyncSub([cid])}catch(e){}try{window.renderHomeDashboard&&window.renderHomeDashboard()}catch(e){}};
 window.cshRenewDismiss=function(id){var R=rd('csh_renew_req_v1');R.forEach(function(r){if(r.id===id)r.done=true});wr('csh_renew_req_v1',R);try{window.renderHomeDashboard&&window.renderHomeDashboard()}catch(e){}};
 window.cshRenewItems=function(clients){return rd('csh_renew_req_v1').filter(function(r){return !r.done}).slice(0,3).map(function(r){
  var c=(clients||[]).find(function(z){return z.id===r.clientId});
  return '<div class="home-item soon"><div><strong>'+E(c?c.name:'متدرب')+'</strong><small>🔄 طلب تجديد اشتراك'+(r.pkg?' — '+E(r.pkg):'')+(r.price?' • '+N(r.price)+' ج':'')+(r.note?' — '+E(r.note):'')+'</small></div><button class="btn" onclick="cshRenew(\''+E(r.clientId)+'\')">تجديد</button><button class="btn" onclick="cshRenewDismiss(\''+E(r.id)+'\')">تجاهل</button></div>'})};

 /* ===== تقييم الأسبوع في ملف المتدرب ===== */
 var WL={s:['ضعيف','عادي','تمام'],t:['عالي','متوسط','هادي'],h:['جعان دايمًا','عادي','مرتاح'],e:['ضعيفة','عادية','عالية']};
 function low(w){var v=[w.s,w.t,w.h,w.e];return v.filter(function(x){return x===0}).length>=2||v.reduce(function(a,b){return a+(Number(b)||0)},0)<=3}
 window.cshWeeklyLine=function(cid){var h='',W=rd('csh_weekly_v1').filter(function(w){return w.clientId===cid}).sort(function(a,b){return (b.at||0)-(a.at||0)});
  if(W.length){var w=W[0],lw=low(w),trend=W.slice(0,4).reverse().map(function(x){return low(x)?'⚠️':'✅'}).join(' ');
   h+='<div class="ol-s">📋 تقييم الأسبوع • '+E(w.date||'')+'</div><div class="ol-lg b4-wk">😴 نوم: <b>'+WL.s[w.s]+'</b> • 🧠 توتر: <b>'+WL.t[w.t]+'</b> • 🍽 جوع: <b>'+WL.h[w.h]+'</b> • 🔋 طاقة: <b>'+WL.e[w.e]+'</b>'
    +(w.note?'<br>💬 '+E(w.note):'')+(W.length>1?'<br>آخر '+N(Math.min(4,W.length))+' أسابيع: '+trend:'')
    +(lw?'<br>⚠️ <b>أسبوع تقيل</b> — يُقترح تخفيف الحمل حوالي ١٠٪ هذا الأسبوع'+(W.length>1&&low(W[1])?' (تكرر أسبوعين: فكّر في أسبوع ديلود)':'')+'. القرار ليك، والبرنامج ما بيتغيرش تلقائي.':'')+'</div>'}
  rd('csh_renew_req_v1').filter(function(r){return r.clientId===cid&&!r.done}).slice(0,1).forEach(function(r){
   h+='<div class="ol-s">🔄 طلب تجديد اشتراك</div><div class="ol-lg b4-wk">'+E(r.pkg||'')+(r.months?' • '+N(r.months)+' شهر':'')+(r.price?' • '+N(r.price)+' ج':'')+(r.note?'<br>💬 '+E(r.note):'')+'</div><div class="ol-r"><button class="ol-b" onclick="cshRenew(\''+E(cid)+'\')">تجديد الآن</button><button class="ol-b ol-g" onclick="cshRenewDismiss(\''+E(r.id)+'\')">تجاهل</button></div>'});
  return h};
 function decoProfile(){var root=$('clientProfileContent'),sel=$('profileClient'),old=$('cshB4Prof');if(old)old.remove();
  if(!root||!sel||!sel.value)return;var h=window.cshWeeklyLine(sel.value);if(!h)return;
  var d=document.createElement('div');d.id='cshB4Prof';d.className='panel';d.style.margin='12px 0';d.innerHTML='<h3>📋 متابعة المتدرب</h3>'+h;root.insertBefore(d,root.firstChild)}
 var orig=window.renderClientProfile;
 if(typeof orig==='function')window.renderClientProfile=function(){var r=orig.apply(this,arguments);try{decoProfile()}catch(e){}return r};
 var oc=window.clearClientForm;if(typeof oc==='function')window.clearClientForm=function(){var r=oc.apply(this,arguments);try{var s=$('clientPackage');if(s)s.value=''}catch(e){}return r};
 injectForm();
})();
