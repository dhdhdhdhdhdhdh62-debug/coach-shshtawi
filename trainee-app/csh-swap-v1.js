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
          try{window.__cshNotifyCoach&&window.__cshNotifyCoach('بدّلت التمرين: '+fromName+' ← '+toname+' (يوم '+(day+1)+')')}catch(e){}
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
        var host=a.querySelector('.meta')||a.querySelector('h3');
        if(host&&host.parentNode)host.parentNode.insertBefore(b,host.nextSibling);else a.appendChild(b);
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
