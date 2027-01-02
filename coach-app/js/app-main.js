/* ---- library v2: removed-exercise map + training methods ---- */
const EX_REPLACED={"9":101,"14":52,"19":18,"22":17,"23":12,"26":24,"27":24,"30":13,"31":29,"32":15,"34":33,"43":40,"45":40,"49":46,"55":53,"59":57,"66":53,"67":60,"69":57,"72":70,"74":71,"79":40,"80":119,"81":121,"88":89,"90":83,"93":91,"94":91,"100":92,"103":102,"106":105,"108":107,"112":107,"114":113,"115":113,"120":119,"122":116,"123":117,"126":130,"129":128,"131":130,"140":130,"141":130,"143":142,"146":145,"147":145,"148":142,"150":149,"152":154,"153":154,"157":156,"158":154,"160":159,"163":162,"164":154,"167":165,"171":170,"174":172,"175":173,"182":181,"183":145,"185":184,"186":184,"189":184,"190":184,"197":192,"198":192,"200":199,"201":217,"203":202,"205":204,"206":207,"210":208,"211":192,"215":214,"219":214,"221":220,"224":222,"226":223,"230":229,"232":228,"234":233,"240":237,"241":233,"242":233,"243":239,"244":233,"245":246,"249":248,"251":248,"255":254,"256":258,"257":258,"260":248,"263":261,"265":261,"269":268,"270":268,"271":236,"272":236,"273":264,"274":238,"276":275,"279":278,"280":275,"281":275,"285":283,"286":283,"287":283,"289":288,"290":288,"291":288,"298":296,"301":299,"305":303,"307":302,"308":302,"311":309,"312":309,"313":309,"317":314,"320":247};
const TRAINING_METHODS=[{"k":"straight","en":"Straight Sets","cat":"structure","lvl":"All levels","goal":"General","grp":0,"ar":"الطريقة الأساسية: كل الجولات بنفس الوزن ونفس التكرارات تقريبًا مع راحة كاملة بينها.","how":["اختار وزن يسمح بالتكرارات المطلوبة بشكل نظيف.","ارتاح الراحة الكاملة بين الجولات.","لما توصل لأعلى التكرارات في كل الجولات، زوّد الوزن في الجلسة الجاية."],"best":"كل التمارين، خصوصًا المركبة الثقيلة (سكوات، بنش، ديدلفت) وللمبتدئين.","ex":"3 × 8–12 @ نفس الوزن، راحة 2 د","warn":"مفيش تحذيرات خاصة — هي الأساس اللي بنبني عليه باقي الطرق.","note":""},{"k":"pyramid","en":"Pyramid","cat":"structure","lvl":"Intermediate","goal":"Hypertrophy / Strength","grp":0,"ar":"كل جولة بوزن أعلى وتكرارات أقل من اللي قبلها (تسخين تدريجي مدمج في الجولات).","how":["ابدأ بوزن متوسط وتكرارات أعلى (12 مثلًا).","زوّد الوزن وقلّل التكرارات في كل جولة (10 ← 8 ← 6).","ارتاح راحة كافية في الجولات الثقيلة."],"best":"أول تمرين مركب في الجلسة لما تحب تسخّن وتبني للقوة في نفس الوقت.","ex":"Bench Press: 12 @ 60 → 10 @ 70 → 8 @ 80 → 6 @ 87.5","warn":"ما توصلش للفشل في الجولات الأولى عشان ما تتعبش قبل الجولات الأثقل.","note":"Ascending: 12-10-8-6, add weight each set"},{"k":"reverse_pyramid","en":"Reverse Pyramid (RPT)","cat":"structure","lvl":"Intermediate+","goal":"Strength / Hypertrophy","grp":0,"ar":"الجولة الأثقل أولًا وانت مرتاح، وبعدها تنزّل الوزن شوية وتزوّد التكرارات.","how":["اعمل تسخين كافي، وبعدين الجولة الأثقل (مثلًا 6 تكرارات بجودة).","نزّل الوزن حوالي 10% وزوّد 1–2 تكرار في الجولة التالية.","كرر لجولتين أو تلاتة بعد الجولة الأولى مع راحة 2–3 د."],"best":"التمارين المركبة الأساسية لما وقتك ضيق وعايز حجم تدريب قليل وفعّال.","ex":"Pull-Up: 6 → -10% × 8 → -10% × 10","warn":"الجولة الأولى لازم تتأدّى بتكنيك ممتاز؛ التسخين مهم جدًا.","note":"Top set, then -10% each set (+1–2 reps)"},{"k":"cluster","en":"Cluster Sets","cat":"structure","lvl":"Advanced","goal":"Strength","grp":0,"ar":"تقسيم الجولة لمجموعات صغيرة (2–3 تكرارات) بينها راحة قصيرة 15–30 ثانية عشان تحافظ على وزن ثقيل.","how":["اختار وزن ثقيل (حوالي 85–90% من أقصى وزن).","اعمل 2–3 تكرارات وارتاح 15–30 ثانية والبار في مكانه.","كرر لحد ما تكمل 6–10 تكرارات كلها، وبعدها ارتاح راحة كاملة."],"best":"التمارين المركبة للقوة (سكوات، بنش، ديدلفت) في مراحل القوة.","ex":"Squat: 4 clusters × 2 reps, rest 20s, then rest 3 min","warn":"يحتاج خبرة في التكنيك؛ استخدم راك أمان أو سبوتر.","note":"Clusters of 2–3 reps, 20s intra-rest"},{"k":"fst7","en":"FST-7","cat":"structure","lvl":"Advanced","goal":"Hypertrophy","grp":0,"ar":"في آخر تمرين للعضلة: 7 جولات تكرارات متوسطة وراحة قصيرة جدًا لزيادة الضخ والتمدد العضلي.","how":["اختار تمرين عزل أو جهاز في آخر الجلسة للعضلة.","اعمل 7 جولات × 8–12 تكرار.","الراحة بين الجولات 30–45 ثانية فقط."],"best":"عضلات صغيرة ومتوسطة (أكتاف، باي، تراي، سمانة) في آخر الجلسة.","ex":"Cable Lateral Raise: 7 × 10, rest 30–45s","warn":"تعب شديد وألم عضلي بعدها؛ استخدمها لعضلة أو عضلتين في الأسبوع بس.","note":"7 sets × 8–12, rest 30–45s"},{"k":"amrap","en":"AMRAP Set","cat":"structure","lvl":"Intermediate","goal":"Hypertrophy / Endurance","grp":0,"ar":"آخر جولة بأكبر عدد تكرارات نظيفة بوزن ثابت — مقياس بسيط لتقدمك.","how":["اعمل الجولات العادية بشكل طبيعي.","في آخر جولة كمّل لحد ما تقف قبل الفشل بتكرار أو اتنين (تكنيك نضيف).","سجّل عدد التكرارات وحاول تكسره الجلسة الجاية."],"best":"تمارين الأجهزة والدمبل وبوزن الجسم (ضغط، عقلة، ديبس).","ex":"Pull-Up: 3 sets, last set AMRAP","warn":"ما تكملش لو التكنيك بدأ يبوظ.","note":"Last set: max clean reps (stop 1–2 before failure)"},{"k":"drop","en":"Drop Set","cat":"intensity","lvl":"Intermediate+","goal":"Hypertrophy","grp":0,"ar":"تكمل بعد الفشل بتخفيف الوزن على طول من غير راحة تقريبًا.","how":["اعمل الجولة لحد ما تقارب الفشل.","نزّل الوزن 20–30% فورًا (راحة أقل من 10 ثواني).","كمّل لقرب الفشل تاني، وكرر 1–3 مرات (Drops)."],"best":"آخر جولة في تمارين العزل والأجهزة والكابل (ليج إكستنشن، رفرفة جانبي، سحب تراي).","ex":"Lateral Raise: 12 → -25% × 10 → -25% × 8","warn":"ما تستخدمهاش في تمارين تحمّل الظهر الثقيلة (سكوات/ديدلفت). جولة Drop أو اتنين للعضلة في الجلسة كفاية.","note":"Drops: 2–3 × (-20–30% weight), no rest"},{"k":"mech_drop","en":"Mechanical Drop Set","cat":"intensity","lvl":"Advanced","goal":"Hypertrophy","grp":0,"ar":"بدل ما تخفف الوزن، بتغيّر الوضع لنسخة أسهل من نفس التمرين وبنفس الوزن.","how":["ابدأ بالنسخة الأصعب لحد قرب الفشل.","غيّر فورًا للنسخة الأسهل بنفس الوزن (مثلًا من مائل لمستوي).","كمّل لقرب الفشل، وممكن تضيف نسخة تالتة."],"best":"تمارين الدمبل والبار على البنش، وتمارين الضغط والسحب.","ex":"Incline DB Press → Flat DB Press → Push-Up","warn":"محتاج تجهيز المكان قبل ما تبدأ عشان ما تضيعش وقت في التغيير.","note":"Switch to an easier variation, same weight, no rest"},{"k":"rest_pause","en":"Rest-Pause","cat":"intensity","lvl":"Advanced","goal":"Hypertrophy / Strength","grp":0,"ar":"جولة لقرب الفشل ثم راحة قصيرة جدًا وتكمل بنفس الوزن لتكرارات إضافية.","how":["اعمل الجولة لقرب الفشل بتكنيك سليم.","ارتاح 10–20 ثانية والوزن ثابت.","اعمل تكرارات إضافية لقرب الفشل، وكرر مرتين أو تلاتة."],"best":"التمارين الثابتة المسار (أجهزة، كابل، ليج بريس) وعضلات كبيرة.","ex":"Leg Press: 10 → rest 15s → 4 → rest 15s → 3","warn":"شديدة على الجهاز العصبي؛ مرة واحدة في الجلسة وللمستوى المتقدم.","note":"Rest 15s × 2–3 mini-sets, same weight"},{"k":"myo","en":"Myo-Reps","cat":"intensity","lvl":"Intermediate+","goal":"Hypertrophy","grp":0,"ar":"جولة تنشيط كبيرة، وبعدها جولات صغيرة بتكرارات قليلة وراحة 5 أنفاس — حجم عالي في وقت قصير.","how":["جولة التنشيط: 12–20 تكرار لقرب الفشل.","ارتاح حوالي 5 أنفاس عميقة (10–15 ثانية).","اعمل 3–5 تكرارات بنفس الوزن، وكرر لحد 3–5 مرات أو لما تقل التكرارات عن 3."],"best":"تمارين العزل وتمارين الكابل والأجهزة لما الوقت ضيق.","ex":"Cable Curl: 15 + 4 × (3–5 reps, 5 breaths)","warn":"اختار تمرين بتكنيك ثابت؛ مش مناسبة للتمارين المركبة الثقيلة.","note":"Activation set + 3–5 mini-sets (5 breaths rest)"},{"k":"forced","en":"Forced Reps","cat":"intensity","lvl":"Advanced","goal":"Hypertrophy","grp":0,"ar":"شريك يساعدك بخفة في آخر 1–3 تكرارات بعد ما توصل للفشل.","how":["اوصل للفشل في التكرارات العادية.","الشريك يساعد بأقل قوة ممكنة عشان تكمل 1–3 تكرارات.","النزول (السالب) تتحكم فيه بنفسك."],"best":"بنش وضغط الأجهزة مع شريك متمرس.","ex":"Machine Chest Press: failure + 2 assisted reps","warn":"للمتقدمين فقط ومع شريك واعي؛ ما تعملهاش في كل جلسة.","note":"Partner assists last 2–3 reps"},{"k":"partials","en":"Lengthened Partials","cat":"intensity","lvl":"Intermediate+","goal":"Hypertrophy","grp":0,"ar":"بعد الفشل في المدى الكامل بتكمل تكرارات جزئية في الجزء المُطال (قرب الإطالة) من الحركة.","how":["اعمل الجولة بالمدى الكامل لحد الفشل.","كمّل 5–8 تكرارات جزئية في النصف المُطال من الحركة.","اتحكم في الحركة وما تعتمدش على الارتداد."],"best":"تمارين الأجهزة والعزل اللي فيها إطالة قوية (فلاي، كيرل مائل، ليج إكستنشن).","ex":"Incline Dumbbell Curl: to failure + 6 bottom-half partials","warn":"اختار حمل تقدر تتحكم فيه عند الإطالة؛ ما تستخدمهاش مع ألم مفصلي.","note":"Finish with 5–8 partial reps in the stretched range"},{"k":"superset","en":"Superset (Antagonist)","cat":"grouping","lvl":"All levels","goal":"Time-efficiency / Hypertrophy","grp":1,"ar":"تمرينين لعضلتين متقابلتين ورا بعض بدون راحة، وبعدها راحة بعد الزوج كله.","how":["اختار عضلتين متقابلتين (صدر/ظهر، باي/تراي، فخذ أمامي/خلفي).","اعمل التمرين الأول وبعده التاني على طول.","ارتاح 60–90 ثانية بعد الزوج وكرر."],"best":"توفير الوقت مع حجم تدريب كامل — مناسب لكل المستويات.","ex":"A1 Biceps Curl + A2 Triceps Pushdown","warn":"رتّب الأجهزة قريبة من بعض؛ في الزحمة ممكن تضيع ميزة الوقت.","note":"A1→A2 no rest, then rest 60–90s"},{"k":"compound_set","en":"Compound Set","cat":"grouping","lvl":"Intermediate+","goal":"Hypertrophy","grp":1,"ar":"تمرينين لنفس العضلة ورا بعض بدون راحة.","how":["اختار تمرينين لنفس العضلة بزاويتين مختلفتين.","اعمل التاني فورًا بعد الأول.","ارتاح 90–120 ثانية بعد الزوج."],"best":"تركيز حجم عالي على عضلة واحدة (باي، تراي، أكتاف، صدر).","ex":"A1 Barbell Curl + A2 Hammer Curl","warn":"إجهاد موضعي كبير؛ قلل الوزن مقارنة بالجولات العادية.","note":"Same muscle back-to-back, rest after the pair"},{"k":"preexhaust","en":"Pre-Exhaust","cat":"grouping","lvl":"Intermediate+","goal":"Hypertrophy","grp":1,"ar":"تمرين عزل الأول لإجهاد العضلة، وبعده مباشرة تمرين مركّب لنفس العضلة.","how":["ابدأ بتمرين عزل لحد قرب الفشل.","انتقل فورًا للتمرين المركّب.","قلّل وزن المركّب عن المعتاد."],"best":"لما عضلة صغيرة بتخلّص قبل الكبيرة في التمرين المركّب (مثلًا التراي قبل الصدر).","ex":"A1 Pec Deck Fly → A2 Chest Press Machine","warn":"الوزن في المركّب هيقل — ده طبيعي ومقصود.","note":"Isolation first, then compound, no rest"},{"k":"postexhaust","en":"Post-Exhaust","cat":"grouping","lvl":"Intermediate+","goal":"Hypertrophy","grp":1,"ar":"تمرين مركّب أولًا بوزن ثقيل وبعده مباشرة تمرين عزل لنفس العضلة.","how":["ابدأ بالتمرين المركّب بوزن ثقيل.","انتقل فورًا لتمرين عزل لنفس العضلة.","ارتاح بعد الزوج."],"best":"إنهاء العضلة بعد التمرين الثقيل.","ex":"A1 Leg Press → A2 Leg Extension","warn":"قلّل وزن العزل؛ العضلة بتكون متعبة.","note":"Compound first, isolation right after"},{"k":"triset","en":"Tri-Set","cat":"grouping","lvl":"Intermediate+","goal":"Hypertrophy / Conditioning","grp":1,"ar":"تلات تمارين ورا بعض بدون راحة (لنفس العضلة أو لعضلات مختلفة).","how":["اختار 3 تمارين متناسقة.","اعملهم ورا بعض بدون راحة.","ارتاح 90–120 ثانية بعد الثلاثة وكرر 2–3 مرات."],"best":"حجم تدريب عالي في وقت قصير، أو لإنهاء عضلة في آخر الجلسة.","ex":"A1 Incline DB Press + A2 Flat Fly + A3 Push-Up","warn":"قلل الأوزان عن المعتاد، وخلي التكنيك أولوية.","note":"3 exercises, no rest, then rest 90–120s"},{"k":"giant","en":"Giant Set","cat":"grouping","lvl":"Advanced","goal":"Hypertrophy / Conditioning","grp":1,"ar":"أربع تمارين أو أكتر لنفس العضلة ورا بعض بدون راحة.","how":["اختار 4–5 تمارين لنفس العضلة بزوايا مختلفة.","اعملهم ورا بعض بدون راحة.","ارتاح 2–3 دقايق وكرر مرة أو مرتين."],"best":"تشطيب عضلة في آخر الجلسة (أكتاف، ذراعين، أرجل).","ex":"Shoulders: Press → Lateral Raise → Front Raise → Reverse Fly","warn":"مجهودة جدًا؛ استخدم أوزان خفيفة نسبيًا وجلسة واحدة أسبوعيًا للعضلة.","note":"4+ exercises, no rest, rest 2–3 min after the round"},{"k":"circuit","en":"Circuit","cat":"grouping","lvl":"All levels","goal":"Conditioning / Fat loss","grp":1,"ar":"سلسلة من 5–8 تمارين تلف عليها بالتناوب بين عضلات مختلفة براحة قصيرة.","how":["اختار 5–8 تمارين لعضلات مختلفة.","اعمل كل تمرين 30–45 ثانية أو 12–15 تكرار.","ارتاح 15–30 ثانية بين التمارين و2 دقيقة بين الدورات (2–4 دورات)."],"best":"اللياقة العامة وحرق السعرات أو لما الوقت ضيق جدًا.","ex":"Squat → Push-Up → Row → Plank (3 rounds)","warn":"مش الأنسب لبناء القوة القصوى؛ اختار أوزان خفيفة ومتوسطة.","note":"5–8 stations, 15–30s between, 2 min between rounds"},{"k":"slow_neg","en":"Slow Negatives (Eccentric)","cat":"tempo","lvl":"All levels","goal":"Hypertrophy","grp":0,"ar":"النزول (السالب) بطيء ومتحكم فيه 3–5 ثواني بدل ما تنزل بسرعة.","how":["اعمل الصعود بشكل عادي.","انزل في 3–5 ثواني بتحكم كامل.","اختار وزن أخف شوية عن المعتاد."],"best":"تمارين الأجهزة والدمبل والكيرل والسحب.","ex":"Tempo 4-0-1-0 (4s down, 1s up)","warn":"بيزوّد الألم العضلي المتأخر؛ ادخلها تدريجيًا.","note":"Tempo 4-0-1-0 (4s lowering)"},{"k":"pause","en":"Pause Reps","cat":"tempo","lvl":"All levels","goal":"Strength / Hypertrophy","grp":0,"ar":"وقفة ثانية إلى 3 ثواني عند أصعب نقطة في الحركة من غير ارتداد.","how":["انزل بتحكم لنقطة الأصعب (غالبًا أسفل الحركة).","وقّف 1–3 ثواني مع الحفاظ على الشد.","اطلع بقوة ومن غير ارتداد."],"best":"بنش، سكوات، سحب، وتمارين الأجهزة.","ex":"Bench Press: 3 × 6, 2s pause on the chest","warn":"قلّل الوزن شوية عن الجولات العادية.","note":"2s pause at the hardest point"},{"k":"twentyone","en":"21s","cat":"tempo","lvl":"Intermediate","goal":"Hypertrophy","grp":0,"ar":"سبع تكرارات للنصف السفلي + سبع للنصف العلوي + سبع كاملة، من غير راحة.","how":["7 تكرارات من البداية لنص الحركة.","7 تكرارات من نص الحركة للنهاية.","7 تكرارات بالمدى الكامل — 21 تكرار متواصلة."],"best":"الباي (Curl) أو أي تمرين عزل بسيط.","ex":"Barbell Curl: 7 bottom-half + 7 top-half + 7 full","warn":"استخدم حوالي 50–60% من وزن الكيرل المعتاد.","note":"7 lower-half + 7 upper-half + 7 full reps"}];
const TRAINING_METHODS_BY=Object.fromEntries(TRAINING_METHODS.map(m=>[m.k,m]));
window.TRAINING_METHODS=TRAINING_METHODS;window.TRAINING_METHODS_BY=TRAINING_METHODS_BY;
function cshMethodInfo(it){return (it&&it.method&&TRAINING_METHODS_BY[it.method])||null}
function cshMethodText(it){const m=cshMethodInfo(it);if(!m)return '';return (m.an||m.en)+(it.methodNote?' — '+it.methodNote:'')+(it.superset?' ['+it.superset+']':'')}
window.cshOnExercises(function(){try{const K='coachShshtawyPrograms',raw=localStorage.getItem(K);if(!raw)return;const all=JSON.parse(raw);if(!Array.isArray(all))return;
 const have=new Set(EXERCISES.map(e=>e.id));let changed=0,dropped=0;
 all.forEach(p=>{if(!p||!Array.isArray(p.items))return;const seen=new Set(),out=[];
  p.items.forEach(it=>{const id=Number(it.id!==undefined?it.id:it.exerciseId);
   if(!have.has(id)){const to=EX_REPLACED[id];if(to&&have.has(to)){it.id=to;changed++}}
   const key=(Number(it.day)||0)+':'+Number(it.id);if(seen.has(key)){dropped++;return}seen.add(key);out.push(it)});
  p.items=out});
 if(changed||dropped){localStorage.setItem(K,JSON.stringify(all));window.__exMigrated={changed,dropped}}}catch(e){}});
