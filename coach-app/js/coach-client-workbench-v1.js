/* أدوات ملفات المتدربين: بحث وفلاتر قراءة فقط على بيانات التطبيق الحالية.
   + حالة الاشتراك وآخر نشاط على كل كارت — من نفس المفاتيح الموجودة، بدون أي تخزين جديد. */
(function () {
  'use strict';
  var KEY = 'csh_clients_v1';
  var $ = function (id) { return document.getElementById(id); };
  function readArr(key) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  }
  function readClients() {
    var value = readArr(KEY);
    return value;
  }
  function phoneMap() {
    try {
      var value = JSON.parse(localStorage.getItem('csh_phones_v1') || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (_) { return {}; }
  }
  function localDate(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }
  function withinDays(iso, today, maxDays) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return false;
    var a = Date.parse(today + 'T00:00:00');
    var b = Date.parse(iso + 'T00:00:00');
    var delta = Math.round((b - a) / 86400000);
    return delta >= 0 && delta <= maxDays;
  }
  /* تطبيع عربي للبحث: من غير تشكيل، واختلاف الألف والياء والتاء المربوطة مايفرقش */
  function norm(value) {
    return String(value == null ? '' : value)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLocaleLowerCase('ar');
  }
  function digits(value) {
    return String(value == null ? '' : value)
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/\D/g, '');
  }
  /* آخر نشاط: أحدث تاريخ في السجلات أو المتابعة اليومية أو الحضور */
  function lastActivity(clientId) {
    var best = '';
    ['csh_logs_v1', 'csh_habits_v1', 'csh_attendance_v1'].forEach(function (key) {
      readArr(key).forEach(function (row) {
        if (!row || String(row.clientId) !== String(clientId) || !row.date) return;
        var day = String(row.date).slice(0, 10);
        if (day > best) best = day;
      });
    });
    if (!best) return null;
    var then = Date.parse(best + 'T00:00:00');
    if (isNaN(then)) return null;
    var now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.round((now.getTime() - then) / 86400000);
  }
  function activityLabel(gap) {
    if (gap == null) return 'مفيش نشاط مسجل';
    if (gap <= 0) return 'آخر نشاط: النهاردة';
    if (gap === 1) return 'آخر نشاط: إمبارح';
    return 'آخر نشاط: من ' + gap + ' يوم';
  }
  /* الحالة من بيانات الملف نفسه: التاريخ بيحكم، والاختيار اليدوي (معلق/منتهي) بيسبق */
  function stateOf(client, today) {
    today = today || localDate(new Date());
    var end = String((client && client.membershipEnd) || '').slice(0, 10);
    var state = String((client && client.membershipStatus) || 'نشط');
    var hasDate = /^\d{4}-\d{2}-\d{2}$/.test(end);
    var suspended = state === 'معلق';
    var expired = state === 'منتهي' || (hasDate && end < today);
    var soon = !expired && !suspended && withinDays(end, today, 7);
    var nodate = !hasDate && !suspended && state !== 'منتهي';
    return { end: end, state: state, hasDate: hasDate, suspended: suspended, expired: expired, soon: soon, nodate: nodate };
  }
  function statusPill(client, today) {
    var s = stateOf(client, today);
    if (s.suspended) return { k: 'paused', t: 'معلق' };
    if (s.expired) return { k: 'end', t: 'منتهي' };
    if (s.soon) return { k: 'near', t: 'قرب ينتهي' };
    if (s.nodate) return { k: 'nodate', t: 'بدون تاريخ اشتراك' };
    return { k: 'active', t: 'نشط' };
  }
  function filterClients(clients, query, status, today, type) {
    var q = String(query || '').trim();
    var qText = norm(q);
    var qDigits = digits(q);
    var phones = phoneMap();
    today = today || localDate(new Date());
    return (Array.isArray(clients) ? clients : []).filter(function (client) {
      var s = stateOf(client, today);
      var matchesStatus = status === 'all' || !status ||
        (status === 'active' && !s.expired && !s.suspended && !s.nodate) ||
        (status === 'soon' && s.soon) ||
        (status === 'expired' && s.expired) ||
        (status === 'suspended' && s.suspended) ||
        (status === 'absent' && (function () { var g = lastActivity(client.id); return g != null && g >= 7; })());
      var haystack = norm([client.name, client.notes].join(' '));
      var phone = digits(client.phone || phones[client.id] || '');
      var matchesQuery = !q || haystack.indexOf(qText) !== -1 || (qDigits.length >= 3 && phone.indexOf(qDigits) !== -1);
      var matchesType = !type || String(client.membershipType || '') === type;
      return matchesStatus && matchesType && matchesQuery;
    });
  }
  function style() {
    if ($('cshClientWorkbenchCss')) return;
    var st = document.createElement('style');
    st.id = 'cshClientWorkbenchCss';
    st.textContent =
      '#clientList .csh-ts{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 2px}'
      + '#clientList .csh-pill{font:800 11.5px Cairo,system-ui,sans-serif;border-radius:999px;padding:3px 9px;border:1px solid transparent;white-space:nowrap}'
      + '#clientList .csh-p-active{background:#e8f4ea;color:#1f6b32;border-color:#a9d3b4}'
      + '#clientList .csh-p-near{background:#fff3e0;color:#8a4b00;border-color:#e9c08a}'
      + '#clientList .csh-p-end{background:#fdeceb;color:#9b2c22;border-color:#e6a9a4}'
      + '#clientList .csh-p-paused{background:#eef0f3;color:#4a5261;border-color:#c8ced8}'
      + '#clientList .csh-p-nodate{background:#f3f0ea;color:#6b5c46;border-color:#d6cbb8}'
      + '#clientList .csh-la{font:600 12px Cairo,system-ui,sans-serif;color:#7a6a55}'
      + '#clientList .csh-p-dup{background:#fff8e1;color:#7a5b00;border-color:#e3cf94}'
      + '#clientList .client-card>div:first-child{flex:1 1 auto;min-width:0}'
      /* على اللابتوب/الديسكتوب: كارت واحد في الصف، الكلام يمين، والأزرار في صف أفقي واحد */
      + '@media (min-width:761px){'
      /* الكارت فيه تلات حاجات: عمود الكلام، الأزرار، وبلوك «البرنامج لسه ما وصلش».
         البلوك التالت كان عريض 982px وبيزق عمود الكلام لعرض صفر — فهو بينزل سطر لوحده. */
      + '#clientList .client-card{display:flex!important;flex-direction:row!important;align-items:flex-start!important;gap:10px 12px!important;width:100%!important;flex-wrap:wrap!important}'
      + '#clientList .client-card>div:first-child{flex:1 1 320px!important;min-width:220px!important}'
      + '#clientList .client-card .csh-online{flex:1 1 100%!important;width:100%!important;max-width:100%!important;order:9!important;margin:6px 0 0!important}'
      + '#clientList .client-card .csh-ts{order:8!important}'
      + '#clientList .client-card .actions{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:6px!important;flex:0 0 auto!important;width:auto!important;margin:0!important;align-items:center!important}'
      + '#clientList .client-card .actions .btn,#clientList .client-card .actions button{width:auto!important;min-width:0!important;flex:0 0 auto!important}'
      + '#clientList .csh-ts{width:100%!important}'
      + '}';
    document.head.appendChild(st);
  }
  function decorateCard(card, client, today) {
    if (!card || !client) return;
    var row = card.querySelector('.csh-ts');
    if (!row) {
      row = document.createElement('div');
      row.className = 'csh-ts';
      /* جوّه عمود الكلام، مش جنبه — عشان ما يضغطش الكارت ويخلّي الاسم ينزل سطر سطر */
      var textCol = card.firstElementChild;
      if (!textCol || textCol.classList.contains('actions')) textCol = card;
      textCol.appendChild(row);
    }
    var pill = statusPill(client, today);
    var dup = client && client.dup ? '<span class="csh-pill csh-p-dup" title="نفس الاسم ونفس الرقم في ملفين">ممكن مكرر</span>' : '';
    row.innerHTML = '<span class="csh-pill csh-p-' + pill.k + '">' + pill.t + '</span>'
      + dup
      + '<span class="csh-la">' + activityLabel(lastActivity(client.id)) + '</span>';
  }
  function ensureToolbar() {
    var list = $('clientList');
    var panel = list && list.closest('.panel');
    style();
    if (!panel || $('clientSearchFilter')) return;
    var tools = document.createElement('div');
    tools.className = 'cw-toolbar';
    tools.innerHTML = '<div class="field"><label for="clientSearchFilter">بحث بالاسم أو الهدف أو رقم الموبايل</label><input id="clientSearchFilter" type="search" inputmode="search" placeholder="اكتب اسم المتدرب أو هدفه أو رقمه" autocomplete="off"></div>' +
      '<div class="field"><label for="clientStatusFilter">حالة الاشتراك</label><select id="clientStatusFilter"><option value="all">كل الحالات</option><option value="active">نشط</option><option value="soon">قرب ينتهي خلال 7 أيام</option><option value="expired">منتهي</option><option value="suspended">معلق</option><option value="absent">بقاله 7 أيام أو أكتر</option></select></div>' +
      '<div class="field"><label for="clientTypeFilter">نوع الاشتراك</label><select id="clientTypeFilter"><option value="">كل الأنواع</option></select></div>' +
      '<button class="btn cw-clear" id="clientFilterClear" type="button">مسح الفلاتر</button>' +
      '<div class="cw-count" id="clientFilterCount" aria-live="polite"></div>';
    panel.insertBefore(tools, list);
    var empty = document.createElement('div');
    empty.className = 'empty cw-empty';
    empty.id = 'clientFilterEmpty';
    empty.hidden = true;
    empty.textContent = 'مفيش متدربين مطابقين للبحث والفلاتر الحالية.';
    list.insertAdjacentElement('afterend', empty);
    tools.addEventListener('input', apply);
    tools.addEventListener('change', apply);
    $('clientFilterClear').addEventListener('click', function () { $('clientSearchFilter').value = ''; $('clientStatusFilter').value = 'all'; $('clientTypeFilter').value = ''; apply(); $('clientSearchFilter').focus(); });
  }
  function apply() {
    var list = $('clientList');
    if (!list) return;
    ensureToolbar();
    var clients = readClients();
    var today = localDate(new Date());
    var byId = {};
    clients.forEach(function (client) { byId[String(client.id)] = client; });
    var typeSelect = $('clientTypeFilter');
    if (typeSelect) {
      var selectedType = typeSelect.value;
      var types = Array.from(new Set(clients.map(function (client) { return String(client.membershipType || '').trim(); }).filter(Boolean))).sort();
      typeSelect.innerHTML = '<option value="">كل الأنواع</option>' + types.map(function (type) { var option = document.createElement('option'); option.value = type; option.textContent = type; return option.outerHTML; }).join('');
      if (types.indexOf(selectedType) !== -1) typeSelect.value = selectedType;
    }
    var matches = filterClients(clients, $('clientSearchFilter') && $('clientSearchFilter').value, $('clientStatusFilter') && $('clientStatusFilter').value, today, typeSelect && typeSelect.value);
    var allowed = new Set(matches.map(function (client) { return String(client.id); }));
    var cards = Array.prototype.slice.call(list.querySelectorAll('.client-card'));
    var visible = 0;
    cards.forEach(function (card) {
      var id = String(card.getAttribute('data-client-id') || '');
      var show = allowed.has(id);
      card.hidden = !show;
      if (show) visible++;
      decorateCard(card, byId[id], today);
    });
    var count = $('clientFilterCount');
    if (count) count.textContent = 'المعروض ' + visible.toLocaleString('ar-EG-u-nu-latn') + ' من ' + clients.length.toLocaleString('ar-EG-u-nu-latn');
    var noMatch = $('clientFilterEmpty');
    if (noMatch) noMatch.hidden = !(clients.length && visible === 0);
  }
  var originalRender = window.renderClients;
  if (typeof originalRender === 'function') {
    window.renderClients = function () {
      var result = originalRender.apply(this, arguments);
      apply();
      return result;
    };
  }
  window.CSHClientWorkbench = { filterClients: filterClients, lastActivity: lastActivity, statusPill: statusPill };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
