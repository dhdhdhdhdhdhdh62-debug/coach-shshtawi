/* تصغير صور التقدم قبل الحفظ: أقصى ضلع 800 بكسل وحوالي 90 ألف حرف للصورة */
(function(){
'use strict';
var KEY='csh_progress_photos_v1',MAX=90000;
window.cshShrink=function(src){
  return new Promise(function(done){
    var im=new Image();
    im.onerror=function(){done(src)};
    im.onload=function(){
      try{
        var side=Math.min(800,Math.max(im.width,im.height)),out,q;
        do{
          var sc=side/Math.max(im.width,im.height),c=document.createElement('canvas');
          c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
          var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
          for(q=.68;q>=.5;q-=.06){out=c.toDataURL('image/jpeg',q);if(out.length<=MAX)break}
          side=Math.round(side*.85);
        }while(out.length>MAX&&side>=480);
        done(out.length<src.length?out:src);
      }catch(e){done(src)}
    };
    im.src=src;
  });
};
/* للصور المحفوظة قبل كده — بيشتغل بس لما الكابتن يدوس ويوافق */
document.addEventListener('click',async function(e){
  var b=e.target.closest&&e.target.closest('[data-shrink]');if(!b)return;
  if(!confirm('هنصغّر صور التقدم المحفوظة. جودتها هتقل شوية ومش هترجع. أخدت نسخة احتياطية؟'))return;
  b.disabled=true;b.textContent='بنصغّر…';
  try{
    var list=JSON.parse(localStorage.getItem(KEY)||'[]'),small={},before=0,after=0;
    for(var i=0;i<list.length;i++){
      var d=list[i].data;if(typeof d!=='string'||d.length<=MAX)continue;
      var n=await window.cshShrink(d);before+=d.length;after+=n.length;small[list[i].id+'|'+d.length]=n;
    }
    /* بنقرا تاني عشان منضيّعش أي صورة اتضافت أو اتمسحت واحنا شغالين */
    var now=JSON.parse(localStorage.getItem(KEY)||'[]');
    now.forEach(function(p){var n=p.data&&small[p.id+'|'+p.data.length];if(n)p.data=n});
    localStorage.setItem(KEY,JSON.stringify(now));
    alert('تم. وفّرنا حوالي '+Math.round((before-after)/1000)+' كيلو');
    location.reload();
  }catch(err){b.disabled=false;b.textContent='صغّر الصور القديمة';alert('مقدرتش أصغّر الصور: '+err.message)}
});
})();
