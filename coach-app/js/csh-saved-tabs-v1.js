/* «برامجي» قسمين منفصلين:
   ١) المنشور على صفحة العرض — اللي الزائر بيشوفه، بيتشاف ويتدار من هنا.
   ٢) برامجي المحفوظة — برامجه هو، بنفس الكروت والزرار القديمة.
   مفيش حذف ولا تغيير لأي برنامج؛ الشغل كله ترتيب وعرض. */
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function programs(){try{return JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]')}catch(e){return []}}
function published(){
  var s=new Set();
  try{var S=window.CSH_SHOW;if(S&&S.base)S.base().forEach(function(p){if(p&&p.id!=null)s.add(String(p.id))})}catch(e){}
  return s;
}
function style(){
  if($('cshSavedCss'))return;
  var st=document.createElement('style');st.id='cshSavedCss';
  st.textContent=
   '#cshPubSec{border:1.5px solid #d4b48a;border-radius:16px;background:#fffdf8;padding:12px 13px 13px;margin:20px 0 0;box-shadow:0 3px 12px rgba(90,50,10,.07)}'
  +'#cshPubSec .cshSecTop{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;margin-bottom:4px}'
  +'#cshPubSec .cshSecCount{background:#7d420e;color:#f7e7d0}'
  +'#cshPubSec .cshSecTop b{font:800 15.5px Changa,sans-serif;color:#3b2108;flex:1;min-width:0}'
  +'#cshPubSec .cshSecCount,#cshMineHead .cshSecCount{flex:0 0 auto;box-sizing:border-box;min-width:36px;height:24px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font:800 11px/1 Changa,sans-serif;letter-spacing:.08em;padding:0 11px;white-space:nowrap}'
  +'#cshPubSec .cshSecNote{font:600 12.5px/1.6 Cairo,sans-serif;color:#5f4226;margin:0 0 8px}'
  +'#cshPubSec .cshSecOpen{display:inline-block;font:700 12.5px Cairo,sans-serif;color:#7d420e;text-decoration:none;border-bottom:1px dashed #c9a06a;padding-bottom:1px}'
  +'#cshPubSec .panel{margin:0!important;box-shadow:none!important;border:0!important;padding:0!important;background:transparent!important}'
  +'#cshPubSec .panel h3{display:none!important}'
  +'#cshPubSec .panel>.muted{display:none!important}'
  +'#cshMineHead{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center;gap:8px;margin:2px 0 10px}'
  +'#cshMineHead .cshSecCount{background:#f0e2cc;color:#7d420e}'
  +'#cshMineHead b{font:800 15.5px Changa,sans-serif;color:#3b2108;flex:1 1 auto;min-width:0;white-space:nowrap}'
  +
  +'#cshPubSec .cshSavedEmptyBox{color:#5f4226;font-size:13px;padding:8px 2px}';
  document.head.appendChild(st);
}
/* لو النسخة القديمة بترسم تابات، نشيلها ونرجّع الكروت لمكانها */
function unwrap(){
  var list=$('savedPrograms');if(!list)return;
  ['cshSavedShow','cshSavedTrainee'].forEach(function(id){
    var b=$(id);if(!b)return;
    [].slice.call(b.querySelectorAll('.saveditem')).forEach(function(it){list.appendChild(it)});
    var empty=b.querySelector('.cshSavedEmptyBox');if(empty)empty.remove();
    b.remove();
  });
  var bar=$('cshSavedTabs');if(bar)bar.remove();
}
function countMine(){
  var list=$('savedPrograms');
  if(!list)return 0;
  return list.querySelectorAll('.saveditem').length;
}
function build(){
  var page=$('page-saved'),list=$('savedPrograms');
  if(!page||!list)return false;
  style();unwrap();
  if(!$('cshPubSec')){
    var sec=document.createElement('section');sec.id='cshPubSec';
    sec.innerHTML='<div class="cshSecTop"><b>المنشور على صفحة العرض</b><span class="cshSecCount" id="cshPubCount">0</span></div>'
     +'<div class="cshSecNote">دي البرامج اللي الزائر بيشوفها في «برامج جاهزة من الكابتن» على صفحة العرض. <a class="cshSecOpen" href="../offer/#readyShow" target="_blank" rel="noopener">شوف الصفحة</a></div>'
     +'<div id="cshPubBody"></div>';
    list.parentNode.insertBefore(sec,list.nextSibling);
  }
  if(!$('cshMineHead')){
    var h=document.createElement('div');h.id='cshMineHead';
    h.innerHTML='<b>برامجي المحفوظة</b><span class="cshSecCount" id="cshMineCount">0</span>';
    list.parentNode.insertBefore(h,list);
  }
  return true;
}
function paint(){
  if(!build())return;
  var body=$('cshPubBody');
  var panel=$('cshPublished');
  if(panel&&body&&panel.parentNode!==body)body.appendChild(panel);
  var pub=published();
  var n=pub.size;
  if($('cshPubCount'))$('cshPubCount').textContent=n;
  if($('cshMineCount'))$('cshMineCount').textContent=countMine();
  var sec=$('cshPubSec');
  if(sec&&!n&&!panel){
    if(!sec.querySelector('.cshSavedEmptyBox')){
      var d=document.createElement('div');d.className='cshSavedEmptyBox';
      d.textContent='مفيش برامج منشورة على صفحة العرض لسه — أي برنامج تنشره بيظهر هنا.';
      $('cshPubBody').appendChild(d);
    }
  }
}
function boot(){
  var page=$('page-saved');
  if(!page){setTimeout(boot,800);return}
  var orig=window.renderSaved;
  if(typeof orig==='function'&&!orig.__cshSplit){
    var w=function(){var r=orig.apply(this,arguments);setTimeout(paint,20);return r};
    w.__cshSplit=1;window.renderSaved=w;
  }
  var list=$('savedPrograms');
  if(list)new MutationObserver(function(){paint()}).observe(list,{childList:true});
  setInterval(paint,2500);
  paint();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,1200)});else setTimeout(boot,1200);
})();
