/* صفحة «اعمل برنامج»: أقسام تفتح وتقفل بدل السكرول الطويل.
   بتستخدم <details> زي باقي التطبيق، وبتفتكر حالة كل قسم. */
(function(){
  'use strict';
  var KEY='cshBuilderAcc1';
  var OPEN_DEFAULT={'data':1};   /* اللي الكابتن بيبدأ بيه مفتوح، والباقي مقفول */
  var DEFS=[
    {k:'ready',  label:'📦 برامج جاهزة',              fact:factReady},
    {k:'data',   label:'١. بيانات البرنامج',           fact:factData},
    {k:'muscles',label:'٢. اختار العضلات المستهدفة',    fact:factMuscles},
    {k:'ex',     label:'٣. ابحث واختر التمارين',        fact:factEx},
    {k:'week',   label:'٤. محتوى البرنامج',            fact:factWeek},
    {k:'vol',    label:'الجولات الأسبوعية لكل عضلة',    fact:factVol}
  ];
  function state(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
  function remember(k,v){try{var s=state();s[k]=v;localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  function txt(el){return el?((el.textContent||'')+' '+(el.innerText||'')).replace(/\s+/g,' ').trim():''}
  function el(id){return document.getElementById(id)}
  function pick(id){var e=el(id);if(!e)return '';var o=e.options?e.options[e.selectedIndex]:null;return o?txt2(o.text):''}
  function txt2(s){return (s||'').replace(/\s+/g,' ').trim()}
  function factReady(){
    var a=pick('rpLevel'),b=pick('rpProg');
    return [a,b].filter(Boolean).join(' · ')||'اختار المستوى والبرنامج';
  }
  function factData(){
    var n=el('programName')?(el('programName').value||'').trim():'';
    if(n)return n;
    var c=pick('builderClient');
    return c||'برنامج عام';
  }
  function factMuscles(){
    var s=document.querySelector('details.csh-acc[data-k="muscles"]');
    var n=s?s.querySelectorAll('input[type=checkbox]:checked').length:0;
    return n?n+' عضلة مختارة':'مفيش عضلات مختارة';
  }
  function factEx(){
    var s=document.querySelector('details.csh-acc[data-k="ex"]');
    var n=s?s.querySelectorAll('.exercise-list input:checked').length:0;
    if(!n&&s)n=s.querySelectorAll('input[type=checkbox]:checked').length;
    return n?n+' تمرين مختار':'مفيش تمارين مختارة';
  }
  function factWeek(){
    var s=document.querySelector('details.csh-acc[data-k="week"]');
    var m=txt(s).match(/(\d+)\s*تمارين/);
    if(m)return m[1]+' تمرين';
    return 'قوالب وأيام';
  }
  function factVol(){
    var v=el('encProgramVolume');var t=txt(v);
    if(!t)return 'الفوليوم';
    if(/أضف تمارين/.test(t))return 'لسه فاضي';
    var m=t.match(/(\d+)\s*جولة/);
    return m?m[1]+' جولة':'الفوليوم';
  }
  function summary(def){
    var s=document.createElement('summary');
    s.className='csh-acc-h';
    var t=document.createElement('span');t.className='csh-acc-t';t.textContent=def.label;
    var f=document.createElement('span');f.className='csh-acc-f';
    var i=document.createElement('i');i.className='csh-acc-i';i.setAttribute('aria-hidden','true');i.textContent='⌄';
    s.appendChild(t);s.appendChild(f);s.appendChild(i);
    return s;
  }
  function openFor(k){var s=state();return s[k]!==undefined?!!s[k]:!!OPEN_DEFAULT[k]}
  function mkDetails(def){
    var d=document.createElement('details');
    d.className='csh-acc';d.dataset.k=def.k;
    if(openFor(def.k))d.open=true;
    d.appendChild(summary(def));
    d.addEventListener('toggle',function(){remember(def.k,d.open)});
    return d;
  }
  function build(){
    var pg=el('page-builder');
    if(!pg||pg.dataset.acc==='1')return;
    var b=pg.querySelector('.builder');
    if(!b)return;
    var tops=[].slice.call(b.children);
    var A=tops[0],B=tops[1];
    if(!A||A.tagName!=='DIV')return;
    var hs=[].slice.call(A.querySelectorAll('h3'));
    function find(t){for(var i=0;i<hs.length;i++){if(txt(hs[i]).indexOf(t)===0)return hs[i]}return null}
    var h1=find('١. بيانات'),h2=find('٢. اختار'),h3=find('٣. ابحث');
    if(h1&&h2&&h3){
      var kids=[].slice.call(A.children);
      var i1=kids.indexOf(h1),i2=kids.indexOf(h2),i3=kids.indexOf(h3);
      /* أزرار الحفظ تفضل ظاهرة بره أي قسم */
      [[i1,i2,'data'],[i2,i3,'muscles'],[i3,kids.length,'ex']].forEach(function(cfg){
        var def=DEFS.filter(function(d){return d.k===cfg[2]})[0];
        var d=mkDetails(def);
        A.insertBefore(d,kids[cfg[0]]);
        kids.slice(cfg[0],cfg[1]).forEach(function(n){d.appendChild(n)});
      });
    }
    if(B){
      var def=DEFS.filter(function(d){return d.k==='week'})[0];
      var d2=mkDetails(def);
      B.parentNode.insertBefore(d2,B);
      d2.appendChild(B);
    }
    var rp=el('readyProgs');
    if(rp&&!rp.closest('details.csh-acc')){
      var defR=DEFS.filter(function(d){return d.k==='ready'})[0];
      var d3=mkDetails(defR);
      rp.parentNode.insertBefore(d3,rp);
      d3.appendChild(rp);
    }
    var dv=el('encProgramVolume');
    if(dv){
      var defV=DEFS.filter(function(d){return d.k==='vol'})[0];
      var d4=mkDetails(defV);
      dv.parentNode.insertBefore(d4,dv);
      d4.appendChild(dv);
    }
    pg.dataset.acc='1';
    paint();
  }
  /* صف أزرار الحفظ الرئيسي يفضل ظاهر تحت الأقسام دايمًا، حتى لو الصفحة أعادت الرسم */
  function paint(){
    var pg=el('page-builder');
    if(!pg)return;
    [].slice.call(pg.querySelectorAll('details.csh-acc')).forEach(function(d){
      var def=DEFS.filter(function(x){return x.k===d.dataset.k})[0];
      if(!def)return;
      var f=d.querySelector(':scope > .csh-acc-h > .csh-acc-f');
      if(f){var v='';try{v=def.fact()||''}catch(e){v=''}f.textContent=v}
    });
  }
  function css(){
    if(el('cshAccCss'))return;
    var s=document.createElement('style');s.id='cshAccCss';
    s.textContent=
      'html body details.csh-acc{background:rgba(255,252,244,.72)!important;border:1px solid rgb(216,188,152)!important;border-radius:16px!important;margin:10px 0;overflow:hidden;padding:0!important}'+
      'html body details.csh-acc>summary.csh-acc-h{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:14px 14px;min-height:48px;font-weight:800;font-size:15px;line-height:1.3;color:#8a4a12}'+
      'details.csh-acc>summary.csh-acc-h::-webkit-details-marker{display:none}'+
      'details.csh-acc>summary.csh-acc-h .csh-acc-f{margin-inline-start:auto;font-weight:600;font-size:12.5px;color:#8b7355;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
      'details.csh-acc>summary.csh-acc-h .csh-acc-i{font-style:normal;opacity:.7;transition:transform .18s}'+
      'details.csh-acc[open]>summary.csh-acc-h .csh-acc-i{transform:rotate(180deg)}'+
      'html body details.csh-acc[open]{border-color:#d8a84e!important;border-inline-start:3px solid #d8a84e!important;background:rgba(255,252,244,.95)!important}'+
      'details.csh-acc[open]>summary.csh-acc-h{border-bottom:1px solid rgb(216,188,152)}'+
      'html:not([data-theme=light]) body details.csh-acc{background:#0f1720!important;border-color:#26313f!important}'+
      'html:not([data-theme=light]) details.csh-acc>summary.csh-acc-h{color:#e2bd58}'+
      'html:not([data-theme=light]) details.csh-acc>summary.csh-acc-h .csh-acc-f{color:#9fb0c4}'+
      '#cshSaveBar.csh-save-inflow{position:static!important;inset:auto!important;width:100%!important;max-width:520px!important;margin:14px 0 4px!important;box-shadow:none!important;background:transparent!important;border:0!important;padding:0!important}'+
      '#cshSaveBar.csh-save-inflow button{padding:11px 16px!important}'+
      '#cshSaveBar{position:fixed;z-index:9995;display:none;gap:8px;padding:8px 10px;border-radius:14px;background:rgba(255,252,244,.96);border:1px solid rgb(216,188,152);box-shadow:0 8px 22px #0002;inset-inline-start:12px;inset-inline-end:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 74px)}'+
      '#cshSaveBar button{flex:1;border:1px solid #d8a84e;background:#f3c978;color:#3b2108;border-radius:11px;padding:11px 8px;font:800 13px inherit;cursor:pointer}'+
      '#cshSaveBar button:last-child{background:#fff8ea}'+
      '@media(min-width:900px){#cshSaveBar{inset-inline-start:auto;inset-inline-end:24px;bottom:auto;top:104px;width:auto}#cshSaveBar button{flex:0 0 auto;padding:9px 14px}}'+
      'html:not([data-theme=light]) #cshSaveBar{background:#101a29;border-color:#26313f}'+
      'html:not([data-theme=light]) #cshSaveBar button{background:#d8a84e;color:#191308}'+
      'html:not([data-theme=light]) #cshSaveBar button:last-child{background:#1b2836;color:#e2bd58;border-color:#3a4a5e}'+
      'html:not([data-theme=light]) body details.csh-acc[open]{background:#121c27!important;border-color:#3a4a5e!important;border-inline-start:3px solid #d8a84e!important}'+
      'html:not([data-theme=light]) details.csh-acc[open]>summary.csh-acc-h{border-bottom-color:#26313f}'+
      'details.csh-acc>h3,details.csh-acc>.panel>h3,details.csh-acc>section>h3{display:none}'+
      'details.csh-acc[data-k="week"] h3{display:none!important}'+
      'details.csh-acc>details.csh-acc{margin:8px}'+
      'details.csh-acc[open]>summary.csh-acc-h~*{padding-inline:8px}'+
      '@media(max-width:640px){details.csh-acc>summary.csh-acc-h{font-size:14px;padding:15px 12px}details.csh-acc>summary.csh-acc-h .csh-acc-f{max-width:46%;font-size:12px}details.csh-acc[open]>summary.csh-acc-h~*{padding-inline:6px}}';
    document.head.appendChild(s);
  }
  /* شريط حفظ ثابت: بيضغط نفس أزرار الحفظ الأصلية، وبيختفي لما قسم المحتوى يكون مفتوح */
  function realBtn(re){var all=[].slice.call(document.querySelectorAll('#page-builder .actions button'));for(var i=0;i<all.length;i++){if(re.test(all[i].textContent||''))return all[i]}return null}
  function buildBar(){
    if(document.getElementById('cshSaveBar'))return;
    var bar=document.createElement('div');bar.id='cshSaveBar';
    var b1=document.createElement('button');b1.type='button';b1.textContent='💾 حفظ البرنامج';
    var b2=document.createElement('button');b2.type='button';b2.textContent='📤 حفظ وإرسال';
    bar.appendChild(b1);bar.appendChild(b2);
    function fire(re){
      var r=realBtn(re);
      if(r){r.click();return}
      var wk=document.querySelector('details.csh-acc[data-k="week"]');
      if(wk){wk.open=true;setTimeout(function(){var x=realBtn(re);if(x)x.click()},700)}
    }
    b1.onclick=function(){fire(/حفظ البرنامج/)};
    b2.onclick=function(){fire(/حفظ وإرسال/)};
    document.body.appendChild(bar);
  }
  function placeBar(){
    var bar=document.getElementById('cshSaveBar');if(!bar)return;
    var desktop=window.matchMedia&&window.matchMedia('(min-width:1000px)').matches;
    var b=document.querySelector('#page-builder .builder');
    if(desktop&&b){
      if(bar.parentElement!==b)b.appendChild(bar);
      bar.classList.add('csh-save-inflow');
    }else{
      if(bar.parentElement!==document.body)document.body.appendChild(bar);
      bar.classList.remove('csh-save-inflow');
    }
  }
  function barVisible(){
    var bar=document.getElementById('cshSaveBar');if(!bar)return;
    var wk=document.querySelector('details.csh-acc[data-k="week"]');
    var pg=document.getElementById('page-builder');
    var on=pg&&pg.offsetParent!==null&&!(wk&&wk.open);
    bar.style.display=on?'flex':'none';
  }
  function boot(){
    css();build();
    document.addEventListener('input',paint,true);
    document.addEventListener('change',paint,true);
    document.addEventListener('click',function(){setTimeout(paint,250)},true);
    buildBar();
    placeBar();
    setInterval(function(){placeBar();paint();barVisible()},1200);
    document.addEventListener('toggle',function(){setTimeout(barVisible,60)},true);
    var pg=el('page-builder');
    if(pg&&window.MutationObserver){
      var tmr=0;
      new MutationObserver(function(){if(pg.dataset.acc!=='1'){build();return}clearTimeout(tmr);tmr=setTimeout(paint,400)}).observe(pg,{childList:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
