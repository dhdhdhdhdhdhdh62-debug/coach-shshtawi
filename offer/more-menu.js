/* «اعرف أكتر» — قائمة زي قائمة الأدوات في تطبيق الكابتن: عن الكابتن / تمرين / نظام غذائي.
   صفحة العرض نفسها ما اتغيّرتش: السطر اللي تحت الهيرو هو المدخل الوحيد، وكل حاجة تانية جوه اللوحة. */
(function () {
  'use strict';
  if (window.__cshMore) return;
  window.__cshMore = 1;

  var PROGS = [{"name":"فل بادي يومين","level":"مبتدئ","goal":"عام","note":"يومين في الأسبوع جسم كامل، كل يوم بيمر على الجسم كله. للمشغول جداً أو الراجع بعد انقطاع.","days":[{"n":"يوم 1","f":"جسم كامل أ","m":["رجل","صدر","ضهر","كتف","بطن"],"c":5},{"n":"يوم 2","f":"جسم كامل ب","m":["رجل","صدر","ضهر","كتف","بطن"],"c":5}],"total":10},{"name":"فل بادي 3 أيام","level":"مبتدئ","goal":"عام","note":"ثلاثة أيام جسم كامل: صدر وضهر ورجل وكتف وبطن. للمبتدئ والمتوسط، ولو وقتك ضيق.","days":[{"n":"يوم 1","f":"فل بادي A","m":["رجل","صدر","ضهر","كتف","بطن"],"c":5},{"n":"يوم 2","f":"فل بادي B","m":["رجل","صدر","ضهر","كتف","بطن"],"c":5},{"n":"يوم 3","f":"فل بادي C","m":["رجل","صدر","ضهر","كتف","بطن"],"c":5}],"total":15},{"name":"علوي / سفلي / فل 3 أيام","level":"مبتدئ","goal":"عام","note":"يوم علوي، يوم سفلي، ويوم جسم كامل. لأول شهرين في الجيم، تمارين أساسية بتعلمك الحركة قبل الوزن التقيل.","days":[{"n":"يوم 1","f":"علوي","m":["صدر","ضهر","كتف","باي"],"c":4},{"n":"يوم 2","f":"سفلي","m":["رجل","سمانة"],"c":4},{"n":"يوم 3","f":"جسم كامل","m":["رجل","صدر","ضهر","كتف","بطن"],"c":5}],"total":13},{"name":"5×5 للمبتدئين","level":"مبتدئ","goal":"قوة","note":"ثلاثة أيام على الأساسيات: سكوات وبنش ورفعة ميتة وضغط كتف وتجديف. للمبتدئ اللي عايز يبني قوة من أول شهر، نفس الحركات كل أسبوع وبتزيد وزن.","days":[{"n":"يوم 1","f":"A","m":["رجل","صدر","ضهر"],"c":3},{"n":"يوم 2","f":"B","m":["رجل","كتف","ضهر"],"c":3},{"n":"يوم 3","f":"A","m":["رجل","صدر","ضهر"],"c":3}],"total":9},{"name":"وزن الجسم 3 أيام","level":"مبتدئ","goal":"عام","note":"ثلاثة أيام من غير أوزان: ضغط بأنواعه، سكوات، بطن وبلانك، وتجديف مقلوب. محتاج عقلة أو ترابيزة متينة للتجديف المقلوب. مناسب للبيت أو السفر.","days":[{"n":"يوم 1","f":"A","m":["صدر","ضهر","رجل","بطن"],"c":5},{"n":"يوم 2","f":"B","m":["صدر","بطن"],"c":5},{"n":"يوم 3","f":"C","m":["تراي","كتف","رجل","بطن"],"c":5}],"total":15},{"name":"دفع / سحب / رجل 3 أيام","level":"متوسط","goal":"تضخيم","note":"يوم دفع للصدر والكتف والتراي، يوم سحب للضهر والباي، ويوم رجل — كل عضلة مرة واحدة في الأسبوع. مناسب أكتر للي بيفضّل حصة مركزة لعضلة واحدة.","days":[{"n":"يوم 1","f":"دفع","m":["صدر","كتف","تراي"],"c":5},{"n":"يوم 2","f":"سحب","m":["ضهر","كتف","باي","بطن"],"c":5},{"n":"يوم 3","f":"رجل","m":["رجل","سمانة"],"c":5}],"total":15},{"name":"أمامي / خلفي 4 أيام","level":"متوسط","goal":"تضخيم","note":"الأمامي: صدر وكتف ورجل قدام وباي وبطن. الخلفي: ضهر ورجل خلفي وأرداف وتراي. للي عايز توازن بين اللي قدام واللي ورا ويمنع ضعف الضهر.","days":[{"n":"يوم 1","f":"أمامي A","m":["رجل","صدر","كتف","بطن"],"c":5},{"n":"يوم 2","f":"خلفي A","m":["رجل","ضهر","باي","كتف"],"c":5},{"n":"يوم 3","f":"أمامي B","m":["رجل","صدر","كتف","تراي","بطن"],"c":5},{"n":"يوم 4","f":"خلفي B","m":["رجل","ضهر","باي","بطن"],"c":5}],"total":20},{"name":"علوي / سفلي 4 أيام","level":"متوسط","goal":"تضخيم","note":"الجسم نصفين: يوم للنص العلوي ويوم للسفلي. متوازن وسهل تلتزم بيه.","days":[{"n":"يوم 1","f":"علوي 1","m":["صدر","ضهر","كتف","باي","تراي"],"c":5},{"n":"يوم 2","f":"سفلي 1","m":["رجل","سمانة","بطن"],"c":5},{"n":"يوم 3","f":"علوي 2","m":["صدر","ضهر","كتف","باي","تراي"],"c":5},{"n":"يوم 4","f":"سفلي 2","m":["رجل","سمانة","بطن"],"c":5}],"total":20},{"name":"أرداف ورجل 4 أيام","level":"متوسط","goal":"تضخيم","note":"أربعة أيام كلها رجل وأرداف: هيب ثرست، روماني، سكوات بلغاري، وعزل للأرداف والسمانة. للي عايز يكبّر الأرداف والرجل ويحسّن شكلهم.","days":[{"n":"يوم 1","f":"أرداف A","m":["رجل","سمانة"],"c":5},{"n":"يوم 2","f":"رجل B","m":["رجل","سمانة"],"c":5},{"n":"يوم 3","f":"أرداف C","m":["رجل","سمانة"],"c":5},{"n":"يوم 4","f":"رجل D","m":["رجل","سمانة"],"c":5}],"total":20},{"name":"برو سبليت 5 أيام","level":"متوسط","goal":"تضخيم","note":"كل يوم عضلة كبيرة لوحدها: صدر، ضهر، كتف، دراع، ورجل. للي عنده سنة خبرة تقريباً وعايز يكبّر ويحسّن شكل كل عضلة لوحدها.","days":[{"n":"يوم 1","f":"صدر","m":["صدر"],"c":5},{"n":"يوم 2","f":"ضهر","m":["ضهر"],"c":5},{"n":"يوم 3","f":"كتف","m":["كتف"],"c":5},{"n":"يوم 4","f":"دراع","m":["باي","تراي"],"c":5},{"n":"يوم 5","f":"رجل","m":["رجل","سمانة"],"c":5}],"total":25},{"name":"دفع / سحب / رجل 6 أيام","level":"متوسط","goal":"تضخيم","note":"كل مجموعة عضلية مرتين في الأسبوع، دفع وسحب ورجل مرتين. من أشهر الأنظمة، وللمتوسط والمتقدم اللي عايز حجم أكبر.","days":[{"n":"يوم 1","f":"دفع أ","m":["صدر","كتف","تراي","بطن"],"c":5},{"n":"يوم 2","f":"سحب أ","m":["ضهر","باي","بطن"],"c":5},{"n":"يوم 3","f":"رجل أ","m":["رجل","بطن"],"c":5},{"n":"يوم 4","f":"دفع ب","m":["صدر","كتف","تراي","بطن"],"c":5},{"n":"يوم 5","f":"سحب ب","m":["ضهر","باي","بطن"],"c":5},{"n":"يوم 6","f":"رجل ب","m":["رجل","بطن"],"c":5}],"total":30},{"name":"PHUL 4 أيام","level":"متقدم","goal":"قوة وتضخيم","note":"يومين تقيلين للقوة بتكرارات قليلة، ويومين حجم بتكرارات أعلى. للي خلص مرحلة المبتدئ وعايز يزود القوة والحجم مع بعض.","days":[{"n":"يوم 1","f":"علوي قوة","m":["صدر","ضهر","كتف","باي"],"c":4},{"n":"يوم 2","f":"سفلي قوة","m":["رجل","سمانة"],"c":4},{"n":"يوم 3","f":"علوي تضخيم","m":["صدر","ضهر","كتف","تراي","باي"],"c":5},{"n":"يوم 4","f":"سفلي تضخيم","m":["رجل","سمانة","بطن"],"c":5}],"total":18},{"name":"أرنولد 6 أيام","level":"متقدم","goal":"تضخيم","note":"صدر وضهر، كتف ودراع، ورجل — كل مجموعة عضلية مرتين في الأسبوع. للي بقاله فترة بيتمرن وعايز حجم أكبر بعضلة عضلة، مش للمبتدئ.","days":[{"n":"يوم 1","f":"صدر + ضهر","m":["صدر","ضهر"],"c":6},{"n":"يوم 2","f":"كتف + دراع","m":["كتف","باي","تراي"],"c":5},{"n":"يوم 3","f":"رجل","m":["رجل","سمانة"],"c":5},{"n":"يوم 4","f":"صدر + ضهر","m":["صدر","ضهر"],"c":6},{"n":"يوم 5","f":"كتف + دراع","m":["كتف","باي","تراي"],"c":5},{"n":"يوم 6","f":"رجل","m":["رجل","سمانة"],"c":5}],"total":32}];

  /* صور كروت الأنظمة الـ13 — نفس تايلات الكابتن في ../coach-app/cards/ */
  var TILES = {'فلبادييومين':'t01','فلبادي3أيام':'t02','دفع/سحب/رجل3أيام':'t03','علوي/سفلي/فل3أيام':'t04','5×5للمبتدئين':'t05','وزنالجسم3أيام':'t06','أمامي/خلفي4أيام':'t07','علوي/سفلي4أيام':'t08','أردافورجل4أيام':'t09','PHUL4أيام':'t10','بروسبليت5أيام':'t11','دفع/سحب/رجل6أيام':'t12','أرنولد6أيام':'t13'};
  function tileNorm(n) { return String(n || '').replace(/[\s\u0640\u200c\u200f]/g, '').replace(/[\u0660-\u0669]/g, function (d) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)) }).toUpperCase() }
  function tileOf(n) {
    var k = tileNorm(n), hit = '';
    Object.keys(TILES).forEach(function (t) { if (tileNorm(t) === k) hit = TILES[t] });
    return hit ? '../coach-app/cards/' + hit + '.webp?v=2' : '';
  }


  var CSS = ''
  + ':where(#cshMoreSheet) :where(*,:before,:after){box-sizing:border-box}'
  + ':where(#cshMoreSheet) :where(div,section,p,h3,h4,ul,li,figure){margin:0;padding:0}'
  + ':where(#cshMoreSheet) :where(button){font:inherit;color:inherit;background:transparent;border:0;margin:0;padding:0;appearance:none;-webkit-appearance:none}'
  + '.hero .wrap.cshHeroWrap{position:relative}'
  + '.cshMenuBtn{position:absolute;z-index:2;top:8px;left:20px;display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 13px;'
  + 'border-radius:13px;border:1.5px solid #c8952f;background:linear-gradient(180deg,#fffaf1,#f6e5cc);color:#7d420e;'
  + 'font:800 13.5px/1 Changa,Tahoma,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(80,45,10,.14);'
  + 'appearance:none;-webkit-appearance:none;-webkit-tap-highlight-color:transparent;white-space:nowrap}'
  + '.cshMenuBtn svg{width:18px;height:18px;flex:0 0 auto}'
  + '.cshMenuBtn:active{transform:translateY(1px)}'
  + '@media (max-width:379px){.cshMenuBtn span{display:none}.cshMenuBtn{width:44px;padding:0;justify-content:center}}'
  + '#cshMoreSheet{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center}'
  + '#cshMoreSheet[hidden]{display:none}'
  + '.cshMoreBg{position:absolute;inset:0;background:rgba(32,15,3,.55)}'
  + '.cshMoreBox{position:relative;width:100%;max-width:760px;max-height:90dvh;overflow-y:auto;overscroll-behavior:contain;'
  + 'background:#fdf6ea;border-radius:22px 22px 0 0;border-top:3px solid #c8952f;'
  + 'padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.28);animation:cshMoreUp .26s ease}'
  + '@keyframes cshMoreUp{from{transform:translateY(28px);opacity:.6}to{transform:none;opacity:1}}'
  + '@media (prefers-reduced-motion:reduce){.cshMoreBox{animation:none}}'
  + '@media (min-width:760px){#cshMoreSheet{align-items:center}.cshMoreBox{border:2px solid #c8952f;border-radius:22px;max-height:86vh;padding:20px 22px}'
  + '.cshMoreHead{margin:-20px -22px 12px;padding:20px 22px 12px}}'
  + '.cshMoreHead{display:flex;align-items:center;gap:10px;position:sticky;top:0;z-index:5;background:#fdf6ea;'
  + 'margin:-14px -14px 12px;padding:14px 14px 12px;border-bottom:1px solid #e8d3b1}'
  + '.cshMoreHead h3{margin:0;flex:1;font:800 20px/1.3 Changa,Tahoma,sans-serif;color:#3b2108}'
  + '.cshMoreHead h3 small{display:block;font:400 12.5px/1.5 "IBM Plex Sans Arabic",Tahoma,sans-serif;color:#7a5a35;margin-top:2px}'
  + '.cshMoreX{width:36px;height:36px;flex:0 0 auto;border-radius:50%;border:1px solid #e0c49c;background:#fff8ec;color:#7d420e;font:700 16px/1 sans-serif;cursor:pointer}'
  + '.cshRow{background:#fff8ec;border:1px solid #e0c49c;border-radius:16px;margin-bottom:10px;overflow:hidden}'
  + '.cshRow.open{border-color:#c8952f;box-shadow:0 8px 22px rgba(120,70,20,.12)}'
  + '.cshRowHd{display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;background:transparent;border:0;cursor:pointer;text-align:right;font-family:inherit;-webkit-tap-highlight-color:transparent}'
  + '.cshRow{padding:0}'
  + '.cshRowIc{width:42px;height:42px;border-radius:13px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;'
  + 'background:linear-gradient(180deg,#ffe1a9,#eeb257);color:#5a2f06;box-shadow:inset 0 0 0 1px #ffffff66}'
  + '.cshRowIc svg{width:23px;height:23px}'
  + '.cshRowTx{flex:1;min-width:0}'
  + '.cshRowTx b{display:block;font:800 17px/1.3 Changa,Tahoma,sans-serif;color:#3b2108}'
  + '.cshRowTx i{display:block;font-style:normal;font-size:12.5px;line-height:1.5;color:#7a5a35;margin-top:2px}'
  + '.cshRowCh{flex:0 0 auto;width:20px;height:20px;color:#a8752f;transition:transform .22s}'
  + '.cshRowCh svg,.cshProgCh svg{width:20px;height:20px;display:block}'
  + '.cshRow.open .cshRowCh{transform:rotate(180deg)}'
  + '.cshRowBody{padding:14px 14px 16px;border-top:1px dashed #e8d3b1}'
  + '.cshShot{max-width:330px;aspect-ratio:4/5;margin:0 auto 14px;border-radius:20px;overflow:hidden;border:3px solid #c8952f;background:#f3dfc2;box-shadow:0 12px 26px #0000001a}'
  + '.cshShot img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 20%}'
  + '.cshChips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;list-style:none;margin:0 0 4px;padding:0}'
  + '.cshChips li{font-size:12.5px;font-weight:600;color:#6b4a24;background:#fff8ec;border:1px solid #e0c49c;border-radius:999px;padding:5px 12px}'
  + '.cshSecH{display:flex;align-items:center;gap:8px;margin:22px 0 10px}'
  + '.cshSecH::before{content:"";width:16px;height:3px;border-radius:2px;background:#c8952f;flex:0 0 auto}'
  + '.cshSecH h4{margin:0;font:800 16px/1.3 Changa,Tahoma,sans-serif;color:#7d420e}'
  + '.cshQuote p{margin:0 0 10px;font-size:14.5px;line-height:1.95;color:#4a2c0f}'
  + '.cshQuote p:last-child{margin-bottom:0}'
  + '.cshCard{background:#fffdf8;border:1px solid #ecd7b6;border-radius:14px;padding:12px 13px;margin-top:9px;box-shadow:0 2px 6px rgba(120,70,20,.05)}'
  + '.cshCard b{display:block;font:800 15px/1.45 Changa,Tahoma,sans-serif;color:#3b2108;margin-bottom:3px}'
  + '.cshCard p{margin:0;font-size:14px;line-height:1.9;color:#5f4226}'
  + '.cshLead{margin:0 0 4px;font-size:14px;line-height:1.9;color:#5f4226}'
  + '.cshGroup{display:flex;align-items:center;gap:8px;margin:16px 0 2px;font:800 13px/1 Changa,Tahoma,sans-serif;color:#8a6a45}'
  + '.cshGroup::after{content:"";flex:1;height:1px;background:#e8d3b1}'
  + '.cshProg{border:1px solid #ecd7b6;border-radius:14px;background:#fffdf8;margin-top:8px;overflow:hidden}'
  + '.cshProg.open{border-color:#c8952f;box-shadow:0 6px 18px rgba(120,70,20,.1)}'
  + '.cshProgHd{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border:0;background:transparent;cursor:pointer;text-align:right;font-family:inherit;-webkit-tap-highlight-color:transparent}'
  + '.cshProgImg{flex:0 0 auto;height:44px;width:auto;max-width:104px;object-fit:cover;object-position:center;border-radius:9px;border:2px solid #e3c795;background:#f3dfc2;display:block}'
  + '.cshProgName{flex:1;min-width:0;font:800 15px/1.35 Changa,Tahoma,sans-serif;color:#3b2108}'
  + '.cshProgMeta{display:block;font:600 12px/1.5 "IBM Plex Sans Arabic",Tahoma,sans-serif;color:#8a6a45;margin-top:2px}'
  + '.cshProgCh{flex:0 0 auto;width:18px;height:18px;color:#a8752f;transition:transform .22s}'
  + '.cshProg.open .cshProgCh{transform:rotate(180deg)}'
  + '.cshProgBody{padding:0 12px 13px;border-top:1px dashed #e8d3b1;padding-top:11px}'
  + '.cshTags{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}'
  + '.cshTags span{font-size:11.5px;font-weight:700;color:#7d420e;background:#fff3dc;border:1px solid #e6cfa8;border-radius:999px;padding:3px 10px}'
  + '.cshNote{margin:0 0 8px;font-size:13.5px;line-height:1.85;color:#5f4226}'
  + '.cshSplitLine{margin:0 0 8px;padding:8px 10px;background:#fff3dc;border:1px solid #e6cfa8;border-radius:10px;font-size:12.5px;line-height:1.8;color:#6b4a24}'
  + '.cshSplitLine i{display:inline-block;margin-inline-start:5px;font-style:normal;font:800 10.5px/1.7 Changa,Tahoma,sans-serif;color:#7d420e;background:#fffdf8;border:1px solid #e6cfa8;border-radius:999px;padding:0 7px;white-space:nowrap}'
  + '.cshDay{display:flex;gap:9px;align-items:flex-start;padding:9px 0;border-bottom:1px dashed #ecd7b6}'
  + '.cshDay:last-child{border-bottom:0;padding-bottom:2px}'
  + '.cshDayN{flex:0 0 auto;font:800 11.5px/1.6 Changa,Tahoma,sans-serif;color:#7d420e;background:#f7e7d0;border:1px solid #e0c49c;border-radius:8px;padding:2px 8px;white-space:nowrap}'
  + '.cshDayB{min-width:0}'
  + '.cshDayT{display:flex;align-items:baseline;gap:8px;justify-content:space-between;margin-bottom:4px}'
  + '.cshDayT b{font:800 13.5px/1.4 Changa,Tahoma,sans-serif;color:#3b2108}'
  + '.cshDayT i{font-style:normal;font-size:11.5px;color:#8a6a45;white-space:nowrap}'
  
  + '.cshMus{display:flex;flex-wrap:wrap;gap:4px}'
  + '.cshMus span{font-size:11px;background:#fff3dc;border:1px solid #e6cfa8;border-radius:999px;padding:2px 8px;color:#6b4a24}'
  + '.cshPrice{display:flex;align-items:center;gap:10px;background:linear-gradient(180deg,#fff3dc,#f9e6c4);border:1px solid #e0c49c;border-radius:14px;padding:10px 13px;margin-top:12px}'
  + '.cshPrice b{font:800 24px/1 Changa,Tahoma,sans-serif;color:#7d420e}'
  + '.cshPrice>span{font-size:12.5px;line-height:1.6;color:#6b4a24}'
  + '.cshPrice i{display:block;font-style:normal;font-size:11.5px;color:#8a6a45;margin-top:2px}'
  + '.cshBtns{display:grid;gap:8px;margin-top:10px}'
  + '.cshCta{display:block;width:100%;text-align:center;text-decoration:none;border-radius:12px;padding:13px;border:0;cursor:pointer;'
  + 'background:linear-gradient(180deg,#ffd88f,#f4a72a 55%,#e08f1c);color:#2a1504;font:800 15px/1 Changa,Tahoma,sans-serif;box-shadow:0 6px 14px rgba(200,120,20,.28)}'
  + '.cshCta.alt{background:transparent;border:1.5px solid #c8952f;color:#7d420e;box-shadow:none}'
  + '.cshContact{display:grid;gap:8px;margin-top:16px}'
  + '.cshSplits{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:7px}'
  + '.cshSplit{display:flex;align-items:flex-start;gap:9px;background:#fffdf8;border:1px solid #ecd7b6;border-radius:12px;padding:8px 10px}'
  + '.cshSplitN{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:#f7e7d0;border:1px solid #e0c49c;color:#7d420e;font:800 11.5px/22px Changa,Tahoma,sans-serif;text-align:center}'
  + '.cshSplitB{min-width:0}'
  + '.cshSplitT{display:block;font-size:12.5px;line-height:1.7;color:#5f4226}'
  + '.cshSplitD{display:inline-block;margin-top:3px;font:800 10.5px/1.7 Changa,Tahoma,sans-serif;color:#7d420e;background:#fff3dc;border:1px solid #e6cfa8;border-radius:999px;padding:0 7px;white-space:nowrap}'
  + '@media(min-width:600px){#cshMoreSheet .cshSplits{grid-template-columns:1fr 1fr}}'
  + 'body.cshMoreLock{overflow:hidden}';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var WA = '201211066612';

  var ICON_PERSON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.4c0-3.6 3.2-6 7.2-6s7.2 2.4 7.2 6"/></svg>';
  var ICON_LIST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>';
  var ICON_DUMB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.4v5.2M6.4 6.6v10.8M17.6 6.6v10.8M21 9.4v5.2M6.4 12h11.2"/></svg>';
  var ICON_FOOD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8.4c-1.2-1.5-3-2.2-4.6-1.6C5.2 7.6 4.1 9.7 4.1 12.2c0 4 3.2 8 6.4 8 .9 0 1.2-.4 1.5-.4s.6.4 1.5.4c3.2 0 6.4-4 6.4-8 0-2.5-1.1-4.6-3.3-5.4-1.6-.6-3.4.1-4.6 1.6z"/><path d="M12 8.4V5.2"/><path d="M12 5.2c1.7 0 2.8-1 2.8-2.6-1.7 0-2.8 1-2.8 2.6z"/></svg>';
  var ICON_TRAIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5 5 13.5h5.5L10 21.5l8-11H12.5z"/></svg>';


  var ABOUT_HTML = ''
    + '<figure class="cshShot"><img src="img/coach-about.webp" alt="كوتش ششتاوي" width="660" height="825" loading="lazy" decoding="async"></figure>'
    + '<ul class="cshChips"><li>تدريب أونلاين</li><li>متابعة أسبوعية</li><li>تطبيق باسمك</li></ul>'
    + '<div class="cshSecH"><h4>مين أنا</h4></div>'
    + '<div class="cshQuote">'
    + '<p>أنا كوتش ششتاوي.</p>'
    + '<p>أكتر حاجة بتضايقني هي اللي بيبدأ بحماس ويختفي بعد أسبوعين. وده مش لأنه مش عايز، ده لأن محدش بيسأل عليه بعد ما ياخد البرنامج ويمشي.</p>'
    + '<p>عشان كده عملت التطبيق. تمرينك قدامي، والأوزان قدامي، ولو لقيتك واقف بكلّمك وأعدّل معاك على طول.</p>'
    + '<p>مش هسيبك لوحدك في نص الطريق. ولو غبت، أنا اللي هكلمك.</p>'
    + '</div>'
    + '<div class="cshSecH"><h4>الشغل مبني على إيه</h4></div>'
    + '<div class="cshCard"><b>مكتبة تمارين كاملة</b><p>مش هتقف قدام الجهاز محتار. كل تمرين متشرح لك: تعمله إزاي، بيشغّل إيه، وتاخد بالك من إيه.</p></div>'
    + '<div class="cshCard"><b>كله في موبايلك</b><p>تمرينك وأكلك في مكان واحد، وإنت بتسجل والكابتن متابع معاك.</p></div>'
    + '<div class="cshCard"><b>برنامجك بيمشي معاك</b><p>مش ورقة تاخدها وخلاص، الأوزان والعدّات بتتظبط على قدك.</p></div>'
    + '<div class="cshSecH"><h4>أسلوب الكابتن</h4></div>'
    + '<div class="cshCard"><b>على مقاسك</b><p>مستواك إيه، فاضي كام يوم، وبتتمرن فين.. وعلى أساسهم نبدأ.</p></div>'
    + '<div class="cshCard"><b>الأرقام بتتكلم</b><p>سجّل وزنك وعدّاتك، وسيب الباقي على الكابتن يظبطه.</p></div>'
    + '<div class="cshCard"><b>كل أسبوع نطمن عليك</b><p>قول لنا وزنك وحاسس بإيه، ولو محتاجين نغير حاجة نغيرها.</p></div>'
    + '<div class="cshCard"><b>غبت؟ هنسأل عليك</b><p>كلنا بنكسّل، المهم ترجع، والكابتن معاك.</p></div>'
    + '<div class="cshContact">'
    + '<a class="cshCta" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('عايز أعرف أكتر يا كابتن') + '" target="_blank" rel="noopener">كلّم الكابتن على واتساب</a>'
    + '</div>';

  /* التقسيمات الجاهزة — نفس نص وصور شريط «تمرين بس» القديم */
  var SPLITS = [
    {"s": "اليومين فل بادي: صدر، ضهر، كتف، رجل، بطن.", "d": "2 أيام في الأسبوع", "a": "فل بادي يومين"},
    {"s": "كل يوم فل بادي: صدر، ضهر، كتف، رجل، بطن.", "d": "3 أيام في الأسبوع", "a": "فل بادي 3 أيام"},
    {"s": "دفع: صدر، كتف، تراي · سحب: ضهر، باي، بطن · رجل: رجل، سمانة.", "d": "3 أيام في الأسبوع", "a": "دفع / سحب / رجل 3 أيام"},
    {"s": "علوي: صدر، ضهر، كتف، باي · سفلي: رجل، سمانة · فل بادي: كل الجسم.", "d": "3 أيام في الأسبوع", "a": "علوي / سفلي / فل 3 أيام"},
    {"s": "يوم 1 و3: رجل، صدر، ضهر · يوم 2: رجل، كتف، ضهر.", "d": "3 أيام في الأسبوع", "a": "5×5 للمبتدئين"},
    {"s": "يوم 1: صدر، ضهر، رجل، بطن · يوم 2: صدر، بطن · يوم 3: كتف، تراي، رجل، بطن.", "d": "3 أيام في الأسبوع", "a": "وزن الجسم 3 أيام"},
    {"s": "يومين أمامي: صدر، كتف، رجل أمامي، بطن · يومين خلفي: ضهر، باي، رجل خلفي.", "d": "4 أيام في الأسبوع", "a": "أمامي / خلفي 4 أيام"},
    {"s": "يومين علوي: صدر، ضهر، كتف، باي، تراي · يومين سفلي: رجل، سمانة، بطن.", "d": "4 أيام في الأسبوع", "a": "علوي / سفلي 4 أيام"},
    {"s": "كل يوم رجل وأرداف: أرداف، فخذ أمامي وخلفي، سمانة.", "d": "4 أيام في الأسبوع", "a": "أرداف ورجل 4 أيام"},
    {"s": "يومين علوي: صدر، ضهر، كتف، باي، تراي · يومين سفلي: رجل، سمانة، بطن.", "d": "4 أيام في الأسبوع", "a": "PHUL 4 أيام"},
    {"s": "يوم لكل عضلة: صدر · ضهر · كتف · باي وتراي · رجل.", "d": "5 أيام في الأسبوع", "a": "برو سبليت 5 أيام"},
    {"s": "كل تقسيمة مرتين: دفع (صدر، كتف، تراي) · سحب (ضهر، باي) · رجل (رجل، بطن).", "d": "6 أيام في الأسبوع", "a": "دفع / سحب / رجل 6 أيام"},
    {"s": "صدر وضهر · كتف وذراع · رجل — وكل واحدة مرتين.", "d": "6 أيام في الأسبوع", "a": "أرنولد 6 أيام"}
  ];

  var SPLIT_BY_NAME = {};
  SPLITS.forEach(function (x) { SPLIT_BY_NAME[x.a] = x; });
  function splitFor(name) { return SPLIT_BY_NAME[name] || null; }

  function daysWord(n) { return n === 2 ? 'يومين' : String(n) + ' أيام'; }

  function dayHTML(d) {
    var mus = d.m.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('');
    var focus = (d.f && d.f !== d.n) ? '<b>' + esc(d.f) + '</b>' : '<b>' + esc(d.n) + '</b>';
    return '<div class="cshDay"><span class="cshDayN">' + esc(d.n) + '</span>'
      + '<div class="cshDayB"><div class="cshDayT">' + focus
      + '<i>' + esc(String(d.c)) + ' تمارين</i></div>'
      + '<span class="cshMus">' + mus + '</span>'
      + '</div></div>';
  }

  function progHTML(p, i) {
    var days = p.days.map(dayHTML).join('');
    var sp = splitFor(p.name);
    var wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('عايز أشترك في برنامج ' + p.name + ' (149 جنيه) يا كابتن');
    var art = tileOf(p.name);
    return '<article class="cshProg" data-p="' + i + '">'
      + '<button type="button" class="cshProgHd" aria-expanded="false">'
      + (art ? '<img class="cshProgImg" src="' + art + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">' : '')
      + '<span class="cshProgName">' + esc(p.name)
      + '<span class="cshProgMeta">' + esc(daysWord(p.days.length)) + ' · ' + esc(String(p.total)) + ' تمرين · ' + esc(p.level) + '</span></span>'
      + '<span class="cshProgCh">' + CHEV + '</span></button>'
      + '<div class="cshProgBody" hidden>'
      + '<div class="cshTags"><span>' + esc(p.level) + '</span><span>' + esc(p.goal) + '</span><span>' + esc(String(p.days.length)) + ' أيام في الأسبوع</span></div>'
      + (sp ? '<p class="cshSplitLine">' + esc(sp.s) + ' <i>' + esc(sp.d) + '</i></p>' : '')
      + '<p class="cshNote">' + esc(p.note) + '</p>'
      + '<div class="cshDays">' + days + '</div>'
      + '<div class="cshBtns">'
      + '<a class="cshCta" href="#plans" data-csh-goto="1">اشترك</a>'
      + '<a class="cshCta alt" href="' + wa + '" target="_blank" rel="noopener">اسأل الكابتن على واتساب</a>'
      + '</div></div></article>';
  }

  var PROGS_HTML = (function () {
    var out = '<p class="cshLead">13 برنامج تمرين جاهز على حسب أيامك وهدفك. دوس على أي برنامج تشوف أيامه ومجموعات العضلات وعدد التمارين.</p>';
    var levels = ['مبتدئ', 'متوسط', 'متقدم'];
    levels.forEach(function (lv) {
      var items = PROGS.map(function (p, i) { return [p, i]; }).filter(function (x) { return x[0].level === lv; });
      if (!items.length) return;
      out += '<div class="cshGroup">' + esc(lv) + '</div>';
      out += items.map(function (x) { return progHTML(x[0], x[1]); }).join('');
    });
    return out;
  })();

  /* التمرين بس: السعر والاشتراك — بيتحطوا بعد البرامج الـ13 في نفس السطر */
  var TRAIN_HTML = ''
    + '<div class="cshPrice"><b>149</b><span>جنيه في الشهر<i>الدفع إنستاباي أو فودافون كاش، والكابتن بيفعّل الاشتراك بعد ما يوصله التحويل.</i></span></div>'
    + '<div class="cshBtns">'
    + '<a class="cshCta" href="../trainee-app/join.html?mode=train&amp;src=offer">اشترك الآن</a>'
    + '<a class="cshCta alt" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('عايز أعرف أكتر عن نظام التمرين بس يا كابتن') + '" target="_blank" rel="noopener">اسأل الكابتن على واتساب</a>'
    + '</div>';

  /* النظام الغذائي بس — نفس نص وسعر بوكس الإضافات في الصفحة */
  var DIET_HTML = ''
    + '<p class="cshLead">نظام غذائي حسب هدفك.</p>'
    + '<div class="cshPrice"><b>149</b><span>جنيه في الشهر<i>الدفع إنستاباي أو فودافون كاش، والكابتن بيفعّل الاشتراك بعد ما يوصله التحويل.</i></span></div>'
    + '<div class="cshBtns">'
    + '<a class="cshCta" href="../trainee-app/nutrition-intake.html?system=' + encodeURIComponent('نظام غذائي بس') + '&amp;src=offer">اشترك الآن</a>'
    + '<a class="cshCta alt" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('عايز أعرف أكتر عن النظام الغذائي بس يا كابتن') + '" target="_blank" rel="noopener">اسأل الكابتن على واتساب</a>'
    + '</div>';

  function openSheet() {
    var sh = document.getElementById('cshMoreSheet');
    if (!sh) return;
    sh.hidden = false;
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingLeft = sbw > 0 ? sbw + 'px' : '';
    document.body.classList.add('cshMoreLock');
    var x = sh.querySelector('.cshMoreX');
    if (x) try { x.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeSheet() {
    var sh = document.getElementById('cshMoreSheet');
    if (!sh) return;
    sh.hidden = true;
    document.body.style.paddingLeft = '';
    document.body.classList.remove('cshMoreLock');
    var b = document.querySelector('.cshMenuBtn');
    if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  }

  function toggleRow(row, on) {
    if (!row) return;
    var body = row.querySelector('.cshRowBody');
    var hd = row.querySelector('.cshRowHd');
    var open = (on == null) ? !row.classList.contains('open') : on;
    row.classList.toggle('open', open);
    if (body) body.hidden = !open;
    if (hd) hd.setAttribute('aria-expanded', open ? 'true' : 'false');
    /* صف واحد مفتوح بس — عشان الصفحة متبقاش مزدحمة */
    if (open) {
      Array.prototype.forEach.call(document.querySelectorAll('#cshMoreSheet .cshRow'), function (r) {
        if (r !== row) toggleRow(r, false);
      });
    }
  }

  function toggleProg(card) {
    if (!card) return;
    var body = card.querySelector('.cshProgBody');
    var hd = card.querySelector('.cshProgHd');
    var open = !card.classList.contains('open');
    card.classList.toggle('open', open);
    if (body) body.hidden = !open;
    if (hd) hd.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      Array.prototype.forEach.call(document.querySelectorAll('#cshMoreSheet .cshProg'), function (c) {
        if (c !== card) {
          c.classList.remove('open');
          var b = c.querySelector('.cshProgBody'); if (b) b.hidden = true;
          var h = c.querySelector('.cshProgHd'); if (h) h.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function build() {
    if (document.getElementById('cshMoreSheet')) return;
    var st = document.createElement('style');
    st.id = 'cshMoreCss';
    st.textContent = CSS;
    document.head.appendChild(st);

    /* المدخل: سطر تحت الهيرو، تحت لينك حاسبة السعرات */
    var heroWrap = document.querySelector('.hero .wrap');
    if (heroWrap) {
      heroWrap.classList.add('cshHeroWrap');
      var open = document.createElement('button');
      open.type = 'button';
      open.className = 'cshMenuBtn';
      open.setAttribute('aria-haspopup', 'dialog');
      open.setAttribute('aria-label', 'اعرف أكتر — الكابتن والتمرين والنظام');
      open.innerHTML = ICON_LIST + '<span>اعرف أكتر</span>';
      open.addEventListener('click', openSheet);
      heroWrap.insertBefore(open, heroWrap.firstChild);
    }

    var sheet = document.createElement('div');
    sheet.id = 'cshMoreSheet';
    sheet.hidden = true;
    sheet.innerHTML = '<div class="cshMoreBg" data-csh-close="1"></div>'
      + '<div class="cshMoreBox" role="dialog" aria-modal="true" aria-labelledby="cshMoreT">'
      + '<div class="cshMoreHead"><h3 id="cshMoreT">اعرف أكتر<small>عن الكابتن والتمرين والنظام</small></h3>'
      + '<button type="button" class="cshMoreX" aria-label="إغلاق" data-csh-close="1">✕</button></div>'
      + '<div class="cshRows">'
      + '<div class="cshRow" data-k="about"><button type="button" class="cshRowHd" aria-expanded="false" aria-controls="cshRowAbout">'
      + '<span class="cshRowIc">' + ICON_PERSON + '</span>'
      + '<span class="cshRowTx"><b>عن الكابتن</b><i>مين هو، والشغل مبني على إيه، وأسلوبه</i></span>'
      + '<span class="cshRowCh">' + CHEV + '</span></button>'
      + '<div class="cshRowBody" id="cshRowAbout" hidden>' + ABOUT_HTML + '</div></div>'
      + '<div class="cshRow" data-k="train"><button type="button" class="cshRowHd" aria-expanded="false" aria-controls="cshRowTrain">'
      + '<span class="cshRowIc">' + ICON_DUMB + '</span>'
      + '<span class="cshRowTx"><b>تمرين</b><i>13 برنامج جاهز — 149 جنيه في الشهر</i></span>'
      + '<span class="cshRowCh">' + CHEV + '</span></button>'
      + '<div class="cshRowBody" id="cshRowTrain" hidden>' + PROGS_HTML + TRAIN_HTML + '</div></div>'
      + '<div class="cshRow" data-k="diet"><button type="button" class="cshRowHd" aria-expanded="false" aria-controls="cshRowDiet">'
      + '<span class="cshRowIc">' + ICON_FOOD + '</span>'
      + '<span class="cshRowTx"><b>نظام غذائي</b><i>حسب هدفك — 149 جنيه في الشهر</i></span>'
      + '<span class="cshRowCh">' + CHEV + '</span></button>'
      + '<div class="cshRowBody" id="cshRowDiet" hidden>' + DIET_HTML + '</div></div>'
      + '</div></div>';
    document.body.appendChild(sheet);

    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-csh-close]')) { closeSheet(); return; }
      var goto = e.target.closest('[data-csh-goto]');
      if (goto) { closeSheet(); return; }
      var ph = e.target.closest('.cshProgHd');
      if (ph) { toggleProg(ph.closest('.cshProg')); return; }
      var rh = e.target.closest('.cshRowHd');
      if (rh) { toggleRow(rh.closest('.cshRow')); return; }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !sheet.hidden) closeSheet();
    });
  }

  /* مدخل من برّه: أي عنصر في الصفحة يفتح اللوحة على سطر معيّن (about / train / diet) */
  window.__cshMoreOpen = function (key) {
    var sh = document.getElementById('cshMoreSheet');
    if (!sh) return;
    openSheet();
    if (!key) return;
    var row = sh.querySelector('.cshRow[data-k="' + key + '"]');
    if (!row) return;
    toggleRow(row, true);
    var box = sh.querySelector('.cshMoreBox');
    if (!box) return;
    var head = sh.querySelector('.cshMoreHead');
    var r = row.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.scrollTop += (r.top - b.top) - (head ? head.offsetHeight : 0) - 8;
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
