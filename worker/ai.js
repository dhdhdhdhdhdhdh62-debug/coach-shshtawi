/* Coach Shshtawy — طبقة الـAI للمتدرب (Cloudflare Workers AI، من غير أي مفتاح خارجي)
   - POST /meal  {image, mime?}   → تحليل صورة وجبة → JSON منظم
   - POST /ai    {q, history?}    → سؤال عن تمرين/تغذية/راحة → رد عربي قصير
   التوثيق: توكن Firebase ID من نفس المشروع (نفس /notify). المفتاح الخاص مش هنا خالص.
   الحدود: 20 طلب في اليوم لكل مستخدم، وصورة أقصى 1.5 ميجا بعد التصغير على الموبايل. */

/* الموديلات دي متأخدة من كتالوج Cloudflare الرسمي (developers.cloudflare.com/workers-ai/llms.txt).
   بنجربها بالترتيب: أي موديل يتوقف أو يفشل، اللي بعده بيشتغل. */
/* اتجرب موديل أكبر (llama-4-scout) على ٣ صور: بيرجع رد فاضي في ٢ من ٣، وفي التالتة
   قال «كشري» على صورة فراخ. فاتشال، و11b-vision هو اللي بيرد صح وبسرعة (٢–٥ ثانية). */
const VISION_MODELS = [
  '@cf/meta/llama-3.2-11b-vision-instruct'
];
const TEXT_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/qwen/qwen3.8-27b',
  '@cf/mistralai/mistral-small-3.1-24b-instruct',
  '@cf/meta/llama-3.1-8b-instruct-fast'
];
const MAX_IMG_BYTES = 1_600_000;
const DAILY_LIMIT = 20;
const EXLIB_URL = 'https://dhdhdhdhdhdhdh62-debug.github.io/coach-shshtawi/trainee-app/exercise-details.js';

/* كلمات الأعراض: العبارات الطويلة زي ما هي، والكلمات القصيرة بحدود كلمة
   (من غير كده «المائل» و«المستوي» كانوا بيتقروا كأنهم «ألم»). */
const SAFETY_PHRASE = /(شد عضلي|تمزق|غثيان|دوخة|دوخه|دوّخة|إغماء|اغماء|تنميل|مش قادر أتحرك|مش قادر اتحرك|سخونية|إصابة|اصابة)/;
const SAFETY_WORD = /(^|[\s،,.؟?!])(و|ف|ب|ل|ك)?(ألم|الم|وجع|ورم|كسر|جرح|نزيف|صداع|حرارة)([\s،,.؟?!]|$)/;
function looksMedical(q){ const t = ' ' + String(q || '') + ' '; return SAFETY_PHRASE.test(t) || SAFETY_WORD.test(t); }

function json(o, status = 200){
  return new Response(JSON.stringify(o), {status, headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'no-store'}});
}

/* ---- حدود الاستهلاك: 20 طلب في اليوم لكل مستخدم ---- */
function cairoDate(){
  const f = new Intl.DateTimeFormat('en-GB', {timeZone:'Africa/Cairo', year:'numeric', month:'2-digit', day:'2-digit'});
  const p = {}; f.formatToParts(new Date()).forEach(x => { p[x.type] = x.value });
  return p.year + '-' + p.month + '-' + p.day;
}
async function underLimit(env, uid, kind){
  const key = 'ai:' + kind + ':' + uid + ':' + cairoDate();
  const n = Number(await env.PUSH.get(key) || 0);
  if(n >= DAILY_LIMIT) return false;
  await env.PUSH.put(key, String(n + 1), {expirationTtl: 172800});
  return true;
}

/* ---- تحويل base64/DataURL لبايتس ---- */
function toBytes(image){
  let s = String(image || '');
  const m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(s);
  if(m){ s = m[3]; }
  s = s.replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
  while(s.length % 4) s += '=';
  if(!/^[A-Za-z0-9+/=]+$/.test(s)) return null;
  if(s.length * 0.75 > MAX_IMG_BYTES) return {tooBig:true};
  let bin;
  try { bin = atob(s); } catch(e){ return null }
  const u = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}

/* ---- نص الرد من أي شكل بيرجعه الموديل (نص، وصف، أو كائن) ---- */
function textOf(r){
  if(r == null) return '';
  const c = (typeof r === 'object' && ('response' in r || 'description' in r || 'text' in r))
    ? (r.response != null ? r.response : (r.description != null ? r.description : r.text))
    : r;
  if(typeof c === 'string') return c;
  try{ return JSON.stringify(c); }catch(e){ return '' }
}

/* ---- استخراج JSON صالح من كلام الموديل ---- */
function parseJson(txt){
  let t = String(txt || '').trim();
  t = t.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if(a < 0 || b <= a) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch(e){ return null }
}
function num(x, max){
  const n = Number(String(x == null ? '' : x).replace(/[^\d.]/g, ''));
  if(!isFinite(n) || n < 0) return 0;
  return Math.min(Math.round(n), max);
}

