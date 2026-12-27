/* تبسيط الرئيسية: كارتين بقوا واحد.
   «نشاط الأسبوع» و«أسبوع المتدربين» بيجاوبوا على نفس السؤال، فبقوا كارته واحدة اسمها «أسبوعي».
   وكروت الأرقام بقت شريط رفيع بدل بلوك كامل. مفيش حاجة اتشالت — كل اللي كان موجود لسه موجود. */
(function () {
  function $(id) { return document.getElementById(id) }

  function merge() {
    var act = $('chActivity'), wk = $('cshWkBoard');
    if (!act || !wk) return;
    if (act.dataset.merged === '1') return;
    var head = act.querySelector('.ch-card-h h3');
    if (head) head.innerHTML = head.innerHTML.replace(/نشاط الأسبوع/, 'أسبوعي');
    /* فاصل رفيع بين الرسم وكارت المتدربين */
    var sep = document.createElement('div');
    sep.className = 'csh-merge-sep';
    sep.style.cssText = 'height:1px;background:var(--ch-line);opacity:.7;margin:12px 0 10px';
    act.appendChild(sep);
    act.appendChild(wk);
    wk.style.margin = '0';
    wk.style.border = '0';
    wk.style.padding = '0';
    wk.style.background = 'none';
    wk.style.boxShadow = 'none';
    var wkh = wk.querySelector('h3');
    if (wkh) { wkh.style.fontSize = '15px'; wkh.style.margin = '0 0 4px' }
    act.dataset.merged = '1';
  }

  var css = document.createElement('style');
  css.textContent = '/* شريط أرقام رفيع بدل بلوك كامل */'
    + '#chHome .ch-kpis{gap:6px;margin:0 0 10px}'
    + '#chHome .ch-kpi{flex-direction:row;gap:6px;padding:7px 8px;border-radius:12px;justify-content:center}'
    + '#chHome .ch-kpi .ch-kpi-i{width:18px!important;height:18px!important;margin:0!important}'
    + '#chHome .ch-kpi .ch-kpi-i svg{width:16px!important;height:16px!important}'
    + '#chHome .ch-kpi b{font-size:16px;line-height:1}'
    + '#chHome .ch-kpi span{font-size:11px;line-height:1.1}';
  document.head.appendChild(css);

  var n = 0;
  var t = setInterval(function () { merge(); if (++n > 40) clearInterval(t) }, 500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', merge); else merge();
})();