const SECTIONS=["الصدر / Chest", "الظهر / Back", "الأكتاف / Shoulders", "الباي (العضلة ذات الرأسين) / Biceps", "التراي (العضلة ثلاثية الرؤوس) / Triceps", "الساعد / Forearms", "البطن والكور / Abs & Core", "الفخذ الأمامي / Quadriceps", "الفخذ الخلفي / Hamstrings", "الأرداف (الجلوتس) / Glutes", "الفخذ الداخلي والخارجي / Inner & Outer Thigh", "السمانة والساق / Calves & Shin", "الرقبة / Neck", "الجسم الكامل والقوة / Full Body & Power", "إطالات الجزء العلوي / Upper Body Stretching", "إطالات الجزء السفلي / Lower Body Stretching"];
const MUSCLE_MAPS={"0":"./assets/muscle/0.webp","1":"./assets/muscle/1.webp","2":"./assets/muscle/2.webp","3":"./assets/muscle/3.webp","4":"./assets/muscle/4.webp","5":"./assets/muscle/5.webp","6":"./assets/muscle/6.webp","7":"./assets/muscle/7.webp","8":"./assets/muscle/8.webp","9":"./assets/muscle/9.webp","10":"./assets/muscle/10.webp","11":"./assets/muscle/11.webp","12":"./assets/muscle/12.webp","13":"./assets/muscle/13.webp","14":"./assets/muscle/14.webp","15":"./assets/muscle/15.webp"};

let chosenMuscles=new Set(), currentItems=[];
const $=id=>document.getElementById(id);
function clean(s){return (s||'').replace(/\s+/g,' ').trim()}
/* بحث التمارين: بنطبّع العربي (همزات/تاء مربوطة/تشكيل) وبنوحّد كتابة الأجهزة
   (كيبل = كابل) وبنطابق كل كلمة في البحث لوحدها، عشان «رفرفة أمامي كيبل» توصل
   لـ«رفرفة أمامي كابل» مهما كتبها المستخدم. */
function cshNormAr(v){
 return String(v==null?'':v).toLowerCase()
  .replace(/[\u064B-\u0652\u0640\u0670]/g,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ک/g,'ك')
  .replace(/كيبل/g,'كابل').replace(/دمبلز/g,'دمبل').replace(/\s+/g,' ').trim();
}
function cshExHay(e){
 if(!e)return '';
 var t=[e.ar,e.en,e.eg,e.alias,e.section,e.region,e.primary,e.secondary,e.equipment,e.school];
 if(Array.isArray(e.equip))t.push(e.equip.join(' '));
 return cshNormAr(t.join(' '));
}
function cshExMatch(e,q){
 if(!q)return true;
 var hay=cshExHay(e),parts=cshNormAr(q).split(' ').filter(Boolean);
 for(var i=0;i<parts.length;i++){if(hay.indexOf(parts[i])<0)return false}
 return true;
}
/* أسماء العضلات في المصمم تتعرض عربي بس: بنشيل أي جزء إنجليزي أو قوس فيه لاتيني،
   حتى لو الاسم جاي من مصدر قديم مكتوب فيه الاتنين. أسماء التمارين نفسها مش بتتغير. */
function arOnlyMuscle(v){
 var t=clean(v==null?'':String(v));
 t=t.replace(/\s*\/\s*[^/]*[A-Za-z][^/]*$/,'');
 t=t.replace(/\s*\([^)]*[A-Za-z][^)]*\)/g,'');
 t=t.replace(/[A-Za-z][A-Za-z&.\-\s]*$/,'');
 return t.trim()||clean(String(v==null?'':String(v))).split('/')[0].trim();
}
function sectionName(s){return arOnlyMuscle(s)}
function go(page){try{window.__cshPage=page}catch(e){};{const h=document.getElementById('homeHero');if(h)h.classList.toggle('hidden',page!=='home')}document.querySelectorAll('main>section').forEach(x=>x.classList.add('hidden'));if(page==='home'&&typeof renderHomeDashboard==='function')setTimeout(renderHomeDashboard,0);$('page-'+page).classList.remove('hidden');document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(page==='builder')renderGoalGuide();if(page==='home')renderHomeDashboard();if(page==='library')renderExercises();if(page==='builder'){renderMuscleChoices();renderBuilderChoices();renderProgramItems()}if(page==='saved')renderSaved();window.scrollTo({top:0,behavior:'auto'})}
/* رسايل التطبيق كلها من المكان الواحد (assets/csh-msg-v1.js):
   العادية فوق الشاشة 3 ثواني، والتحذير بيفضل بإطار أحمر وزر إغلاق. */
function toast(msg){try{if(window.cshMsg)return window.cshMsg(msg)}catch(e){}$('toast').textContent=msg;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),2300)}
function countBySection(){return SECTIONS.map(s=>({s,n:EXERCISES.filter(e=>e.section===s).length}))}
function init(){ $('exerciseCount').textContent=EXERCISES.length;let equipmentOptions=[...new Set(EXERCISES.map(e=>e.equipment).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));if($('filterEquipment'))$('filterEquipment').insertAdjacentHTML('beforeend',equipmentOptions.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join(''));$('sectionCount').textContent=SECTIONS.length;$('savedCount').textContent=loadPrograms().length;let opts=SECTIONS.map(s=>`<option value="${esc(s)}">${esc(sectionName(s))}</option>`).join('');$('filterSection').insertAdjacentHTML('beforeend',opts);if($('homeSections'))$('homeSections').innerHTML=countBySection().map(o=>`<article class="tile"><div><h3>${esc(sectionName(o.s))}</h3><p>${esc(o.s)}</p></div><div class="count">${o.n} تمرين <button class="btn" style="float:left;padding:5px 9px" onclick="openSection('${esc(o.s)}')">افتح القسم ←</button></div></article>`).join('');renderMuscleChoices()}
function openSection(s){go('library');$('filterSection').value=s;renderExercises()}
/* اسم التمرين: العربي فوق والإنجليزي تحته بخط صغير — في كل مكان في التطبيق.
   الاسم العربي بيتخزن في alias (وبعض التمارين ar فيه عربي أصلاً). */
function cshExAr(e){if(!e)return '';var a=e.alias||'';if(!a&&e.ar&&/[\u0600-\u06FF]/.test(e.ar))a=e.ar;return a||e.ar||e.en||''}
function cshExEn(e){if(!e)return '';var en=e.en||'';if(!en)return '';return en}
function cshExTitle(e){var ar=cshExAr(e),en=cshExEn(e);var h='<span class="exAr">'+esc(ar)+'</span>';if(en&&en!==ar)h+='<small class="exEn">'+esc(en)+'</small>';return h}
try{if(!document.getElementById('cshExNameCss')){var st=document.createElement('style');st.id='cshExNameCss';
st.textContent='.exAr{display:block;font-weight:800;line-height:1.35}.exEn{display:block;font-size:11px;font-weight:400;opacity:.7;margin-top:1px;letter-spacing:0}'
+'.exc .exc-body h3{font-weight:800!important;font-size:15.5px!important;line-height:1.4}'
+'.exc .exc-body .csh-en{font-size:11px!important;font-weight:400!important;margin-top:2px}'
/* الوضع الفاتح: الكارت سطح فاتح والنص غامق. الوضع الغامق: زي الأصل (كارت غامق ونص فاتح). */
+'html[data-theme=light] .exc{background:#fffaf2!important;background-image:none!important}'
+'html[data-theme=light] .exc .exc-body h3{color:#3b2108!important}'
+'html[data-theme=light] .exc .exc-body .csh-en{color:rgba(59,33,8,.62)!important}'
+'html[data-theme=light] .exc .exc-body .muted,html[data-theme=light] .exc .exc-body small{color:#6b4a24!important}'
+'html:not([data-theme=light]) .exc .exc-body h3{color:#fff8ec!important}'
+'html:not([data-theme=light]) .exc .exc-body .csh-en{color:rgba(255,255,255,.62)!important}';
document.head.appendChild(st)}}catch(e){}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function muscleMapIndex(e){let n=sectionName(e.section);if(n.includes('الصدر'))return 0;if(n.includes('الظهر'))return 1;if(n.includes('الأكتاف'))return 2;if(n.includes('الباي'))return 3;if(n.includes('التراي'))return 4;if(n.includes('الساعد'))return 5;if(n.includes('البطن'))return 6;if(n.includes('الأمامي'))return 7;if(n.includes('الخلفي'))return 8;if(n.includes('الأرداف'))return 9;if(n.includes('الداخلي'))return 10;if(n.includes('السمانة'))return 12;if(n.includes('الرقبة'))return 13;if(n.includes('الجسم'))return 14;return 15}
function muscleMap(e){return MUSCLE_MAPS[String(muscleMapIndex(e))]||MUSCLE_MAPS['14']}
const EXERCISE_FAVORITES_KEY='csh_exercise_favorites_v1';
function getExerciseFavorites(){try{return JSON.parse(localStorage.getItem(EXERCISE_FAVORITES_KEY)||'[]')}catch(e){return []}}
function toggleExerciseFavorite(id){let a=getExerciseFavorites();a=a.includes(id)?a.filter(x=>x!==id):[...a,id];localStorage.setItem(EXERCISE_FAVORITES_KEY,JSON.stringify(a));renderExercises();toast(a.includes(id)?'تمت إضافة التمرين للمفضلة':'تمت إزالة التمرين من المفضلة')}
function exerciseAlternatives(e){let matches=EXERCISES.filter(x=>x.id!==e.id&&((e.primary&&x.primary===e.primary)||(e.region&&x.region===e.region))).slice(0,4);return matches.length?`<div class="cw-alternatives">${matches.map(x=>`<button type="button" onclick="go('builder');addExercise(${Number(x.id)})" title="إضافة البديل للبرنامج">${esc(x.ar||x.en)} +</button>`).join('')}</div>`:'<p class="muted">لا يوجد بديل مسجل لنفس المنطقة حاليًا.</p>'}
/* مكان التمرين: بيت لو البيانات فيها home، وغير كده جيم. الفلتر [الكل/جيم/بيت]
   بيستخدم الدالة دي في المكتبة وفي مصمم البرامج. */
function cshExPlace(e){var l=e&&e.loc;return (l&&l.indexOf&&l.indexOf('home')>=0)?'home':'gym'}
window.cshExPlace=cshExPlace;
function renderExercises(){
 let q=clean($('search').value).toLowerCase(),s=$('filterSection').value,school=$('filterSchool').value,region=$('filterRegion')?.value||'';
 let equipment=$('filterEquipment')?.value||'',onlyFav=$('filterFavorites')?.value==='fav',favorites=getExerciseFavorites();
 let place=window.CSH_PLACE||'';
 let list=EXERCISES.filter(e=>(!window.CSH_FIT||window.CSH_isFit(e))&&(!s||e.section===s)&&(!school||clean(e.school)===school)&&(!equipment||e.equipment===equipment)&&(!onlyFav||favorites.includes(e.id))&&(!region||e.region===region||(window.CSH_HEAD&&window.CSH_HEAD[String(e.id)]===region))&&(!place||cshExPlace(e)===place)&&cshExMatch(e,q));
 $('resultCount').textContent=`عرض ${list.length} من ${EXERCISES.length} تمرين • المفضلة: ${favorites.length}`;
 $('exerciseList').innerHTML=list.slice(0,40).map(e=>{let fav=favorites.includes(e.id);const still=window.CSH_STILL&&CSH_STILL.local(e.id)?CSH_STILL.src(e.id,'start'):'';return `<article class="exercise-card">${(window.CSH_REAL_VIDEOS?.[e.id]?.poster||still)?`<div><img class="exercise-visual" loading="lazy" decoding="async" src="${window.CSH_REAL_VIDEOS?.[e.id]?.poster||still}" alt="صورة التمرين – ${esc(e.ar)}"><div class="exercise-visual-label">صورة التمرين</div></div>`:''}<div style="min-width:0"><h3>${cshExTitle(e)}</h3>${window.CSH_BADGES?window.CSH_BADGES(e):''}<small>${e.eg?esc(e.eg)+' • ':''}${esc(sectionName(e.section))} • ${esc(e.primary)}</small><div><span class="tag">${esc(e.school)}</span><span class="tag">${esc(e.equipment)}</span></div><div id="detail-${e.id}" class="detail hidden"><div class="csh-library-video" style="margin:12px 0">${window.CSH_REAL_VIDEOS&&window.CSH_REAL_VIDEOS[String(e.id)]?`<video controls playsinline preload="none" loop style="display:block;width:100%;max-width:560px;border-radius:12px;background:#000" poster="${window.CSH_REAL_VIDEOS[String(e.id)].poster||''}" src="${window.CSH_REAL_VIDEOS[String(e.id)].url}"></video><small class="muted">فيديو أداء حقيقي — ${esc(window.CSH_REAL_VIDEOS[String(e.id)].name||e.en)}</small>`:window.CSH_GIFD&&window.CSH_GIFD[String(e.id)]?`<img loading="lazy" width="300" src="${window.CSH_GIFD[String(e.id)]}" alt="عرض حركة التمرين">`:`<div class="empty">لا يوجد فيديو مطابق متاح حاليًا.</div>`}</div><h4>العضلات المساعدة</h4><p>${esc(e.secondary)}</p><h4>بدائل مناسبة لنفس العضلة</h4>${exerciseAlternatives(e)}<h4>وضع البداية</h4><p>${esc(e.setup)}</p><h4>طريقة الأداء</h4><p>${esc(e.execution)}</p><h4>التنفس</h4><p>${esc(e.breathing)}</p><h4>مدى الحركة</h4><p>${esc(e.rom)}</p><h4>الأخطاء الشائعة</h4><p>${esc(e.mistakes)}</p><h4>الأمان وملاحظات الكوتش</h4><p>${esc(e.safety)} ${esc(e.notes)}</p></div><div class="exercise-actions"><button class="btn" onclick="toggleDetail(${e.id},this)">تفاصيل الأداء</button><button class="favorite-btn ${fav?'is-favorite':''}" onclick="toggleExerciseFavorite(${e.id})">${fav?'★ محفوظ بالمفضلة':'☆ أضف للمفضلة'}</button><button class="btn" onclick="go('builder');addExercise(${e.id})">＋ أضف لبرنامج</button></div></div></article>`}).join('')+(list.length>40?'<div class="empty">تم عرض أول 40 نتيجة. ضيّق البحث لعرض نتائج أدق.</div>':'')||'<div class="empty">لا توجد تمارين مطابقة للفلاتر الحالية.</div>';
}

