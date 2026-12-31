/* «برامجي» تلات مجموعات قابلة للفتح والقفل:
   1) برامجي المحفوظة — مفتوحة افتراضيًا (برامج من غير متدرب)
   2) برامج المتدربين — مقفولة افتراضيًا (برامج مربوطة بمتدرب)
   3) برامج العرض — مقفولة افتراضيًا (المنشور على صفحة العرض)
   مفيش حذف ولا تغيير لأي برنامج؛ الشغل كله ترتيب وعرض، وكل الزراير زي ما هي جوه كل مجموعة. */
(function(){
'use strict';
var OPENKEY='csh_saved_open_v1';
function $(id){return document.getElementById(id)}
function programs(){try{return JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]')}catch(e){return []}}
function published(){
  var s=new Set();
  try{var S=window.CSH_SHOW;if(S&&S.base)S.base().forEach(function(p){if(p&&p.id!=null)s.add(String(p.id))})}catch(e){}
  return s;
}
function idOf(el){var m=/loadProgram\(['"]?([^'")]+)['"]?\)/.exec(el.innerHTML||'');return m?m[1]:null}
function openState(){
  var d={mine:true,trainee:false,show:false};
  try{var v=JSON.parse(localStorage.getItem(OPENKEY)||'{}');if(v&&typeof v==='object'){for(var k in d){if(typeof v[k]==='boolean')d[k]=v[k]}}}catch(e){}
  return d;
}
function setOpen(k,val){
  var d=openState();d[k]=!!val;
  try{localStorage.setItem(OPENKEY,JSON.stringify(d))}catch(e){}
}
function style(){
  if($('cshSavedCss'))return;
  var st=document.createElement('style');st.id='cshSavedCss';
  st.textContent=
   '#cshSavedGroups{display:flex;flex-direction:column;gap:10px;margin:12px 0 0}'
  +'.cshGrp{border:1.5px solid #d4b48a;border-radius:16px;background:#fffdf8;overflow:hidden;box-shadow:0 3px 12px rgba(90,50,10,.07)}'
  +'.cshGrp.on{border-color:#b8862e}'
  +'.cshGrpHead{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:12px 13px;background:transparent;border:0;cursor:pointer;text-align:start;font:inherit}'
  +'.cshGrpHead b{font:800 15.5px Changa,sans-serif;color:#3b2108;flex:1 1 auto;min-width:0;white-space:nowrap}'
  +'.cshGrpHead .cshSecCount{flex:0 0 auto;box-sizing:border-box;min-width:40px;height:24px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font:800 10px/1 Changa,sans-serif;letter-spacing:.1em;padding:0 12px;white-space:nowrap;background:#f0e2cc;color:#7d420e}'
  +'.cshGrp.on .cshGrpHead .cshSecCount{background:#7d420e;color:#f7e7d0}'
  +'.cshGrpHead .cshChev{flex:0 0 auto;width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;color:#7d420e;transition:transform .18s ease}'
  +'.cshGrp.on .cshGrpHead .cshChev{transform:rotate(90deg)}'
  +'.cshGrpBody{padding:0 13px 13px}'
  +'.cshGrpBody[hidden]{display:none!important}'
  +'.cshGrpBody .saveditem{margin-bottom:10px}'
  +'.cshGrpEmpty{color:#5f4226;font-size:13px;padding:6px 2px 2px}'
  +'.cshGrpBody .panel{margin:0!important;box-shadow:none!important;border:0!important;padding:0!important;background:transparent!important}'
  +'.cshGrpBody .panel h3{display:none!important}'
  +'.cshGrpBody .panel>.muted{display:none!important}'
  +'#cshShowNote{font:600 12.5px/1.6 Cairo,sans-serif;color:#5f4226;margin:0 0 8px}'
  +'#cshShowNote a{color:#7d420e;font-weight:700;text-decoration:none;border-bottom:1px dashed #c9a06a}';
  document.head.appendChild(st);
}
var CHEV='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M9 5.5 15.5 12 9 18.5 7.2 16.7 11.9 12 7.2 7.3z"/></svg>';

function makeGroup(id,title){
  var g=document.createElement('section');g.className='cshGrp';g.id=id;
  g.innerHTML='<button type="button" class="cshGrpHead" aria-expanded="false"><span class="cshChev">'+CHEV+'</span><b>'+title+'</b><span class="cshSecCount">0</span></button><div class="cshGrpBody"></div>';
  return g;
}
function build(){
  var page=$('page-saved'),list=$('savedPrograms');
  if(!page||!list)return false;
  style();
  if(!$('cshSavedGroups')){
    var host=document.createElement('div');host.id='cshSavedGroups';
    host.appendChild(makeGroup('cshGrpMine','برامجي المحفوظة'));
    host.appendChild(makeGroup('cshGrpTrainee','برامج المتدربين'));
    host.appendChild(makeGroup('cshGrpShow','برامج العرض'));
    list.parentNode.insertBefore(host,list);
    list.style.display='none';
    host.addEventListener('click',function(e){
      var h=e.target.closest('.cshGrpHead');if(!h)return;
      var g=h.parentNode,key=g.id==='cshGrpMine'?'mine':g.id==='cshGrpTrainee'?'trainee':'show';
      var body=g.querySelector('.cshGrpBody');
      var now=body.hasAttribute('hidden');
      setOpen(key,now);
      apply();
    });
  }
  return true;
}
function apply(){
  var d=openState();
  [['cshGrpMine','mine'],['cshGrpTrainee','trainee'],['cshGrpShow','show']].forEach(function(pair){
    var g=$(pair[0]);if(!g)return;
    var body=g.querySelector('.cshGrpBody'),head=g.querySelector('.cshGrpHead');
    var on=!!d[pair[1]];
    g.classList.toggle('on',on);
    if(on)body.removeAttribute('hidden');else body.setAttribute('hidden','');
    head.setAttribute('aria-expanded',on?'true':'false');
  });
}
function body(id){var g=$(id);return g?g.querySelector('.cshGrpBody'):null}
function emptyNote(box,txt){
  var e=box.querySelector('.cshGrpEmpty');if(e)e.remove();
  if(!box.querySelector('.saveditem')&&!box.querySelector('.panel')&&!box.querySelector('.cshSavedEmptyBox')){
    var d=document.createElement('div');d.className='cshGrpEmpty';d.textContent=txt;box.appendChild(d);
  }
}
function paint(){
  if(!build())return;
  var list=$('savedPrograms');
  var mine=body('cshGrpMine'),tr=body('cshGrpTrainee'),show=body('cshGrpShow');
  if(!mine||!tr||!show)return;

  /* لو فيه نسخة قديمة بترسم تابات، نشيلها ونرجّع الكروت */
  ['cshSavedShow','cshSavedTrainee'].forEach(function(id){var b=$(id);if(b){[].slice.call(b.querySelectorAll('.saveditem')).forEach(function(it){list.appendChild(it)});b.remove()}});
  var bar=$('cshSavedTabs');if(bar)bar.remove();
  var oldMine=$('cshMineHead');if(oldMine)oldMine.remove();
  var oldPub=$('cshPubSec');
  if(oldPub){var pb=oldPub.querySelector('#cshPublished');if(pb&&show)show.appendChild(pb);oldPub.remove()}

  var byId={};programs().forEach(function(p){byId[String(p.id)]=p});
  var cards=[].slice.call(list.querySelectorAll('.saveditem'));
  cards.forEach(function(it){
    var id=idOf(it),p=id?byId[id]:null;
    var target=(p&&p.clientId)?tr:mine;
    if(it.parentNode!==target)target.appendChild(it);
  });
  /* أي كارت فضل في المجموعات وبرنامجه مش في القايمة الحالية (اتحذف) بيتشال فورًا —
     من غير كده كان بيفضل ظاهر والعداد بيفضل غلط لحد ما الصفحة تتعملها reload. */
  [mine,tr].forEach(function(box){
    var seen={};
    [].slice.call(box.querySelectorAll('.saveditem')).forEach(function(it){
      var id=idOf(it);
      if(!id||!byId[String(id)]){try{it.remove()}catch(e){}return}
      /* منع التكرار: كارت واحد بس لكل برنامج — أي نسخة زيادة بتتشال فورًا */
      if(seen[String(id)]){try{it.remove()}catch(e){}return}
      seen[String(id)]=1;
    });
  });

  var panel=$('cshPublished');
  if(panel&&panel.parentNode!==show)show.appendChild(panel);

  var pubN=published().size;
  var n={mine:mine.querySelectorAll('.saveditem').length,trainee:tr.querySelectorAll('.saveditem').length,show:pubN};
  var map={cshGrpMine:n.mine,cshGrpTrainee:n.trainee,cshGrpShow:n.show};
  for(var gid in map){var g=$(gid);if(g){var c=g.querySelector('.cshSecCount');if(c)c.textContent=map[gid]}}

  /* الرسالة دي كانت بتطلع غلط لما البرنامج يتحفظ لمتدرب: بيتحط في مجموعة «برامج المتدربين»
     المقفولة، واللي قدام الكوتش في «برامجي المحفوظة» يقرا «مفيش برامج محفوظة» ويفتكر الحفظ فشل. */
  var trN=tr.querySelectorAll('.saveditem').length;
  emptyNote(mine,trN?('مفيش برامج محفوظة ليك انت لسه — برامج المتدربين ('+trN+') في المجموعة اللي تحت، افتحها.'):'مفيش برامج محفوظة ليك لسه — أي برنامج تعمله من غير متدرب يظهر هنا.');
  emptyNote(tr,'مفيش برامج مربوطة بمتدربين لسه.');
  if(!show.querySelector('#cshShowNote')){
    var note=document.createElement('div');note.id='cshShowNote';
    note.innerHTML='دي البرامج اللي الزائر بيشوفها في «برامج جاهزة من الكابتن». <a href="../offer/#readyShow" target="_blank" rel="noopener">شوف الصفحة</a>';
    show.insertBefore(note,show.firstChild);
  }
  if(!panel&&!show.querySelector('.cshSavedEmptyBox')){
    var d=document.createElement('div');d.className='cshSavedEmptyBox';
    d.textContent='مفيش برامج منشورة على صفحة العرض لسه.';
    show.appendChild(d);
  }else{
    var stale=show.querySelector('.cshSavedEmptyBox');
    if(stale&&panel)stale.remove();
  }
  apply();
}
function boot(){
  var page=$('page-saved');
  if(!page){setTimeout(boot,800);return}
  var orig=window.renderSaved;
  if(typeof orig==='function'&&!orig.__cshGrp){
    var w=function(){var r=orig.apply(this,arguments);setTimeout(paint,20);return r};
    w.__cshGrp=1;window.renderSaved=w;
  }
  var list=$('savedPrograms');
  if(list)new MutationObserver(function(){paint()}).observe(list,{childList:true});
  setInterval(paint,2500);
  paint();
}
/* بعد أي حفظ برنامج بنفتح مجموعة المتدربين ونعيد الرسم، فالبرنامج الجديد يبان فورًا. */
window.CSH_SAVED_GROUPS={paint:function(){try{paint()}catch(e){}},open:function(k,v){setOpen(k,v);apply();try{paint()}catch(e){}}};
try{document.addEventListener('csh:key-written',function(e){var k=e&&e.detail&&e.detail.key;if(!k||k==='coachShshtawyPrograms')setTimeout(function(){try{paint()}catch(_){}},80)});}catch(e){}
try{document.addEventListener('csh:store-hydrated',function(e){var k=e&&e.detail&&e.detail.key;if(!k||k==='coachShshtawyPrograms')setTimeout(function(){try{paint()}catch(_){}},80)});}catch(e){}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,1200)});else setTimeout(boot,1200);
})();
