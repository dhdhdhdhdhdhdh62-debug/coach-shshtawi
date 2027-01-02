/* ==== csh-track.js?v=8 ==== */
/* تتبع استخدام تطبيق المتدرب — معرّف عشوائي لكل جلسة بس.
   ممنوع أي نص رسالة أو صورة أو اسم متدرب: بنبعت اسم الحدث ومعرّف عشوائي وخلاص.
   كل أحداث الجلسة بتتجمع وبتتبعت في طلب واحد عند الخروج/الإخفاء — عشان ليميت KV اليومي. */
(function(){
  var BASE='https://csh-push.cshcoach.workers.dev';
  function vid(){
    try{
      var v=sessionStorage.getItem('kvid');
      if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);sessionStorage.setItem('kvid',v)}
      return v;
    }catch(e){ return 'x'+Math.random().toString(36).slice(2,8); }
  }
  var Q=[],T=0;
  function flush(){
    T=0;
    if(!Q.length)return;
    var ev=Q.slice(0,40);Q=[];
    var body=JSON.stringify({v:vid(),ev:ev});
    try{ if(navigator.sendBeacon&&navigator.sendBeacon(BASE+'/track',new Blob([body],{type:'text/plain;charset=UTF-8'})))return; }catch(e){}
    try{ fetch(BASE+'/track',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:body}).catch(function(){}) }catch(e){}
  }
  window.CSHT=function(s,e){
    try{
      if(!s||!e)return;
      Q.push([String(s).slice(0,40),String(e).slice(0,40)]);
      if(Q.length>=40){flush();return}
      if(!T)T=setTimeout(flush,25000);
    }catch(err){}
  };
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flush()});
  window.addEventListener('pagehide',flush);
})();

/* ==== csh-drop-v1.js?v=5 ==== */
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


