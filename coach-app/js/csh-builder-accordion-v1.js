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
      var act=pg.querySelector('.actions');
      if(act&&act.parentNode)act.parentNode.removeChild(act);
      [[i1,i2,'data'],[i2,i3,'muscles'],[i3,kids.length,'ex']].forEach(function(cfg){
        var def=DEFS.filter(function(d){return d.k===cfg[2]})[0];
        var d=mkDetails(def);
        A.insertBefore(d,kids[cfg[0]]);
        kids.slice(cfg[0],cfg[1]).forEach(function(n){d.appendChild(n)});
      });
      if(act)b.appendChild(act);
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
    if(act&&act.closest('details.csh-acc'))b.appendChild(act);
    pg.dataset.acc='1';
    parkActions();
    paint();
  }
  /* صف أزرار الحفظ الرئيسي يفضل ظاهر تحت الأقسام دايمًا، حتى لو الصفحة أعادت الرسم */
  var parkTries=0;
  function parkActions(){
    if(parkTries>3)return;
    var pg=document.getElementById('page-builder');if(!pg)return;
    var b=pg.querySelector('.builder');if(!b)return;
    var moved=false;
    [].slice.call(pg.querySelectorAll('.actions')).forEach(function(a){
      if(!/حفظ البرنامج|حفظ وإرسال/.test(a.textContent||''))return;
      if(a.parentElement!==b){b.appendChild(a);moved=true}
    });
    if(moved)parkTries++;
  }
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
      'details.csh-acc{background:#0c121b;border:1px solid var(--line,#26313f);border-radius:14px;margin:10px 0;overflow:hidden}'+
      'details.csh-acc>summary.csh-acc-h{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:14px 14px;min-height:48px;font-weight:800;font-size:15px;line-height:1.3;color:var(--gold2,#e2bd58)}'+
      'details.csh-acc>summary.csh-acc-h::-webkit-details-marker{display:none}'+
      'details.csh-acc>summary.csh-acc-h .csh-acc-f{margin-inline-start:auto;font-weight:600;font-size:12.5px;color:#9fb0c4;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
      'details.csh-acc>summary.csh-acc-h .csh-acc-i{font-style:normal;opacity:.75;transition:transform .18s}'+
      'details.csh-acc[open]>summary.csh-acc-h .csh-acc-i{transform:rotate(180deg)}'+
      'details.csh-acc[open]>summary.csh-acc-h{border-bottom:1px solid var(--line,#26313f)}'+
      'details.csh-acc>h3,details.csh-acc>.panel>h3,details.csh-acc>section>h3{display:none}'+
      'details.csh-acc>details.csh-acc{margin:8px}'+
      'details.csh-acc[open]>summary.csh-acc-h~*{padding-inline:8px}'+
      '@media(max-width:640px){details.csh-acc>summary.csh-acc-h{font-size:14px;padding:15px 12px}details.csh-acc>summary.csh-acc-h .csh-acc-f{max-width:48%;font-size:12px}details.csh-acc[open]>summary.csh-acc-h~*{padding-inline:6px}}';
    document.head.appendChild(s);
  }
  function boot(){
    css();build();
    parkActions();
    document.addEventListener('input',paint,true);
    document.addEventListener('change',paint,true);
    document.addEventListener('click',function(){setTimeout(paint,250)},true);
    setInterval(function(){paint();if(parkTries<2)parkActions()},3000);
    var pg=el('page-builder');
    if(pg&&window.MutationObserver){
      var tmr=0;
      new MutationObserver(function(){if(pg.dataset.acc!=='1'){build();return}clearTimeout(tmr);tmr=setTimeout(function(){paint();if(parkTries<2)parkActions()},400)}).observe(pg,{childList:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
