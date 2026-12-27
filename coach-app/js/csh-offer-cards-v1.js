/* كروت صفحة العرض: كروت الباقات المركّبة + قسم البرامج الجاهزة. بيقرأ صوره من ../coach-app/cards/ */
(function(){
'use strict';
var BASE=(function(){var cs=document.currentScript&&document.currentScript.src;
  if(!cs)return '../coach-app/cards/';return cs.replace(/[^\/]*$/,'').replace(/js\/$/,'')+'cards/';})();
function src(f){return (window.CSH_CARDBASE||BASE)+f;}
var AR=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
function ar(n){return String(n).split('').map(function(d){return AR[+d]||d}).join('')}
var SYSTEMS=[
 'فل بادي يومين','فل بادي ٣ أيام','دفع / سحب / رجل ٣ أيام','علوي / سفلي / فل ٣ أيام',
 '٥×٥ للمبتدئين','وزن الجسم ٣ أيام','أمامي / خلفي ٤ أيام','علوي / سفلي ٤ أيام',
 'أرداف ورجل ٤ أيام','PHUL ٤ أيام','برو سبليت ٥ أيام','دفع / سحب / رجل ٦ أيام',
 'أرنولد ٦ أيام'
];
var PRICE=150;
var WA='https://wa.me/201066382935?text=';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]})}
function tile(i){return src('t'+(i<10?'0':'')+i+'.png');}

function css(){
  if(document.getElementById('cshOfferCss'))return;
  var st=document.createElement('style');st.id='cshOfferCss';
  st.textContent=`
/* الباقات المركّبة */
.pc.pkc{padding:0;border:0;background:transparent;box-shadow:0 10px 22px #00000026;border-radius:16px;
  overflow:hidden;display:block;width:100%;cursor:pointer;font:inherit;text-align:start}
.pc.pkc .pkc-art{display:block}
.pc.pkc .pkc-art img{display:block;width:100%;height:auto}
.pc.pkc .pkc-strip{display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 10px;
  padding:9px 12px 11px;background:linear-gradient(180deg,#2a1806 0%,#170d03 100%);
  border-top:1px solid #c8912f66;direction:rtl}
.pc.pkc .pkc-price{grid-column:1;grid-row:1;font:800 21px/1 Changa,Tahoma,sans-serif;
  background:linear-gradient(180deg,#ffe6b8,#f4b34a 58%,#e08f1c);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent;color:#f4b34a}
.pc.pkc .pkc-price i{font:700 11px/1 Changa,Tahoma,sans-serif;font-style:normal;-webkit-text-fill-color:#e6b869;margin-inline-start:3px}
.pc.pkc .pkc-per{grid-column:1;grid-row:2;font:700 9.5px/1.3 Changa,Tahoma,sans-serif;color:#dcbb8c}
.pc.pkc .pkc-save{grid-column:2;grid-row:1 / span 2;justify-self:start;background:#ffb0551f;border:1px solid #ffb0557a;
  color:#ffd39a;font:800 10px/1 Changa,Tahoma,sans-serif;padding:5px 10px;border-radius:99px;white-space:nowrap}
/* البرامج الجاهزة */
.rp-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.rpc{position:relative;border-radius:10px;overflow:hidden;border:2px solid #cf9633;background:#140b02;
  box-shadow:0 8px 18px #00000033;display:flex;flex-direction:column;padding:0;cursor:pointer;font:inherit;text-align:start}
.rpc:nth-child(13){grid-column:1 / -1}
.rpc img{display:block;width:100%;height:auto}
.rpc-foot{padding:7px 8px 8px;display:flex;flex-direction:column;gap:6px;flex:1;justify-content:flex-end;
  background:radial-gradient(130% 120% at 88% -10%,#3d2507 0%,#241403 46%,#140b02 100%)}
.rpc-price{font:800 15px/1 Changa,Tahoma,sans-serif;color:#fbeed8;direction:rtl}
.rpc-price i{font:700 9px/1 Changa,Tahoma,sans-serif;font-style:normal;color:#e6b869;margin-inline-start:3px}
.rpc-buy{border:0;border-radius:9px;background:linear-gradient(180deg,#ffd88f 0%,#f4a72a 55%,#e08f1c 100%);
  color:#2a1504;font:800 12px/1 Changa,Tahoma,sans-serif;padding:7px 4px;display:flex;align-items:center;
  justify-content:center;gap:4px;box-shadow:0 3px 8px #00000055,inset 0 1px 0 #fff6}
`;
  document.head.appendChild(st);
}

function renderReady(){
  var g=document.getElementById('rpGrid');
  if(!g||g.dataset.done)return;
  css();
  g.innerHTML=SYSTEMS.map(function(n,i){
    return '<button type="button" class="rpc" data-n="'+esc(n)+'">'
      +'<img alt="'+esc(n)+'" src="'+tile(i+1)+'" loading="lazy">'
      +'<span class="rpc-foot"><span class="rpc-price">'+ar(PRICE)+' <i>جنيه</i></span>'
      +'<span class="rpc-buy">اشتري <span>&#8249;</span></span></span></button>';
  }).join('');
  g.dataset.done='1';
  Array.prototype.forEach.call(g.querySelectorAll('.rpc'),function(b){
    b.addEventListener('click',function(){
      var n=b.dataset.n;
      window.open(WA+encodeURIComponent('عايز أشترك في برنامج '+n+' ('+PRICE+' جنيه) يا كابتن'),'_blank','noopener');
    });
  });
}

function boot(){css();renderReady();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.CSH_OFFER_CARDS={renderReady:renderReady,systems:function(){return SYSTEMS},
  /* القائمة المنشورة عند الكابتن (showcase/main) بدل القائمة الثابتة */
  setSystems:function(list){if(!list||!list.length)return false;SYSTEMS.length=0;list.forEach(function(n){if(n)SYSTEMS.push(String(n))});try{var g=document.getElementById('rpGrid');if(g)delete g.dataset.done;renderReady()}catch(e){return false}return true}};
})();