/* ==== csh-swap-v1.js?v=5 ==== */
/* تبديل التمرين للمتدرب — زرار جنب كل تمرين، بدائل من نفس العضلة، والتبديل يتخزن ويفضل بعد الريلود */
(function(){
  'use strict';
  function tid(){try{return (location.hash||'').replace('#','')||''}catch(e){return ''}}
  function T(){try{return (window.__CSH&&window.__CSH.T)||window.T||null}catch(e){return null}}
  function lib(){try{return window.CSH_EX||[]}catch(e){return []}}
  function key(){return 'csh_swaps_'+tid()}
  function swaps(){try{return JSON.parse(localStorage.getItem(key())||'[]')||[]}catch(e){return []}}
  function saveSwaps(a){try{localStorage.setItem(key(),JSON.stringify(a))}catch(e){}}
  function first(s){return String(s==null?'':s).split('/')[0].trim()}
  function nm(e){return (e&&(e.eg||e.ar||e.en))||''}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  var CSS='.swapbtn{margin:6px 6px 6px 0;border:1px solid #d9bd94;background:#fff8ea;color:#7d420e;border-radius:10px;padding:7px 11px;font:800 12.5px Changa,Tahoma,sans-serif;cursor:pointer}'
   +'.swapbtn:active{transform:scale(.98)}'
   +'.swap-src{margin:4px 0 2px;font:700 11.5px Changa,Tahoma,sans-serif;color:#8a6a3a}'
   +'#cshSwapWrap{position:fixed;inset:0;z-index:9999;background:#0008;display:flex;align-items:flex-end;justify-content:center;padding:0}'
   +'#cshSwapWrap.hidden{display:none}'
   +'#cshSwapBox{background:#fffaf0;width:100%;max-width:560px;max-height:82vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;box-shadow:0 -8px 30px #0004}'
   +'#cshSwapHead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px 8px;border-bottom:1px solid #eadcc4}'
   +'#cshSwapHead h4{margin:0;font:800 15px Changa,Tahoma,sans-serif;color:#3a2508}'
   +'#cshSwapHead button{border:0;background:none;font-size:20px;line-height:1;color:#8a6a3a;cursor:pointer}'
   +'#cshSwapList{overflow:auto;padding:8px 12px 18px}'
   +'.swaprow{display:flex;align-items:center;gap:10px;padding:10px 8px;border-bottom:1px solid #f0e4cf}'
   +'.swaprow:last-child{border-bottom:0}'
   +'.swaprow .sw-n{flex:1;min-width:0}'
   +'.swaprow .sw-n b{display:block;font:800 13.5px Changa,Tahoma,sans-serif;color:#3a2508}'
   +'.swaprow .sw-n small{display:block;font:700 11px Changa,Tahoma,sans-serif;color:#8a6a3a;margin-top:2px}'
   +'.swaprow button{border:0;background:#e08f1c;color:#fff;border-radius:10px;padding:8px 12px;font:800 12px Changa,Tahoma,sans-serif;cursor:pointer;white-space:nowrap}'
   +'.swaprow button.undo{background:#7d420e}'
   +'.swap-empty{padding:18px 10px;text-align:center;color:#8a6a3a;font:700 12.5px Changa,Tahoma,sans-serif}';

  function css(){if(document.getElementById('csh-swap-css'))return;var s=document.createElement('style');s.id='csh-swap-css';s.textContent=CSS;document.head.appendChild(s)}

  function todayIds(day){var t=T();return ((t&&t.program&&t.program.items)||[]).filter(function(x){return (Number(x.day)||0)===day}).map(function(x){return String(x.id)})}

  function alternatives(cur,day){
    var all=lib(),have={},out=[];
    todayIds(day).forEach(function(i){have[i]=1});
    var cp=String(cur.primary||''), cr=String(cur.region||''), cs=String(cur.section||'');
    all.forEach(function(e){
      if(String(e.id)===String(cur.id))return;
      if(have[String(e.id)])return;
      var score=-1;
      if(cp&&String(e.primary||'')===cp)score=0;
      else if(cr&&String(e.region||'')===cr)score=1;
      else if(cs&&String(e.section||'')===cs)score=2;
      if(score<0)return;
      out.push({e:e,score:score});
    });
    out.sort(function(a,b){
      if(a.score!==b.score)return a.score-b.score;
      var ea=String(a.e.equipment||''),eb=String(b.e.equipment||'');
      if(ea!==eb)return ea<eb?-1:1;
      return String(nm(a.e)).localeCompare(String(nm(b.e)),'ar');
    });
    return out.slice(0,25).map(function(x){return x.e});
  }

  function wrap(){
    if(document.getElementById('cshSwapWrap'))return document.getElementById('cshSwapWrap');
    var w=document.createElement('div');w.id='cshSwapWrap';w.className='hidden';
    w.innerHTML='<div id="cshSwapBox"><div id="cshSwapHead"><h4></h4><button type="button" aria-label="إغلاق">✕</button></div><div id="cshSwapList"></div></div>';
    document.body.appendChild(w);
    w.addEventListener('click',function(ev){if(ev.target===w)close()});
    w.querySelector('#cshSwapHead button').addEventListener('click',close);
    return w;
  }
  function close(){var w=document.getElementById('cshSwapWrap');if(w)w.classList.add('hidden')}

  function applySwap(day,fromId,toId,toName,fromName){
    var t=T();if(!t||!t.program||!t.program.items)return false;
    var it=t.program.items.filter(function(x){return String(x.id)===String(fromId)&&(Number(x.day)||0)===day})[0];
    if(!it)return false;
    var e=null;lib().forEach(function(x){if(String(x.id)===String(toId))e=x});
    it.swappedFrom={id:it.id,ar:it.ar||'',en:it.en||'',name:fromName||''};
    it.id=Number(toId)||toId;
    if(e){it.ar=e.eg||e.ar||toName||'';it.en=e.en||toName||'';it.primary=e.primary||it.primary}
    it.swapAt=Date.now();
    return true;
  }

  function record(day,fromId,toId,fromName,toName){
    var a=swaps();
    a.push({day:day,fromId:String(fromId),toId:String(toId),fromName:fromName||'',toName:toName||'',at:Date.now()});
    saveSwaps(a);
  }

  /* إعادة تطبيق التبديلات المحفوظة بعد أي تحميل (البرنامج نفسه مش بيتغيّر على السيرفر) */
  function reapply(){
    var t=T();if(!t||!t.program||!t.program.items)return false;
    var a=swaps(),changed=false;
    for(var i=0;i<a.length;i++){
      var s=a[i];
      if(!s||s.done)continue;
      var it=t.program.items.filter(function(x){return String(x.id)===String(s.fromId)&&(Number(x.day)||0)===Number(s.day)})[0];
      if(!it)continue;
      var e=null;lib().forEach(function(x){if(String(x.id)===String(s.toId))e=x});
      it.swappedFrom={id:it.id,ar:it.ar||'',en:it.en||'',name:s.fromName||''};
      it.id=Number(s.toId)||s.toId;
      if(e){it.ar=e.eg||e.ar||'';it.en=e.en||'';it.primary=e.primary||it.primary}
      it.swapAt=s.at;changed=true;
    }
    return changed;
  }

  function open(cur,day,article){
    css();var w=wrap();
    var alts=alternatives(cur,day);
    var h=w.querySelector('#cshSwapHead h4'),list=w.querySelector('#cshSwapList');
    h.textContent='بدّل: '+nm(cur);
    var html='';
    if(cur.swappedFrom&&cur.swappedFrom.name){
      html+='<div class="swaprow"><div class="sw-n"><b>رجوع للأصلي</b><small>'+esc(cur.swappedFrom.name)+'</small></div><button type="button" class="undo" data-undo="1">رجّع</button></div>';
    }
    if(!alts.length){html+='<div class="swap-empty">مفيش بدائل مناسبة للتمرين ده في المكتبة.</div>'}
    alts.forEach(function(e){
      var mus=first(e.primary)||first(e.region);
      html+='<div class="swaprow"><div class="sw-n"><b>'+esc(nm(e))+'</b><small>'+esc(e.en||'')+' • '+esc(mus)+(e.equipment?' • '+esc(first(e.equipment)):'')+'</small></div><button type="button" data-to="'+esc(String(e.id))+'" data-toname="'+esc(nm(e))+'">بدّل</button></div>';
    });
    list.innerHTML=html;
    w.classList.remove('hidden');
    list.querySelectorAll('button[data-to]').forEach(function(b){
      b.addEventListener('click',function(){
        var to=b.getAttribute('data-to'),toname=b.getAttribute('data-toname');
        var fromId=cur.id,fromName=nm(cur);
        if(applySwap(day,fromId,to,toname,fromName)){
          record(day,fromId,to,fromName,toname);
          try{window.__cshNotifyCoach&&window.__cshNotifyCoach('بدّلت تمرين يوم '+(day+1)+': «'+fromName+'» اتبدل بـ «'+toname+'»')}catch(e){}
          render()
          try{toast('اتبدل التمرين ✓')}catch(e){}
        }
        close();
      });
    });
    var u=list.querySelector('button[data-undo]');
    if(u)u.addEventListener('click',function(){
      var a=swaps(),last=null;
      for(var i=a.length-1;i>=0;i--){if(String(a[i].toId)===String(cur.id)&&Number(a[i].day)===day){last=a[i];a.splice(i,1);break}}
      if(last){
        var t=T(),it=t.program.items.filter(function(x){return String(x.id)===String(cur.id)&&(Number(x.day)||0)===day})[0];
        if(it){var e=null;lib().forEach(function(x){if(String(x.id)===String(last.fromId))e=x});
          it.id=Number(last.fromId)||last.fromId;
          if(e){it.ar=e.eg||e.ar||'';it.en=e.en||'';it.primary=e.primary||it.primary}
          delete it.swappedFrom;delete it.swapAt;
        }
        saveSwaps(a);
        render()
        try{window.__cshNotifyCoach&&window.__cshNotifyCoach('رجّعت تمرين يوم '+(day+1)+': «'+(last.fromName||'')+'» زي الأصل')}catch(e){}
        try{toast('رجع للأصلي')}catch(e){}
      }
      close();
    });
  }

  function curDay(){try{if(window.__cshCurDay)return window.__cshCurDay()}catch(e){}try{return (window.__CSH&&window.__CSH.day)||0}catch(e){}return 0}
  function render(){try{if(window.__cshRenderProg){window.__cshRenderProg();return true}}catch(e){}return false}
  function decorate(){
    css();
    var t=T();if(!t||!t.program||!t.program.items)return;
    var dnow=curDay();
    var arts=document.querySelectorAll('#prog article.ex[data-id]');
    for(var i=0;i<arts.length;i++){
      var a=arts[i];
      if(a.querySelector('.swapbtn'))continue;
      (function(a){
        var id=String(a.getAttribute('data-id'));
        var it=null;
        t.program.items.forEach(function(x){if(String(x.id)===id&&(Number(x.day)||0)===dnow)it=x});
        if(!it)return;
        var e=null;lib().forEach(function(x){if(String(x.id)===id)e=x});
        var cur=e?{id:e.id,primary:e.primary,region:e.region,section:e.section,eg:e.eg,ar:e.ar,en:e.en,equipment:e.equipment,swappedFrom:it.swappedFrom}:{id:it.id,primary:it.primary,section:'',eg:it.ar,en:it.en,swappedFrom:it.swappedFrom};
        var b=document.createElement('button');b.type='button';b.className='swapbtn';b.textContent='🔄 بدّل التمرين';
        b.addEventListener('click',function(){open(cur,dnow,a)});
        var h=a.querySelector('h3');
        if(h&&h.parentNode===a)h.parentNode.insertBefore(b,h.nextSibling);else a.insertBefore(b,a.firstChild);
        if(it.swappedFrom&&it.swappedFrom.name){
          var s2=document.createElement('div');s2.className='swap-src';s2.textContent='↩ اتبدّل من: '+it.swappedFrom.name;
          b.parentNode.insertBefore(s2,b.nextSibling);
        }
      })(a);
    }
  }

  function boot(){
    css();
    var tries=0;
    (function run(){
      tries++;
      if(T()){var ch=reapply();if(ch){render()}}
      decorate();
      if(tries<40)setTimeout(run,500);
    })();
    setInterval(function(){
      try{if(reapply()){render()}}catch(e){}
      decorate();
    },1500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();


/* ==== csh-latin-nums-v1.js?v=1 ==== */
/* أرقام لاتينية في التطبيق كله.
   الخط بيرسم 0-9 بأشكال عربية جوه الكلام العربي، والـ5 بتبان زي الـ0 في الأحجام الصغيرة.
   الحل: كل رقم (لاتيني أو عربي) بيتحاط في bdi باتجاه ltr فالخط بيرسمه لاتيني،
   والأرقام العربية المكتوبة في الكود بتتحوّل للاتيني كمان.
   ملف واحد لكل الصفحات، وبيتابع أي رقم جديد يظهر بعد كده. */
(function(){
  'use strict';
  var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,INPUT:1,CODE:1,PRE:1,SVG:1};
  /* رقم واحد أو توكن كامل: 2026/12/26 أو 9:57 أو 3-10 أو 2,445,220 */
  var RUN=/[0-9\u0660-\u0669]+(?:[\/\\\.:,،\-\u2013][0-9\u0660-\u0669]+)*/g;
  var AR=/[\u0660-\u0669]/;
  var CN='csh-num';
  function toLatin(s){return s.replace(/[\u0660-\u0669]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-1632+48)})}
  function isNum(el){return !!(el&&el.nodeType===1&&el.classList&&el.classList.contains(CN))}
  function editable(el){
    for(var i=0;i<6&&el;i++){var a=el.getAttribute&&el.getAttribute('contenteditable');if(a===''||a==='true')return true;el=el.parentNode}
    return false;
  }
  function wrap(node){
    var t=node.nodeValue;
    if(!t||t.length>3000)return;
    RUN.lastIndex=0;
    if(!RUN.test(t))return;
    RUN.lastIndex=0;
    var p=node.parentNode;
    if(!p||SKIP[p.nodeName]||isNum(p)||editable(p))return;
    var frag=document.createDocumentFragment(),last=0,m,any=false;
    while((m=RUN.exec(t))){
      any=true;
      if(m.index>last)frag.appendChild(document.createTextNode(t.slice(last,m.index)));
      var b=document.createElement('bdi');
      b.setAttribute('dir','ltr');b.className=CN;b.textContent=toLatin(m[0]);
      frag.appendChild(b);
      last=m.index+m[0].length;
    }
    if(!any)return;
    if(last<t.length)frag.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(frag,node);
  }
  function walk(root){
    if(!root)return;
    if(root.nodeType===3){wrap(root);return}
    if(root.nodeType!==1)return;
    if(SKIP[root.nodeName]||isNum(root))return;
    if(!root.querySelector)return;
    RUN.lastIndex=0;
    if(!RUN.test(root.textContent||''))return;
    RUN.lastIndex=0;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],n,budget=6000;
    while((n=w.nextNode())&&budget--){list.push(n)}
    for(var i=0;i<list.length;i++){try{wrap(list[i])}catch(e){}}
  }
  function css(){
    if(document.getElementById('cshNumCss'))return;
    var s=document.createElement('style');s.id='cshNumCss';
    s.textContent='.csh-num{font-variant-numeric:lining-nums;unicode-bidi:isolate}';
    document.head.appendChild(s);
  }
  function boot(){
    try{css()}catch(e){}
    try{walk(document.body)}catch(e){}
    if(!window.MutationObserver)return;
    var q=[],t=0;
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var m=ms[i];
        if(m.type==='characterData'){q.push(m.target);continue}
        for(var j=0;j<m.addedNodes.length;j++){
          var a=m.addedNodes[j];
          if(a&&(a.nodeType===1||a.nodeType===3))q.push(a);
        }
      }
      if(!q.length||t)return;
      t=setTimeout(function(){
        var batch=q;q=[];t=0;
        for(var k=0;k<batch.length;k++){try{walk(batch[k])}catch(e){}}
      },0);
    }).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  function safe(){try{boot()}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',safe);else safe();
  window.cshLatinNums=function(){try{walk(document.body)}catch(e){}};
})();


