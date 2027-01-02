/* Coach Shshtawy — push sender (Cloudflare Worker, module syntax)
   - POST /subscribe  {sub}                      → يخزن اشتراك الجهاز
   - GET  /health?k=tail                          → {ok,known}
   - POST /test                                  → إشعار تجربة (توكن كابتن بس)
   - POST /notify {name,program,amount}          → يبعت «طرقة» لكل أجهزة الكابتن (توثيق بتوكن Firebase ID)
   - POST /send {tid?,title,body,url?}           → الكابتن يبعت لمتدرب واحد أو لكل المتدربين (توثيق بتوكن Firebase)
   - GET  /subs                                  → عدّادات الأجهزة المسجلة (كابتن/متدربين) للكابتن بس
   - GET  /last?k=tail                            → آخر طلب للجهاز ده (يقرأه الـservice worker)
   - POST /digest {text}                          → يخزّن ملخص «شغل النهاردة» (كابتن بس) اللي التطبيق بيبعته وهو مفتوح
   - POST /subs-watch {list:[{id,name,end}]}       → التطبيق يرفع تواريخ انتهاء الاشتراكات (كابتن بس)
   - GET  /subs-watch/check                        → معاينة: مين مستحق تذكير النهاردة من غير ما يتبعت حاجة
   - scheduled()                                  → بيبعت الملخص المخزّن لكل الأجهزة في الميعاد (cron)
   مفيش حمولة في الإشعار نفسه: مفيش تشفير، ومفيش بيانات على السيرفر غير الاسم والبرنامج والمبلغ. */

import { handleAI } from './ai.js';

const RL = Object.create(null);   /* حد بسيط في الذاكرة لكل IP — من غير أي كتابة في KV */
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64uStr = (s) => b64u(enc.encode(s));

function json(o, status=200){
  return new Response(JSON.stringify(o), {status, headers:{'content-type':'application/json','access-control-allow-origin':'*','cache-control':'no-store'}});
}

/* ===== تنقية سجل الأخطاء من أي سر =====
   الريبو عام، وسجل الأخطاء بيتقرا ويتنشر بره التطبيق. أي كود دخول أو توكن لازم يتشال قبل التخزين:
   الجزء اللي بعد # (كود المتدرب في اللينك)، قيم الكويري، وأي سلسلة ٢٠+ حرف شبه توكن أو هاش. */
