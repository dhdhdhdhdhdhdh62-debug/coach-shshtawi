/* شيت «تفاصيل الباقة» — 3 سطور بس لكل باقة/برنامج (من offer-details.js).
   وبيضيف زرار «تفاصيل الباقة» جنب «اشتري» في كروت البرامج الجاهزة. */
(function () {
  'use strict';
  if (window.__cshOfferDetails) return;
  window.__cshOfferDetails = 1;
  var D = window.CSH_DETAILS || { rp: {}, pk: {} };

  var css = document.createElement('style');
  css.id = 'cshOfferDetailCss';
  css.textContent = `
.dt-more{display:block;width:100%;margin-top:7px;border:1px solid #cf9633;border-radius:10px;background:transparent;color:#f4d7a4;font:800 11.5px/1 Changa,Tahoma,sans-serif;padding:9px 8px;cursor:pointer}
.dt-more:active{background:#c8912f22}
.rpc-btns{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:stretch}
.rpc-more{border:1px solid #cf9633;border-radius:9px;background:transparent;color:#f4d7a4;
  font:800 11px/1 Changa,Tahoma,sans-serif;padding:7px 9px;cursor:pointer;white-space:nowrap}
.rpc-more:active{background:#c8912f22}
#dtSheet{position:fixed;inset:0;z-index:99998;background:#000b;display:flex;align-items:flex-end;justify-content:center}
#dtSheet .dts{width:100%;max-width:560px;background:linear-gradient(180deg,#1c1206,#140b02);color:#fbeed8;
  border-radius:20px 20px 0 0;border-top:2px solid #cf9633;padding:18px 18px calc(env(safe-area-inset-bottom,0px) + 18px);
  direction:rtl;font:400 14px/1.95 'IBM Plex Sans Arabic',Changa,Tahoma,sans-serif;position:relative}
#dtSheet h3{margin:0 0 4px;font:800 19px/1.4 Changa,Tahoma,sans-serif;color:#ffe6b8;padding-inline-end:40px}
#dtSheet .dtsub{color:#e6b869;font-size:12px;margin-bottom:12px}
#dtSheet .dtclose{position:absolute;top:12px;inset-inline-start:12px;border:0;background:#ffffff14;color:#fbeed8;
  width:34px;height:34px;border-radius:50%;font-size:17px;cursor:pointer}
#dtSheet p.dtx{margin:0 0 14px;color:#f0dcc0}
#dtSheet .dtcta{display:block;text-align:center;text-decoration:none;border-radius:12px;padding:13px;margin-top:6px;
  background:linear-gradient(180deg,#ffd88f,#f4a72a 55%,#e08f1c);color:#2a1504;font:800 15px/1 Changa,Tahoma,sans-serif}
#dtSheet .dtcta.alt{background:transparent;border:1px solid #cf9633;color:#f4d7a4;margin-top:8px}
`;
  document.head.appendChild(css);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function open(kind, key) {
    var txt = kind === 'pk' ? D.pk[key] : D.rp[key];
    if (!txt) return;
    var old = document.getElementById('dtSheet'); if (old) old.remove();
    var sub, cta, alt;
    if (kind === 'pk') {
      sub = 'باقة ' + key;
      cta = '';
      alt = '';
    } else {
      sub = 'برنامج جاهز · 149 جنيه';
      cta = '<a class="dtcta" target="_blank" rel="noopener" href="https://wa.me/' + (window.WA_NUMBER || '') + '?text=' + encodeURIComponent('عايز أشترك في برنامج ' + key + ' (149 جنيه) يا كابتن') + '">اشتري — 149 جنيه</a>';
      alt = '<a class="dtcta alt" href="../trainee-app/join.html?plan=' + encodeURIComponent('برنامج ' + key) + '&src=offer">أو سجّل بياناتك الأول</a>';
    }
    var m = document.createElement('div'); m.id = 'dtSheet';
    m.innerHTML = '<div class="dts"><button type="button" class="dtclose" aria-label="إغلاق">✕</button>'
      + '<h3>' + esc(kind === 'pk' ? 'باقة ' + key : key) + '</h3><div class="dtsub">' + esc(sub) + '</div>'
      + '<p class="dtx">' + esc(txt) + '</p>' + cta + alt + '</div>';
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('.dtclose')) { m.remove(); document.documentElement.style.overflow = ''; }
    });
    document.body.appendChild(m);
    document.documentElement.style.overflow = 'hidden';
  }
  window.CSH_OPEN_DETAILS = open;

  function norm(n){return String(n||'').replace(/[\s\u0640\u200c\u200f]/g,'').replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))}).toUpperCase()}
  var IDX={};Object.keys(D.rp).forEach(function(k){IDX[norm(k)]=k});
  function keyFor(n){return IDX[norm(n)]||''}
  function decorate() {
    /* كروت البرامج الجاهزة (showcase) */
    Array.prototype.forEach.call(document.querySelectorAll('.showcase-card'), function (c) {
      if (c.querySelector('.dt-more')) return;
      var nmEl=c.querySelector('.showcase-name,.sc-name,h3,b,strong');
      var nm=nmEl?nmEl.textContent.trim():'';
      var key=keyFor(nm); if(!key) return;
      var buy=null;
      Array.prototype.forEach.call(c.querySelectorAll('a'),function(a){if(!buy&&/اشتري/.test(a.textContent))buy=a});
      if(!buy) return;
      var b=document.createElement('button');
      b.type='button';b.className='dt-more';b.textContent='تفاصيل الباقة';
      b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();open('rp',key)});
      buy.parentNode.insertBefore(b,buy.nextSibling);
    });
    /* كروت rpGrid لو موجودة */
    var grid = document.getElementById('rpGrid'); if (grid) {
      Array.prototype.forEach.call(grid.querySelectorAll('.rpc'), function (c) {
        if (c.querySelector('.rpc-more')) return;
        var foot = c.querySelector('.rpc-foot'); if (!foot) return;
        var buy = foot.querySelector('.rpc-buy'); if (!buy) return;
        var name = c.dataset.n || '';
        if (!D.rp[name]) return;
        var wrap = document.createElement('span'); wrap.className = 'rpc-btns';
        buy.parentNode.insertBefore(wrap, buy);
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'rpc-more'; b.textContent = 'تفاصيل الباقة';
        b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); open('rp', name); });
        wrap.appendChild(b); wrap.appendChild(buy);
      });
    }
  }
  [300, 1200, 3000, 6000].forEach(function (t) { setTimeout(decorate, t); });
  document.addEventListener('DOMContentLoaded', decorate);
  var tries = 0, iv = setInterval(function () { decorate(); if (++tries > 20) clearInterval(iv); }, 1500);
})();