/* ==== gifd.js?v=999 ==== */
/* Old exercise image catalog disabled; no legacy exercise images should load. */
window.CSH_GIF_BASE='';window.CSH_GIFD={};


/* ==== exercise-animations.js ==== */
(function(w,d){
'use strict';
if(w.CSH_MOTION)return;
const appBase=/\/(coach-app|trainee-app)\//.test(location.pathname)?'../trainee-app/':'trainee-app/';
function loadMap(globalName,file,promiseName){
  if(w[globalName])return Promise.resolve(w[globalName]);
  if(w[promiseName])return w[promiseName];
  w[promiseName]=new Promise((resolve,reject)=>{
    const s=d.createElement('script');
    s.src=appBase+file;
    s.onload=()=>resolve(w[globalName]||{});
    s.onerror=reject;
    d.head.appendChild(s);
  });
  return w[promiseName];
}
const loadReal=()=>loadMap('CSH_REAL_VIDEOS','real-exercise-videos.js','CSH_REAL_VIDEOS_PROMISE');
const loadGif=()=>loadMap('CSH_GIFD','gifd.js','CSH_GIFD_PROMISE');
const localMotionIds=new Set([,,,,,,,,,172,173,,,,179,180,181,184,187,188,191,192,193,194,195,196,199,202,204,207,208,209,212,213,214,216,217,218,220,222,223,225,227,228,229,231,233,235,236,237,238,239,246,,248,250,252,253,254,258,259,261,262,264,266,267,268,275,277,278,282,283,284,288,292,293,294,295,296,297,,300,,,,,309,310,314,315,316,318,319,,403,404,405,406,407,408,409,410,415,416,417,,,421,422,423,,425,426,427,428,429,430,,432,433,]);
function mount(id,host,exercise){
  if(!host||host.dataset.cshMotion===String(id))return;
  host.dataset.cshMotion=String(id);
  const old=host.querySelector('.csh-motion-box');
  if(old)old.remove();
  const box=d.createElement('section');
  box.className='csh-motion-box';
  box.style.cssText='margin:14px 0;padding:12px;border:1px solid var(--line,#303846);border-radius:14px;background:var(--panel,#111827)';
  const h=d.createElement('h4');
  h.textContent='الحركة التوضيحية';
  h.style.cssText='margin:0 0 9px;color:var(--gold2,#e2bd58);font-size:14px';
  box.appendChild(h);
  const media=d.createElement('div');
  media.style.cssText='width:100%;max-width:560px;margin:auto;overflow:hidden;border-radius:10px;background:#080b12';
  box.appendChild(media);
  const message=(msg)=>{
    media.textContent='';
    const p=d.createElement('p');
    p.textContent=msg;
    p.style.cssText='margin:0;padding:16px;color:#aab4c3;font-size:13px;text-align:center';
    media.appendChild(p);
  };
  const showGif=()=>loadGif().then(map=>{
    const src=map&&map[String(id)];
    if(!src){message('الفيديو الحقيقي لهذا التمرين لم يُضف بعد. لن نعرض حركة بديلة غير مطابقة.');return}
    media.textContent='';
    const img=d.createElement('img');
    img.src=src;
    img.alt='الأداء الحركي للتمرين '+id;
    img.loading='lazy';
    img.decoding='async';
    img.style.cssText='display:block;width:100%;aspect-ratio:3/2;object-fit:contain';
    media.appendChild(img);
  }).catch(()=>message('تعذر تحميل الحركة التوضيحية حاليًا. حاول مرة أخرى مع اتصال بالإنترنت.'));
  40,41,42,44,46,47,48,50,51,52,53,54,56,57,58,60,62,63,64,68,70,71,73,75,76,77,78,82,83,84,85,86,87,89,91,92,95,96,97,98,99,102,104,105,107,110,111,113,116,117,118,119,121,124,125,127,130,132,133,134,135,136,137,138,142,144,145,149,151,154,155,156,159,161,162,165,166,168,169,170,172,173,179,180,181,184,187,188,191,192,193,194,195,196,199,202,204,207,208,209,212,213,216,218,220,222,223,225,227,228,229,233,235,236,238,239,246,248,250,252,253,254,258,259,261,264,266,267,268,275,277,278,282,283,284,288,292,293,294,295,296,297,309,310,314,315,316,318,319,402,403,405,409,410,411,412,413,414,415,416,417,418,421,425,427,428,429,430,432,320;
  const showLocalMotion=()=>{
    media.textContent='';
    const img=d.createElement('img');
    const prefix=location.pathname.indexOf('/coach-app/')>=0?'../trainee-app/':'';
    const motionUrl=new URL(prefix+'assets/motion-v2/'+id+'.svg',location.href).href;
    img.alt='الحركة التوضيحية للتمرين '+id;
    img.loading='lazy';img.decoding='async';
    img.style.cssText='display:block;width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff';
    media.appendChild(img);
    // Slow the 3-pose loop to a readable, natural pace (~3.2 seconds per cycle).
    const cachedMotion=('caches' in w?caches.match(motionUrl):Promise.resolve(null));
    cachedMotion.then(cached=>cached||fetch(motionUrl))
      .then(r=>{if(!r||!r.ok)throw new Error('motion-unavailable');return r.text();})
      .then(svg=>{const paced=svg.replace(/\.72s/g,'3.2s');const blob=new Blob([paced],{type:'image/svg+xml'});const objectUrl=URL.createObjectURL(blob);img.src=objectUrl;})
      .catch(()=>{img.src=motionUrl;});
  };
  if(localMotionIds.has(Number(id))) showLocalMotion();
  else loadReal().then(map=>{
    const item=map&&map[String(id)];
    if(!item||!item.url)return showGif();
    media.textContent='';
    const video=d.createElement('video');
    video.controls=true;
    video.loop=true;
    video.muted=true;
    video.playsInline=true;
    video.preload='metadata';video.poster=item.poster||'';
    video.style.cssText='display:block;width:100%;aspect-ratio:16/9;object-fit:contain';
    video.src=item.url;
    video.addEventListener('error',()=>{video.remove();showGif()},{once:true});
    media.appendChild(video);
    if(item.credit||item.creditText){
      const credit=d.createElement('p');
      credit.style.cssText='margin:7px 2px 0;color:#9aa7b8;font-size:11px;text-align:center';
      credit.textContent='المصدر: '+(item.creditText||item.credit);
      if(item.creditUrl){
        const a=d.createElement('a');
        a.href=item.creditUrl;
        a.target='_blank';
        a.rel='noopener noreferrer';
        a.textContent=' تفاصيل الترخيص';
        a.style.color='var(--gold2,#e2bd58)';
        credit.appendChild(a);
      }
      media.appendChild(credit);
    }
  }).catch(showGif);
  const chips=d.createElement('div');
  chips.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;font-size:12px';
  function chip(label,value,main){
    if(!value||value==='—')return;
    const el=d.createElement('span');
    el.textContent=label+value;
    el.style.cssText='padding:4px 9px;border-radius:30px;background:'+(main?'rgba(249,171,0,.14);color:#f6d36d;border:1px solid #98721b':'rgba(88,166,255,.12);color:#8fc5ff;border:1px solid #315b83');
    chips.appendChild(el);
  }
  chip('العضلة الأساسية: ',exercise&&exercise.primary,true);
  chip('العضلات المساعدة: ',exercise&&exercise.secondary,false);
  if(chips.childNodes.length)box.appendChild(chips);
  host.appendChild(box);
}
w.CSH_MOTION={mount:mount};
})(window,document);