/* ---- مكتبة التمارين: نسخة واحدة في KV، وبناخد الجزء اللي فيه اسم التمرين ---- */
async function exerciseContext(env, question){
  try{
    let lib = await env.PUSH.get('exlib');
    if(!lib){
      const r = await fetch(EXLIB_URL, {headers:{accept:'text/plain'}});
      if(!r.ok) return '';
      lib = (await r.text()).slice(0, 400000);
      await env.PUSH.put('exlib', lib, {expirationTtl: 86400});
    }
    const words = String(question || '').replace(/[؟?،,.:]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
    let best = -1, hit = '';
    for(const w of words){
      const i = lib.indexOf(w);
      if(i >= 0 && (best < 0 || w.length > hit.length)){ best = i; hit = w; }
    }
    if(best < 0) return '';
    return lib.slice(Math.max(0, best - 600), best + 1800);
  }catch(e){ return '' }
}

const FOOD_PROMPT = `أنت خبير تغذية مصري. حلّل صورة الأكل دي للمتدرب.
رجّع JSON بس، من غير أي كلام قبله أو بعده، بالشكل ده بالظبط:
{"is_food":true,"name":"اسم الأكل بالعربي","items":[{"name":"مكوّن أساسي","qty":"تقدير"}],"kcal_low":0,"kcal_high":0,"protein_g":0,"carbs_g":0,"fat_g":0}
قواعد:
- لو الصورة مش أكل أو مش واضحة: {"is_food":false}
- الأكل المصري (كشري، ملوخية، فول، طعمية، فتة، محشي): استخدم اسمه المصري.
- قدّر لحصة شخص واحد بس، زي اللي في الطبق.
- الأصناف الأساسية بس، ٥ كحد أقصى. متخترعش مكوّنات مش باينة.
- لو مش متأكد من الكمية، وسّع المدى (kcal_low أقل وkcal_high أعلى) بدل ما تخترع.
- متكتبش أي شرح خارج الـJSON.`;

const CHAT_SYSTEM = `أنت مساعد تدريب وتغذية في تطبيق الكابتن ششتاوي. بترد بالمصري البسيط.
قواعد صارمة:
- الرد ٤ إلى ٦ سطور بالكتير. من غير مصطلحات إنجليزي.
- أي كلام عن ألم أو إصابة أو دوخة أو أي عرض جسماني: متديش تشخيص ولا نصيحة علاجية. قول: "ده كلم الكابتن" وسبب مختصر في سطر واحد.
- لو فيه شرح من مكتبة التمارين بتاعة الكابتن في السياق، اعتمد عليه ومتخترعش.
- متوصفش أدوية أو مكملات بجرعات.
- لو السؤال مش عن تمرين أو تغذية أو راحة، رجّعه للكابتن بلطف.`;

/* شكل رد الوجبة الموحّد — للصورة وللتصحيح النصي */
function mealPayload(out, model){
  const items = Array.isArray(out && out.items)
    ? out.items.slice(0, 5).map(x => ({name:String((x && x.name) || '').slice(0, 60), qty:String((x && x.qty) || '').slice(0, 30)}))
    : [];
  let lo = num(out && out.kcal_low, 5000);
  let hi = num(out && out.kcal_high, 5000);
  const single = num(out && out.kcal, 5000);
  if(!lo && !hi && single){ lo = Math.round(single * 0.8); hi = Math.round(single * 1.2); }
  if(!lo || !hi){ lo = lo || hi; hi = hi || lo; }
  if(lo > hi){ const t = lo; lo = hi; hi = t; }
  return {
    ok: true,
    name: String((out && out.name) || '').slice(0, 80) || 'وجبة',
    kcal_low: lo,
    kcal_high: hi,
    protein_g: num(out && out.protein_g, 500),
    carbs_g: num(out && out.carbs_g, 900),
    fat_g: num(out && out.fat_g, 400),
    items: items,
    model: model,
    estimate: true
  };
}

export async function handleAI(req, env, url, deps){
  const {verifyAppToken} = deps || {};
  if(url.pathname !== '/meal' && url.pathname !== '/ai') return null;
  if(req.method !== 'POST') return json({ok:false, err:'method'}, 405);
  if(!env || !env.AI) return json({ok:false, err:'ai-unavailable'}, 503);

  const who = await verifyAppToken(String(req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  if(!who) return json({ok:false, err:'auth'}, 401);

  let b = {};
  try { b = await req.json(); } catch(e){ return json({ok:false, err:'bad-json'}, 400); }

  /* ===== صورة وجبة ===== */
  if(url.pathname === '/meal'){
    const bytes = toBytes(b && b.image);
    if(!bytes) return json({ok:false, err:'bad-image'}, 400);
    if(bytes.tooBig) return json({ok:false, err:'too-big', max:MAX_IMG_BYTES}, 413);
    /* لازم يبقى صورة فعلًا (JPEG/PNG/WEBP) — مش أي بايتس */
    const isJpg = bytes[0] === 0xFF && bytes[1] === 0xD8;
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47;
    const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    if(!isJpg && !isPng && !isWebp) return json({ok:false, err:'bad-image'}, 400);
    if(!(await underLimit(env, who.sub, 'meal'))) return json({ok:false, err:'limit'}, 429);

    let out = null, usedModel = '';
    const tries = [];
    /* للمقارنة: تقدر تفرض موديل معين من الـbody (لازم يكون من القايمة المسموحة) */
    const forced = String((b && b.model) || '');
    const models = VISION_MODELS.indexOf(forced) >= 0 ? [forced] : VISION_MODELS;
    /* بعض موديلات Vision من Meta محتاجة موافقة مرة واحدة على الترخيص: بنبعت 'agree' مرة وبنعيد */
    let agreed = false;
    async function agreeOnce(model){
      if(agreed) return;
      agreed = true;
      try{ await env.AI.run(model, {prompt: 'agree', max_tokens: 8}); }catch(e){}
    }
    for(const model of models){
      for(let attempt = 0; attempt < 2 && !out; attempt++){
        try{
          const r = await env.AI.run(model, {
            image: [...bytes],
            prompt: FOOD_PROMPT + (attempt ? '\nرجّع JSON صالح بس، من غير أي كلام.' : ''),
            max_tokens: 400
          });
          const raw = textOf(r);
          out = parseJson(raw);
          if(out) usedModel = model;
          else tries.push(model + ':not-json:' + raw.slice(0, 60));
        }catch(e){
          const msg = String((e && e.message) || e).slice(0, 120);
          tries.push(model + ':' + msg);
          out = null;
          if(/agree|5016/i.test(msg)){
            await agreeOnce(model);
            try{
              const r2 = await env.AI.run(model, {image: [...bytes], prompt: FOOD_PROMPT, max_tokens: 400});
              out = parseJson(textOf(r2));
              if(out) usedModel = model;
            }catch(e2){ tries.push(model + ':after-agree:' + String((e2 && e2.message) || e2).slice(0, 90)); }
          }
        }
      }
      if(out) break;
    }
    if(!out) return json({ok:false, err:'ai-failed', detail: tries.join(' | ').slice(0, 600)}, 502);
    if(out.is_food === false) return json({ok:false, err:'not-food'}, 200);
    return json(mealPayload(out, usedModel));
  }

  /* ===== تصحيح وجبة بالنص: نفس شكل JSON بتاع الصورة ===== */
  if(url.pathname === '/ai' && b && b.mode === 'meal'){
    const desc = String((b && b.q) || '').trim().slice(0, 300);
    if(!desc) return json({ok:false, err:'empty'}, 400);
    if(!(await underLimit(env, who.sub, 'meal'))) return json({ok:false, err:'limit'}, 429);
    const prompt = FOOD_PROMPT + '\nالمتدرب قال إن الأكل: ' + desc;
    const tries2 = [];
    for(const model of TEXT_MODELS){
      try{
        const r = await env.AI.run(model, {messages:[{role:'user', content: prompt}], max_tokens: 350});
        const out2 = parseJson(textOf(r));
        if(out2 && out2.name) return json(mealPayload(out2, model));
        tries2.push(model + ':not-json');
      }catch(e){ tries2.push(model + ':' + String((e && e.message) || e).slice(0, 90)); }
    }
    return json({ok:false, err:'ai-failed', detail: tries2.join(' | ').slice(0, 400)}, 502);
  }

  /* ===== سؤال نصي ===== */
  const q = String((b && b.q) || '').trim().slice(0, 600);
  if(!q) return json({ok:false, err:'empty'}, 400);
  if(!(await underLimit(env, who.sub, 'ai'))) return json({ok:false, err:'limit'}, 429);

  /* حاجز أمان قبل ما السؤال يروح للموديل خالص */
  if(looksMedical(q)){
    return json({ok:true, answer:'الكلام ده عن وجع أو إصابة، وأنا مش بدي تشخيص. كلم الكابتن وهو اللي يقولك تكمل ولا تستريح.', refer:'coach', estimate:false});
  }

  const ctx = await exerciseContext(env, q);
  const history = Array.isArray(b && b.history) ? b.history.slice(-6) : [];
  const messages = [{role:'system', content: CHAT_SYSTEM + (ctx ? ('\n\nمن مكتبة تمارين الكابتن (مقتطف):\n' + ctx) : '')}];
  for(const h of history){
    const role = h && h.role === 'assistant' ? 'assistant' : 'user';
    const content = String((h && h.content) || '').slice(0, 600);
    if(content) messages.push({role, content});
  }
  messages.push({role:'user', content: q});

  const tries = [];
  for(const model of TEXT_MODELS){
    try{
      const r = await env.AI.run(model, {messages, max_tokens: 350});
      const answer = String(textOf(r) || '').trim().slice(0, 1200);
      if(answer) return json({ok:true, answer: answer, model: model, usedLibrary: !!ctx, estimate:false});
      tries.push(model + ':empty');
    }catch(e){ tries.push(model + ':' + String((e && e.message) || e).slice(0, 90)); }
  }
  return json({ok:false, err:'ai-failed', detail: tries.join(' | ').slice(0, 600)}, 502);
}