function scrubErr(v, max){
  let s = String(v == null ? '' : v);
  try{
    s = s.replace(/#[^\s"'<>)]*/g, '');
    s = s.replace(/([?&][^\s&"'<>)=]{1,40})=[^\s&"'<>)]*/g, '$1=…');
    s = s.replace(/[A-Za-z0-9_\-\.]{20,}/g, m => m.slice(0,3) + '…');
  }catch(e){}
  return s.slice(0, max || 400);
}
function cleanErrRec(b){
  return {
    at: scrubErr(b && b.at || new Date().toISOString(), 40),
    msg: scrubErr(b && b.msg, 400),
    file: scrubErr(b && b.file, 200),
    line: Number(b && b.line) || 0,
    col: Number(b && b.col) || 0,
    stack: scrubErr(b && b.stack, 1500),
    page: scrubErr(b && b.page, 120),
    ua: String(b && b.ua || '').slice(0, 200),
    kind: String(b && b.kind || '').slice(0, 40)
  };
}

/* اليوم بتوقيت القاهرة كسلسلة YYYY-MM-DD (للتتبع اليومي) */
function cairoDayStr(d){
  const t = d ? new Date(d) : new Date();
  let p;
  try{ p = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(t); }
  catch(e){ return t.toISOString().slice(0,10); }
  const g = k => (p.find(x=>x.type===k)||{}).value || '';
  return g('year')+'-'+g('month')+'-'+g('day');
}

/* ===== متابعة الاشتراكات: التطبيق بيرفع تواريخ الانتهاء، والـcron بيبعت تذكير قبلها بأسبوع =====
   العامل مش بيقرا Firestore (الـREST بيرجع 429)، فالتواريخ بتيجي من التطبيق وقت ما يفتح.
   كل تذكير بيتبعت مرة واحدة لكل متدرب ولكل تاريخ انتهاء، بمفتاح في KV. */
function subsDue(list, today){
  const out = [];
  const a = Date.parse(today + 'T00:00:00Z');
  for(const it of (Array.isArray(list) ? list : [])){
    const end = String((it && it.end) || '').slice(0, 10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(end)) continue;
    const b = Date.parse(end + 'T00:00:00Z');
    if(!Number.isFinite(a) || !Number.isFinite(b)) continue;
    const left = Math.round((b - a) / 864e5);
    const name = String((it && it.name) || 'متدرب').slice(0, 40);
    const id = String((it && it.id) || name).slice(0, 60);
    if(left === 7) out.push({id, end, k:'w7', title:'اشتراك قرب يخلص', body: name + ' — باقي ٧ أيام وينتهي (' + end + ')'});
    else if(left === 0) out.push({id, end, k:'d0', title:'اشتراك بيخلص النهاردة', body: name + ' — ينتهي النهاردة'});
    else if(left === -1) out.push({id, end, k:'m1', title:'اشتراك خلص', body: name + ' — خلص امبارح ولسه متجددش'});
  }
  return out;
}

async function subsReminders(env){
  const raw = await env.PUSH.get('subswatch');
  if(!raw) return {due:0, sent:0};
  let rec; try{ rec = JSON.parse(raw); }catch(e){ return {due:0, sent:0}; }
  const today = cairoDayStr();
  const due = subsDue(rec && rec.list, today);
  if(!due.length) return {due:0, sent:0};
  const list = await env.PUSH.list({prefix:'s:'});
  let sent = 0;
  for(const item of due.slice(0, 8)){
    const key = 'sw:' + item.id + ':' + item.end + ':' + item.k;
    if(await env.PUSH.get(key)) continue;
    let delivered = false;
    for(const it of list.keys){
      const tail = it.name.slice(2);
      const meta = await metaOf(env, tail);
      if(meta && meta.role === 'trainee') continue;      /* تذكير الاشتراكات للكابتن بس */
      const sraw = await env.PUSH.get(it.name);
      if(!sraw) continue;
      let sub; try{ sub = JSON.parse(sraw); }catch(e){ continue; }
      const p = {title:item.title, body:item.body, url:'https://coach-shshtawy.pages.dev/coach-app/?go=membership', at:Date.now()};
      await env.PUSH.put('last:' + tail, JSON.stringify(p), {expirationTtl:86400});
      try{
        const r = await sendPush(env, sub);
        await noteGone(env, tail, r);
        if(r.ok) delivered = true;
        if(!r.ok && r.gone) await env.PUSH.delete(it.name);
      }catch(e){}
    }
    if(delivered){
      await env.PUSH.put(key, String(Date.now()), {expirationTtl: 60*86400});
      sent++;
    }
  }
  await env.PUSH.put('subswatch:last', JSON.stringify({at:Date.now(), today, due:due.length, sent}), {expirationTtl: 7*86400});
  return {due:due.length, sent};
}

async function vapidJwt(env, aud){
  const pub = env.VAPID_PUBLIC;                       // base64url raw P-256 (65 bytes)
  const d = env.VAPID_PRIVATE;                        // base64url d (32 bytes)
  const raw = Uint8Array.from(atob(pub.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
  const x = b64u(raw.slice(1,33)), y = b64u(raw.slice(33,65));
  const key = await crypto.subtle.importKey('jwk', {kty:'EC',crv:'P-256',x,y,d,ext:true},
    {name:'ECDSA',namedCurve:'P-256'}, false, ['sign']);
  const header = {typ:'JWT', alg:'ES256'};
  const payload = {aud, exp: Math.floor(Date.now()/1000)+12*3600, sub:'mailto:coach@shshtawy.app'};
  const data = b64uStr(JSON.stringify(header))+'.'+b64uStr(JSON.stringify(payload));
  const sig = await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'}, key, enc.encode(data));
  return data+'.'+b64u(sig);
}

/* الاشتراك الميت (410/404) لازم يبان: بنسجّله في KV عشان التطبيق يعرف يعمل اشتراك جديد
   بدل ما يفضل مسجّل نفس الاشتراك الميت ويفضل يقول «متصلة» وهو مش بيستقبل حاجة.
   أي إرسال ناجح بيشيل العلامة، فالجهاز اللي رجع يشتغل يتصلّح لوحده. */
async function noteGone(env, tail, r){
  try{
    if(!tail) return;
    if(r && r.ok){ await env.PUSH.delete('gone:'+tail); return; }
    if(r && r.gone){ await env.PUSH.put('gone:'+tail, String(Date.now()), {expirationTtl: 30*86400}); }
  }catch(e){}
}

async function sendPush(env, sub){
  const aud = new URL(sub.endpoint).origin;
  const jwt = await vapidJwt(env, aud);
  const r = await fetch(sub.endpoint, {
    method:'POST',
    headers:{'TTL':'86400','Authorization':'vapid t='+jwt+', k='+env.VAPID_PUBLIC,'Urgency':'high'},
  });
  const txt = await r.text().catch(()=> '');
  return {status:r.status, ok:r.ok, gone:(r.status===404||r.status===410), txt: String(txt).slice(0,160)};
}


/* ===== تحقق من توكن الكابتن (Firebase ID token) — عشان رفع قائمة البرامج يبقى من التطبيق المسجل بس ===== */
const COACH_EMAIL = 'taiso0n21o@gmail.com';
const FS_PROJECT = 'coach-shshtawy';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let _jw = {keys:null, at:0};
async function jwks(){
  if(_jw.keys && (Date.now()-_jw.at) < 3600000) return _jw.keys;
  const r = await fetch(JWKS_URL, {headers:{accept:'application/json'}});
  if(!r.ok) return _jw.keys||[];
  const j = await r.json().catch(function(){return null});
  _jw = {keys:(j&&j.keys)||[], at:Date.now()};
  return _jw.keys;
}
function b64d(s){
  s = String(s||'').replace(/-/g,'+').replace(/_/g,'/');
  while(s.length % 4) s += '=';
  const bin = atob(s); const u = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i);
  return u;
}
async function verifyCoach(tok){
  try{
    const parts = String(tok||'').split('.');
    if(parts.length !== 3) return null;
    const head = JSON.parse(new TextDecoder().decode(b64d(parts[0])));
    const pay  = JSON.parse(new TextDecoder().decode(b64d(parts[1])));
    if(head.alg !== 'RS256') return null;
    const keys = await jwks();
    const jwk = (keys||[]).filter(function(k){return k.kid === head.kid})[0];
    if(!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, {name:'RSASSA-PKCS1-v1_5', hash:'SHA-256'}, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64d(parts[2]), new TextEncoder().encode(parts[0]+'.'+parts[1]));
    if(!ok) return null;
    const now = Math.floor(Date.now()/1000);
    if(!pay.exp || pay.exp < now) return null;
    if(pay.aud !== FS_PROJECT) return null;
    if(pay.iss !== 'https://securetoken.google.com/'+FS_PROJECT) return null;
    if(!pay.sub) return null;
    if(String(pay.email||'').toLowerCase() !== COACH_EMAIL) return null;
    return pay;
  }catch(e){ return null }
}

/* توكن Firebase ID من نفس المشروع، أي مستخدم (حتى مجهول): التوقيع والـaud والـiss والـexp بس.
   الغرض: الكلاينت مبيشيلش أي سر مشترك. ده بيثبت إن الطلب جاي من مستخدم حقيقي في التطبيق. */
async function verifyAppToken(tok){
  try{
    const parts = String(tok||'').split('.');
    if(parts.length !== 3) return null;
    const head = JSON.parse(new TextDecoder().decode(b64d(parts[0])));
    const pay  = JSON.parse(new TextDecoder().decode(b64d(parts[1])));
    if(head.alg !== 'RS256') return null;
    const keys = await jwks();
    const jwk = (keys||[]).filter(function(k){return k.kid === head.kid})[0];
    if(!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, {name:'RSASSA-PKCS1-v1_5', hash:'SHA-256'}, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64d(parts[2]), new TextEncoder().encode(parts[0]+'.'+parts[1]));
    if(!ok) return null;
    const now = Math.floor(Date.now()/1000);
    if(!pay.exp || pay.exp < now) return null;
    if(pay.aud !== FS_PROJECT) return null;
    if(pay.iss !== 'https://securetoken.google.com/'+FS_PROJECT) return null;
    if(!pay.sub) return null;
    return pay;
  }catch(e){ return null }
}

function tailOf(ep){ return String(ep||'').slice(-24); }

/* ===== فصل الجمهور: اشتراك الكابتن ≠ اشتراك المتدرب. المتدرب عمره ما يستقبل ملخص الكابتن ===== */
async function metaOf(env, tail){ try{ const r = await env.PUSH.get('meta:'+tail); return r?JSON.parse(r):{}; }catch(e){ return {} } }
function cairoNow(ts){ const d = new Date(ts||Date.now());
  const f = new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour12:false,weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit'});
  const p = {}; f.formatToParts(d).forEach(function(x){ p[x.type]=x.value });
  return {date:p.year+'-'+p.month+'-'+p.day, hour:Number(p.hour), wd:p.weekday}; }
function daysTo(iso, todayIso){ if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso||''))) return null;
  const a = Date.parse(iso+'T00:00:00Z'), b = Date.parse(todayIso+'T00:00:00Z');
  if(isNaN(a)||isNaN(b)) return null; return Math.round((a-b)/864e5); }
const WD = {Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};


async function rateOk(env, ip){
  const k = 'rl:'+ip+':'+Math.floor(Date.now()/60000);
  const n = Number(await env.PUSH.get(k) || 0);
  if(n >= 12) return false;
  await env.PUSH.put(k, String(n+1), {expirationTtl:120});
  return true;
}


/* ===== قائمة البرامج الجاهزة: نسخة واحدة في KV بتتحدث مرة في اليوم، والصفحة بتقراها من هنا بدل ما تقرا Firestore ===== */
const FS_SHOW = 'https://firestore.googleapis.com/v1/projects/coach-shshtawy/databases/(default)/documents/showcase/main?key=AIzaSyAehRoeNAtfMpwiqcePoIWG5snBj-DBzOQ';
async function refreshShowcase(env){
  try{
    const r = await fetch(FS_SHOW, {headers:{'accept':'application/json'}});
    if(!r.ok) return {ok:false, status:r.status};
    const j = await r.json();
    const sv = j && j.fields && j.fields.items && j.fields.items.stringValue;
    if(!sv) return {ok:false, err:'empty'};
    const arr = JSON.parse(sv);
    if(!Array.isArray(arr) || !arr.length) return {ok:false, err:'empty'};
    await env.PUSH.put('showcase', JSON.stringify(arr));
    await env.PUSH.put('showcase_at', String(Date.now()));
    return {ok:true, n:arr.length};
  }catch(e){ return {ok:false, err:String(e&&e.message||e).slice(0,120)}; }
}

/* ===== تذكيرات المتدرب: تجديد + تمرين + تقرير أسبوعي ===== */
/* ===== طابور التذكيرات اللي ميعادها بالظبط (راحة/مكملات) =====
   التطبيق بيحط التذكير في KV بمفتاح dq:<وقت>:<عشوائي>، والـcron بيفحص كل دقيقة.
   كل تذكير بيتمسح بعد ما يتبعت مرة واحدة، فمفيش تكرار. لو الطابور فاضي الخروج فورًا. */
async function dueQueue(env){
  const now = Date.now();
  /* قراءة مفتاح واحد بس في الدقيقة: لو مفيش حاجة مستحقة بنخرج فورًا.
     قائمة KV (list) حصة منفصلة وصغيرة، فمينفعش نعملها كل دقيقة. */
  let nextAt = 0;
  try{ nextAt = Number(await env.PUSH.get('dqnext')) || 0; }catch(e){ return {sent:0} }
  if(!nextAt || nextAt > now) return {sent:0};
  let list;
  try{ list = await env.PUSH.list({prefix:'dq:'}); }catch(e){ return {sent:0} }
  if(!list || !list.keys || !list.keys.length){ try{ await env.PUSH.delete('dqnext') }catch(e){} return {sent:0} }
  let sent = 0;
  for(const it of list.keys){
    const when = Number(String(it.name).split(':')[1]) || 0;
    if(when > now) continue;                     /* لسه ميعاده */
    if(when < now - 6*3600*1000){ await env.PUSH.delete(it.name).catch(function(){}); continue; }  /* قديم جدًا */
    const raw = await env.PUSH.get(it.name);
    await env.PUSH.delete(it.name).catch(function(){});   /* بنمسحه الأول عشان ما يتبعتش مرتين */
    if(!raw) continue;
    let rec; try{ rec = JSON.parse(raw) }catch(e){ continue }
    const tail = String(rec.tail||'');
    if(!tail) continue;
    const subRaw = await env.PUSH.get('s:'+tail);
    if(!subRaw) continue;
    let sub; try{ sub = JSON.parse(subRaw) }catch(e){ continue }
    const payload = {title:String(rec.title||'تذكير').slice(0,80), body:String(rec.body||'').slice(0,180), url:String(rec.url||'https://coach-shshtawy.pages.dev/trainee-app/').slice(0,200), at: now};
    await env.PUSH.put('last:'+tail, JSON.stringify(payload), {expirationTtl:86400});
    try{
      const r = await sendPush(env, sub);
      await noteGone(env, tail, r);
      if(r.ok) sent++;
      else if(r.gone) await env.PUSH.delete('s:'+tail);
    }catch(e){}
  }
  /* بنعيد حساب أقرب ميعاد بعد التنظيف — كتابة واحدة بس بعد دورة فيها شغل */
  try{
    const left = await env.PUSH.list({prefix:'dq:'});
    let min = 0;
    for(const k of (left.keys||[])){ const w = Number(String(k.name).split(':')[1])||0; if(w && (!min || w < min)) min = w; }
    if(min) await env.PUSH.put('dqnext', String(min));
    else await env.PUSH.delete('dqnext');
  }catch(e){}
  return {sent:sent};
}

async function traineeReminders(env){
  const list = await env.PUSH.list({prefix:'s:'});
  const subs = [];
  for(const it of list.keys){
    const tail = it.name.slice(2);
    const m = await metaOf(env, tail);
    if(m && m.role === 'trainee' && m.tid) subs.push({tail:tail, tid:m.tid});
  }
  if(!subs.length) return {sent:0, subs:0};
  const c = cairoNow();
  let sent = 0;
  for(const s of subs){
    const raw = await env.PUSH.get('plan:'+s.tid);
    if(!raw) continue;
    let p; try{ p = JSON.parse(raw) }catch(e){ continue }
    const msgs = [];
    const dl = daysTo(p.end, c.date);
    if(dl !== null && dl >= 0 && dl <= 7 && [7,3,1,0].indexOf(dl) >= 0){
      const key = 'rn:'+s.tid+':'+p.end+':'+dl;
      if(!(await env.PUSH.get(key))){
        await env.PUSH.put(key,'1',{expirationTtl:864000});
        const pay = (p.pay&&p.pay.ip) ? 'إنستا باي' : ((p.pay&&p.pay.vc) ? 'فودافون كاش' : ((p.pay&&p.pay.cash) ? 'نقدي للكابتن' : ''));
        const when = dl === 0 ? 'اشتراكك بينتهي النهاردة' : ('فاضل ' + dl + ' يوم على آخر اشتراكك');
        msgs.push({title:'تجديد الاشتراك',
          body: when + (p.price ? (' — ' + p.price + ' جنيه') : '') + (pay ? (' • الدفع: ' + pay) : '') + '. افتح التطبيق وابعت طلب التجديد.',
          url:'https://coach-shshtawy.pages.dev/trainee-app/#'+s.tid+'?go=sub'});
      }
    }
    const wd = WD[c.wd];
    if(Array.isArray(p.days) && p.days.indexOf(wd) >= 0 && c.hour >= (p.hour||16)){
      const key = 'wk:'+s.tid+':'+c.date;
      if(!(await env.PUSH.get(key))){
        await env.PUSH.put(key,'1',{expirationTtl:259200});
        msgs.push({title:'النهاردة تمرينك', body:'يوم تمرين في برنامجك — افتح التطبيق وسجّل جولاتك 💪',
          url:'https://coach-shshtawy.pages.dev/trainee-app/#'+s.tid});
      }
    }
    /* ===== تذكير الغياب: ماسجلش تمرين من 3 أيام أو أكتر =====
       ضمانات عدم التكرار:
       ١) مفتاح واحد في KV لكل متدرب (ab:<tid>) عمره 3 أيام بالظبط — يعني مستحيل يوصله
          تذكير تاني قبل ما الـ3 أيام يعدّوا، حتى لو الـcron اشتغل 8 مرات في اليوم.
       ٢) الشرط نفسه: الفرق بين النهاردة وآخر يوم سجّل فيه >= 3. اللي سجّل النهاردة فاضي.
       ٣) اللي معندوش آخر تسجيل معروف (لسه مابدأش) ميتزعجش.
       ٤) مفيش اشتراك = مفيش مفتاح s: أصلاً، فاللي قافل الإشعارات أو مش مشترك مبيتبعتلهوش.
       والـcron كل 3 ساعات، فالتذكير بيطلع أول دورة بعد ما يعدّي 3 أيام كاملة. */
    var _last = p.lastLog || '';
    if(_last){
      var _gap = Math.floor((Date.parse(c.date + 'T00:00:00Z') - Date.parse(_last + 'T00:00:00Z')) / 864e5);
      if(_gap >= 3){
        const abKey = 'ab:' + s.tid;
        if(!(await env.PUSH.get(abKey))){
          await env.PUSH.put(abKey, '1', {expirationTtl: 3 * 86400});
          const nm = String(p.name||'').trim().split(/\s+/)[0] || '';
          msgs.push({title: 'وحشتنا' + (nm ? (' يا ' + nm) : ''),
            body: 'بقالك ' + _gap + ' أيام من غير تمرين. سجّل تمرين النهاردة وكمّل من غير ما تبدأ من الأول 💪',
            url: 'https://coach-shshtawy.pages.dev/trainee-app/#' + s.tid});
        }
      }
    }
    if(c.wd === 'Fri' && c.hour >= 20){
      const key = 'wr:'+s.tid+':'+c.date;
      if(!(await env.PUSH.get(key))){
        await env.PUSH.put(key,'1',{expirationTtl:691200});
        const w = p.week || {};
        let t = 'عملت ' + (w.done||0) + ' من ' + (w.planned||0) + ' تمارين الأسبوع ده';
        if(w.dw !== null && w.dw !== undefined && isFinite(w.dw)){
          t += w.dw < 0 ? ('، ووزنك نزل ' + Math.abs(w.dw) + ' كجم') : (w.dw > 0 ? ('، ووزنك زاد ' + w.dw + ' كجم') : '، ووزنك ثابت');
        }
        msgs.push({title:'تقرير أسبوعك', body:t + '. كمّل كده 💪', url:'https://coach-shshtawy.pages.dev/trainee-app/#'+s.tid+'?go=weekly'});
      }
    }
    for(const msg of msgs){
      const sraw = await env.PUSH.get('s:'+s.tail);
      if(!sraw) continue;
      let sub; try{ sub = JSON.parse(sraw) }catch(e){ continue }
      await env.PUSH.put('last:'+s.tail, JSON.stringify({title:msg.title, body:msg.body, url:msg.url, at:Date.now()}), {expirationTtl:86400});
      try{ const r = await sendPush(env, sub); await noteGone(env, s.tail, r); if(r.ok) sent++; else if(r.gone) await env.PUSH.delete('s:'+s.tail); }catch(e){}
    }
  }
  return {sent:sent, subs:subs.length};
}

/* ===== تنبيه الكابتن بالمتدربين اللي بقالهم ٣ أيام مافتحوش التطبيق =====
   الفكرة: كل متدرب بيفتح تطبيقه بيرفع /plan ومعه openedAt. هنا بنقارن آخر فتح بالنهاردة.
   ضمانات عدم الإزعاج:
   ١) مفتاح abc:<tid> في KV عمره ٤ أيام — يعني الكابتن مايتنبهش لنفس المتدرب كل يوم.
   ٢) اللي اشتراكه خلص مابيتحسبش غياب (ده مش غايب، ده مشتركش).
   ٣) اللي مفيش عنده أي إشارة (لا فتح ولا تمرين) مابيتحسبش.
   ٤) لو مفيش حد غايب، مفيش إشعار خالص. */
async function coachAbsence(env){
  const today = cairoDayStr();
  const t0 = Date.parse(today + 'T00:00:00Z');
  const found = [];
  let cursor;
  for(let guard=0; guard<8; guard++){
    const list = await env.PUSH.list({prefix:'plan:', cursor: cursor});
    for(const k of list.keys){
      const tid = k.name.slice(5);
      const raw = await env.PUSH.get(k.name);
      if(!raw) continue;
      let p; try{ p = JSON.parse(raw) }catch(e){ continue }
      const end = String(p.end||'').slice(0,10);
      if(/^\d{4}-\d{2}-\d{2}$/.test(end) && Date.parse(end + 'T00:00:00Z') < t0) continue;
      const oa = Number(p.openedAt)||0;
      const ll = String(p.lastLog||'').slice(0,10);
      const oaDays = oa ? Math.floor((Date.now() - oa) / 864e5) : null;
      const llDays = /^\d{4}-\d{2}-\d{2}$/.test(ll) ? Math.round((t0 - Date.parse(ll + 'T00:00:00Z')) / 864e5) : null;
      if(oaDays === null && llDays === null) continue;
      const gap = (oaDays === null) ? llDays : (llDays === null ? oaDays : Math.min(oaDays, llDays));
      if(gap === null || gap < 3) continue;
      if(await env.PUSH.get('abc:' + tid)) continue;
      found.push({tid:tid, name:String(p.name||'').trim().slice(0,30), gap:gap});
    }
    if(!list.list_complete){ cursor = list.cursor } else break;
  }
  if(!found.length) return {n:0, sent:0};
  found.sort(function(a,b){ return b.gap - a.gap });
  const parts = found.slice(0,5).map(function(x){ return (x.name || 'متدرب') + ' (' + x.gap + ' يوم)' });
  const more = found.length > 5 ? (' و' + (found.length - 5) + ' كمان') : '';
  const rec = {
    title: found.length === 1 ? 'متدرب غايب عن التطبيق' : (found.length + ' متدربين غايبين عن التطبيق'),
    body: parts.join('، ') + more + ' — افتح «مين غايب» وابعتلهم رسالة جاهزة.',
    url: 'https://coach-shshtawy.pages.dev/coach-app/?go=followup',
    at: Date.now()
  };
  const subs = await env.PUSH.list({prefix:'s:'});
  let sent = 0;
  for(const it of subs.keys){
    const tail = it.name.slice(2);
    const meta = await metaOf(env, tail);
    if(meta && meta.role === 'trainee') continue;      /* ده للكابتن بس */
    const sraw = await env.PUSH.get(it.name);
    if(!sraw) continue;
    let sub; try{ sub = JSON.parse(sraw) }catch(e){ continue }
    await env.PUSH.put('last:' + tail, JSON.stringify(rec), {expirationTtl:86400});
    try{ const r = await sendPush(env, sub); if(r.ok) sent++; else if(r.gone) await env.PUSH.delete(it.name); }catch(e){}
  }
  if(sent){ for(const x of found){ await env.PUSH.put('abc:' + x.tid, '1', {expirationTtl: 4*86400}); } }
  await env.PUSH.put('absence:last', JSON.stringify({at:Date.now(), today:today, n:found.length, sent:sent}), {expirationTtl: 7*86400});
  return {n:found.length, sent:sent};
}

async function handleFetch(req, env){
    const url = new URL(req.url);
    const cors = {'access-control-allow-origin':'*','access-control-allow-headers':'content-type,authorization','access-control-allow-methods':'GET,POST,OPTIONS'};
    if(req.method === 'OPTIONS') return new Response(null,{status:204,headers:cors});

    if(url.pathname === '/subscribe' && req.method === 'POST'){
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const sub = b && b.sub;
      if(!sub || !sub.endpoint) return json({ok:false,err:'no-sub'},400);
      await env.PUSH.put('s:'+tailOf(sub.endpoint), JSON.stringify(sub));
      await env.PUSH.put('meta:'+tailOf(sub.endpoint), JSON.stringify({at:Date.now(), ua:String(b.ua||'').slice(0,120),
        role:(b.role==='trainee'?'trainee':'coach'), tid:String(b.tid||'').slice(0,40)}));
      try{ await env.PUSH.put('newest', JSON.stringify({at:Date.now(), tail:tailOf(sub.endpoint),
        role:(b.role==='trainee'?'trainee':'coach')})); }catch(e){}
      /* الكتابة لازم تخلص قبل ما نقول «تم» — لو المخزن رفض، التطبيق يعرف ويعيد لوحده */
      try{ if(env.PUSH.flush) await env.PUSH.flush(); }
      catch(e){ return json({ok:false,err:'busy'},503); }
      return json({ok:true});
    }

    /* ===== تتبع الاستخدام (من غير كوكيز ومن غير بيانات شخصية) =====
       كل أحداث الزيارة بتوصل في طلب واحد، وبتتكتب في مفتاح واحد لكل يوم.
       السبب: ليميت Cloudflare KV المجاني ١٠٠٠ كتابة في اليوم — الكتابة لكل حدث
       كانت بتخلص الليميت وتوقف العدّاد. دلوقتي: كتابة واحدة لكل زيارة تقريبًا. */
    if(url.pathname === '/track' && req.method === 'POST'){
      try{
        let b;
        try{ b = JSON.parse(await req.text()); }catch(e){ return json({ok:false,err:'bad-json'},400); }
        const ip = req.headers.get('cf-connecting-ip') || '0';
        const now = Date.now();
        const prev = RL[ip];
        RL[ip] = (prev && now - prev.t < 60000) ? {t:prev.t, n:prev.n+1} : {t:now, n:1};
        if(RL[ip].n > 30) return json({ok:false,err:'slow'},429);
        const clean = v => String(v||'').replace(/[^\w\u0600-\u06FF:.\- ]/g,'').trim().slice(0,48);
        const v2 = String((b&&b.v)||'').replace(/[^A-Za-z0-9]/g,'').slice(0,24);
        const list = Array.isArray(b && b.ev) ? b.ev.slice(0,40) : [[b && b.s, b && b.e]];
        const day = cairoDayStr();
        const key = 'trs:' + day;
        let all = {};
        try{ const raw = await env.PUSH.get(key); if(raw) all = JSON.parse(raw) || {}; }catch(e){ all = {}; }
        let touched = 0;
        for(const it of list){
          const s2 = clean(it && it[0]), e2 = clean(it && it[1]);
          if(!s2 || !e2) continue;
          const k = s2 + '|' + e2;
          const rec = all[k] || {n:0,last:0,u:[]};
          rec.n = Number(rec.n||0) + Math.max(1, Math.min(50, Number(it && it[2]) || 1));
          rec.last = now;
          if(v2){ rec.u = Array.isArray(rec.u) ? rec.u : []; if(rec.u.indexOf(v2) < 0 && rec.u.length < 800) rec.u.push(v2); }
          all[k] = rec; touched++;
        }
        if(!touched) return json({ok:false,err:'args'},400);
        await env.PUSH.put(key, JSON.stringify(all), {expirationTtl: 3456000});
        return json({ok:true, n:touched});
      }catch(e){ return json({ok:false,err:'track-failed',m:String((e&&e.message)||e).slice(0,140)},500); }
    }

    if(url.pathname === '/stats' && req.method === 'GET'){
      const pay = await verifyCoach(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      const days = Math.max(1, Math.min(60, Number(url.searchParams.get('days')||7)));
      const out = [];
      const base = new Date();
      for(let i=0;i<days;i++){
        const d = new Date(base.getTime() - i*86400000);
        const day = cairoDayStr(d);
        const rows = [];
        /* الشكل الجديد: مفتاح واحد لليوم فيه كل الأحداث */
        try{
          const raw = await env.PUSH.get('trs:' + day);
          if(raw){
            const all = JSON.parse(raw) || {};
            for(const k in all){
              const cut = k.indexOf('|');
              if(cut < 1) continue;
              const r = all[k] || {};
              const uu = Array.isArray(r.u) ? r.u : [];
              rows.push({s:k.slice(0,cut), e:k.slice(cut+1), n:Number(r.n||0), un:uu.length, u:uu.slice(0,1500), last:Number(r.last||0)});
            }
          }
        }catch(e){}
        /* الشكل القديم (مفتاح لكل حدث) — لأيام ما قبل التحديث */
        let cursor;
        for(let guard=0; guard<8; guard++){
          const list = await env.PUSH.list({prefix:'tr:'+day+':', cursor: cursor});
          for(const k of list.keys){
            const parts = k.name.split(':');
            const sc = parts[2] || '', ev = parts.slice(3).join(':');
            const raw = await env.PUSH.get(k.name);
            let r = {n:0,last:0,u:[]}; try{ r = JSON.parse(raw) || r }catch(e){}
            rows.push({s:sc, e:ev, n:Number(r.n||0), un:Array.isArray(r.u)?r.u.length:0, u:Array.isArray(r.u)?r.u.slice(0,1500):[], last:Number(r.last||0)});
          }
          if(!list.list_complete){ cursor = list.cursor; } else break;
        }
        out.push({day:day, rows:rows});
      }
      return json({ok:true, days:out});
    }

    /* آخر جهاز سجّل نفسه — للدعم بس: مفيش فيه غير وقت وذيل الرابط ودور الجهاز */
    if(url.pathname === '/newest'){
      try{ const v = await env.PUSH.get('newest'); return json(v ? Object.assign({ok:true}, JSON.parse(v)) : {ok:true, at:0}); }
      catch(e){ return json({ok:false, err:'busy'}, 503); }
    }

    if(url.pathname === '/health'){
      const k = url.searchParams.get('k') || '';
      const v = k ? await env.PUSH.get('s:'+k) : null;
      const seen = k ? await env.PUSH.get('seen:'+k) : null;
      const last = k ? await env.PUSH.get('last:'+k) : null;
      const goneRaw = k ? await env.PUSH.get('gone:'+k) : null;
      let lastAt = 0;
      try{ if(last){ const j=JSON.parse(last); lastAt=Number(j&&j.at)||0 } }catch(e){}
      const seenAt = Math.max(seen?Number(seen):0, lastAt);
      return json({ok:true, known: !!v, seenAt: seenAt, lastAt: lastAt, gone: !!goneRaw, goneAt: Number(goneRaw)||0});
    }

    /* الخدمة اللي على الجهاز بتبلّغ هنا إن إشعار وصل فعلًا واتعرض */
    if(url.pathname === '/seen'){
      const k = url.searchParams.get('k') || '';
      if(String(k).length < 8) return json({ok:false,err:'k'},400);
      await env.PUSH.put('seen:'+k, String(Date.now()), {expirationTtl: 2592000});
      return json({ok:true});
    }

    /* إشعار تجربة للجهاز ده لوحده — محدود بمرة كل ١٠ دقايق لنفس الجهاز */
    if(url.pathname === '/test-me' && req.method === 'POST'){
      const k = url.searchParams.get('k') || '';
      if(String(k).length < 8) return json({ok:false,err:'k'},400);
      const raw = await env.PUSH.get('s:'+k);
      if(!raw) return json({ok:false,err:'unknown'},404);
      const rl = 'rl2:'+k+':'+Math.floor(Date.now()/600000);
      if(Number(await env.PUSH.get(rl) || 0) >= 1) return json({ok:false,err:'slow-down'},429);
      await env.PUSH.put(rl,'1',{expirationTtl:660});
      let sub; try{ sub = JSON.parse(raw); }catch(e){ return json({ok:false,err:'bad'},500) }
      const r = await sendPush(env, sub);
      await noteGone(env, k, r);
      if(r.ok) await env.PUSH.put('last:'+k, JSON.stringify({title:'تجربة — الإشعارات شغالة ✓',body:'ده اختبار بس، مفيش طلب جديد.',url:'https://coach-shshtawy.pages.dev/coach-app/',at:Date.now()}), {expirationTtl:3600});
      return json({ok:!!r.ok, status:r.status});
    }

    if(url.pathname === '/last'){
      const k = url.searchParams.get('k') || '';
      if(k){ try{ await env.PUSH.put('seen:'+k, String(Date.now()), {expirationTtl:172800}); }catch(e){} }
      const v = k ? await env.PUSH.get('last:'+k) : null;
      if(!v) return json({ok:false},404);
      return json(Object.assign({ok:true}, JSON.parse(v)));
    }

    if(url.pathname === '/test' && req.method === 'POST'){
      const ip = req.headers.get('cf-connecting-ip') || 'x';
      if(!(await rateOk(env, ip))) return json({ok:false,err:'slow-down'},429);
      const pay = await verifyCoach(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      const rec = {title:'تجربة — الإشعارات شغالة ✓', body:'ده اختبار بس، مفيش طلب جديد.', url:'https://coach-shshtawy.pages.dev/coach-app/', at:Date.now()};
      const list = await env.PUSH.list({prefix:'s:'});
      let sent=0, gone=0, failed=0, skipped=0, codes=[];
      for(const it of list.keys){
        const tail = it.name.slice(2);
        /* التجربة للكابتن بس: جهاز المتدرب عمره ما ياخد إشعار تجربة */
        const meta = await metaOf(env, tail);
        if(meta && meta.role === 'trainee'){ skipped++; continue; }
        const raw = await env.PUSH.get(it.name);
        if(!raw) continue;
        let sub; try{ sub = JSON.parse(raw); }catch(e){ continue; }
        try{
          const r = await sendPush(env, sub);
          await noteGone(env, tail, r);
          codes.push(r.status+':'+String(r.txt||''));
          if(r.ok){ sent++; await env.PUSH.put('last:'+tail, JSON.stringify(rec), {expirationTtl:3600}); }
          else if(r.gone){ gone++; await env.PUSH.delete(it.name); }
          else failed++;
        }catch(e){ failed++; codes.push('err'); }
      }
      return json({ok:true, sent, gone, failed, skipped, codes});
    }

    if(url.pathname === '/notify' && req.method === 'POST'){
      const ip = req.headers.get('cf-connecting-ip') || 'x';
      if(!(await rateOk(env, ip))) return json({ok:false,err:'slow-down'},429);
      const who = await verifyAppToken(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!who) return json({ok:false,err:'auth'},401);
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      /* حد لكل مستخدم: ٣ طلبات كل ١٠ دقايق */
      const rlU = 'rnu:'+String(who.sub||'')+':'+Math.floor(Date.now()/600000);
      if(Number(await env.PUSH.get(rlU) || 0) >= 3) return json({ok:false,err:'slow-down'},429);
      await env.PUSH.put(rlU,'1',{expirationTtl:660});
      const name = String(b.name||'').slice(0,60).trim();
      const program = String(b.program||'').slice(0,80).trim();
      const amount = String(b.amount||'').slice(0,20).trim();
      if(!name) return json({ok:false,err:'no-name'},400);
      const rec = {
        title: 'طلب جديد — '+name,
        body: (program||'طلب جديد')+(amount?' — '+amount+' جنيه':''),
        url: 'https://coach-shshtawy.pages.dev/coach-app/requests.html',
        at: Date.now()
      };
      const list = await env.PUSH.list({prefix:'s:'});
      let sent = 0, gone = 0, failed = 0;
      for(const it of list.keys){
        const tail = it.name.slice(2);
        const meta = await metaOf(env, tail);
        if(meta && meta.role === 'trainee') continue;   /* المتدرب مش بتاعه إشعار طلب جديد */
        const raw = await env.PUSH.get(it.name);
        if(!raw) continue;
        let sub; try{ sub = JSON.parse(raw); }catch(e){ continue; }
        await env.PUSH.put('last:'+tail, JSON.stringify(rec), {expirationTtl:86400});
        try{
          const r = await sendPush(env, sub);
          await noteGone(env, tail, r);
          if(r.ok) sent++;
          else if(r.gone){ gone++; await env.PUSH.delete(it.name); }
          else failed++;
        }catch(e){ failed++; }
      }
      return json({ok:true, sent, gone, failed});
    }

    /* ===== إرسال من الكابتن لمتدرب واحد أو لكل المتدربين =====
       التوثيق بتوكن Firebase ID بتاع الكابتن (نفس اللي بيستخدمه /showcase/set).
       مفيش أي توكن أو مفتاح في الكلاينت. المتدرب عمره ما يستقبل هنا: الشرط role==='trainee'. */
    if(url.pathname === '/send' && req.method === 'POST'){
      const auth = req.headers.get('authorization') || '';
      const pay = await verifyCoach(auth.replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      const rl = 'rl3:'+String(pay.sub||'')+':'+Math.floor(Date.now()/60000);
      if(Number(await env.PUSH.get(rl) || 0) >= 20) return json({ok:false,err:'slow-down'},429);
      await env.PUSH.put(rl,'1',{expirationTtl:120});
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const title = String((b&&b.title)||'').slice(0,80).trim();
      if(!title) return json({ok:false,err:'no-title'},400);
      const bodyTxt = String((b&&b.body)||'').slice(0,240).trim();
      const tid = String((b&&b.tid)||'').slice(0,40);
      if(tid && !/^[a-z0-9]{8,40}$/i.test(tid)) return json({ok:false,err:'tid'},400);
      const target = String((b&&b.url)|| (tid ? ('https://coach-shshtawy.pages.dev/trainee-app/#'+tid) : 'https://coach-shshtawy.pages.dev/trainee-app/')).slice(0,200);
      const rec = {title:title, body:bodyTxt, url:target, at:Date.now()};
      const list = await env.PUSH.list({prefix:'s:'});
      let sent=0, gone=0, failed=0, skipped=0, matched=0;
      for(const it of list.keys){
        const tail = it.name.slice(2);
        const meta = await metaOf(env, tail);
        if(!meta || meta.role !== 'trainee'){ skipped++; continue; }
        if(tid && String(meta.tid||'') !== tid){ skipped++; continue; }
        matched++;
        const raw = await env.PUSH.get(it.name);
        if(!raw) continue;
        let sub; try{ sub = JSON.parse(raw) }catch(e){ continue }
        await env.PUSH.put('last:'+tail, JSON.stringify(rec), {expirationTtl:86400});
        try{
          const r = await sendPush(env, sub);
          await noteGone(env, tail, r);
          if(r.ok) sent++;
          else if(r.gone){ gone++; await env.PUSH.delete(it.name); }
          else failed++;
        }catch(e){ failed++; }
      }
      return json({ok:true, sent:sent, gone:gone, failed:failed, skipped:skipped, matched:matched, tid: tid||'all'});
    }

    /* ===== حجز تذكير في ميعاد بالظبط (راحة/مكملات) =====
       التطبيق بيحجز، والـcron (كل دقيقة) بيبعت في الميعاد ويمسح الحجز — مرة واحدة بس. */
    if(url.pathname === '/schedule' && req.method === 'POST'){
      const who = await verifyAppToken(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!who) return json({ok:false,err:'auth'},401);
      const rl = 'sc:'+String(who.sub||'')+':'+Math.floor(Date.now()/3600000);
      if(Number(await env.PUSH.get(rl) || 0) >= 60) return json({ok:false,err:'slow-down'},429);
      await env.PUSH.put(rl,'1',{expirationTtl:3700});
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const at = Number(b&&b.at)||0, now = Date.now();
      if(!(at > now + 2000)) return json({ok:false,err:'past'},400);
      /* 8 أيام: عشان التقرير الأسبوعي يتحجز مقدمًا ويتبعت والجهاز مقفول */
      if(at > now + 8*24*3600*1000) return json({ok:false,err:'far'},400);
      const tail = String((b&&b.tail)||'').slice(-24);
      if(!/^[A-Za-z0-9_\-]{10,24}$/.test(tail)) return json({ok:false,err:'tail'},400);
      const meta = await metaOf(env, tail);
      if(!meta || (meta.role !== 'trainee' && meta.role !== 'coach')) return json({ok:false,err:'device'},400);
      const isCoach = (meta.role === 'coach');
      const tid = String((b&&b.tid)||'').slice(0,40);
      /* جهاز الكابتن مالوش متدرب: بنتخطى شرط التطابق، وبنوجّه الإشعار لتطبيق الكابتن */
      if(!isCoach && tid && String(meta.tid||'') !== tid) return json({ok:false,err:'tid'},400);
      const rec = {tail:tail, title:String((b&&b.title)||'تذكير').slice(0,80), body:String((b&&b.body)||'').slice(0,180),
        url: isCoach ? 'https://coach-shshtawy.pages.dev/coach-app/'
                     : ('https://coach-shshtawy.pages.dev/trainee-app/' + (tid ? ('#'+tid) : ''))};
      const key = 'dq:'+at+':'+Math.random().toString(36).slice(2,10);
      /* المفتاح لازم يعيش لحد ميعاده + هامش، مش يوم واحد بس */
      const ttl = Math.max(86400, Math.ceil((at - now)/1000) + 3*86400);
      await env.PUSH.put(key, JSON.stringify(rec), {expirationTtl: ttl});
      try{
        const cur = Number(await env.PUSH.get('dqnext')) || 0;
        if(!cur || at < cur) await env.PUSH.put('dqnext', String(at));
      }catch(e){}
      return json({ok:true, at:at, key:key});
    }

    /* ===== المتدرب يبلّغ الكابتن إنه بعت رسالة =====
       التوثيق بتوكن Firebase بتاع المتدرب (حساب مجهول)، والإشعار بيروح لأجهزة الكابتن بس.
       حد صارم لكل حساب (١٠ في الساعة) عشان ما حدش يقدر يزعّج الكابتن. */
    if(url.pathname === '/to-coach' && req.method === 'POST'){
      const who = await verifyAppToken(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!who) return json({ok:false,err:'auth'},401);
      const rlU = 'r2c:'+String(who.sub||'')+':'+Math.floor(Date.now()/3600000);
      if(Number(await env.PUSH.get(rlU) || 0) >= 10) return json({ok:false,err:'slow-down'},429);
      await env.PUSH.put(rlU,'1',{expirationTtl:3700});
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const tid = String((b&&b.tid)||'').slice(0,40);
      if(tid && !/^[a-z0-9]{8,40}$/i.test(tid)) return json({ok:false,err:'tid'},400);
      const text = String((b&&b.text)||'').replace(/\s+/g,' ').trim().slice(0,180);
      if(!text) return json({ok:false,err:'empty'},400);
      const name = String((b&&b.name)||'').replace(/\s+/g,' ').trim().slice(0,40);
      const rec = {title: name ? ('رسالة من '+name) : 'رسالة من متدرب', body: text, url: 'https://coach-shshtawy.pages.dev/coach-app/', at: Date.now()};
      const list = await env.PUSH.list({prefix:'s:'});
      let sent=0, gone=0, failed=0;
      for(const it of list.keys){
        const tail = it.name.slice(2);
        const meta = await metaOf(env, tail);
        if(meta && meta.role === 'trainee') continue;
        const raw = await env.PUSH.get(it.name);
        if(!raw) continue;
        let sub; try{ sub = JSON.parse(raw) }catch(e){ continue }
        await env.PUSH.put('last:'+tail, JSON.stringify(rec), {expirationTtl:86400});
        try{
          const r = await sendPush(env, sub);
          await noteGone(env, tail, r);
          if(r.ok) sent++;
          else if(r.gone){ gone++; await env.PUSH.delete(it.name); }
          else failed++;
        }catch(e){ failed++; }
      }
      return json({ok:true, sent:sent, failed:failed, gone:gone});
    }

    /* ===== إشعار تعليق في المجتمع =====
       المتدرب (أو الكابتن) بيعلّق على بوست، فبنبعت إشعار لصاحب البوست بس.
       توثيق بتوكن Firebase، وحد 15 في الساعة لكل حساب عشان ما حدش يزعّج حد. */
    if(url.pathname === '/community-notify' && req.method === 'POST'){
      const who = await verifyAppToken(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!who) return json({ok:false,err:'auth'},401);
      const rlC = 'rcm:'+String(who.sub||'')+':'+Math.floor(Date.now()/3600000);
      if(Number(await env.PUSH.get(rlC) || 0) >= 40) return json({ok:false,err:'slow-down'},429);
      await env.PUSH.put(rlC,'1',{expirationTtl:3700});
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const tid = String((b&&b.tid)||'').slice(0,40);
      if(!/^[a-z0-9]{8,40}$/i.test(tid)) return json({ok:false,err:'tid'},400);
      const title = String((b&&b.title)||'تعليق جديد على بوستك').slice(0,80).trim();
      const bodyTxt = String((b&&b.body)||'').slice(0,180).trim();
      if(!bodyTxt) return json({ok:false,err:'empty'},400);
      const target = String((b&&b.url)||('https://coach-shshtawy.pages.dev/trainee-app/#'+tid)).slice(0,200);
      const rec = {title:title, body:bodyTxt, url:target, at:Date.now()};
      const list = await env.PUSH.list({prefix:'s:'});
      let sent=0, gone=0, failed=0, skipped=0, matched=0;
      for(const it of list.keys){
        const tail = it.name.slice(2);
        const meta = await metaOf(env, tail);
        if(!meta || meta.role !== 'trainee' || String(meta.tid||'') !== tid){ skipped++; continue; }
        matched++;
        const raw = await env.PUSH.get(it.name);
        if(!raw) continue;
        let sub; try{ sub = JSON.parse(raw) }catch(e){ continue }
        await env.PUSH.put('last:'+tail, JSON.stringify(rec), {expirationTtl:86400});
        try{
          const r = await sendPush(env, sub);
          await noteGone(env, tail, r);
          if(r.ok) sent++;
          else if(r.gone){ gone++; await env.PUSH.delete(it.name); }
          else failed++;
        }catch(e){ failed++; }
      }
      return json({ok:true, sent:sent, failed:failed, gone:gone, matched:matched});
    }

    /* ===== إشعار من المتدرب لأجهزة الكابتن =====
       المجتمع: أي بوست/تعليق/رد جديد من متدرب بيوصل لأجهزة الكابتن (role مش trainee).
       توثيق بتوكن Firebase بتاع المتدرب، وحد 60 في الساعة لكل حساب. */
    if(url.pathname === '/community-push' && req.method === 'POST'){
      const who = await verifyAppToken(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!who) return json({ok:false,err:'auth'},401);
      const rlP = 'rcp:'+String(who.sub||'')+':'+Math.floor(Date.now()/3600000);
      if(Number(await env.PUSH.get(rlP) || 0) >= 60) return json({ok:false,err:'slow-down'},429);
      await env.PUSH.put(rlP,'1',{expirationTtl:3700});
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const to = String((b&&b.to)||'coach').slice(0,20);
      if(to !== 'coach') return json({ok:false,err:'to'},400);
      const title = String((b&&b.title)||'المجتمع').slice(0,80).trim();
      const bodyTxt = String((b&&b.body)||'').replace(/\s+/g,' ').trim().slice(0,180);
      if(!bodyTxt) return json({ok:false,err:'empty'},400);
      const target = String((b&&b.url)||'https://coach-shshtawy.pages.dev/coach-app/').slice(0,200);
      const rec = {title:title, body:bodyTxt, url:target, at:Date.now()};
      const list = await env.PUSH.list({prefix:'s:'});
      let sent=0, gone=0, failed=0, skipped=0;
      for(const it of list.keys){
        const tail = it.name.slice(2);
        const meta = await metaOf(env, tail);
        if(!meta || meta.role === 'trainee'){ skipped++; continue; }
        const raw = await env.PUSH.get(it.name);
        if(!raw) continue;
        let sub; try{ sub = JSON.parse(raw) }catch(e){ continue }
        await env.PUSH.put('last:'+tail, JSON.stringify(rec), {expirationTtl:86400});
        try{
          const r = await sendPush(env, sub);
          await noteGone(env, tail, r);
          if(r.ok) sent++;
          else if(r.gone){ gone++; await env.PUSH.delete(it.name); }
          else failed++;
        }catch(e){ failed++; }
      }
      return json({ok:true, sent:sent, gone:gone, failed:failed, skipped:skipped});
    }

    /* عدّادات الأجهزة المسجلة — للكابتن بس، ومن غير أي endpoint أو بيانات شخصية */
    if(url.pathname === '/subs' && req.method === 'GET'){
      const auth = req.headers.get('authorization') || '';
      const pay = await verifyCoach(auth.replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      const list = await env.PUSH.list({prefix:'s:'});
      const trainees = {}, coaches = [];
      for(const it of list.keys){
        const meta = await metaOf(env, it.name.slice(2));
        if(meta && meta.role === 'trainee'){ const t=String(meta.tid||''); trainees[t]=(trainees[t]||0)+1; }
        else coaches.push(Number(meta&&meta.at)||0);
      }
      return json({ok:true, coachDevices:coaches.length, traineeDevices:Object.keys(trainees).reduce(function(n,k){return n+trainees[k]},0), trainees:trainees});
    }

    if(url.pathname === '/digest' && req.method === 'POST'){
      const ip = req.headers.get('cf-connecting-ip') || 'x';
      if(!(await rateOk(env, ip))) return json({ok:false,err:'slow-down'},429);
      const pay = await verifyCoach(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const text = String((b&&b.text)||'').replace(/\s+/g,' ').trim().slice(0,300);
      if(!text) return json({ok:false,err:'empty'},400);
      const rec = {text, at: Date.now()};
      await env.PUSH.put('digest', JSON.stringify(rec));
      return json({ok:true, at: rec.at, text});
    }

    /* ===== متابعة الاشتراكات: التطبيق بيرفع التواريخ هنا ===== */
    if(url.pathname === '/subs-watch' && req.method === 'POST'){
      const ip = req.headers.get('cf-connecting-ip') || 'x';
      if(!(await rateOk(env, ip))) return json({ok:false,err:'slow-down'},429);
      const pay = await verifyCoach(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const src = (b && Array.isArray(b.list)) ? b.list : [];
      const list = src.slice(0, 500).map(function(x){
        return {id:String((x&&x.id)||'').slice(0,60), name:String((x&&x.name)||'').slice(0,60), end:String((x&&x.end)||'').slice(0,10)};
      }).filter(function(x){ return /^\d{4}-\d{2}-\d{2}$/.test(x.end); });
      /* دمج مش استبدال: جهاز قديم فاتح التطبيق مايرجعش تواريخ اتجددت على جهاز تاني.
         لكل متدرب بناخد أحدث تاريخ انتهاء. */
      const prevRaw = await env.PUSH.get('subswatch');
      let prev = [];
      try{ prev = (prevRaw ? JSON.parse(prevRaw) : {}).list || []; }catch(e){}
      const byId = new Map();
      for(const x of (Array.isArray(prev) ? prev : [])){ if(x && x.id) byId.set(String(x.id), x); }
      for(const x of list){
        const old = byId.get(String(x.id));
        if(!old || String(x.end) >= String(old.end)) byId.set(String(x.id), x);
      }
      const merged = Array.from(byId.values()).slice(0, 500);
      const rec = {list:merged, at: Date.now()};
      await env.PUSH.put('subswatch', JSON.stringify(rec));
      return json({ok:true, count:merged.length, sent:list.length, at:rec.at});
    }

    /* معاينة للكابتن: إيه اللي هيتبعت النهاردة، من غير إرسال */
    if(url.pathname === '/subs-watch/check' && req.method === 'GET'){
      const pay = await verifyCoach(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      const raw = await env.PUSH.get('subswatch');
      let rec = null; try{ rec = raw ? JSON.parse(raw) : null; }catch(e){}
      const today = cairoDayStr();
      const due = subsDue(rec && rec.list, today);
      const already = [];
      for(const d of due){ if(await env.PUSH.get('sw:'+d.id+':'+d.end+':'+d.k)) already.push(d.id+'|'+d.k); }
      const lastRaw = await env.PUSH.get('subswatch:last');
      let last = null; try{ last = lastRaw ? JSON.parse(lastRaw) : null; }catch(e){}
      return json({ok:true, today, watched:(rec&&rec.list)?rec.list.length:0, uploadedAt:(rec&&rec.at)||0, due, alreadySent:already, lastRun:last});
    }



    /* رفع قائمة البرامج من التطبيق المسجل — بدل ما العامل يقرا Firestore (الـREST بيرجع 429) */
    if(url.pathname === '/showcase/set' && req.method === 'POST'){
      const auth = req.headers.get('authorization') || '';
      const pay = await verifyCoach(auth.replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const items = b && b.items;
      if(!Array.isArray(items) || !items.length) return json({ok:false,err:'empty'},400);
      const clean = items.slice(0,60).map(function(x){
        x = x || {};
        return {id:String(x.id||''), name:String(x.name||'').slice(0,140), level:String(x.level||''),
          desc:String(x.desc||'').slice(0,900), goal:String(x.goal||'').slice(0,120),
          days:Array.isArray(x.days)?x.days.slice(0,14):[]};
      });
      /* الـ13 برنامج الأساس ثابتين: أي دفع من التطبيق بيضيف عليهم، وعمره ما بيشيلهم */
      let base = [];
      try{ const raw = await env.PUSH.get('seedbase'); base = raw?JSON.parse(raw):[]; }catch(e){ base = []; }
      if(!Array.isArray(base)) base = [];
      const mine = clean.filter(function(x){ return !/^seed-/.test(String(x&&x.id||'')); });
      const merged = base.concat(mine);
      const body = JSON.stringify(merged);
      if(body.length > 900000) return json({ok:false,err:'too-big'},413);
      await env.PUSH.put('showcase', body);
      await env.PUSH.put('showcase_at', String(Date.now()));
      return json({ok:true, n:merged.length, mine:mine.length, base:base.length, bytes:body.length});
    }

    if(url.pathname === '/showcase' && req.method === 'GET'){
      const raw = await env.PUSH.get('showcase');
      if(!raw) return new Response(JSON.stringify({ok:false,err:'none'}), {status:404, headers:{'content-type':'application/json','access-control-allow-origin':'*','cache-control':'no-store'}});
      const at = Number(await env.PUSH.get('showcase_at') || 0);
      return new Response(raw, {status:200, headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=600','x-showcase-at':String(at)}});
    }

    /* ===== كل خطط المتدربين للكابتن: آخر فتح للتطبيق، آخر تمرين، الأسبوع، والاشتراك =====
       التوثيق بتوكن الكابتن. مفيش أي بيانات جديدة بتتخزن هنا: ده اللي التطبيق رفعه أصلاً. */
    if(url.pathname === '/coach/plans' && req.method === 'GET'){
      const pay = await verifyCoach(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!pay) return json({ok:false,err:'auth'},401);
      const out = [];
      let cursor;
      for(let guard=0; guard<8; guard++){
        const list = await env.PUSH.list({prefix:'plan:', cursor: cursor});
        for(const k of list.keys){
          const raw = await env.PUSH.get(k.name);
          if(!raw) continue;
          let p; try{ p = JSON.parse(raw) }catch(e){ continue }
          out.push({tid:k.name.slice(5), name:String(p.name||''), end:String(p.end||''),
            lastLog:String(p.lastLog||''), openedAt:Number(p.openedAt)||0,
            week:p.week||null, updatedAt:Number(p.updatedAt)||0});
        }
        if(!list.list_complete){ cursor = list.cursor } else break;
      }
      return json({ok:true, count:out.length, today:cairoDayStr(), plans:out});
    }

    /* خطة التذكير بتاعة المتدرب: التطبيق بيبعتها كل مرة يتفتح */
    if(url.pathname === '/plan' && req.method === 'POST'){
      const who = await verifyAppToken(String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,''));
      if(!who) return json({ok:false,err:'auth'},401);
      let b; try{ b = await req.json(); }catch(e){ return json({ok:false,err:'bad-json'},400); }
      const tid = String((b&&b.tid)||'').slice(0,40);
      if(!/^[a-z0-9]{8,40}$/i.test(tid)) return json({ok:false,err:'tid'},400);
      const p = (b&&b.plan)||{};
      const wk = p.week||{};
      const clean = {
        name: String(p.name||'').slice(0,40),
        end: /^\d{4}-\d{2}-\d{2}$/.test(String(p.end||'')) ? String(p.end) : '',
        days: Array.isArray(p.days) ? p.days.filter(function(x){ return Number(x)>=0 && Number(x)<=6 }).slice(0,7) : [],
        hour: Math.min(23, Math.max(6, Number(p.hour)||16)),
        price: String(p.price||'').slice(0,20),
        pay: { ip:String((p.pay||{}).ip||'').slice(0,60), vc:String((p.pay||{}).vc||'').slice(0,60), cash:!!(p.pay||{}).cash },
        level: String(p.level||'').slice(0,20),
        week: { done:Math.max(0,Math.min(14,Number(wk.done)||0)), planned:Math.max(0,Math.min(14,Number(wk.planned)||0)),
                dw: (wk.dw===null||wk.dw===undefined||!isFinite(Number(wk.dw))) ? null : Math.round(Number(wk.dw)*10)/10,
                wnow: (wk.wnow===null||wk.wnow===undefined||!isFinite(Number(wk.wnow))) ? null : Math.round(Number(wk.wnow)*10)/10,
                ws: /^\d{4}-\d{2}-\d{2}$/.test(String(wk.ws||'')) ? String(wk.ws) : '' },
        lastLog: /^\d{4}-\d{2}-\d{2}$/.test(String(p.lastLog||'')) ? String(p.lastLog) : '',
        /* آخر مرة فتح فيها التطبيق (مللي ثانية) — الكابتن بيستخدمها في تنبيه الغياب */
        openedAt: Math.max(0, Number(p.openedAt)||0),
        updatedAt: Date.now()
      };
      await env.PUSH.put('plan:'+tid, JSON.stringify(clean));
      return json({ok:true, plan:clean});
    }


    /* سجل الأخطاء: POST كتابة بدون توكن (مفيش أي داتا متدربين)، GET قراءة بتوكن.
       كل حقل بيتنقّى من الأكواد والتوكنات قبل التخزين، والقراءة بتنقّي القديم كمان. */
    if(url.pathname === '/err' && req.method === 'POST'){
      let b = {};
      try{ b = await req.json(); }catch(e){ b = {}; }
      const rec = cleanErrRec(b);
      const key = 'err:' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      await env.PUSH.put(key, JSON.stringify(rec), { expirationTtl: 60 * 60 * 24 * 30 });
      return json({ ok: true });
    }
    if(url.pathname === '/err' && req.method === 'GET'){
      const t = url.searchParams.get('token') || url.searchParams.get('t') || '';
      /* إما توكن الصفحة القديم، أو توكن Firebase بتاع الكابتن نفسه (بريد الكابتن) —
         كده صفحة الأخطاء في تطبيق الكابتن تفتح بتسجيل دخوله العادي بدون أي سر إضافي. */
      let allowed = !!(env.PAGE_TOKEN && t && t === String(env.PAGE_TOKEN));
      if(!allowed){
        const bearer = String(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
        if(bearer){
          const who = await verifyAppToken(bearer);
          allowed = !!(who && String(who.email||'') === COACH_EMAIL);
        }
      }
      if(!allowed) return json({ ok: false, err: 'token' }, 403);
      const list = await env.PUSH.list({ prefix: 'err:' });
      const lim = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 20));
      const keys = list.keys.map(k => k.name).sort().reverse().slice(0, lim);
      const items = [];
      for(const k of keys){
        const raw = await env.PUSH.get(k);
        if(!raw) continue;
        try{ items.push(Object.assign({ key: k }, cleanErrRec(JSON.parse(raw)))); }catch(e){}
      }
      return json({ ok: true, count: items.length, items: items });
    }

    /* ===== طبقة الـAI (كل منطقها في worker/ai.js) ===== */
    try{
      const aiRes = await handleAI(req, env, url, {verifyAppToken: verifyAppToken});
      if(aiRes) return aiRes;
    }catch(e){ return json({ok:false,err:'ai-failed'},502); }

    return json({ok:false,err:'not-found'},404);
}

async function handleScheduled(event, env){
  {
    /* الـcron بقى كل دقيقة. الشغل التقيل (ملخص، تذكيرات، غايبين، اشتراكات) بيفضل على إيقاعه
       القديم كل ٣ ساعات بالظبط، عشان ما نستهلكش حصة KV ولا نبعت تذكير مرتين.
       الدقيقة اللي مفيش فيها شغل بتخرج فورًا من غير أي قراءة أو كتابة. */
    const tickAt = new Date(Number(event && event.scheduledTime) || Date.now());
    const heavy = (tickAt.getUTCMinutes() === 0) && (tickAt.getUTCHours() % 3 === 0);
    if(heavy){
      try{ await refreshShowcase(env); }catch(e){}
      /* تذكيرات المتدرب بتتفحص في كل دورة، ومكررة الحماية بمفاتيح في KV */
      try{ await traineeReminders(env); }catch(e){}
      /* تنبيه الكابتن بالغايبين: مرة واحدة في اليوم، ١٢:٠٠ UTC = ٢:٠٠ الضهر بتوقيت القاهرة */
      try{ if(tickAt.getUTCHours() === 12) await coachAbsence(env); }catch(e){}
      /* تذكير الاشتراكات: أسبوع قبل الانتهاء، ويوم الانتهاء، وبعدها بيوم */
      try{ await subsReminders(env); }catch(e){}
    }
    /* تذكيرات الميعاد بالظبط (راحة/مكملات) بتتفحص كل دقيقة من طابور KV — بترجع فورًا لو الطابور فاضي. */
    try{ await dueQueue(env); }catch(e){}
    /* الملخص بيتبعت مرة واحدة في اليوم بس: الساعة 07:00 UTC = 09:00 القاهرة.
       الميعاد نفسه بيشتغل كل 3 ساعات عشان قائمة البرامج تتحدث لو الخدمة كانت واقعة. */
    const h = new Date(Number(event && event.scheduledTime) || Date.now()).getUTCHours();
    if(h !== 7) return;
    const raw = await env.PUSH.get('digest');
    if(!raw) return;
    let d; try{ d = JSON.parse(raw); }catch(e){ return; }
    const ageH = (Date.now() - Number(d.at||0)) / 36e5;
    if(ageH > 36) return;                       /* ملخص أقدم من يوم ونص مايتبعتش */
    const rec = {
      title: 'شغل النهاردة',
      body: String(d.text||'').slice(0,180),
      url: 'https://coach-shshtawy.pages.dev/coach-app/',
      at: Date.now()
    };
    const list = await env.PUSH.list({prefix:'s:'});
    for(const it of list.keys){
      const tail = it.name.slice(2);
      const meta = await metaOf(env, tail);
      if(meta && meta.role === 'trainee') continue;   /* ملخص الكابتن للمتدربين لأ */
      const sraw = await env.PUSH.get(it.name);
      if(!sraw) continue;
      let sub; try{ sub = JSON.parse(sraw); }catch(e){ continue; }
      await env.PUSH.put('last:'+tail, JSON.stringify(rec), {expirationTtl:86400});
      try{
        const r = await sendPush(env, sub);
        await noteGone(env, tail, r);
        if(!r.ok && r.gone) await env.PUSH.delete(it.name);
      }catch(e){}
    }
  }
}


/* =====================================================================
   مخزن الإشعارات — Durable Object (SQLite) بدل KV
   السبب: حساب Cloudflare المجاني عليه 1000 كتابة KV في اليوم، وكان
   بيتعدّى بسرعة (تسجيل أجهزة + آخر إشعار + علامات «وصل» + سجل الأخطاء + التتبع)،
   وبعدها كل تسجيل جهاز جديد بيرجع خطأ والتطبيق يقول «مش قادرين نوصلك الإشعارات».
   المخزن ده مش عليه الحد اليومي، والقراءة بترجع لـKV لو المفتاح لسه هناك (ترحيل تلقائي).
   ===================================================================== */
export class Store {
  constructor(ctx, env){
    this.ctx = ctx;
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)");
  }
  async fetch(req){
    const u = new URL(req.url);
    const op = u.pathname.slice(1);
    let b = {};
    if(req.method === 'POST'){ try{ b = await req.json(); }catch(e){} }
    const now = Date.now();
    try{
      if(op === 'get'){
        const rows = [...this.sql.exec("SELECT v FROM kv WHERE k = ? AND (exp = 0 OR exp > ?)", String(b.k||''), now)];
        return json({ok:true, v: rows.length ? rows[0].v : null});
      }
      if(op === 'list'){
        const p = String(b.prefix||'');
        const items = [...this.sql.exec("SELECT k,v FROM kv WHERE k >= ? AND k < ? AND (exp = 0 OR exp > ?)", p, p + '\uffff', now)]
          .map(r => ({k:r.k, v:r.v}));
        const also = String(b.also||'');
        if(also){
          const more = [...this.sql.exec("SELECT k,v FROM kv WHERE k >= ? AND k < ? AND (exp = 0 OR exp > ?)", also, also + '\uffff', now)]
            .map(r => ({k:r.k, v:r.v}));
          for(const m of more) items.push(m);
        }
        return json({ok:true, items});
      }
      if(op === 'batch'){
        const puts = Array.isArray(b.puts) ? b.puts : [];
        const dels = Array.isArray(b.dels) ? b.dels : [];
        for(const it of puts){
          const k = String(it.k||'');
          if(!k) continue;
          this.sql.exec("INSERT OR REPLACE INTO kv (k,v,exp) VALUES (?,?,?)", k, String(it.v == null ? '' : it.v), Number(it.exp||0));
        }
        for(const k of dels) this.sql.exec("DELETE FROM kv WHERE k = ?", String(k));
        return json({ok:true, n: puts.length, d: dels.length});
      }
      return json({ok:false, err:'op'}, 400);
    }catch(e){ return json({ok:false, err:String((e&&e.message)||e)}, 500); }
  }
}

/* =====================================================================
   واجهة تخزين زي KV بالظبط، لكن كلها على المخزن المستقل csh-store (عن بعد).
   ليه؟ لأن الوركر ده بيترفع من أكتر من وكيل، وكل رفعة كانت بتمسح ربط المخزن
   المحلي. المخزن المستقل محدش بيلمسه، فالتسجيل والإرسال مايتأثروش بالرفعات.
   كاش داخل الطلب + كتابة واحدة مجمّعة في الآخر = طلبات قليلة.
   ===================================================================== */
const STORE_URL = 'https://coach-shshtawy.pages.dev/store';   /* بروكسي على دومين التطبيق (fetch بين وركرين على نفس النطاق ممنوع) */

function makeStore(env){
  const cache = new Map();
  const puts = new Map();
  const dels = new Set();
  async function call(path, body, method){
    const r = await fetch(STORE_URL + path, {
      method: method || (body ? 'POST' : 'GET'),
      headers: {'content-type':'application/json'},
      body: body ? JSON.stringify(body) : undefined
    });
    if(!r.ok) throw new Error('store-' + path + ' ' + r.status);
    const j = await r.json();
    if(!j || j.ok !== true) throw new Error('store-' + path);
    return j;
  }
  return {
    async get(k){
      k = String(k);
      if(puts.has(k)) return puts.get(k).v;
      if(dels.has(k)) return null;
      if(cache.has(k)) return cache.get(k);
      let v = null, found = false;
      try{ const j = await call('/get?k=' + encodeURIComponent(k)); if(j.v != null){ v = String(j.v); found = true; } }catch(e){}
      if(!found){
        try{ const kv = await env.PUSH.get(k); if(kv != null){ v = kv; found = true; puts.set(k, {v:kv, exp:0}); } }catch(e){}
      }
      cache.set(k, found ? v : null);
      return found ? v : null;
    },
    async put(k, v, opts){
      k = String(k); v = String(v);
      const ttl = Number((opts && opts.expirationTtl) || 0);
      const exp = ttl ? Date.now() + ttl * 1000 : 0;
      const prev = puts.has(k) ? puts.get(k).v : (cache.has(k) ? cache.get(k) : undefined);
      if(prev === v) return;          /* نفس القيمة: مش بنكتب تاني */
      puts.set(k, {v, exp});
      dels.delete(k);
      cache.set(k, v);
    },
    async delete(k){ k = String(k); puts.delete(k); dels.add(k); cache.set(k, null); },
    async list(opts){
      const prefix = String((opts && opts.prefix) || '');
      const names = new Set();
      try{
        const j = await call('/list?prefix=' + encodeURIComponent(prefix));
        for(const it of (j.items || [])){ names.add(it.k); cache.set(it.k, it.v); }
      }catch(e){}
      try{
        const kv = await env.PUSH.list({prefix, limit: 1000});
        for(const it of (kv.keys || [])) names.add(it.name);
      }catch(e){}
      return {keys: [...names].map(n => ({name:n})), list_complete: true};
    },
    async flush(){
      if(!puts.size && !dels.size) return true;
      const body = {puts: [...puts.entries()].map(([k,o]) => ({k, v:o.v, exp:o.exp})), dels: [...dels]};
      puts.clear(); dels.clear();
      await call('/batch', body, 'POST');
      return true;
    }
  };
}

export default {
  async fetch(req, env, ctx){
    const S = makeStore(env);
    const E = Object.assign({}, env, {PUSH: S});
    let res;
    try{
      res = await handleFetch(req, E);
    }catch(e){
      res = json({ok:false, err:'server', m:String((e && e.message) || e).slice(0, 160)}, 500);
    }
    try{ await S.flush(); }catch(e){}
    return res;
  },
  async scheduled(event, env, ctx){
    const S = makeStore(env);
    const E = Object.assign({}, env, {PUSH: S});
    try{ await handleScheduled(event, E); }catch(e){}
    try{ await S.flush(); }catch(e){}
  }
};
