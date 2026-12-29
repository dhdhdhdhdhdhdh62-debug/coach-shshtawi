/* تركيز التمرين: شارة «التركيز الأساسي» + شارة العضلة + فلتر المستوى الفرعي/الرؤوس.
   الرؤوس للاتس والفخذ الخلفي متدخلة يدويًا (تصنيف من الاسم والمعدة) — باقي المجموعات من بيانات المكتبة. */
(function(){
  'use strict';
  var HEADS={"40":"الجناحين العلوي (عرض الظهر)","41":"الجناحين العلوي (عرض الظهر)","42":"الجناحين العلوي (عرض الظهر)","44":"الجناحين العلوي (عرض الظهر)","46":"الجناحين العلوي (عرض الظهر)","47":"الجناحين العلوي (عرض الظهر)","48":"الجناحين العلوي (عرض الظهر)","50":"الجناحين السفلي","51":"الجناحين السفلي","52":"الجناحين السفلي","248":"الرأس الطويل (مفصلي ورك)","250":"الرأس الطويل (مفصلي ورك)","252":"الرأس الطويل (مفصلي ورك)","253":"الرأس القصير (مفصلي ركبة)","254":"الرأس القصير (مفصلي ركبة)","258":"الرأس القصير (مفصلي ركبة)","439":"الجناحين العلوي (عرض الظهر)","440":"الجناحين العلوي (عرض الظهر)","441":"الجناحين الوسطي (سمك الظهر)","447":"الرأس القصير (مفصلي ركبة)","448":"الرأس الطويل (مفصلي ورك)","505":"الجناحين السفلي","533":"الرأس القصير (مفصلي ركبة)","534":"الرأس الطويل (مفصلي ورك)","567":"الرأس القصير (مفصلي ركبة)","583":"الجناحين الوسطي (سمك الظهر)","584":"الجناحين الوسطي (سمك الظهر)","585":"الجناحين الوسطي (سمك الظهر)","600":"الجناحين العلوي (عرض الظهر)","614":"الجناحين العلوي (عرض الظهر)","616":"الجناحين الوسطي (سمك الظهر)","622":"الجناحين الوسطي (سمك الظهر)","634":"الرأس الطويل (مفصلي ورك)","643":"الجناحين الوسطي (سمك الظهر)","646":"الجناحين الوسطي (سمك الظهر)","647":"الرأس الطويل (مفصلي ورك)","652":"الجناحين الوسطي (سمك الظهر)","668":"الجناحين العلوي (عرض الظهر)","671":"الجناحين العلوي (عرض الظهر)","675":"الجناحين السفلي","696":"الجناحين الوسطي (سمك الظهر)","706":"الجناحين العلوي (عرض الظهر)","707":"الجناحين العلوي (عرض الظهر)","708":"الجناحين العلوي (عرض الظهر)","742":"الرأس الطويل (مفصلي ورك)","749":"الرأس القصير (مفصلي ركبة)","261":"الأرداف العلوي","264":"الأرداف العلوي","268":"الأرداف العلوي","409":"الأرداف العلوي","410":"الأرداف العلوي","449":"الأرداف العلوي","535":"الأرداف العلوي","568":"الأرداف العلوي","626":"الأرداف العلوي","649":"الأرداف العلوي","693":"الأرداف العلوي","694":"الأرداف العلوي","740":"الأرداف العلوي","266":"الأرداف الكامل","267":"الأرداف الكامل","536":"الأرداف الكامل","745":"الأرداف الكامل","282":"الأرداف الوسطى","283":"الأرداف الوسطى","284":"الأرداف الوسطى","408":"الأرداف الوسطى","741":"الأرداف الوسطى والصغرى","746":"الأرداف الوسطى","747":"الأرداف الوسطى والصغرى","748":"الأرداف الوسطى","259":"الرأس القصير (مفصلي ركبة)","758":"الأرداف الوسطى والصغرى","759":"الأرداف الوسطى والصغرى","760":"الأرداف الوسطى والصغرى"};
  window.CSH_HEAD=HEADS;
  var AR=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function clean(s){return String(s==null?'':s).replace(/\s+/g,' ').trim()}
  function first(s){return clean(s).split('/')[0].trim()}
  function focus(e){
    var h=HEADS[String(e.id)];
    if(h)return h;
    return first(e.region)||first(e.primary)||'';
  }
  window.CSH_FILL_SUB=function(){
    var sel=document.getElementById('fSub');if(!sel)return;
    var sec=document.getElementById('filterSection');var s=sec?sec.value:'';
    var seen={},arr=[];var list=all();
    for(var i=0;i<list.length;i++){var e=list[i];if(s&&e.section!==s)continue;var hh=HEADS[String(e.id)];var v=hh?('head:'+hh):(e.region||'');var lbl=hh||first(e.region);if(v&&!seen[v]){seen[v]=1;arr.push({v:v,l:lbl})}}
    arr.sort(function(a,b){return a.l.localeCompare(b.l,'ar')});
    var cur=sel.value;sel.innerHTML='<option value="">كل المستويات الفرعية</option>'+arr.map(function(o){return '<option value="'+o.v+'">'+o.l+'</option>'}).join('');
    if(arr.some(function(o){return o.v===cur}))sel.value=cur;
  };
  window.CSH_BADGES=function(e){
    var f=focus(e),g=first(e.section);
    f=String(f||'').replace(/\s*\([^)]*\)/g,'').trim();
    if(!f&&!g)return '';
    var out='<div class="csh-focus" dir="rtl">';
    if(f)out+='<span class="csh-focus-main">التركيز الأساسي: '+f+'</span>';
    if(g)out+='<span class="csh-focus-grp">'+g+'</span>';
    out+='</div>';
    return out;
  };
  function all(){try{if(typeof EXERCISES!=='undefined')return EXERCISES}catch(e){}return window.EXERCISES||[]}
  var CSS='.csh-focus{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px;align-self:flex-start;width:max-content;max-width:100%}'
    +'.csh-focus-main{background:#e08f1c;color:#fff;border-radius:99px;padding:4px 10px;font:800 11.5px Changa,Tahoma,sans-serif}'
    +'.csh-focus-grp{background:#7d420e14;border:1px solid #7d420e33;color:#8a6a3a;border-radius:99px;padding:4px 10px;font:700 11px Changa,Tahoma,sans-serif}'
     +'.csh-en{font:700 11.5px Changa,Tahoma,sans-serif;color:#8a6a3a;opacity:.85;direction:ltr;text-align:right;margin-top:2px}'
    +'.csh-focus-grp{white-space:nowrap}'
    +'#filterRegion{font:700 13px Changa,Tahoma,sans-serif;padding:9px 10px;border-radius:10px;border:1px solid #d4b48a;background:#fff8ea;color:#3a2508}';
  function css(){if(document.getElementById('csh-focus-css'))return;var s=document.createElement('style');s.id='csh-focus-css';s.textContent=CSS;document.head.appendChild(s)}
  function fill(){
    var sel=document.getElementById('filterRegion');if(!sel)return;
    var sec=document.getElementById('filterSection');
    var s=sec?sec.value:'',seen={},arr=[];
    var list=all();
    for(var i=0;i<list.length;i++){
      var e=list[i];
      if(s&&e.section!==s)continue;
      var h=HEADS[String(e.id)];
      var v=h||first(e.region);
      if(v&&!seen[v]){seen[v]=1;arr.push(v)}
    }
    arr.sort(function(a,b){return a.localeCompare(b,'ar')});
    var cur=sel.value;
    sel.innerHTML='<option value="">كل المستويات الفرعية</option>'+arr.map(function(v){return '<option value="'+v+'">'+v+'</option>'}).join('');
    if(arr.indexOf(cur)>=0)sel.value=cur;
  }
  function wire(){
    css();fill();
    var sec=document.getElementById('filterSection');
    if(sec&&!sec.dataset.cshFocus){sec.dataset.cshFocus='1';sec.addEventListener('change',function(){setTimeout(function(){fill();try{window.CSH_FILL_SUB&&window.CSH_FILL_SUB()}catch(e){};try{renderExercises()}catch(e){}},0)})}
    var reg=document.getElementById('filterRegion');
    if(reg&&!reg.dataset.cshFocus){reg.dataset.cshFocus='1';reg.addEventListener('change',function(){try{renderExercises()}catch(e){}})}
  }
  function boot(){
    wire();
    setInterval(function(){css();if(!document.getElementById('filterRegion'))return;fill()},2000);
    setInterval(function(){
      var host=document.getElementById('exerciseList');if(!host)return;
      var cards=host.querySelectorAll('.exercise-card');
      for(var i=0;i<cards.length;i++){
        var c=cards[i];
        if(c.querySelector('.csh-focus'))continue;
        var id=c.getAttribute('data-id')||'';
        var e=all().find(function(x){return String(x.id)===String(id)});
        if(!e)continue;
        var h=window.CSH_BADGES(e);
        if(h){var d=document.createElement('div');d.innerHTML=h;c.insertBefore(d.firstChild,c.firstChild.nextSibling||c.firstChild)}
      }
    },1200);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
