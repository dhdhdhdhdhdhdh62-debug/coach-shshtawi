/* برامج جاهزة حسب المستوى (مبتدئ / متوسط / متقدم) — اختار، افتح في المصمم أو احفظ مباشرة */
(function(){
function cshEscH(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
'use strict';
const $=id=>document.getElementById(id);
const say=m=>{try{typeof toast==='function'?toast(m):alert(m)}catch(e){}};
const R=(id,sets,reps,rest)=>({id,sets,reps,rest});
const P=(name,level,goal,note,days)=>({name,level,goal,note,days});
const D=(name,focus,list)=>({name,focus,list});
const READY={
'مبتدئ':[
 P('فل بادي يومين','مبتدئ','عام','يومين في الأسبوع جسم كامل، كل يوم بيمر على الجسم كله. للمشغول جداً أو الراجع بعد انقطاع.',[
  D('يوم 1','جسم كامل أ',[R(222,3,'8–12','120 ث'),R(11,3,'8–12','90 ث'),R(46,3,'8–12','90 ث'),R(107,3,'12–15','60 ث'),R(184,3,'12–15','45 ث')]),
  D('يوم 2','جسم كامل ب',[R(248,3,'8–12','90 ث'),R(15,3,'10–12','90 ث'),R(53,3,'8–12','90 ث'),R(91,3,'8–10','90 ث'),R(192,3,'10–15','60 ث')])]),
 P('فل بادي 3 أيام','مبتدئ','عام','ثلاثة أيام جسم كامل: صدر وضهر ورجل وكتف وبطن. للمبتدئ والمتوسط، ولو وقتك ضيق.',[
  D('يوم 1','فل بادي A',[R(222,4,'6–10','120 ث'),R(11,4,'6–10','120 ث'),R(46,3,'8–12','90 ث'),R(96,3,'8–12','90 ث'),R(214,3,'40–60 ث','45 ث')]),
  D('يوم 2','فل بادي B',[R(248,4,'8–12','90 ث'),R(15,4,'8–12','90 ث'),R(62,3,'8–12','90 ث'),R(92,3,'8–12','90 ث'),R(192,3,'10–15','45 ث')]),
  D('يوم 3','فل بادي C',[R(228,4,'10–12','90 ث'),R(12,4,'8–12','90 ث'),R(53,3,'8–12','90 ث'),R(91,3,'8–12','90 ث'),R(184,3,'12–20','45 ث')])]),
 P('علوي / سفلي / فل 3 أيام','مبتدئ','عام','يوم علوي، يوم سفلي، ويوم جسم كامل. لأول شهرين في الجيم، تمارين أساسية بتعلمك الحركة قبل الوزن التقيل.',[
  D('يوم 1','علوي',[R(11,3,'8–12','90 ث'),R(46,3,'8–12','90 ث'),R(92,3,'8–12','90 ث'),R(130,2,'10–12','60 ث')]),
  D('يوم 2','سفلي',[R(222,3,'8–12','120 ث'),R(248,3,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(288,3,'12–15','45 ث')]),
  D('يوم 3','جسم كامل',[R(225,3,'10–12','90 ث'),R(15,3,'10–12','90 ث'),R(62,3,'10–12','75 ث'),R(107,2,'12–15','60 ث'),R(214,3,'40–60 ث','45 ث')])]),
 P('5×5 للمبتدئين','مبتدئ','قوة','ثلاثة أيام على الأساسيات: سكوات وبنش ورفعة ميتة وضغط كتف وتجديف. للمبتدئ اللي عايز يبني قوة من أول شهر، نفس الحركات كل أسبوع وبتزيد وزن.',[
  D('يوم 1','A',[R(222,5,'5','180 ث'),R(11,5,'5','180 ث'),R(53,5,'5','180 ث')]),
  D('يوم 2','B',[R(222,5,'5','180 ث'),R(91,5,'5','180 ث'),R(82,1,'5','180 ث')]),
  D('يوم 3','A',[R(222,5,'5','180 ث'),R(11,5,'5','180 ث'),R(53,5,'5','180 ث')])]),
 P('وزن الجسم 3 أيام','مبتدئ','عام','ثلاثة أيام من غير أوزان: ضغط بأنواعه، سكوات، بطن وبلانك، وتجديف مقلوب. محتاج عقلة أو ترابيزة متينة للتجديف المقلوب. مناسب للبيت أو السفر.',[
  D('يوم 1','A',[R(24,3,'10–15','60 ث'),R(68,3,'8–12','60 ث'),R(239,3,'15–20','60 ث'),R(214,3,'40–60 ث','45 ث'),R(184,3,'15–20','45 ث')]),
  D('يوم 2','B',[R(25,3,'10–15','60 ث'),R(39,3,'10–15','60 ث'),R(10,3,'8–12','60 ث'),R(212,3,'30–45 ث','45 ث'),R(196,3,'12–20','45 ث')]),
  D('يوم 3','C',[R(159,3,'8–12','60 ث'),R(105,3,'8–12','60 ث'),R(236,3,'10–12 لكل رجل','60 ث'),R(217,3,'20–30 ث','45 ث'),R(220,3,'30–45 ث','45 ث')])])
],
'متوسط':[
 P('دفع / سحب / رجل 3 أيام','متوسط','تضخيم','يوم دفع للصدر والكتف والتراي، يوم سحب للضهر والباي، ويوم رجل — كل عضلة مرة واحدة في الأسبوع. مناسب أكتر للي بيفضّل حصة مركزة لعضلة واحدة.',[
  D('يوم 1','دفع',[R(11,4,'6–10','120 ث'),R(92,3,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(165,3,'10–12','60 ث'),R(159,3,'10–15','60 ث')]),
  D('يوم 2','سحب',[R(46,4,'8–12','90 ث'),R(53,4,'6–10','120 ث'),R(121,3,'12–15','60 ث'),R(130,3,'8–12','60 ث'),R(192,3,'10–15','45 ث')]),
  D('يوم 3','رجل',[R(222,4,'6–10','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(288,4,'12–15','45 ث')])]),
 P('أمامي / خلفي 4 أيام','متوسط','تضخيم','الأمامي: صدر وكتف ورجل قدام وباي وبطن. الخلفي: ضهر ورجل خلفي وأرداف وتراي. للي عايز توازن بين اللي قدام واللي ورا ويمنع ضعف الضهر.',[
  D('يوم 1','أمامي A',[R(222,4,'6–10','120 ث'),R(11,4,'6–10','120 ث'),R(91,3,'8–12','90 ث'),R(233,3,'12–15','60 ث'),R(184,3,'12–20','45 ث')]),
  D('يوم 2','خلفي A',[R(248,4,'8–12','90 ث'),R(46,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(130,3,'10–12','60 ث'),R(121,3,'12–15','60 ث')]),
  D('يوم 3','أمامي B',[R(228,4,'10–12','90 ث'),R(2,4,'8–12','90 ث'),R(96,3,'8–12','90 ث'),R(165,3,'10–12','60 ث'),R(214,3,'40–60 ث','45 ث')]),
  D('يوم 4','خلفي B',[R(253,4,'10–15','60 ث'),R(47,3,'10–12','75 ث'),R(62,3,'10–12','75 ث'),R(142,3,'10–12','60 ث'),R(192,3,'10–15','45 ث')])]),
 P('علوي / سفلي 4 أيام','متوسط','تضخيم','الجسم نصفين: يوم للنص العلوي ويوم للسفلي. متوازن وسهل تلتزم بيه.',[
  D('يوم 1','علوي 1',[R(11,4,'6–10','120 ث'),R(46,4,'8–12','90 ث'),R(92,3,'8–12','90 ث'),R(130,3,'10–12','60 ث'),R(165,3,'10–12','60 ث')]),
  D('يوم 2','سفلي 1',[R(222,4,'6–10','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(288,4,'12–15','45 ث'),R(214,3,'40–60 ث','45 ث')]),
  D('يوم 3','علوي 2',[R(2,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(142,3,'10–12','60 ث'),R(166,3,'12–15','60 ث')]),
  D('يوم 4','سفلي 2',[R(228,4,'10–12','90 ث'),R(253,4,'10–15','60 ث'),R(233,3,'12–15','60 ث'),R(296,4,'12–15','45 ث'),R(192,3,'10–15','45 ث')])]),
 P('أرداف ورجل 4 أيام','متوسط','تضخيم','أربعة أيام كلها رجل وأرداف: هيب ثرست، روماني، سكوات بلغاري، وعزل للأرداف والسمانة. للي عايز يكبّر الأرداف والرجل ويحسّن شكلهم.',[
  D('يوم 1','أرداف A',[R(261,4,'8–12','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(282,4,'15–20','45 ث'),R(288,4,'12–15','45 ث')]),
  D('يوم 2','رجل B',[R(237,4,'8–12 لكل رجل','90 ث'),R(253,4,'10–15','60 ث'),R(238,3,'10–12','75 ث'),R(275,4,'15–20','45 ث'),R(296,4,'12–20','45 ث')]),
  D('يوم 3','أرداف C',[R(266,4,'6–8','150 ث'),R(409,4,'12–15','60 ث'),R(233,3,'12–15','60 ث'),R(284,3,'15–20 خطوة','45 ث'),R(293,4,'10–12','45 ث')]),
  D('يوم 4','رجل D',[R(267,4,'15–20','60 ث'),R(264,3,'12–20','60 ث'),R(278,3,'10–12 لكل جنب','75 ث'),R(254,4,'10–15','60 ث'),R(450,4,'12–20','45 ث')])]),
 P('برو سبليت 5 أيام','متوسط','تضخيم','كل يوم عضلة كبيرة لوحدها: صدر، ضهر، كتف، دراع، ورجل. للي عنده سنة خبرة تقريباً وعايز يكبّر ويحسّن شكل كل عضلة لوحدها.',[
  D('يوم 1','صدر',[R(11,4,'8–12','90 ث'),R(2,4,'8–12','90 ث'),R(18,3,'12–15','60 ث'),R(15,3,'10–12','75 ث'),R(13,3,'12–15','60 ث')]),
  D('يوم 2','ضهر',[R(46,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(62,3,'10–12','75 ث'),R(50,3,'12–15','60 ث'),R(70,4,'12–15','60 ث')]),
  D('يوم 3','كتف',[R(91,4,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(116,3,'12–15','60 ث'),R(113,3,'10–12','60 ث'),R(121,3,'15–20','45 ث')]),
  D('يوم 4','دراع',[R(130,4,'8–12','60 ث'),R(142,3,'10–12','60 ث'),R(165,4,'10–12','60 ث'),R(154,3,'10–12','60 ث'),R(145,3,'12–15','45 ث')]),
  D('يوم 5','رجل',[R(222,4,'8–12','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(288,4,'12–15','45 ث')])]),
 P('دفع / سحب / رجل 6 أيام','متوسط','تضخيم','كل مجموعة عضلية مرتين في الأسبوع، دفع وسحب ورجل مرتين. من أشهر الأنظمة، وللمتوسط والمتقدم اللي عايز حجم أكبر.',[
  D('يوم 1','دفع أ',[R(11,4,'6–10','120 ث'),R(91,3,'8–10','90 ث'),R(107,3,'12–15','60 ث'),R(154,3,'10–12','75 ث'),R(184,3,'12–15','45 ث')]),
  D('يوم 2','سحب أ',[R(46,4,'8–12','90 ث'),R(53,4,'8–10','120 ث'),R(50,3,'12–15','60 ث'),R(130,3,'10–12','75 ث'),R(192,3,'10–15','60 ث')]),
  D('يوم 3','رجل أ',[R(222,4,'6–10','150 ث'),R(248,3,'8–10','120 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(184,3,'12–15','45 ث')]),
  D('يوم 4','دفع ب',[R(2,4,'8–12','90 ث'),R(35,3,'8–12','90 ث'),R(111,3,'12–15','60 ث'),R(154,3,'10–12','75 ث'),R(196,3,'12–15','45 ث')]),
  D('يوم 5','سحب ب',[R(47,4,'8–12','90 ث'),R(57,3,'8–12','90 ث'),R(50,3,'12–15','60 ث'),R(142,3,'10–12','60 ث'),R(192,3,'10–15','60 ث')]),
  D('يوم 6','رجل ب',[R(250,3,'8–12','90 ث'),R(237,3,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(196,3,'12–15','45 ث')])])
],
'متقدم':[
 P('PHUL 4 أيام','متقدم','قوة وتضخيم','يومين تقيلين للقوة بتكرارات قليلة، ويومين حجم بتكرارات أعلى. للي خلص مرحلة المبتدئ وعايز يزود القوة والحجم مع بعض.',[
  D('يوم 1','علوي قوة',[R(11,4,'4–6','150 ث'),R(53,4,'4–6','150 ث'),R(91,3,'6–8','120 ث'),R(130,3,'6–8','90 ث')]),
  D('يوم 2','سفلي قوة',[R(222,4,'4–6','180 ث'),R(248,3,'6–8','120 ث'),R(228,3,'8–10','120 ث'),R(288,4,'10–12','60 ث')]),
  D('يوم 3','علوي تضخيم',[R(2,4,'8–12','90 ث'),R(46,4,'10–12','75 ث'),R(107,4,'12–15','60 ث'),R(165,3,'10–12','60 ث'),R(142,3,'10–12','60 ث')]),
  D('يوم 4','سفلي تضخيم',[R(228,4,'10–15','90 ث'),R(253,4,'10–15','60 ث'),R(233,4,'12–15','60 ث'),R(296,4,'12–20','45 ث'),R(192,3,'10–15','45 ث')])]),
 P('أرنولد 6 أيام','متقدم','تضخيم','صدر وضهر، كتف ودراع، ورجل — كل مجموعة عضلية مرتين في الأسبوع. للي بقاله فترة بيتمرن وعايز حجم أكبر بعضلة عضلة، مش للمبتدئ.',[
  D('يوم 1','صدر + ضهر',[R(11,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(1,3,'10–12','90 ث'),R(46,3,'10–12','75 ث'),R(18,3,'12–15','60 ث'),R(62,3,'10–12','75 ث')]),
  D('يوم 2','كتف + دراع',[R(91,4,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(118,3,'12–15','60 ث'),R(130,3,'10–12','60 ث'),R(165,3,'12–15','60 ث')]),
  D('يوم 3','رجل',[R(222,4,'8–12','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(288,4,'12–15','45 ث')]),
  D('يوم 4','صدر + ضهر',[R(12,4,'8–12','90 ث'),R(57,4,'8–12','90 ث'),R(2,3,'10–12','90 ث'),R(47,3,'10–12','75 ث'),R(17,3,'12–15','60 ث'),R(443,3,'10–12','75 ث')]),
  D('يوم 5','كتف + دراع',[R(92,4,'8–12','90 ث'),R(110,4,'12–15','60 ث'),R(121,3,'12–15','60 ث'),R(132,3,'10–12','60 ث'),R(166,3,'12–15','60 ث')]),
  D('يوم 6','رجل',[R(223,4,'8–12','120 ث'),R(250,4,'8–12','90 ث'),R(229,3,'10–12','90 ث'),R(254,3,'12–15','60 ث'),R(296,4,'12–15','45 ث')])])
],
};
window.CSH_READY_PROGRAMS=READY;
function uid(){return 'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
/* ===== خريطة الحمل والراحة ===== */
const GROUPS=[['الصدر',/الصدر/],['الظهر',/الجناحين|الظهر|الترابيز/],['الكتف',/الكتف/],['الباي',/الباي/],['التراي',/التراي/],['الأمامية',/الأمامي|الرباعية/],['الخلفية',/الخلفي/],['الأرداف',/الأرداف|الجلوتس/],['السمانة',/السمانة/],['البطن',/البطن|الكور/]];
const grp=m=>{m=m.split(' / ')[0];if(/الفخذ الأمامي/.test(m))return 'الأمامية';if(/الفخذ الخلفي/.test(m))return 'الخلفية';const g=GROUPS.find(x=>x[1].test(m));return g&&g[0]};
const RANGE={'مبتدئ':[8,14],'متوسط':[10,18],'متقدم':[12,22]};
const WEEK={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,3,4,5],6:[0,1,2,3,4,5]};
const DN=['سبت','أحد','اتنين','تلات','أربع','خميس','جمعة'];
function loadMap(p){
  if(typeof EXERCISES==='undefined')return '';
  const lib=new Map(EXERCISES.map(e=>[+e.id,e])),tot={},freq={},at=WEEK[p.days.length]||[...p.days.keys()];
  const daySets=p.days.map((d,i)=>d.list.reduce((n,x)=>{const e=lib.get(x.id);if(e){
    const add=(m,w)=>{const g=grp(m);if(g){tot[g]=(tot[g]||0)+x.sets*w;if(w===1)(freq[g]=freq[g]||new Set()).add(i)}};
    add(e.primary,1);String(e.secondary||'').split(' + ').forEach(m=>add(m,.5))}return n+x.sets},0));
  const lv=n=>n<=16?['خفيف','#2e9d63']:n<=22?['متوسط','#d99a1e']:['عالي','#d0533f'];
  const [lo,hi]=RANGE[p.level]||RANGE['متوسط'];
  const cal=DN.map((n,k)=>{const i=at.indexOf(k),c=i<0?null:lv(daySets[i]);return '<div style="border:2px solid '+(c?c[1]:'#8886')+';border-radius:8px;padding:6px 0;text-align:center;font-size:10.5px"><b>'+n+'</b><br>'+(c?daySets[i]+' ج<br>'+c[0]:'راحة')+'</div>'}).join('');
  const bars=GROUPS.map(([g])=>{const v=tot[g]||0,c=v<lo?['#3b82c4','قليل']:v>hi?['#e0801e','عالي']:['#2e9d63','مناسب'];
    return '<div style="display:grid;grid-template-columns:64px 1fr 120px;gap:6px;align-items:center;font-size:12px;margin:3px 0"><b>'+g+'</b><div style="background:#8883;border-radius:4px;height:9px"><div style="width:'+Math.min(100,v/26*100)+'%;height:9px;border-radius:4px;background:'+c[0]+'"></div></div><span>'+v+' ج • '+((freq[g]||{}).size||0)+'× • '+c[1]+'</span></div>'}).join('');
  loadMap.last={tot,freq,daySets,lo,hi};
  return '<h4 style="margin:10px 0 6px">🗺️ خريطة الحمل والراحة</h4><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">'+cal+'</div><div style="margin-top:8px">'+bars+'</div>'
   +'<details style="font-size:12px;margin-top:6px"><summary>محسوبة إزاي؟</summary>العضلة الأساسية في التمرين بتاخد الجولة كاملة، والمساعدة نص جولة. المدى الأسبوعي لمستوى '+p.level+': '+lo+'–'+hi+' جولة للعضلة (دليل تقريبي، مش قاعدة ثابتة). «×» عدد الأيام اللي العضلة فيها أساسية. حمل اليوم: لحد 16 جولة خفيف، 17–22 متوسط، 23+ عالي. توزيع أيام الراحة مقترح.</details><button type="button" class="btn cshBal" style="width:100%;margin-top:8px">⚖️ وازن البرنامج</button>';
}
function build(p){
  const items=[];
  p.days.forEach((d,di)=>d.list.forEach(x=>items.push({uid:uid(),id:x.id,day:di,sets:x.sets,reps:x.reps,rest:x.rest,load:'حسب القدرة',tempo:'',notes:''})));
  return {name:p.name,goal:p.goal,level:p.level,notes:p.note,days:p.days.map(d=>({name:d.name,focus:d.focus})),items};
}
function missing(p){const ids=new Set((typeof EXERCISES!=='undefined'?EXERCISES:[]).map(e=>Number(e.id)));return p.days.flatMap(d=>d.list).filter(x=>!ids.has(x.id)).map(x=>x.id)}
function saveDirect(p){
  const b=build(p),KEY='coachShshtawyPrograms';let all=[];
  try{all=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){all=[]}
  all.unshift(Object.assign({id:Date.now(),clientId:'',muscles:[],created:new Date().toLocaleDateString('ar-EG-u-nu-latn'),updated:new Date().toISOString()},b));
  localStorage.setItem(KEY,JSON.stringify(all));
  try{const c=$('savedCount');if(c)c.textContent=all.length;if(typeof renderSaved==='function')renderSaved()}catch(e){}
  say('اتحفظ «'+p.name+'» في البرامج المحفوظة — تقدر تبعته لأي متدرب');
}
function openInBuilder(p){
  const b=build(p);
  try{
    if(typeof currentItems!=='undefined'){currentItems.length=0;b.items.forEach(i=>currentItems.push(i))}
    if(window.PB){PB.days=b.days.map(d=>({name:d.name,focus:d.focus}));PB.day=0}
    const set=(id,v)=>{const e=$(id);if(e)e.value=v};
    set('programName',b.name);set('programNotes',b.notes);
    const g=$('programGoal');if(g){const o=[...g.options].find(x=>x.text.indexOf(b.goal)>-1||x.value.indexOf(b.goal)>-1);if(o)g.value=o.value}
    set('programLevel',b.level);
    if(window.PB&&PB.render)PB.render();
    if(typeof renderBuilderChoices==='function')renderBuilderChoices();
    const t=$('programItems');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});
    say('اتفتح «'+p.name+'» في المصمم — عدّل زي ما تحب وبعدين احفظه');
  }catch(e){console.error(e);say('حصلت مشكلة في فتح البرنامج — جرّب «حفظ مباشرة»')}
}
function liveMap(){
  const t=$('programItems');if(!t||typeof currentItems==='undefined')return;
  let box=$('cshLiveMap');if(!box){box=document.createElement('div');box.id='cshLiveMap';box.className='panel';box.style.margin='12px 0';t.insertAdjacentElement('afterend',box)}
  const lv=($('programLevel')||{}).value||'',level=Object.keys(RANGE).find(k=>lv.includes(k))||'متوسط';
  const sig=level+JSON.stringify(currentItems.map(x=>[x.id,x.sets,x.day]));
  if(box.dataset.sig===sig)return;box.dataset.sig=sig;
  const days={};currentItems.forEach(x=>(days[Number(x.day)||0]=days[Number(x.day)||0]||[]).push({id:Number(x.id),sets:parseInt(x.sets)||0}));
  const list=Object.keys(days).sort((a,b)=>a-b).slice(0,7).map(k=>({list:days[k]}));
  window.__cshDayKeys=Object.keys(days).sort((a,b)=>a-b).slice(0,7).map(Number);cycUI();box.style.display=list.length?'':'none';box.innerHTML=list.length?loadMap({level,days:list}):'';
}

/* ===== وازن البرنامج ===== */
const UP=['الصدر','الظهر','الكتف','الباي','التراي'],DOWN=['الأمامية','الخلفية','الأرداف','السمانة'];
let balUndo=null;
const exOf=id=>EXERCISES.find(e=>Number(e.id)===Number(id));
const prim=it=>{const e=exOf(it.id);return e?grp(String(e.primary||'')):''};
const gw=it=>{const e=exOf(it.id),o={};if(!e)return o;const add=(m,w)=>{const g=grp(m);if(g)o[g]=(o[g]||0)+w};
  add(String(e.primary||''),1);String(e.secondary||'').split(' + ').forEach(m=>add(m,.5));return o};
const sn=it=>parseInt(it.sets)||0;
const totals=()=>{const t={};GROUPS.forEach(([g])=>t[g]=0);currentItems.forEach(it=>{const o=gw(it);for(const g in o)t[g]+=o[g]*sn(it)});return t};
const exName=id=>{const e=exOf(id);return e?(e.ar||e.en):('تمرين '+id)};
function balClient(){const id=($('builderClient')||{}).value;if(!id)return null;
  try{return JSON.parse(localStorage.getItem('csh_clients_v1')||'[]').find(c=>c.id===id)||null}catch(e){return null}}
function report(html){const m=$('cshLiveMap');let r=$('cshBalReport');
  if(!r){if(!m)return;r=document.createElement('div');r.id='cshBalReport';r.className='panel';r.style.cssText='margin:12px 0;font-size:13px;line-height:1.8';m.insertAdjacentElement('afterend',r)}
  r.innerHTML=html;r.scrollIntoView({behavior:'smooth',block:'center'})}
function balance(){
  if(typeof currentItems==='undefined'||!currentItems.length){say('ضيف تمارين في البرنامج الأول');return}
  PB.ensure();
  const c=balClient(),info=(c&&c.intake)||{},sel=$('programLevel');
  const lvText=info.level||(sel&&sel.value)||'',level=Object.keys(RANGE).find(k=>lvText.includes(k))||'متوسط';
  if(info.level&&sel){const o=[...sel.options].find(x=>x.text.includes(level)||x.value.includes(level));if(o)sel.value=o.value}
  const [lo,hi]=RANGE[level],before=currentItems.map(x=>Object.assign({},x)),log=[];
  /* 1) نقلل العضلات العالية: جولة جولة لحد أقل حاجة 2 */
  const cut={};
  GROUPS.forEach(([g])=>{let n=0;while(totals()[g]>hi&&n++<200){
    const t=totals(),ok=it=>sn(it)>2&&(prim(it)===g||(gw(it)[g]&&t[prim(it)]>lo));
    const it=currentItems.filter(ok).sort((a,b)=>(prim(b)===g)-(prim(a)===g)||sn(b)-sn(a))[0];if(!it)break;
    if(!cut[it.uid])cut[it.uid]={id:it.id,from:sn(it)};it.sets=sn(it)-1}});
  /* 2) لو لسه عالية: نشيل تمرين زيادة (من غير ما العضلة تنزل عن المدى) */
  GROUPS.forEach(([g])=>{while(totals()[g]>hi){
    const same=currentItems.filter(it=>prim(it)===g);if(same.length<=2)break;
    const t=totals(),it=same.slice().reverse().find(x=>currentItems.filter(y=>(Number(y.day)||0)===(Number(x.day)||0)).length>3&&t[g]-sn(x)>=lo);if(!it)break;
    currentItems.splice(currentItems.indexOf(it),1);delete cut[it.uid];log.push('🗑️ اتشال: '+exName(it.id))}});
  Object.values(cut).forEach(x=>{const it=currentItems.find(y=>y.id===x.id&&sn(y)<x.from);if(it)log.push('➖ '+exName(x.id)+': '+x.from+' ← '+sn(it)+' جولات')});
  /* 3) نزوّد العضلات القليلة */
  const bad=/Deadlift|Clean|Swing|Snatch|Nordic|Jump|Glute-Ham|Jerk|Muscle-Up/i,home=/البيت/.test(info.place||'');
  const rank=e=>{const q=String(e.equipment||'');return home?(/Body/i.test(q)?0:/Free/i.test(q)?1:9):(/Machines/i.test(q)?0:/Free/i.test(q)?1:2)};
  const simple=level==='مبتدئ'?/One-Arm|Single-Leg|Pistol|Dip|Pull-Up|Chin-Up/i:null;
  const d0=PB.day;
  try{GROUPS.forEach(([g])=>{for(let n=0;n<3&&totals()[g]<lo;n++){
    const have=new Set(currentItems.map(x=>Number(x.id)));
    const e=EXERCISES.filter(e=>grp(String(e.primary||''))===g&&!have.has(Number(e.id))&&!bad.test(e.en)&&!(simple&&simple.test(e.en))&&rank(e)<9).sort((a,b)=>rank(a)-rank(b))[0];if(!e)break;
    const half=UP.includes(g)?UP:DOWN.includes(g)?DOWN:null;
    const days=PB.days.map((_,i)=>{const l=currentItems.filter(x=>(Number(x.day)||0)===i);return {i,len:l.length,sets:l.reduce((s,x)=>s+sn(x),0),fit:!half||l.some(x=>half.includes(prim(x)))}})
      .filter(d=>d.len&&d.len<10).sort((a,b)=>b.fit-a.fit||a.sets-b.sets);
    if(!days.length)break;
    const sets=Math.min(level==='متقدم'?4:3,Math.max(2,Math.ceil(lo-totals()[g])));
    PB.day=days[0].i;if(!PB.add(Number(e.id),{sets}))break;
    log.push('➕ '+exName(e.id)+' × '+sets+' في «'+((PB.days[PB.day]||{}).name||'اليوم')+'»')}})}
  finally{PB.day=d0}
  if(PB.render)PB.render();liveMap();
  const t=totals(),left=GROUPS.filter(([g])=>t[g]<lo||t[g]>hi).map(([g])=>g);
  balUndo=log.length?before:null;
  const esc=x=>String(x).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
  report('<b>⚖️ الموازنة على مستوى '+level+(c?' — '+esc(c.name):'')+' ('+lo+'–'+hi+' جولة للعضلة)</b>'
    +(info.injuries?'<div>⚠️ عنده: '+esc(info.injuries)+' — راجع التمارين المضافة بنفسك.</div>':'')
    +'<div>'+(log.length?log.map(esc).join('<br>'):'البرنامج متوازن، مفيش تعديل.')+'</div>'
    +(left.length?'<div class="muted">لسه برّه المدى (ظبطها يدوي): '+left.join('، ')+'</div>':'<div>✅ كل العضلات جوه المدى.</div>')
    +(log.length?'<button type="button" class="btn" id="cshBalUndo" style="width:100%;margin-top:8px">↩️ رجّع البرنامج زي ما كان</button>':''));
}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.cshBal,#cshBalUndo');if(!t)return;
  if(t.id==='cshBalUndo'){if(balUndo){currentItems.splice(0,currentItems.length,...balUndo);balUndo=null;PB.render();liveMap();report('↩️ البرنامج رجع زي ما كان.')}return}
  if(t.closest('#rpMap')){const p=READY[$('rpLevel').value][Number($('rpProg').value)||0];if(!p)return;
    if(currentItems.length&&!confirm('البرنامج اللي في المصمم هيتبدل بـ«'+p.name+'» بعد موازنته. تكمّل؟'))return;
    openInBuilder(p);liveMap()}
  balance();
});
/* ===== دورة التدريب والديلود ===== */
function cycUI(){const m=$('cshLiveMap');if(!m||$('cshCycle'))return;
  const c=document.createElement('div');c.id='cshCycle';c.className='panel';c.style.margin='12px 0';
  c.innerHTML='<b>📆 دورة التدريب (ديلود تلقائي)</b><div style="display:flex;gap:8px;align-items:center;margin:8px 0"><label for="cshCycWeeks">مدة الدورة</label><select id="cshCycWeeks"><option value="0">بدون دورة</option>'+[4,5,6,7,8].map(n=>'<option value="'+n+'">'+n+' أسابيع</option>').join('')+'</select></div><div id="cshCycPills" style="display:flex;flex-wrap:wrap;gap:4px"></div><small class="muted">آخر أسبوع في الدورة تخفيف: الجولات 60٪ والأوزان أخف ~10٪. العدّ بيبدأ من أول أسبوع (سبت) بعد الحفظ، والمتدرب بيشوف رقم الأسبوع وهدف الـRIR.</small>';
  m.insertAdjacentElement('afterend',c);$('cshCycWeeks').onchange=cycPills}
function cycPills(){const s=$('cshCycWeeks'),b=$('cshCycPills');if(!s||!b)return;const n=Number(s.value)||0;
  b.innerHTML=n?Array.from({length:n},(_,i)=>{const w=i+1,dl=w===n,rir=Math.max(1,3-Math.floor((w-1)*2/Math.max(1,n-2)));return '<span style="padding:4px 8px;border-radius:999px;border:1px solid '+(dl?'#2e9d63':'#b8862f')+';font-size:12px">'+(dl?'🌿 أ'+w+' ديلود':'أ'+w+' • RIR '+rir)+'</span>'}).join(''):''}
const PK='coachShshtawyPrograms',satISO=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+1)%7);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const _sp=window.saveProgram;
if(typeof _sp==='function')window.saveProgram=function(){const r=_sp.apply(this,arguments);try{const n=Number(($('cshCycWeeks')||{}).value)||0,all=JSON.parse(localStorage.getItem(PK)||'[]'),p=all.find(x=>String(x.id)===String(editingProgramId));
  if(p){if(!n)delete p.cycle;else if(!(p.cycle&&p.cycle.weeks===n&&p.cycle.start))p.cycle={weeks:n,start:satISO()};localStorage.setItem(PK,JSON.stringify(all))}}catch(e){}return r};
const _lp=window.loadProgram;
if(typeof _lp==='function')window.loadProgram=function(id){const r=_lp.apply(this,arguments);try{const p=JSON.parse(localStorage.getItem(PK)||'[]').find(x=>String(x.id)===String(id));liveMap();const s=$('cshCycWeeks');if(s){s.value=String(p&&p.cycle?p.cycle.weeks:0);cycPills()}}catch(e){}return r};
setInterval(liveMap,1000);
function mount(){
  const host=document.querySelector('#page-builder .builder');
  if(!host||$('readyProgs'))return;
  const box=document.createElement('div');box.id='readyProgs';box.className='panel';box.style.cssText='margin-bottom:14px';
  box.innerHTML='<h3>📦 برامج جاهزة</h3><div class="muted" style="font-size:12.5px;margin-bottom:8px">اختار المستوى وبعدين البرنامج. «فتح في المصمم» بيحمّله وتقدر تعدّل عليه، و«حفظ مباشرة» بيحطه في البرامج المحفوظة.</div>'
   +'<div class="controls" style="grid-template-columns:1fr 1fr"><div class="field"><label>المستوى</label><select id="rpLevel"><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select></div><div class="field"><label>البرنامج</label><select id="rpProg"></select></div></div>'
   +'<p class="muted" id="rpInfo" style="font-size:12.5px;margin:8px 0"></p><div id="rpMap"></div><div class="actions"><button type="button" class="btn primary" id="rpOpen">فتح في المصمم</button><button type="button" class="btn" id="rpSave">حفظ مباشرة</button></div>';
  host.insertAdjacentElement('beforebegin',box);
  const lv=$('rpLevel'),pg=$('rpProg'),info=$('rpInfo');
  const cur=()=>READY[lv.value][Number(pg.value)||0];
  const fill=()=>{pg.innerHTML=READY[lv.value].map((p,i)=>'<option value="'+i+'">'+cshEscH(p.name)+'</option>').join('');show()};
  const show=()=>{const p=cur();if(!p)return;box.querySelector('#rpMap').innerHTML=loadMap(p);info.textContent=p.days.length+' أيام • '+p.days.reduce((n,d)=>n+d.list.length,0)+' تمرين — '+p.note};
  lv.onchange=fill;pg.onchange=show;fill();window.__rpRefresh=fill;
  $('rpOpen').onclick=()=>{const p=cur(),m=missing(p);if(m.length)say('تمارين مش في المكتبة: '+m.join(', '));openInBuilder(p)};
  $('rpSave').onclick=()=>{const p=cur(),m=missing(p);if(m.length)say('تمارين مش في المكتبة: '+m.join(', '));saveDirect(p)};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
window.addEventListener('csh:exercises-ready',function(){try{window.__rpRefresh&&window.__rpRefresh()}catch(e){}});
})();
