/* ===== تعديل ملف المتدرب من مكان واحد =====
   الكابتن بيعدّل من صفحة ملف المتدرب نفسها:
   • الاشتراك: الباقة، يبدأ في، ينتهي في، المدفوع، الحالة + تجديد أو تمديد.
   • بيانات المتدرب: الاسم، الواتساب، أيام التمرين في الأسبوع، المستوى، الملاحظات.

   الحفظ بيمس الحقول اللي اتعدلت بس (cshStore.patchClient)، فالبرنامج والخطة
   والسجلات والقياسات ما بيتلمسوش. وبعد الحفظ بيتبعت للمتدرب فورًا (الاسم + الاشتراك)
   فيبان في تطبيقه على طول. الرسايل من مكان واحد: cshMsg للنجاح، cshWarn للفشل (بيفضل لحد ما يقفله). */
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
  function clients() {
    try { if (window.cshStore && window.cshStore.clients) return window.cshStore.clients(); } catch (e) {}
    var a = jget('csh_clients_v1', []); return Array.isArray(a) ? a : [];
  }
  function currentCid() {
    try { if (typeof activeProfileClientId !== 'undefined' && activeProfileClientId) return activeProfileClientId; } catch (e) {}
    var s = $('profileClient'); return s && s.value ? s.value : '';
  }
  function today() { try { return typeof cairoToday === 'function' ? cairoToday() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function ymd(v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : ''; }
  function addM(iso, n) {
    var p = String(iso).split('-').map(Number);
    var t = new Date(Date.UTC(p[0], p[1] - 1 + n, 1));
    var last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
    t.setUTCDate(Math.min(p[2] || 1, last));
    return t.toISOString().slice(0, 10);
  }
  function phoneNorm(v) {
    var d = String(v || '').replace(/[٠-٩]/g, function (x) { return String(x.charCodeAt(0) - 1632); }).replace(/[^\d]/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = '20' + d.slice(1);
    return d;
  }
  function phoneOf(c) {
    var p = String((c && c.phone) || '');
    if (!p) { try { p = (window.cshStore && cshStore.phoneOf) ? cshStore.phoneOf(c.id) : ''; } catch (e) {} }
    return p;
  }
  function pkgs() { try { return typeof window.cshPkgs === 'function' ? (window.cshPkgs(true) || []) : []; } catch (e) { return []; } }
  function typeOfMonths(m) { try { return window.cshPkgType ? window.cshPkgType(Number(m), '') : ''; } catch (e) { return ''; } }
  function fmtT(ts) { try { return new Date(Number(ts)).toLocaleDateString('ar-EG-u-nu-latn', { dateStyle: 'medium' }); } catch (e) { return ''; } }

  var CSS = ''
    + '#cshProfileEdit{margin:12px 0}'
    + '#cshProfileEdit>summary{cursor:pointer;font-weight:800;color:var(--gold2);font-size:15px;padding:2px 0}'
    + '#cshProfileEdit .pe-h{font-size:12.5px;font-weight:800;color:var(--gold2);margin:14px 0 8px}'
    + '#cshProfileEdit .pe-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:9px}'
    + '#cshProfileEdit .pe-g .field{min-width:0}'
    + '#cshProfileEdit .pe-g input,#cshProfileEdit .pe-g select,#cshProfileEdit .pe-g textarea{width:100%}'
    + '#cshProfileEdit .pe-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}'
    + '#cshProfileEdit .pe-r select{max-width:130px}'
    + '#cshProfileEdit .pe-save{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:14px}'
    + '#cshProfileEdit .pe-hint{color:var(--muted);font-size:11.5px;line-height:1.7}'
    + '@media(max-width:430px){#cshProfileEdit .pe-g{grid-template-columns:1fr}}';

  function ensureCss() {
    if (document.getElementById('csh-pe-css')) return;
    var s = document.createElement('style'); s.id = 'csh-pe-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------- لوحة التعديل ---------- */
  var OPEN = false;   /* تفضل مفتوحة بعد الحفظ عشان الكابتن يكمّل لو حب */
  var BUSY = false;

  function pkgOptions(c) {
    var list = pkgs(), cur = String(c.membershipType || ''), hit = false, h = '';
    list.forEach(function (p, i) {
      var m = Number(p.m) || 1, t = typeOfMonths(m), sel = (t && t === cur);
      if (sel) hit = true;
      h += '<option value="' + m + '"' + (sel ? ' selected' : '') + '>' + esc(p.n) + ' — ' + m + ' شهر'
        + (Number(p.p) > 0 ? ' • ' + Number(p.p) + ' ج' : '') + '</option>';
    });
    if (!hit && cur) h = '<option value="" selected>' + esc(cur) + '</option>' + h;
    return h;
  }
  function daysOptions(v) {
    var h = '<option value="">غير محدد</option>';
    for (var i = 1; i <= 7; i++) h += '<option value="' + i + '"' + (Number(v) === i ? ' selected' : '') + '>' + i + ' أيام</option>';
    return h;
  }
  var LEVELS = ['مبتدئ', 'متوسط', 'متقدم'];
  function levelOptions(v) {
    var h = '<option value="">غير محدد</option>';
    LEVELS.forEach(function (l) { h += '<option value="' + l + '"' + (String(v || '') === l ? ' selected' : '') + '>' + l + '</option>'; });
    return h;
  }
  function statusOptions(v) {
    var h = '';
    ['نشط', 'معلق', 'منتهي'].forEach(function (s) { h += '<option value="' + s + '"' + (String(v || 'نشط') === s ? ' selected' : '') + '>' + s + '</option>'; });
    return h;
  }

  function editHtml(c) {
    var intake = c.intake || {}, ph = phoneOf(c);
    return '<details class="profile-panel" id="cshProfileEdit"' + (OPEN ? ' open' : '') + '>'
      + '<summary>✏️ تعديل بيانات المتدرب والاشتراك</summary>'
      + '<div class="pe-h">💳 الاشتراك</div>'
      + '<div class="pe-g">'
      +   '<div class="field"><label>الباقة</label><select id="cshPePkg">' + pkgOptions(c) + '</select></div>'
      +   '<div class="field"><label>يبدأ في</label><input id="cshPeStart" type="date" value="' + esc(ymd(c.membershipStart)) + '"></div>'
      +   '<div class="field"><label>ينتهي في</label><input id="cshPeEnd" type="date" value="' + esc(ymd(c.membershipEnd)) + '"></div>'
      +   '<div class="field"><label>المدفوع (جنيه)</label><input id="cshPeFee" type="number" min="0" step="1" inputmode="numeric" value="' + esc(c.membershipFee || '') + '"></div>'
      +   '<div class="field"><label>الحالة</label><select id="cshPeStatus">' + statusOptions(c.membershipStatus) + '</select></div>'
      + '</div>'
      + '<div class="pe-r">'
      +   '<button class="btn" type="button" id="cshPeRenew">🔄 تجديد</button>'
      +   '<select id="cshPeExt" aria-label="مدة التمديد"><option value="1">+ شهر</option><option value="3">+ 3 شهور</option><option value="6">+ 6 شهور</option><option value="12">+ سنة</option></select>'
      +   '<button class="btn" type="button" id="cshPeExtGo">⏩ تمديد</button>'
      + '</div>'
      + '<div class="pe-h">👤 بيانات المتدرب</div>'
      + '<div class="pe-g">'
      +   '<div class="field"><label>الاسم</label><input id="cshPeName" value="' + esc(c.name || '') + '"></div>'
      +   '<div class="field"><label>واتساب</label><input id="cshPePhone" dir="ltr" inputmode="tel" value="' + esc(ph) + '"></div>'
      +   '<div class="field"><label>أيام التمرين في الأسبوع</label><select id="cshPeDays">' + daysOptions(intake.daysPerWeek) + '</select></div>'
      +   '<div class="field"><label>المستوى</label><select id="cshPeLevel">' + levelOptions(intake.level) + '</select></div>'
      +   '<div class="field" style="grid-column:1/-1"><label>ملاحظات</label><textarea id="cshPeNotes" rows="2">' + esc(c.notes || '') + '</textarea></div>'
      + '</div>'
      + '<div class="pe-save"><button class="btn primary" type="button" id="cshPeSave">حفظ التعديلات</button>'
      +   '<span class="pe-hint">بيتحفظ على جهازك وبيتبعت للمتدرب على طول. البرنامج والخطة مش بيتلمسوا.</span></div>'
      + '</details>';
  }

  function inject() {
    var root = $('clientProfileContent');
    if (!root) return;
    var cid = currentCid();
    if (!cid) return;
    var c = clients().find(function (x) { return String(x.id) === String(cid); });
    if (!c) return;
    ensureCss();
    var host = root.querySelector('.profile-hero') || root;
    var oldE = $('cshProfileEdit');
    if (oldE) oldE.remove();
    var wrap = document.createElement('div');
    wrap.innerHTML = editHtml(c);
    var anchor = (host.classList && host.classList.contains('profile-hero')) ? host : null;
    while (wrap.firstElementChild) {
      var el = wrap.firstElementChild;
      if (anchor) anchor.insertAdjacentElement('afterend', el); else host.insertBefore(el, host.firstChild);
      anchor = el;
    }
    bind(cid);
  }

  function bind(cid) {
    var d = $('cshProfileEdit');
    if (d) d.addEventListener('toggle', function () { OPEN = d.open; });
    var pkg = $('cshPePkg');
    if (pkg) pkg.onchange = function () {
      var p = pkgs()[Number(pkg.selectedIndex)];
      if (!p) return;
      var st = $('cshPeStart'); if (st && !ymd(st.value)) st.value = today();
      var end = $('cshPeEnd'); if (end) end.value = addM(ymd(st && st.value) || today(), Number(p.m) || 1);
      var fee = $('cshPeFee'); if (fee && Number(p.p) > 0) fee.value = String(Number(p.p));
      msg('اتحسبت النهاية والسعر من الباقة — راجعهم واضغط حفظ');
    };
    var save = $('cshPeSave'); if (save) save.onclick = function () { saveAll(cid, save); };
    var renew = $('cshPeRenew');
    if (renew) renew.onclick = function () { try { window.cshRenew ? cshRenew(cid) : warn('التجديد مش جاهز دلوقتي'); } catch (e) { warn('التجديد مش جاهز دلوقتي'); } };
    var extGo = $('cshPeExtGo'); if (extGo) extGo.onclick = function () { extend(cid, extGo); };
  }

  function reasonTxt(r) {
    return ({ config: 'التطبيق مش متظبط على السحابة', offline: 'مفيش نت دلوقتي', login: 'مش داخل بحساب الكابتن', nolink: 'المتدرب مالوش رابط أونلاين لسه', perm: 'الصلاحيات مش سامحة', nopush: 'المزامنة مش جاهزة' })[r] || 'حصل خطأ';
  }

  async function saveAll(cid, btn) {
    if (BUSY) return;
    var c = clients().find(function (x) { return String(x.id) === String(cid); });
    if (!c) { warn('ملف المتدرب مش موجود — اعمل تحديث للصفحة'); return; }
    var name = String(($('cshPeName') || {}).value || '').trim();
    if (!name) { warn('اكتب اسم المتدرب'); return; }
    var ph = phoneNorm(($('cshPePhone') || {}).value || '');
    if (ph && ph.length < 8) { warn('رقم الواتساب غير صحيح'); return; }
    var start = ymd(($('cshPeStart') || {}).value), end = ymd(($('cshPeEnd') || {}).value);
    if (start && end && end < start) { warn('تاريخ الانتهاء قبل تاريخ البداية — راجع التاريخين'); return; }
    var feeRaw = String(($('cshPeFee') || {}).value || '').trim();
    if (feeRaw && !(Number(feeRaw) >= 0)) { warn('المبلغ المدفوع لازم يكون رقم'); return; }
    var days = String(($('cshPeDays') || {}).value || '');
    var level = String(($('cshPeLevel') || {}).value || '');
    var notes = String(($('cshPeNotes') || {}).value || '');
    var status = String(($('cshPeStatus') || {}).value || '');
    var type = String((($('cshPePkg') || {}).value || '')) ? typeOfMonths(($('cshPePkg') || {}).value) : (c.membershipType || '');

    /* intake: بنحافظ على كل حاجة موجودة (الهدف، المكان، الإصابات…) وبنغيّر الأيام والمستوى بس */
    var intake = Object.assign({}, c.intake || {});
    if (days) intake.daysPerWeek = Number(days); else delete intake.daysPerWeek;
    if (level) intake.level = level; else delete intake.level;

    var patch = {
      name: name,
      phone: ph,
      notes: notes,
      membershipType: type || '',
      membershipStart: start,
      membershipEnd: end,
      membershipFee: feeRaw === '' ? '' : String(Number(feeRaw)),
      membershipStatus: status || 'نشط',
      intake: intake,
      updated: new Date().toISOString()
    };

    BUSY = true; if (btn) { btn.disabled = true; btn.textContent = 'بيتحفظ…'; }
    try {
      var ok = true;
      if (window.cshStore && typeof cshStore.patchClient === 'function') ok = cshStore.patchClient(cid, patch);
      else {
        var all = clients(), i = all.findIndex(function (x) { return String(x.id) === String(cid); });
        if (i < 0) ok = false; else { all[i] = Object.assign({}, all[i], patch); localStorage.setItem('csh_clients_v1', JSON.stringify(all)); }
      }
      if (!ok) throw new Error('مش قادر أكتب على جهازك — يمكن المساحة مليانة');
      try { window.cshStore && cshStore.setPhone && cshStore.setPhone(cid, ph); } catch (e) {}
      ['renderClients', 'renderClientProfile', 'refreshClientSelectors', 'renderMembershipPage', 'renderHomeDashboard'].forEach(function (n) {
        try { if (typeof window[n] === 'function') window[n](); } catch (e) {}
      });
      msg('اتحفظ ✓');
      var r = { ok: false, reason: 'nopush' };
      try { if (typeof window.cshPushTrainee === 'function') r = await window.cshPushTrainee(cid); } catch (e) { r = { ok: false, reason: 'error' }; }
      if (r && r.ok) msg('اتحفظ ✓ واتحدّث عند المتدرب على طول');
      else warn('اتحفظ على جهازك ✓ — بس ما اتبعتش للمتدرب دلوقتي (' + reasonTxt(r && r.reason) + '). هيتحدّث أول ما تكون داخل بحساب الكابتن والنت شغال.');
    } catch (e) {
      warn('ما اتحفظش: ' + ((e && e.message) || e));
    } finally {
      BUSY = false; if (btn) { btn.disabled = false; btn.textContent = 'حفظ التعديلات'; }
    }
  }

  async function extend(cid, btn) {
    if (BUSY) return;
    var c = clients().find(function (x) { return String(x.id) === String(cid); });
    if (!c) { warn('ملف المتدرب مش موجود'); return; }
    var n = Number((($('cshPeExt') || {}).value) || 1) || 1;
    var base = ymd(c.membershipEnd) && ymd(c.membershipEnd) >= today() ? ymd(c.membershipEnd) : today();
    var newEnd = addM(base, n);
    BUSY = true; if (btn) btn.disabled = true;
    try {
      var ok = (window.cshStore && cshStore.patchClient) ? cshStore.patchClient(cid, { membershipEnd: newEnd, membershipStatus: 'نشط', updated: new Date().toISOString() }) : false;
      if (!ok) throw new Error('مش قادر أكتب على جهازك');
      ['renderClients', 'renderClientProfile', 'refreshClientSelectors', 'renderMembershipPage'].forEach(function (nm) { try { if (typeof window[nm] === 'function') window[nm](); } catch (e) {} });
      msg('اتمدد الاشتراك لحد ' + newEnd);
      var r = { ok: false, reason: 'nopush' };
      try { if (typeof window.cshPushTrainee === 'function') r = await window.cshPushTrainee(cid); } catch (e) {}
      if (!r || !r.ok) warn('التمديد اتحفظ على جهازك ✓ — بس ما اتبعتش للمتدرب دلوقتي (' + reasonTxt(r && r.reason) + ').');
    } catch (e) { warn('ما اتمددش: ' + ((e && e.message) || e)); }
    finally { BUSY = false; if (btn) btn.disabled = false; }
  }

  /* نركّب اللوحة بعد أي رسم لملف المتدرب */
  var orig = window.renderClientProfile;
  if (typeof orig === 'function') {
    window.renderClientProfile = function () { var r = orig.apply(this, arguments); try { inject(); } catch (e) { console.error(e); } return r; };
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('#clientProfileContent') || t.closest('#profileClient')) setTimeout(inject, 250);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(inject, 900); });
  else setTimeout(inject, 900);
})();
