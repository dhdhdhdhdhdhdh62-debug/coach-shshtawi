/* شرح التمارين — دفعة 1: 25 تمرين من مكتبة مولّد البرامج.
   العضلة الأساسية والمساعدة، وضع البداية، الأداء في تلات خطوات، أخطاء شائعة، الأمان.
   الملف بيحدّث CSH_EX (لوحة الشرح في تطبيق المتدرب) و EXERCISES (تطبيق الكوتش) ولوحة تفاصيل التمرين. */
(function(){
'use strict';
var AR={"chest_mid": "الصدر الأوسط", "chest_upper": "الصدر العلوي", "chest_lower": "الصدر السفلي", "front_delt": "الكتف الأمامي", "side_delt": "الكتف الجانبي", "rear_delt": "الكتف الخلفي", "lats": "اللاتس", "mid_back": "منتصف الظهر", "mid_traps": "الترابيز الأوسط", "upper_traps": "الترابيز العلوي", "lower_back": "أسفل الظهر", "biceps": "الباي", "triceps": "التراي", "brachialis": "العضدية", "forearm_flexors": "الساعد", "forearm_extensors": "الساعد الخلفي", "quads": "الفخذ الأمامي", "hamstrings": "الفخذ الخلفي", "glutes": "الأرداف", "calves": "السمانة", "abs_upper": "البطن", "abs_lower": "البطن السفلية", "obliques": "جوانب البطن", "core": "الكور", "adductors": "الضامة", "rotator_cuff": "الكفة المدورة", "hip_flexors": "قابضة الحوض"};
var EN={"chest_mid": "Chest Mid", "chest_upper": "Upper Chest", "chest_lower": "Chest Lower", "front_delt": "Front Delt", "side_delt": "Side Delt", "rear_delt": "Rear Delt", "lats": "Lats", "mid_back": "Mid Back", "mid_traps": "Mid Traps", "upper_traps": "Upper Traps", "lower_back": "Lower Back", "biceps": "Biceps", "triceps": "Triceps", "brachialis": "Brachialis", "forearm_flexors": "Forearm", "forearm_extensors": "Forearm Extensors", "quads": "Quads", "hamstrings": "Hamstrings", "glutes": "Glutes", "calves": "Calves", "abs_upper": "Abs", "abs_lower": "Lower Abs", "obliques": "Obliques", "core": "Core", "adductors": "Adductors", "rotator_cuff": "Rotator Cuff", "hip_flexors": "Hip Flexors"};
var X={
"1": {
"p": [
"chest_upper"
],
"s": [
"front_delt",
"triceps"
],
"setup": "بنش مايل 30–45 درجة، والبار فوق أعلى صدرك.",
"steps": [
"1) انزل بالبار تحت الترقوة وكوعك تحت البار.",
"2) ادفع لفوق من غير ما كتفك يطلع.",
"3) ثبّت فوق وكرر."
],
"mistakes": "ميل عالي أوي فيروح الشغل للكتف. النزول على الصدر الأوسط.",
"safety": "حد يأمّنك. وقف عند ألم مقدمة الكتف."
},
"11": {
"p": [
"chest_mid"
],
"s": [
"front_delt",
"triceps"
],
"setup": "نام على البنش والبار فوق نص صدرك، ورجلك ثابتة في الأرض.",
"steps": [
"1) انزل بالبار لنص صدرك وكوعك مايل على جسمك.",
"2) ادفع لفوق لحد فرد الدراع من غير ما كتفك يطلع.",
"3) ثبّت فوق وكرر."
],
"mistakes": "كوع مفتوح على الآخر. نط البار من الصدر.",
"safety": "حوامل أمان أو حد يأمّنك. وقف عند ألم الكتف."
},
"12": {
"p": [
"chest_mid"
],
"s": [
"front_delt",
"triceps"
],
"setup": "نام على بنش مستوي، ودمبل في كل إيد فوق صدرك.",
"steps": [
"1) نزّل الدمبلين جنب صدرك وكوعك مايل على جسمك.",
"2) ادفع لفوق وقرّبهم من غير خبط.",
"3) انزل ببطء لنفس الوضع."
],
"mistakes": "كوع مفتوح 90 درجة. نزول أعمق من مرونتك.",
"safety": "ابدأ بأوزان تتحكم فيها. وقف عند ألم الكتف."
},
"47": {
"p": [
"lats"
],
"s": [
"biceps",
"mid_back"
],
"setup": "اقعد وثبّت رجلك، وامسك المقبض الضيق بكفين متقابلين.",
"steps": [
"1) نزّل كتفك لتحت الأول.",
"2) اسحب المقبض لأعلى صدرك وكوعك نازل جنب جسمك.",
"3) ارجع لفوق ببطء من غير ما كتفك يطلع."
],
"mistakes": "مرجحة بالجسم. سحب بالدراع من غير لوح الكتف.",
"safety": "متسيبش الوزن يخبط في الرجوع."
},
"53": {
"p": [
"mid_back"
],
"s": [
"lats",
"biceps",
"rear_delt"
],
"setup": "رجلك بعرض الحوض، وامسك البار أوسع من الكتف، وميّل بجذعك 45 درجة وضهرك مستقيم.",
"steps": [
"1) اسحب البار لبطنك السفلية وكوعك لورا.",
"2) اعصر لوحين الكتف ثانية.",
"3) ارجع البار لتحت من غير ما جذعك يطلع."
],
"mistakes": "تقويس الضهر. رفع الجذع مع كل سحبة.",
"safety": "حزام في التقيل. وقف لو أسفل ظهرك وجعك."
},
"62": {
"p": [
"lats"
],
"s": [
"biceps",
"mid_back"
],
"setup": "اقعد على الجهاز وركبك متنية شوية، وامسك المقبض الضيق وضهرك مفرود.",
"steps": [
"1) اسحب المقبض لبطنك وكوعك لورا وجنب جسمك.",
"2) اعصر لوحين الكتف ثانية.",
"3) ارجع ببطء من غير ما تتني الضهر."
],
"mistakes": "تدوير الضهر. الميل لورا بالجسم كله.",
"safety": "قلل الوزن لو حسيت بشد في أسفل الظهر."
},
"92": {
"p": [
"front_delt"
],
"s": [
"side_delt",
"triceps"
],
"setup": "اقعد وضهرك مسنود، ودمبل في كل إيد على مستوى الكتف.",
"steps": [
"1) ادفع الدمبلين لفوق من غير خبط.",
"2) انزل ببطء لمستوى الكتف.",
"3) كرر بنفس المسار."
],
"mistakes": "تقويس أسفل الظهر. نص حركة من فوق.",
"safety": "وقف لو حسيت بألم في مقدمة الكتف."
},
"116": {
"p": [
"rear_delt"
],
"s": [
"mid_traps",
"mid_back"
],
"setup": "ميّل بجذعك لحد ما يقرب من الموازي، والدمبل متدلي تحت كتفك والكوع متني سنة.",
"steps": [
"1) افتح دراعك للجنب لمستوى الكتف.",
"2) اعصر ورا الكتف ثانية.",
"3) انزل ببطء."
],
"mistakes": "المرجحة. رفع الكتاف.",
"safety": "لو أسفل ظهرك تعب اسند صدرك على بنش مايل."
},
"121": {
"p": [
"rear_delt"
],
"s": [
"mid_traps",
"mid_back"
],
"setup": "قف قدام الكابل العالي وامسك الحبل، وارجع خطوة عشان يكون فيه شد.",
"steps": [
"1) اسحب الحبل ناحية وشك وافتح كوعك للجنب.",
"2) خلّي إيديك جنب ودانك واعصر ورا الكتف.",
"3) ارجع ببطء."
],
"mistakes": "الشد بالدراع من غير فتح الكوع. الوزن التقيل.",
"safety": "وزن خفيف أو متوسط أفضل."
},
"125": {
"p": [
"biceps"
],
"s": [
"brachialis",
"forearm_flexors"
],
"setup": "اقعد على بنش مايل ودراعك متدلي، ودمبل في كل إيد وكفك لفوق.",
"steps": [
"1) اتني كوعك وارفع الدمبل من غير ما عضدك يطلع لقدام.",
"2) اعصر فوق.",
"3) نزّل ببطء."
],
"mistakes": "رفع العضد لقدام. المرجحة.",
"safety": "خلي كتفك لورا وابدأ خفيف."
},
"133": {
"p": [
"biceps"
],
"s": [
"brachialis",
"forearm_flexors"
],
"setup": "دمبل في كل إيد وكفك لفوق، وكوعك جنب جسمك.",
"steps": [
"1) ارفع الدمبل ناحية كتفك من غير ما كوعك يتحرك.",
"2) نزّل ببطء.",
"3) بدّل الإيد."
],
"mistakes": "مرجحة الجسم. تحريك الكوع.",
"safety": "نزّل ببطء عشان الكوع."
},
"151": {
"p": [
"triceps"
],
"s": [
"forearm_flexors"
],
"setup": "اقعد وامسك الحبل ورا راسك، وكوعك لفوق جنب ودانك.",
"steps": [
"1) افرد دراعك لفوق من غير ما كوعك يبعد لبره.",
"2) اعصر التراي.",
"3) انزل ببطء والعضد ثابت."
],
"mistakes": "فتح الكوع للجنب. تقويس الضهر.",
"safety": "ابدأ خفيف ومتسيبش الوزن يشدك لورا."
},
"166": {
"p": [
"triceps"
],
"s": [
"forearm_flexors"
],
"setup": "امسك الحبل وكوعك جنب جسمك، وميّل بسيط لقدام.",
"steps": [
"1) افرد دراعك لتحت وافتح طرفي الحبل.",
"2) اعصر التراي ثانية.",
"3) ارجع لحد 90 درجة والكوع ثابت."
],
"mistakes": "تحريك الكوع. الميل بالجسم على الوزن.",
"safety": "وقف لو حسيت بألم في الكوع."
},
"184": {
"p": [
"abs_upper"
],
"s": [
"obliques"
],
"setup": "نام على ضهرك، ركبك متنية، وإيدك جنب راسك.",
"steps": [
"1) ارفع لوحين الكتف بشد البطن.",
"2) اعصر ثانية.",
"3) انزل ببطء."
],
"mistakes": "شد الرقبة بالإيد. الطلوع لقعدة كاملة.",
"safety": "وقف لو رقبتك تعبت."
},
"196": {
"p": [
"abs_lower"
],
"s": [
"abs_upper"
],
"setup": "نام على ضهرك وركبك متنية 90 درجة فوق حوضك.",
"steps": [
"1) لف حوضك لفوق وارفع ركبك ناحية صدرك.",
"2) انزل ببطء من غير ما الحوض يقع بقوة.",
"3) خلي أسفل ضهرك قريب من الأرض."
],
"mistakes": "المرجحة بالرجل. النزول السريع.",
"safety": "مدى قصير أفضل."
},
"222": {
"p": [
"quads"
],
"s": [
"glutes",
"adductors"
],
"setup": "البار على أعلى ضهرك، ورجلك بعرض الكتف وصدرك مرفوع.",
"steps": [
"1) ارجع حوضك لورا وانزل لحد ما فخدك يوازي الأرض.",
"2) ادفع من نص رجلك واطلع وركبك في اتجاه صوابعك.",
"3) قف مفرود من غير ما تقفل الركبة بعنف."
],
"mistakes": "الركبة تدخل لجوه. رفع الكعب.",
"safety": "مسامير الأمان تحت مستوى حركتك."
},
"237": {
"p": [
"quads"
],
"s": [
"glutes",
"adductors"
],
"setup": "مشط رجلك اللي ورا على بنش، ورجلك اللي قدام على بعد خطوة، والبار على كتفك.",
"steps": [
"1) انزل عمودي برجلك اللي قدام.",
"2) انزل لحد ما فخدك يوازي تقريبا.",
"3) ادفع واطلع، وبعدين بدّل الرجل."
],
"mistakes": "خطوة قصيرة. الركبة تدخل لجوه.",
"safety": "امسك حاجة للتوازن في الأول."
},
"239": {
"p": [
"quads"
],
"s": [
"glutes",
"adductors"
],
"setup": "رجلك بعرض الكتف، ودراعك قدامك للتوازن.",
"steps": [
"1) ارجع حوضك لورا وانزل بتحكم.",
"2) انزل لحد ما فخدك يوازي تقريبا.",
"3) ادفع واطلع وكعبك في الأرض."
],
"mistakes": "رفع الكعب. النزول السريع.",
"safety": "قلل المدى لو ركبك وجعاك."
},
"248": {
"p": [
"hamstrings"
],
"s": [
"glutes",
"lower_back"
],
"setup": "البار قدام فخدك، وركبتك متنية سنة، وضهرك مستقيم.",
"steps": [
"1) ارجع حوضك لورا وانزل بالبار على طول رجلك.",
"2) انزل لحد الشد ورا فخدك.",
"3) اطلع بتقديم الحوض واعصر الأرداف."
],
"mistakes": "تدوير الضهر. النزول أعمق من مرونتك.",
"safety": "وقف لو حسيت بضغط في أسفل الظهر."
},
"250": {
"p": [
"hamstrings"
],
"s": [
"glutes",
"lower_back"
],
"setup": "دمبل في كل إيد قدام فخدك، وركبتك متنية سنة وضهرك مستقيم.",
"steps": [
"1) ارجع حوضك لورا وانزل بالدمبلين على طول رجلك.",
"2) انزل لحد الشد ورا الفخد.",
"3) اطلع بتقديم الحوض."
],
"mistakes": "تقويس الضهر. الدمبل يبعد عن رجلك.",
"safety": "وقف لو أسفل ظهرك وجعك."
},
"261": {
"p": [
"glutes"
],
"s": [
"hamstrings"
],
"setup": "ضهرك العلوي على بنش، والبار على حوضك بوسادة، ورجلك في الأرض.",
"steps": [
"1) ادفع بكعبك وارفع حوضك لحد ما فخدك وجذعك خط واحد.",
"2) اعصر الأرداف ثانية.",
"3) انزل ببطء."
],
"mistakes": "تقويس أسفل الظهر. الدفع بمشط الرجل.",
"safety": "ثبّت البنش كويس."
},
"262": {
"p": [
"glutes"
],
"s": [
"hamstrings"
],
"setup": "اقعد على الجهاز ورجلك على المنصة بعرض الحوض.",
"steps": [
"1) ادفع وارفع حوضك لحد ما فخدك وجذعك خط واحد.",
"2) اعصر الأرداف ثانية.",
"3) ارجع ببطء."
],
"mistakes": "مدى قصير. تقويس أسفل الظهر.",
"safety": "ظبط وزن الجهاز قبل ما تقعد."
},
"415": {
"p": [
"abs_upper"
],
"s": [
"hip_flexors",
"obliques"
],
"setup": "نام على ضهرك وركبك متنية ورجلك ثابتة، وإيدك على صدرك.",
"steps": [
"1) اطلع بجذعك لحد ما صدرك يقرب من ركبك.",
"2) انزل ببطء فقرة فقرة.",
"3) رجلك ثابتة."
],
"mistakes": "شد الرقبة. الطلوع بالزخم.",
"safety": "لو أسفل ظهرك وجعاك اعمل كرانش بدله."
},
"538": {
"p": [
"calves"
],
"s": [],
"setup": "البار على كتفك في السميث، ومشط رجلك على درجة والكعب طالع لتحت.",
"steps": [
"1) ارفع كعبك لأعلى نقطة.",
"2) انزل الكعب تحت المشط ببطء.",
"3) كرر."
],
"mistakes": "نزول نص. الارتداد.",
"safety": "ظبط مسامير الأمان."
},
"605": {
"p": [
"calves"
],
"s": [],
"setup": "قف على مشط رجلك على درجة والكعب طالع لتحت، وامسك حاجة للتوازن.",
"steps": [
"1) ارفع كعبك لأعلى نقطة.",
"2) انزل الكعب تحت مستوى المشط ببطء.",
"3) كرر."
],
"mistakes": "نزول نص. السرعة والارتداد.",
"safety": "امسك حاجة للتوازن."
}
};
function lab(k){return (AR[k]||k)+' / '+(EN[k]||k);}
function pStr(x){return (x.p||[]).map(lab).join(' + ');}
function sStr(x){return (x.s&&x.s.length)?x.s.map(lab).join(' + '):'مفيش عضلة مساعدة أساسية';}
function eStr(x){return (x.steps||[]).join(' ');}
var FLIP=[56,57,58,61,62,65,442,443,444,506,507,509,562,563];
var EG={538:'سمانة واقف سميث',605:'سمانة واقف'};
function flip(e){
  if(!e)return;
  var keep=[];
  var sec=String(e.secondary||'').split('+');
  for(var i=0;i<sec.length;i++){
    var t=sec[i].replace(/^\s+|\s+$/g,'');
    if(!t)continue;
    if(/lats|لاتس|جناحين/i.test(t))continue;
    keep.push(t);
  }
  var hasMid=false;
  for(var j=0;j<keep.length;j++){if(/mid.?back|منتصف/i.test(keep[j]))hasMid=true;}
  if(!hasMid)keep.push('منتصف الظهر / Mid Back');
  e.primary='اللاتس / Lats';
  e.secondary=keep.join(' + ');
}
function apply(){
  var list=window.CSH_EX;
  if(Object.prototype.toString.call(list)==='[object Array]'){
    var by={};
    for(var i=0;i<list.length;i++){by[String(list[i].id)]=list[i];}
    for(var id in X){
      var x=X[id], e=by[id];
      if(!e){
        var v=(window.CSH_REAL_VIDEOS&&window.CSH_REAL_VIDEOS[id])||{};
        e={id:Number(id),en:v.name||('Exercise '+id),eg:EG[id]||''};
        list.push(e);by[id]=e;
      }
      e.primary=pStr(x);e.secondary=sStr(x);e.setup=x.setup;
      e.execution=eStr(x);e.mistakes=x.mistakes;e.safety=x.safety;
    }
  }
  if(Object.prototype.toString.call(list)==='[object Array]'){
    for(var q=0;q<FLIP.length;q++){
      var fid=String(FLIP[q]);
      if(X[fid])continue;
      for(var w=0;w<list.length;w++){if(String(list[w].id)===fid){flip(list[w]);break;}}
    }
  }
  if(typeof EXERCISES!=='undefined'&&Object.prototype.toString.call(EXERCISES)==='[object Array]'){
    for(var j=0;j<EXERCISES.length;j++){
      var ex=X[EXERCISES[j].id];if(!ex)continue;
      EXERCISES[j].primary=pStr(ex);EXERCISES[j].secondary=sStr(ex);
      EXERCISES[j].setup=ex.setup;EXERCISES[j].execution=eStr(ex);
      EXERCISES[j].mistakes=ex.mistakes;EXERCISES[j].safety=ex.safety;
    }
  }
  if(typeof EXERCISES!=='undefined'&&Object.prototype.toString.call(EXERCISES)==='[object Array]'){
    for(var q2=0;q2<FLIP.length;q2++){
      var fid2=String(FLIP[q2]);
      if(X[fid2])continue;
      for(var w2=0;w2<EXERCISES.length;w2++){if(String(EXERCISES[w2].id)===fid2){flip(EXERCISES[w2]);break;}}
    }
  }
  var prev=window.CSH_DETAILS_HTML;
  window.CSH_DETAILS_HTML=function(id){
    var x=X[id];
    if(!x){return prev?prev(id):'';}
    var rows=[['🎯 العضلة الأساسية',pStr(x)],['🤝 المساعدة',sStr(x)],['📍 وضع البداية',x.setup],
              ['▶️ الأداء',eStr(x)],['❌ أخطاء شائعة',x.mistakes],['⚠️ الأمان',x.safety]];
    var out=[];
    for(var i=0;i<rows.length;i++){out.push('<p class="sub" dir="rtl"><b>'+rows[i][0]+':</b> '+rows[i][1]+'</p>');}
    return out.join('');
  };
}
apply();
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',apply);}
window.CSH_EXPLAIN=X;
})();
