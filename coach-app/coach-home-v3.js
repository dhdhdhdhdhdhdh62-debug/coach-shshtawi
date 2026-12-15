/* COACH SHSHTAWI — الصفحة الرئيسية v3 (تصميم كريمي/برتقالي)
   واجهة لوحة المدرب تقرأ بيانات التطبيق وتستخدم تنقله الحالي دون تعديل بيانات محفوظة. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var rd = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var N = function (n) { return Number(n || 0).toLocaleString('en'); };

  /* ---------- أيقونات ---------- */
  var S = function (p, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ' + (extra || '') + '>' + p + '</svg>'; };
  var IC = {
    users: S('<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.5c.4-3.4 3-5.4 6.2-5.4s5.8 2 6.2 5.4"/><circle cx="17.2" cy="9.2" r="2.5"/><path d="M17.6 14.3c2.2.2 3.8 1.8 4.2 4.4"/>'),
    dumbbell: S('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
    apple: S('<path d="M12 7.6c-1.6-1.4-4.4-1.5-5.9.5-1.7 2.1-1.2 5.6.4 8 1.1 1.7 2.4 3 3.7 3 .9 0 1.2-.5 1.8-.5s.9.5 1.8.5c1.3 0 2.6-1.3 3.7-3 1.6-2.4 2.1-5.9.4-8-1.5-2-4.3-1.9-5.9-.5z"/><path d="M12 7.6c0-2 .9-3.4 2.6-4"/>'),
    calcheck: S('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2.2 2.2L15.5 13"/>'),
    star: S('<path d="m12 3.4 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor"/>'),
    bell: S('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.8h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>'),
    bars: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="12" width="4.2" height="9" rx="1.4"/><rect x="9.9" y="7" width="4.2" height="14" rx="1.4"/><rect x="16.8" y="3" width="4.2" height="18" rx="1.4"/></svg>',
    history: S('<path d="M3.6 12a8.4 8.4 0 1 0 2.6-6.1L3.8 8.4"/><path d="M3.6 3.8v4.6h4.6M12 7.6V12l3 1.8"/>'),
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.4 2 5 13.2h5.6L9.6 22l9-11.6h-5.7z"/></svg>',
    userplus: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9.5" cy="7.6" r="4"/><path d="M1.8 20.5c0-4 3.3-6.5 7.7-6.5s7.7 2.5 7.7 6.5z"/><path d="M19 6.5v5M16.5 9h5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.5 5.2c3.2-.9 6.2-.6 8.8 1.1v13.2c-2.6-1.6-5.6-1.9-8.8-1zM21.5 5.2c-3.2-.9-6.2-.6-8.8 1.1v13.2c2.6-1.6 5.6-1.9 8.8-1z"/></svg>',
    appleF: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 7.8c-1.7-1.5-4.6-1.6-6.2.5-1.8 2.2-1.3 5.9.4 8.4 1.1 1.7 2.5 3.1 3.9 3.1 1 0 1.3-.5 1.9-.5s.9.5 1.9.5c1.4 0 2.8-1.4 3.9-3.1 1.7-2.5 2.2-6.2.4-8.4-1.6-2.1-4.5-2-6.2-.5z"/><path d="M12 7.8c0-2.1 1-3.6 2.8-4.3" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    cal: S('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.4h.01M12 17.4h.01" stroke-width="2.4"/>'),
    check: S('<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m8 12.2 2.8 2.8 5.2-5.6" stroke="#fff" stroke-width="2.2"/>'),
    clock: S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 1.8"/>'),
    caret: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 9h14l-7 8z"/></svg>',
    chev: S('<path d="m6 9 6 6 6-6"/>')
  };
  var BRAND = '<svg viewBox="0 0 64 36" fill="none" aria-hidden="true"><g fill="#DF8B2D"><rect x="2" y="11" width="6" height="14" rx="2.5"/><rect x="9.5" y="5" width="7" height="26" rx="3"/><rect x="47.5" y="5" width="7" height="26" rx="3"/><rect x="56" y="11" width="6" height="14" rx="2.5"/><rect x="17" y="16" width="30" height="4.4" rx="2.2"/></g></svg>';

  /* ---------- مساعدات بيانات ---------- */
  var DAY_NAMES = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var clients = function () { return Array.isArray(rd('csh_clients_v1', [])) ? rd('csh_clients_v1', []) : []; };
  var logs = function () { var l = rd('csh_logs_v1', []); return Array.isArray(l) ? l : []; };
  var programs = function () { var p = rd('coachShshtawyPrograms', []); return Array.isArray(p) ? p : []; };
  var initials = function (n) { var w = String(n || '؟').trim().split(/\s+/).filter(Boolean); return ((w[0] || '؟')[0] + (w[1] ? w[1][0] : '')).toUpperCase(); };
  var daysBetween = function (a, b) { return Math.floor((new Date(a + 'T00:00:00') - new Date(b + 'T00:00:00')) / 86400000); };
  var memState = function (c) { try { return typeof membershipState === 'function' ? membershipState(c) : { cls: '', left: null }; } catch (e) { return { cls: '', left: null }; } };
  var createdMs = function (c) {
    var m = /^cl_(\d{10,})/.exec(String(c.id || ''));
    if (m) return Number(m[1]);
    var v = c.created || c.createdAt || c.joined; var t = v ? new Date(v).getTime() : 0; return isNaN(t) ? 0 : t;
  };

  /* ---------- حساب كل الأرقام ---------- */
  function compute() {
    var cl = clients(), lg = logs(), pr = programs(), now = new Date(), today = iso(now);
    var pain = rd('csh_pain_v1', []); if (!Array.isArray(pain)) pain = [];
    var diets = rd('csh_diets_v1', {}) || {};
    var nutri = cl.filter(function (c) { var d = diets[c.id]; return d && Array.isArray(d.meals) && d.meals.some(function (m) { return m && m.items && m.items.length; }); }).length;
    var cut14 = iso(new Date(now.getTime() - 14 * 86400000));
    var activeIds = {}; lg.forEach(function (l) { if (l.clientId && l.date && l.date >= cut14) activeIds[l.clientId] = 1; });
    var active = cl.filter(function (c) { return activeIds[c.id]; }).length;
    var wk = now.getTime() - 7 * 86400000;
    var fresh = cl.filter(function (c) { return createdMs(c) > wk; }).length;

    /* المتابعات: ألم مبلّغ عنه + اشتراكات + متدربين غايبين */
    var items = [];
    pain.forEach(function (p) {
      var c = cl.find(function (z) { return z.id === p.clientId; });
      var gap = p.date ? daysBetween(today, String(p.date).slice(0, 10)) : 0; if (isNaN(gap)) gap = 0;
      items.push({ pri: p.done ? 9 : 0, id: p.clientId, name: c ? c.name : 'متدرب', when: gap > 0 ? 'منذ ' + N(gap) + ' يوم' : (gap < 0 ? 'بعد ' + N(Math.abs(gap)) + ' يوم' : 'النهارده'), why: 'ألم' + (p.exercise ? ' في ' + p.exercise : ''), done: !!p.done, overdue: gap > 0 && !p.done, badge: gap > 0 ? 'متأخرة' : 'بلاغ جديد', severity: gap > 0 ? 'danger' : 'warn', kind: 'profile' });
    });
    cl.forEach(function (c) {
      var s = memState(c);
      if (s.cls === 'expired' || s.cls === 'soon') {
        items.push({ pri: s.cls === 'expired' ? 1 : 2, id: c.id, name: c.name, when: s.left == null ? '' : (s.left < 0 ? 'منذ ' + N(Math.abs(s.left)) + ' يوم' : (s.left === 0 ? 'ينتهي النهارده' : 'بعد ' + N(s.left) + ' يوم')), why: s.cls === 'expired' ? 'الاشتراك منتهي' : 'الاشتراك قرب ينتهي', done: false, overdue: s.cls === 'expired', badge: s.cls === 'expired' ? 'منتهي' : 'قريب', severity: s.cls === 'expired' ? 'danger' : 'warn', kind: 'mem' });
      }
    });
    var last = {}; lg.forEach(function (l) { if (l.clientId && l.date && (!last[l.clientId] || l.date > last[l.clientId])) last[l.clientId] = l.date; });
    cl.forEach(function (c) {
      if (!last[c.id]) return; var gap = daysBetween(today, last[c.id]);
      if (gap > 5) items.push({ pri: 3, id: c.id, name: c.name, when: 'منذ ' + N(gap) + ' يوم', why: 'غايب عن تسجيل الأداء', done: false, overdue: true, badge: 'متأخرة', severity: 'danger', kind: 'profile', gap: gap });
    });
    items.sort(function (a, b) { return a.pri - b.pri || (b.gap || 0) - (a.gap || 0); });
    var open = items.filter(function (i) { return !i.done; }).length;
    var schedule = rd('csh_schedule_v1', []); if (!Array.isArray(schedule)) schedule = [];
    var dayName = DAY_NAMES[(now.getDay() + 1) % 7];
    var todaySchedule = schedule.filter(function (x) { return x.day === dayName; }).map(function (x) {
      var c = cl.find(function (z) { return z.id === x.clientId; });
      var p = pr.find(function (z) { return String(z.id) === String(x.programId); });
      return { id: x.clientId, programId: x.programId, name: c ? c.name : 'متدرب غير موجود', program: p ? p.name : 'برنامج تدريبي' };
    });
    var overdue = items.filter(function (i) { return i.overdue && !i.done && i.kind !== 'mem'; }).length;
    var membershipAlerts = items.filter(function (i) { return i.kind === 'mem' && !i.done; }).length;
    return { clients: cl.length, plans: pr.length, scheduleCount: schedule.length, nutri: nutri, follow: open, overdue: overdue, membershipAlerts: membershipAlerts, active: active, fresh: fresh, items: items, today: todaySchedule, logs: lg, now: now };
  }

  /* ---------- الرسم البياني ---------- */
  function weekSeries(lg, now, weeksBack) {
    var off = (now.getDay() + 1) % 7; /* السبت = 0 */
    var start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(now.getDate() - off - weeksBack * 7);
    var out = [], todayKey = iso(now);
    for (var i = 0; i < 7; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i); var k = iso(d);
      var v = lg.filter(function (l) { return l.date === k; }).length;
      out.push({ name: DAY_NAMES[i], v: v, future: k > todayKey, key: k });
    }
    return out;
  }
  function niceTop(max) {
    var steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
    for (var i = 0; i < steps.length; i++) { if (Math.ceil(Math.max(max, 1) / steps[i]) <= 4) { var st = steps[i]; return { step: st, top: st * Math.max(2, Math.ceil(max / st)) }; } }
    return { step: 1000, top: Math.ceil(max / 1000) * 1000 };
  }
  function chartSvg(series) {
    var W = 360, H = 200, pl = 30, pr = 14, pt = 12, pb = 30, iw = W - pl - pr, ih = H - pt - pb;
    var max = Math.max.apply(null, series.map(function (s) { return s.v; }).concat([0]));
    var nt = niceTop(max), y = function (v) { return pt + ih - (v / nt.top) * ih; };
    var x = function (i) { return W - pr - 6 - i * ((iw - 12) / 6); }; /* السبت يمين → الجمعة شمال */
    var g = '', t;
    for (t = 0; t <= nt.top; t += nt.step) g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t) + '" y2="' + y(t) + '" class="ch-grid"/><text x="' + (pl - 7) + '" y="' + (y(t) + 4) + '" text-anchor="end" class="ch-tick">' + t + '</text>';
    var pts = series.map(function (s, i) { return s.future ? null : [x(i), y(s.v), s]; }).filter(Boolean);
    series.forEach(function (s, i) { g += '<line x1="' + x(i) + '" x2="' + x(i) + '" y1="' + pt + '" y2="' + (pt + ih) + '" class="ch-grid v"/><text x="' + x(i) + '" y="' + (H - 9) + '" text-anchor="middle" class="ch-day">' + s.name + '</text>'; });
    var d = '', area = '';
    if (pts.length) {
      d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
      area = d + ' L' + pts[pts.length - 1][0].toFixed(1) + ',' + (pt + ih) + ' L' + pts[0][0].toFixed(1) + ',' + (pt + ih) + ' Z';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="ch-svg" role="img" aria-label="نشاط الأسبوع"><defs><linearGradient id="chFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E39636" stop-opacity=".42"/><stop offset="1" stop-color="#E39636" stop-opacity="0"/></linearGradient></defs>' + g +
      (area ? '<path d="' + area + '" fill="url(#chFill)"/><path d="' + d + '" class="ch-line"/>' : '') +
      pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.6" class="ch-dot"><title>' + p[2].name + ': ' + N(p[2].v) + ' تسجيل</title></circle>'; }).join('') + '</svg>';
  }

  /* ---------- بناء الصفحة ---------- */
  var RANGE = 0;
  function build() {
    var host = $('page-home'); if (!host || $('chHome')) return;
    var sec = document.createElement('section'); sec.id = 'chHome';
    sec.innerHTML =
      '<div class="ch-hero" id="chHero"><div class="ch-hero-txt"><div class="ch-hi">أهلاً بك في</div><div class="ch-brand">COACH SHSHTAWI</div><i class="ch-swoosh"></i><div class="ch-date">' + IC.cal + '<span id="chDate"></span></div></div></div>' +
      '<section class="ch-start" id="chStart" aria-labelledby="chStartTitle"><div class="ch-start-copy"><span class="ch-start-step">ابدأ من هنا</span><h2 id="chStartTitle">خطة تجهيز لوحة المدرب</h2><p>كمّل الخطوات بالترتيب، وهتختفي القائمة تلقائيًا بعد تسجيل أول حصة.</p></div><div class="ch-onboarding-steps" id="chOnboardingSteps"></div></section>' +
      '<div class="ch-kpis" id="chKpis">' +
      kpi('clients', IC.users, 'المتدربين', 'chK_clients') + kpi('plans', IC.dumbbell, 'الخطط', 'chK_plans') +
      kpi('follow', IC.calcheck, 'محتاجين متابعة', 'chK_follow') + kpi('active', IC.users, 'النشطين', 'chK_active') + '</div>' +
      '<div class="ch-alert-strip" id="chAlertStrip" aria-label="تنبيهات المدرب"></div>' +
      '<details class="ch-more-kpis" id="chMoreKpis"><summary>مؤشرات إضافية</summary><div class="ch-more-kpis-grid">' +
      kpi('nutri', IC.apple, 'خطط التغذية', 'chK_nutri') + kpi('fresh', IC.star, 'متدربين جدد', 'chK_fresh') + '</div></details>' +
      '<div class="ch-card" id="chToday"><div class="ch-card-h"><div><h3><span class="ch-ico">' + IC.cal + '</span>حصص اليوم</h3><p>حسب جدول التدريب الأسبوعي</p></div><button type="button" data-chgo="schedule">فتح الجدول ↗</button></div><div id="chTodayList"></div></div>' +
      '<div class="ch-card" id="chFollow"><div class="ch-card-h"><h3><span class="ch-ico">' + IC.history + '</span>متابعات تحتاج انتباه</h3></div><div id="chFollowList"></div></div>' +
      '<div class="ch-card ch-quick-card" id="chQuick"><div class="ch-card-h"><h3><span class="ch-ico">' + IC.bolt + '</span>اختصارات سريعة</h3></div><div class="ch-quick">' +
      qk("go('clients');setTimeout(function(){var i=document.getElementById('clientName');if(i)i.focus()},120)", IC.userplus, 'إضافة متدرب') + qk("go('builder')", IC.dumbbell.replace('stroke-width="1.9"', 'stroke-width="2.4"'), 'إنشاء برنامج') +
      qk("go('library')", IC.book, 'مكتبة التمارين') + qk("go('nutrition')", IC.appleF, 'خطة غذائية') + '</div></div>' +
      '<div class="ch-card"><div class="ch-card-h"><h3><span class="ch-ico">' + IC.bars + '</span>نشاط الأسبوع</h3><label class="ch-sel"><select id="chRange" aria-label="الفترة"><option value="0">هذا الأسبوع</option><option value="1">الأسبوع الماضي</option></select><span class="ch-sel-i">' + IC.chev + '</span></label></div><div id="chChart"></div></div>';
    host.insertBefore(sec, host.firstChild);
    try { new MutationObserver(function () { if (host.firstChild !== sec) host.insertBefore(sec, host.firstChild); }).observe(host, { childList: true }); } catch (e) { }
    sec.addEventListener('click', function (e) {
      var log = e.target.closest('[data-chlog]'); if (log) { startTrainingLog(log.dataset.chlog, log.dataset.chprogram); return; }
      var step = e.target.closest('[data-chstep]'); if (step) { runOnboardingStep(step.dataset.chstep); return; }
      var alert = e.target.closest('[data-chalert]'); if (alert) { openAlert(alert.dataset.chalert); return; }
      var k = e.target.closest('[data-chgo]'); if (k) { try { go(k.dataset.chgo); } catch (x) { } return; }
      var r = e.target.closest('[data-chrow]'); if (r) { var id = r.dataset.chid; try { r.dataset.chrow === 'mem' ? openMembership(id) : openClientProfile(id); } catch (x) { } }
    });
    $('chRange').addEventListener('change', function () { RANGE = Number(this.value) || 0; paint(); });
  }
  function kpi(go, icon, label, id) { return '<button type="button" class="ch-kpi" data-chgo="' + ({ clients: 'clients', plans: 'saved', nutri: 'nutrition', follow: 'membership', active: 'progress', fresh: 'clients' })[go] + '"><span class="ch-kpi-i">' + icon + '</span><small>' + label + '</small><strong id="' + id + '">0</strong></button>'; }
  function qk(onclick, icon, label) { return '<button type="button" class="ch-q" onclick="' + esc(onclick) + '"><span>' + icon + '</span><b>' + label + '</b></button>'; }

  function firstClientAndProgram() {
    var c = clients()[0] || null, all = programs(), p = null;
    if (c) p = all.find(function (x) { return String(x.clientId || '') === String(c.id); }) || all.find(function (x) { return !x.clientId; }) || all[0] || null;
    else p = all[0] || null;
    return { client: c, program: p };
  }
  function startTrainingLog(clientId, programId) {
    try { go('progress'); } catch (e) { return; }
    var clientSelect = $('logClient');
    if (clientSelect && clientId != null) { clientSelect.value = String(clientId); clientSelect.dispatchEvent(new Event('change', { bubbles: true })); }
    var plan = programs().find(function (p) { return programId != null && String(p.id) === String(programId); }) || null;
    var exerciseSelect = $('logExercise');
    if (plan && exerciseSelect && Array.isArray(plan.items) && plan.items.length) {
      var allowed = {}; plan.items.forEach(function (it) { allowed[String(it.id)] = true; });
      Array.prototype.slice.call(exerciseSelect.options).forEach(function (o) { if (o.value && !allowed[String(o.value)]) o.remove(); });
      var first = Array.prototype.slice.call(exerciseSelect.options).find(function (o) { return !!o.value; });
      if (first) exerciseSelect.value = first.value;
    }
    var date = $('logDate');
    if (date) { try { date.value = typeof cairoToday === 'function' ? cairoToday() : iso(new Date()); } catch (e) { date.value = iso(new Date()); } }
    if (exerciseSelect && exerciseSelect.parentNode) {
      var hint = $('chLogProgramHint');
      if (!hint) { hint = document.createElement('small'); hint.id = 'chLogProgramHint'; hint.className = 'ch-log-program-hint'; exerciseSelect.parentNode.appendChild(hint); }
      var c = clients().find(function (x) { return String(x.id) === String(clientId); });
      hint.textContent = plan ? 'المتدرب: ' + (c ? c.name : '') + ' • البرنامج: ' + plan.name + ' — التمرين محدد من الخطة' : (c ? 'تم تجهيز تسجيل الحصة للمتدرب: ' + c.name : 'تم تجهيز تاريخ اليوم؛ اختار المتدرب والتمرين.');
    }
  }
  function runOnboardingStep(step) {
    var pair = firstClientAndProgram(), c = pair.client, p = pair.program;
    if (step === 'clients') { go('clients'); setTimeout(function () { var i = $('clientName'); if (i) i.focus(); }, 120); return; }
    if (step === 'program') { if (!c) { runOnboardingStep('clients'); return; } go('builder'); if ($('builderClient')) $('builderClient').value = c.id; return; }
    if (step === 'schedule') {
      if (!c || !p) { go(!c ? 'clients' : 'builder'); return; }
      go('schedule'); if ($('scheduleClient')) { $('scheduleClient').value = c.id; if (typeof renderSchedulePrograms === 'function') renderSchedulePrograms(); }
      if ($('scheduleProgram')) $('scheduleProgram').value = p.id;
      if ($('scheduleDay')) $('scheduleDay').value = DAY_NAMES[(new Date().getDay() + 1) % 7];
      return;
    }
    if (step === 'log') { if (!c) { runOnboardingStep('clients'); return; } startTrainingLog(c.id, p && p.id); }
  }
  function openAlert(kind) {
    if (kind === 'membership') { try { go('membership'); } catch (e) { } return; }
    if (kind === 'today' && !compute().today.length) { try { go('schedule'); } catch (e) { } return; }
    var target = kind === 'today' ? $('chToday') : $('chFollow');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function adopt() {
    var host = $('page-home'), sec = $('chHome'); if (!host || !sec) return;
    var after = sec;
    ['cshDailyContent', 'cshPushCard'].forEach(function (id) { var e = $(id); if (e && e.parentNode !== host) host.insertBefore(e, after.nextSibling); if (e && e.parentNode === host) after = e; });
  }
  function paint() {
    try {
      build(); adopt(); var D = compute();
      var set = function (id, v) { var e = $(id); if (e) e.textContent = N(v); };
      var metrics = { chK_clients: D.clients, chK_plans: D.plans, chK_nutri: D.nutri, chK_follow: D.follow, chK_active: D.active, chK_fresh: D.fresh };
      Object.keys(metrics).forEach(function (id) { set(id, metrics[id]); var e = $(id); var card = e && e.closest('.ch-kpi'); if (card) card.hidden = Number(metrics[id]) === 0; });
      var coreKpis = $('chKpis'); if (coreKpis) coreKpis.hidden = [D.clients, D.plans, D.follow, D.active].every(function (v) { return Number(v) === 0; });
      var moreKpis = $('chMoreKpis'); if (moreKpis) moreKpis.hidden = Number(D.nutri) === 0 && Number(D.fresh) === 0;
      var steps = [
        { key: 'clients', done: D.clients > 0, ready: true, title: 'أضف أول متدرب', detail: 'ابدأ بإنشاء ملف للمتدرب.' },
        { key: 'program', done: D.plans > 0, ready: D.clients > 0, title: 'أنشئ برنامجًا تدريبيًا', detail: 'اربط الخطة بأحد المتدربين.' },
        { key: 'schedule', done: D.scheduleCount > 0, ready: D.clients > 0 && D.plans > 0, title: 'حدّد الحصص في الجدول', detail: 'اختَر المتدرب والبرنامج واليوم.' },
        { key: 'log', done: D.logs.length > 0, ready: D.clients > 0, title: 'سجّل أول حصة', detail: 'ابدأ تسجيل الأداء من هنا.' }
      ];
      var start = $('chStart'), stepHost = $('chOnboardingSteps');
      if (start) start.hidden = steps.every(function (s) { return s.done; });
      if (stepHost) stepHost.innerHTML = steps.map(function (s, i) {
        return '<button type="button" class="ch-onboarding-step' + (s.done ? ' is-done' : '') + '" data-chstep="' + s.key + '"' + (!s.ready && !s.done ? ' disabled' : '') + '><span class="ch-step-status">' + (s.done ? IC.check : '<b>' + (i + 1) + '</b>') + '</span><span class="ch-step-copy"><b>' + s.title + '</b><small>' + (s.done ? 'تمت' : s.detail) + '</small></span><span class="ch-step-cta">' + (s.done ? 'مكتمل' : 'ابدأ ←') + '</span></button>';
      }).join('');
      var quick = $('chQuick'); if (quick) quick.hidden = D.clients === 0;
      var todayCard = $('chToday'); if (todayCard) todayCard.hidden = D.clients === 0 && D.today.length === 0;
      var alertHost = $('chAlertStrip'); if (alertHost) {
        var alertTiles = [
          { key: 'follow', count: D.overdue, title: 'متابعات متأخرة', detail: D.overdue ? 'تحتاج مراجعة' : 'مفيش تأخير', icon: IC.history, state: D.overdue ? 'is-warn' : 'is-clear' },
          { key: 'today', count: D.today.length, title: 'حصص اليوم', detail: D.today.length ? 'جاهزة للتسجيل' : 'مفيش حصص مجدولة', icon: IC.cal, state: D.today.length ? 'is-today' : 'is-clear' },
          { key: 'membership', count: D.membershipAlerts, title: 'اشتراكات تحتاج إجراء', detail: D.membershipAlerts ? 'منتهية أو قربت تخلص' : 'كل الاشتراكات محدثة', icon: IC.calcheck, state: D.membershipAlerts ? 'is-warn' : 'is-clear' }
        ];
        alertHost.innerHTML = alertTiles.map(function (a) { return '<button type="button" class="ch-alert-tile ' + a.state + '" data-chalert="' + a.key + '"><span class="ch-alert-icon">' + a.icon + '</span><span class="ch-alert-copy"><b>' + N(a.count) + '</b><small>' + a.title + '</small><em>' + a.detail + '</em></span><span class="ch-alert-arrow" aria-hidden="true">←</span></button>'; }).join('');
      }
      var dt = $('chDate'); if (dt) { try { dt.textContent = D.now.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }); } catch (e) { dt.textContent = D.now.toLocaleDateString('ar-EG'); } }
      var ch = $('chChart'); if (ch) {
        var ser = weekSeries(D.logs, D.now, RANGE);
        var hasActivity = ser.some(function (day) { return day.v > 0; });
        ch.innerHTML = hasActivity ? chartSvg(ser) : '<div class="ch-chart-empty"><span class="ch-chart-empty-icon">' + IC.bars + '</span><div><b>لسه مفيش نشاط مسجّل للفترة دي</b><p>بعد تسجيل أول حصة هيظهر نشاط المتدربين هنا.</p></div><button type="button" data-chstep="log">سجّل أول حصة</button></div>';
      }
      var fl = $('chFollowList'); if (fl) {
        var rows = D.items.slice(0, 3);
        fl.innerHTML = rows.length ? rows.map(function (r) {
          return '<div class="ch-row" role="button" tabindex="0" data-chrow="' + r.kind + '" data-chid="' + esc(r.id) + '"><span class="ch-av">' + esc(initials(r.name)) + '</span><div class="ch-row-m"><b>' + esc(r.name) + '</b><small>' + esc(r.why) + (r.when ? ' • ' + esc(r.when) : '') + '</small></div>' +
            (r.done ? '<span class="ch-chip done">تم الرد ' + IC.check + '</span>' : '<span class="ch-chip ' + esc(r.severity || '') + '">' + esc(r.badge || 'قيد المتابعة') + ' ' + IC.clock + '</span>') + '</div>';
        }).join('') : '<p class="ch-empty">' + (D.clients ? 'كله تمام — مفيش متابعات مطلوبة دلوقتي.' : 'ضيف أول متدرب عشان تبدأ المتابعة هنا.') + '</p>';
      }
      var tl = $('chTodayList'); if (tl) {
        tl.innerHTML = D.today.length ? D.today.map(function (r) {
          return '<div class="ch-today-row"><button type="button" class="ch-today-person" data-chrow="client" data-chid="' + esc(r.id) + '"><span class="ch-today-av">' + esc(initials(r.name)) + '</span><span class="ch-today-copy"><b>' + esc(r.name) + '</b><small>' + esc(r.program) + '</small></span></button><button type="button" class="ch-today-log" data-chlog="' + esc(r.id) + '" data-chprogram="' + esc(r.programId) + '">تسجيل الحصة</button></div>';
        }).join('') : '<div class="ch-today-empty"><span>مفيش حصص مجدولة النهارده.</span><button type="button" data-chgo="schedule">أضف حصة للجدول</button></div>';
      }
      var bd = $('chBellN'); if (bd) { bd.textContent = D.follow > 99 ? '99+' : String(D.follow); bd.hidden = !D.follow; }
    } catch (e) { try { console.error('home-v3', e); } catch (_) { } }
  }

  /* ---------- الهيدر: جرس + شعار ---------- */
  function header() {
    var top = document.querySelector('header.top-v3'); if (!top || $('chBell')) return;
    var w = top.querySelector('.wordmark b'); if (w) w.innerHTML = 'COACH<br>SHSHTAWI';
    var lg = top.querySelector('.logo-svg'); if (lg) { var s = document.createElement('span'); s.className = 'ch-logo'; s.innerHTML = BRAND; lg.parentNode.replaceChild(s, lg); }
    var b = document.createElement('button'); b.type = 'button'; b.id = 'chBell'; b.className = 'ch-bell'; b.setAttribute('aria-label', 'التنبيهات');
    b.innerHTML = IC.bell + '<em id="chBellN" hidden>0</em>';
    b.addEventListener('click', function () { try { go('home'); } catch (e) { } setTimeout(function () { var f = $('chFollow'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 160); });
    var tools = top.querySelector('span[style*="order:5"]'); top.insertBefore(b, tools || null);
    var chev = top.querySelector('.coach-chev'); if (chev) chev.innerHTML = IC.caret;
  }

  /* ---------- قائمة "المزيد": زراير الثيم واللغة ---------- */
  function sheetTools() {
    var panel = document.querySelector('#moreSheet .more-panel'); if (!panel || panel.querySelector('.ch-sheet-tools')) return !!panel;
    var d = document.createElement('div'); d.className = 'ch-sheet-tools';
    d.innerHTML = '<button type="button" data-chp="thm">☀️ / 🌙 الوضع الليلي والنهاري</button><button type="button" data-chp="lng">EN / ع لغة أسماء التمارين</button>';
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-chp]'); if (!b) return; var o = $(b.dataset.chp); if (o) o.click(); });
    panel.appendChild(d); return true;
  }

  function boot() {
    header(); paint(); sheetTools();
    var tries = 0, iv = setInterval(function () { if (sheetTools() || ++tries > 30) clearInterval(iv); }, 200);
    var o = window.renderHomeDashboard;
    window.renderHomeDashboard = function () { var r = typeof o === 'function' ? o.apply(this, arguments) : undefined; paint(); return r; };
    window.addEventListener('storage', paint);
    setInterval(function () { if (!document.hidden) paint(); }, 60000);
    document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('ch-row')) { e.preventDefault(); e.target.click(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else boot();
})();
