(function(){
 'use strict';
 var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 var rd=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 var today=function(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 var clients=function(){return rd('csh_clients_v1',[])};
 var links=function(){return rd('csh_online_links_v1',{})};
 var online=function(){var L=links();return clients().map(function(c){var l=L[c.id]||{};return{name:c.name||'متدرب بدون اسم',id:c.id,tid:l.tid||'',phone:c.phone||''}})};
 var chat=function(tid){if(!tid)return[];var k='csh_chat_'+tid,a=rd(k,[]),cut=Date.now()-300000,f=a.filter(function(m){return Number(m&&m.createdAt||0)>cut});if(f.length!==a.length){try{localStorage.setItem(k,JSON.stringify(f))}catch(e){}}return f};
 var seen=function(tid){return Number(rd('csh_chat_seen_v1',{})[tid]||0)};
 var unread=function(tid){return chat(tid).filter(function(m){return m.from!=='coach'&&Number(m.createdAt||0)>seen(tid)}).length};
 var initial=function(n){return String(n||'?').trim().split(/\s+/).slice(0,2).map(function(x){return x.charAt(0)}).join('')||'?'};
 var daysAgo=function(date){if(!date)return 9999;return Math.floor((Date.now()-new Date(date+'T12:00:00').getTime())/86400000)};
 var renderNavBadges=function(){var list=online(),u=list.reduce(function(n,c){return n+unread(c.tid)},0),f=document.querySelector('.nav button[data-page="communication"]'),q=document.querySelector('.nav button[data-page="followup"]');if(f)f.textContent='التواصل'+(u?' • '+u:'');if(q){var all=followData();q.textContent='المتابعة'+(all.total?' • '+all.total:'')}};
 function communicationRows(filter){return online().filter(function(c){return c.tid&&(!filter||c.name.toLowerCase().indexOf(filter.toLowerCase())>-1)}).map(function(c){var rows=chat(c.tid),last=rows[rows.length-1],u=unread(c.tid);return '<div class="comm-row" data-open-chat="'+esc(c.tid)+'"><div class="comm-avatar">'+esc(initial(c.name))+'</div><div class="comm-copy"><strong>'+esc(c.name)+'</strong><small>'+esc(last?last.text:'مفيش رسائل لسه')+'</small></div>'+(u?'<span class="comm-unread">'+u+'</span>':'')+'</div>'}).join('')};
 window.renderCommunication=function(){var host=document.getElementById('communicationHost');if(!host)return;var list=online(),linked=list.filter(function(c){return c.tid}),unlinked=list.filter(function(c){return !c.tid});host.innerHTML='<div class="comm-tools"><input id="commSearch" placeholder="ابحث باسم المتدرب…" oninput="renderCommunicationList()"><span class="pill">'+linked.length+' محادثة متاحة</span></div><div class="comm-grid"><div class="panel"><h3>المحادثات</h3><div id="commList" class="comm-list">'+(communicationRows('')||'<div class="comm-empty">مفيش محادثات مرتبطة أونلاين لسه.</div>')+'</div></div><div class="panel"><h3>إرشادات التواصل</h3><p class="muted" style="font-size:12px;line-height:1.9">اختار اسم المتدرب لفتح الشات. الرسائل الجديدة عليها عداد، والرسائل محفوظة محليًا وتتزامن مع Firestore عند الاتصال.</p>'+(unlinked.length?'<div class="comm-note">فيه '+unlinked.length+' متدرب محتاج ربط أونلاين قبل ما تقدر تراسله من هنا.</div>':'')+'</div></div>';
   host.onclick=function(e){var row=e.target.closest('[data-open-chat]');if(!row)return;window.cshOpenContact(row.dataset.openChat)};renderNavBadges()};
 window.renderCommunicationList=function(){var box=document.getElementById('commList'),q=document.getElementById('commSearch');if(box)box.innerHTML=communicationRows(q?q.value:'')||'<div class="comm-empty">مفيش نتيجة بالاسم ده.</div>'};
 window.cshOpenContact=function(tid){try{localStorage.setItem('csh_active_trainee',tid)}catch(e){}var old=document.getElementById('cshFeaturesModal');if(old)old.remove();if(window.CSHFeatures)window.CSHFeatures.open()};
 function followData(){var cl=clients(),logs=rd('csh_logs_v1',[]),ms=rd('csh_measurements_v1',[]),L=links(),now=Date.now(),cut=new Date(now-7*86400000).toISOString().slice(0,10),out={unread:0,absent:[],expiring:[],measure:[]};online().forEach(function(c){out.unread+=unread(c.tid);var recent=logs.some(function(x){return x.clientId===c.id&&String(x.date)>=cut});if(!recent)out.absent.push(c);var end=c.membershipEnd?new Date(c.membershipEnd+'T12:00:00').getTime():0;if(end>=now&&end<=now+7*86400000)out.expiring.push(c);var cm=ms.filter(function(x){return x.clientId===c.id&&x.date}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))});if(!cm.length||daysAgo(cm[0].date)>30)out.measure.push(c)});out.total=out.unread+out.absent.length+out.expiring.length+out.measure.length;return out};
 window.renderFollowup=function(){var host=document.getElementById('followupHost');if(!host)return;var d=followData(),rows=[];if(d.unread)rows.push('<div class="follow-row"><div class="follow-copy"><strong>رسائل جديدة لم يتم الرد عليها</strong><small>افتح التواصل ورد على المتدربين.</small></div><b class="follow-count">'+d.unread+'</b><div class="follow-actions"><button class="btn" onclick="go(\'communication\')">فتح التواصل</button></div></div>');if(d.absent.length)rows.push('<div class="follow-row"><div class="follow-copy"><strong>متدربون غائبون</strong><small>'+esc(d.absent.slice(0,3).map(function(x){return x.name}).join('، '))+(d.absent.length>3?' وآخرين':'')+'</small></div><b class="follow-count">'+d.absent.length+'</b><div class="follow-actions"><button class="btn" onclick="go(\'progress\')">مراجعة السجل</button></div></div>');if(d.expiring.length)rows.push('<div class="follow-row"><div class="follow-copy"><strong>اشتراكات تنتهي خلال 7 أيام</strong><small>'+esc(d.expiring.map(function(x){return x.name}).join('، '))+'</small></div><b class="follow-count">'+d.expiring.length+'</b><div class="follow-actions"><button class="btn" onclick="go(\'membership\')">فتح الاشتراكات</button></div></div>');if(d.measure.length)rows.push('<div class="follow-row"><div class="follow-copy"><strong>قياسات متأخرة</strong><small>مرّ أكثر من 30 يومًا على آخر قياس أو لا يوجد قياس.</small></div><b class="follow-count">'+d.measure.length+'</b><div class="follow-actions"><button class="btn" onclick="go(\'clients\')">تحديث الملفات</button></div></div>');host.innerHTML='<div class="panel"><div class="follow-list">'+(rows.join('')||'<div class="comm-empty">مفيش مهام عاجلة دلوقتي. شغل ممتاز.</div>')+'</div><div class="comm-note">القائمة بتتحدث من بيانات المتدربين والسجل والقياسات والرسائل الموجودة على الجهاز.</div></div>';renderNavBadges()};
 var oldGo=window.go;if(typeof oldGo==='function'&&!oldGo.__cf){window.go=function(page){oldGo(page);if(page==='communication')setTimeout(renderCommunication,0);if(page==='followup'){/* الحاوية بتتنقل للرئيسية كـ«مهام المتابعة»، فصفحة المتابعة كانت تفضل فاضية */var _p=document.getElementById('page-followup'),_h=document.getElementById('followupHost');if(_p&&_h&&_h.parentNode!==_p)_p.appendChild(_h);setTimeout(renderFollowup,0)}};window.go.__cf=1;}
 document.addEventListener('DOMContentLoaded',function(){renderNavBadges()});
})();
/* صفحة «المتابعة»: حاوية المتابعة بتتنقل للرئيسية كـ«مهام المتابعة»، والصفحة تفضل فاضية.
   هنا بنرجع الحاوية لمكانها ونعرض الصفحة لما المستخدم يفتحها من القائمة. */
(function(){
 function showFollowup(){
  var p=document.getElementById('page-followup'),h=document.getElementById('followupHost');
  if(!p||!h)return;
  if(h.parentNode!==p)p.appendChild(h);
  var secs=document.querySelectorAll('main>section');
  for(var i=0;i<secs.length;i++)secs[i].classList.add('hidden');
  p.classList.remove('hidden');
  document.querySelectorAll('.nav button').forEach(function(b){b.classList.toggle('active',b.dataset&&b.dataset.page==='followup')});
  try{window.renderFollowup&&window.renderFollowup()}catch(e){}
  try{window.scrollTo({top:0,behavior:'auto'})}catch(e){}
 }
 document.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('.nav button[data-page="followup"],button[data-page="followup"]'):null;
  if(!b)return;
  setTimeout(showFollowup,60);setTimeout(showFollowup,600);
 },true);
 window.cshShowFollowup=showFollowup;
})();
