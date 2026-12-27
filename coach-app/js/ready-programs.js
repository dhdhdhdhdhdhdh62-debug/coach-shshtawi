/* برامج جاهزة حسب المستوى (مبتدئ / متوسط / متقدم) — اختار، افتح في المصمم أو احفظ مباشرة */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const say=m=>{try{typeof toast==='function'?toast(m):alert(m)}catch(e){}};
const R=(id,sets,reps,rest)=>({id,sets,reps,rest});
const P=(name,level,goal,note,days)=>({name,level,goal,note,days});
const D=(name,focus,list)=>({name,focus,list});
const READY={
'مبتدئ':[
 P('علوي / سفلي / فل ٣ أيام','مبتدئ','عام','ثلاثة أيام: علوي، سفلي، جسم كامل.',[
  D('يوم 1','علوي',[R(11,3,'8–12','90 ث'),R(46,3,'8–12','90 ث'),R(92,3,'8–12','90 ث'),R(130,2,'10–12','60 ث')]),
  D('يوم 2','سفلي',[R(222,3,'8–12','120 ث'),R(248,3,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(288,3,'12–15','45 ث')]),
  D('يوم 3','جسم كامل',[R(225,3,'10–12','90 ث'),R(15,3,'10–12','90 ث'),R(62,3,'10–12','75 ث'),R(107,2,'12–15','60 ث'),R(214,3,'40–60 ث','45 ث')])]),
 P('٥×٥ للمبتدئين','مبتدئ','قوة','ثلاثة أيام، خمس جولات خمس تكرارات على الأساسيات.',[
  D('يوم 1','A',[R(222,5,'5','180 ث'),R(11,5,'5','180 ث'),R(53,5,'5','180 ث')]),
  D('يوم 2','B',[R(222,5,'5','180 ث'),R(91,5,'5','180 ث'),R(82,1,'5','180 ث')]),
  D('يوم 3','A',[R(222,5,'5','180 ث'),R(11,5,'5','180 ث'),R(53,5,'5','180 ث')])]),
 P('وزن الجسم فقط ٣ أيام','مبتدئ','عام','من غير أي أداة، للبيت أو السفر.',[
  D('يوم 1','A',[R(24,3,'10–15','60 ث'),R(68,3,'8–12','60 ث'),R(239,3,'15–20','60 ث'),R(214,3,'40–60 ث','45 ث'),R(184,3,'15–20','45 ث')]),
  D('يوم 2','B',[R(25,3,'10–15','60 ث'),R(39,3,'10–15','60 ث'),R(10,3,'8–12','60 ث'),R(212,3,'30–45 ث','45 ث'),R(196,3,'12–20','45 ث')]),
  D('يوم 3','C',[R(159,3,'8–12','60 ث'),R(105,3,'8–12','60 ث'),R(236,3,'10–12 لكل رجل','60 ث'),R(217,3,'20–30 ث','45 ث'),R(220,3,'30–45 ث','45 ث')])]),
 P('فل بادي ٣ أيام — مبتدئ','مبتدئ','عام','٣ أيام في الأسبوع بينهم يوم راحة. ابدأ بأوزان خفيفة وركّز على الفورم قبل الوزن، وزوّد وزن بسيط لما تكمّل أعلى عدد تكرارات بنضافة.',[
  D('يوم 1','فل بادي A',[R(228,3,'10–12','90 ث'),R(15,3,'10–12','90 ث'),R(46,3,'10–12','90 ث'),R(96,2,'10–12','75 ث'),R(165,2,'12–15','60 ث'),R(214,3,'30–45 ث','45 ث')]),
  D('يوم 2','فل بادي B',[R(239,3,'12–15','60 ث'),R(12,3,'10–12','90 ث'),R(62,3,'10–12','90 ث'),R(107,2,'12–15','60 ث'),R(132,2,'10–12','60 ث'),R(216,3,'10–12','45 ث')]),
  D('يوم 3','فل بادي C',[R(228,3,'10–12','90 ث'),R(5,3,'10–12','90 ث'),R(61,3,'10–12','90 ث'),R(121,2,'12–15','60 ث'),R(166,2,'12–15','60 ث'),R(184,3,'12–15','45 ث')])]),
 P('Upper / Lower ٤ أيام — مبتدئ','مبتدئ','عام','٤ أيام: علوي وسفلي بالتبادل. جولات قليلة وراحة كاملة بين الجولات.',[
  D('يوم 1','علوي',[R(15,3,'10–12','90 ث'),R(46,3,'10–12','90 ث'),R(96,3,'10–12','75 ث'),R(130,2,'10–12','60 ث'),R(165,2,'12–15','60 ث')]),
  D('يوم 2','سفلي',[R(228,3,'10–12','90 ث'),R(253,3,'10–12','75 ث'),R(250,3,'10–12','90 ث'),R(288,3,'12–15','45 ث'),R(214,3,'30–45 ث','45 ث')]),
  D('يوم 3','علوي',[R(12,3,'10–12','90 ث'),R(62,3,'10–12','90 ث'),R(107,3,'12–15','60 ث'),R(142,2,'10–12','60 ث'),R(166,2,'12–15','60 ث')]),
  D('يوم 4','سفلي',[R(225,3,'10–12','75 ث'),R(233,3,'12–15','60 ث'),R(254,3,'10–12','75 ث'),R(264,3,'12–15','60 ث'),R(296,3,'12–15','45 ث')])]),
 P('تنشيف وحرق دهون — مبتدئ','مبتدئ','نزول الوزن','٣ أيام حديد فل بادي بتكرارات أعلى + كارديو خفيف ١٥–٢٠ دقيقة بعد كل تمرينة.',[
  D('يوم 1','فل بادي + كارديو',[R(239,3,'15','45 ث'),R(15,3,'12–15','60 ث'),R(46,3,'12–15','60 ث'),R(96,2,'12–15','60 ث'),R(214,3,'30–45 ث','45 ث'),R(420,1,'15–20 د','—')]),
  D('يوم 2','فل بادي + كارديو',[R(228,3,'12–15','60 ث'),R(12,3,'12–15','60 ث'),R(62,3,'12–15','60 ث'),R(107,2,'15','45 ث'),R(184,3,'15','45 ث'),R(421,1,'15–20 د','—')]),
  D('يوم 3','فل بادي + كارديو',[R(225,3,'12–15','60 ث'),R(5,3,'12–15','60 ث'),R(61,3,'12–15','60 ث'),R(121,2,'15','45 ث'),R(264,3,'15','45 ث'),R(422,1,'15–20 د','—')])])
],
'متوسط':[
 P('برو سبليت ٥ أيام','متوسط','تضخيم','خمسة أيام، عضلة كبيرة كل يوم.',[
  D('يوم 1','صدر',[R(11,4,'8–12','90 ث'),R(2,4,'8–12','90 ث'),R(18,3,'12–15','60 ث'),R(15,3,'10–12','75 ث'),R(13,3,'12–15','60 ث')]),
  D('يوم 2','ضهر',[R(46,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(62,3,'10–12','75 ث'),R(50,3,'12–15','60 ث'),R(70,4,'12–15','60 ث')]),
  D('يوم 3','كتف',[R(91,4,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(116,3,'12–15','60 ث'),R(113,3,'10–12','60 ث'),R(121,3,'15–20','45 ث')]),
  D('يوم 4','دراع',[R(130,4,'8–12','60 ث'),R(142,3,'10–12','60 ث'),R(165,4,'10–12','60 ث'),R(154,3,'10–12','60 ث'),R(145,3,'12–15','45 ث')]),
  D('يوم 5','رجل',[R(222,4,'8–12','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(288,4,'12–15','45 ث')])]),
 P('فل بادي ٣ أيام — متوسط','متوسط','عام','ثلاثة أيام جسم كامل، يوم راحة بينهم.',[
  D('يوم 1','فل بادي A',[R(222,4,'6–10','120 ث'),R(11,4,'6–10','120 ث'),R(46,3,'8–12','90 ث'),R(96,3,'8–12','90 ث'),R(214,3,'40–60 ث','45 ث')]),
  D('يوم 2','فل بادي B',[R(248,4,'8–12','90 ث'),R(15,4,'8–12','90 ث'),R(62,3,'8–12','90 ث'),R(92,3,'8–12','90 ث'),R(192,3,'10–15','45 ث')]),
  D('يوم 3','فل بادي C',[R(228,4,'10–12','90 ث'),R(12,4,'8–12','90 ث'),R(53,3,'8–12','90 ث'),R(91,3,'8–12','90 ث'),R(184,3,'12–20','45 ث')])]),
 P('دفع / سحب / رجل ٣ أيام','متوسط','تضخيم','أشهر تقسيم: يوم دفع، يوم سحب، يوم رجل.',[
  D('يوم 1','دفع',[R(11,4,'6–10','120 ث'),R(92,3,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(165,3,'10–12','60 ث'),R(159,3,'10–15','60 ث')]),
  D('يوم 2','سحب',[R(46,4,'8–12','90 ث'),R(53,4,'6–10','120 ث'),R(121,3,'12–15','60 ث'),R(130,3,'8–12','60 ث'),R(192,3,'10–15','45 ث')]),
  D('يوم 3','رجل',[R(222,4,'6–10','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(288,4,'12–15','45 ث')])]),
 P('أمامي / خلفي ٤ أيام','متوسط','تضخيم','تقسيم بالسلسلة الحركية: أمامي ثم خلفي.',[
  D('يوم 1','أمامي A',[R(222,4,'6–10','120 ث'),R(11,4,'6–10','120 ث'),R(91,3,'8–12','90 ث'),R(233,3,'12–15','60 ث'),R(184,3,'12–20','45 ث')]),
  D('يوم 2','خلفي A',[R(248,4,'8–12','90 ث'),R(46,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(130,3,'10–12','60 ث'),R(121,3,'12–15','60 ث')]),
  D('يوم 3','أمامي B',[R(228,4,'10–12','90 ث'),R(2,4,'8–12','90 ث'),R(96,3,'8–12','90 ث'),R(165,3,'10–12','60 ث'),R(214,3,'40–60 ث','45 ث')]),
  D('يوم 4','خلفي B',[R(253,4,'10–15','60 ث'),R(47,3,'10–12','75 ث'),R(62,3,'10–12','75 ث'),R(142,3,'10–12','60 ث'),R(192,3,'10–15','45 ث')])]),
 P('علوي / سفلي ٤ أيام','متوسط','تضخيم','أربعة أيام: علوي وسفلي، كل واحد مرتين.',[
  D('يوم 1','علوي 1',[R(11,4,'6–10','120 ث'),R(46,4,'8–12','90 ث'),R(92,3,'8–12','90 ث'),R(130,3,'10–12','60 ث'),R(165,3,'10–12','60 ث')]),
  D('يوم 2','سفلي 1',[R(222,4,'6–10','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(288,4,'12–15','45 ث'),R(214,3,'40–60 ث','45 ث')]),
  D('يوم 3','علوي 2',[R(2,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(142,3,'10–12','60 ث'),R(166,3,'12–15','60 ث')]),
  D('يوم 4','سفلي 2',[R(228,4,'10–12','90 ث'),R(253,4,'10–15','60 ث'),R(233,3,'12–15','60 ث'),R(296,4,'12–15','45 ث'),R(192,3,'10–15','45 ث')])]),
 P('أرداف ورجل ٤ أيام','متوسط','تضخيم','أربعة أيام تركيز على الأرداف والرجل.',[
  D('يوم 1','أرداف A',[R(261,4,'8–12','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(282,4,'15–20','45 ث'),R(288,4,'12–15','45 ث')]),
  D('يوم 2','رجل B',[R(237,4,'8–12 لكل رجل','90 ث'),R(253,4,'10–15','60 ث'),R(238,3,'10–12','75 ث'),R(275,4,'15–20','45 ث'),R(296,4,'12–20','45 ث')]),
  D('يوم 3','أرداف C',[R(266,4,'6–8','150 ث'),R(409,4,'12–15','60 ث'),R(233,3,'12–15','60 ث'),R(284,3,'15–20 خطوة','45 ث'),R(293,4,'10–12','45 ث')]),
  D('يوم 4','رجل D',[R(267,4,'15–20','60 ث'),R(264,3,'12–20','60 ث'),R(278,3,'10–12 لكل جنب','75 ث'),R(254,4,'10–15','60 ث'),R(450,4,'12–20','45 ث')])]),
 P('Upper / Lower ٤ أيام — متوسط','متوسط','الكتلة العضلية','٤ أيام. اشتغل قرب الفشل (RIR 1–2) في آخر جولة وزوّد الوزن تدريجيًا كل أسبوع أو اتنين.',[
  D('يوم 1','علوي (قوة)',[R(11,4,'6–8','2 د'),R(53,4,'6–8','2 د'),R(91,3,'8–10','90 ث'),R(46,3,'8–10','90 ث'),R(130,3,'8–10','75 ث'),R(165,3,'10–12','60 ث')]),
  D('يوم 2','سفلي (قوة)',[R(222,4,'6–8','2 د'),R(248,3,'8–10','2 د'),R(228,3,'10–12','90 ث'),R(253,3,'10–12','75 ث'),R(288,4,'10–15','45 ث')]),
  D('يوم 3','علوي (تضخيم)',[R(2,3,'8–12','90 ث'),R(62,3,'10–12','90 ث'),R(107,4,'12–15','60 ث'),R(17,3,'12–15','60 ث'),R(142,3,'10–12','60 ث'),R(149,3,'10–12','60 ث')]),
  D('يوم 4','سفلي (تضخيم)',[R(237,3,'8–12','90 ث'),R(250,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(254,3,'12–15','60 ث'),R(261,3,'8–12','90 ث'),R(296,4,'12–15','45 ث')])]),
 P('Push / Pull / Legs ٣ أيام — متوسط','متوسط','الكتلة العضلية','٣ أيام في الأسبوع (دفع / سحب / رجل). لو عندك وقت كرّرهم ٦ أيام بعد ما تتعود.',[
  D('يوم 1','Push — دفع',[R(11,4,'6–10','2 د'),R(1,3,'8–12','90 ث'),R(92,3,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(166,3,'10–15','60 ث'),R(151,3,'10–12','60 ث')]),
  D('يوم 2','Pull — سحب',[R(40,4,'6–10','2 د'),R(53,3,'8–10','2 د'),R(62,3,'10–12','90 ث'),R(121,3,'12–15','60 ث'),R(130,3,'8–12','60 ث'),R(142,3,'10–12','60 ث')]),
  D('يوم 3','Legs — رجل',[R(222,4,'6–10','2 د'),R(248,3,'8–10','2 د'),R(228,3,'10–12','90 ث'),R(253,3,'10–12','75 ث'),R(261,3,'8–12','90 ث'),R(288,4,'10–15','45 ث')])]),
 P('فل بادي ٣ أيام — متوسط','متوسط','عام','٣ أيام فل بادي بحجم متوسط، مناسب لو وقتك محدود.',[
  D('يوم 1','فل بادي A',[R(222,3,'6–8','2 د'),R(11,3,'6–8','2 د'),R(53,3,'8–10','90 ث'),R(91,3,'8–10','90 ث'),R(130,2,'10–12','60 ث'),R(214,3,'45–60 ث','45 ث')]),
  D('يوم 2','فل بادي B',[R(248,3,'8–10','2 د'),R(2,3,'8–12','90 ث'),R(46,3,'8–12','90 ث'),R(107,3,'12–15','60 ث'),R(166,3,'10–12','60 ث'),R(192,3,'10–15','45 ث')]),
  D('يوم 3','فل بادي C',[R(228,3,'10–12','90 ث'),R(12,3,'8–12','90 ث'),R(62,3,'10–12','90 ث'),R(121,3,'12–15','60 ث'),R(142,3,'10–12','60 ث'),R(187,3,'12–15','45 ث')])])
],
'متقدم':[
 P('أرنولد ٦ أيام — سبليت أرنولد','متقدم','تضخيم','ستة أيام: صدر وضهر، كتف ودراع، رجل — مرتين في الأسبوع.',[
  D('يوم 1','صدر + ضهر',[R(11,4,'8–12','90 ث'),R(53,4,'8–12','90 ث'),R(1,3,'10–12','90 ث'),R(46,3,'10–12','75 ث'),R(18,3,'12–15','60 ث'),R(62,3,'10–12','75 ث')]),
  D('يوم 2','كتف + دراع',[R(91,4,'8–12','90 ث'),R(107,4,'12–15','60 ث'),R(118,3,'12–15','60 ث'),R(130,3,'10–12','60 ث'),R(165,3,'12–15','60 ث')]),
  D('يوم 3','رجل',[R(222,4,'8–12','120 ث'),R(248,4,'8–12','90 ث'),R(228,3,'10–12','90 ث'),R(233,3,'12–15','60 ث'),R(288,4,'12–15','45 ث')]),
  D('يوم 4','صدر + ضهر',[R(12,4,'8–12','90 ث'),R(57,4,'8–12','90 ث'),R(2,3,'10–12','90 ث'),R(47,3,'10–12','75 ث'),R(17,3,'12–15','60 ث'),R(443,3,'10–12','75 ث')]),
  D('يوم 5','كتف + دراع',[R(92,4,'8–12','90 ث'),R(110,4,'12–15','60 ث'),R(121,3,'12–15','60 ث'),R(132,3,'10–12','60 ث'),R(166,3,'12–15','60 ث')]),
  D('يوم 6','رجل',[R(223,4,'8–12','120 ث'),R(250,4,'8–12','90 ث'),R(229,3,'10–12','90 ث'),R(254,3,'12–15','60 ث'),R(296,4,'12–15','45 ث')])]),
 P('PHUL — قوة وتضخيم ٤ أيام','متقدم','قوة وتضخيم','يومان قوة ويومان تضخيم.',[
  D('يوم 1','علوي قوة',[R(11,4,'4–6','150 ث'),R(53,4,'4–6','150 ث'),R(91,3,'6–8','120 ث'),R(130,3,'6–8','90 ث')]),
  D('يوم 2','سفلي قوة',[R(222,4,'4–6','180 ث'),R(248,3,'6–8','120 ث'),R(228,3,'8–10','120 ث'),R(288,4,'10–12','60 ث')]),
  D('يوم 3','علوي تضخيم',[R(2,4,'8–12','90 ث'),R(46,4,'10–12','75 ث'),R(107,4,'12–15','60 ث'),R(165,3,'10–12','60 ث'),R(142,3,'10–12','60 ث')]),
  D('يوم 4','سفلي تضخيم',[R(228,4,'10–15','90 ث'),R(253,4,'10–15','60 ث'),R(233,4,'12–15','60 ث'),R(296,4,'12–20','45 ث'),R(192,3,'10–15','45 ث')])]),
 P('Push / Pull / Legs ٦ أيام — متقدم','متقدم','الكتلة العضلية','٦ أيام (PPL مرتين). حجم عالي، فشل في آخر جولة للعزل، ويوم راحة كامل بعد كل ٣ أو ٦ أيام حسب التعافي. أسبوع تخفيف كل ٦–8 أسابيع.',[
  D('يوم 1','Push — ثقيل',[R(11,4,'5–8','2.5 د'),R(1,4,'8–10','2 د'),R(91,4,'6–10','2 د'),R(107,4,'12–15','60 ث'),R(165,3,'10–12','60 ث'),R(149,3,'10–12','60 ث')]),
  D('يوم 2','Pull — ثقيل',[R(82,3,'4–6','3 د'),R(40,4,'6–10','2 د'),R(53,4,'6–10','2 د'),R(62,3,'10–12','90 ث'),R(121,3,'12–15','60 ث'),R(130,3,'8–10','60 ث')]),
  D('يوم 3','Legs — ثقيل',[R(222,4,'5–8','3 د'),R(248,4,'8–10','2 د'),R(228,3,'10–12','90 ث'),R(253,3,'10–12','75 ث'),R(261,3,'8–10','90 ث'),R(288,5,'10–15','45 ث')]),
  D('يوم 4','Push — حجم',[R(2,4,'8–12','90 ث'),R(5,3,'10–12','90 ث'),R(95,3,'10–12','90 ث'),R(110,4,'12–15','45 ث'),R(18,3,'12–15','60 ث'),R(166,4,'12–15','45 ث')]),
  D('يوم 5','Pull — حجم',[R(46,4,'8–12','90 ث'),R(57,3,'10–12','75 ث'),R(63,3,'10–12','75 ث'),R(118,3,'15','45 ث'),R(125,3,'10–12','60 ث'),R(142,3,'10–12','60 ث')]),
  D('يوم 6','Legs — حجم',[R(237,3,'8–12','90 ث'),R(250,3,'10–12','90 ث'),R(233,4,'12–15','60 ث'),R(254,4,'12–15','60 ث'),R(262,3,'10–12','75 ث'),R(296,5,'12–20','45 ث')])]),
 P('٥ أيام: PPL + Upper / Lower — متقدم','متقدم','الكتلة العضلية','٥ أيام: دفع/سحب/رجل ثم علوي/سفلي. مناسب لو مش قادر تلتزم ٦ أيام.',[
  D('يوم 1','Push',[R(11,4,'5–8','2.5 د'),R(2,3,'8–12','90 ث'),R(91,3,'6–10','2 د'),R(107,4,'12–15','60 ث'),R(166,3,'10–15','60 ث')]),
  D('يوم 2','Pull',[R(40,4,'6–10','2 د'),R(53,4,'6–10','2 د'),R(62,3,'10–12','90 ث'),R(121,3,'12–15','60 ث'),R(130,3,'8–12','60 ث')]),
  D('يوم 3','Legs',[R(222,4,'5–8','3 د'),R(248,3,'8–10','2 د'),R(228,3,'10–12','90 ث'),R(253,3,'10–12','75 ث'),R(288,4,'10–15','45 ث')]),
  D('يوم 4','علوي',[R(12,3,'8–12','90 ث'),R(46,3,'8–12','90 ث'),R(95,3,'10–12','90 ث'),R(17,3,'12–15','60 ث'),R(125,3,'10–12','60 ث'),R(151,3,'10–12','60 ث')]),
  D('يوم 5','سفلي',[R(237,3,'8–12','90 ث'),R(261,4,'8–12','90 ث'),R(233,3,'12–15','60 ث'),R(254,3,'12–15','60 ث'),R(296,4,'12–20','45 ث'),R(192,3,'10–15','45 ث')])]),
 P('Body Part Split ٥ أيام — متقدم','متقدم','الكتلة العضلية','٥ أيام: كل يوم عضلة رئيسية بحجم عالي. العضلة بتتضرب مرة في الأسبوع فخلّي الشدة عالية.',[
  D('يوم 1','صدر',[R(11,4,'6–10','2 د'),R(1,4,'8–10','90 ث'),R(12,3,'10–12','90 ث'),R(17,3,'12–15','60 ث'),R(18,3,'12–15','60 ث')]),
  D('يوم 2','ظهر',[R(40,4,'6–10','2 د'),R(53,4,'6–10','2 د'),R(62,3,'10–12','90 ث'),R(57,3,'10–12','75 ث'),R(50,3,'12–15','60 ث')]),
  D('يوم 3','أكتاف + ترابيس',[R(91,4,'6–10','2 د'),R(95,3,'10–12','90 ث'),R(107,4,'12–15','45 ث'),R(118,4,'12–15','45 ث'),R(70,3,'10–12','60 ث')]),
  D('يوم 4','أرجل',[R(222,4,'6–10','3 د'),R(228,4,'10–12','90 ث'),R(248,3,'8–10','2 د'),R(254,4,'12–15','60 ث'),R(288,5,'10–15','45 ث')]),
  D('يوم 5','ذراعين + بطن',[R(130,4,'8–10','75 ث'),R(125,3,'10–12','60 ث'),R(156,4,'8–10','90 ث'),R(151,3,'10–12','60 ث'),R(166,3,'12–15','45 ث'),R(192,3,'10–15','45 ث')])])
]};
window.CSH_READY_PROGRAMS=READY;
function uid(){return 'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
/* برامج إضافية: كل يوم "id.sets.تكرارات.راحة" */
const X=(level,name,goal,note,days)=>READY[level].push(P(name,level,goal,note,days.map((d,i)=>D('يوم '+(i+1),d[0],d[1].split(' ').map(t=>{const [id,n,r,rs]=t.split('.');return R(+id,+n,r.replace('-','–'),rs+' ث')})))));
X('مبتدئ','فل بادي يومين — مبتدئ','عام','يومين بينهم يومين راحة على الأقل. RIR ٣.',[
['فل بادي A','228.3.10-12.90 15.3.10-12.90 46.3.10-12.90 254.3.10-12.75 107.2.12-15.60 184.2.12-15.45'],
['فل بادي B','225.3.10-12.90 12.3.10-12.90 61.3.10-12.90 264.3.12-15.60 96.2.10-12.75 216.3.10-12.45']]);
X('مبتدئ','أجهزة ٣ أيام — مبتدئ','عام','للي لسه بيتعود على الجيم. يوم راحة بين كل يومين. RIR ٣.',[
['فل بادي أجهزة','228.3.12-15.75 15.3.12-15.75 46.3.10-12.75 253.3.12-15.60 165.2.12-15.60'],
['فل بادي دمبل','225.3.10-12.75 2.3.10-12.75 57.3.10-12.75 250.3.10-12.75 107.2.12-15.60 133.2.10-12.60'],
['فل بادي مختلط','228.3.12-15.75 96.3.10-12.75 61.3.10-12.75 262.3.12-15.60 288.3.12-15.45 214.3.30-45.45']]);
X('متوسط','قوة + تضخم ٤ أيام — متوسط','تضخم','يومين أوزان تقيلة ويومين حجم. RIR ٢.',[
['علوي قوة','11.4.5-6.150 53.4.5-6.150 91.3.6-8.120 40.3.6-8.120 156.2.8-10.90 130.2.8-10.90'],
['سفلي قوة','222.4.5-6.180 248.3.6-8.150 228.3.8-10.120 253.3.8-10.90 288.4.8-10.60'],
['علوي حجم','2.4.10-12.90 61.4.10-12.90 107.4.12-15.60 17.3.12-15.60 125.3.10-12.60 151.3.10-12.60'],
['سفلي حجم','225.3.12-15.90 261.4.10-12.90 254.4.12-15.60 296.4.15-20.45 187.3.12-15.45']]);
X('متوسط','تركيز أرداف ورجل ٤ أيام — متوسط','تضخم','يومين سفلي ويومين علوي بالتبادل. RIR ٢.',[
['أرداف وخلفية','261.4.8-10.120 248.4.8-10.120 254.3.12-15.60 264.3.12-15.60 296.3.15-20.45'],
['علوي','12.3.8-10.90 46.3.10-12.90 92.3.8-10.90 61.3.10-12.75 107.3.12-15.60'],
['رجل وأمامية','222.4.8-10.150 228.3.12-15.90 262.3.10-12.90 253.3.10-12.60 288.3.12-15.45'],
['علوي','2.3.10-12.90 57.3.10-12.75 96.3.10-12.75 121.3.15-20.45 132.2.10-12.60 151.2.10-12.60']]);
X('متقدم','Power + Hypertrophy ٥ أيام — متقدم','تضخم','يومين قوة وبعدهم راحة و٣ أيام حجم. RIR ١-٢، وديلود كل ٦ أسابيع.',[
['علوي قوة','11.5.3-5.180 53.5.3-5.180 91.4.5-6.150 40.4.6-8.120 156.3.6-8.90'],
['سفلي قوة','222.5.3-5.180 82.3.3-5.180 228.3.8-10.120 253.3.8-10.90 288.4.6-10.60'],
['ظهر وكتف','46.4.10-12.75 61.4.10-12.75 57.3.10-12.75 92.3.10-12.75 107.4.12-15.45 118.3.15-20.45'],
['رجل','225.4.12-15.90 250.4.10-12.90 254.4.12-15.60 261.3.10-12.90 296.4.15-20.45'],
['صدر وذراع','2.4.10-12.90 5.3.12-15.60 18.3.12-15.60 132.3.10-12.60 125.3.10-12.60 151.3.10-12.60 149.3.12-15.60']]);
X('متقدم','Arnold Split ٦ أيام — متقدم','تضخم','صدر وظهر، كتف وذراع، رجل — مرتين، والسابع راحة. RIR ١-٢.',[
['صدر وظهر','11.4.6-8.120 40.4.6-10.120 2.3.10-12.90 53.3.8-10.90'],
['كتف وذراع','91.4.6-8.120 107.4.12-15.45 130.3.8-10.75 156.3.8-10.90'],
['رجل','222.4.6-8.180 248.3.8-10.150 253.3.10-12.75 288.4.10-12.45'],
['صدر وظهر','12.3.8-12.90 46.3.10-12.90 17.3.12-15.60 61.3.10-12.75'],
['كتف وذراع','92.3.10-12.90 110.3.12-15.45 118.3.15-20.45 125.3.10-12.60 151.3.10-12.60'],
['رجل','228.4.10-15.90 261.4.8-12.90 254.3.12-15.60 296.4.15-20.45 187.3.12-15.45']]);

/* ===== خريطة الحمل والراحة ===== */
const GROUPS=[['الصدر',/الصدر/],['الظهر',/الجناحين|الظهر|الترابيز/],['الكتف',/الكتف/],['الباي',/الباي/],['التراي',/التراي/],['الأمامية',/الأمامي|الرباعية/],['الخلفية',/الخلفي/],['الأرداف',/الأرداف|الجلوتس/],['السمانة',/السمانة/],['البطن',/البطن|الكور/]];
const grp=m=>{m=m.split(' / ')[0];if(/الفخذ الأمامي/.test(m))return 'الأمامية';if(/الفخذ الخلفي/.test(m))return 'الخلفية';const g=GROUPS.find(x=>x[1].test(m));return g&&g[0]};
const RANGE={'مبتدئ':[8,14],'متوسط':[10,18],'متقدم':[12,22]};
const WEEK={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,3,4,5],6:[0,1,2,3,4,5]};
const DN=['سبت','أحد','اتنين','تلات','أربع','خميس','جمعة'];
function loadMap(p){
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
   +'<details style="font-size:12px;margin-top:6px"><summary>محسوبة إزاي؟</summary>العضلة الأساسية في التمرين بتاخد الجولة كاملة، والمساعدة نص جولة. المدى الأسبوعي لمستوى '+p.level+': '+lo+'–'+hi+' جولة للعضلة (دليل تقريبي، مش قاعدة ثابتة). «×» عدد الأيام اللي العضلة فيها أساسية. حمل اليوم: لحد ١٦ جولة خفيف، ١٧–٢٢ متوسط، ٢٣+ عالي. توزيع أيام الراحة مقترح.</details><button type="button" class="btn cshBal" style="width:100%;margin-top:8px">⚖️ وازن البرنامج</button>';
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
  all.unshift(Object.assign({id:Date.now(),clientId:'',muscles:[],created:new Date().toLocaleDateString('ar-EG'),updated:new Date().toISOString()},b));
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
function openEmpty(p){
  try{
    if(typeof currentItems!=='undefined'){currentItems.length=0}
    if(window.PB){PB.days=p.days.map(d=>({name:d.name,focus:d.focus}));PB.day=0}
    const set=(id,v)=>{const e=$(id);if(e)e.value=v};
    set('programName',p.name+' — فاضي');set('programNotes','');
    set('programLevel',p.level);
    if(window.PB&&PB.render)PB.render();
    if(typeof renderBuilderChoices==='function')renderBuilderChoices();
    const t=$('programItems');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});
    say('اتفتح «'+p.name+'» فاضي — ضيف التمارين من المكتبة');
  }catch(e){console.error(e);say('حصلت مشكلة — جرّب «فتح في المصمم»')}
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
  /* ١) نقلل العضلات العالية: جولة جولة لحد أقل حاجة ٢ */
  const cut={};
  GROUPS.forEach(([g])=>{let n=0;while(totals()[g]>hi&&n++<200){
    const t=totals(),ok=it=>sn(it)>2&&(prim(it)===g||(gw(it)[g]&&t[prim(it)]>lo));
    const it=currentItems.filter(ok).sort((a,b)=>(prim(b)===g)-(prim(a)===g)||sn(b)-sn(a))[0];if(!it)break;
    if(!cut[it.uid])cut[it.uid]={id:it.id,from:sn(it)};it.sets=sn(it)-1}});
  /* ٢) لو لسه عالية: نشيل تمرين زيادة (من غير ما العضلة تنزل عن المدى) */
  GROUPS.forEach(([g])=>{while(totals()[g]>hi){
    const same=currentItems.filter(it=>prim(it)===g);if(same.length<=2)break;
    const t=totals(),it=same.slice().reverse().find(x=>currentItems.filter(y=>(Number(y.day)||0)===(Number(x.day)||0)).length>3&&t[g]-sn(x)>=lo);if(!it)break;
    currentItems.splice(currentItems.indexOf(it),1);delete cut[it.uid];log.push('🗑️ اتشال: '+exName(it.id))}});
  Object.values(cut).forEach(x=>{const it=currentItems.find(y=>y.id===x.id&&sn(y)<x.from);if(it)log.push('➖ '+exName(x.id)+': '+x.from+' ← '+sn(it)+' جولات')});
  /* ٣) نزوّد العضلات القليلة */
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
   +'<p class="muted" id="rpInfo" style="font-size:12.5px;margin:8px 0"></p><div id="rpMap"></div><div class="actions"><button type="button" class="btn primary" id="rpOpen">فتح في المصمم</button><button type="button" class="btn" id="rpSave">حفظ مباشرة</button><button type="button" class="btn" id="rpEmpty">افتح فاضي</button></div>';
  host.insertAdjacentElement('beforebegin',box);
  const lv=$('rpLevel'),pg=$('rpProg'),info=$('rpInfo');
  const cur=()=>READY[lv.value][Number(pg.value)||0];
  const fill=()=>{pg.innerHTML=READY[lv.value].map((p,i)=>'<option value="'+i+'">'+p.name+'</option>').join('');show()};
  const show=()=>{const p=cur();if(!p)return;box.querySelector('#rpMap').innerHTML=loadMap(p);info.textContent=p.days.length+' أيام • '+p.days.reduce((n,d)=>n+d.list.length,0)+' تمرين — '+p.note};
  lv.onchange=fill;pg.onchange=show;fill();
  $('rpOpen').onclick=()=>{const p=cur(),m=missing(p);if(m.length)say('تمارين مش في المكتبة: '+m.join(', '));openInBuilder(p)};
  $('rpSave').onclick=()=>{const p=cur(),m=missing(p);if(m.length)say('تمارين مش في المكتبة: '+m.join(', '));saveDirect(p)};
  $('rpEmpty').onclick=()=>openEmpty(cur());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
