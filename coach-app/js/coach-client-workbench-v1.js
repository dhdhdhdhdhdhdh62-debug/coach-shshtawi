/* أدوات ملفات المتدربين: بحث وفلاتر قراءة فقط على بيانات التطبيق الحالية. */
(function () {
  'use strict';
  var KEY = 'csh_clients_v1';
  var $ = function (id) { return document.getElementById(id); };
  function readClients() {
    try {
      var value = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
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
  function filterClients(clients, query, status, today, type) {
    var q = String(query || '').trim().toLocaleLowerCase('ar');
    today = today || localDate(new Date());
    return (Array.isArray(clients) ? clients : []).filter(function (client) {
      var end = String(client.membershipEnd || '').slice(0, 10);
      var state = String(client.membershipStatus || 'نشط');
      var expired = state === 'منتهي' || (/^\d{4}-\d{2}-\d{2}$/.test(end) && end < today);
      var suspended = state === 'معلق';
      var soon = !expired && withinDays(end, today, 7);
      var matchesStatus = status === 'all' || !status ||
        (status === 'active' && !expired && !suspended) ||
        (status === 'soon' && soon) ||
        (status === 'expired' && expired) ||
        (status === 'suspended' && suspended);
      var haystack = [client.name, client.notes].join(' ').toLocaleLowerCase('ar');
      var matchesType = !type || String(client.membershipType || '') === type;
      return matchesStatus && matchesType && (!q || haystack.indexOf(q) !== -1);
    });
  }
  function ensureToolbar() {
    var list = $('clientList');
    var panel = list && list.closest('.panel');
    if (!panel || $('clientSearchFilter')) return;
    var tools = document.createElement('div');
    tools.className = 'cw-toolbar';
    tools.innerHTML = '<div class="field"><label for="clientSearchFilter">بحث بالاسم أو الهدف</label><input id="clientSearchFilter" type="search" placeholder="اكتب اسم المتدرب أو هدفه" autocomplete="off"></div>' +
      '<div class="field"><label for="clientStatusFilter">حالة الاشتراك</label><select id="clientStatusFilter"><option value="all">كل الحالات</option><option value="active">نشط</option><option value="soon">قرب ينتهي خلال ٧ أيام</option><option value="expired">منتهي</option><option value="suspended">معلق</option></select></div>' +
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
    var typeSelect = $('clientTypeFilter');
    if (typeSelect) {
      var selectedType = typeSelect.value;
      var types = Array.from(new Set(clients.map(function (client) { return String(client.membershipType || '').trim(); }).filter(Boolean))).sort();
      typeSelect.innerHTML = '<option value="">كل الأنواع</option>' + types.map(function (type) { var option = document.createElement('option'); option.value = type; option.textContent = type; return option.outerHTML; }).join('');
      if (types.indexOf(selectedType) !== -1) typeSelect.value = selectedType;
    }
    var matches = filterClients(clients, $('clientSearchFilter') && $('clientSearchFilter').value, $('clientStatusFilter') && $('clientStatusFilter').value, localDate(new Date()), typeSelect && typeSelect.value);
    var allowed = new Set(matches.map(function (client) { return String(client.id); }));
    var cards = Array.prototype.slice.call(list.querySelectorAll('.client-card'));
    var visible = 0;
    cards.forEach(function (card) {
      var show = allowed.has(String(card.getAttribute('data-client-id') || ''));
      card.hidden = !show;
      if (show) visible++;
    });
    var count = $('clientFilterCount');
    if (count) count.textContent = 'المعروض ' + visible.toLocaleString('ar-EG') + ' من ' + clients.length.toLocaleString('ar-EG');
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
  window.CSHClientWorkbench = { filterClients: filterClients };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
