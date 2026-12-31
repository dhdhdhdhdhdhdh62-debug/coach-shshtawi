/* csh-errview-v1: بانل «آخر الأخطاء» في تطبيق الكابتن.
   - بيقرا csh_err_v1 من المتصفح (آخر 20 خطأ) — وقت ما حد يدوس الزرار بس.
   - مفيش أي قراءة في الخلفية، ومفيش أي داتا متدربين ولا محتوى من التطبيق.
   - بيعرض: الرسالة، الملف، السطر، العمود، الوقت، الصفحة، والـstack، وزرار «انسخ». */
(function(){
  'use strict';
  var KEY='csh_err_v1';
  var btnId='cshErrOpen', panelId='cshErrPanel';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function read(){
    try{ if(typeof window.cshErrRead==='function'){var a=window.cshErrRead();return Array.isArray(a)?a:[]} }catch(e){}
    try{ var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[] }catch(e){ return [] }
  }
  function line(e){
    var t=e&&e.t?String(e.t):'';
    try{ t=new Date(e.t).toLocaleString('ar-EG-u-nu-latn',{hour12:false}) }catch(_){}
    return (e&&e.msg)||'(بدون رسالة)';
  }
  function asText(list){
    var out=['أخطاء تطبيق الكابتن — '+list.length+' خطأ',''];
    list.forEach(function(e,i){
      out.push('#'+(i+1));
      out.push('الوقت: '+(e.t||''));
      out.push('الرسالة: '+(e.msg||''));
      out.push('الملف: '+(e.file||'-'));
      out.push('السطر: '+(e.line||0)+'  العمود: '+(e.col||0));
      out.push('الصفحة: '+(e.page||'-'));
      if(e.extra)out.push('تفاصيل: '+e.extra);
      out.push('Stack:');
      out.push((e.stack||'-'));
      out.push('');
    });
    return out.join('\n');
  }
  function css(){
    if(document.getElementById('cshErrCss'))return;
    var s=document.createElement('style');s.id='cshErrCss';
    s.textContent='#cshErrOpen{margin-top:8px}#cshErrPanel{position:fixed;inset:0;z-index:99999;background:#0b1220f2;display:none;overflow:auto;padding:16px;font:14px system-ui,Tahoma,Arial;color:#eef2f8}'+
      '#cshErrPanel.on{display:block}#cshErrPanel .box{max-width:760px;margin:0 auto;background:#131c2c;border:1px solid #2a3a59;border-radius:14px;padding:14px}'+
      '#cshErrPanel h3{margin:0 0 8px;color:#e2b04e}#cshErrPanel .row{border:1px solid #2a3a59;border-radius:10px;padding:10px;margin:10px 0;background:#0f1726}'+
      '#cshErrPanel .row b{color:#ffb4a2}#cshErrPanel pre{white-space:pre-wrap;word-break:break-word;font-size:12px;color:#9fb0c9;margin:6px 0 0}'+
      '#cshErrPanel .bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#cshErrPanel button{background:#e2b04e;color:#1a1405;border:0;border-radius:10px;padding:9px 14px;font:700 14px system-ui,Tahoma,Arial;cursor:pointer}'+
      '#cshErrPanel button.ghost{background:#22304a;color:#eef2f8}#cshErrPanel .muted{color:#93a1b8;font-size:12px}';
    document.head.appendChild(s);
  }
  function render(){
    var list=read();
    var p=document.getElementById(panelId);
    var body=list.length?list.map(function(e,i){
      return '<div class="row"><b>#'+(i+1)+' — '+esc(line(e))+'</b>'+
        '<div class="muted">الوقت: '+esc(e.t||'-')+' · الصفحة: '+esc(e.page||'-')+'</div>'+
        '<div class="muted">الملف: '+esc(e.file||'-')+' · السطر: '+esc(e.line||0)+' · العمود: '+esc(e.col||0)+'</div>'+
        (e.extra?'<div class="muted">تفاصيل: '+esc(e.extra)+'</div>':'')+
        '<pre>'+esc(e.stack||'-')+'</pre></div>';
    }).join(''):'<p class="muted">مفيش أخطاء مسجّلة على الجهاز ده.</p>';
    p.querySelector('.body').innerHTML=body;
    p.dataset.text=asText(list);
  }
  function open(){
    css();
    var p=document.getElementById(panelId);
    if(!p){
      p=document.createElement('div');p.id=panelId;
      p.innerHTML='<div class="box"><h3>آخر الأخطاء (على الجهاز ده)</h3><div class="muted">الرسالة، الملف، السطر، العمود، الوقت، الصفحة، والـstack. مفيش أي داتا متدربين.</div>'+
        '<div class="bar"><button type="button" data-a="copy">انسخ الكل</button><button type="button" class="ghost" data-a="reload">تحديث</button><button type="button" class="ghost" data-a="clear">امسح السجل</button><button type="button" class="ghost" data-a="close">إغلاق</button></div>'+
        '<div class="body"></div></div>';
      p.addEventListener('click',function(ev){
        var a=ev.target&&ev.target.getAttribute&&ev.target.getAttribute('data-a');
        if(!a)return;
        if(a==='close'){p.classList.remove('on');return}
        if(a==='reload'){render();return}
        if(a==='clear'){try{if(typeof window.cshErrClear==='function')window.cshErrClear();else localStorage.removeItem(KEY)}catch(e){}render();return}
        if(a==='copy'){
          var txt=p.dataset.text||'';
          var done=function(ok){var b=ev.target;b.textContent=ok?'اتنسخ ✓':'مقدرتش أنسخ';setTimeout(function(){b.textContent='انسخ الكل'},1800)};
          try{
            if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){done(true)},function(){fallback()})}
            else fallback();
          }catch(e){fallback()}
          function fallback(){
            try{
              var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
              var ok=document.execCommand('copy');document.body.removeChild(ta);done(ok);
            }catch(e){done(false)}
          }
        }
      });
      document.body.appendChild(p);
    }
    render();p.classList.add('on');
  }
  function place(){
    var panel=document.getElementById('cshSafetyPanel');
    if(panel&&!document.getElementById(btnId)){
      var b=document.createElement('button');b.id=btnId;b.type='button';b.textContent='🐞 آخر الأخطاء';
      b.onclick=open;panel.appendChild(b);
      var n=document.createElement('div');n.className='muted';n.style.cssText='font-size:12px;opacity:.8;margin-top:6px';
      n.textContent='بيفتح السجل وقت ما تدوس بس — مفيش قراءة في الخلفية.';panel.appendChild(n);
      return true;
    }
    return false;
  }
  var tries=0;
  var t=setInterval(function(){
    tries++;
    if(place()||tries>40)clearInterval(t);
  },500);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!document.getElementById(btnId))place()});
  window.cshErrOpen=open;
})();