// Legacy coach-only motion renderer removed; coach exercise media uses the same real-video and GIF maps as trainee.
function toggleDetail(id,b){let el=$('detail-'+id);el.classList.toggle('hidden');b.textContent=el.classList.contains('hidden')?'التفاصيل':'إخفاء'}
function renderMuscleChoices(){let arr=countBySection();$('muscleChoices').innerHTML=arr.map(o=>`<label class="muscle"><input type="checkbox" value="${esc(o.s)}" ${chosenMuscles.has(o.s)?'checked':''} onchange="toggleMuscle(this)">${esc(sectionName(o.s))}</label>`).join('')}
function toggleMuscle(el){if(el.checked)chosenMuscles.add(el.value);else chosenMuscles.delete(el.value);renderBuilderChoices()}
function renderBuilderChoices(){let q=clean($('builderSearch').value).toLowerCase();let place=window.CSH_PLACE||'';let list=EXERCISES.filter(e=>(window.CSH_FIT?window.CSH_isFit(e):chosenMuscles.size===0||chosenMuscles.has(e.section))&&(!place||cshExPlace(e)===place)&&cshExMatch(e,q));$('builderChoices').innerHTML=list.slice(0,100).map(e=>`<article class="builder-choice">${window.CSH_REAL_VIDEOS?.[e.id]?.poster?`<img src="${window.CSH_REAL_VIDEOS[e.id].poster}" alt="صورة التمرين">`:''}<div><strong>${esc(e.eg||e.en)}</strong><small class="muted" style="display:block">${esc(e.en)} • ${esc((window.CSH_CAT_LABEL||{})[cshExCat(e)]||"")}</small></div><button class="btn" onclick="addExercise(${e.id})">+ أضف</button></article>`).join('')||'<div class="empty">حدد عضلة واحدة على الأقل لعرض التمارين، أو جرّب بحثًا مختلفًا.</div>';}

function addExercise(id){let e=EXERCISES.find(x=>x.id===id);if(!e)return;if(currentItems.some(x=>x.id===id)){toast('التمرين موجود بالفعل');return}currentItems.push({id:e.id,sets:3,reps:'8–12',rest:'90–120 ث',load:'حسب القدرة',notes:''});renderProgramItems();toast('تمت إضافة التمرين')}
function removeExercise(id){currentItems=currentItems.filter(x=>x.id!==id);renderProgramItems()}
function updateItem(id,key,val){let x=currentItems.find(x=>x.id===id);if(x)x[key]=val}
/* تصنيف التمارين لأقسام المكتبة: إطالة / تسخين / كارديو / حديد / عام.
   القاعدة مبنية على القسم المسجّل في الداتا وكلمات واضحة في الاسم — أي حاجة مش واضحة
   بتروح «عام» من غير تخمين. */
var CSH_MUSCLE_SECTIONS=['الظهر / Back','الصدر / Chest','الأكتاف / Shoulders','البطن والكور / Abs & Core','الفخذ الأمامي / Quadriceps','الباي (العضلة ذات الرأسين) / Biceps','التراي (العضلة ثلاثية الرؤوس) / Triceps','الأرداف (الجلوتس) / Glutes','الساعد / Forearms','الفخذ الخلفي / Hamstrings','السمانة والساق / Calves & Shin','الفخذ الداخلي والخارجي / Inner & Outer Thigh','الرقبة / Neck'];
var CSH_CARDIO_RE=/treadmill|stationary bike|elliptical|rowing machine|stair|running|jump rope|jumping jack|high knees|shadow box|skier|cycle|مشاية|عجلة ثابتة|أوربتراك|جهاز التجديف|جهاز السلم|جري|جمبنج|نطة|حبل|ملاكمة/i;
var CSH_WARMUP_RE=/warm.?up|cat.?cow|inchworm|bear crawl|world.s greatest|arm circle|leg swing|hip open|تسخين|تحضير|تحريك|دودة|مشية الدب|إطالة الجسم الشاملة/i;
function cshExCat(e){
 try{
  if(!e)return 'general';
  var sec=String(e.section||''),name=String(e.en||'')+' '+String(e.eg||'')+' '+String(e.alias||'');
  if(/إطالات|stretching/i.test(sec))return 'stretch';
  if(CSH_WARMUP_RE.test(name))return 'warmup';
  if(CSH_CARDIO_RE.test(name))return 'cardio';
  if(CSH_MUSCLE_SECTIONS.indexOf(sec)>=0)return 'strength';
  return 'general';
 }catch(err){return 'general'}
}
window.cshExCat=cshExCat;
window.CSH_CAT_LABEL={all:'كل التمارين',strength:'حديد وقوة',stretch:'إطالة',warmup:'تسخين',cardio:'كارديو',general:'عام'};
function cshExById(id){var e=EXERCISES.find(function(x){return String(x.id)===String(id)});if(!e){var M=window.CSH_MERGED_IDS||{};if(M[String(id)])e=EXERCISES.find(function(x){return String(x.id)===String(M[String(id)])})}if(!e){var A=window.CSH_ARCHIVED||{};if(A[String(id)])e=A[String(id)]}return e||null}
function renderProgramItems(){ $('programItemsCount').textContent=currentItems.length+' تمارين';if(!currentItems.length){$('programItems').innerHTML='<div class="empty">اختار عضلة ثم أضف التمارين للبرنامج.</div>';return}$('programItems').innerHTML=currentItems.map(x=>{let e=cshExById(x.id);return `<article class="program-item"><div class="program-item-top"><div><h4>${cshExTitle(e)}</h4></div><button class="btn danger" onclick="removeExercise(${cshIdArg(x.id)})">حذف</button></div><div class="program-fields"><div class="field"><label>الجولات</label><input type="number" min="1" max="20" value="${esc(x.sets)}" onchange="updateItem(${x.id},'sets',this.value)"></div><div class="field"><label>التكرارات</label><input value="${esc(x.reps)}" onchange="updateItem(${x.id},'reps',this.value)"></div><div class="field"><label>الراحة</label><input value="${esc(x.rest)}" onchange="updateItem(${x.id},'rest',this.value)"></div><div class="field"><label>الحمل</label><input value="${esc(x.load)}" onchange="updateItem(${x.id},'load',this.value)"></div></div><div class="field" style="margin-top:8px"><label>ملاحظة للتمرين</label><input value="${esc(x.notes)}" placeholder="اختياري" onchange="updateItem(${x.id},'notes',this.value)"></div></article>`}).join('')}
/* شواهد الحذف: الحذف بيسجّل معرّف البرنامج هنا الأول (كتابة صغيرة بتنجح دايمًا)،
   وأي قايمة بتتقرا من loadPrograms بتستثنيه. كده الحذف بينجح حتى لو كتابة
   القايمة الكبيرة فشلت (مساحة الجهاز مليانة) أو حصل أي خطأ في التخزين. */
var CSH_DEL_KEY='csh_deleted_programs_v1',CSH_DEL_TTL=90*864e5;
function cshDeadMap(){
 try{
  var m=JSON.parse(localStorage.getItem(CSH_DEL_KEY)||'{}'),now=Date.now(),out={},changed=false;
  if(!m||typeof m!=='object')return {};
  for(var k in m){if(!Object.prototype.hasOwnProperty.call(m,k))continue;
   if(now-Number(m[k]||0)<CSH_DEL_TTL)out[k]=m[k];else changed=true}
  if(changed){try{localStorage.setItem(CSH_DEL_KEY,JSON.stringify(out))}catch(e){}}
  return out;
 }catch(e){return {}}
}
function cshMarkDeleted(id){
 var ok=false;
 try{
  var m=cshDeadMap();m[String(id)]=Date.now();
  localStorage.setItem(CSH_DEL_KEY,JSON.stringify(m));
  ok=true;
 }catch(e){ok=false}
 /* شاهد السحابة كمان — عشان لو النت رجع قبل ما موديول السحابة يشتغل، البرنامج مايرجعش */
 try{
  var c=JSON.parse(localStorage.getItem('csh_prog_del_v1')||'{}');
  if(!c||typeof c!=='object')c={};
  c[String(id)]=Date.now();
  localStorage.setItem('csh_prog_del_v1',JSON.stringify(c));
  ok=true;
 }catch(e){}
 return ok;
}
function cshUnmarkDeleted(id){
 try{var m=cshDeadMap();if(m[String(id)]){delete m[String(id)];localStorage.setItem(CSH_DEL_KEY,JSON.stringify(m))}}catch(e){}
 try{var c=JSON.parse(localStorage.getItem('csh_prog_del_v1')||'{}');if(c&&c[String(id)]){delete c[String(id)];localStorage.setItem('csh_prog_del_v1',JSON.stringify(c))}}catch(e){}
}
/* ===== تنضيف التكرار: نسخة احتياطية الأول، وبعدين نسخة واحدة لكل برنامج ===== */
/* مفتاح التكرار: نفس الاسم + نفس المتدرب + نفس التمارين = مكرر، مهما اختلف التاريخ
   أو الهدف أو المستوى أو كانت التكرارات/الجولات متعدّلة شوية. */
function cshProgNameKey(n){
 return String(n==null?'':n).toLowerCase()
  .replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660)})
  .replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
}
function cshProgItemsKey(p){
 try{
  var ids=(p.items||[]).map(function(x){return String((x&&(x.id!=null?x.id:x.exerciseId))||'')}).filter(Boolean);
  return ids.slice().sort().join(',');
 }catch(e){return ''}
}
function cshProgSig(p){
 try{
  var nm=cshProgNameKey(p.name);
  /* من غير اسم مفيش مطابقة — عشان مانمسحش برامج مختلفة بالغلط */
  if(!nm)return 'id:'+String(p.id||Math.random());
  return [nm,String(p.clientId||''),cshProgItemsKey(p)].join('#');
 }catch(e){return 'id:'+String(Math.random())}
}
/* نفس الاسم + نفس المتدرب + نفس التمارين تقريبًا = مكرر.
   «تقريبًا» = 80٪ على الأقل من التمارين مشتركة، عشان التعديل البسيط في تمرين
   أو ترتيب مختلف مايخليش نسختين من نفس البرنامج يفضلوا في القايمة. */
function cshProgBaseKey(p){
 var nm=cshProgNameKey(p&&p.name);
 return nm?(nm+'#'+String((p&&p.clientId)||'')):'';
}
function cshProgItemSet(p){
 var o={};try{(p.items||[]).forEach(function(x){var k=String((x&&(x.id!=null?x.id:x.exerciseId))||'');if(k)o[k]=1})}catch(e){}
 return o;
}
function cshProgSame(a,b){
 /* نفس الاسم ونفس المتدرب ونفس تاريخ الإنشاء = نسخة مكررة حتى لو التمارين اتعدلت */
 try{
  var ca=String((a&&a.created)||'').trim(),cb=String((b&&b.created)||'').trim();
  if(ca&&cb&&cshProgNameKey(ca)===cshProgNameKey(cb))return true;
 }catch(e){}
 var A=cshProgItemSet(a),B=cshProgItemSet(b),ka=Object.keys(A),kb=Object.keys(B);
 if(!ka.length||!kb.length)return !ka.length&&!kb.length;
 var inter=0;ka.forEach(function(k){if(B[k])inter++});
 var uni=ka.length+kb.length-inter;
 return uni>0&&(inter/uni)>=0.8;
}
/* الأفضل يفضل: اللي فيه تمارين أكتر، وبعده الأحدث تعديلًا/إنشاءً */
function cshProgScore(p){
 try{
  var items=(p.items||[]).length, up=Number(p.up||0);
  var t=Date.parse(String(p.updated||''))||0;
  return items*1e6+up+t;
 }catch(e){return 0}
}
function cshDedupePrograms(force){
 try{
  var raw=JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]');
  if(!Array.isArray(raw)||raw.length<2)return {before:raw.length,after:raw.length,removed:0};
  var byId={},bySig={},out=[],removed=0;
  raw.forEach(function(p){
   if(!p||typeof p!=='object'){out.push(p);return}
   var id=String(p.id),sig=cshProgSig(p);
   if(byId[id]){removed++;return}
   byId[id]=1;
   if(bySig[sig]!=null){
    /* مكرر مطابق: نسيب النسخة الأغنى (تمارين أكتر / أحدث) ونشيل التانية */
    var i=bySig[sig];
    if(cshProgScore(p)>cshProgScore(out[i])){out[i]=p}
    removed++;return;
   }
   /* مكرر «تقريبًا»: نفس الاسم ونفس المتدرب و80٪+ نفس التمارين */
   var base=cshProgBaseKey(p);
   if(base){
    for(var j=0;j<out.length;j++){
     if(!out[j]||cshProgBaseKey(out[j])!==base)continue;
     if(cshProgSame(out[j],p)){
      if(cshProgScore(p)>cshProgScore(out[j]))out[j]=p;
      removed++;return;
     }
    }
   }
   bySig[sig]=out.length;out.push(p);
  });
  if(!removed)return {before:raw.length,after:raw.length,removed:0};
  /* نسخة احتياطية كاملة قبل أي مسح */
  try{localStorage.setItem('csh_backup_before_dedupe_'+Date.now(),JSON.stringify(raw))}catch(e){}
  try{localStorage.setItem('coachShshtawyPrograms',JSON.stringify(out))}catch(e){return {before:raw.length,after:raw.length,removed:0,err:'quota'}}
  return {before:raw.length,after:out.length,removed:removed};
 }catch(e){return {before:0,after:0,removed:0,err:String(e&&e.name)}}
}
window.cshDedupePrograms=cshDedupePrograms;
/* تمرين اتشال كتكرار (736) — بنحوّل أي إشارة ليه في البرامج المحفوظة للنسخة الباقية (407)
   قبل أي عرض، بنسخة احتياطية كاملة، عشان مفيش برنامج يبقى فيه تمرين مكسور. */
function cshMigrateMergedIds(){
 try{
  var M=window.CSH_MERGED_IDS||{}; if(!Object.keys(M).length) return 0;
  var raw=JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]');
  if(!Array.isArray(raw)||!raw.length) return 0;
  var n=0;
  raw.forEach(function(p){
   (p&&p.items||[]).forEach(function(it){ if(it&&M[String(it.id)]){ it.id=M[String(it.id)]; n++ } });
  });
  if(!n) return 0;
  try{ localStorage.setItem('csh_backup_before_merge_'+Date.now(), JSON.stringify(raw)) }catch(e){}
  try{ localStorage.setItem('coachShshtawyPrograms', JSON.stringify(raw)) }catch(e){}
  return n;
 }catch(e){ return 0 }
}
try{ setTimeout(function(){ var n=cshMigrateMergedIds(); if(n){ try{ renderSaved() }catch(e){} } }, 1200) }catch(e){}

try{setTimeout(function(){var r=cshDedupePrograms();if(r&&r.removed){try{window.toast&&window.toast('اتشال '+r.removed+' برنامج مكرر — فيه نسخة احتياطية كاملة على الجهاز')}catch(e){}try{window.renderSaved&&window.renderSaved()}catch(e){}}},4000)}catch(e){}
function loadPrograms(){
 try{
  var all=JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]');
  if(!Array.isArray(all))return [];
  var dead=cshDeadMap(),cloud={};
  /* سحابة البرامج بتسجّل شواهد الحذف في مفتاح تاني (csh_prog_del_v1). لو برنامج اتشال
     من المسار القديم، شاهد السحابة لوحده هو اللي بيمنعه، فلازم القايمة تحترم الاتنين —
     وإلا البرنامج يرجع يظهر في القايمة وفي العداد. */
  try{cloud=JSON.parse(localStorage.getItem('csh_prog_del_v1')||'{}')||{}}catch(e){cloud={}}
  if(!Object.keys(dead).length&&!Object.keys(cloud).length)return all;
  return all.filter(function(p){return p&&!dead[String(p.id)]&&!cloud[String(p.id)]});
 }catch(e){return []}
}
/* معرّفات البرامج بتيجي نصية أحيانًا (زي test_tpl_src أو p_123) — لو حطيناها جوه onclick
   من غير علامات تنصيص، المتصفح يقراها اسم متغير ويطلع خطأ ويوقف الحذف. الدالة دي بتحوّط
   المعرّف في علامات تنصيص آمنة عشان أي زرار يشتغل مع أي نوع معرّف. */
