/* ===== «افتح التقييم تاني» في ملف المتدرب =====
   المتدرب بيقيّم أسبوعه مرة في الأسبوع، ولما يبعته التقييم بيتقفل لحد الأسبوع الجاي.
   الزرار ده بيدي الكابتن إنه يفتحه للمتدرب تاني بعد ما بعته — كام مرة ما يحب.
   الطريقة: بنكتب assessOpenAt في ملف المتدرب على السيرفر، وتطبيق المتدرب بيقارنه
   بوقت آخر تقييم اتبعت، فالتقييم يرجع يظهرله ويقدر يبعته من جديد. ميعاد التقييم
   الطبيعي (كل أسبوع) ما بيتغيّرش. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function msg(t) { try { if (window.cshMsg) return window.cshMsg(t); } catch (e) {} try { window.toast && window.toast(t); } catch (e) {} }
  function warn(t) { try { if (window.cshWarn) return window.cshWarn(t); } catch (e) {} msg(t); }
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function currentCid() {
    try { if (typeof activeProfileClientId !== 'undefined' && activeProfileClientId) return activeProfileClientId; } catch (e) {}
    var s = $('profileClient'); return s && s.value ? s.value : '';
  }
  function fmtT(ts) { try { return new Date(Number(ts)).toLocaleDateString('ar-EG-u-nu-latn', { dateStyle: 'medium' }); } catch (e) { return ''; } }
  function lastAssess(cid) {
    var W = jget('csh_weekly_v1', []);
    if (!Array.isArray(W)) return null;
    var mine = W.filter(function (w) { return w && String(w.clientId) === String(cid); })
      .sort(function (a, b) { return (Number(b.at) || 0) - (Number(a.at) || 0); });
    return mine.length ? mine[0] : null;
  }
  function reasonTxt(r) {
    return ({ config: 'التطبيق مش متظبط على السحابة', offline: 'مفيش نت دلوقتي', login: 'مش داخل بحساب الكابتن', nolink: 'المتدرب مالوش رابط أونلاين لسه', perm: 'الصلاحيات مش سامحة', nopush: 'المزامنة مش جاهزة' })[r] || 'حصل خطأ';
  }

  var BUSY = false;

  function boxHtml(cid) {
    var w = lastAssess(cid);
    var line = w ? ('آخر تقييم: ' + esc(w.date || fmtT(w.at) || '') + (w.low ? ' • ⚠️ أسبوع تقيل' : '')) : 'لسه ما بعتش تقييم.';
    return '<div class="profile-panel" id="cshAssessBox" style="margin:12px 0">'
      + '<h3>📋 تقييم المتدرب</h3>'
      + '<div class="profile-empty" id="cshAssessLast" style="padding:0 0 8px">' + line + '</div>'
      + '<button class="btn" type="button" id="cshAssessOpen">🔄 افتح التقييم تاني</button>'
      + '<div style="color:var(--muted);font-size:11.5px;line-height:1.7;margin-top:6px">هيظهر للمتدرب في تطبيقه على طول ويقدر يبعت تقييم جديد — كام مرة ما تحب.</div>'
      + '</div>';
  }

  function inject() {
    var root = $('clientProfileContent');
    if (!root) return;
    var cid = currentCid();
    if (!cid) return;
    var old = $('cshAssessBox');
    if (old) old.remove();
    var wrap = document.createElement('div');
    wrap.innerHTML = boxHtml(cid);
    var el = wrap.firstElementChild;
    /* بعد لوحة التعديل لو موجودة، وإلا بعد الهيرو */
    var anchor = $('cshProfileEdit') || root.querySelector('.profile-hero');
    if (anchor && anchor.insertAdjacentElement) anchor.insertAdjacentElement('afterend', el);
    else root.insertBefore(el, root.firstChild);
    var b = $('cshAssessOpen');
    if (b) b.onclick = function () { openAssess(cid, b); };
  }

  async function openAssess(cid, btn) {
    if (BUSY) return;
    BUSY = true; if (btn) { btn.disabled = true; btn.textContent = 'بيتبعت…'; }
    try {
      var r = { ok: false, reason: 'nopush' };
      try { if (typeof window.cshReopenAssess === 'function') r = await window.cshReopenAssess(cid); } catch (e) { r = { ok: false, reason: 'error' }; }
      if (r && r.ok) msg('اتفتح التقييم للمتدرب ✓ — هيظهرله في تطبيقه على طول');
      else warn('ما اتفتحش التقييم (' + reasonTxt(r && r.reason) + ')');
    } finally { BUSY = false; if (btn) { btn.disabled = false; btn.textContent = '🔄 افتح التقييم تاني'; } }
  }

  var orig = window.renderClientProfile;
  if (typeof orig === 'function') {
    window.renderClientProfile = function () { var r = orig.apply(this, arguments); try { inject(); } catch (e) { console.error(e); } return r; };
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('#clientProfileContent') || t.closest('#profileClient')) setTimeout(inject, 260);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(inject, 950); });
  else setTimeout(inject, 950);
})();
