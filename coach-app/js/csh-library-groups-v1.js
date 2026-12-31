/* مكتبة التمارين: أزرار إظهار/إخفاء لكل مجموعة عضلات جانب البحث.
   البحث بيفضل شغال زي ما هو، ولما تكتب في البحث المجموعات المخفية مابتخبيش النتائج. */
(function(){
  'use strict';
  var KEY='cshLibGroups1';
  function hidden(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
  function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
  function secName(s){try{return typeof window.sectionName==='function'?String(window.sectionName(s)):String(s)}catch(e){return String(s)}}
  function list(){return document.getElementById('exerciseList')}
  function searchVal(){var s=document.getElementById('search');return s?String(s.value||'').trim():''}
  function css(){
    if(document.getElementById('cshLibCss'))return;
    var st=document.createElement('style');st.id='cshLibCss';
    st.textContent=
      '#cshLibGroups{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px;width:100%;grid-column:1/-1}'+
      '#cshLibGroups button{border:1px solid rgb(216,188,152);background:rgba(255,252,244,.85);color:#7d4a12;border-radius:999px;padding:7px 11px;font:700 12.5px inherit;cursor:pointer;min-height:34px}'+
      '#cshLibGroups button[aria-pressed="false"]{background:#efe2cb;color:#8a7a63;text-decoration:line-through}'+
      '#cshLibGroups button[aria-pressed="true"]{border-color:#d8a84e;background:#f7e3bb;color:#5c3208}'+
      '#cshLibHint{font:600 11.5px inherit;color:#8a7a63;margin:0 0 8px}'+
      '@media(min-width:801px){#page-library .controls > .field.csh-sfield{grid-column:span 2}}'+
      'html:not([data-theme=light]) #cshLibGroups button{background:#152030;border-color:#3a4a5e;color:#e2bd58}'+
      'html:not([data-theme=light]) #cshLibGroups button[aria-pressed="false"]{background:#0f1720;color:#7d8b9c}'+
      'html:not([data-theme=light]) #cshLibHint{color:#9fb0c4}';
    document.head.appendChild(st);
  }
  function apply(){
    var l=list();if(!l)return;
    var h=hidden();
    var q=searchVal();
    [].slice.call(l.querySelectorAll('article')).forEach(function(card){
      var small=card.querySelector('small');
      var sec=small?String(small.textContent||'').split('•')[0].trim():'';
      var off=h.indexOf(sec)>=0;
      var show=!(off&&!q);          /* البحث النشط بيتجاهل الإخفاء */
      card.style.display=show?'':'none';
    });
    var hint=document.getElementById('cshLibHint');
    if(hint)hint.textContent=q?'البحث شغال على كل التمارين حتى المخفية':'';
  }
  function build(){
    var s=document.getElementById('search');
    if(!s||document.getElementById('cshLibGroups'))return;
    var host=document.getElementById('page-library')||document;
    var secs=[],seen={};
    /* المجموعات من قايمة «القسم العضلي» — كلها، مش بس اللي ظاهر منها في أول 60 كارت */
    var fsel=document.getElementById('filterSection');
    if(fsel)[].slice.call(fsel.options).forEach(function(o){
      var v=String(o.value||'').trim();if(!v)return;
      var n=v.split('/')[0].trim();
      if(n&&!seen[n]){seen[n]=1;secs.push(n)}
    });
    if(!secs.length)[].slice.call(list()?list().querySelectorAll('article')||[]:[]).forEach(function(c){
      var sm=c.querySelector('small');
      var n=sm?String(sm.textContent||'').split('•')[0].trim():'';
      if(n&&!seen[n]){seen[n]=1;secs.push(n)}
    });
    if(!secs.length)return;
    var box=document.createElement('div');box.id='cshLibGroups';
    box.setAttribute('role','group');box.setAttribute('aria-label','إظهار وإخفاء مجموعات التمارين');
    var h=hidden();
    secs.forEach(function(n){
      var b=document.createElement('button');b.type='button';b.textContent=n;
      b.setAttribute('aria-pressed',h.indexOf(n)>=0?'false':'true');
      b.addEventListener('click',function(){
        var cur=hidden();
        if(cur.indexOf(n)>=0)cur=cur.filter(function(x){return x!==n});else cur.push(n);
        save(cur);
        b.setAttribute('aria-pressed',cur.indexOf(n)>=0?'false':'true');
        apply();
      });
      box.appendChild(b);
    });
    var hint=document.createElement('p');hint.id='cshLibHint';
    var field=s.parentElement||s;              /* بلوك البحث نفسه */
    if(field&&field.classList)field.classList.add('csh-sfield');
    var host=field.parentElement||field;        /* صف الفلاتر كله */
    if(field.parentElement){field.parentElement.insertBefore(box,field.nextSibling);}
    else field.appendChild(box);
    if(box.parentElement)box.parentElement.insertBefore(hint,box.nextSibling);
    apply();
  }
  function boot(){
    css();build();
    var l=list();
    if(l&&window.MutationObserver)new MutationObserver(function(){apply()}).observe(l,{childList:true});
    var s=document.getElementById('search');
    if(s)s.addEventListener('input',function(){setTimeout(apply,60)});
    setInterval(function(){if(!document.getElementById('cshLibGroups'))build();else apply()},2500);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