function cshIdArg(v){
 var t=String(v==null?'':v);
 return "'"+t.replace(/\\/g,'\\\\').replace(/'/g,'\\u0027').replace(/</g,'\\u003c')+"'";
}
const GOAL_GUIDES={
'زيادة الكتلة العضلية':{desc:'الأولوية للتدرج في الأداء وحجم تدريبي قابل للاستشفاء مع تغذية تدعم بناء العضلات.',focus:'حجم تدريبي متدرج • قرب مناسب من الفشل • فائض طاقة معتدل عند الحاجة',track:'الأوزان والتكرارات • محيط العضلات • متوسط الوزن'},
'زيادة الوزن وبناء العضلات':{desc:'زيادة وزن تدريجية مع التركيز على اكتساب كتلة عضلية وتقليل الزيادة غير الضرورية في الدهون.',focus:'مقاومة منتظمة • فائض طاقة معتدل • نشاط هوائي مناسب',track:'متوسط الوزن الأسبوعي • محيط الخصر • تطور الأداء'},
'زيادة الوزن':{desc:'رفع متوسط السعرات تدريجيًا مع متابعة الوزن والقياسات والأداء، وتحديد ما إذا كانت الزيادة عضلية أم عامة.',focus:'تغذية كافية • مقاومة حسب المستوى • متابعة أسبوعية',track:'متوسط الوزن • الشهية • القياسات • القوة'},
'خسارة الوزن':{desc:'خفض الوزن تدريجيًا عبر عجز طاقة قابل للاستمرار مع الحفاظ على النشاط والكتلة العضلية قدر الإمكان.',focus:'مقاومة للحفاظ على العضلات • نشاط يومي • عجز معتدل',track:'متوسط الوزن الأسبوعي • محيط الخصر • الالتزام'},
'خسارة الدهون':{desc:'التركيز على تقليل الدهون مع الحفاظ على القوة والكتلة العضلية، وليس مجرد خفض رقم الميزان.',focus:'مقاومة منتظمة • نشاط هوائي • عجز طاقة معتدل',track:'محيط الخصر • متوسط الوزن • الأداء في التمارين'},
'التنشيف والمحافظة على العضلات':{desc:'مرحلة خفض دهون مع إعطاء أولوية للحفاظ على القوة والكتلة العضلية والاستشفاء.',focus:'الحفاظ على أوزان مناسبة • ضبط حجم التدريب • استشفاء جيد',track:'القوة • محيط الخصر • متوسط الوزن • جودة الاستشفاء'},
'إعادة تشكيل الجسم':{desc:'تحسين نسبة العضلات إلى الدهون؛ قد يتحسن شكل الجسم حتى مع تغير محدود في الوزن.',focus:'مقاومة متدرجة • تغذية متوازنة • صبر واستمرارية',track:'الصور والقياسات • محيط الخصر • الأداء • الوزن'},
'زيادة القوة القصوى':{desc:'تطوير القدرة على إنتاج قوة أعلى مع تنظيم الأحمال والتدرج وفترات الراحة والاستشفاء.',focus:'حركات أساسية • أحمال مرتفعة مناسبة • راحة أطول • تقنية ثابتة',track:'أفضل أداء • الحمل المستخدم • جودة التكرار'},
'القوة والتحمل':{desc:'الجمع بين تطوير القوة والقدرة على تكرار الجهد؛ يجب توزيع الأولويات داخل الأسبوع.',focus:'مقاومة متنوعة • تدرج في الحمل • تنظيم الإجهاد',track:'الأوزان • التكرارات • كثافة الحصة'},
'التحمل العضلي':{desc:'تحسين قدرة العضلات على تكرار الانقباضات والمحافظة على الأداء لفترة أطول.',focus:'مجموعات بتكرارات أعلى • راحة مناسبة • جودة الحركة',track:'التكرارات • الجولات • ثبات الأداء'},
'اللياقة العامة':{desc:'تحسين القوة والقدرة الهوائية والحركة والعادات النشطة بصورة متوازنة.',focus:'مقاومة لكامل الجسم • نشاط هوائي • حركة ومرونة',track:'الالتزام • اللياقة • القوة • النشاط الأسبوعي'},
'تحسين صحة القلب والتنفس':{desc:'بناء قاعدة هوائية تدريجية مع دعمها بتمارين المقاومة والحركة اليومية.',focus:'نشاط هوائي متدرج • مقاومة مساندة • زيادة تدريجية',track:'المدة • الشدة المدركة • الانتظام • التعافي'},
'الأداء الرياضي':{desc:'توجيه التدريب لمتطلبات الرياضة: القوة والسرعة والقدرة والتحمل والمهارات الخاصة.',focus:'تدريب خاص بالرياضة • قوة وقدرة • إدارة الأحمال والموسم',track:'اختبارات الأداء • السرعة • القفز/القدرة • الاستشفاء'},
'السرعة والقدرة الانفجارية':{desc:'تطوير إنتاج القوة بسرعة مع المحافظة على جودة التكرارات وتجنب تراكم التعب.',focus:'تكرارات قليلة عالية الجودة • راحة كافية • تمارين قدرة مناسبة',track:'سرعة الأداء • ارتفاع/مسافة القفز • جودة الحركة'},
'المرونة والحركة':{desc:'تحسين مدى الحركة والتحكم الحركي بما يناسب احتياج المتدرب دون ألم.',focus:'حركة نشطة • مرونة تدريجية • تحكم وثبات',track:'مدى الحركة • الراحة • سهولة أداء الأنشطة'},
'العودة التدريجية للنشاط':{desc:'استعادة الانتظام والقدرة التدريبية تدريجيًا بعد انقطاع، مع مراعاة الحالة الصحية وأي قيود طبية.',focus:'أحمال منخفضة أولًا • زيادة تدريجية • مراقبة الأعراض',track:'الاستجابة للحصة • الألم/الإجهاد • الانتظام'},
'المحافظة على الوزن والعضلات':{desc:'الحفاظ على مستوى اللياقة والكتلة العضلية والوزن ضمن نطاق مستقر قابل للاستمرار.',focus:'مقاومة منتظمة • نشاط متوازن • ضبط التغذية حسب النتائج',track:'متوسط الوزن • القوة • القياسات • الانتظام'}
};
function renderGoalGuide(){const el=$('goalGuide'),key=$('programGoal')?.value,g=GOAL_GUIDES[key];if(!el||!g)return;el.innerHTML=`<strong>توجيه الهدف: ${esc(key)}</strong><p>${esc(g.desc)}</p><div class="goal-meta"><span>التركيز: ${esc(g.focus)}</span><span>المتابعة: ${esc(g.track)}</span></div>`}
function saveProgram(){let name=clean($('programName').value);if(!name){toast('اكتب اسم البرنامج أولًا');$('programName').focus();return}if(!currentItems.length){toast('أضف تمرينًا واحدًا على الأقل');return}let all=loadPrograms(),id=editingProgramId||Date.now(),existing=all.find(x=>x.id===id),p={...(existing||{}),id,name,clientId:$('builderClient')?.value||'',goal:$('programGoal').value,level:$('programLevel').value,notes:$('programNotes').value,muscles:[...chosenMuscles],items:currentItems.map(x=>({...x})),created:existing?.created||new Date().toLocaleDateString('ar-EG-u-nu-latn'),updated:new Date().toLocaleDateString('ar-EG-u-nu-latn')};if(existing)all=all.map(x=>x.id===id?p:x);else all.unshift(p);localStorage.setItem('coachShshtawyPrograms',JSON.stringify(all));editingProgramId=id;$('savedCount').textContent=all.length;toast('تم حفظ البرنامج وربطه بالمتدرب على جهازك');try{renderSaved();renderClients()}catch(e){};}
/* البرامج الكبيرة بتتحول لمخزن المتصفح الداخلي، وقايمة «البرامج المحفوظة» بتترسم قبل ما التحويل يخلص
   فبتطلع فاضية. أول ما التحويل يخلص بنعيد رسمها. */
try{document.addEventListener('csh:store-hydrated',function(e){
  var k=e&&e.detail&&e.detail.key;
  if(!k||k==='coachShshtawyPrograms'){try{renderSaved()}catch(_){}}
});}catch(e){}
function renderSaved(){let all=loadPrograms();
 /* حماية العرض: نفس الاسم + نفس المتدرب + نفس التمارين مايتعرضوش مرتين أبدًا،
    حتى لو التنضيف في الخلفية لسه ما اشتغلش أو البرنامجين جايين من السحابة. */
 try{var seen={},bases=[],keep=[];all.forEach(p=>{var k=cshProgSig(p);if(seen[k])return;
   var base=cshProgBaseKey(p),dup=false;
   if(base){for(var i=0;i<bases.length;i++){if(bases[i].b===base&&cshProgSame(bases[i].p,p)){dup=true;break}}}
   if(dup)return;
   seen[k]=1;if(base)bases.push({b:base,p:p});keep.push(p)});all=keep}catch(e){}
 $('savedCount').textContent=all.length;$('savedPrograms').innerHTML=all.map(p=>{let cl=p.clientId?(loadClients().find(c=>String(c.id)===String(p.clientId))||null):null;let cn=cl?cl.name:(p.clientId?(p.clientName||'متدرب مش موجود في القايمة'):'');return `<article class="saveditem"><div><strong>${esc(p.name)}</strong><small>${cn?'المتدرب: '+esc(cn)+' • ':''}${esc(p.goal)} • ${esc(p.level)} • ${p.items.length} تمرين • ${esc(p.created)}</small></div><div class="actions"><button class="btn" onclick="loadProgram(${cshIdArg(p.id)})">فتح</button><button class="btn" onclick="cshCopyProgram(${cshIdArg(p.id)})">نسخ</button><button class="btn danger" onclick="deleteProgram(${cshIdArg(p.id)})">حذف</button></div></article>`}).join('')||'<div class="empty">لسه مفيش برامج محفوظة. ابدأ من صفحة تصميم البرامج.</div>'}
function loadProgram(id){let p=loadPrograms().find(x=>String(x.id)===String(id));if(!p){try{toast('البرنامج مش موجود في القايمة — اعمل تحديث للصفحة')}catch(e){}return}id=p.id;editingProgramId=id;$('programName').value=p.name;$('programGoal').value=({'تضخيم عضلي':'زيادة الكتلة العضلية','قوة':'زيادة القوة القصوى','تحمل عضلي':'التحمل العضلي','لياقة عامة':'اللياقة العامة'}[p.goal]||p.goal);$('programLevel').value=p.level;$('programNotes').value=p.notes||'';if($('builderClient'))$('builderClient').value=p.clientId||'';chosenMuscles=new Set(p.muscles||[]);currentItems=p.items.map(x=>({...x}));go('builder');renderGoalGuide();renderMuscleChoices();renderBuilderChoices();renderProgramItems();toast('تم فتح البرنامج للتعديل')}

/* ===== Local recycle bin and audit trail (30 days) ===== */
var CSH_TRASH_KEY='csh_recycle_bin_v1',CSH_AUDIT_KEY='csh_audit_v1',CSH_TRASH_TTL=30*864e5;
function cshReadList(key){try{var v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}}
function cshWriteList(key,v){localStorage.setItem(key,JSON.stringify(v))}
function cshPruneTrash(){var now=Date.now(),old=cshReadList(CSH_TRASH_KEY),live=old.filter(function(x){return x&&Number(x.deletedAt)>now-CSH_TRASH_TTL});if(live.length!==old.length){cshWriteList(CSH_TRASH_KEY,live);cshRecord('expire','item',null,'انتهاء مدة الاحتفاظ')}return live}
function cshRecord(action,entity,item,label){var rows=cshReadList(CSH_AUDIT_KEY);rows.unshift({id:'audit_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8),at:Date.now(),actor:'الكابتن',action:action,entity:entity,itemId:item&&item.id!=null?String(item.id):'',label:String(label||(item&&(item.name||item.exercise))||entity).slice(0,120)});try{cshWriteList(CSH_AUDIT_KEY,rows.slice(0,500));return true}catch(e){return false}}
function cshStageDelete(entity,key,item,quiet){if(!item)return false;var beforeTrash=localStorage.getItem(CSH_TRASH_KEY),beforeAudit=localStorage.getItem(CSH_AUDIT_KEY);try{var rows=cshPruneTrash();rows.unshift({id:'trash_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8),entity:entity,key:key,item:JSON.parse(JSON.stringify(item)),deletedAt:Date.now()});cshWriteList(CSH_TRASH_KEY,rows);if(!cshRecord('delete',entity,item,item.name||'عنصر'))throw new Error('audit-write');return true}catch(e){try{if(beforeTrash===null)localStorage.removeItem(CSH_TRASH_KEY);else localStorage.setItem(CSH_TRASH_KEY,beforeTrash);if(beforeAudit===null)localStorage.removeItem(CSH_AUDIT_KEY);else localStorage.setItem(CSH_AUDIT_KEY,beforeAudit)}catch(_){}if(!quiet)toast('تعذر حفظ نسخة الاسترجاع أو سجل التغيير. فضّي مساحة وخد نسخة احتياطية.');return false}}
function cshRestoreTrash(id){var rows=cshPruneTrash(),i=rows.findIndex(function(x){return x.id===id});if(i<0)return;var e=rows[i],key=e.entity==='trainee'?'csh_clients_v1':e.entity==='program'?'coachShshtawyPrograms':'';if(!key||e.key!==key){toast('نوع العنصر غير معروف، وما اتحذفش من السلة');return}try{var list=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(list))list=[];if(list.some(function(x){return String(x.id)===String(e.item.id)})){toast('فيه عنصر بنفس المعرّف بالفعل؛ السلة فضلت زي ما هي');return}list.unshift(e.item);localStorage.setItem(key,JSON.stringify(list));if(e.entity==='trainee'&&window.CSHClientsCloud&&window.CSHClientsCloud.unbury){try{window.CSHClientsCloud.unbury(e.item.id,e.item)}catch(_u){}}rows.splice(i,1);cshWriteList(CSH_TRASH_KEY,rows);cshRecord('restore',e.entity,e.item,e.item.name||'عنصر');if(e.entity==='trainee'){renderClients();refreshClientSelectors()}else renderSaved();cshOpenTrash();toast('تمت استعادة العنصر')}catch(err){toast('تعذرت الاستعادة؛ العنصر ما زال في السلة')}}
function cshPurgeTrash(id){var rows=cshPruneTrash(),i=rows.findIndex(function(x){return x.id===id});if(i<0)return;
 /* ملف المتدرب: الحذف النهائي بيمسح من السحابة ومن النسخ الاحتياطية ومن الجهاز (csh-purge-v1) */
 if(rows[i].entity==='trainee'&&window.CSHPurge&&window.CSHPurge.open){window.CSHPurge.open(rows[i]);return}
 if(!confirm('الحذف النهائي لا يمكن التراجع عنه. متأكد؟'))return;var e=rows[i];rows.splice(i,1);try{cshWriteList(CSH_TRASH_KEY,rows);cshRecord('purge',e.entity,e.item,e.item.name||'عنصر');cshOpenTrash();toast('تم الحذف النهائي')}catch(err){toast('تعذر الحذف النهائي')}}
function cshClosePanel(){var d=document.getElementById('cshHistoryModal');if(d)d.remove()}
function cshOpenTrash(){cshClosePanel();var rows=cshPruneTrash(),d=document.createElement('div');d.id='cshHistoryModal';d.className='csh-modal';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="csh-sheet"><div class="csh-sheet-head"><h3>سلة المحذوفات — 30 يومًا</h3><button class="csh-x" type="button" data-history-close>×</button></div>'+(rows.length?rows.map(function(e){var name=esc(e.item&&e.item.name||'عنصر'),typ=e.entity==='trainee'?'ملف متدرب':'برنامج',date=new Date(e.deletedAt).toLocaleString('ar-EG-u-nu-latn');return '<article class="saveditem"><div><strong>'+name+'</strong><small>'+typ+' • '+date+'</small></div><div class="actions"><button class="btn primary" type="button" data-trash-restore="'+esc(e.id)+'">استعادة</button><button class="btn danger" type="button" data-trash-purge="'+esc(e.id)+'">حذف نهائي</button></div></article>'}).join(''):'<div class="empty">السلة فاضية.</div>')+'</div>';document.body.appendChild(d)}
function cshOpenAudit(){cshClosePanel();var rows=cshReadList(CSH_AUDIT_KEY).slice(0,100),names={create:'إنشاء',edit:'تعديل',delete:'حذف إلى السلة',restore:'استعادة',purge:'حذف نهائي',expire:'انتهاء مدة الاحتفاظ'},types={trainee:'ملف متدرب',program:'برنامج',item:'عنصر'},d=document.createElement('div');d.id='cshHistoryModal';d.className='csh-modal';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<div class="csh-sheet"><div class="csh-sheet-head"><h3>سجل التغييرات — آخر 100 عملية</h3><button class="csh-x" type="button" data-history-close>×</button></div>'+(rows.length?rows.map(function(e){return '<article class="saveditem"><div><strong>'+esc(names[e.action]||e.action)+' — '+esc(types[e.entity]||e.entity)+'</strong><small>'+esc(e.label||'')+' • '+new Date(e.at).toLocaleString('ar-EG-u-nu-latn')+'</small></div><small>'+esc(e.actor||'الكابتن')+'</small></article>'}).join(''):'<div class="empty">لسه مفيش تغييرات مسجلة.</div>')+'</div>';document.body.appendChild(d)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-trash-restore],[data-trash-purge],[data-history-close]');if(!b)return;if(b.hasAttribute('data-history-close')){cshClosePanel();return}if(b.hasAttribute('data-trash-restore'))cshRestoreTrash(b.getAttribute('data-trash-restore'));else cshPurgeTrash(b.getAttribute('data-trash-purge'))});

function deleteProgram(id){
 /* الحذف لازم ينجح مهما حصل: شاهد الحذف الأول، وبعدين تنضيف القايمة، وأي خطوة تانية
    (سلة المحذوفات، مستند المتدرب) لو فشلت تتخطى من غير ما توقف الحذف. */
 var key=String(id), found=null, marked=false, staged=false;
 try{
  /* بنقرا القايمة الخام مش loadPrograms: موديول السحابة بيسجّل شاهد الحذف قبل ما
     الدالة دي تشتغل، فلو قارينا من القايمة المفلترة البرنامج يبان مش موجود،
     ومايتحفظش في سلة المحذوفات. الخام هو الأصل. */
  var all=JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]');
  if(Array.isArray(all))found=all.find(p=>p&&String(p.id)===key)||null;
 }catch(e){}
 if(found&&!confirm('البرنامج هيروح لسلة المحذوفات لمدة 30 يومًا. متأكد؟'))return;
 /* 1) شاهد الحذف — كتابة صغيرة بتنجح حتى لو التخزين مليان أو البرنامج مش في القايمة */
 try{marked=cshMarkDeleted(key)!==false}catch(e){marked=false}
 /* 2) نسخة الاسترجاع (اختياري تمامًا) */
 try{if(found)staged=cshStageDelete('program','coachShshtawyPrograms',found,true)!==false}catch(e){staged=false}
 /* 3) نشيله من القايمة نفسها كمان — حتى لو مش لاقيينه في القايمة المقروءة */
 try{
  var raw=JSON.parse(localStorage.getItem('coachShshtawyPrograms')||'[]');
  if(Array.isArray(raw)){
   var rest=raw.filter(p=>p&&String(p.id)!==key);
   if(rest.length!==raw.length)localStorage.setItem('coachShshtawyPrograms',JSON.stringify(rest));
  }
 }catch(e){}
 /* 4) أي إسناد للمتدرب (محلي أو على السحابة) — لو فشل، بنكمل من غيره */
 try{
  var cid=found&&found.clientId;
  if(cid&&window.CSHAssign&&typeof window.CSHAssign.clear==='function'){
   var r=window.CSHAssign.clear(key,cid);
   if(r&&typeof r.catch==='function')r.catch(function(){});
  }
 }catch(e){}
 try{renderSaved()}catch(e){}
 try{if(window.cshSavedTabsRefresh)window.cshSavedTabsRefresh()}catch(e){}
 if(!marked)toast('ما اتحذفش: مقدرناش نسجّل الحذف على الجهاز — فضّي مساحة وجرّب تاني');
 else if(!found)toast('البرنامج اتشال من القايمة خلاص — لو لسه ظاهر اعمل تحديث للصفحة');
 else toast(staged?'اتنقل البرنامج لسلة المحذوفات':'اتحذف البرنامج (نسخة الاسترجاع مش اتحفظت — مساحة الجهاز قليلة)');
}
function resetBuilder(){if(!confirm('مسح بيانات البرنامج الحالي؟'))return;editingProgramId=null;$('builderClient').value='';$('programName').value='';$('programNotes').value='';chosenMuscles.clear();currentItems=[];renderMuscleChoices();renderBuilderChoices();renderProgramItems()}
function printProgram(){if(!currentItems.length){toast('أضف تمارين قبل الطباعة');return}let name=esc($('programName').value||'برنامج تدريبي');let content=`<html lang="ar" dir="rtl"><meta charset="utf-8"><title>${name}</title><style>body{font-family:Tahoma,Arial;padding:25px;line-height:1.7}h1{border-bottom:2px solid #333;padding-bottom:10px}table{border-collapse:collapse;width:100%;margin-top:20px}td,th{border:1px solid #aaa;padding:8px;text-align:right}th{background:#eee}</style><h1>COACH SHSHTAWY — ${name}</h1><p>الهدف: ${esc($('programGoal').value)} | المستوى: ${esc($('programLevel').value)}</p><p>${esc($('programNotes').value)}</p><table><tr><th>التمرين</th><th>الجولات</th><th>التكرارات</th><th>الراحة</th><th>الحمل</th><th>ملاحظات</th></tr>${currentItems.map(x=>{let e=EXERCISES.find(z=>z.id===x.id);return `<tr><td>${esc(e.en)}</td><td>${esc(x.sets)}</td><td>${esc(x.reps)}</td><td>${esc(x.rest)}</td><td>${esc(x.load)}</td><td>${esc(x.notes)}</td></tr>`}).join('')}</table></html>`;let w=window.open('','_blank');if(!w){toast('اسمح بفتح نافذة الطباعة من المتصفح');return}w.document.write(content);w.document.close();w.focus();w.print()}

// ===== Client management, weekly planning and performance tracking =====
const STORE={clients:'csh_clients_v1',schedule:'csh_schedule_v1',logs:'csh_logs_v1'};
const DAYS=['السبت','الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
let editingProgramId=null;
function readStore(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return []}}
function writeStore(k,v){localStorage.setItem(k,JSON.stringify(v))}
/* المؤرشف مش بيظهر في القايمة ولا في أي اختيار، وبياناته في التخزين زي ما هي */
function loadClients(){var a=readStore(STORE.clients);try{if(window.CSHArchive&&window.CSHArchive.isArchived)return a.filter(function(c){return !c||!window.CSHArchive.isArchived(c.id)})}catch(e){}return a}
function loadAllClients(){return readStore(STORE.clients)}
function saveClient(){let name=clean($('clientName').value);if(!name){toast('اكتب اسم المتدرب');return}let all=loadClients(),id=$('clientEditId').value||('cl_'+Date.now());let obj={id,name,age:$('clientAge').value,height:$('clientHeight').value,weight:$('clientWeight').value,notes:$('clientNotes').value,updated:new Date().toISOString()};let i=all.findIndex(x=>x.id===id);if(i>=0)all[i]=obj;else all.unshift(obj);writeStore(STORE.clients,all);clearClientForm();renderClients();refreshClientSelectors();toast('تم حفظ ملف المتدرب')}

function clearClientForm(){['clientEditId','clientName','clientPhone','clientAge','clientHeight','clientWeight','clientNotes','clientMembershipStart','clientMembershipEnd','clientMembershipFee','clientPhoto'].forEach(id=>{if($(id))$(id).value=''});if($('clientMembershipType'))$('clientMembershipType').value='شهري';if($('clientMembershipStatus'))$('clientMembershipStatus').value='نشط'}
function saveClient(){
 let name=clean($('clientName').value);if(!name){toast('اكتب اسم المتدرب');return}
 const commit=(photoData)=>{
  let all=loadClients(),id=$('clientEditId').value||('cl_'+Date.now()),old=all.find(x=>x.id===id)||{};
  let ph=String($('clientPhone')?.value||'').replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/[^\d]/g,'');if(ph.indexOf('00')===0)ph=ph.slice(2);if(ph.length===11&&ph.charAt(0)==='0')ph='20'+ph.slice(1);
  if(ph&&ph.length<8){toast('رقم الواتساب غير صحيح');return}
  try{cshStore.setPhone(id,ph)}catch(e){}
  let obj={...old,id,name,phone:ph,age:$('clientAge').value,height:$('clientHeight').value,weight:$('clientWeight').value,notes:$('clientNotes').value,
   membershipType:$('clientMembershipType')?.value||old.membershipType||'شهري',membershipStatus:$('clientMembershipStatus')?.value||old.membershipStatus||'نشط',
   membershipStart:$('clientMembershipStart')?.value||'',membershipEnd:$('clientMembershipEnd')?.value||'',membershipFee:$('clientMembershipFee')?.value||'',
   photo:photoData||old.photo||'',updated:new Date().toISOString()};
  let i=all.findIndex(x=>x.id===id),auditAction=i>=0?'edit':'create';
  cshStore.upsertClient(obj);cshRecord(auditAction,'trainee',obj,obj.name);clearClientForm();renderClients();refreshClientSelectors();toast('تم حفظ ملف المتدرب وبيانات اشتراكه');
 };
 const file=$('clientPhoto')?.files?.[0];
 if(file){if(!file.type.startsWith('image/')){toast('اختار ملف صورة صحيح');return}let reader=new FileReader();reader.onload=()=>{let im=new Image();im.onload=()=>{let scale=Math.min(1,480/Math.max(im.width,im.height)),canvas=document.createElement('canvas');canvas.width=Math.round(im.width*scale);canvas.height=Math.round(im.height*scale);canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);commit(canvas.toDataURL('image/jpeg',.78))};im.src=reader.result};reader.readAsDataURL(file)}
 else commit('');
}
function editClient(id){let c=loadClients().find(x=>x.id===id);if(!c)return;$('clientEditId').value=c.id;$('clientName').value=c.name;if($('clientPhone')){let pm={};try{pm=JSON.parse(localStorage.getItem('csh_phones_v1')||'{}')||{}}catch(e){}$('clientPhone').value=c.phone||pm[c.id]||''}$('clientAge').value=c.age||'';$('clientHeight').value=c.height||'';$('clientWeight').value=c.weight||'';$('clientNotes').value=c.notes||'';if($('clientMembershipType'))$('clientMembershipType').value=c.membershipType||'شهري';if($('clientMembershipStatus'))$('clientMembershipStatus').value=c.membershipStatus||'نشط';if($('clientMembershipStart'))$('clientMembershipStart').value=c.membershipStart||'';if($('clientMembershipEnd'))$('clientMembershipEnd').value=c.membershipEnd||'';if($('clientMembershipFee'))$('clientMembershipFee').value=c.membershipFee||'';window.scrollTo({top:0,behavior:'auto'})}
function cshWaClient(id){let c=loadClients().find(x=>x.id===id);if(!c)return;let pm={};try{pm=JSON.parse(localStorage.getItem('csh_phones_v1')||'{}')||{}}catch(e){}let p=String(c.phone||pm[id]||'').replace(/[^\d]/g,'');if(!p){toast('مفيش رقم واتساب — اضغط تعديل وضيفه');return}window.open('https://wa.me/'+p,'_blank','noopener')}
function deleteClient(id){
 try{
  var item=loadClients().find(c=>String(c.id)===String(id));
  if(!item){toast('ملف المتدرب مش موجود في القايمة — اعمل تحديث للصفحة');return}
  if(!confirm('ملف المتدرب هيروح لسلة المحذوفات لمدة 30 يومًا. سجلاته وبرامجه مش هتتمسح. متأكد؟'))return;
  var staged=false;
  try{staged=cshStageDelete('trainee','csh_clients_v1',item,true)!==false}catch(e){staged=false}
  cshStore.removeClient(id);
  renderClients();refreshClientSelectors();
  toast(staged?'اتنقل ملف المتدرب لسلة المحذوفات':'اتحذف ملف المتدرب (نسخة الاسترجاع مش اتحفظت — مساحة الجهاز قليلة)');
 }catch(e){
  try{console.error('deleteClient',e)}catch(_){}
  toast('ما اتحذفش: '+((e&&(e.name==='QuotaExceededError'||/quota/i.test(String(e.message||''))))?'مساحة التخزين على الجهاز مليانة':'خطأ في الحفظ')+' — خد نسخة احتياطية وجرب تاني');
 }
}

function dietPlanLine(id){
 try{
  var o=JSON.parse(localStorage.getItem('csh_diets_v1')||'{}')||{},d=o[id];
  if(!d||!d.readyPlan)return '';
  var sent=d.sentAt?' • اتبعت للمتدرب':' • لسه ما اتبعتش';
  return '<small style="color:#8a4a12;font-weight:700">🍽️ '+esc(String(d.readyPlan))+sent+'</small>';
 }catch(e){return ''}}
/* رسالة القايمة الفاضية: تفرق بين «مش داخل» و«بسترجع من السحابة» و«فعلًا مفيش متدربين» */
function clientsEmptyNote(){
 try{
  var signed=!!(window.__cshS&&window.__cshS.user);
  if(!signed)return 'سجّل دخول بحساب الكابتن عشان قايمة متدربينك تظهر هنا. بياناتك محفوظة على السحابة ومش ضايعة.';
  if(!window.__cshCloudSynced)return 'بسترجع قايمتك من السحابة… استنى لحظة، ولو ماظهرتش اضغط تحديث.';
 }catch(e){}
 return 'لا توجد ملفات متدربين بعد. أضف أول متدرب من النموذج.';
}
/* سطر الأجهزة + لوحة الأجهزة المسموحة في كارت المتدرب */
function deviceLine(cid){
 try{
  var S=window.__cshS||{},l=S.links&&S.links[cid];
  if(!l||!l.tid)return '';
  var tid=l.tid,d=(window.__cshDevices||{})[tid],pend=d&&d.pend?d.pend.length:0;
  var LS=window.__cshLinkState||{},st=LS[tid];
  if(st===undefined){try{window.cshLoadLinkState&&window.cshLoadLinkState(tid)}catch(e){}}
  var status=st===undefined?'<span style="color:#7a6a4a">🔗 حالة الرابط: بتحميل…</span>'
   :(st?'<b style="color:#1f5c39">🔗 الرابط مفعّل ✓ — المتدرب يقدر يسجّل تمرينه</b>'
        :'<b style="color:#8a2b1f">🔗 الرابط مش مفعّل — تمرين المتدرب مش هيوصل لك</b>');
  return '<small style="display:block;margin-top:5px;font-weight:700">'+status+'</small>'
   +(st===false?'<div class="actions" style="margin-top:6px"><button class="btn primary" type="button" onclick="cshEnableLink(\''+esc(tid)+'\')">✅ تفعيل الرابط</button></div>':'')
   +'<small style="display:block;color:#7a6a4a;margin-top:4px">📱 أجهزة الرابط'+(pend?' • '+pend+' طلب جديد':'')+'</small>'+
   '<div class="actions" style="margin-top:6px"><button class="btn" type="button" onclick="cshDevPanel(\''+esc(tid)+'\')">📱 الأجهزة المسموحة</button></div>'+
   '<div class="dev-panel" data-devpanel="'+esc(tid)+'" hidden style="margin-top:6px"></div>';
 }catch(e){return ''}
}
function renderClients(){let a=loadClients();$('clientList').innerHTML=a.map(c=>`<article class="client-card" data-client-id="${esc(c.id)}"><div><div class="cw-client-title"><strong>${esc(c.name)}</strong><button type="button" class="cw-wa-inline" onclick="cshWaClient('${c.id}')" aria-label="مراسلة عبر واتساب" title="واتساب — أضف الرقم من تعديل الملف إذا لم يكن مسجلًا"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.7a8.7 8.7 0 0 1-12.9 7.6L3 20.5l1.3-4.4a8.7 8.7 0 1 1 16.2-4.4Z"/><path d="M8.5 8.1c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4-.1.6.4.8 1.1 1.5 1.9 1.9.2.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .3-.1 1.1-.7 1.6-.5.5-1.2.7-2 .5-1.1-.2-2.4-.9-3.6-2.1-1.1-1.1-1.8-2.4-2-3.4-.2-.8 0-1.5.5-2.1Z"/></svg></button></div><small>${c.age?esc(c.age)+' سنة • ':''}${c.height?esc(c.height)+' سم • ':''}${c.weight?esc(c.weight)+' كجم':''}</small><small>${esc(c.notes||'لا توجد ملاحظات')}</small>${dietPlanLine(c.id)}${deviceLine(c.id)}</div><div class="actions"><button class="btn primary" onclick="openClientProfile('${c.id}')">الملف الكامل</button><button class="btn" onclick="openDashboard('${c.id}')">لوحة التطور</button><button class="btn" onclick="cshRenew('${c.id}')">تجدد</button><button class="btn" onclick="editClient('${c.id}')">تعديل</button><button class="btn danger" onclick="deleteClient('${c.id}')">حذف</button></div></article>`).join('')||('<div class="empty">'+clientsEmptyNote()+'</div>')}
try{renderExpiring()}catch(e){}

function fillSelect(id,items,placeholder){let el=$(id);if(!el)return;let prev=el.value;el.innerHTML=`<option value="">${placeholder}</option>`+items.map(x=>`<option value="${esc(x.value)}">${esc(x.label)}</option>`).join('');if(items.some(x=>String(x.value)===prev))el.value=prev}
function refreshClientSelectors(){let cs=loadClients().map(c=>({value:c.id,label:c.name}));['builderClient','scheduleClient','logClient','volumeClient','dashClient','profileClient','membershipClient'].forEach(id=>fillSelect(id,cs,id==='builderClient'?'برنامج عام (بدون متدرب)':'اختر المتدرب'));renderSchedulePrograms();renderLogExerciseOptions();renderProgress();renderDashboard()}
function clientPrograms(clientId){return loadPrograms().filter(p=>p.clientId===clientId)}
function saveProgram(){let name=clean($('programName').value);if(!name){toast('اكتب اسم البرنامج أولًا');$('programName').focus();return}if(!currentItems.length){toast('أضف تمرينًا واحدًا على الأقل');return}let all=loadPrograms(),clientId=$('builderClient')?.value||'';let p={id:editingProgramId||Date.now(),name,goal:$('programGoal').value,level:$('programLevel').value,notes:$('programNotes').value,muscles:[...chosenMuscles],items:currentItems.map(x=>({...x})),clientId,created:new Date().toLocaleDateString('ar-EG-u-nu-latn'),updated:new Date().toISOString()};let ix=all.findIndex(x=>x.id===p.id),auditAction=ix>=0?'edit':'create';if(ix>=0)all[ix]=p;else all.unshift(p);writeStore('coachShshtawyPrograms',all);cshRecord(auditAction,'program',p,p.name);editingProgramId=p.id;$('savedCount').textContent=all.length;toast('تم حفظ البرنامج'+(clientId?' داخل ملف المتدرب':''));try{renderSaved()}catch(e){};try{if(window.CSH_SAVED_GROUPS){if(clientId)CSH_SAVED_GROUPS.open('trainee',true);CSH_SAVED_GROUPS.paint()}}catch(e){};try{if(window.CSH_TPL&&CSH_TPL.render)CSH_TPL.render()}catch(e){};try{if(clientId&&typeof renderClientProfile==='function')renderClientProfile()}catch(e){}}
function loadProgram(id){let p=loadPrograms().find(x=>String(x.id)===String(id));if(!p){try{toast('البرنامج مش موجود في القايمة — اعمل تحديث للصفحة')}catch(e){}return}id=p.id;$('programName').value=p.name;$('programGoal').value=({'تضخيم عضلي':'زيادة الكتلة العضلية','قوة':'زيادة القوة القصوى','تحمل عضلي':'التحمل العضلي','لياقة عامة':'اللياقة العامة'}[p.goal]||p.goal);$('programLevel').value=p.level;$('programNotes').value=p.notes||'';if($('builderClient'))$('builderClient').value=p.clientId||'';chosenMuscles=new Set(p.muscles||[]);currentItems=p.items.map(x=>({...x}));editingProgramId=p.id;go('builder');renderProgramItems();toast('تم فتح البرنامج للتعديل')}
function resetBuilder(){if(!confirm('مسح بيانات البرنامج الحالي؟'))return;$('programName').value='';$('programNotes').value='';$('builderClient').value='';chosenMuscles.clear();currentItems=[];editingProgramId=null;renderMuscleChoices();renderBuilderChoices();renderProgramItems()}
function renderSchedulePrograms(){let cid=$('scheduleClient')?.value||'';let ps=cid?clientPrograms(cid):loadPrograms();fillSelect('scheduleProgram',ps.map(p=>({value:p.id,label:p.name})), 'اختر البرنامج')}
function assignSchedule(){let cid=$('scheduleClient').value,pid=Number($('scheduleProgram').value),day=$('scheduleDay').value;if(!cid||!pid){toast('اختار المتدرب والبرنامج');return}let p=loadPrograms().find(x=>x.id===pid);if(!p){toast('البرنامج غير موجود');return}let a=readStore(STORE.schedule);a=a.filter(x=>!(x.clientId===cid&&x.day===day));a.push({id:'sc_'+Date.now(),clientId:cid,programId:pid,day});writeStore(STORE.schedule,a);renderWeeklyGrid();toast('تم إضافة البرنامج للجدول')}
function renderWeeklyGrid(){let cid=$('scheduleClient')?.value||'',cs=loadClients(),sch=readStore(STORE.schedule);$('weeklyGrid').innerHTML=DAYS.map(day=>{let entries=sch.filter(x=>x.day===day&&(!cid||x.clientId===cid));return `<article class="schedule-day"><h3>${day}</h3>${entries.map(x=>{let c=cs.find(z=>z.id===x.clientId),p=loadPrograms().find(z=>z.id===x.programId);return `<div class="schedule-entry"><strong>${esc(c?.name||'متدرب محذوف')}</strong><small>${esc(p?.name||'برنامج محذوف')}</small><button class="btn danger" style="padding:4px 8px;margin-top:6px" onclick="removeSchedule('${x.id}')">إزالة</button></div>`}).join('')||'<small>راحة / لا يوجد برنامج</small>'}</article>`}).join('')}
function removeSchedule(id){try{var before=localStorage.getItem(STORE.schedule);writeStore(STORE.schedule,readStore(STORE.schedule).filter(x=>String(x.id)!==String(id)));renderWeeklyGrid();toast('اتشال من الجدول')}catch(e){try{toast('مااتشالش: مساحة التخزين على الجهاز مليانة — فضّي مساحة وجرّب تاني')}catch(_){}}}
function renderLogExerciseOptions(){let cid=$('logClient')?.value||'',ps=cid?clientPrograms(cid):loadPrograms(),ids=[...new Set(ps.flatMap(p=>p.items.map(i=>i.id)))];let ex=ids.map(id=>EXERCISES.find(e=>e.id===id)).filter(Boolean);if(!ex.length)ex=EXERCISES;fillSelect('logExercise',ex.map(e=>({value:e.id,label:e.ar+' | '+e.en})),'اختر التمرين')}
function saveTrainingLog(){let cid=$('logClient').value,eid=Number($('logExercise').value),sets=Number($('logSets').value),reps=Number($('logReps').value),weight=Number($('logWeight').value);if(!cid||!eid||sets<1||reps<1||weight<0){toast('راجع المتدرب والتمرين والأرقام');return}let ex=EXERCISES.find(e=>e.id===eid);let a=readStore(STORE.logs);a.unshift({id:'lg_'+Date.now(),clientId:cid,exerciseId:eid,exercise:ex.ar,section:ex.section,primary:ex.primary,date:$('logDate').value||cairoToday(),sets,reps,weight,volume:sets*reps*weight,notes:$('logNotes').value});writeStore(STORE.logs,a);$('logNotes').value='';renderProgress();toast('تم تسجيل الأداء')}
function renderProgress(){let cid=$('volumeClient')?.value||$('logClient')?.value||'',days=$('volumePeriod')?.value||'7',logs=readStore(STORE.logs).filter(x=>!cid||x.clientId===cid);if(days!=='all'){let cutoff=new Date();cutoff.setDate(cutoff.getDate()-Number(days));logs=logs.filter(x=>new Date(x.date+'T00:00:00')>=cutoff)}let groups={};logs.forEach(x=>{let k=sectionName(x.section);groups[k]=groups[k]||{sets:0,volume:0};groups[k].sets+=x.sets;groups[k].volume+=x.volume});$('volumeSummary').innerHTML=Object.keys(groups).length?Object.entries(groups).sort((a,b)=>b[1].sets-a[1].sets).map(([k,v])=>`<div class="metric"><span>${esc(k)}</span><strong>${v.sets} جولة • ${Math.round(v.volume).toLocaleString('en-US')} كجم حجمًا</strong></div>`).join(''):'<div class="empty">لا توجد سجلات في الفترة المحددة.</div>';let span=days==='all'?30:Number(days),now=new Date(),start=new Date(now);start.setDate(now.getDate()-span);let prevStart=new Date(start);prevStart.setDate(start.getDate()-span);let previousLogs=readStore(STORE.logs).filter(x=>(!cid||x.clientId===cid)&&new Date(x.date+'T00:00:00')>=prevStart&&new Date(x.date+'T00:00:00')<start);let sumByMuscle=arr=>arr.reduce((a,x)=>{let k=sectionName(x.section);a[k]=(a[k]||0)+Number(x.sets||0);return a},{}),curM=sumByMuscle(logs),prevM=sumByMuscle(previousLogs),keys=[...new Set([...Object.keys(curM),...Object.keys(prevM)])];let compare=$('volumeComparison');if(compare)compare.innerHTML=keys.length?`<h3>مقارنة حجم التدريب بالفترة السابقة</h3>${keys.map(k=>{let a=curM[k]||0,b=prevM[k]||0,d=a-b;return `<div class="metric"><span>${esc(k)}</span><strong>${a} جولة <small style="color:var(--muted)">مقابل ${b} سابقًا</small> <em style="color:${d>=0?'var(--green)':'var(--red)'};font-style:normal">${d>0?'+':''}${d}</em></strong></div>`}).join('')}`:'<div class="empty">سجّل حصصًا في فترتين لعرض المقارنة بين الأسابيع.</div>';let hist=readStore(STORE.logs).filter(x=>!cid||x.clientId===cid).slice(0,100);$('progressHistory').innerHTML=hist.length?`<div class="table-wrap"><table class="data"><thead><tr><th>التاريخ</th><th>التمرين</th><th>الجولات × التكرارات</th><th>الوزن</th><th>الحجم (كجم)</th><th>ملاحظات</th></tr></thead><tbody>${hist.map(x=>{let c=loadClients().find(z=>z.id===x.clientId);return `<tr><td>${esc(x.date)}</td><td>${esc(c?.name||'—')}<br>${esc(x.exercise)}</td><td>${x.sets} × ${x.reps}</td><td>${x.weight} كجم</td><td>${Math.round(x.volume).toLocaleString('en-US')}</td><td>${esc(x.notes||'—')}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">سجلات الأداء هتظهر هنا بعد تسجيل أول حصة.</div>'}
function go(page){try{window.__cshPage=page}catch(e){};{const h=document.getElementById('homeHero');if(h)h.classList.toggle('hidden',page!=='home')}document.querySelectorAll('main>section').forEach(x=>x.classList.add('hidden'));if(page==='home'&&typeof renderHomeDashboard==='function')setTimeout(renderHomeDashboard,0);$('page-'+page).classList.remove('hidden');document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(page==='library')renderExercises();if(page==='builder'){refreshClientSelectors();renderMuscleChoices();renderBuilderChoices();renderProgramItems()}if(page==='saved')renderSaved();if(page==='clients')renderClients();if(page==='membership'){refreshClientSelectors();if($('operationDate'))$('operationDate').value=dateToday();renderMembershipPage()}if(page==='client-profile'){refreshClientSelectors();if($('profileClient')&&activeProfileClientId)$('profileClient').value=activeProfileClientId;if(typeof cshSafeProfileRender==='function')cshSafeProfileRender();else renderClientProfile()}if(page==='schedule'){refreshClientSelectors();renderWeeklyGrid()}if(page==='progress'){refreshClientSelectors();$('logDate').value=cairoToday();renderProgress()}if(page==='dashboard'){refreshClientSelectors();$('measureDate').value=cairoToday();renderDashboard()}window.scrollTo({top:0,behavior:'auto'})}


// ===== Dedicated individual athlete workspace =====
let activeProfileClientId='';
/* ملف المتدرب بيرسم بمكتبة التمارين. لو المكتبة لسه ما اتحملتش (أول فتحة أو النت مقفول)
   الدالة القديمة كانت بترمي «EXERCISES is not defined» والصفحة تقف ناقصة على «بيتحمل».
   بقى بنرسم على طول، وبنجهّز المكتبة في الخلفية ونعيد الرسم أول ما توصل. */
function cshSafeProfileRender(){
 try{renderClientProfile()}catch(e){}
 try{
  var again=function(){try{renderClientProfile()}catch(_){}};
  if(typeof window.cshEnsureExercises==='function'){
   var p=window.cshEnsureExercises();
   if(p&&typeof p.then==='function')p.then(again,again);
  }
  if(typeof window.cshOnExercises==='function')window.cshOnExercises(again);
 }catch(e){}
}
function openClientProfile(id){
 activeProfileClientId=id||'';
 go('client-profile');
 if($('profileClient'))$('profileClient').value=activeProfileClientId;
 cshSafeProfileRender();
 /* القايمة المنسدلة لازم تطابق المتدرب المفتوح حتى لو حاجة تانية (مزامنة أو إعادة رسم
    للمنتقي) عدّلت الاختيار بعد الرسم — بنثبّتها هنا وبعد لحظة كمان. */
 cshSyncProfileSelect();
 setTimeout(cshSyncProfileSelect,60);
 setTimeout(cshSyncProfileSelect,400);
}
/* بتخلي #profileClient دايماً على المتدرب المفتوح، وبتضيف اختياره لو مش موجود في القايمة. */
function cshSyncProfileSelect(){
 try{
  var sel=$('profileClient'); if(!sel)return;
  var id=activeProfileClientId?String(activeProfileClientId):'';
  if(!id){ if(sel.value)sel.value=''; return }
  var has=false;
  for(var i=0;i<sel.options.length;i++){ if(String(sel.options[i].value)===id){has=true;break} }
  if(!has){
   var c=loadClients().find(function(x){return String(x.id)===id});
   var o=document.createElement('option'); o.value=id; o.textContent=c?c.name:'متدرب'; sel.appendChild(o);
  }
  if(String(sel.value)!==id)sel.value=id;
 }catch(e){}
}
function profileCreateProgram(){
 const c=loadClients().find(x=>x.id===activeProfileClientId);
 if(!c){toast('اختار متدربًا أولًا');return}
 go('builder');
 if($('builderClient'))$('builderClient').value=c.id;
 toast('تم ربط مصمم البرامج بالمتدرب: '+c.name);
}
function profileOpenProgress(){
 if(!activeProfileClientId){toast('اختار متدربًا أولًا');return}
 go('progress');$('logClient').value=activeProfileClientId;renderLogExerciseOptions();renderProgress();
}
function profileOpenAnalytics(){
 if(!activeProfileClientId){toast('اختار متدربًا أولًا');return}
 openDashboard(activeProfileClientId);
}
function renderClientProfile(){
 const sel=$('profileClient');
 if(sel){
  const prev=String(activeProfileClientId||sel.value||'');
  sel.innerHTML='<option value="">اختر المتدرب</option>'+loadClients().map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  if(prev&&loadClients().some(c=>String(c.id)===prev))sel.value=prev;
  activeProfileClientId=sel.value||activeProfileClientId;
  if(typeof cshSyncProfileSelect==='function')cshSyncProfileSelect();
 }
 const root=$('clientProfileContent');if(!root)return;
 const c=loadClients().find(x=>x.id===activeProfileClientId);
 if(!c){root.innerHTML='<div class="empty">اختار متدربًا من القائمة أو افتح الملف الكامل من بطاقة المتدرب.</div>';return}
 const programs=clientPrograms(c.id),logs=readStore(STORE.logs).filter(x=>x.clientId===c.id).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),schedule=readStore(STORE.schedule).filter(x=>x.clientId===c.id),measurements=readAnalytics(ANALYTICS_STORE.measurements).filter(x=>x.clientId===c.id).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),photos=readAnalytics(ANALYTICS_STORE.photos).filter(x=>x.clientId===c.id);
 const totalVolume=logs.reduce((s,x)=>s+Number(x.volume||0),0),totalSets=logs.reduce((s,x)=>s+Number(x.sets||0),0),lastWeight=measurements.find(x=>x.weight!=='')?.weight||c.weight||'—';
 const days=['السبت','الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
 const scheduleHtml=days.map(day=>{const entries=schedule.filter(x=>x.day===day).map(x=>programs.find(p=>p.id===x.programId)?.name||'برنامج');return `<div class="profile-week-day ${entries.length?'active':''}"><b>${day}</b><span>${entries.length?entries.map(esc).join('<br>'):'راحة'}</span></div>`}).join('');
 const programHtml=programs.length?programs.map(p=>{
  const items=p.items||[];
  const names=items.slice(0,8).map(it=>{const ex=EXERCISES.find(e=>e.id===Number(it.exerciseId||it.id));return it.name||it.exercise||ex?.ar||'تمرين';});
  return `<article class="profile-program"><div class="profile-program-head"><div><strong>${esc(p.name)}</strong><small>${esc(p.goal||'هدف غير محدد')} • ${esc(p.level||'')} • ${items.length} تمرين</small></div><button class="btn" onclick="loadProgram(${cshIdArg(p.id)})">فتح وتعديل</button></div>${names.length?`<ul class="profile-exercises">${names.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:'<small>لا توجد تمارين مضافة.</small>'}</article>`;
 }).join(''):'<div class="profile-empty">لا توجد برامج مرتبطة بهذا المتدرب حتى الآن.</div>';
 const recentHtml=logs.slice(0,6).map(x=>`<div class="profile-history-row"><div><strong>${esc(x.exercise||'تمرين')}</strong><small>${esc(x.date||'')} • ${Number(x.sets||0)} جولات × ${Number(x.reps||0)}</small></div><b>${Number(x.weight||0)} كجم</b></div>`).join('')||'<div class="profile-empty">لا توجد حصص مسجلة بعد.</div>';
 const latest=measurements[0]||{};
 root.innerHTML=`
 <div class="profile-hero"><div class="profile-identity">${c.photo?`<img class="profile-photo" src="${c.photo}" alt="صورة ${esc(c.name)}">`:`<div class="profile-avatar">${esc((c.name||'م').trim().charAt(0))}</div>`}<div><h2>${esc(c.name)}</h2><p>${c.age?esc(c.age)+' سنة':''}${c.height?' • '+esc(c.height)+' سم':''}${c.weight?' • وزن البداية '+esc(c.weight)+' كجم':''}<br>${esc(c.notes||'لا توجد ملاحظات أو هدف مسجل بعد.')}</p></div></div><div class="profile-actions"><button class="btn" onclick="editClient('${c.id}');go('clients')">تعديل البيانات</button><button class="btn primary" onclick="profileCreateProgram()">＋ برنامج جديد</button><button class="btn" onclick="openMembership('${c.id}')">الحضور والاشتراك</button><button class="btn" onclick="printClientReport('${c.id}')">تقرير PDF</button></div></div>
 <div class="profile-stat-grid">
  <div class="profile-stat"><small>آخر وزن مسجل</small><strong>${esc(lastWeight)} <em>كجم</em></strong><em>${latest.date?esc(latest.date):'من بيانات الملف'}</em></div>
  <div class="profile-stat"><small>البرامج المرتبطة</small><strong>${programs.length}</strong><em>برامج محفوظة</em></div>
  <div class="profile-stat"><small>الحصص المسجلة</small><strong>${logs.length}</strong><em>${totalSets} جولة منفذة</em></div>
  <div class="profile-stat"><small>حجم التدريب التراكمي</small><strong>${Math.round(totalVolume).toLocaleString('en-US')}</strong><em>كجم • مجموع × تكرارات × وزن</em></div>
 </div>
 <div class="profile-grid">
  <article class="profile-panel"><h3>برامج المتدرب</h3>${programHtml}</article>
  <article class="profile-panel"><h3>الجدول الأسبوعي</h3><div class="profile-week">${scheduleHtml}</div><div class="actions" style="margin-top:12px"><button class="btn" onclick="go('schedule');$('scheduleClient').value='${c.id}';renderSchedulePrograms();renderWeeklyGrid()">إدارة الجدول</button></div></article>
  <article class="profile-panel"><h3>آخر سجلات الأداء</h3><div class="profile-history">${recentHtml}</div><button class="btn" style="margin-top:10px" onclick="profileOpenProgress()">فتح سجل الأداء</button></article>
  <article class="profile-panel"><h3>آخر القياسات</h3><div class="profile-measure-grid">
   <div class="profile-measure"><small>الوزن</small><b>${esc(latest.weight||c.weight||'—')} ${latest.weight||c.weight?'كجم':''}</b></div>
   <div class="profile-measure"><small>الخصر</small><b>${esc(latest.waist||'—')} ${latest.waist?'سم':''}</b></div>
   <div class="profile-measure"><small>الصدر</small><b>${esc(latest.chest||'—')} ${latest.chest?'سم':''}</b></div>
   <div class="profile-measure"><small>الذراع</small><b>${esc(latest.arm||'—')} ${latest.arm?'سم':''}</b></div>
   <div class="profile-measure"><small>الفخذ</small><b>${esc(latest.thigh||'—')} ${latest.thigh?'سم':''}</b></div>
   <div class="profile-measure"><small>صور التقدم</small><b>${photos.length}</b></div>
  </div><div class="actions" style="margin-top:12px"><button class="btn" onclick="profileOpenAnalytics()">فتح القياسات والصور والتطور</button></div></article>
 </div>`;
}


// ===== Membership, attendance, payments and individual PDF report =====
const OPS_STORE={attendance:'csh_attendance_v1',payments:'csh_payments_v1'};
function opsRead(key){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(e){return []}}
function opsWrite(key,value){localStorage.setItem(key,JSON.stringify(value))}
function dateToday(){return cairoToday()}
/* فرق الأيام بالتقويم: النهاردة = 0، بكرة = 1، امبارح = -1.
   كده كل الشاشات (الكروت، الرئيسية، لوحة الاشتراكات، والتذكير على الموبايل) بتقول نفس الرقم. */
function daysUntil(date){if(!date)return null;var a=Date.parse(dateToday()+'T00:00:00Z'),b=Date.parse(String(date).slice(0,10)+'T00:00:00Z');if(!isFinite(a)||!isFinite(b))return null;return Math.round((b-a)/864e5)}
/* قايمة قصيرة فوق قائمة المتدربين: مين اشتراكه بينتهي خلال 7 أيام — من نفس membershipEnd */
function expiringSoon(days){return loadClients().map(c=>({c:c,left:daysUntil(c.membershipEnd)})).filter(x=>x.left!==null&&x.left>=0&&x.left<=days).sort((a,b)=>a.left-b.left)}
function renderExpiring(){
  const host=$('clientList'); if(!host||!host.parentNode) return;
  let box=document.getElementById('cshExpiring');
  if(!box){box=document.createElement('div');box.id='cshExpiring';const anchor=host.closest('.panel')||host;anchor.parentNode.insertBefore(box,anchor)}
  try{if(host&&!host.__cshExpObs){const ob=new MutationObserver(()=>{try{renderExpiring()}catch(e){}});ob.observe(host,{childList:true});host.__cshExpObs=ob}}catch(e){}
  const list=expiringSoon(7);
  box.innerHTML=list.length?('<div style="border:1px solid #e2b04e55;border-radius:14px;padding:10px 12px;margin:0 0 10px;background:#e2b04e12"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px"><strong style="font-size:14px">⏳ اشتراكات بتنتهي خلال 7 أيام</strong><span style="font-size:12px;opacity:.75">'+list.length+'</span></div>'+list.map(x=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-top:1px solid #ffffff14"><span style="font-size:13px;line-height:1.5"><strong>'+esc(x.c.name)+'</strong> — '+(x.left===0?'بينتهي النهاردة':'باقي '+x.left+' يوم')+' <small style="opacity:.7">('+esc(x.c.membershipEnd)+')</small></span><button type="button" class="btn" style="padding:5px 12px;white-space:nowrap" onclick="cshRenew(\''+x.c.id+'\')">تجدد</button></div>').join('')+'</div>'):'';
}
function membershipState(c){let left=daysUntil(c.membershipEnd);if(c.membershipStatus==='منتهي'||(left!==null&&left<0))return {label:'منتهي',cls:'expired',left};if(left!==null&&left<=7)return {label:'ينتهي قريبًا',cls:'soon',left};return {label:c.membershipStatus||'غير محدد',cls:'',left}}
function openMembership(id){go('membership');if($('membershipClient'))$('membershipClient').value=id||'';renderMembershipPage()}
function saveAttendance(){let cid=$('membershipClient').value;if(!cid){toast('اختار المتدرب أولًا');return}let a=opsRead(OPS_STORE.attendance);a.unshift({id:'at_'+Date.now(),clientId:cid,date:$('operationDate').value||dateToday(),status:$('attendanceStatus').value,notes:$('attendanceNotes').value});opsWrite(OPS_STORE.attendance,a);$('attendanceNotes').value='';renderMembershipPage();toast('تم تسجيل الحضور')}
function savePayment(){let cid=$('membershipClient').value,amount=Number($('paymentAmount').value);if(!cid){toast('اختار المتدرب أولًا');return}if(!Number.isFinite(amount)||amount<=0){toast('أدخل مبلغًا صحيحًا');return}let a=opsRead(OPS_STORE.payments);a.unshift({id:'pay_'+Date.now(),clientId:cid,date:$('operationDate').value||dateToday(),amount,method:$('paymentMethod').value,notes:$('paymentNotes').value});opsWrite(OPS_STORE.payments,a);$('paymentAmount').value='';$('paymentNotes').value='';renderMembershipPage();toast('تم حفظ الدفعة')}
function renderMembershipPage(){
 const cid=$('membershipClient')?.value||'',clients=loadClients(),c=clients.find(x=>x.id===cid),today=dateToday();
 const alerts=clients.map(x=>({c:x,s:membershipState(x)})).filter(x=>x.s.cls==='expired'||x.s.cls==='soon');
 $('membershipAlerts').innerHTML='<h3>تنبيهات الاشتراكات</h3>'+(alerts.map(x=>`<div class="ops-alert ${x.s.cls==='soon'?'':' '}"><strong>${esc(x.c.name)}</strong> <button class="btn" style="padding:4px 10px;margin-inline-end:8px" onclick="cshRenew('${x.c.id}')">تجدد</button> — ${x.s.label}${x.s.left!==null?' • '+(x.s.left<0?'منتهي منذ '+Math.abs(x.s.left)+' يوم':'متبقي '+x.s.left+' يوم'):''}</div>`).join('')||'<div class="ops-alert ok">لا توجد اشتراكات منتهية أو قاربت على الانتهاء.</div>');
 const allRows=clients.map(x=>{let s=membershipState(x),paid=opsRead(OPS_STORE.payments).filter(p=>p.clientId===x.id).reduce((n,p)=>n+Number(p.amount||0),0);return `<tr><td>${esc(x.name)}</td><td>${esc(x.membershipType||'—')}</td><td>${esc(x.membershipEnd||'—')}</td><td><span class="membership-status ${s.cls}">${s.label}</span></td><td>${paid.toLocaleString('en-US')} ج.م</td><td><button class="btn" onclick="openMembership('${x.id}')">فتح</button> <button class="btn primary" onclick="cshRenew('${x.id}')">تجدد</button></td></tr>`}).join('');
 $('membershipTable').innerHTML=allRows?`<div class="table-wrap"><table class="ops-table"><thead><tr><th>المتدرب</th><th>نوع الاشتراك</th><th>ينتهي في</th><th>الحالة</th><th>المدفوع</th><th></th></tr></thead><tbody>${allRows}</tbody></table></div>`:'<div class="profile-empty">لا يوجد متدربون مسجلون بعد.</div>';
 if(!c){$('membershipClientSummary').innerHTML='<div class="empty">اختار متدربًا لعرض ملخص اشتراكه وسجلاته.</div>';$('attendanceHistory').innerHTML='';$('paymentHistory').innerHTML='';return}
 let s=membershipState(c),attendance=opsRead(OPS_STORE.attendance).filter(x=>x.clientId===cid).sort((a,b)=>b.date.localeCompare(a.date)),payments=opsRead(OPS_STORE.payments).filter(x=>x.clientId===cid).sort((a,b)=>b.date.localeCompare(a.date)),paid=payments.reduce((n,x)=>n+Number(x.amount||0),0),fee=Number(c.membershipFee||0),remaining=Math.max(0,fee-paid);
 $('membershipClientSummary').innerHTML=`<div class="profile-stat-grid"><div class="profile-stat"><small>حالة الاشتراك</small><strong style="font-size:18px">${s.label}</strong><em>${esc(c.membershipType||'—')}</em></div><div class="profile-stat"><small>تاريخ الانتهاء</small><strong style="font-size:18px">${esc(c.membershipEnd||'—')}</strong><em>${s.left===null?'لم يحدد':s.left<0?'انتهى منذ '+Math.abs(s.left)+' يوم':'متبقي '+s.left+' يوم'}</em></div><div class="profile-stat"><small>إجمالي المدفوع</small><strong>${paid.toLocaleString('en-US')}</strong><em>جنيه مصري</em></div><div class="profile-stat"><small>المتبقي من قيمة الاشتراك</small><strong>${remaining.toLocaleString('en-US')}</strong><em>من ${fee.toLocaleString('en-US')} جنيه</em></div></div><div class="actions" style="margin-top:10px"><button class="btn primary" onclick="cshRenew('${c.id}')">تجدد الاشتراك</button></div>`;
 $('attendanceHistory').innerHTML=attendance.slice(0,10).map(x=>`<div class="profile-history-row"><div><strong>${esc(x.status)}</strong><small>${esc(x.date)} ${x.notes?' • '+esc(x.notes):''}</small></div></div>`).join('')||'<div class="profile-empty">لا يوجد سجل حضور.</div>';
 $('paymentHistory').innerHTML=payments.slice(0,10).map(x=>`<div class="profile-history-row"><div><strong>${Number(x.amount).toLocaleString('en-US')} جنيه</strong><small>${esc(x.date)} • ${esc(x.method)} ${x.notes?' • '+esc(x.notes):''}</small></div></div>`).join('')||'<div class="profile-empty">لا توجد دفعات مسجلة.</div>';
}
function printClientReport(id){
 const c=loadClients().find(x=>x.id===id);if(!c){toast('المتدرب غير موجود');return}
 const escHtml=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const logs=readStore(STORE.logs).filter(x=>x.clientId===id).slice(0,15),att=opsRead(OPS_STORE.attendance).filter(x=>x.clientId===id).slice(0,15),pay=opsRead(OPS_STORE.payments).filter(x=>x.clientId===id),progs=clientPrograms(id),measure=readAnalytics(ANALYTICS_STORE.measurements).filter(x=>x.clientId===id).slice(0,12),paid=pay.reduce((n,x)=>n+Number(x.amount||0),0);
 const LOGO=new URL('../assets/logo/logo-mark.png',location.href).href,WA_N=String(window.CSH_WA||'').replace(/\D/g,'').length>=8?String(window.CSH_WA).replace(/\D/g,''):'';
 const win=window.open('','_blank');if(!win){toast('اسمح بفتح نافذة التقرير لطباعة PDF');return}
 win.document.write(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>تقرير ${escHtml(c.name)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap"><style>
@page{size:A4;margin:0}*{box-sizing:border-box}
html,body{margin:0;background:#e7d8c3;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Cairo,Tahoma,Arial,sans-serif;color:#3b2411;line-height:1.55;font-size:13px}
.bg{position:fixed;inset:0;background:#e7d8c3;z-index:-1}
.wm{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:150mm;text-align:center;opacity:.22;mix-blend-mode:multiply;pointer-events:none;z-index:3}
.wm img{display:block;width:100%;height:auto}.wm b{display:block;margin-top:2mm;font-size:26px;letter-spacing:.34em;direction:ltr;color:#593e23;font-weight:900}
table.pg{width:100%;border-collapse:collapse;table-layout:fixed;position:relative;z-index:1}
table.pg>thead>tr>td,table.pg>tfoot>tr>td,table.pg>tbody>tr>td{padding:0 9mm;border:0;background:none}
.sp{display:block;height:9mm}.sp2{display:block;height:15mm}
.head{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#593e23,#46301a);color:#f3e6d0;border-radius:14px;padding:10px 16px;border-bottom:4px solid #f2a45c;margin-bottom:10px}
.head img{width:54px;height:42px;flex:none;object-fit:contain}
.head .bt b{display:block;font-size:17px;letter-spacing:.12em;direction:ltr;text-align:right;color:#f3e6d0}
.head .bt small{color:#ddb55e;font-size:11px}
.head .tt{margin-inline-start:auto;font-size:18px;font-weight:800;color:#f6c58c;max-width:55%;text-align:left}
h2{font-size:15px;color:#593e23;margin:14px 0 6px;padding-right:9px;border-right:5px solid #f2a45c;break-after:avoid}
.card{border:1px solid #cbb294;background:rgba(234,217,193,.82);border-radius:10px;padding:8px 12px;margin:0 0 4px}
.card h2{margin:0 0 6px;font-size:17px}
.meta{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 10px}
.meta div{font-size:12.5px;font-weight:700;color:#3b2411;border-bottom:1px dashed #cbb294;padding-bottom:3px}
.pc table{width:100%;border-collapse:collapse;margin:0 0 8px;font-size:12px;background:rgba(234,217,193,.55)}
.pc td,.pc th{border:1px solid #cbb294;padding:6px 7px;text-align:right}
.pc th{background:#593e23;color:#f3e6d0;font-weight:700}
.pc tr{break-inside:avoid}.pc tbody tr:nth-child(even) td{background:rgba(203,178,148,.28)}
.muted{color:#7a5428;font-size:11px;margin-top:10px}
.foot{position:fixed;bottom:0;left:9mm;right:9mm;margin-bottom:5mm;text-align:center;color:#7a5428;font-size:10px;letter-spacing:.08em;border-top:1px solid #cbb294;padding-top:3px;background:#e7d8c3;z-index:2}
.foot a{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;direction:ltr;color:#7a5428;text-decoration:none;font-weight:700;letter-spacing:.04em}
.foot svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:2}
.printbtn{position:fixed;top:10px;left:10px;z-index:9;background:#593e23;color:#f3e6d0;border:0;border-radius:99px;padding:8px 16px;font:700 13px Cairo,Tahoma,Arial,sans-serif;cursor:pointer}
@media print{.printbtn{display:none}}
</style><div class="bg"></div><div class="wm"><img src="${LOGO}" alt="" onerror="this.parentNode.style.display='none'"><b>COACH SHSHTAWY</b></div>
<table class="pg"><thead><tr><td><i class="sp"></i></td></tr></thead><tfoot><tr><td><i class="sp2"></i></td></tr></tfoot><tbody><tr><td class="pc">
<div class="head"><img src="${LOGO}" alt="CS" onerror="this.style.display='none'"><div class="bt"><b>COACH SHSHTAWY</b><small>Train Smart .. Get Stronger</small></div><div class="tt">تقرير المتدرب</div></div>
<div class="card"><h2>${escHtml(c.name)}</h2><div class="meta"><div>العمر: ${escHtml(c.age||'—')}</div><div>الطول: ${escHtml(c.height||'—')} سم</div><div>الوزن: ${escHtml(c.weight||'—')} كجم</div><div>الهدف: ${escHtml(c.notes||'—')}</div><div>الاشتراك: ${escHtml(c.membershipType||'—')}</div><div>الحالة: ${escHtml(membershipState(c).label)}</div><div>البداية: ${escHtml(c.membershipStart||'—')}</div><div>النهاية: ${escHtml(c.membershipEnd||'—')}</div><div>قيمة الاشتراك: ${escHtml(c.membershipFee||'—')} جنيه</div><div>إجمالي المدفوع: ${paid} جنيه</div></div></div>
 <h2>البرامج (${progs.length})</h2><table><tr><th>اسم البرنامج</th><th>الهدف</th><th>عدد التمارين</th></tr>${progs.map(p=>`<tr><td>${escHtml(p.name)}</td><td>${escHtml(p.goal||'—')}</td><td>${(p.items||[]).length}</td></tr>`).join('')}</table>
 <h2>سجل الأداء</h2><table><tr><th>التاريخ</th><th>التمرين</th><th>الجولات</th><th>التكرارات</th><th>الوزن</th><th>الحجم</th></tr>${logs.map(x=>`<tr><td>${escHtml(x.date)}</td><td>${escHtml(x.exercise)}</td><td>${escHtml(x.sets)}</td><td>${escHtml(x.reps)}</td><td>${escHtml(x.weight)} كجم</td><td>${escHtml(x.volume)}</td></tr>`).join('')}</table>
 <h2>القياسات</h2><table><tr><th>التاريخ</th><th>الوزن</th><th>الخصر</th><th>الصدر</th><th>الذراع</th><th>الفخذ</th></tr>${measure.map(x=>`<tr><td>${escHtml(x.date)}</td><td>${escHtml(x.weight||'—')}</td><td>${escHtml(x.waist||'—')}</td><td>${escHtml(x.chest||'—')}</td><td>${escHtml(x.arm||'—')}</td><td>${escHtml(x.thigh||'—')}</td></tr>`).join('')}</table>
 <h2>الحضور</h2><table><tr><th>التاريخ</th><th>الحالة</th><th>ملاحظات</th></tr>${att.map(x=>`<tr><td>${escHtml(x.date)}</td><td>${escHtml(x.status)}</td><td>${escHtml(x.notes||'—')}</td></tr>`).join('')}</table>
 <h2>المدفوعات</h2><table><tr><th>التاريخ</th><th>المبلغ</th><th>الطريقة</th><th>ملاحظات</th></tr>${pay.map(x=>`<tr><td>${escHtml(x.date)}</td><td>${escHtml(x.amount)} جنيه</td><td>${escHtml(x.method)}</td><td>${escHtml(x.notes||'—')}</td></tr>`).join('')}</table><p class="muted">تم إنشاء التقرير بتاريخ ${dateToday()} — البيانات من سجلات التطبيق على هذا الجهاز.</p></td></tr></tbody></table>
<div class="foot">COACH SHSHTAWY • Train Smart .. Get Stronger • <a href="https://www.instagram.com/coach_shshtawy"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg>@coach_shshtawy</a> <a href="https://www.tiktok.com/@coach_shshtawy" target="_blank" rel="noopener noreferrer" aria-label="تيك توك"><svg viewBox="0 0 24 24"><path d="M15 4c.3 2.1 1.6 3.5 3.8 3.8v2.4c-1.4.1-2.7-.3-3.9-1.1v5.6a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .9.1v2.5a2.7 2.7 0 1 0 1.9 2.6V4H15z"/></svg>TikTok</a>${WA_N?` • <a href="https://wa.me/${WA_N}"><svg viewBox="0 0 24 24"><path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6L3 21z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 8.5z"/></svg>WhatsApp</a>`:''}</div>
<button class="printbtn" onclick="window.print()">طباعة / حفظ PDF</button><script>window.onload=()=>window.print()<\/script></html>`);
 win.document.close();
}

// ===== Athlete dashboard, body measurements and progress photos =====
const ANALYTICS_STORE={measurements:'csh_measurements_v1',photos:'csh_progress_photos_v1'};
function readAnalytics(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return []}}
function writeAnalytics(k,v){localStorage.setItem(k,JSON.stringify(v))}
function openDashboard(id){go('dashboard');$('dashClient').value=id;renderDashboard()}
function selectedDashClient(){return $('dashClient')?.value||''}
function saveMeasurement(){let cid=selectedDashClient();if(!cid){toast('اختار المتدرب أولًا');return}let fields=['measureWeight','measureWaist','measureChest','measureArm','measureThigh'];let vals=fields.map(id=>$(id).value);if(vals.every(v=>v==='')){toast('أدخل قياسًا واحدًا على الأقل');return}let a=readAnalytics(ANALYTICS_STORE.measurements);a.unshift({id:'ms_'+Date.now(),clientId:cid,date:$('measureDate').value||cairoToday(),weight:vals[0],waist:vals[1],chest:vals[2],arm:vals[3],thigh:vals[4],notes:$('measureNotes').value});writeAnalytics(ANALYTICS_STORE.measurements,a);fields.forEach(id=>$(id).value='');$('measureNotes').value='';renderDashboard();toast('تم حفظ القياسات')}
function chartSvg(points,label){if(!points.length)return '<div class="empty">لا توجد بيانات كافية للرسم البياني بعد.</div>';let vals=points.map(x=>Number(x.value)).filter(Number.isFinite);if(!vals.length)return '<div class="empty">لا توجد بيانات رقمية للرسم.</div>';let min=Math.min(...vals),max=Math.max(...vals),range=max-min||1,w=600,h=170,pad=28;let coords=points.map((x,i)=>{let xx=pad+(points.length===1?(w-2*pad)/2:i*(w-2*pad)/(points.length-1));let yy=h-pad-(Number(x.value)-min)/range*(h-2*pad);return {x:xx,y:yy,...x}});let path=coords.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ');return `<div class="chart-box"><div class="muted" style="font-size:12px;margin-bottom:5px">${esc(label)} • من ${min} إلى ${max}</div><svg viewBox="0 0 ${w} ${h}" role="img"><path d="M${pad},${pad} V${h-pad} H${w-pad}" fill="none" stroke="#40516a"/><path d="${path}" fill="none" stroke="#d7ad62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${coords.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#f0cc87"><title>${esc(p.date)}: ${p.value}</title></circle>`).join('')}${coords.filter((p,i)=>i===0||i===coords.length-1).map(p=>`<text x="${p.x}" y="${h-5}" fill="#9ba8ba" font-size="10" text-anchor="middle">${esc(p.date.slice(5))}</text>`).join('')}</svg></div>`}
function renderDashboard(){let cid=selectedDashClient(),root=$('dashboardContent');if(!root)return;if(!cid){root.innerHTML='<div class="empty">اختار متدربًا لعرض لوحة تطوره.</div>';$('measurementHistory').innerHTML='';$('photoGallery').innerHTML='';return}let client=loadClients().find(c=>c.id===cid),ms=readAnalytics(ANALYTICS_STORE.measurements).filter(x=>x.clientId===cid).sort((a,b)=>a.date.localeCompare(b.date)),logs=readStore(STORE.logs).filter(x=>x.clientId===cid),photos=readAnalytics(ANALYTICS_STORE.photos).filter(x=>x.clientId===cid).sort((a,b)=>b.date.localeCompare(a.date));let first=ms.find(x=>x.weight!==''),last=[...ms].reverse().find(x=>x.weight!=='');let delta=first&&last?Number(last.weight)-Number(first.weight):null;let totalVol=logs.reduce((n,x)=>n+Number(x.volume||0),0);root.innerHTML=`<div class="dashboard-kpis"><div class="dashboard-kpi"><strong>${esc(last?.weight||client?.weight||'—')} <small>كجم</small></strong><span>آخر وزن مسجل</span></div><div class="dashboard-kpi"><strong>${delta===null?'—':(delta>0?'+':'')+delta.toFixed(1)}</strong><span>تغير الوزن منذ أول قياس (كجم)</span></div><div class="dashboard-kpi"><strong>${logs.length}</strong><span>سجلات أداء</span></div><div class="dashboard-kpi"><strong>${Math.round(totalVol).toLocaleString('en-US')}</strong><span>إجمالي حجم التدريب (كجم)</span></div></div><div class="builder"><div>${chartSvg(ms.filter(x=>x.weight!=='').map(x=>({date:x.date,value:x.weight})),'تطور وزن الجسم') }</div><div class="chart-box"><h3 style="margin-top:0">ملخص المتدرب</h3><p>الاسم: <strong>${esc(client?.name||'—')}</strong></p><p>الهدف: ${esc(client?.notes||'غير محدد')}</p><p>عدد القياسات: ${ms.length} • صور التقدم: ${photos.length}</p><p>عدد البرامج: ${clientPrograms(cid).length}</p></div></div>`;
$('measurementHistory').innerHTML=ms.length?`<div class="table-wrap"><table class="data"><thead><tr><th>التاريخ</th><th>الوزن</th><th>الخصر</th><th>الصدر</th><th>الذراع</th><th>الفخذ</th><th>ملاحظات</th></tr></thead><tbody>${[...ms].reverse().map(x=>`<tr><td>${esc(x.date)}</td><td>${x.weight||'—'}</td><td>${x.waist||'—'}</td><td>${x.chest||'—'}</td><td>${x.arm||'—'}</td><td>${x.thigh||'—'}</td><td>${esc(x.notes||'—')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">لم يتم تسجيل قياسات لهذا المتدرب بعد.</div>';
$('photoGallery').innerHTML=photos.map(x=>`<div class="progress-photo"><img src="${x.data}" alt="صورة تقدم ${esc(x.date)}"><strong>${esc(x.label||'صورة تقدم')}</strong><small class="muted" style="display:block">${esc(x.date)}</small><button class="btn danger" style="margin-top:6px;padding:5px 8px" onclick="deleteProgressPhoto('${x.id}')">حذف</button></div>`).join('')||'<div class="empty" style="grid-column:1/-1">لا توجد صور محفوظة.</div>';try{renderPhotoCompare(photos)}catch(e){}}
function saveProgressPhotos(){let cid=selectedDashClient(),files=[...($('progressPhoto').files||[])];if(!cid){toast('اختار المتدرب أولًا');return}if(!files.length){toast('اختار صورة واحدة على الأقل');return}let saved=0;files.forEach(file=>{if(!file.type.startsWith('image/'))return;let reader=new FileReader();reader.onload=()=>{let im=new Image();im.onload=async()=>{let scale=Math.min(1,1000/Math.max(im.width,im.height)),canvas=document.createElement('canvas');canvas.width=Math.round(im.width*scale);canvas.height=Math.round(im.height*scale);canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);let data=window.cshShrink?await window.cshShrink(canvas.toDataURL('image/jpeg',.82)):canvas.toDataURL('image/jpeg',.72),a=readAnalytics(ANALYTICS_STORE.photos);a.unshift({id:'ph_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),clientId:cid,date:cairoToday(),label:$('photoLabel').value||'صورة تقدم',data});try{writeAnalytics(ANALYTICS_STORE.photos,a);saved++;if(saved===files.length){$('progressPhoto').value='';renderDashboard();toast('تم حفظ الصور على الجهاز')}}catch(e){toast('مساحة التخزين ممتلئة؛ قلل عدد الصور أو حجمها')}};im.src=reader.result};reader.readAsDataURL(file)})}
function deleteProgressPhoto(id){if(!confirm('حذف صورة التقدم؟'))return;try{writeAnalytics(ANALYTICS_STORE.photos,readAnalytics(ANALYTICS_STORE.photos).filter(x=>String(x.id)!==String(id)));try{renderDashboard()}catch(e){};toast('اتشالت الصورة')}catch(e){try{toast('ماعرفناش نحذف الصورة: مساحة التخزين على الجهاز مليانة')}catch(_){}}}


function renderHomeDashboard(){
 const el=id=>document.getElementById(id);
 const pad=n=>String(n).padStart(2,'0');
 const localISO=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const clients=loadClients(),programs=typeof loadPrograms==='function'?loadPrograms():[];
 const logs=readStore(STORE.logs),schedule=readStore(STORE.schedule);
 const payments=typeof opsRead==='function'&&typeof OPS_STORE!=='undefined'?opsRead(OPS_STORE.payments):[];
 const jsDays=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 const now=new Date(),todayKey=localISO(now),todayName=jsDays[now.getDay()];
 const num=n=>Number(n||0).toLocaleString('ar-EG-u-nu-latn');
 // greeting + date
 const h=now.getHours(),greet=h<5?'سهران يا كوتش؟':h<12?'صباح الخير يا كوتش':h<18?'يوم سعيد يا كوتش':'مساء الخير يا كوتش';
 if(el('homeGreeting'))el('homeGreeting').textContent=greet;
 if(el('homeDate'))el('homeDate').textContent=now.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'Africa/Cairo'});
 // today's sessions
 const todays=schedule.filter(x=>x.day===todayName);
 if(el('homeSummary'))el('homeSummary').textContent=todays.length?`عندك ${num(todays.length)} ${todays.length===1?'حصة':'حصص'} النهارده.`:'مفيش حصص مجدولة النهارده — يوم مناسب لتصميم برامج جديدة.';
 if(el('homeTodaySub'))el('homeTodaySub').textContent=todayName+' • من الجدول الأسبوعي';
 if(el('homeToday'))el('homeToday').innerHTML=todays.length?todays.map(x=>{
  const c=clients.find(z=>z.id===x.clientId),p=programs.find(z=>z.id===x.programId);
  const done=logs.some(l=>l.date===todayKey&&l.clientId===x.clientId);
  return `<div class="home-item"><div><strong>${esc(c?.name||'متدرب محذوف')}</strong><small>${esc(p?.name||'برنامج محذوف')}</small></div>${done?'<span class="tag-mini">✓ اتسجلت</span>':`<button class="btn" onclick="homeStartLog('${esc(x.clientId)}')">سجّل الأداء</button>`}</div>`}).join(''):'<div class="empty">مفيش حصص النهارده. تقدر تضيف حصة من الجدول الأسبوعي.</div>';
 // attention: memberships + idle clients
 const memAlerts=clients.map(c=>({c,s:membershipState(c)})).filter(x=>x.s.cls==='expired'||x.s.cls==='soon').sort((a,b)=>(a.s.left??0)-(b.s.left??0));
 const lastLog={};logs.forEach(l=>{if(l.clientId&&(!lastLog[l.clientId]||l.date>lastLog[l.clientId]))lastLog[l.clientId]=l.date});
 const idle=clients.map(c=>{const d=lastLog[c.id];const gap=d?Math.floor((new Date(todayKey)-new Date(d))/86400000):null;return {c,gap}}).filter(x=>x.gap!==null&&x.gap>5).sort((a,b)=>b.gap-a.gap);
 const painList=(()=>{try{return JSON.parse(localStorage.getItem('csh_pain_v1')||'[]').filter(p=>!p.done)}catch(e){return []}})();
 const painItems=painList.slice(0,3).map(p=>{const c=clients.find(z=>z.id===p.clientId);return `<div class="home-item expired pain"><div><strong>${esc(c?c.name:'متدرب')}</strong><small>⚠️ ألم${p.exercise?' في «'+esc(p.exercise)+'»':''}${p.note?' — '+esc(p.note):''} • ${esc(p.date||'')}</small></div><button class="btn" onclick="openClientProfile('${esc(p.clientId)}')">الملف</button><button class="btn" onclick="cshPainReply('${esc(p.clientId)}')">رد سريع</button><button class="btn" onclick="cshPainDone('${esc(p.id)}')">تم ✓</button></div>`});
 const prItems=(typeof cshPrItems==='function'?cshPrItems(clients):[]).slice(0,3).map(p=>`<div class="home-item idle stall"><div><strong>${esc(p.c.name)}</strong><small>🏆 رقم قياسي: ${esc(p.exercise||'تمرين')} — ${num(p.w)} كجم (كان ${num(p.prev)})</small></div><button class="btn" onclick="cshPrCheer('${esc(p.id)}')">🔥 برافو</button><button class="btn" onclick="cshPrDone('${esc(p.id)}')">تم</button></div>`);
 const readyItems=(typeof cshReadyLow==='function'?cshReadyLow(clients):[]).map(x=>`<div class="home-item idle stall"><div><strong>${esc(x.c.name)}</strong><small>🩺 جاهزيته النهارده ضعيفة — خفّف أوزان حصته 10٪</small></div><button class="btn" onclick="openClientProfile('${esc(x.c.id)}')">الملف</button></div>`);
 const stallItems=(typeof cshStalled==='function'?cshStalled(clients,logs):[]).slice(0,3).map(x=>`<div class="home-item idle stall"><div><strong>${esc(x.c.name)}</strong><small>📌 راكد: «${esc(x.ex||'تمرين')}» ثابت على ${num(x.w)} كجم 3 حصص ورا بعض — اختار حل بضغطة:</small></div><button class="btn" onclick="cshStallAct('${esc(x.c.id)}','${esc(x.id)}','deload')">📉 Deload</button><button class="btn" onclick="cshStallAct('${esc(x.c.id)}','${esc(x.id)}','break')">🔥 كسّر الثبات</button><button class="btn" onclick="openClientProfile('${esc(x.c.id)}')">الملف</button></div>`);
 const attn=[...painItems,...(typeof cshRenewItems==='function'?cshRenewItems(clients):[]),...prItems,...readyItems,...memAlerts.map(x=>`<div class="home-item ${x.s.cls}"><div><strong>${esc(x.c.name)}</strong><small>${x.s.left===null?'':x.s.left<0?'الاشتراك منتهي منذ '+num(Math.abs(x.s.left))+' يوم':'باقي '+num(x.s.left)+' يوم على انتهاء الاشتراك'}</small></div><button class="btn" onclick="openMembership('${esc(x.c.id)}')">فتح</button></div>`),
  ...stallItems,...idle.slice(0,6).map(x=>`<div class="home-item idle"><div><strong>${esc(x.c.name)}</strong><small>آخر أداء مسجل من ${num(x.gap)} يوم</small></div><button class="btn" onclick="openClientProfile('${esc(x.c.id)}')">الملف</button></div>`)];
 if(el('homeAttention'))el('homeAttention').innerHTML=attn.length?attn.slice(0,6).join(''):`<div class="empty">${clients.length?'كله تمام — مفيش اشتراكات منتهية ولا متدربين غايبين.':'ضيف أول متدرب عشان تبدأ المتابعة هنا.'}</div>`;
 // KPIs
 const activeMem=clients.filter(c=>membershipState(c).cls!=='expired').length;
 const monthKey=todayKey.slice(0,7),revenue=payments.filter(p=>(p.date||'').startsWith(monthKey)).reduce((n,p)=>n+Number(p.amount||0),0);
 if(el('homeClients'))el('homeClients').textContent=num(clients.length);
 if(el('homeClientsSub'))el('homeClientsSub').textContent=clients.length?num(activeMem)+' اشتراك ساري':'ملفات المتدربين';
 if(el('homePrograms'))el('homePrograms').textContent=num(programs.length);
 if(el('homeProgramsSub'))el('homeProgramsSub').textContent=num(logs.length)+' سجل أداء';
 if(el('homeAlerts'))el('homeAlerts').textContent=num(memAlerts.length);
 if(el('homeAlertKpi'))el('homeAlertKpi').classList.toggle('warn',memAlerts.length>0);
 if(el('homeRevenue'))el('homeRevenue').textContent=num(revenue);
 if(el('homeRevenueSub'))el('homeRevenueSub').textContent='ج.م • '+now.toLocaleDateString('ar-EG-u-nu-latn',{month:'long'});
 // week strip (Saturday-first, matching the schedule)
 const startOffset=(now.getDay()+1)%7,weekStart=new Date(now);weekStart.setDate(now.getDate()-startOffset);
 if(el('homeWeek'))el('homeWeek').innerHTML=DAYS.map((name,i)=>{const d=new Date(weekStart);d.setDate(weekStart.getDate()+i);const key=localISO(d);
  const planned=schedule.filter(x=>x.day===name).length,done=logs.filter(l=>l.date===key).length,isToday=key===todayKey,has=planned||done;
  return `<div class="home-day ${has?'has-work':''} ${isToday?'today':''}" onclick="go('schedule')"><b>${name}</b><span class="sess">${planned?num(planned)+' حصة':'—'}</span><em>${done?'✓ '+num(done)+' سجل':'راحة'}</em></div>`}).join('');
 // recent logs
 const recent=[...logs].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,5);
 if(el('homeRecent'))el('homeRecent').innerHTML=recent.length?recent.map(x=>`<div class="home-recent-item"><div><strong>${esc(x.exercise||'تمرين')}</strong><small>${esc(x.date||'')} • ${Number(x.sets||0)} جولات × ${Number(x.reps||0)} تكرار</small></div><b>${Number(x.weight||0)} كجم</b></div>`).join(''):'<div class="empty">لا توجد سجلات أداء حتى الآن. ابدأ بتسجيل أول حصة من قسم سجل الأداء.</div>';
 // muscle distribution
 const byMuscle={};logs.forEach(x=>{let k=sectionName(x.section)||'أخرى';byMuscle[k]=(byMuscle[k]||0)+Number(x.sets||0)});
 const me=Object.entries(byMuscle).sort((a,b)=>b[1]-a[1]).slice(0,7),mx=Math.max(1,...me.map(x=>x[1]));
 if(el('homeMuscleBars'))el('homeMuscleBars').innerHTML=me.length?me.map(([k,v])=>`<div class="muscle-bar-row"><span>${esc(k)}</span><div class="muscle-bar-track"><i style="width:${Math.max(3,v/mx*100)}%"></i></div><b>${v}</b></div>`).join(''):'<div class="empty">سيظهر توزيع العضلات بعد تسجيل حصص التدريب.</div>';
 // volume chart
 const tb={};logs.forEach(x=>{const d=x.date||'';tb[d]=(tb[d]||0)+Number(x.volume||0)});
 const pts=Object.entries(tb).sort((a,b)=>a[0].localeCompare(b[0])).slice(-12);
 if(el('homeVolumeChart')){if(pts.length){const vals=pts.map(x=>x[1]),max=Math.max(1,...vals),min=Math.min(0,...vals),w=620,hh=170,p=20,
  co=vals.map((v,i)=>[p+(pts.length===1?0:i*(w-2*p)/(pts.length-1)),hh-p-(v-min)/(max-min||1)*(hh-2*p)]),path=co.map((c,i)=>(i?'L':'M')+c[0]+','+c[1]).join(' ');
  el('homeVolumeChart').innerHTML=`<svg viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none"><defs><linearGradient id="volFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d4a443" stop-opacity=".30"/><stop offset="1" stop-color="#d4a443" stop-opacity="0"/></linearGradient></defs><path d="${path} L${co[co.length-1][0]},${hh-p} L${co[0][0]},${hh-p} Z" fill="url(#volFill)"/><path d="${path}" fill="none" stroke="#d4a443" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${co.map((c,i)=>`<circle cx="${c[0]}" cy="${c[1]}" r="4" fill="#eabe66"><title>${esc(pts[i][0])}: ${Math.round(pts[i][1])} كجم</title></circle>`).join('')}</svg>`}
  else el('homeVolumeChart').innerHTML='<div class="empty">سجّل أداء التمارين ليظهر تطور حجم التدريب هنا.</div>'}
}
function homeSearchGo(){const v=(document.getElementById('homeSearch')?.value||'').trim();go('library');const s=document.getElementById('search');if(s){s.value=v;renderExercises()}}
function homeStartLog(id){go('progress');const s=document.getElementById('logClient');if(s){s.value=id;renderLogExerciseOptions();renderProgress()}}

// Save original app and initialize the added modules
window.cshOnExercises(function(){init();refreshClientSelectors();renderHomeDashboard();if($('measureDate'))$('measureDate').value=cairoToday()});

