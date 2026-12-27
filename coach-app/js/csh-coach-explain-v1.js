/* لوحة شرح التمرين والفيديو في تطبيق الكوتش — نفس اللي المتدرب بيشوفه.
   بتقرا من window.CSH_EXPLAIN (exercise-explain.js) و window.CSH_REAL_VIDEOS (local-video-bindings.js). */
(function(){
'use strict';
var lastId=null;
var AR={chest_mid:'الصدر الأوسط',chest_upper:'الصدر العلوي',chest_lower:'الصدر السفلي',
 front_delt:'الكتف الأمامي',side_delt:'الكتف الجانبي',rear_delt:'الكتف الخلفي',
 lats:'اللاتس',mid_back:'منتصف الظهر',mid_traps:'الترابيز الأوسط',upper_traps:'الترابيز العلوي',
 lower_back:'أسفل الضهر',biceps:'الباي',triceps:'التراي',brachialis:'العضدية',
 forearm_flexors:'الساعد',forearm_extensors:'الساعد الخلفي',quads:'الفخذ الأمامي',
 hamstrings:'الفخذ الخلفي',glutes:'الأرداف',calves:'السمانة',abs_upper:'البطن',
 abs_lower:'البطن السفلية',obliques:'جوانب البطن',core:'الكور',adductors:'الضامة',
 rotator_cuff:'الكفة المدورة',hip_flexors:'قابضة الحوض',abductors:'الفخذ الخارجي',
 spine:'الضهر',chest:'الصدر',side_body:'جنب الجذع'};
var EN={chest_mid:'Chest Mid',chest_upper:'Upper Chest',chest_lower:'Chest Lower',
 front_delt:'Front Delt',side_delt:'Side Delt',rear_delt:'Rear Delt',
 lats:'Lats',mid_back:'Mid Back',mid_traps:'Mid Traps',upper_traps:'Upper Traps',
 lower_back:'Lower Back',biceps:'Biceps',triceps:'Triceps',brachialis:'Brachialis',
 forearm_flexors:'Forearm',forearm_extensors:'Forearm Extensors',quads:'Quads',
 hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves',abs_upper:'Abs',
 abs_lower:'Lower Abs',obliques:'Obliques',core:'Core',adductors:'Adductors',
 rotator_cuff:'Rotator Cuff',hip_flexors:'Hip Flexors',abductors:'Abductors',
 spine:'Spine',chest:'Chest',side_body:'Side Body'};
function lab(k){return (AR[k]||k)+' / '+(EN[k]||k);}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function entry(id){
  var X=window.CSH_EXPLAIN||{};
  var x=X[String(id)];
  if(x)return x;
  var list=window.EXERCISES;
  if(Object.prototype.toString.call(list)==='[object Array]'){
    for(var i=0;i<list.length;i++){if(String(list[i].id)===String(id)&&list[i].setup)return list[i];}
  }
  return null;
}
function panelHtml(id){
  var x=entry(id);if(!x)return '';
  var p=(x.p||[]).map(lab).join(' + ')||'—';
  var s=(x.s&&x.s.length)?x.s.map(lab).join(' + '):'مفيش عضلة مساعدة أساسية';
  var steps=(x.steps||[]).join(' ');
  var rows=[['🎯 العضلة الأساسية',p],['🤝 المساعدة',s],['📍 وضع البداية',x.setup],
            ['▶️ الأداء',steps],['❌ أخطاء شائعة',x.mistakes],['⚠️ الأمان',x.safety]];
  var out='';
  for(var i=0;i<rows.length;i++){
    if(!rows[i][1])continue;
    out+='<p class="sub ccx-row"><b>'+rows[i][0]+':</b> '+esc(rows[i][1])+'</p>';
  }
  return out;
}
function videoHtml(id){
  var V=window.CSH_REAL_VIDEOS||{};
  var v=V[String(id)]||{};
  if(!v.url)return '<div class="ccx-novid">مفيش فيديو للتمرين ده لسه</div>';
  var poster=v.poster||String(v.url).replace(/\.mp4(\?.*)?$/,'.jpg');
  return '<video class="ccx-video" controls playsinline preload="metadata" poster="'+esc(poster)+'" src="'+esc(v.url)+'"></video>';
}
function mount(){
  var sheet=document.querySelector('#encModal .enc-sheet');
  if(!sheet||lastId==null)return;
  var main=sheet.querySelector('.xc-main'),left=sheet.querySelector('.xc-left');
  if(!left&&!main)return;
  if(left&&!left.querySelector('.ccx-media')){
    var m=document.createElement('section');
    m.className='xc-box ccx-media';
    m.innerHTML='<h3>🎬 الفيديو</h3>'+videoHtml(lastId);
    left.insertBefore(m,left.firstChild);
  }
  var body=panelHtml(lastId);
  if(main&&body&&!main.querySelector('.ccx-panel')){
    var p=document.createElement('section');
    p.className='xc-box ccx-panel';
    p.innerHTML='<h3>📋 شرح التمرين</h3>'+body;
    main.insertBefore(p,main.firstChild);
  }
}
function hook(){
  var E=window.CSH_ENC;
  if(!E||E.__ccxHooked)return !!E;
  var open=E.openCard;
  if(typeof open==='function'){
    E.openCard=function(id,o){lastId=id;var r=open.apply(this,arguments);setTimeout(mount,60);setTimeout(mount,350);return r;};
  }
  var ref=E.refreshCard;
  if(typeof ref==='function'){
    E.refreshCard=function(id){if(id!=null)lastId=id;var r=ref.apply(this,arguments);setTimeout(mount,60);return r;};
  }
  var ref2=E.refresh;
  if(typeof ref2==='function'){
    E.refresh=function(id){if(id!=null)lastId=id;var r=ref2.apply(this,arguments);setTimeout(mount,60);return r;};
  }
  E.__ccxHooked=1;
  return true;
}
function style(){
  if(document.getElementById('ccx-style'))return;
  var s=document.createElement('style');s.id='ccx-style';
  s.textContent='.ccx-video{width:100%;max-height:340px;border-radius:12px;display:block;background:#000}'+
    '.ccx-novid{padding:16px;border:1px dashed #999;border-radius:12px;text-align:center;color:#888;font-size:13px}'+
    '.ccx-row{margin:6px 0;line-height:1.7}';
  document.head.appendChild(s);
}
function fillPosters(){
  var nodes=document.querySelectorAll('[data-ccx-pid]');
  for(var i=0;i<nodes.length;i++){
    var el=nodes[i];
    if(el.querySelector('img'))continue;
    var id=el.getAttribute('data-ccx-pid');
    var V=window.CSH_REAL_VIDEOS||{},v=V[id]||{};
    var poster=v.poster||(v.url?String(v.url).replace(/\.mp4(\?.*)?$/,'.jpg'):'');
    if(!poster)continue;
    el.textContent='';
    var im=document.createElement('img');
    im.loading='lazy';im.alt='';im.src=poster;
    im.style.cssText='width:100%;height:100%;object-fit:cover';
    im.onerror=function(){this.remove();};
    el.appendChild(im);
  }
}

/* ===== builder: شرح التمرين وانت بتختار أو بتراجع ===== */
function nameOf(x){return [x&&x.en,x&&x.ar,x&&x.eg].filter(Boolean).map(function(v){return String(v).trim()});}
function idByName(txt){
  var list=window.EXERCISES||[],t=String(txt||'').replace(/[+＋📋🎬]/g,'').trim();
  if(!t)return null;
  var i,x,names;
  for(i=0;i<list.length;i++){x=list[i];names=nameOf(x);
    for(var k=0;k<names.length;k++){if(names[k]===t)return x.id}}
  for(i=0;i<list.length;i++){x=list[i];names=nameOf(x);
    for(var j=0;j<names.length;j++){if(names[j]&&(t.indexOf(names[j])>=0||names[j].indexOf(t)>=0)&&t.length>3)return x.id}}
  return null;
}
function decorateRows(){
  var rows=document.querySelectorAll('#builderChoices [data-add]');
  for(var i=0;i<rows.length;i++){
    var r=rows[i];
    if(r.querySelector('.ccx-info'))continue;
    var b=document.createElement('span');
    b.className='ccx-info';
    b.setAttribute('role','button');
    b.setAttribute('tabindex','0');
    b.title='شرح التمرين';
    b.textContent='📋';
    b.style.cssText='margin-inline-start:6px;opacity:.85;cursor:pointer';
    b.addEventListener('click',function(ev){
      ev.preventDefault();ev.stopPropagation();
      var row=this.parentNode;
      var txt=row.textContent.replace('📋','');
      var id=idByName(txt);
      if(id==null){try{toast&&toast('مش لاقي التمرين ده في المكتبة')}catch(e){}return}
      try{window.CSH_ENC&&window.CSH_ENC.openCard(id)}catch(e){}
    },true);
    r.appendChild(b);
  }
}
function watchBuilder(){
  var box=document.getElementById('builderChoices');
  if(!box)return;
  decorateRows();
  if(window.__ccxBuilderObs)return;
  var ob=new MutationObserver(function(){decorateRows()});
  ob.observe(box,{childList:true,subtree:true});
  window.__ccxBuilderObs=ob;
}
function bootBuilder(){
  watchBuilder();
  setInterval(watchBuilder,2500);
  document.addEventListener('click',function(){setTimeout(watchBuilder,300)},true);
}

function boot(){
  style();
  try{bootBuilder()}catch(e){}
  fillPosters();
  setTimeout(fillPosters,1200);
  setTimeout(fillPosters,3000);
  if(!hook()){
    var n=0,iv=setInterval(function(){if(hook()||++n>60)clearInterval(iv);},250);
  }
  document.addEventListener('click',function(){setTimeout(mount,120);},true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
