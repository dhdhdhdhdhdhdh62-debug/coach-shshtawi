/* دروب سِت + الراحات حسب الهدف — متوافق مع برنامج البيلدر الجديد (PB) */
(function(){
  'use strict';
  var REST=[['تضخيم','٩٠–١٢٠ ث'],['قوة','١٨٠–٢٤٠ ث'],['تنشيف','٦٠–٩٠ ث'],['لياقة','٦٠–٩٠ ث']];
  function restForGoal(g){
    g=String(g||'');
    for(var i=0;i<REST.length;i++){if(g.indexOf(REST[i][0])>=0)return REST[i][1]}
    if(/الكتلة العضلية|بناء العضلات|زيادة الوزن|إعادة تشكيل/.test(g))return '٩٠–١٢٠ ث';
    if(/قوة|القوة|انفجارية|الأداء الرياضي/.test(g))return '١٨٠–٢٤٠ ث';
    if(/تنشيف|خسارة|المحافظة على الوزن/.test(g))return '٦٠–٩٠ ث';
    if(/لياقة|التحمل|المرونة|العودة التدريجية|القلب/.test(g))return '٦٠–٩٠ ث';
    return '٩٠–١٢٠ ث';
  }
  function goalNow(){var g=document.getElementById('programGoal');return g?g.value:''}
  function items(){try{return (typeof PB!=='undefined'&&PB.items)||[]}catch(e){return []}}
  function find(uid){try{return PB.find(uid)}catch(e){return null}}
  function idOf(card){
    var bs=card.querySelectorAll('button');
    for(var i=0;i<bs.length;i++){
      var m=/PB\.remove\('([^']+)'\)/.exec(bs[i].getAttribute('onclick')||'');
      if(m)return m[1];
    }
    return null;
  }
  function setDrop(uid,on){
    var it=find(uid);if(!it)return;
    if(on)it.drop=1;else delete it.drop;
    try{PB.refreshSummary()}catch(e){}
  }
  var CSS='.csh-drop{display:flex;align-items:center;gap:8px;margin-top:8px;font:800 13px Changa,Tahoma,sans-serif;color:#7d420e}'
    +'.csh-drop input{width:18px;height:18px;accent-color:#e08f1c}'
    +'.csh-restbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px;padding:10px;border:1px dashed #d4b48a;border-radius:12px;background:#fff8ea;font:700 13px Changa,Tahoma,sans-serif;color:#5a3d12}'
    +'.csh-restbar select{font:700 13px Changa,Tahoma,sans-serif;padding:7px 9px;border-radius:9px;border:1px solid #d4b48a;background:#fff}'
    +'.csh-restbar button{font:800 12px Changa,Tahoma,sans-serif;padding:8px 12px;border-radius:9px;border:0;background:#e08f1c;color:#fff;cursor:pointer}'
    +'.csh-resthint{font:700 11.5px Changa,Tahoma,sans-serif;color:#8a6a3a;margin-top:4px}';
  function css(){if(document.getElementById('csh-dr-css'))return;var s=document.createElement('style');s.id='csh-dr-css';s.textContent=CSS;document.head.appendChild(s)}
  function bar(){
    var host=document.getElementById('programItems');if(!host||!host.parentNode)return;
    if(document.getElementById('cshRestBar'))return;
    var d=document.createElement('div');d.id='cshRestBar';d.className='csh-restbar';
    d.innerHTML='<span>⏱ الراحة الافتراضية حسب الهدف</span><select id="cshRestSel">'
      +REST.map(function(r){return '<option value="'+r[1]+'">'+r[0]+' — '+r[1]+'</option>'}).join('')
      +'</select><button type="button" id="cshRestAll">طبّق على كل التمارين</button>';
    host.parentNode.insertBefore(d,host);
    d.querySelector('#cshRestSel').value=restForGoal(goalNow());
    d.querySelector('#cshRestAll').addEventListener('click',function(){
      var v=d.querySelector('#cshRestSel').value;
      items().forEach(function(x){try{PB.set(x.uid,'rest',v)}catch(e){}});
      try{PB.render()}catch(e){}
      try{say('الراحة اتظبطت على '+v)}catch(e){}
    });
    var g=document.getElementById('programGoal');
    if(g)g.addEventListener('change',function(){d.querySelector('#cshRestSel').value=restForGoal(g.value)});
  }
  function decorate(){
    css();bar();
    var host=document.getElementById('programItems');if(!host)return;
    var gl=goalNow();
    var cards=host.querySelectorAll('.program-item');
    for(var i=0;i<cards.length;i++){
      (function(card){
        var uid=idOf(card);if(!uid)return;
        var it=find(uid)||{};
        if(!card.querySelector('.csh-drop')){
          var l=document.createElement('label');l.className='csh-drop';
          l.innerHTML='<input type="checkbox"'+(it.drop?' checked':'')+'> دروب سِت — آخر جولة تنزل بأوزان متدرجة';
          l.querySelector('input').addEventListener('change',function(){
            setDrop(uid,this.checked);
            try{say(this.checked?'التمرين بقى دروب سِت':'اتشال الدروب')}catch(e){}
          });
          card.appendChild(l);
        }
        if(!card.querySelector('.csh-resthint')){
          var h=document.createElement('div');h.className='csh-resthint';
          h.textContent='الراحة الافتراضية حسب الهدف: '+restForGoal(gl);
          card.appendChild(h);
        }
      })(cards[i]);
    }
  }
  function boot(){
    decorate();
    var host=document.getElementById('programItems');
    if(host&&window.MutationObserver){new MutationObserver(function(){decorate()}).observe(host,{childList:true})}
    setInterval(decorate,1500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
