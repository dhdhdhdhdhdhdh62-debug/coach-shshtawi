(function(){
 var $=function(id){return document.getElementById(id)};
 function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function ymdL(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function addMonths(iso,n){var p=iso.split('-').map(Number),t=new Date(Date.UTC(p[0],p[1]-1+n,1)),last=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();t.setUTCDate(Math.min(p[2],last));return t.toISOString().slice(0,10)}
 var TYPE_M={'شهري':1,'ربع سنوي':3,'نصف سنوي':6,'سنوي':12};
 var st=document.createElement('style');
 st.textContent='#cshRenewSheet{position:fixed;inset:0;z-index:9996;background:#000b;display:flex;align-items:flex-end;justify-content:center}#cshRenewSheet .rn-box{background:#0d1626;color:#eef2f8;border:1px solid #22304a;border-radius:18px 18px 0 0;width:100%;max-width:560px;max-height:90vh;overflow:auto;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 18px);font:15px/1.7 system-ui,Tahoma,Arial}#cshRenewSheet h3{margin:0 0 6px;color:#f0c97a;font-size:17px}#cshRenewSheet .rn-s{color:#93a1b8;font-size:13px}#cshRenewSheet label{display:block;font-size:13px;color:#c7d0dd;margin-top:8px}#cshRenewSheet input,#cshRenewSheet select{width:100%;background:#0b111a;border:1px solid #2b3f61;color:#eef2f8;padding:10px;border-radius:10px;font:16px system-ui;margin-top:3px}#cshRenewSheet .rn-new{background:#16233b;border-radius:10px;padding:8px 10px;margin:10px 0;color:#f0c97a;font-weight:700}#cshRenewSheet pre{white-space:pre-wrap;background:#0b111a;border:1px solid #2b3f61;border-radius:10px;padding:10px;font:14px/1.7 system-ui,Tahoma;margin:8px 0}#cshRenewSheet .rn-r{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}';
 document.head.appendChild(st);
 function closeR(){var s=$('cshRenewSheet');if(s)s.remove()}
 function sheetR(){var s=$('cshRenewSheet');if(!s){s=document.createElement('div');s.id='cshRenewSheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');document.body.appendChild(s)}return s}
 function phoneOf(cid,name){
  var m={};try{m=JSON.parse(localStorage.getItem('csh_phones_v1')||'{}')||{}}catch(e){}
  if(m[cid])return m[cid];
  var v=window.prompt('رقم واتساب '+name+' (مثال 01012345678)','');if(v===null)return '';
  var d=String(v).replace(/[^\d]/g,'');if(d.indexOf('00')===0)d=d.slice(2);if(d.length===11&&d.charAt(0)==='0')d='20'+d.slice(1);
  if(d.length<8){alert('الرقم غير صحيح');return ''}
  m[cid]=d;try{localStorage.setItem('csh_phones_v1',JSON.stringify(m))}catch(e){}return d;
 }
 function receipt(c,pay,newEnd){
  return '*الكابتن ششتاوي — Coach Shshtawi* 🏋️\n✅ إيصال تجديد اشتراك\nالاسم: '+c.name+'\nالمبلغ: '+Number(pay.amount).toLocaleString('en-US')+' جنيه ('+pay.method+')\nتاريخ الدفع: '+pay.date+'\nالاشتراك ساري حتى: '+newEnd+'\nرقم الإيصال: '+String(pay.id).replace(/\D/g,'').slice(-6)+'\nشكرًا لثقتك 🙏\n— الكابتن ششتاوي';
 }
 function refreshAll(){
  ['renderMembershipPage','renderClients','renderHomeDashboard','refreshClientSelectors'].forEach(function(n){try{if(typeof window[n]==='function')window[n]()}catch(e){}});
 }
 window.cshRenew=function(cid){
  var c=loadClients().find(function(x){return x.id===cid});if(!c){toast('المتدرب مش موجود');return}
  var today=ymdL(),end=/^\d{4}-\d{2}-\d{2}$/.test(c.membershipEnd||'')?c.membershipEnd:'',base=end&&end>=today?end:today,months=TYPE_M[c.membershipType]||1;
  var s=sheetR();
  s.innerHTML='<div class="rn-box"><h3>تجديد اشتراك — '+E(c.name)+'</h3><div class="rn-s">'+(end?'ينتهي حاليًا: '+E(end)+(end<today?' (منتهي)':''):'مفيش تاريخ انتهاء متسجل')+' • النوع: '+E(c.membershipType||'—')+'</div>'
   +(window.cshPkgSel?cshPkgSel(c):'')+'<label>عدد الشهور<input id="rnMonths" type="number" min="1" max="24" value="'+months+'"></label>'
   +'<div class="rn-new">الاشتراك الجديد ينتهي: <span id="rnNew"></span></div>'
   +'<label>المبلغ المدفوع (جنيه) — سيبه فاضي لو مفيش دفعة<input id="rnAmount" type="number" min="0" step="1" value="'+E(c.membershipFee||'')+'"></label>'
   +'<label>طريقة الدفع<select id="rnMethod"><option>نقدي</option><option>تحويل بنكي</option><option>محفظة إلكترونية</option><option>بطاقة</option></select></label>'
   +'<label>ملاحظة (اختياري)<input id="rnNote"></label>'
   +'<div class="rn-r"><button class="btn primary" id="rnGo">تأكيد التجديد</button><button class="btn" id="rnX">إلغاء</button></div></div>';
  function upd(){var m=Math.max(1,Math.min(24,Math.round(Number($('rnMonths').value)||1)));$('rnNew').textContent=addMonths(base,m)}
  $('rnMonths').oninput=upd;upd();try{cshPkgBind(cid,upd)}catch(e){}$('rnX').onclick=closeR;
  s.onclick=function(e){if(e.target===s)closeR()};
  $('rnGo').onclick=function(){
   var btn=$('rnGo');if(btn.disabled)return;
   var m=Math.max(1,Math.min(24,Math.round(Number($('rnMonths').value)||1))),amount=Number($('rnAmount').value)||0,method=$('rnMethod').value,note=$('rnNote').value.trim();
   if(amount<0){toast('المبلغ غير صحيح');return}
   btn.disabled=true;
   var newEnd=addMonths(base,m),all=loadClients(),i=all.findIndex(function(x){return x.id===cid});
   if(i<0){closeR();return}
   var o=Object.assign({},all[i],{membershipEnd:newEnd,membershipStatus:'نشط',membershipType:(window.cshPkgType?cshPkgType(m,all[i].membershipType):all[i].membershipType),updated:new Date().toISOString()});if(base===today)o.membershipStart=today;
   all[i]=o;writeStore(STORE.clients,all);try{window.cshRenewDone&&cshRenewDone(cid)}catch(e){}
   var pay=null;
   if(amount>0){var a=opsRead(OPS_STORE.payments);pay={id:'pay_'+Date.now(),clientId:cid,date:today,amount:amount,method:method,notes:'تجديد اشتراك حتى '+newEnd+(note?' • '+note:'')};a.unshift(pay);opsWrite(OPS_STORE.payments,a)}
   refreshAll();
   if(!pay){s.innerHTML='<div class="rn-box"><h3>✅ اتجدد الاشتراك</h3><div class="rn-s">ينتهي في '+E(newEnd)+' (من غير دفعة مسجلة، فمفيش إيصال).</div><div class="rn-r"><button class="btn primary" id="rnDone">تمام</button></div></div>';$('rnDone').onclick=closeR;return}
   var txt=receipt(o,pay,newEnd);
   s.innerHTML='<div class="rn-box"><h3>✅ اتجدد الاشتراك واتسجلت الدفعة</h3><div class="rn-s">ينتهي في '+E(newEnd)+'. ده الإيصال:</div><pre>'+E(txt)+'</pre><div class="rn-r"><button class="btn primary" id="rnWa">إرسال الإيصال واتساب</button><button class="btn" id="rnCp">نسخ</button><button class="btn" id="rnDone">تم</button></div></div>';
   $('rnDone').onclick=closeR;
   $('rnCp').onclick=function(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){toast('تم نسخ الإيصال')},function(){prompt('انسخ الإيصال:',txt)})}else prompt('انسخ الإيصال:',txt)};
   $('rnWa').onclick=function(){var n=phoneOf(cid,o.name);if(!n)return;window.open('https://wa.me/'+n+'?text='+encodeURIComponent(txt),'_blank','noopener')};
  };
 };

 window.cshSaveAndSend=async function(){
  var sel=$('builderClient'),cid=sel&&sel.value;
  if(!cid){toast('اختار المتدرب من قائمة "المتدرب" الأول');if(sel)sel.focus();return}
  var key='coachShshtawyPrograms',before=localStorage.getItem(key);
  saveProgram();
  if(localStorage.getItem(key)===before)return;
  var pid=editingProgramId,O=window.cshOnline;
  if(!O){toast('اتحفظ البرنامج — بس الإرسال أونلاين مش جاهز');return}
  toast('اتحفظ البرنامج — بيتبعت للمتدرب…');
  var r=await O.sendTo(cid,pid);
  if(r.ok){
   if(r.created)O.open('اتحفظ البرنامج وبعته للمتدرب ✓ — واتعمل له رابط جديد، ابعته له من "إرسال الرابط واتساب"');
   else toast('اتحفظ وبعت للمتدرب ✓ هيظهر عنده فورًا');
   return;
  }
  var why={config:'اتحفظ البرنامج. لسه محتاج تضبط Firebase من "المتدربين أونلاين" عشان يتبعت.',offline:'اتحفظ البرنامج. مفيش نت دلوقتي — ابعته من "المتدربين أونلاين" لما النت يرجع.',login:'اتحفظ البرنامج. سجّل دخول الكابتن عشان يتبعت.',perm:'اتحفظ البرنامج. Firebase رفض الإرسال — راجع قواعد Firestore.',empty:'اتحفظ البرنامج بس الإرسال ما تمش.',error:'اتحفظ البرنامج. حصل خطأ في الإرسال — جرّب من "المتدربين أونلاين".'}[r.reason]||'اتحفظ البرنامج.';
  if(r.reason==='login'||r.reason==='config')O.open(why);else toast(why);
 };

 window.cshCopyProgram=function(id){
  var p=loadPrograms().find(function(x){return String(x.id)===String(id)});if(!p)return;
  loadProgram(id);
  editingProgramId=null;
  var n=$('programName');if(n)n.value=p.name+' (نسخة)';
  if($('builderClient'))$('builderClient').value='';
  toast('اتنسخ البرنامج — اختار المتدرب الجديد وعدّل واضغط "حفظ وإرسال للمتدرب"');
 };
 window.cshDuplicateInBuilder=function(){
  if(typeof currentItems==='undefined'||!currentItems.length){toast('افتح برنامج أو ضيف تمارين الأول');return}
  editingProgramId=null;
  var n=$('programName');if(n&&!/\(نسخة\)$/.test(n.value))n.value=(n.value||'برنامج')+' (نسخة)';
  if($('builderClient'))$('builderClient').value='';
  toast('بقى برنامج جديد — اختار المتدرب وعدّل واضغط "حفظ وإرسال للمتدرب"');
 };
})();
