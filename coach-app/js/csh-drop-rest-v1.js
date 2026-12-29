/* دروب سِت + الراحات حسب الهدف — نسخة تجريبية ورا ?drop=1 (مش ظاهرة للمستخدمين) */
(function(){
  if(!/[?&]drop=1/.test(location.search))return;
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
  function items(){try{return currentItems||[]}catch(e){return []}}
  function byId(id){var a=items();for(var i=0;i<a.length;i++)if(String(a[i].id)===String(id))return a[i];return null}
  function idOf(card){
    var b=card.querySelector('button.danger');var m=b&&/removeExercise\((\d+)\)/.exec(b.getAttribute('onclick')||'');
    return m?m[1]:null;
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
      items().forEach(function(x){try{updateItem(x.id,'rest',v)}catch(e){}});
      try{renderProgramItems()}catch(e){}
      try{toast('الراحة اتظبطت على '+v)}catch(e){}
    });
    var g=document.getElementById('programGoal');
    if(g)g.addEventListener('change',function(){d.querySelector('#cshRestSel').value=restForGoal(g.value)});
  }
  function decorate(){
    css();bar();
    var host=document.getElementById('programItems');if(!host)return;
    var gl=goalNow();
    host.querySelectorAll('.program-item').forEach(function(card){
      var id=idOf(card);if(!id)return;
      var it=byId(id)||{};
      if(!card.querySelector('.csh-drop')){
        var l=document.createElement('label');l.className='csh-drop';
        l.innerHTML='<input type="checkbox"'+(it.drop?' checked':'')+'> دروب سِت — آخر جولة تنزل بأوزان متدرجة';
        l.querySelector('input').addEventListener('change',function(){
          try{updateItem(id,'drop',this.checked)}catch(e){}
          try{toast(this.checked?'التمرين بقى دروب سِت':'اتشال الدروب')}catch(e){}
        });
        card.appendChild(l);
      }
      if(!card.querySelector('.csh-resthint')){
        var h=document.createElement('div');h.className='csh-resthint';
        h.textContent='لو سبت الراحة فاضية، هتتحسب '+restForGoal(gl)+' حسب الهدف';
        card.appendChild(h);
      }
    });
  }
  function boot(){
    decorate();
    var host=document.getElementById('programItems');
    if(host&&window.MutationObserver){new MutationObserver(function(){decorate()}).observe(host,{childList:true})}
    setInterval(decorate,1500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
