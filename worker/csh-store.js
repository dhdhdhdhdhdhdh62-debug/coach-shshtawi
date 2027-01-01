/* csh-store — مخزن اشتراكات الإشعارات، وركر مستقل.
   السبب: الوركر الكبير (csh-push) بيترفع من أكتر من وكيل، وكل رفعة كانت بتمسح ربط
   المخزن، فتسجيل الأجهزة يقع. الوركر ده محدش بيلمسه: بيحفظ الاشتراكات في Durable Object
   (مفيش حد يومي)، وبينسخها في KV كمان عشان أي نسخة من csh-push تقدر تبعت.
   مفيش فيه أي مفتاح إرسال (VAPID) — الإرسال بيفضل في csh-push. */

function json(o, status = 200){
  return new Response(JSON.stringify(o), {status, headers:{
    'content-type':'application/json','access-control-allow-origin':'*','cache-control':'no-store'}});
}
const tailOf = (ep) => String(ep || '').slice(-24);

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
        return json({ok:true, items});
      }
      if(op === 'batch'){
        const puts = Array.isArray(b.puts) ? b.puts : [];
        const dels = Array.isArray(b.dels) ? b.dels : [];
        for(const it of puts){
          const k = String(it.k||''); if(!k) continue;
          this.sql.exec("INSERT OR REPLACE INTO kv (k,v,exp) VALUES (?,?,?)", k, String(it.v == null ? '' : it.v), Number(it.exp||0));
        }
        for(const k of dels) this.sql.exec("DELETE FROM kv WHERE k = ?", String(k));
        return json({ok:true, n: puts.length, d: dels.length});
      }
      return json({ok:false, err:'op'}, 400);
    }catch(e){ return json({ok:false, err:String((e&&e.message)||e)}, 500); }
  }
}

