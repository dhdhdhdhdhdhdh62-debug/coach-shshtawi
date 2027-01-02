/* صفحة «الأوزان» في تطبيق الكابتن
   مكان واحد بيوصل فيه كل وزن بعته المتدرب: بحث بالاسم، تختار اللاعب، تلاقي كل اللي بعته
   (مش آخر جلسة بس) مقسّم أسبوع بأسبوع وجوّه كل أسبوع بالأيام (اليوم الأول صدر وظهر، التاني كتف وأذرع…)،
   ومقارنة يوم بيوم بين أي أسبوعين (نفس اليوم قصاد نفس اليوم)، ووزن الجسم لو بيسجله.
   بتقرا من اللي محفوظ على الجهاز (csh_logs_v1 و csh_measurements_v1) اللي بيتسحب من سجلات
   المتدرب في السحابة — يعني بتفتح أوفلاين، وبتتحدّث لوحدها لما يوصل جديد وهي مفتوحة. */
(function(){
'use strict';
if(window.__cshWeightsPage)return;
window.__cshWeightsPage=true;

var PAGE='weights', S={ q:'', c:'', wA:'', wB:'' }, LASTPULL={}, LASTSIG='', LASTALL=0, TICK=null;

function $(id){ return document.getElementById(id); }
function jget(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v; }catch(e){ return d; } }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function num(v){ var n=Number(v); return isFinite(n)?n:null; }
function fmt(n){ var x=num(n); if(x==null)return '—'; x=Math.round(x*10)/10; return String(x); }
function pad(n){ return (n<10?'0':'')+n; }
function iso(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function parseD(s){ var p=String(s||'').split('-'); if(p.length!==3)return null; var d=new Date(Number(p[0]),Number(p[1])-1,Number(p[2]),12,0,0); return isNaN(d.getTime())?null:d; }
/* بداية الأسبوع السبت — نفس تقسيم الأسبوع المستخدم في باقي التطبيق */
function weekStart(s){ var d=parseD(s); if(!d)return ''; d.setDate(d.getDate()-(d.getDay()+1)%7); return iso(d); }
function addDays(s,n){ var d=parseD(s); if(!d)return ''; d.setDate(d.getDate()+n); return iso(d); }
function dFull(s){ var d=parseD(s); return d?(pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()):String(s||''); }
function dShort(s){ var d=parseD(s); return d?(pad(d.getDate())+'/'+pad(d.getMonth()+1)):String(s||''); }
/* الاسم العربي أساسي (من السجل، ولو لسه إنجليزي بيتحوّل من رقم التمرين)، والإنجليزي صغير تحته */
function nm(l){
  var id=l&&l.exerciseId?String(l.exerciseId):'';
  try{ var a=id&&window.CSH_ARNAME&&window.CSH_ARNAME[id]; if(a)return a; }catch(e){}
  return String((l&&l.exercise)||'تمرين').replace(/\s+/g,' ').trim();
}
function enOf(l){
  var id=l&&l.exerciseId?String(l.exerciseId):'';
  try{ var e=id&&window.CSH_ENNAME&&window.CSH_ENNAME[id]; if(e)return e; }catch(e){}
  var raw=String((l&&l.exercise)||'').trim();
  /* لو الاسم المتخزن إنجليزي أصلًا (مفيش رقم تمرين)، نعرضه هو تحت العربي */
  if(raw&&/^[\x20-\x7F]+$/.test(raw)) return raw;
  return '';
}
function enHtml(l){
  var e=enOf(l), ar=nm(l);
  return (e&&e!==ar)?'<small class="cshw-en">'+esc(e)+'</small>':'';
}
function ago(dstr){
  var a=parseD(dstr); if(!a)return '';
  var t=new Date(); t.setHours(0,0,0,0);
  var n=Math.round((t-a)/86400000);
  if(n===0)return 'النهاردة'; if(n===1)return 'امبارح'; if(n>1)return 'من '+n+' يوم';
  return '';
}
/* بحث عربي مرن: بيتجاهل التشكيل والهمزات والتاء المربوطة */
function norm(s){
  return String(s==null?'':s)
    .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
    .replace(/[^\u0621-\u064Aa-zA-Z0-9]/g,'').toLowerCase();
}
function topOf(l){
  var m=0;
  if(l&&Array.isArray(l.perSet)) l.perSet.forEach(function(q){ var w=num(q&&q.weight); if(w!=null&&w>m)m=w; });
  if(!m){ var w2=num(l&&l.weight); if(w2!=null&&w2>m)m=w2; }
  return m;
}
/* العدات والأوزان زي ما المتدرب شافها في تطبيقه: وزن×عدة لكل جولة */
function setTxt(l){
  var ps=Array.isArray(l&&l.perSet)?l.perSet.filter(function(q){ return q&&num(q.weight)!=null&&num(q.reps)!=null; }):[];
  if(ps.length){
    var anyW=ps.some(function(q){ return num(q.weight)>0; });
    if(!anyW) return ps.slice(0,8).map(function(q){ return fmt(q.reps)+' عدة'; }).join(' · ');
    return ps.slice(0,8).map(function(q){ return fmt(q.weight)+'×'+fmt(q.reps); }).join(' · ')+' كجم';
  }
  var s=num(l&&l.sets)||0, r=num(l&&l.reps)||0, w=num(l&&l.weight)||0;
  if(s&&r) return s+'×'+r+(w?' · '+fmt(w)+' كجم':'');
  return w?fmt(w)+' كجم':'—';
}
function dcell(df,unit){
  var u=unit?' '+unit:'';
  if(df==null) return '<span class="cshw-new">جديد</span>';
  if(!df) return '<span class="cshw-eq">زي اللي قبله</span>';
  return df>0
    ? '<span class="cshw-up">أعلى بـ <bdi dir="ltr">'+fmt(Math.abs(df))+'</bdi>'+u+'</span>'
    : '<span class="cshw-dn">أقل بـ <bdi dir="ltr">'+fmt(Math.abs(df))+'</bdi>'+u+'</span>';
}

function clients(){ var a=jget('csh_clients_v1',[]); return Array.isArray(a)?a.filter(function(c){return c&&c.id!=null}):[]; }
function collect(cid){
  var logs=jget('csh_logs_v1',[]).filter(function(l){
    return l && String(l.clientId)===String(cid) && l.exercise && /^\d{4}-\d{2}-\d{2}$/.test(String(l.date||''));
  });
  logs.sort(function(a,b){
    return String(b.date).localeCompare(String(a.date)) || (Number(b.createdAt)||0)-(Number(a.createdAt)||0);
  });
  var body=jget('csh_measurements_v1',[]).filter(function(m){
    return m && String(m.clientId)===String(cid) && /^\d{4}-\d{2}-\d{2}$/.test(String(m.date||'')) && num(m.weight)>0;
  });
  body.sort(function(a,b){ return String(b.date).localeCompare(String(a.date)); });
  return { logs:logs, body:body };
}
function weeksOf(logs){
  var seen={}, out=[];
  logs.forEach(function(l){ var w=weekStart(l.date); if(w&&!seen[w]){ seen[w]=1; out.push(w); } });
  return out.sort();
}
/* اسم التمرين → أسبوع → أعلى وزن فيه */
function topsByWeek(logs){
  var m={};
  logs.forEach(function(l){
    var n=nm(l), w=weekStart(l.date), t=topOf(l);
    if(!w)return;
    var e=m[n]||(m[n]={}), o=e[w];
    if(!o||t>o.top) e[w]={ top:t, date:l.date };
  });
  return m;
}
function brief(cid){
  var d=collect(cid), top=0;
  d.logs.forEach(function(l){ var t=topOf(l); if(t>top)top=t; });
  return { n:d.logs.length, last:(d.logs[0]&&d.logs[0].date)||'', top:top, body:d.body[0]||null };
}

/* ===== برنامج المتدرب: أيامه، اسم كل يوم، والتمرين اللي في أنهي يوم ===== */
function progOf(cid){
  var all=jget('coachShshtawyPrograms',[]);
  if(!Array.isArray(all)||!all.length)return null;
  var links=jget('csh_online_links_v1',{})||{}, l=links[cid]||null;
  var pm=jget('csh_link_prog_v1',{})||{};
  var pid=(l&&l.pid!=null)?l.pid:(pm[cid]!=null?pm[cid]:null);
  var p=null;
  if(pid!=null)p=all.filter(function(x){return x&&String(x.id)===String(pid)})[0]||null;
  if(!p&&l&&l.program){var by=all.filter(function(x){return x&&x.name===l.program});if(by.length===1)p=by[0]}
  return p||null;
}
function dayPlan(cid){
  var p=progOf(cid), out={names:[],focus:[],exDay:{}};
  if(!p)return out;
  (p.days||[]).forEach(function(d,i){
    if(typeof d==='string')out.names[i]=d;
    else if(d&&typeof d==='object'){out.names[i]=String(d.name||'');out.focus[i]=String(d.focus||'')}
  });
  (p.items||[]).forEach(function(it){
    if(it&&it.id!=null&&out.exDay[String(it.id)]==null)out.exDay[String(it.id)]=Number(it.day)||0;
  });
  return out;
}
var WDAYS=['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function dayTitle(plan,d){
  if(d<0)return 'من غير يوم محدد';
  var n=String((plan&&plan.names&&plan.names[d])||'').trim();
  var f=String((plan&&plan.focus&&plan.focus[d])||'').trim();
  var t=/^يوم/.test(n)?n:('يوم '+(d+1)+(n?' · '+n:''));
  if(f&&t.indexOf(f)<0)t+=' · '+f;
  return t;
}
/* أنهي يوم تدريب فيه السجل: رقم اليوم اللي المتدرب سجّل تحته، ولو مش موجود من برنامج المتدرب */
function dayOf(l,plan){
  if(l&&l.pday!=null&&l.pday!==''){var d=Number(l.pday);if(isFinite(d)&&d>=0)return d}
  var k=(l&&l.exerciseId!=null)?String(l.exerciseId):'';
  if(k&&plan&&plan.exDay&&plan.exDay[k]!=null)return plan.exDay[k];
  return -1;
}
function volOf(l){
  var ps=Array.isArray(l&&l.perSet)?l.perSet.filter(function(q){return q&&num(q.weight)!=null&&num(q.reps)!=null}):[];
  if(ps.length)return ps.reduce(function(a,q){return a+(num(q.weight)||0)*(num(q.reps)||0)},0);
  var v=num(l&&l.volume);if(v)return v;
  return (num(l&&l.sets)||0)*(num(l&&l.reps)||0)*(num(l&&l.weight)||0);
}
function setsOf(l){
  var ps=Array.isArray(l&&l.perSet)?l.perSet.filter(function(q){return q&&num(q.weight)!=null&&num(q.reps)!=null}):[];
  return ps.length?ps.length:(num(l&&l.sets)||0);
}
function fnum(x){
  var n=num(x); if(n==null)return '—';
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
function keyOrder(k){
  if(k[0]==='d')return Number(k.slice(1));
  if(k[0]==='w')return (Number(k.slice(1))+1)%7;
  return 99;
}
function keyTitle(k,plan){
  if(k[0]==='d')return dayTitle(plan,Number(k.slice(1)));
  if(k[0]==='w')return WDAYS[Number(k.slice(1))]||'يوم';
  return 'من غير يوم محدد';
}
/* تجميع سجلات أسبوع بالأيام: أيام البرنامج لو موجودة، وإلا أيام الأسبوع */
function groupLogs(ls,plan){
  var hasPlan=!!(plan&&((plan.names&&plan.names.length)||Object.keys(plan.exDay||{}).length));
  var g={}, extra=[];
  ls.forEach(function(l){
    var k;
    if(hasPlan){var d=dayOf(l,plan);k=d>=0?('d'+d):'x'}
    else{var dd=parseD(l.date);k=dd?('w'+dd.getDay()):'x'}
    if(k==='x'){extra.push(l);return}
    (g[k]=g[k]||[]).push(l);
  });
  var keys=Object.keys(g).sort(function(a,b){return keyOrder(a)-keyOrder(b)});
  return {hasPlan:hasPlan,groups:keys.map(function(k){return {key:k,title:keyTitle(k,plan),logs:g[k]}}),extra:extra};
}
/* ملخص اليوم: كام تمرين، كام جولة، إجمالي الحجم، وأعلى وزن لكل تمرين */
function dayStats(ls){
  var ex={}, vol=0, sets=0;
  (ls||[]).forEach(function(l){
    vol+=volOf(l); sets+=setsOf(l);
    var k=(l&&l.exerciseId!=null)?('i'+l.exerciseId):('n'+nm(l));
    var t=topOf(l);
    if(!ex[k]||t>ex[k].top)ex[k]={top:t,row:l};
  });
  return {n:Object.keys(ex).length,sets:sets,vol:vol,ex:ex};
}
function daySummary(ls){
  if(!ls||!ls.length)return '<span class="cshw-mut">مفيش تسجيل</span>';
  var s=dayStats(ls);
  return '<b>'+fmt(s.n)+'</b> تمرين · <b>'+fmt(s.sets)+'</b> جولة · <b>'+fnum(s.vol)+'</b> كجم';
}
function bodyBlock(ms){
  if(!ms.length) return '';
  var a=ms[0], b=ms[1], w=num(a.weight), delta='';
  if(b){
    var df=Math.round((w-num(b.weight))*10)/10;
    delta='<div class="cshw-bwd">'+dcell(df,'كجم')+' <span class="cshw-mut">عن <bdi dir="ltr">'+dFull(b.date)+'</bdi></span></div>';
  }
  var rows=ms.slice(0,5).map(function(m,i){
    var p=ms[i+1], d='';
    if(p){
      var df=Math.round((num(m.weight)-num(p.weight))*10)/10;
      d=df>0?'<span class="cshw-up">+'+fmt(Math.abs(df))+'</span>':df<0?'<span class="cshw-dn">-'+fmt(Math.abs(df))+'</span>':'<span class="cshw-eq">=</span>';
    }
    return '<div class="cshw-bwr"><bdi dir="ltr">'+dFull(m.date)+'</bdi><b>'+fmt(m.weight)+' كجم</b><span>'+d+'</span></div>';
  }).join('');
  return '<div class="cshw-h">وزن الجسم</div>'+
    '<div class="cshw-bw"><div class="cshw-bwl"><b>'+fmt(w)+' كجم</b><span class="cshw-mut"><bdi dir="ltr">'+dFull(a.date)+'</bdi></span></div>'+delta+'</div>'+
    (ms.length>1?'<div class="cshw-bws">'+rows+'</div>':'');
}

/* مقارنة أسبوعين: زرارين جنب بعض، كل واحد بيختار منه الأسبوع */
function weekSelects(weeks){
  var opts=function(sel){
    return weeks.slice().reverse().map(function(w){
      /* علامات LTR حوالين المدى عشان التاريخ ما يتقلبش في الواجهة العربي */
      return '<option value="'+esc(w)+'"'+(w===sel?' selected':'')+'>'+'\u2066'+dShort(w)+' – '+dShort(addDays(w,6))+'\u2069'+'</option>';
    }).join('');
  };
  return '<div class="cshw-wk2">'+
    '<label class="cshw-wbtn"><span>الأسبوع الأول</span><div class="cshw-wsel"><select data-wk="a">'+opts(S.wA)+'</select><i aria-hidden="true">⌄</i></div></label>'+
    '<label class="cshw-wbtn"><span>الأسبوع التاني</span><div class="cshw-wsel"><select data-wk="b">'+opts(S.wB)+'</select><i aria-hidden="true">⌄</i></div></label>'+
  '</div>';
}
/* المقارنة يوم بيوم: كل يوم تدريب قصاد نفس اليوم في الأسبوع التاني — مش الأسبوع كله قصاد الأسبوع كله */
function compareBlock(cid,logs,weeks){
  if(!logs.length||!weeks.length)return '';
  var h='<div class="cshw-h">مقارنة يوم بيوم</div>';
  if(weeks.length<2)return h+'<div class="cshw-empty">لسه أسبوع واحد بس. المقارنة هتظهر أول ما يبعت أسبوع تاني.</div>';
  var wA=(S.wA&&weeks.indexOf(S.wA)>=0)?S.wA:weeks[weeks.length-2];
  var wB=(S.wB&&weeks.indexOf(S.wB)>=0)?S.wB:weeks[weeks.length-1];
  S.wA=wA;S.wB=wB;
  h+=weekSelects(weeks);
  if(wA===wB)return h+'<div class="cshw-empty">اخترت نفس الأسبوع في الاتنين — غيّر واحد منهم عشان تشوف الفرق.</div>';
  var plan=dayPlan(cid), inA=[], inB=[];
  logs.forEach(function(l){var w=weekStart(l.date);if(w===wA)inA.push(l);else if(w===wB)inB.push(l)});
  if(!inA.length&&!inB.length)return h+'<div class="cshw-empty">مفيش سجلات في الأسبوعين دول.</div>';
  var A=groupLogs(inA,plan), B=groupLogs(inB,plan), by={}, order=[];
  A.groups.concat(B.groups).forEach(function(g){ if(!by[g.key]){by[g.key]={key:g.key,a:[],b:[]};order.push(g.key)} });
  A.groups.forEach(function(g){ by[g.key].a=g.logs });
  B.groups.forEach(function(g){ by[g.key].b=g.logs });
  if(A.extra.length||B.extra.length){ by.x={key:'x',a:A.extra,b:B.extra}; order.push('x'); }
  order.sort(function(x,y){return keyOrder(x)-keyOrder(y)});
  h+='<div class="cshw-mut cshw-note">كل يوم قصاد نفس اليوم: الأول <bdi dir="ltr">'+dShort(wA)+'</bdi> · التاني <bdi dir="ltr">'+dShort(wB)+'</bdi></div>';
  order.forEach(function(k){
    var box=by[k], a=box.a||[], b=box.b||[], sa=dayStats(a), sb=dayStats(b);
    h+='<div class="cshw-day"><div class="cshw-dayh"><b>'+esc(keyTitle(k,plan))+'</b>'+
      '<span class="cshw-mut">'+((a.length||b.length)?(fmt(a.length)+' سجل في الأول · '+fmt(b.length)+' في التاني'):'مفيش تسجيل في الأسبوعين')+'</span></div>';
    h+='<div class="cshw-dsum">'+
      '<div><span>الأول <bdi dir="ltr">'+dShort(wA)+'</bdi></span><div>'+daySummary(a)+'</div></div>'+
      '<div><span>التاني <bdi dir="ltr">'+dShort(wB)+'</bdi></span><div>'+daySummary(b)+'</div></div>'+
      '</div>';
    if(a.length&&b.length){
      var dv=Math.round(sb.vol-sa.vol);
      h+='<div class="cshw-mut cshw-note">حجم اليوم: '+(dv===0?'نفس الحجم':(dv>0?'أعلى بـ '+fnum(Math.abs(dv))+' كجم':'أقل بـ '+fnum(Math.abs(dv))+' كجم'))+'</div>';
    }
    var keys={}, rows=[];
    Object.keys(sa.ex).forEach(function(x){keys[x]=1});
    Object.keys(sb.ex).forEach(function(x){keys[x]=1});
    Object.keys(keys).forEach(function(x){
      var ea=sa.ex[x], eb=sb.ex[x], row=(eb||ea).row;
      /* الوزن 0 معناه تمرين بوزن الجسم، فمش بنكتب 0 ولا بنحسب فرق عليه */
      var at=ea?(ea.top>0?ea.top:null):null, bt=eb?(eb.top>0?eb.top:null):null;
      var df=(ea&&eb)?((at!=null&&bt!=null)?Math.round((bt-at)*10)/10:0):null;
      rows.push({n:nm(row),row:row,a:at,b:bt,df:df,inA:!!ea,inB:!!eb});
    });
    rows.sort(function(p,q){
      var dp=(p.df==null?-1e9:p.df), dq=(q.df==null?-1e9:q.df);
      return (dq-dp)||String(p.n).localeCompare(String(q.n));
    });
    h+='<div class="cshw-scroll"><table class="cshw-tbl"><thead><tr><th class="n">التمرين</th>'+
      '<th><bdi dir="ltr">'+dShort(wA)+'</bdi></th><th><bdi dir="ltr">'+dShort(wB)+'</bdi></th><th>الفرق</th></tr></thead><tbody>';
    rows.forEach(function(r){
      var dc=(r.inA&&r.inB)?dcell(r.df):(r.inB?'<span class="cshw-new">جديد</span>':'<span class="cshw-mut">مبعوتش</span>');
      h+='<tr><td class="n">'+esc(r.n)+enHtml(r.row)+'</td><td>'+(r.a==null?'—':fmt(r.a))+'</td><td><b>'+(r.b==null?'—':fmt(r.b))+'</b></td><td>'+dc+'</td></tr>';
    });
    h+='</tbody></table></div></div>';
  });
  return h+'<div class="cshw-mut cshw-note">الفرق = الأسبوع التاني ناقص الأول (كجم) لكل تمرين في نفس اليوم</div>';
}
function progBlock(logs,weeks){
  if(weeks.length<2) return '';
  var tw=topsByWeek(logs);
  var names=Object.keys(tw).filter(function(n){
    var ws2=Object.keys(tw[n]);
    if(ws2.length<2)return false;
    return ws2.some(function(w){ return tw[n][w].top>0; });
  });
  if(!names.length) return '';
  names.sort(function(a,b){
    var ca=Object.keys(tw[a]).length, cb=Object.keys(tw[b]).length;
    return (cb-ca)||String(a).localeCompare(String(b));
  });
  var total=names.length, CAP=15, more=total>CAP;
  names=names.slice(0,CAP);
  var ws=weeks.slice(-12), cut=weeks.length>ws.length;
  var h='<div class="cshw-h">أسبوع بأسبوع</div>';
  h+='<div class="cshw-mut cshw-note">أعلى وزن في كل أسبوع (كجم)'+(cut?' — آخر '+ws.length+' أسابيع من '+weeks.length:'')+'</div>';
  h+='<div class="cshw-scroll"><table class="cshw-tbl cshw-prog"><thead><tr><th class="n">التمرين</th>';
  ws.forEach(function(w){ h+='<th><bdi dir="ltr">'+dShort(w)+'</bdi></th>'; });
  h+='<th>الفرق</th></tr></thead><tbody>';
  var sample2={};
  logs.forEach(function(l){ var n2=nm(l); if(!sample2[n2])sample2[n2]=l; });
  names.forEach(function(n){
    h+='<tr><td class="n">'+esc(n)+enHtml(sample2[n])+'</td>';
    var vals=[];
    ws.forEach(function(w){
      var e=tw[n][w];
      if(e){ vals.push(e.top); h+='<td>'+fmt(e.top)+'</td>'; }
      else h+='<td class="cshw-dot">·</td>';
    });
    var first=vals[0], last=vals[vals.length-1];
    h+='<td>'+(vals.length>1?dcell(Math.round((last-first)*10)/10):'—')+'</td></tr>';
  });
  h+='</tbody></table></div>';
  if(more) h+='<div class="cshw-mut cshw-note">وفيه '+fmt(total-CAP)+' تمرين تاني اتكرر في أسبوعين أو أكتر — هتلاقيهم في «كل اللي بعته» تحت.</div>';
  return h;
}

function logLine(l){
  return '<div class="cshw-l"><b>'+esc(nm(l))+'</b>'+enHtml(l)+
    '<span><bdi dir="ltr">'+esc(setTxt(l))+'</bdi> · <bdi dir="ltr">'+dShort(l.date)+'</bdi>'+(String(l.rir||'')!==''?' · RIR '+esc(l.rir):'')+'</span></div>';
}
/* تمرين الأسبوع كله مقسّم بالأيام: اليوم الأول صدر وظهر، التاني كتف وأذرع، وهكذا */
function listBlock(cid,logs){
  if(!logs.length)return '';
  var plan=dayPlan(cid), by={};
  logs.forEach(function(l){var w=weekStart(l.date);if(w)(by[w]=by[w]||[]).push(l)});
  var ws=Object.keys(by).sort().reverse();
  var h='<div class="cshw-h">كل اللي بعته — بالأيام</div>';
  h+=ws.map(function(w,i){
    var ls=by[w], G=groupLogs(ls,plan), inner='';
    G.groups.forEach(function(g){
      var dl=g.logs.slice().sort(function(a,b){
        return String(a.date).localeCompare(String(b.date))||((Number(a.createdAt)||0)-(Number(b.createdAt)||0));
      });
      var st=dayStats(dl);
      inner+='<div class="cshw-dayb"><div class="cshw-dayh"><b>'+esc(g.title)+'</b>'+
        '<span class="cshw-mut">'+fmt(st.n)+' تمرين · '+fmt(st.sets)+' جولة</span></div>'+
        dl.map(logLine).join('')+'</div>';
    });
    if(G.extra.length){
      inner+='<div class="cshw-dayb"><div class="cshw-dayh"><b>من غير يوم محدد</b>'+
        '<span class="cshw-mut">'+fmt(G.extra.length)+' سجل</span></div>'+
        G.extra.map(logLine).join('')+'</div>';
    }
    var miss=[];
    if(i===0&&G.hasPlan&&plan.names&&plan.names.length){
      for(var k=0;k<plan.names.length;k++){
        var has=G.groups.some(function(g){return g.key==='d'+k});
        if(!has)miss.push(dayTitle(plan,k));
      }
    }
    var head='أسبوع من <bdi dir="ltr">'+dShort(w)+'</bdi> إلى <bdi dir="ltr">'+dShort(addDays(w,6))+'</bdi>';
    return '<details class="cshw-wk" data-w="'+esc(w)+'"'+(i===0?' open':'')+'><summary><span>'+head+'</span><span class="cshw-m">'+fmt(ls.length)+' سجل</span></summary>'+
      inner+(miss.length?'<div class="cshw-mut cshw-note">لسه مبعوتش في الأسبوع ده: '+miss.map(esc).join(' · ')+'</div>':'')+'</details>';
  }).join('');
  return h;
}
function detailHtml(cid){
  var c=clients().filter(function(x){ return String(x.id)===String(cid); })[0];
  var d=collect(cid), weeks=weeksOf(d.logs);
  var head='<div class="cshw-dhead"><button type="button" class="btn cshw-back" data-all="1">← كل اللاعبين</button>'+
    '<div><b class="cshw-dname">'+esc(c?c.name:'لاعب')+'</b>'+
    '<span class="cshw-mut">'+(d.logs.length?fmt(d.logs.length)+' سجل • آخر سجل <bdi dir="ltr">'+dFull(d.logs[0].date)+'</bdi>'+(ago(d.logs[0].date)?' ('+ago(d.logs[0].date)+')':''):'لسه مفيش أوزان')+'</span></div></div>';
  if(!d.logs.length&&!d.body.length){
    return '<div class="panel cshw-detail">'+head+
      '<div class="cshw-empty">لسه المتدرب ده ما بعتش أي وزن. أول ما يبعت تمرين بأوزانه أو يسجل وزن جسمه من تطبيق المتدرب، هيظهر هنا لوحده.</div></div>';
  }
  return '<div class="panel cshw-detail">'+head+
    bodyBlock(d.body)+compareBlock(cid,d.logs,weeks)+progBlock(d.logs,weeks)+listBlock(cid,d.logs)+'</div>';
}

function listHtml(){
  var q=norm(S.q), rows=clients().map(function(c){
    var b=brief(c.id);
    return { c:c, b:b, name:norm(c.name) };
  }).filter(function(r){
    if(!q) return true;
    return r.name.indexOf(q)>=0 || norm(r.c.phone).indexOf(q)>=0;
  });
  rows.sort(function(a,b){
    return String(b.b.last||'').localeCompare(String(a.b.last||'')) || String(a.c.name||'').localeCompare(String(b.c.name||''));
  });
  if(!clients().length) return '<div class="cshw-empty">لسه مفيش متدربين. ضيف المتدرب الأول من صفحة المتدربين.</div>';
  if(!rows.length) return '<div class="cshw-empty">مفيش لاعب بالاسم ده.</div>';
  return rows.map(function(r){
    var b=r.b, meta, W=function(v){ return '<bdi dir="ltr">'+fmt(v)+'</bdi>'; };
    if(b.n&&b.top) meta='<span>أعلى وزن '+W(b.top)+' كجم</span><span>'+W(b.n)+' سجل · آخر سجل <bdi dir="ltr">'+dShort(b.last)+'</bdi></span>';
    else if(b.n) meta='<span>تمرين من غير أوزان</span><span>'+W(b.n)+' سجل · آخر سجل <bdi dir="ltr">'+dShort(b.last)+'</bdi></span>';
    else if(b.body) meta='<span>وزن الجسم '+W(b.body.weight)+' كجم</span><span><bdi dir="ltr">'+dShort(b.body.date)+'</bdi></span>';
    else meta='<span>لسه مفيش أوزان</span>';
    return '<button type="button" class="cshw-row'+(b.n?'':' cshw-row-empty')+'" data-c="'+esc(r.c.id)+'">'+
      '<span class="cshw-row-n">'+esc(r.c.name||'لاعب')+'</span><span class="cshw-row-m">'+meta+'</span></button>';
  }).join('');
}

/* بصمة البيانات: بنعيد الرسم بس لما يحصل تغيير فعلي، عشان الأقسام المفتوحة ما تتقفلش لوحدها */
function sigFor(cid){
  if(!cid){
    var cl=clients(), tot=0, last='';
    cl.forEach(function(c){ var b=brief(c.id); tot+=b.n; if(b.last>last)last=b.last; });
    return 'L|'+S.q+'|'+cl.length+'|'+tot+'|'+last;
  }
  var d=collect(cid), ts=0;
  d.logs.forEach(function(l){ ts=Math.max(ts,Number(l.editedAt)||0,Number(l.createdAt)||0); });
  return 'D|'+cid+'|'+d.logs.length+'|'+d.body.length+'|'+(d.logs[0]?d.logs[0].date:'')+'|'+(d.body[0]?d.body[0].date:'')+'|'+ts+'|'+S.wA+'|'+S.wB;
}

function render(force){
  var sec=$('page-'+PAGE); if(!sec)return;
  var list=$('cshwList'), body=$('cshwBody');
  if(!list||!body)return;
  try{
    var sig=sigFor(S.c);
    if(!force && sig===LASTSIG) return;
    LASTSIG=sig;
    var top=$('cshwTop');
    if(top) top.classList.toggle('hidden',!!S.c);
    var openW={};
    [].forEach.call(body.querySelectorAll('details.cshw-wk[open]'),function(d){ openW[d.getAttribute('data-w')]=1; });
    list.innerHTML=listHtml();
    body.innerHTML=S.c?detailHtml(S.c):'';
    if(S.c){
      [].forEach.call(body.querySelectorAll('details.cshw-wk'),function(d){
        var w=d.getAttribute('data-w');
        if(openW[w]) d.open=true;
      });
    }
    var q=$('cshwSearch');
    if(q&&q.value!==S.q) q.value=S.q;
  }catch(e){
    body.innerHTML='<div class="panel"><div class="cshw-empty">خطأ في العرض: '+esc((e&&e.message)||e)+'</div></div>';
    try{ console.error('[cshw]',e); }catch(_){}
  }
}

/* ===== المزامنة: كل جديد المتدرب بيبعته يظهر لوحده ===== */
function pullNow(cid){
  if(!cid||!window.cshPullClient)return;
  if(Date.now()-(LASTPULL[cid]||0)<20000)return;
  LASTPULL[cid]=Date.now();
  try{
    Promise.resolve(window.cshPullClient(cid)).then(function(n){
      if(n>0) render();
    }).catch(function(){});
  }catch(e){}
}
/* سحب لكل المتدربين اللي ليهم لينك — زي اللي التطبيق بيعمله كل دقيقة، بس عند فتح الصفحة */
function pullAll(force){
  if(!window.cshPullClient)return;
  if(!force && Date.now()-LASTALL<60000)return;
  LASTALL=Date.now();
  var links=jget('csh_online_links_v1',{}), ids=Object.keys(links||{}).filter(function(cid){ return links[cid]&&links[cid].tid; });
  if(!ids.length){ render(); return; }
  var i=0;
  (function step(){
    if(i>=ids.length)return;
    var cid=ids[i++];
    try{
      Promise.resolve(window.cshPullClient(cid)).then(function(n){ if(n>0)render(); }).catch(function(){}).then(step,step);
    }catch(e){ step(); }
  })();
}
function pageOpen(){
  var sec=$('page-'+PAGE);
  return !!(sec && !sec.classList.contains('hidden'));
}
function liveTick(){
  if(document.hidden||!pageOpen())return;
  if(S.c) pullNow(S.c); else pullAll(false);
}
function liveStart(){
  if(TICK)return;
  TICK=setInterval(liveTick,15000);
  /* أي كتابة في سجلات المتدربين على الجهاز (من مزامنة التطبيق) بتعيد الرسم على طول */
  try{
    document.addEventListener('csh:key-written',function(e){
      var k=e&&e.detail&&e.detail.key;
      if(k&&/^csh_(logs|measurements)_v1$/.test(k)){ if(pageOpen()) render(); }
    });
  }catch(e){}
  try{
    window.addEventListener('storage',function(e){
      if(!e||!e.key)return;
      if(/^csh_(logs|measurements)_v1$/.test(e.key)&&pageOpen()) render();
    });
  }catch(e){}
  document.addEventListener('visibilitychange',function(){ if(!document.hidden&&pageOpen()) liveTick(); });
  window.addEventListener('online',function(){ if(pageOpen()){ if(S.c) pullNow(S.c); else pullAll(true); } });
}

function build(){
  if($('page-'+PAGE))return;
  var main=document.querySelector('main'); if(!main)return;
  var sec=document.createElement('section');
  sec.id='page-'+PAGE;
  sec.className='hidden';
  sec.innerHTML=
    '<div class="sectionhead"><div><div class="eyebrow">ATHLETE WEIGHTS</div><h2>الأوزان</h2>'+
    '<div class="muted">كل وزن بعته المتدرب في مكان واحد — الأسبوع مقسّم بأيام التدريب، والمقارنة يوم قصاد نفس اليوم.</div></div></div>'+
    '<div class="panel cshw-top" id="cshwTop">'+
      '<div class="field"><label for="cshwSearch">ابحث باسم اللاعب</label>'+
      '<input id="cshwSearch" type="search" autocomplete="off" placeholder="اكتب اسم اللاعب أو جزء منه"></div>'+
      '<div id="cshwList" class="cshw-list"></div>'+
    '</div>'+
    '<div id="cshwBody"></div>';
  main.appendChild(sec);
  ensureCss();
  $('cshwSearch').addEventListener('input',function(){ S.q=this.value||''; render(true); });
  sec.addEventListener('click',function(e){
    var t=e.target; if(!t||!t.closest)return;
    var row=t.closest('[data-c]');
    if(row){
      S.c=row.getAttribute('data-c'); S.wA=''; S.wB='';
      render(true); pullNow(S.c);
      try{ sec.scrollIntoView({block:'start'}); }catch(_){}
      return;
    }
    if(t.closest('[data-all]')){ S.c=''; S.wA=''; S.wB=''; render(true); try{ sec.scrollIntoView({block:'start'}); }catch(_){} return; }
  });
  sec.addEventListener('change',function(e){
    var t=e.target;
    if(!t||!t.getAttribute)return;
    var k=t.getAttribute('data-wk');
    if(!k)return;
    if(k==='a') S.wA=t.value; else S.wB=t.value;
    render(true);
  });
  /* ارسم كل ما الصفحة تظهر، مهما كان الزرار اللي فتحها */
  new MutationObserver(function(){
    var open=!sec.classList.contains('hidden');
    if(open&&!S.open){ S.open=true; render(true); if(S.c)pullNow(S.c); else pullAll(true); }
    S.open=open;
  }).observe(sec,{attributes:true,attributeFilter:['class']});
  liveStart();
  render(true);
}

var CSS=
 '.cshw-top{margin:0 0 14px}'+
 '.cshw-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px;max-height:46vh;overflow:auto;-webkit-overflow-scrolling:touch}'+
 '.cshw-row{display:flex;flex-direction:column;align-items:stretch;gap:3px;width:100%;text-align:start;cursor:pointer;'+
   'background:var(--panel2,#111d33);border:1px solid var(--line,#213049);border-radius:13px;padding:10px 11px;min-height:70px;color:var(--txt,#f4f6fb)}'+
 '.cshw-row:hover{border-color:var(--gold,#e2b04e)}'+
 '.cshw-row-n{font-weight:800;font-size:12.5px;line-height:1.3;color:var(--txt,#f4f6fb);overflow-wrap:anywhere}'+
 '.cshw-row-m{display:flex;flex-direction:column;gap:1px;font-size:10.5px;line-height:1.45;color:var(--muted,#9ba8ba);text-align:start}'+
 '.cshw-row-empty .cshw-row-m{color:var(--muted,#9ba8ba);opacity:.75}'+
 '.cshw-detail{margin:0 0 14px}'+
 '.cshw-dhead{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--line,#213049)}'+
 '.cshw-dhead>div{display:flex;flex-direction:column;gap:2px}'+
 '.cshw-back{flex:0 0 auto;font-size:12px;padding:8px 12px}'+
 '.cshw-dname{font-size:16px;color:var(--txt,#f4f6fb)}'+
 '.cshw-dhead .cshw-mut{font-size:11.5px}'+
 '.cshw-h{font-size:12.5px;font-weight:800;color:var(--gold,#e2b04e);margin:16px 0 6px}'+
 '.cshw-note{font-size:11px;margin:6px 0 0;line-height:1.5}'+
 '.cshw-mut{color:var(--muted,#9ba8ba)}'+
 '.cshw-day{border:1px solid var(--line,#213049);border-radius:12px;padding:8px 10px;margin:10px 0 0}'+
 '.cshw-dayh{display:flex;flex-wrap:wrap;gap:3px 8px;align-items:baseline;margin-bottom:2px}'+
 '.cshw-dayh b{font-size:12.5px;font-weight:800;color:var(--gold,#e2b04e)}'+
 '.cshw-dayh .cshw-mut{font-size:10.5px;margin-inline-start:auto}'+
 '.cshw-dayb{padding:7px 0;border-top:1px dashed var(--line,#213049)}'+
 '.cshw-dayb:first-child{border-top:0;padding-top:2px}'+
 '.cshw-dayb .cshw-dayh b{color:var(--txt,#f4f6fb)}'+
 '.cshw-dsum{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0 2px}'+
 '.cshw-dsum>div{background:var(--panel2,#111d33);border:1px solid var(--line,#213049);border-radius:10px;padding:6px 8px;font-size:10.5px;line-height:1.5;color:var(--txt,#f4f6fb)}'+
 '.cshw-dsum span{display:block;color:var(--muted,#9ba8ba);font-size:10px}'+
 '.cshw-dsum b{font-size:11px;font-weight:800}'+
 '.cshw-bw{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;background:var(--panel2,#111d33);border:1px solid var(--line,#213049);border-radius:12px;padding:10px 12px}'+
 '.cshw-bw b{font-size:16px;color:var(--txt,#f4f6fb)}'+
 '.cshw-bwl{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline}'+
 '.cshw-bwd{font-size:11.5px;margin-top:2px}'+
 '.cshw-bws{margin-top:6px;display:flex;flex-direction:column;gap:2px}'+
 '.cshw-bwr{display:flex;gap:8px;align-items:baseline;font-size:11.5px;color:var(--muted,#9ba8ba);padding:3px 2px;border-bottom:1px dotted var(--line,#213049)}'+
 '.cshw-bwr b{color:var(--txt,#f4f6fb);font-size:12px;min-width:62px}'+
 '.cshw-bwr>bdi{min-width:72px}'+
 /* الزرارين جنب بعض على الموبايل واللابتوب */
 '.cshw-wk2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 10px}'+
 '.cshw-wbtn{display:flex;flex-direction:column;gap:3px;background:var(--panel2,#111d33);border:1px solid var(--gold,#e2b04e);border-radius:12px;padding:7px 10px;min-width:0}'+
 '.cshw-wbtn>span{font-size:10.5px;font-weight:700;color:var(--muted,#9ba8ba)}'+
 '.cshw-wsel{position:relative;display:flex;align-items:center}'+
 '.cshw-wsel i{position:absolute;inset-inline-end:2px;font-style:normal;font-size:11px;color:var(--muted,#9ba8ba);pointer-events:none}'+
 '.cshw-wbtn select{width:100%;min-width:0;background:transparent;border:0;color:var(--txt,#f4f6fb);font-weight:800;font-size:12.5px;'+
   'padding:2px 0;padding-inline-end:16px;cursor:pointer;appearance:none;-webkit-appearance:none;border-radius:0}'+
 /* خط الأرقام المخصوص بيرسم 0-9 بشكل عربي جوه النص العادي، وده مش بيقبل bdi جوه <option>،
    فبنستخدم الخط العادي هنا عشان التاريخ يبان بأرقام لاتينية زي باقي الصفحة */
 'html body .cshw-wbtn select,html body .cshw-wbtn option{font-family:\'IBM Plex Sans Arabic\',Cairo,system-ui,sans-serif!important;letter-spacing:0!important}'+
 /* ثيم التطبيق بيفرض خلفية بيضا على كل <select> بـ!important — بنشيلها عشان الزرار يبان زرار */
 'html[data-theme="light"] .cshw-wbtn select{background:transparent!important;color:var(--txt,#3B2108)!important;border:0!important;box-shadow:none!important}'+
 'html:not([data-theme="light"]) .cshw-wbtn select{background:transparent!important;color:var(--txt,#f4f6fb)!important;border:0!important;box-shadow:none!important}'+
 '.cshw-wbtn select:focus{outline:none}'+
 '.cshw-wbtn option{background:var(--panel,#111722);color:var(--txt,#f4f6fb)}'+
 'html[data-theme="light"] .cshw-wbtn option{background:#fff8ec;color:#3b2108}'+
 '.cshw-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}'+
 '.cshw-tbl{width:100%;border-collapse:collapse;font-size:11.5px}'+
 '.cshw-tbl th{font-weight:700;color:var(--muted,#9ba8ba);font-size:10.5px;padding:4px 3px;text-align:center;white-space:nowrap}'+
 '.cshw-tbl td{padding:6px 3px;border-top:1px dashed var(--line,#213049);text-align:center;color:var(--txt,#f4f6fb)}'+
 '.cshw-tbl td.n{text-align:start;font-weight:700;max-width:132px;white-space:normal;line-height:1.35}'+
 '.cshw-tbl.cshw-prog td.n{max-width:108px}'+
 '.cshw-tbl td.cshw-dot{color:var(--muted,#9ba8ba)}'+
 '.cshw-wk{border-top:1px dashed var(--line,#213049);padding:2px 0}'+
 '.cshw-wk:first-of-type{border-top:0}'+
 '.cshw-wk>summary{list-style:none;cursor:pointer;display:flex;align-items:baseline;gap:8px;padding:9px 2px;min-height:42px;font-weight:700;font-size:12.5px;color:var(--txt,#f4f6fb)}'+
 '.cshw-wk>summary::-webkit-details-marker{display:none}.cshw-wk>summary::marker{content:""}'+
 '.cshw-wk>summary .cshw-m{margin-inline-start:auto;font-weight:600;font-size:11px;color:var(--muted,#9ba8ba)}'+
 '.cshw-l{display:flex;flex-direction:column;gap:2px;padding:6px 2px;border-bottom:1px dotted var(--line,#213049)}'+
 '.cshw-l b{font-size:12.5px;font-weight:700;color:var(--txt,#f4f6fb)}'+
 '.cshw-l span{font-size:11.5px;color:var(--muted,#9ba8ba);line-height:1.6}'+
 '.cshw-en{display:block;font-size:9.5px;font-weight:600;color:var(--muted,#9ba8ba);opacity:.8;line-height:1.25;margin-top:1px}'+
 '.cshw-empty{padding:14px 10px;text-align:center;color:var(--muted,#9ba8ba);font-size:12px;border:1px dashed var(--line,#213049);border-radius:12px;margin-top:10px}'+
 '.cshw-up{color:#1d7a46;font-weight:800}.cshw-dn{color:#b03a2e;font-weight:800}'+
 '.cshw-eq{color:var(--muted,#9ba8ba)}.cshw-new{color:var(--gold,#e2b04e);font-weight:700}'+
 'html:not([data-theme="light"]) .cshw-up{color:#6bd6a1}'+
 'html:not([data-theme="light"]) .cshw-dn{color:#f08a8a}'+
 '@media(min-width:1000px){#page-weights{max-width:1120px;margin-inline:auto}'+
   '.cshw-list{max-height:none;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}'+
   '.cshw-row{min-height:66px}'+
   '.cshw-wk2{max-width:560px}}';

function ensureCss(){
  if($('cshw-css'))return;
  var st=document.createElement('style'); st.id='cshw-css'; st.textContent=CSS;
  (document.head||document.documentElement).appendChild(st);
}

/* ترحيل أسماء السجلات القديمة للإنجليزي (مرة واحدة): رقم التمرين → الاسم العربي من الخريطة المدمجة.
   المزامنة بتعملها كمان، ودي شبكة أمان عشان تتنفذ أول ما يفتح الصفحة حتى لو النت مقفول. */
function migrateNames(){
  try{
    if(!window.CSH_ARNAME)return 0;
    var logs=jget('csh_logs_v1',[]);
    if(!Array.isArray(logs)||!logs.length)return 0;
    var n=0;
    logs.forEach(function(l){
      if(!l||!l.exerciseId)return;
      var ar=window.CSH_ARNAME[String(l.exerciseId)];
      if(ar&&l.exercise!==ar){ l.exercise=ar; n++; }
    });
    if(n){ try{ localStorage.setItem('csh_logs_v1',JSON.stringify(logs)); }catch(e){} }
    return n;
  }catch(e){ return 0; }
}
function boot(){
  try{ if(migrateNames())LASTSIG=''; }catch(e){}
  try{ build(); }catch(e){ try{console.error('[cshw]',e)}catch(_){} }
  /* لو الصفحة اتطلبت قبل ما الملف يوصل (التحميل المتأخر)، نعرضها بعد البناء */
  try{ if(window.__cshCurPage===PAGE){ var sec=$('page-'+PAGE); if(sec&&sec.classList.contains('hidden')&&typeof window.go==='function') window.go(PAGE); } }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();
setInterval(function(){ try{ build(); }catch(e){} },2000);

window.__cshWeights={ build:build, render:render, collect:collect, detailHtml:detailHtml, listHtml:listHtml };
})();
