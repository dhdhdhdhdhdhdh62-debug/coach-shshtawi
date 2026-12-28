/* الغياب: مين بقاله كام يوم ما تدربش على حسب برنامجه هو، مع خطوة واحدة لكل واحد
   بيقرا من نفس المفاتيح الموجودة: csh_logs_v1، csh_attendance_v1، csh_online_links_v1،
   coachShshtawyPrograms، وبيشارك كاش السحابة بتاع csh-needs-me.js (csh_needs_lastseen_v1) */
(function () {
  var SNOOZE = 'csh_absent_snooze_v1', RKEY = 'csh_needs_lastseen_v1', CAD = 'csh_absent_cad_v1';
  var SNOOZE_DAYS = 7;
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
  function days(d) { var t = new Date(d + 'T12:00:00'), n = new Date(); n.setHours(12, 0, 0, 0); return Math.round((n - t) / 864e5) }
  function nAr(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d] }) }
  function today() { var n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0') }

  /* العتبة على حسب أيام البرنامج في الأسبوع */
  function threshold(per) {
    per = Number(per) || 3;
    if (per >= 6) return 3;
    if (per === 5) return 4;
    if (per === 4) return 5;
    if (per === 3) return 6;
    return 7;
  }

  /* عدد أيام البرنامج: الرابط المحلي، وبعده نسخة السحابة، وبعده برنامج محفوظ، وبعده ٣ */
  function cadence(cid) {
    var links = get('csh_online_links_v1', {}), l = links[cid];
    if (l && Number(l.days) > 0) return Number(l.days);
    var cad = get(CAD, {});
    if (Number(cad[cid]) > 0) return Number(cad[cid]);
    var progs = get('coachShshtawyPrograms', []) || [];
    var p = progs.filter(function (x) { return x && x.clientId === cid && x.days && x.days.length }).sort(function (a, b) { return (Number(b.updated) || 0) - (Number(a.updated) || 0) })[0];
    if (p) return p.days.length;
    return 3;
  }

  function programName(cid) {
    var links = get('csh_online_links_v1', {}), l = links[cid];
    if (l && l.program) return String(l.program);
    var progs = get('coachShshtawyPrograms', []) || [];
    var p = progs.filter(function (x) { return x && x.clientId === cid && x.name }).sort(function (a, b) { return (Number(b.updated) || 0) - (Number(a.updated) || 0) })[0];
    return p ? String(p.name) : '';
  }

  /* أحدث إشارة تدريب: سجل محلي، أو حضور يدوي «حاضر»، أو أحدث تاريخ من سحابة المتدرب */
  function lastSession(cid) {
    var best = '', logs = get('csh_logs_v1', []) || [];
    logs.forEach(function (l) { if (l && l.clientId === cid && l.date && String(l.date) > best) best = String(l.date) });
    var att = get('csh_attendance_v1', []) || [];
    att.forEach(function (a) { if (a && a.clientId === cid && a.status === 'حاضر' && a.date && String(a.date) > best) best = String(a.date) });
    var rem = get(RKEY, {})[cid];
    if (rem && String(rem) > best) best = String(rem);
    return best;
  }

  /* حصص آخر ٤ أسابيع */
  function recent(cid) {
    var logs = get('csh_logs_v1', []) || [], seen = {}, n = 0;
    logs.forEach(function (l) {
      if (!l || l.clientId !== cid || !l.date) return;
      var d = String(l.date); if (days(d) > 28 || days(d) < 0) return;
      if (!seen[d]) { seen[d] = 1; n++ }
    });
    return n;
  }

  function list() {
    var cl = get('csh_clients_v1', []) || [], sn = get(SNOOZE, {}), out = [], now = Date.now();
    cl.forEach(function (c) {
      if (!c || !c.id) return;
      var s = sn[c.id];
      if (s && now - Number(s) < SNOOZE_DAYS * 864e5) return;
      var last = lastSession(c.id);
      if (!last) return;
      var d = days(last); if (d < 0) d = 0;
      var per = cadence(c.id), th = threshold(per);
      if (d < th) return;
      out.push({
        id: c.id, name: c.name || 'متدرب', last: last, days: d, per: per, th: th,
        risk: d >= th + 7, prog: programName(c.id),
        done: recent(c.id), plan: per * 4
      });
    });
    return out.sort(function (a, b) { return b.days - a.days });
  }

  /* شارة عدد على تبويب المتدربين: العدد اللي محتاج انتباه + الغايبين */
  function badge(){
    try{
      var nav=document.querySelector('.nav button[data-page="clients"],.nav button[data-door="clients"]');
      if(!nav)return;
      var tot=Number(window.cshNeedsCount)||0;
      if(!tot)tot=Number(window.cshAbsentCount)||0;
      if(tot>0){nav.classList.add('csh-dot');nav.setAttribute('data-cnt',String(tot>99?'99+':tot))}
      else{nav.classList.remove('csh-dot');nav.removeAttribute('data-cnt')}
    }catch(e){}
  }
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
  function phone(cid) { try { return window.phoneOfClient ? window.phoneOfClient(cid) : '' } catch (e) { return '' } }
  function fmtDate(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' }) } catch (e) { return d } }

  function waText(r) {
    var s = 'أهلاً ' + r.name + ' 👋 ';
    if (r.days >= 1) s += 'بقالك ' + r.days + ' يوم ما تدربتش';
    if (r.prog) s += ' على برنامج «' + r.prog + '»';
    s += '. تحب نرجع نكمل الأسبوع ده؟';
    return s;
  }

  var sig = '', open = false, lastN = -1;
  function render(force) {
    var home = document.getElementById('page-home'); if (!home) return;
    var rows = list(), s = JSON.stringify(rows) + open;
    var box = document.getElementById('cshAbsent');
    if (!force && box && s === sig) { return }
    sig = s;
    if (!box) {
      box = el('article', 'home-panel'); box.id = 'cshAbsent';
      var ref = home.querySelector('.home-priority');
      if (ref) ref.parentNode.insertBefore(box, ref); else home.appendChild(box);
    }
    box.textContent = '';
    var head = el('div', 'ab-head');
    head.appendChild(el('h3', '', rows.length ? 'غايبين (' + nAr(rows.length) + ')' : 'مفيش حد غايب 👌'));
    if (rows.length) {
      var tg = el('button', 'ab-more', open ? 'أقل' : 'الكل'); tg.type = 'button';
      tg.onclick = function () { open = !open; render(true) };
      head.appendChild(tg);
    }
    box.appendChild(head);
    if (!rows.length) {
      box.appendChild(el('p', 'ab-empty', 'كل المتدربين بيدربوا في ميعادهم على حسب برنامجهم.'));
    }
    var show = open ? rows : rows.slice(0, 4);
    show.forEach(function (r) {
      var row = el('div', 'ab-row' + (r.risk ? ' ab-risk' : ''));
      var main = el('button', 'ab-who'); main.type = 'button';
      var t1 = el('b', '', r.name);
      if (r.risk) t1.appendChild(el('i', 'ab-tag', 'خطر'));
      main.appendChild(t1);
      main.appendChild(el('small', '', 'غايب بقاله ' + nAr(r.days) + ' يوم — آخر حصة ' + fmtDate(r.last)));
      var sub = nAr(r.per) + ' أيام/أسبوع' + (r.prog ? ' • ' + r.prog : '') + ' • ' + nAr(r.done) + ' من ' + nAr(r.plan) + ' حصة في ٤ أسابيع';
      main.appendChild(el('small', 'ab-sub', sub));
      main.onclick = function () { try { window.openClientProfile && window.openClientProfile(r.id) } catch (e) { } };
      row.appendChild(main);
      var acts = el('div', 'ab-acts');
      var ph = phone(r.id);
      if (ph) {
        var wa = el('button', 'ab-btn ab-wa', 'واتساب'); wa.type = 'button';
        wa.onclick = function () {
          var u = 'https://wa.me/' + ph + '?text=' + encodeURIComponent(waText(r));
          try { window.open(u, '_blank', 'noopener') } catch (e) { location.href = u }
        };
        acts.appendChild(wa);
      }
      var pf = el('button', 'ab-btn', 'الملف'); pf.type = 'button';
      pf.onclick = function () { try { window.openClientProfile && window.openClientProfile(r.id) } catch (e) { } };
      acts.appendChild(pf);
      var sn = el('button', 'ab-btn ab-snooze', 'شوفه بكرة'); sn.type = 'button';
      sn.onclick = function () {
        var m = get(SNOOZE, {}); m[r.id] = Date.now(); put(SNOOZE, m); render(true);
        try { window.cshToast ? window.cshToast('هنفكرك بيه بعد ٧ أيام') : null } catch (e) { }
      };
      acts.appendChild(sn);
      row.appendChild(acts);
      box.appendChild(row);
    });
    window.cshAbsentCount = rows.length;
    badge();
    try { window.onlineTop && window.onlineTop() } catch (e) { }
    if (rows.length !== lastN) {
      lastN = rows.length;
      try { window.dispatchEvent(new CustomEvent('csh:absent-changed', { detail: rows.length })) } catch (e) { }
    }
  }

  /* أحدث تاريخ من سحابة المتدرب: نفس منطق csh-needs-me.js ونفس الكاش، ومرة كل ١٠ دقايق */
  /* نفس مؤقّت csh-needs-me.js بالظبط: مسحة واحدة كل ٣ ساعات تكفي الكارتين،
     والمؤقّت محفوظ في المتصفح فإعادة فتح الصفحة مش بتعمل قراءات لكل متدرب. */
  var RAT = 'csh_needs_pull_at_v1';
  var remote = get(RKEY, {}), rAt = Number(get(RAT, 0)) || 0, rBusy = false, WIN = 3 * 36e5;
  async function pullRemote() {
    rAt = Math.max(rAt, Number(get(RAT, 0)) || 0);   /* حد سحب قبلي؟ يبقى مش محتاج */
    if (rBusy || Date.now() - rAt < WIN) return;
    var links = get('csh_online_links_v1', {});
    var ids = Object.keys(links).filter(function (k) { return links[k] && links[k].tid });
    if (!ids.length) return;
    /* قفل قبل السحب زي csh-needs-me.js بالظبط: واحد بس فيهم بيسحب */
    rAt = Date.now(); try { localStorage.setItem(RAT, String(rAt)) } catch (e) { }
    rBusy = true; var failed = false;
    try {
      var A = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
      var Fs = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
      var cfg = window.FIREBASE_CONFIG || window.firebaseConfig;
      if (!cfg) { failed = true; return; }
      var app = A.getApps().length ? A.getApps()[0] : A.initializeApp(cfg);
      var db = (typeof window.cshDb === 'function') ? window.cshDb(Fs, app) : Fs.getFirestore(app);
      var changed = false, cad = get(CAD, {});
      for (var i = 0; i < ids.length; i++) {
        var cid = ids[i], tid = links[cid].tid;
        try {
          var snap = await Fs.getDocs(Fs.query(Fs.collection(db, 'trainees', tid, 'logs'), Fs.orderBy('date', 'desc'), Fs.limit(1)));
          if (snap && !snap.empty) {
            var d = snap.docs[0].data(), dt = String((d && d.date) || '');
            if (dt && remote[cid] !== dt) { remote[cid] = dt; changed = true }
          }
        } catch (e) { if (/permission|insufficient/i.test(String((e && (e.code || e.message)) || ''))) break }
        /* عدد أيام البرنامج من السحابة لما الرابط المحلي ما عندوش رقم */
        if (!(Number(links[cid].days) > 0) && !(Number(cad[cid]) > 0)) {
          try {
            var ts = await Fs.getDoc(Fs.doc(db, 'trainees', tid));
            var pd = ts && ts.exists() ? ts.data().program : null;
            var n = pd && pd.days && pd.days.length;
            if (n) { cad[cid] = n; changed = true }
          } catch (e) { if (/permission|insufficient/i.test(String((e && (e.code || e.message)) || ''))) break }
        }
      }
      if (changed) { put(RKEY, remote); put(CAD, cad); render(true) }
    } catch (e) { failed = true; console.warn('absent remote', e) }
    finally {
      rBusy = false;
      rAt = failed ? 0 : Date.now();   /* فشل السحب ما يقفلش ٣ ساعات */
      try { localStorage.setItem(RAT, String(rAt)) } catch (e) { }
    }
  }

  var css = el('style');
  css.textContent = '#cshAbsent{margin:12px 0}'
    + '#cshAbsent .ab-head{display:flex;align-items:center;justify-content:space-between;gap:8px}'
    + '#cshAbsent h3{margin:0 0 6px;font-size:18px;font-weight:800}'
    + '#cshAbsent .ab-more{font:inherit;font-size:13px;font-weight:700;background:none;border:1px solid var(--ch-line,var(--line));border-radius:99px;padding:4px 12px;color:inherit;cursor:pointer}'
    + '#cshAbsent .ab-empty{margin:4px 0;font-size:13.5px;opacity:.75}'
    + '#cshAbsent .ab-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--ch-line,var(--line));padding:9px 0}'
    + '#cshAbsent .ab-who{flex:1 1 210px;min-width:0;text-align:start;background:none;border:0;border-inline-start:4px solid #E2A65E;padding:2px 0 2px 10px;color:inherit;font:inherit;cursor:pointer}'
    + '#cshAbsent .ab-risk .ab-who{border-inline-start-color:#e5484d}'
    + '#cshAbsent .ab-who b{display:block;font-size:15px;font-weight:800}'
    + '#cshAbsent .ab-who small{display:block;font-size:12.5px;opacity:.85;margin-top:2px}'
    + '#cshAbsent .ab-who .ab-sub{opacity:.65;font-size:12px}'
    + '#cshAbsent .ab-tag{display:inline-block;margin-inline-start:6px;font-style:normal;font-size:11px;font-weight:800;background:#e5484d;color:#fff;border-radius:99px;padding:1px 8px;vertical-align:middle}'
    + '#cshAbsent .ab-acts{display:flex;gap:6px;flex:none}'
    + '#cshAbsent .ab-btn{font:inherit;font-size:12.5px;font-weight:700;border:1px solid var(--ch-line,var(--line));border-radius:10px;padding:7px 10px;background:var(--ch-card,rgba(255,255,255,.04));color:inherit;cursor:pointer}'
    + '#cshAbsent .ab-wa{border-color:#25d366;color:#1a7f43}'
    + 'html:not([data-theme=light]) #cshAbsent .ab-wa{color:#7fe0a8}'
    + '#cshAbsent .ab-snooze{opacity:.8}';
  document.head.appendChild(css);

  window.cshAbsent = { render: render, list: list, count: function () { return list().length } };
  render();
  setInterval(function () { if (!document.hidden) render() }, 4000);
  pullRemote(); setInterval(function () { if (!document.hidden) pullRemote() }, 6e5);
})();
