/* بلوك الطلبات على الرئيسية: العدد وآخر الطلبات، وضغطة واحدة تفتح صفحة طلبات. */
(function(){
  const FB='https://www.gstatic.com/firebasejs/10.12.2/';
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=s=>Number(String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g,''))||0;
  function whatOf(r){
    if(r.pkg)return 'باقة '+r.pkg+(r.pkgLen?' — '+r.pkgLen:'');
    if(r.split)return 'نظام تمرين — '+r.split;
    const n=String(r.notes||'');
    const p=n.match(/الباقة:\s*([^\n]+)/);
    if(p){const a=p[1].split('—').map(x=>x.trim());return 'باقة '+a[0]+(a[1]?' — '+a[1]:'')}
    const s=n.match(/البرنامج:\s*([^\n]+)/);
    if(s)return 'نظام تمرين — '+s[1].trim();
    return r.plan||'طلب جديد';
  }
  function amtOf(r){if(Number(r.pkgPrice)>0)return Number(r.pkgPrice);const p=String(r.notes||'').match(/الباقة:[\s\S]*?([\d٠-٩]+)\s*جنيه/);if(p)return num(p[1]);return 0}
  async function boot(){
    const host=document.getElementById('page-home');if(!host)return;
    const c=window.FIREBASE_CONFIG;if(!c||!c.apiKey)return;
    const [A,Au,Fs]=await Promise.all([import(FB+'firebase-app.js'),import(FB+'firebase-auth.js'),import(FB+'firebase-firestore.js')]);
    const app=A.getApps().find(a=>a.name==='[DEFAULT]')||A.initializeApp(c);
    const auth=Au.getAuth(app),db=(window.cshDb?window.cshDb(Fs,app):Fs.getFirestore(app));
    let unsubReq=null;
    Au.onAuthStateChanged(auth,u=>{
      const el=document.getElementById('cshReqHome');
      try{if(unsubReq){unsubReq();unsubReq=null}}catch(_){}
      if(!u||u.isAnonymous){if(el)el.remove();return}
      try{
        unsubReq=Fs.onSnapshot(Fs.query(Fs.collection(db,'joinRequests'),Fs.orderBy('createdAt','desc'),Fs.limit(5)),snap=>{
          const all=snap.docs.map(d=>({id:d.id,...d.data()}));
          render(host,all.filter(r=>r.status!=='imported'));
        },e=>console.warn('reqHome',e&&e.code));
      }catch(e){console.warn(e)}
    });
  }
  function render(host,pend){
    let el=document.getElementById('cshReqHome');
    if(!pend.length){if(el)el.remove();return}
    if(!el){
      el=document.createElement('article');el.id='cshReqHome';el.className='home-panel';
      el.style.cssText='margin:12px 0;border:1px solid #d4a44366';
      const hero=document.getElementById('homeHero');
      if(hero&&hero.parentNode)hero.parentNode.insertBefore(el,hero.nextSibling);else host.insertBefore(el,host.firstChild);
    }
    const top=pend.slice(0,3);
    el.innerHTML='<div class="home-panel-head" style="display:flex;align-items:center;gap:8px;padding:12px 14px 0">'
      +'<h3 style="margin:0">📥 طلبات جديدة <span style="display:inline-block;min-width:22px;padding:1px 8px;border-radius:99px;background:#d4a443;color:#191308;font-weight:800;text-align:center">'+pend.length+'</span></h3>'
      +'<a href="requests.html" style="margin-inline-start:auto;color:#f0cc87;font-weight:800;text-decoration:none;font-size:13px">افتح طلبات ›</a></div>'
      +'<div style="padding:4px 14px 12px">'+top.map(r=>'<a href="requests.html" style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;text-decoration:none;color:inherit;padding:8px 0;border-top:1px solid #d4a44333">'
        +'<b style="font-size:14px">'+esc(r.name)+'</b>'
        +'<span style="color:#9ba8ba;font-size:12px;text-align:end">'+esc(whatOf(r))+(amtOf(r)?' • '+amtOf(r).toLocaleString('ar-EG-u-nu-latn')+' جنيه':'')+'<br><span style="color:#f0cc87;font-weight:800">في انتظار تأكيدك</span></span></a>').join('')
      +(pend.length>3?'<a href="requests.html" style="display:block;margin-top:8px;color:#f0cc87;font-weight:700;text-decoration:none;font-size:12.5px">و'+(pend.length-3)+' طلب كمان ›</a>':'')
      +'</div>';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>boot().catch(()=>{}));else boot().catch(()=>{});
})();