export default {
  async fetch(req, env){
    const url = new URL(req.url);
    if(req.method === 'OPTIONS'){
      return new Response(null, {status:204, headers:{
        'access-control-allow-origin':'*','access-control-allow-headers':'content-type',
        'access-control-allow-methods':'GET,POST,OPTIONS'}});
    }
    const stub = env.STORE.get(env.STORE.idFromName('main'));
    const call = async (op, body) => {
      const r = await stub.fetch('https://do/' + op, {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(body || {})});
      const j = await r.json();
      if(!j || j.ok !== true) throw new Error('store-' + op);
      return j;
    };
    /* نسخة في KV كمان: أي نسخة قديمة من csh-push بتقرا الاشتراكات من KV، فبنخليها تلاقيها.
       لو حد الكتابة اليومي خلص، بنكمل عادي — المخزن الأساسي هو Durable Object. */
    const mirror = async (items) => {
      for(const it of items){ try{ await env.PUSH.put(it.k, it.v, it.ttl ? {expirationTtl: it.ttl} : undefined); }catch(e){} }
    };

    try{
      if(url.pathname === '/subscribe' && req.method === 'POST'){
        let b; try{ b = await req.json(); }catch(e){ return json({ok:false, err:'bad-json'}, 400); }
        const sub = b && b.sub;
        if(!sub || !sub.endpoint) return json({ok:false, err:'no-sub'}, 400);
        const tail = tailOf(sub.endpoint);
        const role = (b.role === 'trainee' ? 'trainee' : 'coach');
        const meta = JSON.stringify({at:Date.now(), ua:String(b.ua||'').slice(0,120), role, tid:String(b.tid||'').slice(0,40)});
        const subRaw = JSON.stringify(sub);
        await call('batch', {puts:[
          {k:'s:'+tail, v:subRaw, exp:0},
          {k:'meta:'+tail, v:meta, exp:0},
          {k:'newest', v:JSON.stringify({at:Date.now(), tail, role}), exp:0}
        ]});
        await mirror([{k:'s:'+tail, v:subRaw}, {k:'meta:'+tail, v:meta}]);
        return json({ok:true});
      }

      if(url.pathname === '/health'){
        const k = url.searchParams.get('k') || '';
        if(!k) return json({ok:true, known:false, seenAt:0, lastAt:0, gone:false, goneAt:0});
        let raw = null;
        try{ const j = await call('get', {k:'s:'+k}); raw = j.v; }catch(e){}
        if(!raw){ try{ raw = await env.PUSH.get('s:'+k); }catch(e){} }   /* ترحيل: اشتراك قديم في KV */
        let seen = 0, last = 0, gone = 0;
        try{ const j = await call('get', {k:'seen:'+k}); seen = Number(j.v||0)||0; }catch(e){}
        try{ const j = await call('get', {k:'last:'+k}); if(j.v){ try{ last = Number(JSON.parse(j.v).at||0)||0; }catch(e){} } }catch(e){}
        try{ const j = await call('get', {k:'gone:'+k}); gone = Number(j.v||0)||0; }catch(e){}
        const seenAt = Math.max(seen, last);
        return json({ok:true, known: !!raw, seenAt, lastAt: last, gone: !!gone, goneAt: gone});
      }

      if(url.pathname === '/seen'){
        const k = url.searchParams.get('k') || '';
        if(String(k).length < 8) return json({ok:false, err:'k'}, 400);
        /* كتابة واحدة كل 6 ساعات كفاية — مش عايزين كتابة مع كل إشعار */
        let prev = 0;
        try{ const j = await call('get', {k:'seen:'+k}); prev = Number(j.v||0)||0; }catch(e){}
        if(Date.now() - prev > 6*3600*1000){
          await call('batch', {puts:[{k:'seen:'+k, v:String(Date.now()), exp:Date.now()+30*86400*1000}]});
        }
        return json({ok:true});
      }

      if(url.pathname === '/last'){
        const k = url.searchParams.get('k') || '';
        let v = null;
        try{ const j = await call('get', {k:'last:'+k}); v = j.v; }catch(e){}
        if(!v){ try{ v = await env.PUSH.get('last:'+k); }catch(e){} }
        if(!v) return json({ok:false}, 404);
        return json(Object.assign({ok:true}, JSON.parse(v)));
      }

      /* كتابة مجمّعة — الوركر التاني بيحفظ بها (آخر إشعار، علامة «وصل»، «انتهى») */
      if(url.pathname === '/batch' && req.method === 'POST'){
        let b; try{ b = await req.json(); }catch(e){ return json({ok:false, err:'bad-json'}, 400); }
        const puts = (Array.isArray(b.puts) ? b.puts : []).map(x => ({k:String(x.k||''), v:String(x.v==null?'':x.v), exp:Number(x.exp||0)})).filter(x => x.k);
        const dels = (Array.isArray(b.dels) ? b.dels : []).map(String).filter(Boolean);
        if(puts.length) await call('batch', {puts});
        if(dels.length) await call('batch', {dels});
        return json({ok:true, n: puts.length, d: dels.length});
      }

      /* قايمة مفاتيح ببادئة معيّنة */
      if(url.pathname === '/list'){
        const prefix = url.searchParams.get('prefix') || '';
        const j = await call('list', {prefix});
        return json({ok:true, items: (j.items||[]).map(it => ({k:it.k, v:it.v}))});
      }

      /* قراءة مفتاح واحد — للوركر التاني (csh-push) لما يدور على اشتراك مش عنده */
      if(url.pathname === '/get'){
        const k = url.searchParams.get('k') || '';
        if(!k) return json({ok:false, err:'k'}, 400);
        let v = null;
        try{ const j = await call('get', {k}); v = j.v; }catch(e){}
        if(v == null){ try{ v = await env.PUSH.get(k); }catch(e){} }
        return json({ok:true, v: v});
      }

      /* كل الاشتراكات مرة واحدة — الوركر التاني بيبعت على أساسها */
      if(url.pathname === '/dump'){
        const items = [];
        for(const pre of ['s:', 'meta:']){
          try{ const j = await call('list', {prefix: pre}); for(const it of (j.items||[])) items.push(it); }catch(e){}
        }
        return json({ok:true, items});
      }

      if(url.pathname === '/newest'){
        try{ const j = await call('get', {k:'newest'}); return json(j.v ? Object.assign({ok:true}, JSON.parse(j.v)) : {ok:true, at:0}); }
        catch(e){ return json({ok:false, err:'busy'}, 503); }
      }

      /* قايمة الأجهزة المسجلة (ذيل الرابط والدور بس) — للدعم والمراقبة */
      if(url.pathname === '/subs'){
        const out = [];
        try{
          const list = await call('list', {prefix:'s:'});
          for(const it of (list.items||[])) out.push({tail: it.k.slice(2), role:'?'});
        }catch(e){}
        return json({ok:true, count: out.length, subs: out});
      }

      if(url.pathname === '/forget' && req.method === 'POST'){
        const k = url.searchParams.get('k') || '';
        if(String(k).length < 8) return json({ok:false, err:'k'}, 400);
        await call('batch', {dels:['s:'+k, 'meta:'+k, 'last:'+k, 'seen:'+k, 'gone:'+k]});
        try{ await env.PUSH.delete('s:'+k); }catch(e){}
        /* لو المفتاح ده هو «آخر جهاز سجّل»، بنشيل العلامة عشان ما تفضلش مضللة */
        try{
          const j = await call('get', {k:'newest'});
          if(j.v && String(JSON.parse(j.v).tail||'') === k) await call('batch', {dels:['newest']});
        }catch(e){}
        return json({ok:true});
      }

      return json({ok:false, err:'not-found'}, 404);
    }catch(e){
      return json({ok:false, err:'server', m:String((e&&e.message)||e).slice(0,160)}, 500);
    }
  }
};
