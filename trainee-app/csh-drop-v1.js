/* دروب سِت للمتدرب + عرض الراحة */
(function(){
  var RESTGOAL=[['تضخيم','90–120 ث'],['قوة','180–240 ث'],['تنشيف','60–90 ث'],['لياقة','60–90 ث']];
  function restDefault(){
    var g='';try{g=String((state().program&&state().program.goal)||'')}catch(e){}
    for(var i=0;i<RESTGOAL.length;i++){if(g.indexOf(RESTGOAL[i][0])>=0)return RESTGOAL[i][1]}
    if(/الكتلة العضلية|بناء العضلات|زيادة الوزن|إعادة تشكيل/.test(g))return '90–120 ث';
    if(/قوة|القوة|انفجارية|الأداء الرياضي/.test(g))return '180–240 ث';
    if(/تنشيف|خسارة|المحافظة على الوزن/.test(g))return '60–90 ث';
    if(/لياقة|التحمل|المرونة|العودة التدريجية|القلب/.test(g))return '60–90 ث';
    return '90–120 ث';
  }
  function state(){try{return (window.__CSH&&window.__CSH.T)||window.T||{}}catch(e){return {}}}
  function itemOf(id){
    try{var a=(state().program&&state().program.items)||[];for(var i=0;i<a.length;i++)if(String(a[i].id)===String(id))return a[i]}catch(e){}
    return null;
  }
  var pending={};
  var DEMO=/[?&]dropdemo=1/.test(location.search);
  /* اعتراض الحفظ عشان المراحل تتسجل مع السِت الواحد */
  var realSave=window.__save||null, wrapped=function(data,onFail){
    try{
      if(data&&data.kind==='workout'&&pending[String(data.exerciseId)]){
        data.stages=pending[String(data.exerciseId)];
        data.isDrop=true;
        delete pending[String(data.exerciseId)];
      }
    }catch(e){}
    return realSave?realSave.apply(this,arguments):undefined;
  };
  /* __save بيتعرّف جوه موديول متأخر (index.html)، وcsh-more بيلفّه كمان.
     قبل كده كنا بنحط accessor على window.__save، فcsh-more كان بياخد اللفافة
     بتاعتنا كأصل ويلفّها، والنتيجة إن اللفافتين بينادوا على بعض لحد
     Maximum call stack size exceeded ومفيش سجل بيتكتب.
     دلوقتي: بنستنى لحد ما __save يبقى دالة، بنحفظ الأصل في realSave،
     وبنحط لفافتنا كأصل لـcsh-more (__cshSaveOrig) عشان السلسلة تبقى
     csh-more → إحنا → الحفظ الحقيقي، من غير أي لفّة على نفسها. */
  (function hookSave(){
    var tries=0;
    var t=setInterval(function(){
      tries++;
      var cur=window.__save;
      if(typeof cur==='function' && cur!==wrapped){
        realSave=cur;
        try{ window.__cshSaveOrig=wrapped; }catch(e){}
        window.__save=wrapped;
        clearInterval(t);
        return;
      }
      if(tries>300) clearInterval(t);
    },100);
  })();
  var CSS='.csh-dropbtn{margin:6px 0;border:1px dashed #e08f1c;color:#8a4b00;background:#fff6e6;border-radius:10px;padding:7px 10px;font:800 12.5px Changa,Tahoma,sans-serif;cursor:pointer}'
   +'.csh-dropbtn.on{background:#e08f1c;color:#fff;border-style:solid}'
   +'.csh-stages{margin:6px 0 10px;padding:10px;border:1px solid #e6c79a;border-radius:12px;background:#fff8ea}'
   +'.csh-stages h5{margin:0 0 8px;font:800 13px Changa,Tahoma,sans-serif;color:#7d420e}'
   +'.csh-stage{display:grid;grid-template-columns:auto 1fr 1fr;gap:8px;align-items:center;margin:6px 0}'
   +'.csh-stage span{font:800 12px Changa,Tahoma,sans-serif;color:#7d420e}'
   +'.csh-stage input{width:100%;min-height:42px;border-radius:10px;border:1px solid #d9bd94;background:#fff;text-align:center;font:800 14px Changa,Tahoma,sans-serif}'
   +'.csh-rest{margin:8px 0 2px;font:800 12.5px Changa,Tahoma,sans-serif;color:#245a37;background:#2f6b4514;border:1px solid #2f6b4533;border-radius:10px;padding:8px 10px}';
  function css(){if(document.getElementById('csh-drop-css'))return;var s=document.createElement('style');s.id='csh-drop-css';s.textContent=CSS;document.head.appendChild(s)}
  function fmt(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
  function lastWeight(f){
    var rows=f.querySelectorAll('.srow');if(!rows.length)return 0;
    var wi=rows[rows.length-1].querySelector('[name=w]');
    var w=wi?Number(String(wi.value).replace(/[^\d.]/g,'')):0;
    return Number.isFinite(w)&&w>0?w:0;
  }
  function buildStages(f){
    var box=document.createElement('div');box.className='csh-stages';
    var base=lastWeight(f)||0;
    var steps=[base,Math.round(base*0.8),Math.round(base*0.64)];
    box.innerHTML='<h5>🔻 مراحل الدروب (3 مراحل — بتتسجل كسِت واحد)</h5>'
      +[0,1,2].map(function(i){
        return '<div class="csh-stage"><span>مرحلة '+(i+1)+'</span>'
          +'<input type="number" inputmode="decimal" data-sw="'+i+'" placeholder="وزن (كجم)" value="'+(steps[i]||'')+'">'
          +'<input type="number" inputmode="numeric" data-sr="'+i+'" placeholder="تكرارات" value=""></div>';
      }).join('');
    return box;
  }
  function decorate(){
    css();
    var forms=document.querySelectorAll('form[data-ex]');
    for(var i=0;i<forms.length;i++){
      var f=forms[i],id=String(f.dataset.ex),it=itemOf(id);
      if(!it)continue;
      var rows=f.querySelectorAll('.srow');
      if(!rows.length)continue;
      var last=rows[rows.length-1];
      if(it.drop||(DEMO&&i===0)){
        if(!f.querySelector('.csh-dropbtn')){
          var b=document.createElement('button');b.type='button';b.className='csh-dropbtn';b.textContent='＋ دروب على آخر جولة';
          b.addEventListener('click',function(ev){
            ev.preventDefault();
            var form=this.closest('form');
            var ex=form.querySelector('.csh-stages');
            if(ex){ex.remove();this.classList.remove('on');return}
            var box=buildStages(form);
            this.parentNode.insertBefore(box,this.nextSibling);
            this.classList.add('on');
          });
          last.parentNode.insertBefore(b,last.nextSibling);
        }
      }
      if(!f.querySelector('.csh-rest')){
        var r=document.createElement('div');r.className='csh-rest';
        r.textContent='⏱ راحة بين الجولات: '+(String(it.rest||'').trim()||restDefault());
        var sub=f.querySelector('button[type=submit]');
        if(sub&&sub.parentNode)sub.parentNode.insertBefore(r,sub);
      }
    }
  }
  /* قبل الحفظ: نحوّل المراحل لقيم السِت الأخير عشان التحقق يعدّي */
  document.addEventListener('submit',function(e){
    var f=e.target&&e.target.closest?e.target.closest('form[data-ex]'):null;
    if(!f)return;
    var box=f.querySelector('.csh-stages');if(!box)return;
    var st=[];
    for(var i=0;i<3;i++){
      var w=box.querySelector('[data-sw="'+i+'"]'),r=box.querySelector('[data-sr="'+i+'"]');
      var wv=Number(String(w&&w.value||'').replace(/[^\d.]/g,'')),rv=Number(String(r&&r.value||'').replace(/[^\d]/g,''));
      if(Number.isFinite(wv)&&wv>0&&Number.isFinite(rv)&&rv>0)st.push({weight:wv,reps:Math.round(rv)});
    }
    if(st.length<2)return;
    var rows=f.querySelectorAll('.srow'),last=rows[rows.length-1];
    var wi=last.querySelector('[name=w]'),ri=last.querySelector('[name=r]');
    if(wi)wi.value=String(st[0].weight);
    if(ri)ri.value=String(st.reduce(function(a,s){return a+s.reps},0));
    pending[String(f.dataset.ex)]=st;
  },true);
  function boot(){decorate();setInterval(decorate,1500)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
