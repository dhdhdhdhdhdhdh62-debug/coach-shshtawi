/* ===== حماية من الصفحة البيضا =====
   أي عنصر جوه التاب الظاهر لازم يبان. لو حصل إن عنصر فضل على opacity منخفضة
   (حركة ما كملتش، أو مراقب ما اشتغلش)، الملف ده بيرجّعه ظاهر على طول.
   بيشتغل: وقت فتح أي تاب، وقت الرجوع للتطبيق، وبعد ثانية ونص كأمان.
   مش بيلمس العناصر المخفية بقصد ([hidden] أو aria-hidden أو display:none). */
(function () {
  if (window.__cshVisGuard) return;
  window.__cshVisGuard = 1;

  var SEL = 'main#prog,main#food,main#habits,main#hist,main#body,main#photos,main[id^="page-"],[id^="page-"]';

  function visibles() {
    var out = [];
    var list = document.querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.classList.contains('hidden')) continue;
      var cs = getComputedStyle(m);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      out.push(m);
    }
    return out;
  }

  function fix(root) {
    if (!root) return 0;
    var nodes = [root];
    var kids = root.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) nodes.push(kids[i]);
    var n = 0;
    for (var j = 0; j < nodes.length; j++) {
      var e = nodes[j];
      if (e.nodeType !== 1) continue;
      if (e.hasAttribute('hidden')) continue;
      if (e.getAttribute('aria-hidden') === 'true') continue;
      var cs = getComputedStyle(e);
      if (cs.display === 'none') continue;
      var op = parseFloat(cs.opacity);
      if (!isNaN(op) && op < 0.15) {
        e.style.setProperty('opacity', '1', 'important');
        e.style.setProperty('animation', 'none', 'important');
        if (cs.transform && cs.transform !== 'none') e.style.setProperty('transform', 'none', 'important');
        n++;
      }
    }
    return n;
  }

  function run() {
    try {
      var list = visibles();
      for (var i = 0; i < list.length; i++) fix(list[i]);
    } catch (e) {}
  }

  function soon() {
    setTimeout(run, 60);
    setTimeout(run, 400);
    setTimeout(run, 1600);
  }

  /* تبديل التابات/الصفحات */
  try {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t && t.nodeType === 1 && (t.tagName === 'MAIN' || t.tagName === 'SECTION')) { soon(); return; }
      }
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
  } catch (e) {}

  /* الرجوع للتطبيق أو إعادة الرسم */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') soon(); });
  window.addEventListener('pageshow', function () { soon(); });
  window.addEventListener('focus', function () { setTimeout(run, 200); });
  window.addEventListener('load', function () { soon(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon);
  else soon();
  setTimeout(run, 2000);
  setTimeout(run, 5000);
})();
