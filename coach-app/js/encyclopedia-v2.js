/* =====================================================================
   COACH SHSHTAWY — Exercise Encyclopedia Layer (Phase 2)
   Additive module. Does NOT rename/remove any existing function or
   localStorage key. New keys: csh_exercise_overrides_v1,
   csh_exercise_media_v1, csh_encyclopedia_meta_v1, csh_exercise_intel_settings_v1
   Internal sections: Core · Exercises · Anatomy · Filters · Alternatives ·
   Programs · Trainee · Intelligence · Tests
   ===================================================================== */
(()=>{
'use strict';
// Apply the same readable animation tempo to locally cached SVG motion in coach view.
if(!window.__CSH_MOTION_PACER__){
  window.__CSH_MOTION_PACER__=true;
  const paceMotionImage=img=>{
    const src=img&&img.getAttribute('src')||''; if(!img||img.dataset.cshPaced||!src.includes('/assets/motion-v2/')||!src.endsWith('.svg'))return;
    img.dataset.cshPaced='loading';
    const source=img.src;
    const cachedMotion=('caches' in window?caches.match(source):Promise.resolve(null));
    cachedMotion.then(cached=>cached||fetch(source,{signal:(window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(10000):undefined)}))
      .then(r=>{if(!r||!r.ok)throw new Error('motion-unavailable');return r.text();})
      .then(svg=>{const blob=new Blob([svg.replace(/\.72s/g,'3.2s')],{type:'image/svg+xml'});img.src=URL.createObjectURL(blob);img.dataset.cshPaced='yes';})
      .catch(()=>{img.dataset.cshPaced='fallback';});
  };
  const scanMotionImages=root=>{
    if(root.nodeType===1&&root.matches&&root.matches('img'))paceMotionImage(root);
    if(root.querySelectorAll)root.querySelectorAll('img').forEach(paceMotionImage);
  };
  if(document.documentElement){
    scanMotionImages(document.documentElement);
    new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(scanMotionImages))).observe(document.documentElement,{childList:true,subtree:true});
  }
}
const ENC_DERIVED={"320":{"p":["chest_mid"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"1":{"p":["chest_upper"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["barbell","bench"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"2":{"p":["chest_upper"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"3":{"p":["chest_upper"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"4":{"p":["chest_upper"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["smith"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"5":{"p":["chest_upper"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"6":{"p":["chest_upper"],"s":["front_delt"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym","home"]},"7":{"p":["chest_upper"],"s":["front_delt"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"8":{"p":["chest_upper"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["barbell","bench"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"10":{"p":["chest_upper"],"s":["front_delt","triceps","abs_upper"],"st":["rotator_cuff","core"],"eq":["bench"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym","home"]},"11":{"p":["chest_mid"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["barbell","bench"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"12":{"p":["chest_mid"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"13":{"p":["chest_mid"],"s":["front_delt"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym","home"]},"15":{"p":["chest_mid"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"16":{"p":["chest_mid"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"17":{"p":["chest_mid"],"s":["front_delt"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"18":{"p":["chest_mid"],"s":["front_delt"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"20":{"p":["chest_mid"],"s":["front_delt","triceps"],"st":["rotator_cuff"],"eq":["smith"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"21":{"p":["chest_mid"],"s":["triceps","front_delt"],"st":["rotator_cuff"],"eq":["dumbbell"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"24":{"p":["chest_mid"],"s":["front_delt","triceps","abs_upper"],"st":["rotator_cuff","core"],"eq":["bodyweight"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"25":{"p":["chest_mid"],"s":["front_delt","triceps"],"st":["rotator_cuff","core"],"eq":["bodyweight"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym","home"]},"28":{"p":["chest_lower"],"s":["triceps","front_delt"],"st":["rotator_cuff"],"eq":["barbell","bench"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"29":{"p":["chest_lower"],"s":["triceps","front_delt"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"33":{"p":["chest_lower"],"s":["front_delt"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"35":{"p":["chest_lower"],"s":["triceps","front_delt"],"st":["rotator_cuff","core"],"eq":["dip_bars"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"36":{"p":["chest_lower"],"s":["triceps","front_delt"],"st":["rotator_cuff"],"eq":["dip_bars","plate"],"d":"Advanced","t":"Compound","m":"Push","loc":["gym"]},"37":{"p":["chest_lower"],"s":["triceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"38":{"p":["chest_lower"],"s":["triceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"39":{"p":["chest_lower"],"s":["triceps","front_delt"],"st":["rotator_cuff","core"],"eq":["bench"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"40":{"p":["lats"],"s":["biceps","mid_back","forearm_flexors"],"st":["rotator_cuff"],"eq":["pullup_bar"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym","home"]},"41":{"p":["lats"],"s":["biceps","mid_back","forearm_flexors"],"st":["rotator_cuff"],"eq":["pullup_bar"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym","home"]},"42":{"p":["lats"],"s":["biceps","mid_back"],"st":["rotator_cuff","forearm_flexors"],"eq":["pullup_bar"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym","home"]},"44":{"p":["lats"],"s":["biceps","mid_back"],"st":["rotator_cuff","forearm_flexors"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"46":{"p":["lats"],"s":["biceps","mid_back"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"47":{"p":["lats"],"s":["biceps","mid_back"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"48":{"p":["lats"],"s":["biceps","mid_back"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"50":{"p":["lats"],"s":["triceps"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"51":{"p":["lats"],"s":["triceps"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"52":{"p":["lats"],"s":["chest_mid","triceps"],"st":[],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"53":{"p":["mid_back","lats"],"s":["biceps","lower_back","rear_delt"],"st":["rotator_cuff","forearm_flexors","core"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym"]},"54":{"p":["mid_back","lats"],"s":["lower_back","biceps"],"st":["rotator_cuff","forearm_flexors","core"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym"]},"56":{"p":["mid_back","lats"],"s":["biceps","rear_delt"],"st":["rotator_cuff","forearm_flexors","lower_back","core"],"eq":["landmine"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym"]},"57":{"p":["mid_back","lats"],"s":["biceps","rear_delt"],"st":["rotator_cuff","forearm_flexors","lower_back","core"],"eq":["dumbbell"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym","home"]},"58":{"p":["mid_back","lats"],"s":["biceps"],"st":["rotator_cuff","forearm_flexors","lower_back","core"],"eq":["landmine"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym"]},"60":{"p":["mid_back","lats"],"s":["rear_delt","biceps"],"st":["rotator_cuff","forearm_flexors"],"eq":["dumbbell","bench"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym","home"]},"61":{"p":["mid_back","lats"],"s":["rear_delt","biceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"62":{"p":["mid_back","lats"],"s":["biceps"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"63":{"p":["mid_back","lats"],"s":["rear_delt","biceps"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"64":{"p":["mid_back","lats"],"s":["biceps"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"65":{"p":["mid_back","lats"],"s":["biceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Pull","loc":["gym"]},"68":{"p":["mid_back","lats"],"s":["biceps","rear_delt"],"st":["rotator_cuff","forearm_flexors"],"eq":["suspension","barbell"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym"]},"70":{"p":["upper_traps"],"s":["forearm_flexors","side_delt"],"st":[],"eq":["barbell"],"d":"Intermediate","t":"Isolation","m":"Pull","loc":["gym"]},"71":{"p":["upper_traps"],"s":["forearm_flexors"],"st":[],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"73":{"p":["upper_traps"],"s":["forearm_flexors"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"75":{"p":["lower_back","upper_traps","glutes"],"s":["hamstrings","forearm_flexors"],"st":["core"],"eq":["barbell","rack"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"76":{"p":["upper_traps","forearm_flexors","core"],"s":["abs_upper","glutes","quads"],"st":["obliques"],"eq":["dumbbell","kettlebell"],"d":"Beginner","t":"Compound","m":"Carry","loc":["gym","home"]},"77":{"p":["mid_traps"],"s":["rear_delt","side_delt"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"78":{"p":["mid_traps"],"s":["rear_delt"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"82":{"p":["lower_back","glutes","hamstrings"],"s":["upper_traps","forearm_flexors"],"st":["core"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"83":{"p":["lower_back"],"s":["hamstrings","glutes"],"st":["core","forearm_flexors"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"84":{"p":["lower_back"],"s":["glutes","hamstrings"],"st":[],"eq":["back_ext_bench"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"85":{"p":["lower_back"],"s":["glutes","hamstrings"],"st":["core"],"eq":["back_ext_bench","plate"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"86":{"p":["lower_back"],"s":["glutes"],"st":[],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Hinge","loc":["gym"]},"87":{"p":["lower_back"],"s":["glutes","hamstrings"],"st":[],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Hinge","loc":["gym"]},"89":{"p":["lower_back"],"s":["glutes","abs_upper"],"st":["core","abductors"],"eq":["bodyweight"],"d":"Beginner","t":"Compound","m":"Hinge","loc":["gym","home"]},"91":{"p":["front_delt"],"s":["side_delt","triceps","chest_upper","abs_upper"],"st":["rotator_cuff","core","lower_back"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"92":{"p":["front_delt"],"s":["side_delt","triceps"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym","home"]},"95":{"p":["front_delt"],"s":["side_delt","rear_delt","triceps"],"st":["rotator_cuff"],"eq":["dumbbell"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym","home"]},"96":{"p":["front_delt"],"s":["side_delt","triceps"],"st":["rotator_cuff"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"97":{"p":["front_delt"],"s":["side_delt","triceps"],"st":["rotator_cuff"],"eq":["smith"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym"]},"98":{"p":["front_delt"],"s":["side_delt","triceps","abs_upper"],"st":["rotator_cuff","core","lower_back"],"eq":["kettlebell"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym","home"]},"99":{"p":["front_delt"],"s":["side_delt","triceps","quads"],"st":["rotator_cuff","core","lower_back"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"101":{"p":["front_delt"],"s":["chest_upper","triceps","abs_upper"],"st":["rotator_cuff","core","lower_back"],"eq":["landmine"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"102":{"p":["front_delt"],"s":["chest_upper","side_delt"],"st":["rotator_cuff"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym","home"]},"104":{"p":["front_delt"],"s":["chest_upper"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"105":{"p":["front_delt"],"s":["side_delt","triceps"],"st":["rotator_cuff","core","lower_back"],"eq":["bodyweight"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym","home"]},"107":{"p":["side_delt"],"s":["upper_traps"],"st":["rotator_cuff"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym","home"]},"109":{"p":["side_delt"],"s":["upper_traps"],"st":["rotator_cuff"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym","home"]},"110":{"p":["side_delt"],"s":["upper_traps"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"111":{"p":["side_delt"],"s":["upper_traps"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"113":{"p":["side_delt"],"s":["upper_traps","biceps","front_delt"],"st":["rotator_cuff","forearm_flexors"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Pull","loc":["gym"]},"116":{"p":["rear_delt"],"s":["mid_back","mid_traps"],"st":["rotator_cuff"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"117":{"p":["rear_delt"],"s":["mid_back","mid_traps"],"st":["rotator_cuff"],"eq":["dumbbell","bench"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"118":{"p":["rear_delt"],"s":["mid_back","mid_traps"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"119":{"p":["rear_delt"],"s":["mid_back"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"121":{"p":["rear_delt"],"s":["mid_back","mid_traps"],"st":["rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"124":{"p":["rear_delt"],"s":["mid_back","mid_traps"],"st":[],"eq":["band"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"125":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["dumbbell","bench"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"127":{"p":["biceps"],"s":["forearm_flexors"],"st":["core"],"eq":["barbell"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"128":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"130":{"p":["biceps"],"s":["forearm_flexors"],"st":["core"],"eq":["barbell"],"d":"Intermediate","t":"Isolation","m":"Pull","loc":["gym"]},"132":{"p":["biceps"],"s":["forearm_flexors"],"st":["core"],"eq":["ez_bar"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"133":{"p":["biceps"],"s":["forearm_flexors"],"st":["core"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"134":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["ez_bar","preacher_bench"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"135":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"136":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"137":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["dumbbell","bench"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"138":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"139":{"p":["biceps"],"s":["forearm_flexors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"142":{"p":["brachialis","biceps"],"s":["forearm_extensors"],"st":["core"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"144":{"p":["brachialis","biceps"],"s":["forearm_extensors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym"]},"145":{"p":["brachialis","biceps"],"s":["forearm_extensors"],"st":["core"],"eq":["barbell"],"d":"Intermediate","t":"Isolation","m":"Pull","loc":["gym"]},"149":{"p":["triceps"],"s":[],"st":["core"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym","home"]},"151":{"p":["triceps"],"s":[],"st":["core"],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"154":{"p":["triceps"],"s":["front_delt"],"st":[],"eq":["ez_bar","bench"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"155":{"p":["triceps"],"s":[],"st":["core"],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"156":{"p":["triceps"],"s":["chest_mid","front_delt"],"st":["rotator_cuff"],"eq":["barbell","bench"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"159":{"p":["triceps"],"s":["chest_mid","front_delt"],"st":["rotator_cuff","core"],"eq":["bodyweight"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym","home"]},"161":{"p":["triceps"],"s":["front_delt","chest_lower"],"st":["rotator_cuff","core"],"eq":["bench"],"d":"Beginner","t":"Compound","m":"Push","loc":["gym","home"]},"162":{"p":["triceps"],"s":["chest_lower","front_delt"],"st":["rotator_cuff","core"],"eq":["dip_bars"],"d":"Intermediate","t":"Compound","m":"Push","loc":["gym"]},"165":{"p":["triceps"],"s":["forearm_extensors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"166":{"p":["triceps"],"s":["forearm_extensors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"168":{"p":["triceps"],"s":["forearm_extensors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"169":{"p":["triceps"],"s":["forearm_extensors"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym"]},"170":{"p":["triceps"],"s":["rear_delt"],"st":[],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Push","loc":["gym","home"]},"172":{"p":["forearm_flexors"],"s":[],"st":[],"eq":["barbell"],"d":"Intermediate","t":"Isolation","m":"Isolation","loc":["gym"]},"173":{"p":["forearm_flexors"],"s":[],"st":[],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"176":{"p":["forearm_flexors"],"s":[],"st":[],"eq":["gripper"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"177":{"p":["forearm_flexors"],"s":[],"st":[],"eq":["plate"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"178":{"p":["forearm_flexors"],"s":["lats"],"st":[],"eq":["pullup_bar"],"d":"Beginner","t":"Isolation","m":"Pull","loc":["gym","home"]},"179":{"p":["forearm_flexors"],"s":["forearm_extensors"],"st":[],"eq":["wrist_roller"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"180":{"p":["forearm_extensors"],"s":[],"st":[],"eq":["barbell"],"d":"Intermediate","t":"Isolation","m":"Isolation","loc":["gym"]},"181":{"p":["forearm_extensors"],"s":[],"st":[],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"184":{"p":["abs_upper"],"s":["obliques"],"st":[],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Core","loc":["gym","home"]},"187":{"p":["abs_upper"],"s":["obliques"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Core","loc":["gym"]},"188":{"p":["abs_upper"],"s":["obliques"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Core","loc":["gym"]},"191":{"p":["abs_upper"],"s":["abs_lower","quads"],"st":[],"eq":["bodyweight"],"d":"Intermediate","t":"Isolation","m":"Core","loc":["gym","home"]},"192":{"p":["abs_lower"],"s":["forearm_flexors","quads","abs_upper"],"st":["rotator_cuff"],"eq":["pullup_bar"],"d":"Intermediate","t":"Isolation","m":"Core","loc":["gym","home"]},"193":{"p":["abs_lower"],"s":["forearm_flexors","abs_upper"],"st":["rotator_cuff"],"eq":["pullup_bar"],"d":"Intermediate","t":"Isolation","m":"Core","loc":["gym","home"]},"194":{"p":["abs_lower"],"s":["quads","abs_upper"],"st":[],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Core","loc":["gym","home"]},"195":{"p":["abs_lower"],"s":["abs_upper","quads"],"st":[],"eq":["captain_chair"],"d":"Intermediate","t":"Isolation","m":"Core","loc":["gym"]},"196":{"p":["abs_lower"],"s":["abs_upper"],"st":[],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Core","loc":["gym","home"]},"199":{"p":["abs_lower"],"s":["quads"],"st":[],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Core","loc":["gym","home"]},"202":{"p":["obliques"],"s":["abs_upper","abs_lower"],"st":["core"],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Rotation","loc":["gym","home"]},"204":{"p":["obliques"],"s":["abs_upper"],"st":[],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Core","loc":["gym","home"]},"207":{"p":["obliques"],"s":["abs_upper","abs_lower"],"st":["core"],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Rotation","loc":["gym","home"]},"208":{"p":["obliques"],"s":["abs_upper","front_delt"],"st":["core","rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Rotation","loc":["gym"]},"209":{"p":["obliques"],"s":["abs_upper","front_delt"],"st":["core","rotator_cuff"],"eq":["cable"],"d":"Beginner","t":"Compound","m":"Rotation","loc":["gym"]},"212":{"p":["obliques"],"s":["side_delt","glutes"],"st":["core","rotator_cuff"],"eq":["bodyweight"],"d":"Intermediate","t":"Compound","m":"Core","loc":["gym","home"]},"213":{"p":["obliques"],"s":["forearm_flexors","upper_traps"],"st":["core"],"eq":["dumbbell","kettlebell"],"d":"Beginner","t":"Compound","m":"Carry","loc":["gym","home"]},"214":{"p":["core","abs_upper"],"s":["front_delt","glutes","lower_back"],"st":["rotator_cuff"],"eq":["bodyweight"],"d":"Beginner","t":"Compound","m":"Core","loc":["gym","home"]},"216":{"p":["core","abs_upper"],"s":["quads"],"st":[],"eq":["bodyweight"],"d":"Beginner","t":"Compound","m":"Core","loc":["gym","home"]},"217":{"p":["core","abs_upper"],"s":["quads"],"st":[],"eq":["bodyweight"],"d":"Intermediate","t":"Compound","m":"Core","loc":["gym","home"]},"218":{"p":["core","abs_upper"],"s":["lats","front_delt"],"st":["rotator_cuff"],"eq":["ab_wheel"],"d":"Intermediate","t":"Compound","m":"Core","loc":["gym","home"]},"220":{"p":["core","quads","front_delt"],"s":[],"st":[],"eq":["bodyweight"],"d":"Beginner","t":"Compound","m":"Conditioning","loc":["gym","home"]},"222":{"p":["quads","glutes"],"s":["hamstrings","lower_back","adductors"],"st":["core"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym"]},"223":{"p":["quads"],"s":["glutes","abs_upper","lower_back"],"st":["core"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym"]},"225":{"p":["quads"],"s":["glutes","abs_upper","adductors"],"st":["core"],"eq":["dumbbell","kettlebell"],"d":"Beginner","t":"Compound","m":"Squat","loc":["gym","home"]},"227":{"p":["quads"],"s":["glutes","hamstrings"],"st":["core"],"eq":["smith"],"d":"Beginner","t":"Compound","m":"Squat","loc":["gym"]},"228":{"p":["quads","glutes"],"s":["hamstrings","adductors"],"st":[],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Squat","loc":["gym"]},"229":{"p":["quads"],"s":["glutes"],"st":[],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Squat","loc":["gym"]},"231":{"p":["quads"],"s":["glutes"],"st":[],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Squat","loc":["gym"]},"233":{"p":["quads"],"s":[],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"235":{"p":["quads"],"s":["glutes","hamstrings"],"st":["core","abductors","adductors"],"eq":["dumbbell"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym","home"]},"236":{"p":["quads"],"s":["glutes","hamstrings"],"st":["core","abductors","adductors"],"eq":["dumbbell"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym","home"]},"237":{"p":["quads"],"s":["glutes","hamstrings","adductors"],"st":["core","abductors"],"eq":["dumbbell","bench"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym","home"]},"238":{"p":["quads"],"s":["glutes","hamstrings"],"st":["core","abductors","adductors"],"eq":["dumbbell"],"d":"Beginner","t":"Compound","m":"Squat","loc":["gym","home"]},"239":{"p":["quads"],"s":["glutes"],"st":["core"],"eq":["bodyweight"],"d":"Beginner","t":"Compound","m":"Squat","loc":["gym","home"]},"246":{"p":["quads","glutes"],"s":["calves","hamstrings"],"st":["core"],"eq":["box"],"d":"Intermediate","t":"Compound","m":"Conditioning","loc":["gym","home"]},"247":{"p":["quads","glutes"],"s":["calves","hamstrings"],"st":["core","forearm_flexors","obliques","upper_traps"],"eq":["sled"],"d":"Intermediate","t":"Compound","m":"Carry","loc":["gym"]},"248":{"p":["hamstrings"],"s":["glutes","lower_back","forearm_flexors"],"st":["core"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"250":{"p":["hamstrings"],"s":["glutes","lower_back"],"st":["core","forearm_flexors"],"eq":["dumbbell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym","home"]},"252":{"p":["hamstrings"],"s":["glutes","lower_back","abductors"],"st":["core"],"eq":["dumbbell","kettlebell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym","home"]},"253":{"p":["hamstrings"],"s":["calves"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"254":{"p":["hamstrings"],"s":["calves"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"258":{"p":["hamstrings"],"s":["glutes","calves"],"st":["core","lower_back"],"eq":["bodyweight"],"d":"Advanced","t":"Isolation","m":"Isolation","loc":["gym","home"]},"259":{"p":["hamstrings"],"s":["glutes","lower_back","calves"],"st":["core"],"eq":["bodyweight"],"d":"Advanced","t":"Isolation","m":"Isolation","loc":["gym","home"]},"261":{"p":["glutes"],"s":["hamstrings","quads","abductors"],"st":["core"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"262":{"p":["glutes"],"s":["hamstrings"],"st":["core"],"eq":["machine"],"d":"Beginner","t":"Compound","m":"Hinge","loc":["gym"]},"264":{"p":["glutes"],"s":["hamstrings"],"st":["core"],"eq":["bodyweight"],"d":"Beginner","t":"Compound","m":"Hinge","loc":["gym","home"]},"266":{"p":["glutes","hamstrings","quads"],"s":["adductors","lower_back"],"st":["core","forearm_flexors"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym"]},"267":{"p":["glutes"],"s":["hamstrings","lower_back","front_delt"],"st":["core","forearm_flexors"],"eq":["kettlebell"],"d":"Intermediate","t":"Compound","m":"Hinge","loc":["gym","home"]},"268":{"p":["glutes"],"s":["hamstrings"],"st":["core","abductors"],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Hinge","loc":["gym"]},"275":{"p":["adductors"],"s":[],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"277":{"p":["adductors"],"s":["quads","glutes"],"st":["core"],"eq":["dumbbell","kettlebell"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym","home"]},"278":{"p":["adductors"],"s":["quads","glutes"],"st":["core","abductors"],"eq":["dumbbell"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym","home"]},"282":{"p":["abductors"],"s":["glutes"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"283":{"p":["abductors"],"s":["glutes"],"st":[],"eq":["cable"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"284":{"p":["abductors"],"s":["glutes"],"st":[],"eq":["band"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"288":{"p":["calves"],"s":[],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"292":{"p":["calves"],"s":[],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"293":{"p":["calves"],"s":[],"st":["core"],"eq":["dumbbell"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"294":{"p":["calves"],"s":[],"st":["core"],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"295":{"p":["calves"],"s":["quads"],"st":["core","rotator_cuff"],"eq":["jump_rope"],"d":"Beginner","t":"Compound","m":"Conditioning","loc":["gym","home"]},"296":{"p":["soleus"],"s":[],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"297":{"p":["soleus"],"s":[],"st":[],"eq":["dumbbell","bench"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"299":{"p":["tibialis"],"s":[],"st":[],"eq":["bodyweight"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"300":{"p":["tibialis"],"s":[],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"302":{"p":["neck"],"s":[],"st":[],"eq":["plate"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"303":{"p":["neck"],"s":[],"st":[],"eq":["plate"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"304":{"p":["neck"],"s":[],"st":[],"eq":["plate"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym","home"]},"306":{"p":["neck"],"s":["upper_traps"],"st":[],"eq":["machine"],"d":"Beginner","t":"Isolation","m":"Isolation","loc":["gym"]},"309":{"p":["glutes","hamstrings","quads","upper_traps"],"s":["front_delt","forearm_flexors","abs_upper"],"st":["core"],"eq":["barbell"],"d":"Advanced","t":"Compound","m":"Hinge","loc":["gym"]},"310":{"p":["glutes","hamstrings","quads","upper_traps"],"s":["front_delt","forearm_flexors"],"st":["core"],"eq":["barbell"],"d":"Advanced","t":"Compound","m":"Hinge","loc":["gym"]},"314":{"p":["quads","glutes","front_delt"],"s":["triceps","hamstrings"],"st":["core","lower_back"],"eq":["barbell"],"d":"Intermediate","t":"Compound","m":"Squat","loc":["gym"]},"315":{"p":["chest_mid","quads","core"],"s":["triceps","hamstrings"],"st":["rotator_cuff"],"eq":["bodyweight"],"d":"Intermediate","t":"Compound","m":"Conditioning","loc":["gym","home"]},"316":{"p":["core","front_delt","obliques"],"s":[],"st":["rotator_cuff"],"eq":["kettlebell"],"d":"Advanced","t":"Compound","m":"Core","loc":["gym","home"]},"318":{"p":["abs_upper","lats","front_delt"],"s":["triceps","obliques"],"st":["core","rotator_cuff"],"eq":["medicine_ball"],"d":"Intermediate","t":"Compound","m":"Conditioning","loc":["gym","home"]},"319":{"p":["front_delt","forearm_flexors","core"],"s":["obliques"],"st":["rotator_cuff"],"eq":["battle_rope"],"d":"Intermediate","t":"Compound","m":"Conditioning","loc":["gym"]}};
const ENC_DICT={"MUSCLES": {"chest_upper": ["الصدر العلوي", "Upper Chest", "chest"], "chest_mid": ["الصدر الأوسط", "Mid Chest", "chest"], "chest_lower": ["الصدر السفلي", "Lower Chest", "chest"], "front_delt": ["الكتف الأمامي", "Front Delts", "shoulders"], "side_delt": ["الكتف الجانبي", "Side Delts", "shoulders"], "rear_delt": ["الكتف الخلفي", "Rear Delts", "shoulders"], "rotator_cuff": ["الكفة المدورة", "Rotator Cuff", "shoulders"], "upper_traps": ["الترابيز العلوي", "Upper Traps", "back"], "mid_traps": ["الترابيز الأوسط والسفلي", "Mid & Lower Traps", "back"], "lats": ["الجناحان (العضلة العريضة)", "Lats", "back"], "mid_back": ["منتصف الظهر (المعينية)", "Mid Back / Rhomboids", "back"], "lower_back": ["أسفل الظهر (الناصبة)", "Lower Back / Erectors", "back"], "biceps": ["الباي", "Biceps", "arms"], "brachialis": ["العضدية والعضدية الكعبرية", "Brachialis & Brachioradialis", "arms"], "triceps": ["التراي", "Triceps", "arms"], "forearm_flexors": ["باطن الساعد", "Forearm Flexors", "arms"], "forearm_extensors": ["ظهر الساعد", "Forearm Extensors", "arms"], "abs_upper": ["البطن العلوي", "Upper Abs", "core"], "abs_lower": ["البطن السفلي", "Lower Abs", "core"], "obliques": ["جوانب البطن", "Obliques", "core"], "core": ["ثبات الجذع (الكور)", "Core Stability", "core"], "quads": ["الفخذ الأمامي", "Quadriceps", "legs"], "hamstrings": ["الفخذ الخلفي", "Hamstrings", "legs"], "glutes": ["الأرداف", "Glutes", "legs"], "adductors": ["الفخذ الداخلي", "Adductors", "legs"], "abductors": ["الفخذ الخارجي", "Abductors", "legs"], "calves": ["السمانة (الغاستروكنيميوس)", "Calves – Gastrocnemius", "legs"], "soleus": ["السولس", "Soleus", "legs"], "tibialis": ["الساق الأمامية", "Tibialis", "legs"], "neck": ["الرقبة", "Neck", "neck"]}, "EQUIP": {"bodyweight": ["وزن الجسم", "Bodyweight", true], "barbell": ["بار", "Barbell", false], "dumbbell": ["دمبل", "Dumbbell", true], "kettlebell": ["كيتل بيل", "Kettlebell", true], "ez_bar": ["بار EZ", "EZ Bar", false], "cable": ["كابل", "Cable", false], "machine": ["جهاز", "Machine", false], "smith": ["سميث", "Smith Machine", false], "bench": ["بنش", "Bench", true], "pullup_bar": ["بار عقلة", "Pull-Up Bar", true], "dip_bars": ["متوازي", "Dip Bars", false], "rings": ["حلقات", "Rings", true], "suspension": ["حبال تعليق", "Suspension Trainer", true], "band": ["باند مطاطي", "Resistance Band", true], "plate": ["بليت", "Weight Plate", true], "landmine": ["لاندماين", "Landmine", false], "rack": ["رف / راك", "Power Rack", false], "box": ["صندوق / بنش للصعود", "Box / Step", true], "swiss_ball": ["سويس بول", "Swiss Ball", true], "slider": ["سلايدر", "Sliders", true], "ab_wheel": ["عجلة بطن", "Ab Wheel", true], "medicine_ball": ["كرة طبية", "Medicine Ball", true], "jump_rope": ["حبل قفز", "Jump Rope", true], "sled": ["زلاجة", "Sled", false], "battle_rope": ["حبال المعركة", "Battle Ropes", false], "neck_harness": ["حزام رقبة", "Neck Harness", false], "gripper": ["جريبر", "Hand Gripper", true], "wrist_roller": ["وريست رولر", "Wrist Roller", true], "preacher_bench": ["بنش بريتشر", "Preacher Bench", false], "back_ext_bench": ["كرسي هايبر", "Back-Extension Bench", false], "captain_chair": ["كرسي الكابتن", "Captain’s Chair", false], "wall": ["حائط", "Wall", true]}};
const MUSCLES=ENC_DICT.MUSCLES, EQUIP=ENC_DICT.EQUIP;
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const say=m=>{try{typeof toast==='function'?toast(m):alert(m)}catch(e){}};
const todayStr=()=>cairoToday();

/* ============================ CORE ============================ */
const KEYS={overrides:'csh_exercise_overrides_v1',media:'csh_exercise_media_v1',meta:'csh_encyclopedia_meta_v1',intel:'csh_exercise_intel_settings_v1',
 // existing keys (read-only knowledge; never renamed)
 logs:'csh_logs_v1',clients:'csh_clients_v1',programs:'coachShshtawyPrograms',fav:'csh_exercise_favorites_v1'};
const Core={
 read(k,def){try{const v=JSON.parse(localStorage.getItem(k));return v==null?def:v}catch(e){return def}},
 write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){say('تعذر الحفظ: مساحة التخزين ممتلئة. صدّر نسخة احتياطية وحرر مساحة.');return false}},
 logs(){const a=Core.read(KEYS.logs,[]);return Array.isArray(a)?a:[]},
 clients(){const a=Core.read(KEYS.clients,[]);return Array.isArray(a)?a:[]},
 programs(){const a=Core.read(KEYS.programs,[]);return Array.isArray(a)?a:[]},
 // Safe, additive migration: only stamps metadata. Existing data is never rewritten.
 migrate(){const m=Core.read(KEYS.meta,null);if(!m||!m.version){Core.write(KEYS.meta,{version:2,schema:'exercise-db-v2',migratedAt:new Date().toISOString(),note:'additive only — legacy keys untouched'})}},
 norm(s){return String(s??'').toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/كيبل/g,'كابل').replace(/دمبلز/g,'دمبل').replace(/\s+/g,' ').trim()}
};
const L={
 diff:{Beginner:'مبتدئ',Intermediate:'متوسط',Advanced:'متقدم'},
 type:{Compound:'مركّب',Isolation:'عزل'},
 pat:{Push:'دفع',Pull:'سحب',Squat:'سكوات',Hinge:'هنج (مفصل الورك)',Rotation:'دوران/مقاومة دوران',Carry:'حمل',Core:'ثبات الجذع',Isolation:'عزل مفصل واحد',Conditioning:'لياقة/كارديو'},
 loc:{gym:'الجيم',home:'المنزل'},
 role:{p:'أساسية',s:'مساعدة',st:'مثبتة'},
 grp:{chest:'الصدر',shoulders:'الأكتاف',back:'الظهر',arms:'الذراعان',core:'البطن والجذع',legs:'الرجلان',neck:'الرقبة'},
 lvlMap:{'مبتدئ':'Beginner','متوسط':'Intermediate','متقدم':'Advanced'}
};
const mAr=k=>MUSCLES[k]?MUSCLES[k][0]:k, mEn=k=>MUSCLES[k]?MUSCLES[k][1]:k;
const eAr=k=>EQUIP[k]?EQUIP[k][0]:k;
const DIFF_ORDER={Beginner:1,Intermediate:2,Advanced:3};

/* ========================= EXERCISES ========================== */
let CACHE=null;
function overrides(){const o=Core.read(KEYS.overrides,{});return o&&typeof o==='object'?o:{}}
function mediaStore(){const o=Core.read(KEYS.media,{});return o&&typeof o==='object'?o:{}}
function splitSteps(txt){
 const parts=String(txt||'').split(/(?<=[\.!؟])\s+/).map(s=>s.trim().replace(/\.$/,'')).filter(Boolean),out=[];
 parts.forEach(p=>{if(p.length>140&&p.includes(' ثم ')){const i=p.indexOf(' ثم ');out.push(p.slice(0,i).trim(),'ثم '+p.slice(i+4).trim())}else out.push(p)});
 return out.filter(Boolean);
}
function splitList(txt){return String(txt||'').split(/[،,]\s*/).map(s=>s.trim().replace(/\.$/,'')).filter(Boolean)}
function buildRecord(e){
 const d0=(window.CSH_DERIVED_EXTRA||{})[e.id]||ENC_DERIVED[e.id]||{p:[],s:[],st:[],eq:['bodyweight'],d:'Intermediate',t:'Compound',m:'Push',loc:['gym']};
 /* المكان والأدوات من ملف التمارين (equip/loc) بدل الجدول اليدوي */
 const d=(Array.isArray(e.equip)&&e.equip.length&&Array.isArray(e.loc)&&e.loc.length)?Object.assign({},d0,{eq:e.equip,loc:e.loc}):d0;
 const ov=overrides()[e.id]||{};
 const steps=splitSteps(e.execution);
 const media=mediaStore()[e.id]||{};
 const realVideo=(window.CSH_REAL_VIDEOS&&window.CSH_REAL_VIDEOS[e.id])||{};
 return {
  id:e.id,name_ar:e.ar,name_en:e.en,
  primary_muscles:ov.p||d.p,secondary_muscles:ov.s||d.s,stabilizer_muscles:ov.st||d.st,
  equipment:ov.eq||d.eq,difficulty:ov.d||d.d,exercise_type:ov.t||d.t,movement_pattern:ov.m||d.m,training_location:ov.loc||d.loc,
  instructions:steps,start_position:e.setup||'',end_position:steps.length?steps[steps.length-1]:'',
  breathing:e.breathing||'',range_of_motion:e.rom||'',common_mistakes:splitList(e.mistakes),safety_notes:e.safety||'',
  alternatives:[], // computed on demand by the alternatives engine (see exportDB())
  media:{start_image:media.start||'',end_image:media.end||'',anatomy:'generated-svg'},
  coaching_notes:(ov.notes!==undefined?ov.notes:(e.notes||'')),
  legacy:{section:e.section,region:e.region,school:e.school,equipment_group:e.equipment,primary_text:e.primary,secondary_text:e.secondary},
  review_status:ov.p||ov.s||ov.st||ov.d||ov.t||ov.m||ov.eq||ov.loc?'coach_reviewed':'auto_classified_needs_review',
  _search:''
 };
}
function allRecords(){
 if(CACHE&&CACHE.length)return CACHE;
 const src=(typeof EXERCISES!=='undefined'?EXERCISES:[]);
 CACHE=src.map(e=>{const r=buildRecord(e);
  r._search=Core.norm([r.name_ar,r.name_en,e.alias||'',e.section,e.region,e.primary,e.secondary,
   ...r.primary_muscles.map(k=>mAr(k)+' '+mEn(k)),...r.secondary_muscles.map(k=>mAr(k)+' '+mEn(k)),
   ...r.equipment.map(k=>eAr(k)+' '+(EQUIP[k]?EQUIP[k][1]:'')),L.type[r.exercise_type],L.diff[r.difficulty],r.movement_pattern].join(' '));return r});
 CACHE.byId=new Map(CACHE.map(r=>[r.id,r]));
 return CACHE;
}
function rec(id){allRecords();var M=window.CSH_MERGED_IDS||{};var r=CACHE.byId.get(Number(id))||CACHE.byId.get(String(id));if(!r&&M[String(id)])r=CACHE.byId.get(Number(M[String(id)]))||null;return r||null}
function invalidate(){CACHE=null}
function sectionAr(r){return String(r.legacy.section||'').split('/')[0].trim()}
function roleMap(r){const m={};r.stabilizer_muscles.forEach(k=>m[k]='st');r.secondary_muscles.forEach(k=>m[k]='s');r.primary_muscles.forEach(k=>m[k]='p');return m}

/* ========================== ANATOMY ===========================
   Stylised anatomical charts (front + back) drawn as SVG. Each muscle
   region is its own shape, coloured by the role it plays in the exercise
   (primary / secondary / stabiliser). Muscles not visible from a view are
   listed under that view. These are schematic diagrams, not photographs. */
const E=(t,a)=>`<${t} ${a}/>`;
const el=(cx,cy,rx,ry)=>E('ellipse',`cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`);
const pa=d=>E('path',`d="${d}"`);
const REG={
 front:{
  neck:[pa('M93 42 L93 54 L100 57 L100 42 Z')],
  upper_traps:[pa('M92 54 L72 60 L78 67 L96 59 Z')],
  side_delt:[el(55,80,5,10)],
  front_delt:[el(63,76,7,10)],
  chest_upper:[pa('M99 68 L77 68 Q71 72 70 80 L99 80 Z')],
  chest_mid:[pa('M99 80 L70 80 Q69 88 72 92 L99 92 Z')],
  chest_lower:[pa('M99 92 L72 92 Q74 100 80 103 L99 103 Z')],
  biceps:[el(56,98,5,15)],
  triceps:[el(49.5,98,2.5,14)],
  brachialis:[el(53,119,4,6)],
  forearm_flexors:[el(51,148,6,19)],
  forearm_extensors:[el(44,142,2.5,14)],
  abs_upper:[pa('M93.5 104 H99.3 V126 H93.5 Z')],
  abs_lower:[pa('M93.5 127.5 H99.3 V152 H93.5 Z')],
  obliques:[pa('M92 106 L80 110 Q76 126 79 148 L92 152 Z')],
  quads:[el(85,205,11,40)],
  adductors:[el(95.7,196,3.3,28)],
  abductors:[el(73.6,188,2.8,24)],
  tibialis:[el(85,302,4.5,28)],
  calves:[el(77.5,296,2.8,20)]
 },
 back:{
  neck:[el(96.5,48,3.6,7)],
  upper_traps:[pa('M99 50 L78 60 L72 68 L84 72 L99 66 Z')],
  mid_traps:[pa('M99 95 L90 91 Q90 108 99 120 Z M84 70.5 L91 74 L90 89 L85.5 84 Z')],
  mid_back:[pa('M91 75 L99 71 L99 94 L90 90 Z')],
  rotator_cuff:[el(78.5,82,6.5,5.5)],
  side_delt:[el(55,80,5,10)],
  rear_delt:[el(63,76,7,10)],
  lats:[pa('M89 92 L72 88 Q68 104 76 122 L90 130 Q93 112 89 92 Z')],
  lower_back:[pa('M99 121 L91 123 Q89 140 92 156 L99 160 Z')],
  triceps:[el(56,98,6.5,15)],
  brachialis:[el(52,119,3.6,5)],
  forearm_extensors:[el(51,148,6,19)],
  forearm_flexors:[el(44,142,2.5,14)],
  glutes:[el(88,172,12,13)],
  abductors:[el(75,160,5,7),el(73.6,196,2.6,22)],
  adductors:[el(96,205,2.8,26)],
  hamstrings:[el(86,215,11,36)],
  calves:[el(86,292,8,20)],
  soleus:[el(86,326,5.5,12)]
 }
};
// "core" role = deep trunk stabilisers: highlights abs + obliques (front) and erectors (back)
const ALIAS={core:{front:['abs_upper','abs_lower','obliques'],back:['lower_back']}};
const SIL=[
 pa('M100 56 L80 58 Q64 62 62 78 L66 104 Q72 122 76 142 L76 162 L100 168 Z'),
 pa('M66 70 Q52 70 49 88 L46 118 L60 121 Q66 102 67 82 Z'),
 pa('M46 118 L40 152 L40 172 L52 174 L60 152 L60 121 Z'),
 el(46,183,6,9),
 pa('M100 166 L76 160 Q70 190 72 232 L74 254 L98 254 Q101 220 100 190 Z'),
 pa('M75 254 L76 300 L78 340 L82 362 L92 362 L95 340 L96 300 L97 254 Z'),
 el(87,372,12,6)
];
const mirror=s=>`<g>${s}</g><g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const DEFS=(()=>{
 let h='<svg id="encDefs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>';
 const sil=mirror(SIL.join(''))+'<ellipse cx="100" cy="27" rx="14" ry="17"/><rect x="94" y="40" width="12" height="16" rx="3"/>';
 h+=`<g id="sil" class="sil">${sil}</g>`;
 ['front','back'].forEach(v=>{Object.entries(REG[v]).forEach(([k,sh])=>{h+=`<g id="m-${v}-${k}">${mirror(sh.join(''))}</g>`})});
 // face / back-of-head marks
 h+='<g id="face-front"><path d="M92 24 Q100 29 108 24" fill="none"/><circle cx="94.5" cy="21" r="1.2"/><circle cx="105.5" cy="21" r="1.2"/></g>';
 h+='</defs></svg>';return h;
})();
function ensureDefs(){if(!$('encDefs'))document.body.insertAdjacentHTML('afterbegin',DEFS)}
function expandRoles(roles){
 const out={};const rank={p:3,s:2,st:1};
 Object.entries(roles).forEach(([k,r])=>{
  const targets=ALIAS[k]?[k,...ALIAS[k].front,...ALIAS[k].back]:[k];
  targets.forEach(t=>{if(!out[t]||rank[r]>rank[out[t]])out[t]=r});
 });return out;
}
function visibleIn(view,k){return !!REG[view][k]||(ALIAS[k]&&ALIAS[k][view]&&ALIAS[k][view].length>0)}
function svgView(view,roles,o={}){
 const ex=expandRoles(roles);let uses='';
 const order=view==='front'?['neck','upper_traps','side_delt','front_delt','chest_upper','chest_mid','chest_lower','biceps','triceps','brachialis','forearm_flexors','forearm_extensors','obliques','abs_upper','abs_lower','quads','adductors','abductors','tibialis','calves']
  :['neck','upper_traps','mid_traps','mid_back','rotator_cuff','side_delt','rear_delt','lats','lower_back','triceps','brachialis','forearm_extensors','forearm_flexors','glutes','abductors','adductors','hamstrings','calves','soleus'];
 order.forEach(k=>{if(!REG[view][k])return;const r=ex[k];
  // "core" alias is only coloured as stabiliser when not already a direct role
  uses+=`<use href="#m-${view}-${k}" class="mus ${r?'r-'+r:'r-off'}" data-m="${k}"/>`});
 const label=Object.entries(roles).map(([k,r])=>mAr(k)+' ('+L.role[r]+')').join('، ');
 const h=o.h||220;
 return `<svg class="anat-svg" viewBox="0 0 200 390" height="${h}" role="img" aria-label="${esc((view==='front'?'منظر أمامي: ':'منظر خلفي: ')+label)}"><use href="#sil" class="sil"/>${view==='front'?'<use href="#face-front" class="facemark"/>':''}${uses}</svg>`;
}
function hiddenInView(view,roles){return Object.keys(roles).filter(k=>!visibleIn(view,k))}
function pair(r,o={}){
 ensureDefs();const roles=roleMap(r);
 return `<div class="anat-pair${o.big?' big':''}"><figure><div class="anat-box">${svgView('front',roles,o)}</div><figcaption>أمامي</figcaption></figure><figure><div class="anat-box">${svgView('back',roles,o)}</div><figcaption>خلفي</figcaption></figure></div>`;
}
function legend(r){
 const row=(cls,title,arr)=>arr.length?`<div class="leg-row"><span class="dot ${cls}"></span><b>${title}:</b> ${arr.map(k=>`<span class="chip chip-${cls}">${esc(mAr(k))}</span>`).join('')}</div>`:'';
 return `<div class="anat-legend">${row('r-p','عضلات أساسية',r.primary_muscles)}${row('r-s','عضلات مساعدة',r.secondary_muscles)}${row('r-st','عضلات مثبتة',r.stabilizer_muscles)}</div>`;
}
const Anatomy={pair,legend,svgView,hiddenInView,ensureDefs,REG};
/* ============================ MANNEQUIN (side-view movement drawings) ============================
   Procedural stick-mannequin: poses are joint angles (SVG degrees: 0=right, 90=down, 270=up).
   Each template gives a START pose and an END pose. These are simplified illustrations, NOT photos. */
const MQ=(()=>{
 const R=Math.PI/180,FL=160,W=260,H=202;
 const V=(a,l)=>[Math.cos(a*R)*l,Math.sin(a*R)*l],add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
 const LEN={t:44,th:36,sh:36,ua:27,fa:25,ft:11};
 const f1=n=>Math.round(n*10)/10;
 function fk(p,anc){
  const J={};if(p.ua==null)p=Object.assign({},p,{ua:90});if(p.fa==null)p=Object.assign({},p,{fa:90});
  J.hip=[0,0];J.shoulder=V(p.t,LEN.t);J.knee=V(p.th,LEN.th);
  const th2=p.th2!=null?p.th2:p.th;
  J.knee2=V(th2,LEN.th);
  J.elbow=add(J.shoulder,V(p.ua,LEN.ua));J.wrist=add(J.elbow,V(p.fa,LEN.fa));
  J.head=add(J.shoulder,V(p.t+(p.hd||0),17));
  // absolute position of the anchor joint first (needed for "plant")
  const pre=Object.assign({},J);
  const anchorJ=anc.j;
  let off;
  if(anchorJ==='ankle'||anchorJ==='toe'){
   J.ankle=add(J.knee,V(p.sh,LEN.sh));J.toe=add(J.ankle,V(p.ft!=null?p.ft:0,LEN.ft));
   const a=J[anchorJ];off=[anc.x-a[0],(anc.y!=null?anc.y:FL-(anchorJ==='ankle'?4:0))-a[1]];
  }else{
   const a=J[anchorJ];off=[anc.x-a[0],anc.y-a[1]];
  }
  Object.keys(J).forEach(k=>{J[k]=add(J[k],off)});
  if(!J.ankle&&p.sh!=null){J.ankle=add(J.knee,V(p.sh,LEN.sh));J.toe=add(J.ankle,V(p.ft!=null?p.ft:0,LEN.ft))}
  if(!J.ankle){ // plant the shin so that the ankle touches the floor
   const dy=Math.max(-LEN.sh+1,Math.min(LEN.sh-1,FL-4-J.knee[1]));
   const dx=(p.pf||1)*Math.sqrt(LEN.sh*LEN.sh-dy*dy);
   J.ankle=add(J.knee,[dx,dy]);
   const a=Math.atan2(dy,dx)/R;J.toe=add(J.ankle,V(p.ft!=null?p.ft:(p.pf<0?180:0),LEN.ft));
  }
  if(p.sr){['shoulder','elbow','wrist','head'].forEach(k=>{J[k]=[J[k][0],J[k][1]-p.sr]})}
  const a2=add(J.knee2,V(p.sh2!=null?p.sh2:(Math.atan2(J.ankle[1]-J.knee[1],J.ankle[0]-J.knee[0])/R),LEN.sh));
  J.ankle2=a2;J.toe2=add(a2,V(p.ft2!=null?p.ft2:(p.ft!=null?p.ft:0),LEN.ft));
  if(p.sh2==null&&p.th2!=null){J.ankle2=add(J.knee2,V(Math.atan2(J.ankle[1]-J.knee[1],J.ankle[0]-J.knee[0])/R,LEN.sh));J.toe2=add(J.ankle2,V(p.ft!=null?p.ft:0,LEN.ft))}
  return J;
 }
 const NEAR='#e6e9f0',FAR='#8a90a2',TORSO='#cfd4e0',GOLD='var(--gold,#d4af37)';
 const L=(a,b,w,c,o)=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o?` opacity="${o}"`:''}/>`;
 function body(J,p,ghost){
  const g=[];
  const farArm=[J.shoulder,J.elbow,J.wrist].map(q=>[q[0]-3,q[1]-1]);
  const fl=J.knee2,fa=J.ankle2;
  g.push(L(J.hip,fl,10,FAR),L(fl,fa,7.5,FAR),L(fa,J.toe2,5,FAR));
  g.push(L(farArm[0],farArm[1],6,FAR),L(farArm[1],farArm[2],5,FAR));
  g.push(L(J.hip,J.shoulder,13,TORSO));
  g.push(L(J.hip,J.knee,11,NEAR),L(J.knee,J.ankle,8,NEAR),L(J.ankle,J.toe,5.5,NEAR));
  g.push(L(J.shoulder,J.elbow,7,NEAR),L(J.elbow,J.wrist,5.5,NEAR));
  g.push(`<circle cx="${f1(J.head[0])}" cy="${f1(J.head[1])}" r="8.5" fill="${NEAR}"/>`);
  return `<g${ghost?' opacity=".2"':''}>${g.join('')}</g>`;
 }
 /* props: each returns svg for given joints */
 const plate=(c,r)=>`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${r||13}" fill="rgba(212,175,55,.18)" stroke="${GOLD}" stroke-width="2.5"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="2.5" fill="${GOLD}"/>`;
 const bell=c=>`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="6.5" fill="${GOLD}"/>`;
 const rod=(a,b,w)=>L(a,b,w||4,GOLD);
 const P={
  bb:J=>plate(J.wrist),bbHip:J=>plate([J.hip[0]+2,J.hip[1]-6],11),benchSh:J=>{const a=[J.shoulder[0]-14,J.shoulder[1]+10],b=[J.shoulder[0]+14,J.shoulder[1]+10];return L(a,b,7,'#8b7a3a')+L([J.shoulder[0],J.shoulder[1]+10],[J.shoulder[0],FL],3,'#6d6230')},bbBack:J=>plate([J.shoulder[0]-2,J.shoulder[1]-1]),db:J=>bell(J.wrist),
  cable:(J,o)=>L(J.wrist,[o.px,o.py],1.6,GOLD)+`<circle cx="${o.px}" cy="${o.py}" r="4" fill="${GOLD}"/>`,
  floorHandle:J=>bell(J.wrist),
  bench:J=>{const a=[J.hip[0]-22,J.hip[1]+11],b=[J.shoulder[0]+10,J.shoulder[1]+11];return L(a,b,7,'#8b7a3a')+L([a[0]+6,a[1]],[a[0]+6,FL],3,'#6d6230')+L([b[0]-6,b[1]],[b[0]-6,FL],3,'#6d6230')},
  pad:(J,o)=>{const u=V(J.__t,1),n=[-u[1],u[0]];const a=add(J.hip,[n[0]*10,n[1]*10]),b=add(J.shoulder,[n[0]*10,n[1]*10]);return L(a,add(b,V(J.__t,6)),7,'#8b7a3a')},
  seat:J=>L([J.hip[0]-16,J.hip[1]+12],[J.hip[0]+22,J.hip[1]+12],7,'#8b7a3a')+L([J.hip[0],J.hip[1]+12],[J.hip[0],FL],3,'#6d6230'),
  bar:J=>L([J.wrist[0]-28,J.wrist[1]],[J.wrist[0]+28,J.wrist[1]],4,GOLD)+L([J.wrist[0]-28,J.wrist[1]],[J.wrist[0]-28,FL],2.5,'#6d6230')+L([J.wrist[0]+28,J.wrist[1]],[J.wrist[0]+28,FL],2.5,'#6d6230'),
  dipbar:J=>L([J.wrist[0]-22,J.wrist[1]+2],[J.wrist[0]+22,J.wrist[1]+2],4,GOLD)+L([J.wrist[0],J.wrist[1]+2],[J.wrist[0],FL],3,'#6d6230'),
  box:(J,o)=>`<rect x="${o.bx}" y="${FL-o.bh}" width="${o.bw}" height="${o.bh}" fill="#6d6230" stroke="${GOLD}"/>`,
  bandPlate:J=>L(J.ankle,[J.ankle[0]+12,J.ankle[1]-2],3,GOLD),
  platform:J=>{const d=Math.atan2(J.ankle[1]-J.knee[1],J.ankle[0]-J.knee[0]);const n=[-Math.sin(d),Math.cos(d)];return L(add(J.ankle,[n[0]*18+4,n[1]*18]),add(J.ankle,[-n[0]*18+4,-n[1]*18]),5,GOLD)},
  roller:J=>`<circle cx="${f1(J.ankle[0]+6)}" cy="${f1(J.ankle[1]-2)}" r="5" fill="${GOLD}"/>`,
  mat:()=>'',
  wall:J=>L([J.ankle[0]-46,10],[J.ankle[0]-46,FL],4,'#6d6230'),rearBox:J=>`<rect x="${f1(J.ankle2[0]-16)}" y="${f1(J.ankle2[1]+5)}" width="32" height="${f1(FL-J.ankle2[1]-5)}" fill="#6d6230" stroke="${GOLD}"/>`,
 };
 /* ---------- templates ---------- */
 const sA=(ua,fa)=>({ua,fa});
 const TPL={
  bench:{name:'ضغط على بنش مسطح',anc:{j:'hip',x:110,y:109},
   s:{t:0,th:165,pf:1,ua:270,fa:270,hd:0},e:{t:0,th:165,pf:1,ua:165,fa:275,hd:0},props:['bench','bb']},
  benchDb:{name:'ضغط دمبل على بنش',anc:{j:'hip',x:110,y:109},
   s:{t:0,th:165,pf:1,ua:270,fa:270},e:{t:0,th:165,pf:1,ua:160,fa:285},props:['bench','db']},
  incline:{name:'ضغط على بنش مائل',anc:{j:'hip',x:100,y:112},
   s:{t:318,th:170,pf:1,ua:270,fa:270},e:{t:318,th:170,pf:1,ua:195,fa:290},props:['pad','bb']},
  inclineDb:{name:'ضغط دمبل على بنش مائل',anc:{j:'hip',x:100,y:112},
   s:{t:318,th:170,pf:1,ua:270,fa:270},e:{t:318,th:170,pf:1,ua:190,fa:295},props:['pad','db']},
  fly:{name:'تفتيح (فلاي) على بنش',anc:{j:'hip',x:110,y:109},
   s:{t:0,th:165,pf:1,ua:270,fa:270},e:{t:0,th:165,pf:1,ua:95,fa:85},props:['bench','db']},
  pushup:{name:'ضغط (تمرين الضغط)',solve:'pushup',
   s:{ua:95,fa:85},e:{ua:150,fa:65},props:[]},
  dip:{name:'متوازي (ديبس)',anc:{j:'wrist',x:125,y:56},
   s:{t:276,th:95,sh:125,ua:90,fa:90},e:{t:292,th:100,sh:130,ua:140,fa:282},props:['dipbar']},
  pullup:{name:'عقلة',anc:{j:'wrist',x:125,y:34},
   s:{t:270,th:92,sh:102,ua:270,fa:270},e:{t:272,th:92,sh:104,ua:95,fa:292},props:['bar']},
  pulldown:{name:'سحب أمامي على الكابل',anc:{j:'ankle',x:150},
   s:{t:268,th:355,sh:85,ua:272,fa:272},e:{t:258,th:355,sh:85,ua:100,fa:298},props:['seat','cable'],cable:{px:132,py:8}},
  seatedRow:{name:'تجديف جلوس على الكابل',anc:{j:'ankle',x:150},
   s:{t:300,th:345,sh:60,ua:5,fa:5},e:{t:268,th:345,sh:60,ua:172,fa:8},props:['seat','cable'],cable:{px:250,py:96}},
  rowBent:{name:'تجديف بالانحناء',anc:{j:'ankle',x:120},
   s:{t:318,th:62,sh:100,ua:92,fa:92},e:{t:318,th:62,sh:100,ua:170,fa:75},props:['bb']},
  rowDb:{name:'تجديف دمبل',anc:{j:'ankle',x:120},
   s:{t:318,th:62,sh:100,ua:92,fa:92},e:{t:318,th:62,sh:100,ua:170,fa:75},props:['db']},
  squat:{name:'سكوات',anc:{j:'ankle',x:120},
   s:{t:268,th:88,sh:92,ua:105,fa:293},e:{t:308,th:12,sh:112,ua:105,fa:293},props:['bbBack']},
  squatBw:{name:'سكوات بوزن الجسم',anc:{j:'ankle',x:120},
   s:{t:270,th:88,sh:92,ua:20,fa:5},e:{t:312,th:12,sh:112,ua:340,fa:350},props:[]},
  goblet:{name:'سكوات جوبلت',anc:{j:'ankle',x:120},
   s:{t:270,th:88,sh:92,ua:80,fa:300},e:{t:300,th:12,sh:112,ua:80,fa:300},props:['db']},
  legpress:{name:'ليج بريس',anc:{j:'hip',x:100,y:128},
   s:{t:218,th:292,sh:12},e:{t:218,th:322,sh:322,pf:1},props:['pad','platform']},
  legExt:{name:'رفرفة أمامية للرجل',anc:{j:'hip',x:100,y:112},
   s:{t:266,th:2,sh:90,ua:92,fa:2},e:{t:266,th:2,sh:350,ua:92,fa:2},props:['seat','roller']},
  legCurl:{name:'رفرفة خلفية للرجل',anc:{j:'hip',x:100,y:112},
   s:{t:266,th:2,sh:355,ua:92,fa:2},e:{t:266,th:2,sh:105,ua:92,fa:2},props:['seat','roller']},
  lunge:{name:'اندفاع (لانج)',anc:{j:'ankle',x:120},
   s:{t:270,th:88,sh:92,th2:92,sh2:92,ua:90,fa:90},e:{t:272,th:20,sh:100,th2:150,sh2:205,ua:90,fa:90},props:['db']},
  hinge:{name:'ديدلفت',anc:{j:'ankle',x:120},
   s:{t:312,th:40,sh:100,ua:92,fa:92},e:{t:270,th:90,sh:90,ua:92,fa:92},props:['bb']},
  rdl:{name:'رفعة رومانية (RDL)',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:92,fa:92},e:{t:338,th:75,sh:98,ua:92,fa:92},props:['bb']},
  rdlDb:{name:'رفعة رومانية بالدمبل',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:92,fa:92},e:{t:338,th:75,sh:98,ua:92,fa:92},props:['db']},
  goodMorning:{name:'جود مورنينج',anc:{j:'ankle',x:120},
   s:{t:268,th:90,sh:90,ua:105,fa:293},e:{t:336,th:78,sh:98,ua:105,fa:293},props:['bbBack']},
  hipThrust:{name:'هيب ثراست',anc:{j:'shoulder',x:62,y:112},
   s:{t:200,th:300,pf:1,ua:20,fa:20},e:{t:166,th:348,pf:1,ua:20,fa:20},props:['benchSh','bbHip']},
  bridge:{name:'جلوت بريدج',anc:{j:'shoulder',x:62,y:150},
   s:{t:182,th:300,pf:1,ua:20,fa:20},e:{t:166,th:348,pf:1,ua:20,fa:20},props:[]},
  press:{name:'ضغط فوق الرأس',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:80,fa:285},e:{t:270,th:90,sh:90,ua:270,fa:270},props:['bb']},
  pressDb:{name:'ضغط كتف بالدمبل',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:80,fa:285},e:{t:270,th:90,sh:90,ua:270,fa:270},props:['db']},
  pressSeat:{name:'ضغط كتف جلوس',anc:{j:'hip',x:110,y:112},
   s:{t:270,th:355,sh:90,ua:80,fa:285},e:{t:270,th:355,sh:90,ua:270,fa:270},props:['seat','db']},
  lateral:{name:'رفرفة جانبية',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:92,fa:92},e:{t:270,th:90,sh:90,ua:12,fa:8},props:['db'],note:'المنظر جانبي: الذراع تُرفع للجانب في الحقيقة'},
  front:{name:'رفرفة أمامية',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:92,fa:92},e:{t:270,th:90,sh:90,ua:4,fa:4},props:['db']},
  upright:{name:'سحب عمودي (أبرايت رو)',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:92,fa:92},e:{t:270,th:90,sh:90,ua:210,fa:80},props:['bb']},
  facepull:{name:'فيس بول',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:8,fa:6},e:{t:270,th:90,sh:90,ua:192,fa:12},props:['cable'],cable:{px:250,py:46}},
  curl:{name:'ثني الذراع (بايسبس)',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:90,fa:92},e:{t:270,th:90,sh:90,ua:90,fa:300},props:['db']},
  curlBb:{name:'بايسبس بالبار',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:90,fa:92},e:{t:270,th:90,sh:90,ua:90,fa:300},props:['bb']},
  curlCable:{name:'بايسبس على الكابل',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:90,fa:92},e:{t:270,th:90,sh:90,ua:90,fa:300},props:['cable'],cable:{px:136,py:158}},
  pushdown:{name:'تراي بوش داون',anc:{j:'ankle',x:120},
   s:{t:272,th:90,sh:90,ua:95,fa:300},e:{t:272,th:90,sh:90,ua:95,fa:92},props:['cable'],cable:{px:152,py:6}},
  overheadTri:{name:'تراي فوق الرأس',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:272,fa:155},e:{t:270,th:90,sh:90,ua:272,fa:272},props:['db']},
  skull:{name:'سكل كراشر',anc:{j:'hip',x:110,y:109},
   s:{t:0,th:165,pf:1,ua:270,fa:20},e:{t:0,th:165,pf:1,ua:270,fa:270},props:['bench','bb']},
  kickback:{name:'تراي كيك باك',anc:{j:'ankle',x:120},
   s:{t:330,th:70,sh:98,ua:92,fa:92},e:{t:330,th:70,sh:98,ua:180,fa:182},props:['db']},
  calf:{name:'سمانة واقف',anc:{j:'toe',x:130},
   s:{t:270,th:90,sh:90,ft:0,ua:92,fa:92},e:{t:270,th:90,sh:90,ft:62,ua:92,fa:92},props:[],calf:true},
  crunch:{name:'كرنش بطن',anc:{j:'hip',x:110,y:150},
   s:{t:182,th:310,pf:1,ua:325,fa:325},e:{t:230,th:310,pf:1,ua:300,fa:300},props:[]},
  situp:{name:'سيت أب',anc:{j:'hip',x:110,y:150},
   s:{t:182,th:310,pf:1,ua:325,fa:325},e:{t:262,th:310,pf:1,ua:300,fa:300},props:[]},
  legRaiseHang:{name:'رفع الأرجل معلق',anc:{j:'wrist',x:125,y:34},
   s:{t:270,th:92,sh:98,ua:270,fa:270},e:{t:272,th:8,sh:12,ua:270,fa:270},props:['bar']},
  kneeRaiseHang:{name:'رفع الركب معلق',anc:{j:'wrist',x:125,y:34},
   s:{t:270,th:92,sh:98,ua:270,fa:270},e:{t:274,th:20,sh:100,ua:270,fa:270},props:['bar']},
  legRaiseLying:{name:'رفع الأرجل ممدد',anc:{j:'hip',x:100,y:150},
   s:{t:180,th:2,sh:2,ua:20,fa:20},e:{t:180,th:272,sh:272,ua:20,fa:20},props:[]},
  plank:{name:'بلانك',anc:{j:'toe',x:40},solve:'plank',
   s:{},e:{},props:[]},
  deadHang:{name:'تعلق على العقلة',anc:{j:'wrist',x:125,y:34},
   s:{t:270,th:92,sh:98,ua:270,fa:270},e:{t:270,th:92,sh:98,ua:270,fa:270},props:['bar']},
  shrug:{name:'رفع الكتفين (شراج)',anc:{j:'ankle',x:120},
   s:{t:270,th:90,sh:90,ua:92,fa:92},e:{t:270,th:90,sh:90,ua:92,fa:92,sr:9},props:['bb']},
  carry:{name:'مشي بالأوزان',anc:{j:'ankle',x:120},
   s:{t:270,th:75,th2:105,sh:100,sh2:80,ua:92,fa:92},e:{t:270,th:105,th2:75,sh:80,sh2:100,ua:92,fa:92},props:['db']},
  stepUp:{name:'صعود على صندوق',anc:{j:'ankle',x:120},
   s:{t:270,th:88,sh:92,th2:92,sh2:92,ua:92,fa:92},e:{t:270,th:88,sh:92,th2:60,sh2:110,ua:92,fa:92},props:['db'],step:true,ancE:{j:'ankle',x:150,y:FL-26}},
  bulgarian:{name:'سكوات بلغاري',anc:{j:'ankle',x:120},
   s:{t:270,th:88,sh:92,th2:150,sh2:210,ua:92,fa:92},e:{t:290,th:28,sh:108,th2:150,sh2:210,ua:92,fa:92},props:['rearBox','db']},
  wallSit:{name:'جلوس على الحائط',anc:{j:'ankle',x:140},
   s:{t:270,th:88,sh:92,ua:92,fa:92},e:{t:270,th:358,sh:90,ua:92,fa:92},props:['wall'],wall:true},
  extension:{name:'تمديد الظهر',anc:{j:'hip',x:110,y:100},
   s:{t:78,th:180,sh:180,ua:20,fa:20},e:{t:300,th:180,sh:180,ua:20,fa:20},props:[]},
  squatSumo:{name:'سكوات واسع',anc:{j:'ankle',x:120},
   s:{t:270,th:88,sh:92,ua:80,fa:300},e:{t:292,th:25,sh:105,ua:80,fa:300},props:['db']},
 };
 /* ---------- rendering ---------- */
 function solvePushup(p,ground){ // find body angle so that hands touch the floor
  let best=null;
  for(let t=290;t<=359.5;t+=.5){
   const q=Object.assign({},p,{t,th:t-180,sh:t-180,ft:100});
   const J=fk(q,{j:'toe',x:40,y:FL-2});
   const e=Math.abs(J.wrist[1]-(FL-3));
   if(!best||e<best.e)best={e,q,J};
  }
  return best;
 }
 function solvePlank(){ // forearm plank: elbow under shoulder on the floor
  let best=null;
  for(let t=300;t<=359.5;t+=.5){
   const q={t,th:t-180,sh:t-180,ft:100,ua:90,fa:0};
   const J=fk(q,{j:'toe',x:40,y:FL-2});
   const e=Math.abs(J.elbow[1]-(FL-5));
   if(!best||e<best.e)best={e,q,J};
  }
  return best;
 }
 function joints(key,which){
  const T=TPL[key];let p=Object.assign({},T[which]),J;
  if(T.solve==='pushup'){const b=solvePushup(p);p=b.q;J=b.J}
  else if(T.solve==='plank'){const b=solvePlank();p=b.q;J=b.J;J.wrist=add(J.elbow,V(0,LEN.fa));}
  else{
   if(T.calf)p.ft=p.ft;
   J=fk(p,(which==='e'&&T.ancE)?T.ancE:T.anc);
  }
  J.__t=p.t;
  return {p,J,T};
 }
 function props(key,J,T){
  let s='';
  (T.props||[]).forEach(n=>{
   if(n==='cable')s+=P.cable(J,T.cable);
   else if(P[n])s+=P[n](J,T);
  });
  if(T.step)s+=`<rect x="${f1(120+14)}" y="${FL-22}" width="50" height="22" fill="#6d6230" stroke="${GOLD}"/>`;
  return s;
 }
 function svg(key,which,opts){
  const T=TPL[key];if(!T)return '';
  const other=which==='start'?'end':'start';
  const A=joints(key,which==='start'?'s':'e'),B=joints(key,which==='start'?'e':'s');
  let stepOff='';
  const flr=`<line x1="10" y1="${FL}" x2="${W-10}" y2="${FL}" stroke="#3a4152" stroke-width="2"/>`;
  const cap=`<text x="${W/2}" y="${H-29}" text-anchor="middle" font-size="9" fill="#8a90a2">${which==='start'?'وضع البداية':'وضع النهاية'}</text>`;
  const out=`<svg viewBox="0 -26 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="mq" role="img" aria-label="${T.name} — ${which==='start'?'بداية':'نهاية'} الحركة">${flr}${props(key,A.J,T)}${body(B.J,B.p,true)}${body(A.J,A.p,false)}</svg>`;
  return out;
 }
 /* ---------- pick a template for an exercise record ---------- */
 const RULES=[ // [regex on English name, template]  — first match wins; order matters
  [/dead hang/i,'deadHang'],[/scapular/i,null],
  [/hanging (leg|knee)|toes-to-bar|captain/i,null],
  [/hanging knee/i,'kneeRaiseHang'],
  [/pull-?up|chin-?up|muscle-up/i,'pullup'],
  [/pulldown|pull-down/i,'pulldown'],
  [/pullover/i,null],
  [/pec deck|reverse pec|cable crossover|cable fly|fly$|fly /i,'fly'],
  [/dip/i,'dip'],
  [/push-?up/i,'pushup'],
  [/incline.*dumbbell|dumbbell.*incline/i,'inclineDb'],[/incline/i,'incline'],
  [/dumbbell.*(press|squeeze)|floor press/i,'benchDb'],
  [/bench press|chest press|smith machine flat|svend|jm press|decline/i,'bench'],
  [/skull crusher|tate/i,'skull'],
  [/overhead.*extension|french press/i,'overheadTri'],
  [/kickback/i,'kickback'],
  [/pushdown/i,'pushdown'],
  [/wrist|gripper|pinch|roller|neck|bridge$|tibialis|heel walk/i,null],
  [/hip thrust|frog pump/i,'hipThrust'],[/glute bridge/i,'bridge'],
  [/upright row/i,'upright'],
  [/face pull/i,'facepull'],
  [/seated cable row|single-arm cable row|iso-lateral|chest-supported machine row/i,'seatedRow'],
  [/dumbbell row|kroc|chest-supported dumbbell/i,'rowDb'],
  [/row/i,'rowBent'],
  [/shrug/i,'shrug'],
  [/farmer|suitcase|sled/i,'carry'],
  [/curl$|curl \(|curl /i,'__curl'],
  [/lateral raise|lu raise/i,'lateral'],
  [/front raise/i,'front'],
  [/arnold|seated.*shoulder press|machine shoulder press|smith machine shoulder/i,'pressSeat'],
  [/dumbbell.*(shoulder|overhead) press|kettlebell overhead/i,'pressDb'],
  [/press/i,'press'],
  [/bulgarian/i,'bulgarian'],
  [/lunge|split squat/i,'lunge'],
  [/step-up/i,'stepUp'],
  [/wall sit/i,'wallSit'],
  [/goblet|sumo squat|belt squat/i,'goblet'],
  [/leg press|hack squat|pendulum/i,'legpress'],
  [/bodyweight squat|pistol|sissy|cossack|jump squat|spanish/i,'squatBw'],
  [/squat|thruster/i,'squat'],
  [/leg extension/i,'legExt'],
  [/leg curl|hamstring curl/i,'legCurl'],
  [/romanian|rdl|stiff-leg|pull-through|single-leg rdl/i,'__rdl'],
  [/good morning/i,'goodMorning'],
  [/deadlift|rack pull|swing/i,'hinge'],
  [/back extension|hyperextension|superman/i,null],
  [/calf raise/i,'calf'],
  [/side plank|copenhagen/i,null],[/^plank|high plank|body saw/i,'plank'],
  [/ab wheel/i,null],
  [/sit-up/i,'situp'],[/crunch/i,'crunch'],
  [/lying leg raise|reverse crunch|v-up|flutter|scissor/i,'legRaiseLying'],
 ];
 function pick(r){
  const n=r.name_en||'';
  for(const [re,t] of RULES){
   if(re.test(n)){
    if(t==='__curl'){return /cable|bayesian|high cable/i.test(n)?'curlCable':/barbell|ez-bar|21s|drag|cheat|machine/i.test(n)?'curlBb':'curl'}
    if(t==='__rdl'){return /dumbbell|single|cable/i.test(n)?'rdlDb':'rdl'}
    return t;
   }
  }
  return null;
 }
 function has(key){return !!TPL[key]}
 return {svg,pick,has,TPL,keys:()=>Object.keys(TPL)};
})();

/* ============================ MODAL ============================ */
const Modal={
 open(html,cls=''){Modal.close();const w=document.createElement('div');w.id='encModal';w.className='enc-modal '+cls;
  w.innerHTML=`<div class="enc-sheet" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
  w.addEventListener('mousedown',ev=>{if(ev.target===w)Modal.close()});document.body.appendChild(w);document.body.classList.add('enc-lock');
  Modal._esc=ev=>{if(ev.key==='Escape')Modal.close()};document.addEventListener('keydown',Modal._esc);w.querySelector('.enc-sheet').focus();return w},
 close(){const w=$('encModal');if(w)w.remove();document.body.classList.remove('enc-lock');if(Modal._esc){document.removeEventListener('keydown',Modal._esc);Modal._esc=null}}
};

/* ============================ FILTERS ============================ */
function optGroups(){
 const g={};Object.entries(MUSCLES).forEach(([k,v])=>{(g[v[2]]=g[v[2]]||[]).push(k)});
 return Object.entries(L.grp).map(([gk,name])=>g[gk]?`<optgroup label="${name}">${g[gk].map(k=>`<option value="${k}">${esc(mAr(k))} — ${esc(mEn(k))}</option>`).join('')}</optgroup>`:'').join('');
}
function installFilterPanel(){
 const lib=$('page-library');if(!lib||$('encFilters'))return;
 const eqKeys=Object.keys(EQUIP).filter(k=>allRecords().some(r=>r.equipment.includes(k)));
 const panel=document.createElement('div');panel.id='encFilters';panel.className='enc-filters';
 panel.innerHTML=`<div class="enc-filters-head"><b>فلاتر الموسوعة</b><span class="muted">كل الفلاتر تعمل معًا (AND) — البحث يدعم العربي والإنجليزي</span></div>
 <div class="enc-filter-grid">
  <div class="field"><label for="fMuscle">العضلة المستهدفة</label><select id="fMuscle"><option value="">كل العضلات</option>${optGroups()}</select><label class="inline"><input type="checkbox" id="fInclSec"> تضمين العضلات المساعدة والمثبتة</label></div>
  <div class="field"><label for="fEquip">المعدات</label><select id="fEquip"><option value="">كل المعدات</option>${eqKeys.map(k=>`<option value="${k}">${esc(eAr(k))} — ${esc(EQUIP[k][1])}</option>`).join('')}</select></div>
  <div class="field"><label for="fDiff">مستوى الصعوبة</label><select id="fDiff"><option value="">كل المستويات</option>${Object.entries(L.diff).map(([k,v])=>`<option value="${k}">${v} — ${k}</option>`).join('')}</select></div>
  <div class="field"><label for="fType">نوع التمرين</label><select id="fType"><option value="">مركّب وعزل</option><option value="Compound">مركّب — Compound</option><option value="Isolation">عزل — Isolation</option></select></div>
  <div class="field"><label for="fPat">نمط الحركة</label><select id="fPat"><option value="">كل الأنماط</option>${Object.entries(L.pat).map(([k,v])=>`<option value="${k}">${k} — ${v}</option>`).join('')}</select></div>
  <div class="field"><label for="fSub">التركيز الأساسي (المستوى الفرعي)</label><select id="fSub"><option value="">كل المستويات الفرعية</option></select></div><div class="field"><label for="fLoc">مكان التدريب</label><select id="fLoc"><option value="">جيم ومنزل</option><option value="gym">الجيم — Gym</option><option value="home">المنزل — Home</option></select></div>
 </div>
 <div class="enc-filters-foot"><button class="btn" id="fClear" type="button">مسح كل الاختيارات والعودة للمكتبة بالكامل</button><button class="btn" id="fDiag" type="button">فحص النظام</button><span class="muted" id="fActive"></span></div>`;
 const rc=$('resultCount');rc.parentElement.insertBefore(panel,rc);
 if(window.CSH_FILL_SUB)setTimeout(window.CSH_FILL_SUB,0);
 panel.addEventListener('change',()=>Lib.render());
 $('fClear').addEventListener('click',()=>Lib.clear());
 $('fDiag').addEventListener('click',()=>Tests.show());
 const fe=$('filterEquipment');if(fe&&fe.previousElementSibling)fe.previousElementSibling.textContent='فئة الأداة (أصلي)';
 const fs=$('filterSchool');if(fs&&fs.previousElementSibling)fs.previousElementSibling.textContent='المدرسة التدريبية';
}
function filterState(){
 const v=id=>$(id)?.value||'';
 return {fit:!!window.CSH_FIT,q:Core.norm(v('search')),section:v('filterSection'),school:v('filterSchool'),group:v('filterEquipment'),fav:v('filterFavorites')==='fav',
  muscle:v('fMuscle'),inclSec:!!$('fInclSec')?.checked,equip:v('fEquip'),diff:v('fDiff'),type:v('fType'),pat:v('fPat'),loc:v('fLoc'),sub:v('fSub')};
}
const normSchool=s=>String(s||'').replace(/\s*\/\s*/g,' ').replace(/\s+/g,' ').trim();
function applyFilters(st,list=allRecords()){
 const favs=typeof getExerciseFavorites==='function'?getExerciseFavorites():[];
 const toks=st.q?st.q.split(' '):[];
 return list.filter(r=>{
  if(window.CSH_FIT&&!window.CSH_isFit(r.legacy))return false;
  if(window.CSH_LIB_CAT&&window.CSH_LIB_CAT!=='all'&&typeof cshExCat==='function'){
   var _c=cshExCat({section:r.legacy.section,en:r.name_en,eg:(window.CSH_ARNAME&&window.CSH_ARNAME[String(r.id)])||''});
   if(_c!==window.CSH_LIB_CAT)return false;
  }
  if(toks.length&&!toks.every(t=>r._search.includes(t)))return false;
  if(st.section&&r.legacy.section!==st.section)return false;
  if(st.sub){const sv=String(st.sub);
   if(sv.indexOf('head:')===0){if(!(window.CSH_HEAD&&window.CSH_HEAD[String(r.id)]===sv.slice(5)))return false}
   else if(r.legacy.region!==sv)return false;}
  if(st.school&&normSchool(r.legacy.school)!==normSchool(st.school))return false;
  if(st.group&&r.legacy.equipment_group!==st.group)return false;
  if(st.fav&&!favs.includes(r.id))return false;
  if(st.muscle&&!(r.primary_muscles.includes(st.muscle)||(st.inclSec&&(r.secondary_muscles.includes(st.muscle)||r.stabilizer_muscles.includes(st.muscle)))))return false;
  if(st.equip&&!r.equipment.includes(st.equip))return false;
  if(st.diff&&r.difficulty!==st.diff)return false;
  if(st.type&&r.exercise_type!==st.type)return false;
  if(st.pat&&r.movement_pattern!==st.pat)return false;
  if(st.loc&&(st.loc==='gym'?r.training_location.includes('home'):!r.training_location.includes(st.loc)))return false;
  return true;
 });
}
const Lib={limit:60,sig:'',
 clear(){['search','filterSection','filterSchool','filterEquipment','fMuscle','fEquip','fDiff','fType','fPat','fLoc'].forEach(i=>{if($(i))$(i).value=''});
  if($('filterFavorites'))$('filterFavorites').value='all';if($('fInclSec'))$('fInclSec').checked=false;Lib.limit=60;Lib.render()},
 more(){Lib.limit+=60;Lib.render()},
 tags(r){return `<span class="tg t-${r.exercise_type}">${L.type[r.exercise_type]}</span><span class="tg">${esc(r.movement_pattern)}</span><span class="tg d-${r.difficulty}">${L.diff[r.difficulty]}</span>${r.training_location.indexOf('home')>=0?`<span class="tg tg-home">🏠 بيت</span>`:`<span class="tg">${L.loc.gym}</span>`}${r.equipment.map(k=>`<span class="tg eq">${esc(eAr(k))}</span>`).join('')}`},
 card(r,favs){
  const fav=favs.includes(r.id),stillPhoto=!!(window.CSH_STILL&&CSH_STILL.has(r.id)),customPhoto=!!(r.media&&(r.media.start_image||r.media.end_image)),hasPhoto=stillPhoto||customPhoto;
  const photo=((window.CSH_REAL_VIDEOS||{})[String(r.id)]||{}).poster||(r.media&&r.media.start_image)||(r.media&&r.media.end_image)||'';
  const img=photo?`<img class="csh-still" loading="lazy" decoding="async" width="300" height="200" src="${esc(photo)}" alt="${esc(r.name_ar)}" onerror="CSH_STILL.fail(this)">`:stillPhoto?CSH_STILL.html(r.id,{alt:r.name_ar}):'';
  const visual=img||'<div class="ccx-novid ccx-card-ph">مفيش فيديو</div>';
  var _cat=(typeof cshExCat==="function")?cshExCat({section:r.legacy.section,en:r.name_en,eg:(window.CSH_ARNAME&&window.CSH_ARNAME[String(r.id)])||'',alias:''}):'general';
  /* الاسم العربي فوق والإنجليزي تحته بخط صغير: العربي من alias في مكتبة التمارين،
     وبعده خريطة CSH_ARNAME، وبعده name_ar من الموسوعة. */
  var _libEx=(window.EXERCISES||[]).filter(function(x){return String(x.id)===String(r.id)})[0]||null;
  var _nmAr=((_libEx&&typeof cshExAr==='function')?cshExAr(_libEx):'')||(window.CSH_ARNAME&&window.CSH_ARNAME[String(r.id)])||r.name_ar||r.name_en||'';
  var _nmEn=r.name_en||'';

  return `<article class="exc${hasPhoto ? ' has-still' : ''}" data-id="${r.id}" data-cat="${_cat}"><button class="exc-anat" type="button" onclick="CSH_ENC.openCard(${r.id})" aria-label="فتح بطاقة ${esc(r.name_ar)}">${visual}</button>
  <div class="exc-body"><h3 dir="auto"><bdi dir="auto">${esc(_nmAr)}</bdi></h3>${_nmEn&&_nmEn!==_nmAr?`<div class="csh-en" dir="ltr">${esc(_nmEn)}</div>`:''}${window.CSH_BADGES?window.CSH_BADGES({id:r.id,region:(r.legacy&&r.legacy.region),section:(r.legacy&&r.legacy.section)}):''}
  <small class="muted">${esc(sectionAr(r))} • ${esc(r.legacy.primary_text)}</small>
  <div class="exc-tags">${Lib.tags(r)}</div>
  <div class="exc-mus"><span class="dot r-p"></span>${r.primary_muscles.map(k=>esc(mAr(k))).join('، ')}${r.secondary_muscles.length?` <span class="dot r-s"></span><span class="muted">${r.secondary_muscles.slice(0,3).map(k=>esc(mAr(k))).join('، ')}${r.secondary_muscles.length>3?'…':''}</span>`:''}</div>
  <div class="exercise-actions"><button class="btn" onclick="CSH_ENC.openCard(${r.id})">بطاقة التمرين</button><button class="btn" onclick="CSH_ENC.openCard(${r.id},{alts:true})">البدائل</button><button class="favorite-btn ${fav?'is-favorite':''}" onclick="toggleExerciseFavorite(${r.id})">${fav?'★ محفوظ':'☆ مفضلة'}</button><button class="btn primary" onclick="CSH_ENC.openCard(${r.id},{add:true})">＋ أضف لبرنامج</button></div></div></article>`},
 catBar(){
  try{
   const host=$('page-library')||document.body;
   let bar=document.getElementById('cshLibCats');
   if(!bar){
    bar=document.createElement('div');bar.id='cshLibCats';
    bar.setAttribute('role','group');bar.setAttribute('aria-label','أقسام المكتبة');
    const anchor=document.getElementById('cshLibGroups')||$('exerciseList');
    if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(bar,anchor);else host.appendChild(bar);
    bar.addEventListener('click',function(e){
     const b=e.target.closest&&e.target.closest('button[data-cat]');if(!b)return;
     const v=b.getAttribute('data-cat');
     try{localStorage.setItem('csh_lib_cat',v)}catch(_){}
     window.CSH_LIB_CAT=v;Lib.render();
    });
   }
   const st=window.CSH_LIB_STATS&&window.CSH_LIB_STATS.by;
   if(!st){bar.style.display='none';return}
   bar.style.display='';
   const cur=window.CSH_LIB_CAT||'all';
   const L=window.CSH_CAT_LABEL||{};
   const order=['all','strength','stretch','warmup','cardio','general'];
   const html=order.map(function(k){
    const v=(k==='all')?st.all:(st[k]||0);
    return '<button type="button" data-cat="'+k+'" aria-pressed="'+(k===cur)+'">'+(L[k]||k)+' <b>'+v+'</b></button>';
   }).join('');
   if(bar.innerHTML!==html)bar.innerHTML=html;
  }catch(e){}
 },
 render(){
  const host=$('exerciseList');if(!host)return;installFilterPanel();
  const st=filterState(),sig=JSON.stringify(st);if(sig!==Lib.sig){Lib.sig=sig;Lib.limit=60}
  const list=applyFilters(st),favs=typeof getExerciseFavorites==='function'?getExerciseFavorites():[];
  try{
   var _keep=window.CSH_LIB_CAT;window.CSH_LIB_CAT='all';
   var _all=applyFilters(st);window.CSH_LIB_CAT=_keep;
   var _by={all:_all.length};
   _all.forEach(function(r){var k=(typeof cshExCat==='function')?cshExCat({section:r.legacy.section,en:r.name_en,eg:(window.CSH_ARNAME&&window.CSH_ARNAME[String(r.id)])||''}):'general';_by[k]=(_by[k]||0)+1});
   window.CSH_LIB_STATS={by:_by};
  }catch(e){}
  $('resultCount').textContent=`عرض ${Math.min(list.length,Lib.limit)} من ${list.length} تمرين مطابق (إجمالي المكتبة ${allRecords().length}) • المفضلة: ${favs.length}`;
  Lib.catBar();
  const act=[st.q&&'بحث',st.section&&'قسم',st.school&&'مدرسة',st.group&&'فئة أداة',st.fav&&'مفضلة',st.muscle&&'عضلة',st.equip&&'معدات',st.diff&&'مستوى',st.type&&'نوع',st.pat&&'نمط',st.loc&&'مكان'].filter(Boolean);
  if($('fActive'))$('fActive').textContent=act.length?`فلاتر فعّالة: ${act.join(' + ')}`:'';
  Anatomy.ensureDefs();
  host.innerHTML=list.slice(0,Lib.limit).map(r=>Lib.card(r,favs)).join('')+(list.length>Lib.limit?`<div class="empty"><button class="btn" onclick="CSH_ENC.more()">عرض المزيد (${list.length-Lib.limit} متبقٍ)</button></div>`:'')||'<div class="empty">لا توجد تمارين مطابقة للفلاتر الحالية. اضغط «مسح كل الاختيارات».</div>';
 }
};

/* ========================== MEDIA / EDIT =========================== */
const Media={
 pick(id,slot){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;
   if(!f.type.startsWith('image/')){say('اختر ملف صورة صحيح');return}
   const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const max=720,sc=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
     const data=c.toDataURL('image/jpeg',.78),m=mediaStore();m[id]=m[id]||{};m[id][slot]=data;if(Core.write(KEYS.media,m)){invalidate();Card.refresh(id);say('تم حفظ الصورة')}};im.src=rd.result};rd.readAsDataURL(f)};i.click()},
 clear(id,slot){const m=mediaStore();if(m[id]){delete m[id][slot];Core.write(KEYS.media,m);invalidate();Card.refresh(id)}},
};
const Edit={
 saveNotes(id){const v=$('encNotes').value;const o=overrides();o[id]=o[id]||{};o[id].notes=v;Core.write(KEYS.overrides,o);invalidate();say('تم حفظ ملاحظات الكابتن')},
 saveClass(id){
  const val=n=>$(n)?.value||'';const roles={p:[],s:[],st:[]};
  Object.keys(MUSCLES).forEach(k=>{const r=val('rl_'+k);if(roles[r])roles[r].push(k)});
  if(!roles.p.length){say('يجب تحديد عضلة أساسية واحدة على الأقل');return}
  const eq=[...document.querySelectorAll('.enc-eqchk:checked')].map(x=>x.value);if(!eq.length)eq.push('bodyweight');
  const loc=[...document.querySelectorAll('.enc-locchk:checked')].map(x=>x.value);if(!loc.length){say('اختر مكان تدريب واحدًا على الأقل');return}
  const o=overrides();o[id]=Object.assign(o[id]||{},{p:roles.p,s:roles.s,st:roles.st,d:val('encDiff'),t:val('encType'),m:val('encPat'),eq,loc});
  Core.write(KEYS.overrides,o);invalidate();Card.refresh(id);say('تم حفظ تعديل التصنيف (يُطبّق على الموسوعة والبدائل والتحليل)')},
 resetClass(id){if(!confirm('إعادة تصنيف هذا التمرين إلى القيم الأصلية؟ (ملاحظات الكابتن تبقى)'))return;const o=overrides();if(o[id]){const n=o[id].notes;delete o[id];if(n!==undefined)o[id]={notes:n}}Core.write(KEYS.overrides,o);invalidate();Card.refresh(id);say('تمت إعادة التصنيف الأصلي')}
};

/* ========================== ALTERNATIVES ========================== */
const regionAr=r=>String(r.legacy.region||'').split('/')[0].trim();
const eqNames=r=>r.equipment.map(eAr).join(' + ');
const FREE=new Set(['barbell','dumbbell','kettlebell','ez_bar','landmine','plate']);
const GUIDED=new Set(['machine','smith','cable']);
const isFree=r=>r.equipment.some(k=>FREE.has(k)), isGuided=r=>r.equipment.some(k=>GUIDED.has(k))&&!isFree(r);
function altScore(b,c,o){
 const sh=b.primary_muscles.filter(k=>c.primary_muscles.includes(k));
 if(!sh.length)return null;
 let s=0;const why=[],diff=[];
 if(b.primary_muscles[0]===c.primary_muscles[0]){s+=30;why.push(`نفس العضلة الأساسية: ${mAr(c.primary_muscles[0])}`)}else{s+=14;why.push(`يشترك في العضلة الأساسية: ${sh.map(mAr).join('، ')}`)}
 if(b.legacy.region===c.legacy.region){s+=12;why.push(`يستهدف نفس جزء العضلة (${regionAr(c)})`)}
 if(b.movement_pattern===c.movement_pattern){s+=18;why.push(`نفس نمط الحركة (${c.movement_pattern})`)}
 if(b.exercise_type===c.exercise_type){s+=10;why.push(`نفس طبيعة الحركة (${L.type[c.exercise_type]})`)}
 const secB=new Set(b.secondary_muscles),secC=new Set(c.secondary_muscles),inter=[...secB].filter(k=>secC.has(k)).length,uni=new Set([...secB,...secC]).size||1;
 s+=Math.round(10*inter/uni);if(inter)why.push(`عضلات مساعدة متشابهة (${[...secB].filter(k=>secC.has(k)).map(mAr).join('، ')})`);
 const sameEq=b.equipment.join()===c.equipment.join(),sameGrp=b.legacy.equipment_group===c.legacy.equipment_group;
 if(sameEq){s+=8;why.push('نفس المعدات')}else if(sameGrp){s+=4;why.push('نفس فئة الأداة')}
 const dd=DIFF_ORDER[c.difficulty]-DIFF_ORDER[b.difficulty];
 s+=dd===0?6:Math.abs(dd)===1?2:-3;
 const homeB=b.training_location.includes('home'),homeC=c.training_location.includes('home');
 if(o.home&&!homeC)return null;
 if(o.sameEquip&&!sameEq&&!sameGrp)return null;
 if(o.level==='same'&&dd!==0)return null;if(o.level==='easier'&&dd>=0)return null;if(o.level==='harder'&&dd<=0)return null;
 if(homeC&&homeB)s+=3;
 // differences
 if(!sameEq)diff.push(`المعدات: ${eqNames(b)} ← ${eqNames(c)}`);
 if(dd!==0)diff.push(`المستوى: ${L.diff[b.difficulty]} ← ${L.diff[c.difficulty]}`);
 if(b.exercise_type!==c.exercise_type)diff.push(`النوع: ${L.type[b.exercise_type]} ← ${L.type[c.exercise_type]}${c.exercise_type==='Isolation'?' (تركيز أعلى على العضلة وإشراك مفاصل أقل)':' (إشراك مفاصل وعضلات أكثر)'}`);
 if(b.movement_pattern!==c.movement_pattern)diff.push(`نمط الحركة: ${b.movement_pattern} ← ${c.movement_pattern}`);
 if(isFree(b)&&isGuided(c))diff.push('الجهاز/الكابل يوجّه مسار الحركة: ثبات أعلى ومتطلبات توازن وتثبيت أقل');
 if(isGuided(b)&&isFree(c))diff.push('الأوزان الحرة تتطلب توازنًا وتثبيتًا أكبر وتجنيدًا أكثر للعضلات المثبتة');
 const gain=[...secC].filter(k=>!secB.has(k)),lose=[...secB].filter(k=>!secC.has(k));
 if(gain.length)diff.push(`يزيد إشراك: ${gain.map(mAr).join('، ')}`);
 if(lose.length)diff.push(`يقل إشراك: ${lose.map(mAr).join('، ')}`);
 if(homeC&&!homeB)diff.push('يمكن أداؤه في المنزل');if(!homeC&&homeB)diff.push('يحتاج جيمًا (لا يناسب المنزل غالبًا)');
 if(!diff.length)diff.push('تمرين مكافئ تقريبًا في المعدات والمستوى؛ الفرق في شكل الحركة/الزاوية');
 return {r:c,score:s,pct:Math.max(1,Math.min(99,Math.round(s))),why,diff};
}
const Alt={
 find(id,o={}){const b=rec(id);if(!b)return[];const out=[];
  allRecords().forEach(c=>{if(c.id===b.id)return;const x=altScore(b,c,o);if(x)out.push(x)});
  out.sort((a,b2)=>b2.score-a.score||a.r.id-b2.r.id);return out.slice(0,o.limit||8)},
 html(id,o={}){
  const list=Alt.find(id,o),b=rec(id),inProg=Prog.has(id);
  if(!list.length)return '<div class="empty">لا توجد بدائل تطابق الشروط الحالية. خفّف الفلاتر.</div>';
  return list.map(x=>`<article class="alt"><div class="alt-top"><div><b>${esc(x.r.name_en)}</b></div><span class="alt-score" title="درجة التشابه">${x.pct}%</span></div>
  <div class="exc-tags">${Lib.tags(x.r)}</div>
  <div class="alt-cols"><div class="alt-why"><b>لماذا يُقترح؟</b><ul>${x.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div>
  <div class="alt-diff"><b>الفروق عن «${esc(b.name_ar)}»</b><ul>${x.diff.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></div></div>
  <div class="alt-actions"><button class="btn" onclick="CSH_ENC.openCard(${x.r.id})">تفاصيل</button>
  ${inProg?`<button class="btn primary" onclick="CSH_ENC.replace(${id},${x.r.id})">استبدل في البرنامج (مع الحفاظ على الإعدادات)</button>`:`<button class="btn" onclick="CSH_ENC.openCard(${x.r.id},{add:true})">＋ أضف للبرنامج</button>`}</div></article>`).join('');
 }
};

/* ============================ CARD ============================ */
const isTrainee=()=>document.body.classList.contains('trainee-kiosk');
const Card={current:null,opts:{},tab:'anat',
 altOpts(){return {sameEquip:!!$('altEq')?.checked,home:!!$('altHome')?.checked,level:$('altLvl')?.value||'any',limit:8}},
 mediaHtml(r,coach){
  const slot=(k,label,src)=>{const localSrc=window.CSH_STILL&&CSH_STILL.local(r.id)?CSH_STILL.src(r.id,k):'',actual=src||localSrc;return `<div class="med"><div class="med-box">${actual?`<img loading="lazy" decoding="async" src="${actual}" alt="${label} — ${esc(r.name_ar)}">`:`<div class="med-empty">${coach?'لم تتم إضافة صورة':'—'}</div>`}</div><div class="med-cap">${label}</div>${coach?`<div class="med-act"><button class="btn" onclick="CSH_ENC.media.pick(${r.id},'${k}')">${src?'استبدال':'رفع صورة'}</button>${src?`<button class="btn danger" onclick="CSH_ENC.media.clear(${r.id},'${k}')">حذف</button>`:''}</div>`:''}</div>`};
  const real=(window.CSH_REAL_VIDEOS&&window.CSH_REAL_VIDEOS[String(r.id)])||null;
  const gif=(window.CSH_GIFD&&window.CSH_GIFD[String(r.id)])||null;
  const own=!!(window.CSH_OWN&&window.CSH_OWN[String(r.id)]);
  const localMotion=[1,2,3,4,5,6,7,8,10,11,12,13,15,16,,18,20,21,24,,28,29,,35,36,37,38,39,40,41,42,44,46,47,48,50,51,52,53,54,56,57,58,60,,62,63,64,,68,70,71,73,75,76,77,78,82,83,84,85,86,87,89,91,92,95,96,97,98,99,,102,104,105,107,,110,111,113,116,117,118,119,121,124,125,127,,130,132,133,134,135,136,137,138,,142,144,145,149,151,154,155,156,159,161,162,165,166,168,169,170,172,173,,,,179,180,181,184,187,188,191,192,193,194,195,196,199,202,204,207,208,209,212,213,214,216,217,218,220,222,223,225,227,228,229,231,233,235,236,237,238,239,246,,248,250,252,253,254,258,259,261,262,264,266,267,268,275,277,278,282,283,284,288,292,293,294,295,296,297,,300,,,,,309,310,314,315,316,318,319,320,,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,,,421,422,423,,425,426,427,428,429,430,,432,433,].includes(Number(r.id))&&!own?'../trainee-app/assets/motion-v2/'+r.id+'.svg':'';
  const ownFig=(own&&gif)?`<figure class="exgif"><img loading="lazy" decoding="async" src="${esc(gif)}" alt="عرض حركة التمرين" style="display:block;width:100%;max-width:560px;margin:auto;border-radius:12px"><figcaption>عرض حركي للتمرين — محفوظ داخل التطبيق ويشتغل أوفلاين</figcaption></figure>`:'';
  const mediaView=ownFig+((real&&real.mine&&!real.url&&real.poster)?`<figure class="exgif"><img loading="lazy" decoding="async" src="${esc(real.poster)}" alt="صورة التمرين" style="display:block;width:100%;max-width:560px;margin:auto;border-radius:12px"><figcaption>صورة التمرين — محفوظة داخل التطبيق</figcaption></figure>`:(real&&real.mine&&real.url)?`<figure class="exgif"><video controls playsinline loop muted preload="metadata" poster="${esc(real.poster||'')}" src="${esc(real.url)}"></video><figcaption>🎥 فيديو الكابتن — محفوظ داخل التطبيق ويشتغل أوفلاين</figcaption></figure>`:localMotion?`<figure class="exgif"><img loading="lazy" decoding="async" width="300" height="300" src="${esc(localMotion)}" alt="الحركة التوضيحية للتمرين"><figcaption>حركة توضيحية محفوظة داخل التطبيق — متاحة أوفلاين</figcaption></figure>`:real&&real.url?(real.type==='youtube'?`<figure class="exgif"><video poster="${esc(real.poster||'')}" src="${esc(real.url)}" preload="none"></video><figcaption>🎥 ${esc(real.name||r.name_en||r.name_ar)} — <a href="${esc(real.url)}" target="_blank" rel="noopener">فتح على YouTube</a></figcaption></figure>`:`<figure class="exgif"><video controls playsinline preload="none" loop style="display:block;width:100%;max-width:560px;border-radius:12px;background:#000" poster="${esc(real.poster||'')}" src="${esc(real.url)}"></video><figcaption>🎥 ${esc(real.name||r.name_en||r.name_ar)} — فيديو أداء مصوّر${real.credit?` · <a href="${esc(real.creditUrl||"https://ymove.app/exercise-api")}" target="_blank" rel="noopener">${esc(real.creditText||"مصدر الفيديو")}</a>`:''}</figcaption></figure>`):(gif&&!own)?`<figure class="exgif"><img loading="lazy" decoding="async" width="300" height="200" src="${gif}" alt="عرض حركة التمرين"><figcaption>عرض حركي متاح لهذا التمرين</figcaption></figure>`:own?'':`<p class="med-empty" style="padding:10px 12px;margin:8px 0">لا يوجد فيديو مطابق متاح لهذا التمرين في المكتبة حاليًا. استخدم زر «شوف فيديو» لمشاهدة نتائج التمرين نفسه.</p>`);
  const q=(r.name_en||r.name_ar||'exercise')+' exercise proper form technique';
  return `<section class="card-sec"><h3>صور الحركة والفيديو</h3>
  <div class="exercise-video-link" style="margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:12px"><b>🎥 فيديو الأداء على YouTube</b><p style="margin:6px 0 10px">افتح نتائج الفيديو الخاصة بهذا التمرين لمشاهدة الأداء الحقيقي.</p><button type="button" class="btn primary" onclick="window.open('https://www.youtube.com/results?search_query='+encodeURIComponent('${esc(q)}'),'_blank','noopener')">🎥 شوف فيديو</button></div>
  <div class="csh-library-video" style="margin:12px 0">${mediaView}</div>
  <div class="med-grid">${slot('start','بداية الحركة',r.media.start_image)}${slot('end','نهاية الحركة',r.media.end_image)}</div>
  </section>`;
 },
 editorHtml(r){
  const opts=(obj,sel)=>Object.entries(obj).map(([k,v])=>`<option value="${k}" ${k===sel?'selected':''}>${v}</option>`).join('');
  const roles=roleMap(r);
  return `<details class="card-sec ed"><summary>تعديل التصنيف (للكابتن)</summary>
  <p class="muted">التصنيف الحالي مشتق آليًا من بيانات المكتبة ونمط الحركة. عدّله ليطابق خبرتك؛ ينعكس فورًا على الفلاتر والبدائل والتحليل.</p>
  <div class="enc-filter-grid"><div class="field"><label>الصعوبة</label><select id="encDiff">${opts(L.diff,r.difficulty)}</select></div><div class="field"><label>النوع</label><select id="encType">${opts(L.type,r.exercise_type)}</select></div>
  <div class="field"><label>نمط الحركة</label><select id="encPat">${Object.entries(L.pat).map(([k,v])=>`<option value="${k}" ${k===r.movement_pattern?'selected':''}>${k} — ${v}</option>`).join('')}</select></div></div>
  <div class="field"><label>مكان التدريب</label><div class="row">${['gym','home'].map(l=>`<label class="inline"><input class="enc-locchk" type="checkbox" value="${l}" ${r.training_location.includes(l)?'checked':''}> ${L.loc[l]}</label>`).join('')}</div></div>
  <div class="field"><label>المعدات</label><div class="chk-grid">${Object.keys(EQUIP).map(k=>`<label class="inline"><input class="enc-eqchk" type="checkbox" value="${k}" ${r.equipment.includes(k)?'checked':''}> ${esc(eAr(k))}</label>`).join('')}</div></div>
  <div class="field"><label>دور كل عضلة في هذا التمرين</label><div class="role-grid">${Object.keys(MUSCLES).map(k=>`<div class="role-row"><span>${esc(mAr(k))}</span><select id="rl_${k}"><option value="">—</option><option value="p" ${roles[k]==='p'?'selected':''}>أساسية</option><option value="s" ${roles[k]==='s'?'selected':''}>مساعدة</option><option value="st" ${roles[k]==='st'?'selected':''}>مثبتة</option></select></div>`).join('')}</div></div>
  <div class="row"><button class="btn primary" onclick="CSH_ENC.edit.saveClass(${r.id})">حفظ التصنيف</button><button class="btn danger" onclick="CSH_ENC.edit.resetClass(${r.id})">استرجاع الأصل</button></div></details>`;
 },
 addHtml(r){
  const inProg=Prog.has(r.id),t=Prog.defaults();
  return `<section class="card-sec" id="encAddForm"><h3>إضافة إلى البرنامج الحالي في المنشئ</h3>
  ${inProg?'<p class="muted">هذا التمرين موجود بالفعل في البرنامج الحالي.</p>':''}
  <div class="add-grid">
   <div class="field"><label for="addSets">الجولات</label><input id="addSets" type="number" min="1" max="20" value="${t.sets}"></div>
   <div class="field"><label for="addReps">التكرارات</label><input id="addReps" value="${esc(t.reps)}"></div>
   <div class="field"><label for="addLoad">الوزن / الحمل</label><input id="addLoad" value="${esc(t.load)}"></div>
   <div class="field"><label for="addRest">الراحة</label><input id="addRest" value="${esc(t.rest)}"></div>
   <div class="field"><label for="addRir">RIR</label><input id="addRir" type="number" min="0" max="10" value="${t.rir}"></div>
   <div class="field"><label for="addRpe">RPE</label><input id="addRpe" type="number" min="1" max="10" step="0.5" placeholder="اختياري"></div>
   <div class="field"><label for="addTempo">Tempo</label><input id="addTempo" value="${esc(t.tempo)}" placeholder="2-0-2"></div>
   <div class="field wide"><label for="addNotes">ملاحظة</label><input id="addNotes" placeholder="اختياري"></div></div>
  <div class="row"><button class="btn primary" onclick="CSH_ENC.addFromCard(${r.id})" ${inProg?'disabled':''}>＋ أضف للبرنامج</button><button class="btn" onclick="CSH_ENC.closeModal();go('builder')">فتح منشئ البرامج</button></div></section>`;
 },
 html(r,o={}){
  const coach=!isTrainee()&&!o.trainee,fav=(typeof getExerciseFavorites==='function'?getExerciseFavorites():[]).includes(r.id);
  const tab=Card.tab||'anat';
  const hid=['front','back'].map(v=>{const h=Anatomy.hiddenInView(v,roleMap(r));return h.length?`<small class="muted">غير ظاهرة في المنظر ${v==='front'?'الأمامي':'الخلفي'}: ${h.map(mAr).join('، ')}</small>`:''}).join('');
  const ul=(a,cls='')=>a&&a.length?`<ul class="${cls}">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const names=a=>a.map(k=>`${esc(mAr(k))} <span class="xc-en" dir="ltr">(${esc(mEn(k))})</span>`).join('، ')||'—';
  const school=String(r.legacy.school||'').split('/')[0].trim()||'—';
  const typeLbl=L.type[r.exercise_type]||'',diffLbl=L.diff[r.difficulty]||'';
  const chip=(ic,lab,val)=>`<div class="xc-chip"><span class="xc-ic">${ic}</span><div><small>${lab}</small><b>${esc(val)}</b></div></div>`;
  const IC={t:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>',e:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 9v6M5 6v12M19 6v12M22 9v6M5 12h14"/></svg>',s:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 4 2 9l10 5 10-5-10-5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/></svg>'};
  const tabs=[['anat','التشريح'],['alts','البدائل'],['notes','ملاحظات الكابتن']].concat(coach?[['edit','تعديل التصنيف']]:[]);
  let alts=[];try{alts=Alt.find(r.id,{limit:3})||[]}catch(e){}
  const mech=[r.start_position&&`<li><b>وضع البداية:</b> ${esc(r.start_position)}</li>`,r.end_position&&`<li><b>وضع النهاية:</b> ${esc(r.end_position)}</li>`,r.range_of_motion&&`<li><b>مدى الحركة:</b> ${esc(r.range_of_motion)}</li>`].filter(Boolean).join('');
  const steps=r.instructions&&r.instructions.length?`<ol class="steps">${r.instructions.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'';
  return `<header class="card-head xc-head"><span class="xc-headname"><bdi dir="auto">${esc(r.name_ar)}</bdi></span><button class="btn xc-close" onclick="CSH_ENC.closeModal()" aria-label="إغلاق">✕ إغلاق</button></header>
  <div class="xc-grid">
  <div class="xc-main">
    <div class="xc-titlebar"><div><span class="xc-badge">${esc(typeLbl)}</span>${diffLbl?`<span class="xc-badge soft">${esc(diffLbl)}</span>`:''}${coach&&r.review_status!=='coach_reviewed'?'<span class="xc-badge warn" title="التصنيف مشتق آليًا ويحتاج مراجعة الكابتن">تصنيف آلي — راجِعه</span>':''}<h2 class="xc-en" dir="ltr">${esc(r.name_en)}</h2></div>
     <button class="xc-fav ${fav?'on':''}" onclick="toggleExerciseFavorite(${r.id});CSH_ENC.refreshCard()">${fav?'♥ في المفضلة':'♡ إضافة للمفضلة'}</button></div>
    <div class="xc-chips">${chip(IC.t,'المنطقة المستهدفة',sectionAr(r))}${chip(IC.e,'الأداة',eqNames(r)||'—')}${chip(IC.s,'المدرسة',school)}</div>
    <div class="xc-tabs" role="tablist">${tabs.map(([k,l])=>`<button class="xc-tab ${k===tab?'on':''}" data-t="${k}" role="tab" onclick="CSH_ENC.cardTab('${k}')">${l}</button>`).join('')}</div>
    <div class="xc-panel ${tab==='anat'?'on':''}" data-t="anat"><div class="xc-anat"><div class="xc-anat-txt"><h4>العضلات المستهدفة</h4><p>${names(r.primary_muscles)}</p>${r.secondary_muscles.length?`<h4>العضلات المساعدة</h4><p>${names(r.secondary_muscles)}</p>`:''}${Anatomy.legend(r)}</div><div class="xc-anat-fig">${Anatomy.pair(r,{h:260,big:true})}</div></div><div class="anat-note">${hid}<small class="muted">رسم تشريحي تخطيطي (SVG) وليس صورة فوتوغرافية. العضلات المثبتة تقدير مبني على نمط الحركة والمعدات.</small></div></div>
    <div class="xc-panel ${tab==='alts'?'on':''}" data-t="alts" id="encAlts"><p class="muted">اقتراحات مبنية على العضلة ونمط الحركة والمعدات والمستوى. <b>لا تُعدّ بدائل مناسبة للإصابات دون تقييم متخصص.</b></p>
      <div class="alt-filters"><label class="inline"><input type="checkbox" id="altEq" onchange="CSH_ENC.altRefresh()"> نفس المعدات/الفئة</label><label class="inline"><input type="checkbox" id="altHome" onchange="CSH_ENC.altRefresh()"> يُؤدى في المنزل</label><select id="altLvl" onchange="CSH_ENC.altRefresh()"><option value="any">أي مستوى</option><option value="same">نفس المستوى</option><option value="easier">أسهل</option><option value="harder">أصعب</option></select></div>
      <div id="encAltList">${Alt.html(r.id,{limit:8})}</div></div>
    <div class="xc-panel ${tab==='notes'?'on':''}" data-t="notes">${coach?`<textarea id="encNotes" rows="4" placeholder="أضف ملاحظاتك الفنية الخاصة بهذا التمرين…">${esc(r.coaching_notes)}</textarea><div class="row"><button class="btn primary" onclick="CSH_ENC.edit.saveNotes(${r.id})">حفظ الملاحظات</button></div>`:`<p>${esc(r.coaching_notes)||'—'}</p>`}</div>
    ${coach?`<div class="xc-panel ${tab==='edit'?'on':''}" data-t="edit">${Card.editorHtml(r).replace('<details class="card-sec ed">','<details class="card-sec ed" open>')}</div>`:''}
    ${mech?`<section class="xc-box"><h3>⚙ الميكانيكا</h3><ul>${mech}</ul></section>`:''}
    <section class="xc-box"><h3>◉ الأداء</h3>${steps}${r.breathing?`<ul><li><b>التنفس:</b> ${esc(r.breathing)}</li></ul>`:''}${!steps&&!r.breathing?'<p class="muted">—</p>':''}</section>
    <section class="xc-box"><h3>✕ الأخطاء الشائعة</h3>${ul(r.common_mistakes,'xc-x')||'<p class="muted">—</p>'}${r.safety_notes?`<p class="xc-safe"><b>⚠ السلامة:</b> ${esc(r.safety_notes)}</p>`:''}</section>
  </div>
  <aside class="xc-left">
    ${Card.mediaHtml(r,coach)}
    <section class="xc-box"><h3>نظرة عامة</h3><ul class="xc-kv"><li><span>التصنيف</span><b>${esc(typeLbl)||'—'}</b></li><li><span>المستوى</span><b>${esc(diffLbl)||'—'}</b></li><li><span>المنطقة</span><b>${esc(sectionAr(r))}</b></li><li><span>الأداة</span><b>${esc(eqNames(r)||'—')}</b></li></ul></section>
    <section class="xc-box"><h3>البدائل المقترحة</h3>${alts.map(x=>`<button class="xc-alt" onclick="CSH_ENC.openCard(${x.r.id})"><span>${esc(x.r.name_ar)}</span><i>${x.pct}%</i></button>`).join('')||'<p class="muted">—</p>'}<button class="xc-link" onclick="CSH_ENC.cardTab('alts');document.querySelector('#encModal .xc-tabs')?.scrollIntoView({behavior:'auto',block:'center'})">كل البدائل ←</button></section>
    ${coach?Card.addHtml(r):''}
  </aside></div>`;
 },
 open(id,o={}){const r=rec(id);if(!r){say('التمرين غير موجود');return}Anatomy.ensureDefs();Card.current=id;Card.opts=o;Card.tab=o.alts?'alts':'anat';
  const w=Modal.open(Card.html(r,o),'enc-card');
  const target=o.add?'encAddForm':o.alts?'encAlts':null;if(target&&$(target)&&!isTrainee())setTimeout(()=>$(target)?.scrollIntoView({block:'start'}),30)},
 refresh(id){if(Card.current!==id||!$('encModal'))return;const sh=document.querySelector('#encModal .enc-sheet'),st=sh.scrollTop,r=rec(id);sh.innerHTML=Card.html(r,Card.opts);sh.scrollTop=st}
};

/* ============================ PROGRAMS ============================ */
const cur=()=>(typeof currentItems!=='undefined'?currentItems:null);
const Prog={
 has(id){const a=cur();if(!a)return false;const d=(typeof PB!=='undefined')?PB.day:0;return a.some(x=>Number(x.id)===Number(id)&&(Number(x.day)||0)===d)},
 defaults(){return {sets:3,reps:'8–12',load:'حسب القدرة',rest:'90–120 ث',rir:2,tempo:'2-0-2'}},
 validate(p){
  const sets=Number(p.sets);if(!Number.isInteger(sets)||sets<1||sets>20)return 'الجولات يجب أن تكون عددًا صحيحًا من 1 إلى 20';
  if(!String(p.reps||'').trim())return 'حدد التكرارات';
  if(p.rir!==''&&p.rir!==undefined&&(Number(p.rir)<0||Number(p.rir)>10))return 'RIR من 0 إلى 10';
  if(p.rpe!==''&&p.rpe!==undefined&&p.rpe!==null&&(Number(p.rpe)<1||Number(p.rpe)>10))return 'RPE من 1 إلى 10';
  if(p.tempo&&!/^[0-9xX]-[0-9xX]-[0-9xX](-[0-9xX])?$/.test(String(p.tempo).trim()))return 'صيغة Tempo مثل 2-0-2 أو 3-1-X-0';
  return '';
 },
 addWith(id,p={}){
  const a=cur();if(!a){say('منشئ البرامج غير جاهز');return false}
  const r=rec(id);if(!r)return false;
  if(Prog.has(id)){say('التمرين موجود بالفعل في البرنامج');return false}
  const d=Prog.defaults(),item={id:r.id,sets:Number(p.sets??d.sets),reps:String(p.reps??d.reps),rest:String(p.rest??d.rest),load:String(p.load??d.load),notes:String(p.notes??''),
   rirTarget:p.rir===''||p.rir===undefined?d.rir:Number(p.rir),tempo:String(p.tempo??d.tempo)};
  if(p.rpe!==undefined&&p.rpe!==''&&p.rpe!==null)item.rpeTarget=Number(p.rpe);
  const err=Prog.validate({...item,rir:item.rirTarget,rpe:item.rpeTarget});if(err){say(err);return false}
  if(typeof PB!=='undefined'){PB.ensure();item.uid=PB.uid();item.day=PB.day}
  a.push(item);if(typeof renderProgramItems==='function')renderProgramItems();say('تمت إضافة «'+r.name_ar+'» إلى البرنامج');return true},
 compat(a,b){
  const same=a.movement_pattern===b.movement_pattern&&a.exercise_type===b.exercise_type&&a.primary_muscles[0]===b.primary_muscles[0];
  const eqChange=a.legacy.equipment_group!==b.legacy.equipment_group;
  return {full:same,eqChange};
 },
 replace(oldId,newId){
  const a=cur();if(!a)return false;const dd=(typeof PB!=='undefined')?PB.day:0,i=a.findIndex(x=>Number(x.id)===Number(oldId)&&(Number(x.day)||0)===dd);
  if(i<0){say('التمرين الأصلي غير موجود في البرنامج الحالي');return false}
  if(a.some(x=>Number(x.id)===Number(newId)&&(Number(x.day)||0)===dd)){say('التمرين البديل موجود بالفعل في هذا اليوم');return false}
  const A=rec(oldId),B=rec(newId);if(!A||!B)return false;const c=Prog.compat(A,B),old=a[i],ni={...old,id:B.id};
  let msg;
  if(c.full){msg='تم الاستبدال مع الحفاظ على الجولات والتكرارات والراحة'+(c.eqChange?' (تمت إعادة ضبط الحمل لاختلاف الأداة)':'')}
  else{ni.reps=B.exercise_type==='Isolation'?'10–15':'6–10';msg='تم الاستبدال مع الحفاظ على الجولات والراحة؛ التكرارات أُعيدت لنطاق مناسب للنوع '+L.type[B.exercise_type]}
  if(c.eqChange||!c.full)ni.load='حسب القدرة';
  a[i]=ni;if(typeof renderProgramItems==='function')renderProgramItems();Modal.close();say(msg);return true},
 volumeAdvice(shown,lvAr){
  const hi=shown.filter(x=>x.status==='high'),lo=shown.filter(x=>x.status==='low'),names=a=>a.map(x=>esc(x.g.ar)).join('، ');
  let v='';
  if(hi.length)v=`<div class="wv-idle"><b>⚠ فوق نطاق مستوى «${esc(lvAr)}»:</b> ${names(hi)} — قلّل الجولات، أو اعمل أسبوع تخفيف لو المتدرب مرهق.</div>`;
  else if(lo.length)v=`<div class="wv-idle"><b>ℹ تحت نطاق مستوى «${esc(lvAr)}»:</b> ${names(lo)} — زوّد جولة أو اتنين في الأسبوع، وماتزودش غير لو بيتعافى كويس.</div>`;
  return v+`<details class="pb-help"><summary>امتى أرفع الفوليوم وامتى أقلله؟</summary>
   <p class="muted"><b>ابدأ بالأقل اللي بيحرّك التطور.</b> لو المتدرب بيتطور على 10 جولات للعضلة، ماتزودش.</p>
   <p class="muted"><b>زوّد (جولة أو اتنين كل أسبوع أو اتنين)</b> لو الأوزان أو التكرارات بتزيد، والنوم والأكل كويسين، ومفيش ألم مفاصل.</p>
   <p class="muted"><b>قلّل / اعمل تخفيف</b> لو الأوزان وقفت أو نزلت 2–3 أسابيع، أو فيه إرهاق ونوم وحش ومفاصل بتوجع، أو بعد 4–8 أسابيع فوليوم عالي، أو وقت ضغط وعجز سعرات.</p>
   <div><button class="btn" onclick="PB.deload()">إنشاء برنامج التخفيف من الحالي</button></div></details>`},
 volume(items=cur()||[]){
  const out={};let total=0;(items||[]).forEach(it=>{const r=rec(it.id!==undefined?it.id:it.exerciseId);if(!r)return;const n=Math.max(0,Number(it.sets)||0);total+=n;
   r.primary_muscles.forEach(k=>{out[k]=(out[k]||0)+n});r.secondary_muscles.forEach(k=>{if(!r.primary_muscles.includes(k))out[k]=(out[k]||0)+n*.5})});
  return {total,byMuscle:out};
 },
 decorate(){
  Anatomy.ensureDefs();
  document.querySelectorAll('#programItems .program-item').forEach(card=>{
   if(card.querySelector('[data-enc]'))return;const btn=card.querySelector('button[onclick^="removeExercise"]');const m=btn?.getAttribute('onclick')?.match(/removeExercise\((\d+)\)/);if(!m)return;
   const id=Number(m[1]),it=(cur()||[]).find(x=>Number(x.id)===id),r=rec(id);if(!it||!r)return;
   const box=document.createElement('div');box.dataset.enc='1';box.className='enc-item-tools';
   box.innerHTML=`<div class="enc-item-mini">${(function(){const v=(window.CSH_REAL_VIDEOS||{})[String(id)]||{};const p=v.poster||(v.url?String(v.url).replace(/\.mp4(\?.*)?$/,'.jpg'):'');return p?'<img class="enc-mini-poster" src="'+esc(p)+'" alt="'+esc(r.name_ar)+'" loading="lazy">':'<span class="ccx-novid">مفيش فيديو</span>';})()}<div><div class="exc-tags">${Lib.tags(r)}</div><div class="exc-mus"><span class="dot r-p"></span>${r.primary_muscles.map(k=>esc(mAr(k))).join('، ')}</div></div></div>
   <div class="program-fields"><div class="field"><label>RPE مستهدف</label><input type="number" min="1" max="10" step="0.5" value="${esc(it.rpeTarget??'')}" placeholder="اختياري" onchange="updateItem(${id},'rpeTarget',this.value)"></div></div>
   <div class="row"><button class="btn" onclick="CSH_ENC.openCard(${id},{trainee:false})">تفاصيل التمرين</button><button class="btn primary" onclick="CSH_ENC.openCard(${id},{alts:true})">بدائل / استبدال</button></div>`;
   card.appendChild(box)});
  Prog.renderVolume();
  // quick details button in the builder's choice list
  document.querySelectorAll('#builderChoices .builder-choice').forEach(c=>{if(c.querySelector('[data-enc]'))return;const b=c.querySelector('button[onclick^="addExercise"]');const mm=b?.getAttribute('onclick')?.match(/addExercise\((\d+)\)/);if(!mm)return;const d=document.createElement('button');d.className='btn';d.dataset.enc='1';d.textContent='تفاصيل';d.setAttribute('onclick',`CSH_ENC.openCard(${mm[1]},{add:true})`);b.insertAdjacentElement('beforebegin',d)});
 },
 renderVolume(){
  const host=$('programItems');if(!host)return;let box=$('encProgramVolume');
  if(!box){box=document.createElement('section');box.id='encProgramVolume';box.className='panel';box.style.marginTop='14px';const after=$('programTrainingAnalysis')||host;after.insertAdjacentElement('afterend',box)}
  const items=cur()||[];
  if(!items.length){box.innerHTML='<h3>الجولات الأسبوعية لكل عضلة</h3><div class="muted">أضف تمارين ليظهر عدد جولات الصدر والظهر والباقي في الأسبوع.</div>';return}
  const lvAr=$('programLevel')?.value||'متوسط',a=Intel.analyze(items,{freq:1,scope:'full',level:lvAr});
  const nDays=(typeof PB!=='undefined'&&PB.days)?PB.days.length:1;
  const dayName=d=>(typeof PB!=='undefined'&&PB.days[d]&&PB.days[d].name)||('اليوم '+(d+1));
  const perDay=g=>{const o={};items.forEach(it=>{const r=rec(it.id!==undefined?it.id:it.exerciseId);if(!r)return;const n=Math.max(0,Number(it.sets)||0),d=Number(it.day)||0;
   if(r.primary_muscles.some(k=>g.m.includes(k)))o[d]=(o[d]||0)+n;else if(r.secondary_muscles.some(k=>g.m.includes(k)))o[d]=(o[d]||0)+n*.5});return o};
  const LBL={ok:'في النطاق المرجعي',low:'أقل من المرجعي',high:'أعلى من المرجعي',missing:'بدون عمل مباشر'};
  const shown=a.groups.filter(x=>x.tot>0),idle=a.groups.filter(x=>x.tot===0&&x.mn>0);
  const scale=Math.max(1,...shown.map(x=>Math.max(x.tot,x.mx)));
  const trainedDays=new Set(items.map(it=>Number(it.day)||0)).size;
  const rows=shown.map(x=>{
   const pd=perDay(x.g),dk=Object.keys(pd).map(Number).sort((p,q)=>p-q);
   const days=nDays>1&&dk.length?`<div class="wv-days">${dk.map(d=>`<span>${esc(dayName(d))}: <b>${fix(pd[d])}</b></span>`).join('')}</div>`:'';
   const ind=x.indirect>0?` <span class="wv-ind">(منها ${fix(x.indirect)} غير مباشرة)</span>`:'';
   return `<div class="wv-row wv-${x.status}"><div class="wv-head"><span class="wv-name">${esc(x.g.ar)}</span><b class="wv-num">${fix(x.tot)}<small> جولة / أسبوع</small></b></div>
   <div class="wv-bar"><u style="inset-inline-start:${x.mn/scale*100}%;width:${Math.max(0,(x.mx-x.mn))/scale*100}%"></u><i style="width:${Math.min(100,x.tot/scale*100)}%"></i></div>
   <div class="wv-meta"><span>المرجعي ${x.mn}–${x.mx}${ind}</span><span class="wv-tag">${LBL[x.status]||''}</span></div>${days}</div>`}).join('');
  box.innerHTML=`<div class="row between"><h3>الجولات الأسبوعية لكل عضلة</h3><button class="btn primary" onclick="CSH_ENC.analyzeBuilder()">تحليل متقدم — Exercise Intelligence ↗</button></div>
  <div class="wv-sum"><span><b>${fix(a.totalSets)}</b> جولة في الأسبوع</span><span><b>${trainedDays}</b> ${trainedDays===1?'يوم تدريب':'أيام تدريب'}</span><span><b>${shown.length}</b> مجموعة عضلية</span></div>
  <div class="muted" style="font-size:12px">البرنامج بكل أيامه يُحسب كأسبوع واحد. العضلة الأساسية = جولة، والمساعدة = نصف جولة. النطاقات مرجعية فقط والقرار للكابتن، ولا يتغير البرنامج تلقائيًا.</div>
  <div class="wv-list">${rows}</div>
  ${idle.length?`<div class="wv-idle"><b>بدون جولات حاليًا:</b> ${idle.map(x=>esc(x.g.ar)).join('، ')}</div>`:''}
   ${Prog.volumeAdvice(shown,lvAr)}`;
 }
};
/* ============================ PROGRAM DESIGNER (days / prescription / tempo) ============================
   Additive model: program.days=[{name,focus}] and every item gets {day:index, uid}. program.items stays a flat list,
   so older programs (no days) open as a single day and every legacy consumer keeps working. */
const PB={
 day:0,days:[{name:'اليوم 1',focus:''}],
 uid(){return 'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)},
 items(){return typeof currentItems!=='undefined'?currentItems:[]},
 ensure(){
  const a=PB.items();let max=0;
  a.forEach(x=>{if(!x.uid)x.uid=PB.uid();if(!Number.isInteger(x.day)||x.day<0)x.day=0;if(x.day>max)max=x.day});
  while(PB.days.length<=max)PB.days.push({name:'اليوم '+(PB.days.length+1),focus:''});
  if(PB.day>=PB.days.length)PB.day=PB.days.length-1;if(PB.day<0)PB.day=0;
 },
 dayItems(d=PB.day){PB.ensure();return PB.items().filter(x=>x.day===d)},
 find(uid){return PB.items().find(x=>x.uid===uid)},
 reset(){PB.day=0;PB.days=[{name:'اليوم 1',focus:''}]},
 /* ---- prescriptions ---- */
 goalKey(){const g=($('programGoal')?.value||'');return /القوة/.test(g)?'strength':/التحمل/.test(g)?'endurance':/(الكتلة|بناء|زيادة الوزن|تشكيل)/.test(g)?'hyper':'general'},
 levelKey(){const l=($('programLevel')?.value||'متوسط');return /مبتدئ/.test(l)?'Beginner':/متقدم/.test(l)?'Advanced':'Intermediate'},
 PRESET:{
  strength:{Compound:{sets:4,reps:'3–6',rest:'3 د',tempo:'2-0-X-0',rir:2},Isolation:{sets:3,reps:'8–12',rest:'90 ث',tempo:'2-0-2-0',rir:2}},
  hyper:{Compound:{sets:3,reps:'6–10',rest:'2 د',tempo:'3-0-1-0',rir:2},Isolation:{sets:3,reps:'10–15',rest:'75 ث',tempo:'2-1-2-0',rir:1}},
  endurance:{Compound:{sets:3,reps:'12–15',rest:'60 ث',tempo:'2-0-2-0',rir:3},Isolation:{sets:3,reps:'15–20',rest:'45 ث',tempo:'2-0-2-0',rir:3}},
  general:{Compound:{sets:3,reps:'8–12',rest:'90 ث',tempo:'2-0-2-0',rir:2},Isolation:{sets:3,reps:'10–15',rest:'60 ث',tempo:'2-0-2-0',rir:2}}
 },
 /* عضلات خفيفة/صغيرة: تتحمّل تكرارات أعلى (12–20) بدل 10–15 */
 LIGHT:['calves','soleus','forearm_flexors','forearm_extensors','side_delt','rear_delt','abs_upper','abs_lower','obliques','core','adductors','abductors'],
 presetFor(r,goal,level){
  const gk=goal||PB.goalKey(),lv=level||PB.levelKey(),iso=!!(r&&r.exercise_type==='Isolation'),d={...PB.PRESET[gk][iso?'Isolation':'Compound']};
  if(lv==='Beginner'){d.sets=Math.max(2,d.sets-1);d.rir=Math.min(4,d.rir+1)}
  else if(lv==='Advanced'&&gk==='hyper'&&!iso)d.sets=d.sets+1;
  if(iso&&gk!=='endurance'&&r.primary_muscles&&PB.LIGHT.includes(r.primary_muscles[0]))d.reps=gk==='strength'?'10–15':'12–20';
  return d},
 GOALAR:{strength:'قوة',hyper:'تضخيم',endurance:'تحمل',general:'عام'},
 /* ---- timing ---- */
 num(s){const m=String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+(\.\d+)?/g);return m?m.map(Number):[]},
 restSec(s){const n=PB.num(s);if(!n.length)return 90;const v=n.length>1?(n[0]+n[1])/2:n[0];return /د|min/i.test(String(s))?v*60:v},
 repsAvg(s){const n=PB.num(s);if(!n.length)return 10;return n.length>1?(n[0]+n[1])/2:n[0]},
 tempoSec(t){const p=String(t||'').trim().split('-');if(p.length<3)return 4;return p.reduce((s,x)=>s+(/x/i.test(x)?1:(Number(x)||0)),0)||4},
 setSec(it){return PB.repsAvg(it.reps)*PB.tempoSec(it.tempo)+PB.restSec(it.rest)},
 minutes(items){let t=0;items.forEach(it=>{const n=Math.max(1,Number(it.sets)||1);t+=n*PB.setSec(it)});return Math.round(t/60)},
 /* ---- editing ---- */
 add(id,p={}){
  PB.ensure();const r=rec(id);if(!r)return false;
  if(PB.dayItems().some(x=>Number(x.id)===Number(id))){say('التمرين موجود بالفعل في هذا اليوم');return false}
  const d=PB.presetFor(r),it={uid:PB.uid(),day:PB.day,id:r.id,sets:Number(p.sets??d.sets),reps:String(p.reps??d.reps),rest:String(p.rest??d.rest),load:String(p.load??'حسب القدرة'),notes:String(p.notes??''),
   rirTarget:p.rir===''||p.rir===undefined?d.rir:Number(p.rir),tempo:String(p.tempo??d.tempo)};
  if(p.rpe!==undefined&&p.rpe!==''&&p.rpe!==null)it.rpeTarget=Number(p.rpe);
  PB.items().push(it);return it},
 set(uid,key,val){
  const it=PB.find(uid);if(!it)return;
  if(key==='sets'){const n=Math.round(Number(val));if(!(n>=1&&n<=20)){say('الجولات من 1 إلى 20');PB.render();return}it.sets=n}
  else if(key==='tempo'){const v=String(val).trim();if(v&&!/^[0-9xX]-[0-9xX]-[0-9xX](-[0-9xX])?$/.test(v)){say('صيغة Tempo مثل 3-1-1-0');PB.render();return}it.tempo=v}
  else if(key==='rirTarget'||key==='rpeTarget'){if(val===''){delete it[key]}else{const n=Number(val),lo=key==='rpeTarget'?1:0;if(!(n>=lo&&n<=10)){say(key==='rpeTarget'?'RPE من 1 إلى 10':'RIR من 0 إلى 10');PB.render();return}it[key]=n}}
  else it[key]=String(val);
  PB.refreshSummary()},
 remove(uid){const a=PB.items(),i=a.findIndex(x=>x.uid===uid);if(i>=0){a.splice(i,1);PB.render()}},
 move(uid,dir){ // reorder inside the day
  const a=PB.items(),it=PB.find(uid);if(!it)return;const day=a.filter(x=>x.day===it.day),k=day.indexOf(it),j=k+dir;if(j<0||j>=day.length)return;
  const ia=a.indexOf(it),ib=a.indexOf(day[j]);a[ia]=day[j];a[ib]=it;PB.render()},
 toDay(uid,d,copy){
  const it=PB.find(uid);d=Number(d);if(!it||!Number.isInteger(d)||d===it.day||!PB.days[d])return;
  if(PB.items().some(x=>x.day===d&&Number(x.id)===Number(it.id))){say('التمرين موجود بالفعل في ذلك اليوم');PB.render();return}
  if(copy){PB.items().push({...it,uid:PB.uid(),day:d});say('تم النسخ إلى «'+PB.days[d].name+'»')}else{it.day=d;say('تم النقل إلى «'+PB.days[d].name+'»')}
  PB.render()},
 addDay(){if(PB.days.length>=7){say('الحد الأقصى 7 أيام');return}PB.ensure();PB.days.push({name:'اليوم '+(PB.days.length+1),focus:''});PB.day=PB.days.length-1;PB.render()},
 pickDay(i){PB.day=i;PB.render();if(typeof renderBuilderChoices==='function')try{renderBuilderChoices()}catch(e){}},
 renameDay(v){PB.days[PB.day].name=String(v).trim()||('اليوم '+(PB.day+1));PB.renderTabs()},
 focusDay(v){PB.days[PB.day].focus=String(v)},
 copyDay(){
  if(PB.days.length>=7){say('الحد الأقصى 7 أيام');return}PB.ensure();const src=PB.dayItems(),n=PB.days.length;
  PB.days.push({name:PB.days[PB.day].name+' (نسخة)',focus:PB.days[PB.day].focus});src.forEach(it=>PB.items().push({...it,uid:PB.uid(),day:n}));PB.day=n;PB.render();say('تم نسخ اليوم')},
 deleteDay(){
  if(PB.days.length<=1){say('لا يمكن حذف اليوم الوحيد؛ احذف تمارينه بدلًا من ذلك');return}
  const n=PB.dayItems().length;if(n&&!confirm('حذف «'+PB.days[PB.day].name+'» وتمارينه ('+n+')؟'))return;
  const a=PB.items(),keep=a.filter(x=>x.day!==PB.day);keep.forEach(x=>{if(x.day>PB.day)x.day--});a.length=0;keep.forEach(x=>a.push(x));PB.days.splice(PB.day,1);PB.day=Math.min(PB.day,PB.days.length-1);PB.render()},
 moveDay(dir){
  const i=PB.day,j=i+dir;if(j<0||j>=PB.days.length)return;PB.items().forEach(x=>{if(x.day===i)x.day=j;else if(x.day===j)x.day=i});
  [PB.days[i],PB.days[j]]=[PB.days[j],PB.days[i]];PB.day=j;PB.render()},
 applyGoal(scope){
  const goal=$('encGoalSel')?.value||PB.goalKey(),list=scope==='all'?PB.items():PB.dayItems();if(!list.length){say('لا توجد تمارين');return}
  list.forEach(it=>{const r=rec(it.id);const d=PB.presetFor(r,goal);it.sets=d.sets;it.reps=d.reps;it.rest=d.rest;it.tempo=d.tempo;it.rirTarget=d.rir});
  PB.render();say('تم تطبيق نمط «'+PB.GOALAR[goal]+'» على '+(scope==='all'?'كل الأيام':'هذا اليوم')+' — راجع الأرقام قبل الحفظ')},
 /* ---- draft generator (needs coach review) ---- */
 SPLITS:{
  fb3:{name:'جسم كامل × 3',days:[['جسم كامل A','fb'],['جسم كامل B','fb'],['جسم كامل C','fb']]},
  ul4:{name:'علوي / سفلي × 4',days:[['علوي A','up'],['سفلي A','lo'],['علوي B','up'],['سفلي B','lo']]},
  ppl3:{name:'دفع / سحب / رجل × 3',days:[['دفع','push'],['سحب','pull'],['رجل','legs']]},
  ppl6:{name:'دفع / سحب / رجل × 6',days:[['دفع A','push'],['سحب A','pull'],['رجل A','legs'],['دفع B','push'],['سحب B','pull'],['رجل B','legs']]},
  bro5:{name:'تقسيم عضلي × 5',days:[['صدر','chest'],['ظهر','back'],['أكتاف','shoulders'],['ذراعين','arms'],['رجل','legs']]}
 },
 SLOTS:{
  fb:[[['quads'],'Compound'],[['chest_mid','chest_upper'],'Compound'],[['lats'],'Compound'],[['hamstrings','glutes'],'Compound'],[['front_delt','side_delt'],'Isolation'],[['abs_upper','abs_lower','core'],'Isolation'],[['biceps'],'Isolation'],[['triceps'],'Isolation']],
  up:[[['chest_mid','chest_upper'],'Compound'],[['lats'],'Compound'],[['front_delt'],'Compound'],[['mid_back','lats'],'Compound'],[['side_delt'],'Isolation'],[['biceps'],'Isolation'],[['triceps'],'Isolation'],[['rear_delt'],'Isolation']],
  lo:[[['quads'],'Compound'],[['hamstrings','glutes'],'Compound'],[['glutes'],'Compound'],[['quads'],'Isolation'],[['hamstrings'],'Isolation'],[['calves'],'Isolation'],[['abs_lower','core','abs_upper'],'Isolation'],[['adductors','abductors'],'Isolation']],
  push:[[['chest_mid'],'Compound'],[['chest_upper'],'Compound'],[['front_delt'],'Compound'],[['side_delt'],'Isolation'],[['triceps'],'Isolation'],[['triceps'],'Isolation'],[['chest_lower','chest_mid'],'Isolation'],[['side_delt'],'Isolation']],
  pull:[[['lats'],'Compound'],[['mid_back'],'Compound'],[['lats','mid_back'],'Compound'],[['rear_delt'],'Isolation'],[['biceps'],'Isolation'],[['biceps','brachialis'],'Isolation'],[['upper_traps'],'Isolation'],[['forearm_flexors','forearm_extensors'],'Isolation']],
  legs:[[['quads'],'Compound'],[['hamstrings'],'Compound'],[['glutes'],'Compound'],[['quads'],'Isolation'],[['hamstrings'],'Isolation'],[['calves'],'Isolation'],[['adductors','abductors'],'Isolation'],[['abs_lower','core'],'Isolation']],
  chest:[[['chest_mid'],'Compound'],[['chest_upper'],'Compound'],[['chest_lower'],'Compound'],[['chest_mid','chest_upper'],'Isolation'],[['chest_mid'],'Isolation'],[['triceps'],'Isolation']],
  back:[[['lats'],'Compound'],[['mid_back'],'Compound'],[['lats'],'Compound'],[['mid_back','lats'],'Compound'],[['rear_delt'],'Isolation'],[['lower_back'],'Isolation']],
  shoulders:[[['front_delt'],'Compound'],[['side_delt'],'Isolation'],[['side_delt'],'Isolation'],[['rear_delt'],'Isolation'],[['upper_traps'],'Isolation'],[['front_delt'],'Isolation']],
  arms:[[['biceps'],'Isolation'],[['triceps'],'Compound'],[['biceps','brachialis'],'Isolation'],[['triceps'],'Isolation'],[['forearm_flexors'],'Isolation'],[['triceps'],'Isolation']]
 },
 pickFor(slot,ctx){
  const [mus,type]=slot,lvl=ctx.level,rank={Beginner:0,Intermediate:1,Advanced:2},lv=rank[lvl];
  let best=null,bs=-1e9;
  allRecords().forEach(r=>{
   if(ctx.usedDay.has(r.id))return;
   if(!mus.includes(r.primary_muscles[0]))return;
   if(ctx.home&&!r.training_location.includes('home'))return;
   if(rank[r.difficulty]>lv+(lvl==='Beginner'?0:0))return;
   if(MQ.pick(r)===null&&false)return;
   let s=0;
   s+=r.exercise_type===type?30:(type==='Compound'&&r.exercise_type==='Compound'?30:0);
   if(r.exercise_type!==type)s-=25;
   s+=mus.indexOf(r.primary_muscles[0])===0?6:0;
   s+=(rank[r.difficulty]===lv)?5:0;
   if(['Push','Pull','Squat','Hinge'].includes(r.movement_pattern)&&type==='Compound')s+=6;
   if(ctx.usedWeek.has(r.id))s-=18;
   if(ctx.eqDay.has(r.equipment[0]))s-=4;
   if(r.equipment[0]==='barbell'||r.equipment[0]==='dumbbell'||r.equipment[0]==='cable'||r.equipment[0]==='machine')s+=3;
   if(!ctx.home&&r.equipment.includes('bodyweight')&&type==='Compound'&&r.primary_muscles[0]!=='abs_upper')s-=3;
   s-=r.id*0.001; // stable tie-break by library order
   if(s>bs){bs=s;best=r}
  });
  return best;
 },
 generate(){
  const sp=PB.SPLITS[$('encSplit')?.value||'ppl3'],per=Math.max(3,Math.min(8,Number($('encPer')?.value)||6)),home=($('encLoc')?.value==='home');
  const had=PB.items().length;
  if(had&&!confirm('سيتم استبدال الأيام والتمارين الحالية بمسودة جديدة. متابعة؟'))return;
  const goal=PB.goalKey(),level=PB.levelKey(),usedWeek=new Set(),out=[],days=[];
  sp.days.forEach(([nm,kind],di)=>{
   const ctx={level,home,usedDay:new Set(),usedWeek,eqDay:new Set()};days.push({name:nm,focus:''});
   PB.SLOTS[kind].slice(0,per).forEach(slot=>{
    const r=PB.pickFor(slot,ctx);if(!r)return;ctx.usedDay.add(r.id);ctx.eqDay.add(r.equipment[0]);usedWeek.add(r.id);
    const d=PB.presetFor(r,goal);out.push({uid:PB.uid(),day:di,id:r.id,sets:d.sets,reps:d.reps,rest:d.rest,load:'حسب القدرة',notes:'',rirTarget:d.rir,tempo:d.tempo});
   });
  });
  const a=PB.items();a.length=0;out.forEach(x=>a.push(x));PB.days=days;PB.day=0;
  PB.render();say('تم إنشاء مسودة ('+days.length+' أيام، '+out.length+' تمرين) — راجعها وعدّلها قبل الحفظ؛ لا تُعتمد تلقائيًا');
 },
 /* ---- rendering ---- */
 tabsHtml(){
  PB.ensure();
  return PB.days.map((d,i)=>{const n=PB.items().filter(x=>x.day===i).length;return `<button type="button" class="pb-tab ${i===PB.day?'on':''}" onclick="PB.pickDay(${i})" aria-pressed="${i===PB.day}">${esc(d.name)} <span class="pb-n">${n}</span></button>`}).join('')+`<button type="button" class="pb-tab add" onclick="PB.addDay()" aria-label="إضافة يوم">＋ يوم</button>`;
 },
 renderTabs(){const t=$('pbTabs');if(t)t.innerHTML=PB.tabsHtml()},
 summaryHtml(){
  const di=PB.dayItems(),sets=di.reduce((s,x)=>s+(Number(x.sets)||0),0),all=PB.items(),tot=all.reduce((s,x)=>s+(Number(x.sets)||0),0);
  return `<div class="pb-sum"><span><b>${di.length}</b> تمرين</span><span><b>${sets}</b> جولة</span><span>≈ <b>${PB.minutes(di)}</b> دقيقة</span><span class="muted">الأسبوع: ${all.length} تمرين • ${tot} جولة • ${PB.days.length} أيام</span></div>`;
 },
 refreshSummary(){const s=$('pbSummary');if(s)s.innerHTML=PB.summaryHtml();Prog.renderVolume()},
 itemHtml(it,k,n){
  const r=rec(it.id);if(!r)return `<article class="program-item pb-item"><div class="muted">تمرين غير موجود في المكتبة (id ${esc(it.id)})</div><button class="btn danger" onclick="PB.remove('${it.uid}')">حذف</button></article>`;
  const f=(lab,key,val,attrs='')=>`<div class="field"><label>${lab}</label><input value="${esc(val??'')}" ${attrs} onchange="PB.set('${it.uid}','${key}',this.value)"></div>`;
  const dayOpts=sel=>PB.days.map((d,i)=>`<option value="${i}" ${i===sel?'disabled':''}>${esc(d.name)}</option>`).join('');
  /* اسم التمرين في كارت اليوم: العربي فوق والإنجليزي تحته بخط صغير */
  const _pbAr=(function(){try{if(typeof cshExAr==='function'&&window.EXERCISES){var _e=window.EXERCISES.filter(function(x){return String(x.id)===String(it.id)})[0];if(_e){var _a=cshExAr(_e);if(_a)return _a}}}catch(e){}return (window.CSH_ARNAME&&window.CSH_ARNAME[String(it.id)])||r.name_ar||r.name_en||''})();
  const ss=it.superset||'';
  return `<article class="program-item pb-item ${ss?'ss-'+esc(ss):''}" data-uid="${it.uid}">
  <div class="pb-top"><div class="pb-num">${k+1}</div><div class="pb-name"><h4 dir="auto">${esc(_pbAr)}${r.name_en&&r.name_en!==_pbAr?`<small class="exEn" dir="ltr">${esc(r.name_en)}</small>`:''}</h4><div class="exc-mus"><span class="dot r-p"></span>${r.primary_muscles.map(m=>esc(mAr(m))).join('، ')} <span class="tg">${esc(L.type[r.exercise_type]||'')}</span></div></div>
   <div class="pb-ctl"><button class="btn" onclick="PB.move('${it.uid}',-1)" ${k===0?'disabled':''} aria-label="تحريك لأعلى">↑</button><button class="btn" onclick="PB.move('${it.uid}',1)" ${k===n-1?'disabled':''} aria-label="تحريك لأسفل">↓</button><button class="btn danger" onclick="PB.remove('${it.uid}')" aria-label="حذف">✕</button></div></div>
  <div class="pb-fields">
   <div class="field"><label>الجولات</label><input type="number" min="1" max="20" inputmode="numeric" value="${esc(it.sets)}" onchange="PB.set('${it.uid}','sets',this.value)"></div>
   ${f('التكرارات','reps',it.reps,'dir="ltr" style="text-align:right"')}
   <div class="field"><label>الراحة</label><input list="pbRest" value="${esc(it.rest)}" onchange="PB.set('${it.uid}','rest',this.value)"></div>
   <div class="field"><label>Tempo</label><input list="pbTempo" dir="ltr" value="${esc(it.tempo||'')}" placeholder="3-1-1-0" onchange="PB.set('${it.uid}','tempo',this.value)"></div>
   <div class="field"><label>RIR</label><input type="number" min="0" max="10" inputmode="numeric" value="${esc(it.rirTarget??'')}" onchange="PB.set('${it.uid}','rirTarget',this.value)"></div>
   <div class="field"><label>RPE</label><input type="number" min="1" max="10" step="0.5" inputmode="decimal" value="${esc(it.rpeTarget??'')}" placeholder="—" onchange="PB.set('${it.uid}','rpeTarget',this.value)"></div>
   ${f('الحمل','load',it.load)}
   <div class="field"><label>سوبر-ست</label><select onchange="PB.set('${it.uid}','superset',this.value);PB.render()"><option value="">—</option>${['A','B','C','D'].map(x=>`<option ${ss===x?'selected':''}>${x}</option>`).join('')}</select></div>
  </div>
  <div class="field"><label>ملاحظة للتمرين</label><input value="${esc(it.notes)}" placeholder="اختياري" onchange="PB.set('${it.uid}','notes',this.value)"></div>
  <div class="pb-act"><button class="btn" onclick="CSH_ENC.openCard(${r.id},{trainee:false})">تفاصيل</button><button class="btn primary" onclick="CSH_ENC.openCard(${r.id},{alts:true})">بدائل / استبدال</button>
   ${PB.days.length>1?`<select aria-label="نقل إلى يوم" onchange="PB.toDay('${it.uid}',this.value,false)"><option value="">نقل إلى…</option>${dayOpts(it.day)}</select><select aria-label="نسخ إلى يوم" onchange="PB.toDay('${it.uid}',this.value,true)"><option value="">نسخ إلى…</option>${dayOpts(it.day)}</select>`:''}</div>
  </article>`;
 },
 render(){
  const host=$('programItems');if(!host)return;PB.ensure();
  const cnt=$('programItemsCount');if(cnt)cnt.textContent=PB.items().length+' تمارين';
  const d=PB.days[PB.day],di=PB.dayItems();
  const gen=`<details class="pb-gen"><summary>⚙ مولّد مسودة برنامج (يحتاج مراجعة الكابتن)</summary>
   <div class="enc-filter-grid"><div class="field"><label>نظام التقسيم</label><select id="encSplit">${Object.entries(PB.SPLITS).map(([k,v])=>`<option value="${k}" ${k==='ppl3'?'selected':''}>${v.name}</option>`).join('')}</select></div>
   <div class="field"><label>تمارين لكل يوم</label><input id="encPer" type="number" min="3" max="8" value="6"></div>
   <div class="field"><label>مكان التدريب</label><select id="encLoc"><option value="gym">جيم</option><option value="home">منزل</option></select></div></div>
   <p class="muted" style="font-size:12px">يعتمد على هدف ومستوى البرنامج أعلاه وعلى تصنيف المكتبة. المسودة مقترح فقط: تُراجع وتُعدَّل ثم تُحفظ.</p>
   <button class="btn primary" onclick="PB.generate()">إنشاء مسودة</button></details>`;
  host.innerHTML=`${PB.tplHtml()}${gen}${PB.deloadHtml()}<div class="pb-tabs" id="pbTabs" role="tablist">${PB.tabsHtml()}</div>
  <section class="pb-day"><div class="pb-dayhead"><div class="field"><label>اسم اليوم</label><input value="${esc(d.name)}" onchange="PB.renameDay(this.value)"></div><div class="field"><label>تركيز اليوم (اختياري)</label><input value="${esc(d.focus||'')}" placeholder="مثال: صدر وكتف" onchange="PB.focusDay(this.value)"></div></div>
   <div class="row pb-dayact"><button class="btn" onclick="PB.moveDay(-1)" ${PB.day===0?'disabled':''}>→ تقديم</button><button class="btn" onclick="PB.moveDay(1)" ${PB.day===PB.days.length-1?'disabled':''}>تأخير ←</button><button class="btn" onclick="PB.copyDay()">نسخ اليوم</button><button class="btn danger" onclick="PB.deleteDay()">حذف اليوم</button></div>
   <div class="row pb-goal"><select id="encGoalSel" aria-label="نمط الوصفة">${Object.entries(PB.GOALAR).map(([k,v])=>`<option value="${k}" ${k===PB.goalKey()?'selected':''}>${v}</option>`).join('')}</select><button class="btn" onclick="PB.applyGoal('day')">تطبيق على اليوم</button><button class="btn" onclick="PB.applyGoal('all')">تطبيق على كل الأيام</button></div>
   <div id="pbSummary">${PB.summaryHtml()}</div>
   ${di.length?di.map((it,k)=>PB.itemHtml(it,k,di.length)).join(''):'<div class="empty">هذا اليوم فارغ — اختر عضلة وأضف تمارين من القائمة، أو استخدم المولّد.</div>'}
  </section>
  <datalist id="pbRest"><option value="45 ث"><option value="60 ث"><option value="90 ث"><option value="2 د"><option value="3 د"><option value="4 د"></datalist>
  <datalist id="pbTempo"><option value="2-0-2-0"><option value="3-0-1-0"><option value="3-1-1-0"><option value="4-0-1-0"><option value="2-0-X-0"></datalist>
  <details class="pb-help"><summary>ما معنى Tempo؟</summary><p class="muted">أربعة أرقام بالثواني: النزول (السالب) — توقف في الأسفل — الصعود (الموجب) — توقف في الأعلى. X تعني أقصى سرعة. مثال 3-1-1-0 = نزول 3 ثوانٍ، توقف ثانية، صعود ثانية، بدون توقف أعلى. مدة الجلسة تقديرية.</p></details>`;
  Prog.renderVolume();if(typeof renderBuilderAnalysis==='function')try{renderBuilderAnalysis()}catch(e){}
 }
};
window.PB=PB;

/* ============================ PROGRAM TEMPLATES (قوالب جاهزة) ============================
   كل قالب = أيام، وكل يوم = قائمة تمارين بمعرّفات المكتبة (id). الجولات/التكرار/الراحة/Tempo/RIR بتتحسب من
   هدف ومستوى البرنامج الحالي (نفس presets المصمم)، وبعدها تقدر تعدّل أي حاجة. السوبر-ست بيتضبط تلقائيًا (A/B/C). */
PB.TPL={
 ppl:{ar:'دفع / سحب / رجل',en:'Push / Pull / Legs',
  desc:'الأشهر للتضخيم: يوم للدفع (صدر + كتف + تراي)، يوم للسحب (ظهر + باي)، ويوم للرجل.',
  variants:{
   3:{label:'3 أيام',note:'كل عضلة مرة في الأسبوع — مناسب لو متاح 3 أيام فقط.',days:[
     {n:'دفع',f:'صدر • كتف • تراي',ex:[11,2,92,107,18,166,149]},
     {n:'سحب',f:'ظهر • كتف خلفي • باي',ex:[46,53,62,121,130,142,71]},
     {n:'رجل',f:'رجل • سمانة • بطن',ex:[222,248,228,254,233,288,192]}]},
   6:{label:'6 أيام (A/B)',note:'كل عضلة مرتين في الأسبوع: يوم A تقيل ومركّبات، ويوم B حجم وأجهزة.',days:[
     {n:'دفع A',f:'تقيل',ex:[11,91,2,107,165,154]},
     {n:'سحب A',f:'تقيل',ex:[40,53,62,118,130,142]},
     {n:'رجل A',f:'تقيل',ex:[222,248,237,253,288,192]},
     {n:'دفع B',f:'حجم',vol:1,ex:[2,96,35,110,18,151,166]},
     {n:'سحب B',f:'حجم',vol:1,ex:[47,60,65,121,125,144,71]},
     {n:'رجل B',f:'حجم',vol:1,ex:[228,261,250,233,254,296,187]}]}}},
 ul:{ar:'علوي / سفلي',en:'Upper / Lower',
  desc:'4 أيام: نصف علوي ونصف سفلي بالتبادل. كل عضلة مرتين أسبوعيًا بتوازن كويس بين الحجم والراحة.',
  variants:{
   4:{label:'4 أيام (A/B)',note:'A تقيل و B حجم.',days:[
     {n:'علوي A',f:'تقيل',ex:[11,53,91,46,107,130,166]},
     {n:'سفلي A',f:'تقيل',ex:[222,248,228,254,288,192]},
     {n:'علوي B',f:'حجم',vol:1,ex:[2,62,92,40,121,142,154]},
     {n:'سفلي B',f:'حجم',vol:1,ex:[229,261,250,233,253,296,187]}]}}},
 fb:{ar:'فول بادي',en:'Full Body',
  desc:'الجسم كله في كل جلسة. ممتاز للمبتدئين أو اللي وقته قليل (3 أيام بينهم راحة).',
  variants:{
   3:{label:'3 أيام (A/B/C)',note:'3 جلسات غير متتالية (مثلاً سبت / ثلاثاء / خميس).',days:[
     {n:'فول بادي A',f:'',ex:[222,11,53,92,166,214]},
     {n:'فول بادي B',f:'',ex:[248,2,46,107,132,192]},
     {n:'فول بادي C',f:'',ex:[228,12,62,110,261,187]}]}}},
 ap:{ar:'انتريور / بوستيريور',en:'Anterior / Posterior',
  desc:'تقسيم بحسب السلسلة العضلية: الأمامية (صدر، كتف أمامي، فخذ أمامي، باي، بطن) والخلفية (ظهر، كتف خلفي، فخذ خلفي، جلوتس، تراي، سمانة).',
  variants:{
   4:{label:'4 أيام (A/B)',note:'أمامي وخلفي بالتبادل، كل مجموعة مرتين أسبوعيًا.',days:[
     {n:'انتريور A',f:'أمامي',ex:[222,11,92,233,7,130,187]},
     {n:'بوستيريور A',f:'خلفي',ex:[248,40,53,261,253,118,166]},
     {n:'انتريور B',f:'أمامي • حجم',vol:1,ex:[229,2,96,35,18,134,192]},
     {n:'بوستيريور B',f:'خلفي • حجم',vol:1,ex:[82,46,60,254,121,154,288]}]}}},
 arn:{ar:'أرنولد',en:'Arnold Split',
  desc:'تقسيم أرنولد الكلاسيكي: صدر + ظهر (سوبر-ست)، كتف + دراعين، ورجل. بحجم عالي، وبيتكرر مرتين في الأسبوع.',
  rx:{c:{sets:4,reps:'8–12',rest:'90 ث'},i:{sets:3,reps:'10–15',rest:'60 ث'}},
  variants:{
   6:{label:'6 أيام (الكلاسيكي)',note:'الأيام 1-3 ثم 4-6 بنفس النظام، ويوم راحة في الآخر. الصدر والظهر والدراعين سوبر-ست.',days:[
     {n:'صدر + ظهر A',f:'سوبر-ست',ex:[[11,'A'],[40,'A'],[1,'B'],[53,'B'],[13,'C'],[52,'C'],82]},
     {n:'كتف + دراعين A',f:'',ex:[91,107,118,70,[130,'A'],[154,'A'],[142,'B'],[166,'B']]},
     {n:'رجل A',f:'',ex:[222,228,235,253,288,192]},
     {n:'صدر + ظهر B',f:'سوبر-ست',vol:1,ex:[[2,'A'],[46,'A'],[35,'B'],[62,'B'],[18,'C'],[50,'C'],84]},
     {n:'كتف + دراعين B',f:'',vol:1,ex:[95,110,121,71,[132,'A'],[151,'A'],[134,'B'],[165,'B']]},
     {n:'رجل B',f:'',vol:1,ex:[229,250,237,233,254,296,187]}]},
   3:{label:'3 أيام (مرة أسبوعيًا)',note:'نفس الأيام الثلاثة الأولى — لو متاح 3 أيام بس.',days:[
     {n:'صدر + ظهر',f:'سوبر-ست',ex:[[11,'A'],[40,'A'],[1,'B'],[53,'B'],[13,'C'],[52,'C'],82]},
     {n:'كتف + دراعين',f:'',ex:[91,107,118,70,[130,'A'],[154,'A'],[142,'B'],[166,'B']]},
     {n:'رجل',f:'',ex:[222,228,235,253,288,192]}]}}}
};
PB.tplRx=(r,tpl,goal,vol)=>{
 const d=PB.presetFor(r,goal),iso=r.exercise_type==='Isolation';
 if(tpl.rx){const o=tpl.rx[iso?'i':'c'];d.sets=o.sets;d.reps=o.reps;d.rest=o.rest}
 else if(vol&&(goal==='hyper'||goal==='general')){d.reps=iso?'12–15':'8–12';if(!iso)d.rest='90 ث'}
 return d};
PB.tplBuild=(key,vk,goal,level)=>{
 const t=PB.TPL[key],v=t&&t.variants[vk];if(!v)return null;
 const days=[],items=[],rank={Beginner:0,Intermediate:1,Advanced:2},hard=[],missing=[];
 v.days.forEach((dy,di)=>{
  days.push({name:dy.n,focus:dy.f||''});const seen=new Set();
  dy.ex.forEach(e=>{
   const id=Array.isArray(e)?e[0]:e,ss=Array.isArray(e)?e[1]:'',r=rec(id);
   if(!r){missing.push(id);return}
   if(seen.has(id))return;seen.add(id);
   const d=PB.tplRx(r,t,goal,dy.vol);
   const it={uid:PB.uid(),day:di,id:r.id,sets:d.sets,reps:d.reps,rest:d.rest,load:'حسب القدرة',notes:'',rirTarget:d.rir,tempo:d.tempo};
   if(ss){it.superset=ss;it.rest='60 ث'}
   items.push(it);
   if(rank[r.difficulty]>rank[level])hard.push(r.name_en);
  });
 });
 return {days,items,hard:[...new Set(hard)],missing,name:t.ar+' — '+v.label};
};
PB.applyTemplate=(key,vk)=>{
 const had=PB.items().length;
 if(had&&!confirm('سيتم استبدال الأيام والتمارين الحالية بالقالب. متابعة؟'))return;
 const goal=PB.goalKey(),level=PB.levelKey(),b=PB.tplBuild(key,vk,goal,level);
 if(!b){say('القالب غير موجود');return}
 const a=PB.items();a.length=0;b.items.forEach(x=>a.push(x));PB.days=b.days;PB.day=0;
 const nm=$('programName');if(nm&&!nm.value.trim())nm.value=b.name;
 PB.render();
 let msg='تم تطبيق «'+b.name+'» — '+b.days.length+' أيام، '+b.items.length+' تمرين. عدّل الأوزان والجولات على مزاجك.';
 if(b.hard.length)msg+=' ملاحظة: '+b.hard.length+' تمارين مستواها أعلى من مستوى البرنامج؛ استخدم «بدائل / استبدال» عند الحاجة.';
 say(msg);
};

/* ============================ قوالب خاصة + أسبوع تخفيف ============================ */
PB.CT_KEY='csh_custom_templates_v1';
PB.ctList=()=>{const a=Core.read(PB.CT_KEY,[]);return Array.isArray(a)?a:[]};
PB.saveTemplate=()=>{
 PB.ensure();const items=PB.items();if(!items.length){say('أضف تمارين للبرنامج الأول ثم احفظه كقالب');return}
 const def=($('programName')?.value||'').trim()||'قالبي',name=(prompt('اسم القالب؟',def)||'').trim();if(!name)return;
 const days=PB.days.map((d,i)=>({n:d.name,f:d.focus||'',items:items.filter(x=>x.day===i).map(x=>({id:x.id,sets:x.sets,reps:x.reps,rest:x.rest,load:x.load,notes:x.notes||'',rirTarget:x.rirTarget,rpeTarget:x.rpeTarget,tempo:x.tempo||'',superset:x.superset||''}))}));
 const all=PB.ctList();all.unshift({id:'ct_'+Date.now(),name,created:cairoToday(),days});Core.write(PB.CT_KEY,all);
 PB.render();say('اتحفظ القالب «'+name+'» ✓ — هتلاقيه في «قوالبي»');
};
PB.customBuild=t=>{
 const days=[],items=[];let skipped=0;
 t.days.forEach((d,di)=>{days.push({name:d.n,focus:d.f||''});d.items.forEach(x=>{
  if(!rec(x.id)){skipped++;return}
  const it={...x,uid:PB.uid(),day:di};Object.keys(it).forEach(k=>{if(it[k]===undefined||it[k]==='')delete it[k]});
  it.notes=x.notes||'';items.push(it)})});
 return {days,items,skipped};
};
PB.applyCustom=id=>{
 const t=PB.ctList().find(x=>x.id===id);if(!t){say('القالب غير موجود');return}
 if(PB.items().length&&!confirm('سيتم استبدال الأيام والتمارين الحالية بالقالب. متابعة؟'))return;
 const b=PB.customBuild(t),a=PB.items();a.length=0;b.items.forEach(x=>a.push(x));PB.days=b.days.length?b.days:[{name:'اليوم 1',focus:''}];PB.day=0;
 const nm=$('programName');if(nm&&!nm.value.trim())nm.value=t.name;
 PB.render();say('تم تطبيق «'+t.name+'» — '+b.days.length+' أيام، '+b.items.length+' تمرين'+(b.skipped?' (تم تخطي '+b.skipped+' تمرين اتشال من المكتبة)':''));
};
PB.deleteCustom=id=>{const t=PB.ctList().find(x=>x.id===id);if(!t||!confirm('حذف القالب «'+t.name+'»؟'))return;Core.write(PB.CT_KEY,PB.ctList().filter(x=>x.id!==id));PB.render();say('اتحذف القالب')};
/* أسبوع تخفيف: بيعمل برنامج جديد منفصل ومابيغيّرش الأصلي */
PB.deloadItems=(items,mode)=>items.map(it=>{
 const n=Math.max(1,Number(it.sets)||1);let sets=mode==='vol'?Math.max(2,Math.round(n*0.5)):Math.max(2,Math.ceil(n*0.6));sets=Math.min(sets,n);
 const r=Number(it.rirTarget),rir=(it.rirTarget===undefined||it.rirTarget===''||!Number.isFinite(r))?3:Math.min(5,r+2);
 const o={...it,uid:PB.uid(),sets,rirTarget:rir};
 if(mode!=='vol'&&!/−10%/.test(String(o.load||'')))o.load=String(o.load||'حسب القدرة')+' (−10%)';
 return o});
PB.deload=()=>{
 const items=PB.items();if(!items.length){say('أضف تمارين للبرنامج الأول');return}
 const mode=$('pbDlMode')?.value||'both',src=($('programName')?.value||'').trim()||'برنامج';
 const p={id:Date.now(),name:src+' — تخفيف',clientId:$('builderClient')?.value||'',goal:$('programGoal')?.value||'',level:$('programLevel')?.value||'',
  notes:'أسبوع تخفيف (Deload) من «'+src+'»: '+(mode==='vol'?'نصف الجولات، نفس الأوزان':'جولات ×0.6 وأوزان −10%')+'، وRIR أعلى بـ 2. ارجع للبرنامج الأصلي بعد الأسبوع.',
  muscles:typeof chosenMuscles!=='undefined'?[...chosenMuscles]:[],days:PB.days.map(d=>({name:d.name,focus:d.focus||''})),items:PB.deloadItems(items,mode),
  created:new Date().toLocaleDateString('ar-EG-u-nu-latn'),updated:new Date().toISOString()};
 const all=Core.programs();all.unshift(p);Core.write(KEYS.programs,all);
 try{const c=$('savedCount');if(c)c.textContent=all.length;if(typeof renderSaved==='function')renderSaved()}catch(e){}
 say('اتعمل برنامج «'+p.name+'» وهتلاقيه في البرامج المحفوظة — البرنامج الأصلي زي ما هو');
};
PB.deloadHtml=()=>`<details class="pb-gen pb-dl"><summary>🧘 أسبوع تخفيف الأحمال (Deload)</summary>
 <p class="muted" style="font-size:12.5px">كل 4–6 أسابيع تدريب، أو لما الأداء ينزل والإرهاق يزيد، اعمل أسبوع بحجم أقل. بيتعمل برنامج جديد منفصل من البرنامج الحالي، والأصلي ما بيتغيّرش.</p>
 <select id="pbDlMode" aria-label="نوع التخفيف"><option value="both">جولات ×0.6 + أوزان −10% + RIR أعلى بـ 2 (موصى به)</option><option value="vol">نصف الجولات + نفس الأوزان + RIR أعلى بـ 2</option></select>
 <div><button class="btn primary" onclick="PB.deload()">إنشاء برنامج التخفيف</button></div></details>`;
PB.customHtml=()=>{
 const list=PB.ctList();
 const head=`<div class="pb-tpl-head"><button type="button" class="btn primary" onclick="PB.saveTemplate()">💾 احفظ البرنامج الحالي كقالب</button></div>`;
 if(!list.length)return head;
 const cards=list.map(t=>{const n=t.days.reduce((a,d)=>a+d.items.length,0);
  const prev=t.days.map(d=>`<li><b>${esc(d.n)}</b>: ${d.items.map(x=>{const r=rec(x.id);return r?'<bdi>'+esc(r.name_en)+'</bdi> ('+esc(x.sets)+'×'+esc(x.reps)+')':'؟'}).join('، ')}</li>`).join('');
  return `<article class="pb-tc"><h4>${esc(t.name)}<small>${esc(t.created||'')}</small></h4><p>${t.days.length} أيام • ${n} تمرين (بنفس الجولات والتكرارات اللي حفظتها)</p>
   <div class="pb-var"><button type="button" onclick="PB.applyCustom('${esc(t.id)}')">استخدام</button><button type="button" class="pb-del" onclick="PB.deleteCustom('${esc(t.id)}')">حذف</button></div>
   <details><summary>معاينة التمارين</summary><ol>${prev}</ol></details></article>`}).join('');
 return head+`<h5>قوالبي (${list.length})</h5><div class="pb-tpl-grid">${cards}</div>`;
};
PB.tplHtml=()=>{
 const open=PB.items().length===0?' open':'';
 const cards=Object.entries(PB.TPL).map(([k,t])=>{
  const vs=Object.entries(t.variants);
  const prev=vs.map(([vk,v])=>`<div class="pb-pv"><b>${esc(v.label)}</b> <span class="muted">— ${esc(v.note)}</span><ol>${v.days.map(d=>`<li><b>${esc(d.n)}</b>: ${d.ex.map(e=>{const r=rec(Array.isArray(e)?e[0]:e);return r?'<bdi>'+esc(r.name_en)+'</bdi>':'؟'}).join('، ')}</li>`).join('')}</ol></div>`).join('');
  return `<article class="pb-tc"><h4>${esc(t.ar)}<small>${esc(t.en)}</small></h4><p>${esc(t.desc)}</p>
   <div class="pb-var">${vs.map(([vk,v])=>`<button type="button" onclick="PB.applyTemplate('${k}','${vk}')">${esc(v.label)}</button>`).join('')}</div>
   <details><summary>معاينة التمارين</summary>${prev}</details></article>`}).join('');
 return `<details class="pb-tpl"${open}><summary>📋 قوالب جاهزة (5 أنظمة تقسيم)</summary>
  <p class="muted" style="font-size:12px;margin:8px 0 0">اختار القالب وعدد الأيام وهيتملّى البرنامج بالأيام والتمارين والجولات حسب «هدف» و«مستوى» البرنامج فوق. كل حاجة بتتعدّل بعد كده.</p>
  ${PB.customHtml()}<h5>القوالب الجاهزة</h5><div class="pb-tpl-grid">${cards}</div></details>`;
};
/* take over the builder's list rendering and add/remove behaviour (data is still the original currentItems array) */
(function(){
 window.renderProgramItems=function(){PB.render()};
 window.addExercise=function(id){const it=PB.add(id);if(it){PB.render();say('تمت إضافة التمرين إلى «'+PB.days[PB.day].name+'»')}};
 window.removeExercise=function(id){const it=PB.dayItems().find(x=>Number(x.id)===Number(id));if(it)PB.remove(it.uid)};
 window.updateItem=function(id,key,val){const it=PB.dayItems().find(x=>Number(x.id)===Number(id))||PB.items().find(x=>Number(x.id)===Number(id));if(!it)return;it[key]=val;if(key==='sets')PB.refreshSummary()};
})();

/* ============================ TRAINEE ============================ */
const fnum=v=>{const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)?n:NaN};
const fmtW=n=>Number.isInteger(n)?String(n):String(Math.round(n*10)/10);
const e1rm=(w,r)=>w*(1+r/30);
const Trainee={state:{clientId:'',programId:'',date:todayStr()},done:new Set(),
 programsFor(cid){const all=Core.programs();return {own:all.filter(p=>cid&&p.clientId===cid),other:all.filter(p=>!cid||p.clientId!==cid)}},
 itemId(it){return Number(it.id!==undefined?it.id:it.exerciseId)},
 lastLog(cid,eid,before){const a=Core.logs().filter(x=>x.clientId===cid&&Number(x.exerciseId)===Number(eid)&&(!before||String(x.date)<before||false));
  a.sort((x,y)=>String(y.date).localeCompare(String(x.date))||String(y.id).localeCompare(String(x.id)));return a[0]||null},
 fmtLog(x){if(!x)return '';const ps=Array.isArray(x.perSet)&&x.perSet.length?x.perSet.map(s=>`${fmtW(Number(s.weight))}×${s.reps}`).join('، '):`${x.sets}×${x.reps} @ ${fmtW(Number(x.weight))}`;return `${esc(x.date)} — ${esc(ps)} كجم`},
 series(cid,eid){const a=Core.logs().filter(x=>x.clientId===cid&&Number(x.exerciseId)===Number(eid)).sort((x,y)=>String(x.date).localeCompare(String(y.date))||String(x.id).localeCompare(String(y.id))).slice(-8);
  return a.map(x=>{const sets=Array.isArray(x.perSet)&&x.perSet.length?x.perSet:[{weight:x.weight,reps:x.reps}];return {date:x.date,v:Math.max(...sets.map(s=>e1rm(Number(s.weight)||0,Number(s.reps)||0)))}})},
 spark(pts){if(pts.length<2)return '';const w=130,h=34,p=3,vs=pts.map(x=>x.v),mn=Math.min(...vs),mx=Math.max(...vs),rg=(mx-mn)||1;
  const c=pts.map((x,i)=>[p+i*(w-2*p)/(pts.length-1),h-p-(x.v-mn)/rg*(h-2*p)]);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="تطور القوة التقديرية"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${c.map(q=>q.map(n=>n.toFixed(1)).join(',')).join(' ')}"/><circle cx="${c[c.length-1][0].toFixed(1)}" cy="${c[c.length-1][1].toFixed(1)}" r="3" fill="currentColor"/></svg>`},
 renderHeader(){
  const cs=Core.clients(),st=Trainee.state;
  const cSel=$('trClient');if(!cSel)return;
  cSel.innerHTML='<option value="">اختر المتدرب</option>'+cs.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  if(cs.some(c=>c.id===st.clientId))cSel.value=st.clientId;else st.clientId='';
  const {own,other}=Trainee.programsFor(st.clientId);
  const opt=p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`;
  $('trProgram').innerHTML='<option value="">اختر البرنامج</option>'+(own.length?`<optgroup label="برامج المتدرب">${own.map(opt).join('')}</optgroup>`:'')+(other.length?`<optgroup label="${st.clientId?'برامج أخرى / غير مرتبطة':'كل البرامج'}">${other.map(opt).join('')}</optgroup>`:'');
  if(Core.programs().some(p=>String(p.id)===String(st.programId)))$('trProgram').value=st.programId;else st.programId='';
  $('trDate').value=st.date;
 },
 render(){
  Anatomy.ensureDefs();Trainee.renderHeader();
  const root=$('traineeRoot'),st=Trainee.state;if(!root)return;
  if(!st.clientId){root.innerHTML='<div class="empty">اختر المتدرب ثم البرنامج لعرض تمارين اليوم بشكل مبسط.</div>';return}
  const p=Core.programs().find(x=>String(x.id)===String(st.programId));
  if(!p){root.innerHTML='<div class="empty">اختر البرنامج لعرض التمارين.</div>';return}
  const items=Array.isArray(p.items)?p.items:[],days=Array.isArray(p.days)&&p.days.length?p.days:null;
  if(st.day==null||(days&&st.day>=days.length)||(!days&&st.day>0))st.day=0;
  const shown=items.map((it,i)=>[it,i]).filter(([it])=>!days||(Number(it.day)||0)===st.day);
  const dsel=days&&days.length>1?`<div class="tr-days" role="tablist">${days.map((d,i)=>`<button type="button" class="pb-tab ${i===st.day?'on':''}" onclick="CSH_ENC.trDay(${i})">${esc(d.name)}</button>`).join('')}</div>`:'';
  root.innerHTML=`<div class="tr-sum"><b>${esc(p.name)}</b><span class="muted">${esc(p.goal||'')} • ${shown.length} تمارين${days&&days.length>1?' في '+esc(days[st.day].name):''}</span></div>${dsel}`+
  (shown.map(([it,i])=>Trainee.card(p,it,i)).join('')||'<div class="empty">لا توجد تمارين في هذا اليوم.</div>');
 },
 card(p,it,idx){
  const id=Trainee.itemId(it),r=rec(id);
  if(!r)return `<article class="tr-card"><h3>${esc(it.name||it.exercise||'تمرين')}</h3><div class="muted">هذا التمرين غير موجود في المكتبة الحالية — يظهر كما هو محفوظ في البرنامج.</div></article>`;
  const cid=Trainee.state.clientId,last=Trainee.lastLog(cid,id),sets=Math.max(1,Math.min(20,Math.round(Number(it.sets))||3)),pts=Trainee.series(cid,id);
  const steps=r.instructions.slice(0,4);
  const key=`${p.id}:${id}:${Trainee.state.date}`,done=Trainee.done.has(key);
  const lastPs=last&&Array.isArray(last.perSet)?last.perSet:[];
  const rows=Array.from({length:sets},(_,i)=>{const lw=lastPs[i]?lastPs[i].weight:(last?last.weight:'');return `<div class="tr-set"><span>جولة ${i+1}</span><input inputmode="decimal" aria-label="وزن الجولة ${i+1}" data-w="${idx}-${i}" placeholder="الوزن كجم" value="${esc(lw??'')}"><input inputmode="numeric" aria-label="تكرارات الجولة ${i+1}" data-r="${idx}-${i}" placeholder="التكرارات"></div>`}).join('');
  const prog=pts.length>=2?`<div class="tr-prog">${Trainee.spark(pts)}<span>${fmtW(pts[0].v)} ← ${fmtW(pts[pts.length-1].v)} (قوة تقديرية، ${pts.length} جلسات)</span></div>`:'<div class="muted tr-prog">سجّل جلستين على الأقل لعرض تقدمك في هذا التمرين.</div>';
  const tk=MQ.pick(r),imgs=[['start','البداية',r.media.start_image],['end','النهاية',r.media.end_image]].map(x=>[x[0],x[1],x[2]||(tk?'':null)]).filter(x=>x[2]!==null);
  return `<article class="tr-card ${done?'is-done':''}" data-idx="${idx}"><div class="tr-top"><div><h3 dir="auto">${idx+1}. ${esc(r.name_en)}</h3></div>${done?'<span class="tg ok">تم التسجيل ✓</span>':''}</div>
  ${cshMethodText(it)?`<div class="tr-method">⚡ ${esc(cshMethodText(it))}</div>`:''}${(cshMethodInfo(it)||{}).ar?`<div class="tr-mexp">${esc(cshMethodInfo(it).ar)}</div>`:''}<div class="tr-vis">${(function(){const v=(window.CSH_REAL_VIDEOS||{})[String(r.id)]||{};const p=v.poster||(v.url?String(v.url).replace(/\.mp4(\?.*)?$/,'.jpg'):'');return p?'<figure class="tr-img"><img src="'+esc(p)+'" alt="'+esc(r.name_ar)+'" loading="lazy"></figure>':'<figure class="tr-img"><div class="ccx-novid">مفيش فيديو</div></figure>';})()}${imgs.map(x=>`<figure class="tr-img">${x[2]?`<img src="${x[2]}" alt="${x[1]} ${esc(r.name_ar)}">`:MQ.svg(tk,x[0])}<figcaption>${x[1]}</figcaption></figure>`).join('')}</div>
  <div class="tr-muscles"><span class="dot r-p"></span><b>العضلات المستهدفة:</b> ${r.primary_muscles.map(k=>esc(mAr(k))).join('، ')}${r.secondary_muscles.length?`<br><span class="dot r-s"></span><span class="muted">مساعدة: ${r.secondary_muscles.map(k=>esc(mAr(k))).join('، ')}</span>`:''}</div>
  <div class="tr-target"><div><small>الجولات</small><b>${esc(it.sets??'—')}</b></div><div><small>التكرارات</small><b>${esc(it.reps??'—')}</b></div><div><small>الوزن المطلوب</small><b>${esc(it.load??'—')}</b></div><div><small>الراحة</small><b>${esc(it.rest??'—')}</b></div>${it.rirTarget!==undefined&&it.rirTarget!==''?`<div><small>RIR</small><b>${esc(it.rirTarget)}</b></div>`:''}${it.rpeTarget?`<div><small>RPE</small><b>${esc(it.rpeTarget)}</b></div>`:''}${it.tempo?`<div><small>Tempo</small><b dir="ltr">${esc(it.tempo)}</b></div>`:''}</div>
  ${it.notes?`<div class="tr-note">ملاحظة الكابتن: ${esc(it.notes)}</div>`:''}
  <details class="tr-how"><summary>كيف أؤدي التمرين؟</summary>${steps.length?`<ol class="steps">${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}${r.breathing?`<p><b>التنفس:</b> ${esc(r.breathing)}</p>`:''}<button class="btn" onclick="CSH_ENC.openCard(${id},{trainee:true})">الشرح الكامل والصور</button></details>
  <div class="tr-last">${last?`<b>آخر أداء:</b> ${Trainee.fmtLog(last)}`:'<span class="muted">لا يوجد أداء سابق لهذا التمرين.</span>'}${last&&last.notes?`<div class="muted">ملاحظتك: ${esc(last.notes)}</div>`:''}</div>
  ${prog}
  <div class="tr-log"><b>سجّل أدائك اليوم</b>${rows}<input class="tr-notes" data-n="${idx}" placeholder="ملاحظاتك (اختياري)"><button class="btn primary tr-save" onclick="CSH_ENC.trSave(${idx})">حفظ الأداء</button></div></article>`;
 },
 save(idx){
  const st=Trainee.state,p=Core.programs().find(x=>String(x.id)===String(st.programId));if(!p||!st.clientId){say('اختر المتدرب والبرنامج');return}
  const it=(p.items||[])[idx];if(!it)return;const id=Trainee.itemId(it),r=rec(id);if(!r){say('التمرين غير موجود في المكتبة');return}
  const card=document.querySelector(`.tr-card[data-idx="${idx}"]`);const perSet=[];
  card.querySelectorAll('.tr-set').forEach((row,i)=>{const w=row.querySelector('[data-w]').value.trim(),rp=row.querySelector('[data-r]').value.trim();
   if(!rp)return;const reps=fnum(rp),weight=w===''?0:fnum(w);
   if(!Number.isFinite(reps)||reps<1||!Number.isFinite(weight)||weight<0){perSet.invalid=true;return}perSet.push({weight,reps})});
  if(perSet.invalid){say('راجع الأرقام: التكرارات 1 فأكثر والوزن 0 فأكثر');return}
  if(!perSet.length){say('أدخل تكرارات جولة واحدة على الأقل');return}
  const top=perSet.reduce((a,b)=>(b.weight>a.weight||(b.weight===a.weight&&b.reps>a.reps))?b:a,perSet[0]);
  const legacy=(typeof EXERCISES!=='undefined'?EXERCISES:[]).find(e=>Number(e.id)===id)||{};
  const item={id:'lg_'+Date.now()+'_'+idx,clientId:st.clientId,exerciseId:id,exercise:r.name_ar,section:legacy.section||r.legacy.section,primary:legacy.primary||'',secondary:legacy.secondary||'',date:st.date||todayStr(),
   sets:perSet.length,reps:top.reps,weight:top.weight,perSet,volume:perSet.reduce((n,s)=>n+s.weight*s.reps,0),rir:'',rpe:'',tempo:'',quality:'',notes:card.querySelector('[data-n]').value||'',source:'trainee-view'};
  const arr=Core.logs();arr.unshift(item);if(!Core.write(KEYS.logs,arr))return;
  Trainee.done.add(`${p.id}:${id}:${st.date}`);say('تم حفظ أدائك ✓');Trainee.render();
  try{typeof renderHomeDashboard==='function'&&renderHomeDashboard()}catch(e){}
 },
 kiosk(on){document.body.classList.toggle('trainee-kiosk',on);if(on){window.go('trainee')}else{say('تم الخروج من وضع المتدرب')}if($('trKioskBtn'))$('trKioskBtn').textContent=on?'خروج من وضع المتدرب':'تفعيل وضع المتدرب (إخفاء أدوات الكابتن)'}
};

/* =========================== INTELLIGENCE =========================== */
const GROUPS=[
 {k:'chest',ar:'الصدر',m:['chest_upper','chest_mid','chest_lower'],r:[8,20]},
 {k:'lats',ar:'الجناحان (عرض الظهر)',m:['lats'],r:[8,20]},
 {k:'upperback',ar:'منتصف الظهر والترابيز',m:['mid_back','mid_traps','upper_traps'],r:[6,18]},
 {k:'front_delt',ar:'الكتف الأمامي',m:['front_delt'],r:[0,12]},
 {k:'side_delt',ar:'الكتف الجانبي',m:['side_delt'],r:[6,20],iso:true},
 {k:'rear_delt',ar:'الكتف الخلفي',m:['rear_delt'],r:[6,16],iso:true},
 {k:'biceps',ar:'الباي',m:['biceps','brachialis'],r:[6,18],iso:true},
 {k:'triceps',ar:'التراي',m:['triceps'],r:[6,18],iso:true},
 {k:'forearms',ar:'الساعد',m:['forearm_flexors','forearm_extensors'],r:[0,12],iso:true},
 {k:'abs',ar:'البطن والكور',m:['abs_upper','abs_lower','obliques','core'],r:[4,16],iso:true},
 {k:'lowerback',ar:'أسفل الظهر',m:['lower_back'],r:[0,10]},
 {k:'quads',ar:'الفخذ الأمامي',m:['quads'],r:[8,20]},
 {k:'hamstrings',ar:'الفخذ الخلفي',m:['hamstrings'],r:[6,16]},
 {k:'glutes',ar:'الأرداف',m:['glutes'],r:[6,20]},
 {k:'hips',ar:'الفخذ الداخلي/الخارجي',m:['adductors','abductors'],r:[0,12],iso:true},
 {k:'calves',ar:'السمانة',m:['calves','soleus'],r:[4,16],iso:true}
];
const intelCfg=()=>{const c=Core.read(KEYS.intel,{});return c&&typeof c==='object'?c:{}};
const LVL_SCALE={Beginner:{mn:.75,mx:.6},Intermediate:{mn:1,mx:.8},Advanced:{mn:1.25,mx:1}};
const rangeOf=(g,level)=>{const c=intelCfg().ranges?.[g.k];if(c&&Number.isFinite(+c[0])&&Number.isFinite(+c[1]))return [+c[0],+c[1]];
 const sc=LVL_SCALE[L.lvlMap[level]||level];if(!sc)return g.r;const mn=Math.round(g.r[0]*sc.mn);return [mn,Math.max(mn,Math.round(g.r[1]*sc.mx))]};
const fix=n=>Number.isInteger(n)?String(n):(Math.round(n*10)/10).toString();
const Intel={last:null,
 source(){const s=$('inSource')?.value||'builder';
  if(s==='builder')return {kind:'builder',name:$('programName')?.value||'البرنامج الحالي في المنشئ',items:(cur()||[]).map(x=>({...x})),level:$('programLevel')?.value||'متوسط'};
  const p=Core.programs().find(x=>String(x.id)===s);return p?{kind:'saved',id:p.id,name:p.name,items:(p.items||[]).map(x=>({...x,id:x.id!==undefined?x.id:x.exerciseId})),level:p.level||'متوسط'}:{kind:'builder',name:'—',items:[],level:'متوسط'}},
 analyze(items,{freq=1,scope='full',level}={}){
  const rows=items.map(it=>({it,r:rec(it.id),sets:Math.max(0,Number(it.sets)||0)})).filter(x=>x.r&&x.sets>0);
  const totalSets=rows.reduce((n,x)=>n+x.sets,0);
  const groups=GROUPS.map(g=>{let direct=0,indirect=0;
   rows.forEach(({r,sets})=>{if(r.primary_muscles.some(k=>g.m.includes(k)))direct+=sets;else if(r.secondary_muscles.some(k=>g.m.includes(k)))indirect+=sets*.5});
   const [mn,mx]=rangeOf(g,level),tot=(direct+indirect)*freq;let status='ok';
   if(scope==='full'&&direct===0&&mn>0)status='missing';else if(direct+indirect===0)status='none';else if(tot<mn&&mn>0&&(scope==='full'||direct>0))status='low';else if(tot>mx)status='high';
   return {g,direct,indirect,tot,mn,mx,status}});
  const fine={};rows.forEach(({r,sets})=>{r.primary_muscles.forEach(k=>{(fine[k]=fine[k]||{d:0,i:0,s:0}).d+=sets});r.secondary_muscles.forEach(k=>{if(!r.primary_muscles.includes(k))(fine[k]=fine[k]||{d:0,i:0,s:0}).i+=sets*.5});r.stabilizer_muscles.forEach(k=>{(fine[k]=fine[k]||{d:0,i:0,s:0}).s+=1})});
  const sum=f=>rows.filter(f).reduce((n,x)=>n+x.sets,0);
  const push=sum(x=>x.r.movement_pattern==='Push'),pull=sum(x=>x.r.movement_pattern==='Pull');
  const knee=sum(x=>x.r.movement_pattern==='Squat'||(x.r.movement_pattern==='Isolation'&&x.r.primary_muscles.includes('quads'))),hip=sum(x=>x.r.movement_pattern==='Hinge'&&!x.r.primary_muscles.every(k=>k==='lower_back')),ham=sum(x=>x.r.movement_pattern==='Isolation'&&x.r.primary_muscles.includes('hamstrings'));
  const pat={};rows.forEach(({r,sets})=>{pat[r.movement_pattern]=(pat[r.movement_pattern]||0)+sets});
  const reps={};rows.forEach(({r})=>{const k=r.primary_muscles[0]+'|'+r.movement_pattern;(reps[k]=reps[k]||[]).push(r)});
  const dupPairs=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i].r,b=rows[j].r;if(a.legacy.region===b.legacy.region&&a.equipment.join()===b.equipment.join())dupPairs.push([a,b])}
  const comp=rows.filter(x=>x.r.exercise_type==='Compound').length;
  const core6=['Push','Pull','Squat','Hinge','Rotation','Carry'];
  const patVar=core6.filter(p=>pat[p]).length/core6.length;
  const eqSet=new Set(rows.flatMap(x=>x.r.equipment.filter(k=>!['bench','rack','box','wall'].includes(k))));
  const trained=groups.filter(g=>g.direct>0).length/groups.filter(g=>g.g.r[0]>0).length;
  const cr=rows.length?comp/rows.length:0,mix=1-Math.min(1,Math.abs(cr-.55)/.55);
  const diversity=rows.length?Math.round(100*(0.4*Math.min(1,trained)+0.3*patVar+0.2*Math.min(1,eqSet.size/3)+0.1*mix)):0;
  return {rows,totalSets,groups,fine,push,pull,knee,hip,ham,pat,reps,dupPairs,comp,eq:eqSet,diversity,count:rows.length,freq,scope};
 },
 pick(pred,items,level,loc,iso,n=3){
  const have=new Set(items.map(i=>Number(i.id))),maxD=DIFF_ORDER[L.lvlMap[level]||'Intermediate'];
  const c=allRecords().filter(r=>!have.has(r.id)&&pred(r)&&DIFF_ORDER[r.difficulty]<=maxD&&(!loc||r.training_location.includes(loc)));
  c.sort((a,b)=>iso?((b.exercise_type==='Isolation')-(a.exercise_type==='Isolation')):((b.exercise_type==='Compound')-(a.exercise_type==='Compound'))||0);
  const out=[],seen=new Set();for(const r of c){const k=r.equipment[0];if(!seen.has(k)){out.push(r);seen.add(k)}if(out.length>=n)break}
  return out.length?out:c.slice(0,n)},
 report(a,src,loc){
  const S=[],W=[],sugg=[];const full=a.scope==='full';
  if(!a.count)return {S,W,sugg,empty:true};
  a.groups.forEach(x=>{
   if(x.status==='ok'&&x.direct>0)S.push(`${x.g.ar}: ${fix(x.tot)} جولة أسبوعيًا ضمن النطاق المرجعي (${x.mn}–${x.mx}).`);
   if(x.status==='missing'){W.push(`${x.g.ar}: لا يوجد عمل مباشر (${fix(x.indirect*a.freq)} جولة غير مباشرة فقط).`);
    sugg.push({t:`إضافة عمل مباشر لـ ${x.g.ar}`,why:`لا توجد جولات أساسية لهذه المجموعة بينما الحد الأدنى المرجعي ${x.mn} جولة أسبوعيًا.`,c:Intel.pick(r=>r.primary_muscles.some(k=>x.g.m.includes(k)),src.items,src.level,loc,!!x.g.iso)})}
   if(x.status==='low'){W.push(`${x.g.ar}: ${fix(x.tot)} جولة أسبوعيًا — أقل من الحد الأدنى المرجعي (${x.mn}).`);
    sugg.push({t:`رفع حجم ${x.g.ar}`,why:`الحجم الحالي ${fix(x.tot)} أقل من ${x.mn}. أضف تمرينًا أو زد الجولات تدريجيًا.`,c:Intel.pick(r=>r.primary_muscles.some(k=>x.g.m.includes(k)),src.items,src.level,loc,!!x.g.iso)})}
   if(x.status==='high')W.push(`${x.g.ar}: ${fix(x.tot)} جولة أسبوعيًا — أعلى من الحد الأعلى المرجعي (${x.mx}). راجع الاستشفاء أو قلّل الجولات.`);
  });
  if(a.push+a.pull>0){
   if(a.pull===0)W.push(`الدفع (${a.push} جولة) بلا أي سحب — خلل واضح في التوازن.`);
   else if(a.push===0)W.push(`السحب (${a.pull} جولة) بلا أي دفع.`);
   else{const ratio=a.pull/a.push;
    if(ratio<0.75)W.push(`السحب:الدفع = ${a.pull}:${a.push} (${ratio.toFixed(2)}) — الدفع أعلى من السحب.`);
    else if(ratio>1.6)W.push(`السحب:الدفع = ${a.pull}:${a.push} (${ratio.toFixed(2)}) — السحب أعلى بكثير من الدفع.`);
    else S.push(`توازن جيد بين الدفع والسحب (${a.push} دفع / ${a.pull} سحب).`);}
   if(a.pull>0&&a.pull/Math.max(1,a.push)<0.75||a.pull===0)sugg.push({t:'زيادة تمارين السحب',why:'لتحسين التوازن بين الدفع والسحب (صحة الكتف والوضعية).',c:Intel.pick(r=>r.movement_pattern==='Pull'&&r.exercise_type==='Compound',src.items,src.level,loc,false)});
   if(a.push>0&&a.pull>0&&a.pull/a.push>1.6)sugg.push({t:'زيادة تمارين الدفع',why:'السحب أعلى بكثير من الدفع.',c:Intel.pick(r=>r.movement_pattern==='Push'&&r.exercise_type==='Compound',src.items,src.level,loc,false)});
  }
  const lower=a.knee+a.hip+a.ham;
  if(lower>0){
   if(a.hip===0&&a.knee>0){W.push('الجزء السفلي: لا يوجد تمرين Hinge (مفصل الورك) — الاعتماد على الفخذ الأمامي فقط.');sugg.push({t:'إضافة تمرين Hinge للجزء السفلي',why:'يوازن الفخذ الأمامي بسلسلة خلفية (هامسترنج/أرداف).',c:Intel.pick(r=>r.movement_pattern==='Hinge'&&r.primary_muscles.some(k=>['hamstrings','glutes'].includes(k)),src.items,src.level,loc,false)})}
   else if(a.knee===0&&a.hip>0)W.push('الجزء السفلي: لا يوجد تمرين Squat/ركبة — الاعتماد على الهنج فقط.');
   else if(a.knee>0&&(a.hip+a.ham)>0){const r=a.knee/(a.hip+a.ham);if(r>2.5)W.push(`الجزء السفلي: الركبة ${a.knee} مقابل الورك/الهامسترنج ${a.hip+a.ham} — ميل واضح للفخذ الأمامي.`);else if(r<0.4)W.push(`الجزء السفلي: الورك/الهامسترنج ${a.hip+a.ham} مقابل الركبة ${a.knee} — ميل للسلسلة الخلفية.`);else S.push(`توزيع متوازن للجزء السفلي (ركبة ${a.knee} / ورك وهامسترنج ${a.hip+a.ham}).`)}
  }
  const tot=Object.values(a.pat).reduce((x,y)=>x+y,0),top=Object.entries(a.pat).sort((x,y)=>y[1]-x[1])[0];
  if(top&&tot>=6&&top[1]/tot>0.55)W.push(`تكرار نمط الحركة: ${top[0]} يشكل ${Math.round(top[1]/tot*100)}% من الجولات.`);
  Object.values(a.reps).forEach(arr=>{if(arr.length>=3){W.push(`تكرار: ${arr.length} تمارين بنفس العضلة والنمط (${arr.map(x=>x.name_ar).join('، ')}).`);
   const base=arr[arr.length-1];sugg.push({t:`تنويع التمارين المتشابهة (${mAr(base.primary_muscles[0])})`,why:'ثلاثة تمارين أو أكثر بنفس العضلة والنمط: استبدل أحدها بحركة مختلفة المسار أو الأداة.',swap:base.id,c:Alt.find(base.id,{limit:3}).filter(x=>x.r.movement_pattern!==base.movement_pattern||x.r.equipment.join()!==base.equipment.join()).map(x=>x.r)})}});
  if(a.dupPairs.length)W.push(`تمارين متقاربة جدًا (نفس الجزء والأداة): ${a.dupPairs.slice(0,3).map(p=>p.map(x=>x.name_ar).join(' ≈ ')).join(' | ')}.`);
  if(a.count>=2){const cr=Math.round(a.comp/a.count*100);if(cr>=35&&cr<=75)S.push(`مزيج جيد من المركّب والعزل (${cr}% مركّب).`);else W.push(`نسبة التمارين المركّبة ${cr}% — ${cr>75?'البرنامج مركّب جدًا وقد يفتقر لعزل مستهدف':'البرنامج يعتمد على العزل وقد يفتقر لحركات مركّبة'}.`)}
  if(a.eq.size>=3)S.push(`تنوع المعدات جيد (${a.eq.size} أنواع).`);else if(a.count>=4)W.push(`تنوع المعدات محدود (${a.eq.size} نوع).`);
  if(a.diversity>=70)S.push(`مؤشر التنوع ${a.diversity}/100.`);else W.push(`مؤشر التنوع ${a.diversity}/100 — يمكن تحسينه بتنويع الأنماط والعضلات.`);
  return {S,W,sugg};
 },
 render(){
  const root=$('intelRoot');if(!root)return;Anatomy.ensureDefs();
  const sel=$('inSource'),prev=sel.value;
  sel.innerHTML='<option value="builder">البرنامج الحالي في المنشئ (غير محفوظ)</option>'+Core.programs().map(p=>`<option value="${esc(p.id)}">${esc(p.name)} — برنامج محفوظ</option>`).join('');
  if([...sel.options].some(o=>o.value===prev))sel.value=prev;
  const src=Intel.source(),freq=Math.max(1,Math.min(14,Number($('inFreq').value)||1)),scope=$('inScope').value,loc=$('inLoc').value;
  const a=Intel.analyze(src.items,{freq,scope,level:src.level}),rep=Intel.report(a,src,loc);Intel.last={a,rep,src};
  if(a.empty||!a.count){root.innerHTML='<div class="empty">لا توجد تمارين لتحليلها. أضف تمارين في منشئ البرامج أو اختر برنامجًا محفوظًا.</div>';return}
  const stLbl={ok:['ضمن النطاق','ok'],low:['أقل من المرجع','warn'],high:['أعلى من المرجع','warn'],missing:['لا عمل مباشر','bad'],none:['غير مُدرَّب','muted']};
  const canApply=src.kind==='builder';
  const cand=(x,swap)=>`<div class="sg-c"><div><b>${esc(x.name_en)}</b><div class="exc-tags">${Lib.tags(x)}</div></div><div class="row"><button class="btn" onclick="CSH_ENC.openCard(${x.id})">تفاصيل</button>${canApply?(swap?`<button class="btn primary" onclick="CSH_ENC.replace(${swap},${x.id})">وافق: استبدل</button>`:`<button class="btn primary" onclick="CSH_ENC.applySuggestion(${x.id})">وافق: أضف</button>`):''}</div></div>`;
  const fineRows=Object.entries(a.fine).sort((x,y)=>(y[1].d+y[1].i)-(x[1].d+x[1].i));
  root.innerHTML=`
  <div class="in-kpis"><div><b>${a.count}</b><small>تمرين</small></div><div><b>${fix(a.totalSets)}</b><small>جولة بالبرنامج</small></div><div><b>${Math.round(a.comp/a.count*100)}%</b><small>تمارين مركّبة</small></div><div><b>${Object.keys(a.pat).length}</b><small>أنماط حركة</small></div><div><b>${a.diversity}</b><small>مؤشر التنوع /100</small></div></div>
  <p class="muted" style="font-size:12px">التوصيات للمراجعة فقط ولا تُطبّق تلقائيًا. النطاقات المرجعية عامة وقابلة للتعديل ولا تغني عن تقدير الكابتن للمتدرب. مؤشر التنوع وصفي (تغطية العضلات 40% + الأنماط 30% + المعدات 20% + مزيج مركّب/عزل 10%).</p>
  <div class="in-two"><section class="in-box good"><h3>نقاط القوة</h3>${rep.S.length?`<ul>${rep.S.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="muted">لا توجد نقاط قوة واضحة بعد.</p>'}</section>
  <section class="in-box bad"><h3>نقاط الضعف / تحتاج مراجعة</h3>${rep.W.length?`<ul>${rep.W.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="muted">لا توجد ملاحظات.</p>'}</section></div>
  <section class="in-box"><h3>حجم التدريب لكل مجموعة (×${freq} أسبوعيًا)</h3><div class="table-wrap"><table class="data in-table"><thead><tr><th>المجموعة</th><th>أساسي</th><th>مساعد (0.5)</th><th>الأسبوعي</th><th>المرجع</th><th>الحالة</th></tr></thead><tbody>${a.groups.map(x=>`<tr class="st-${stLbl[x.status][1]}"><td>${esc(x.g.ar)}</td><td>${fix(x.direct)}</td><td>${fix(x.indirect)}</td><td><b>${fix(x.tot)}</b></td><td>${x.mn}–${x.mx}</td><td><span class="tg ${stLbl[x.status][1]}">${stLbl[x.status][0]}</span></td></tr>`).join('')}</tbody></table></div></section>
  <section class="in-box"><h3>توزيع العضلات الأساسية والمساعدة والمثبتة</h3><div class="ti-volume">${fineRows.map(([k,v])=>{const m=Math.max(1,...fineRows.map(z=>z[1].d+z[1].i));return `<div class="ti-vol-row"><span>${esc(mAr(k))}</span><div class="ti-bar dual"><i class="d" style="width:${v.d/m*100}%"></i><i class="s" style="width:${v.i/m*100}%"></i></div><b>${fix(v.d)}${v.i?' + '+fix(v.i):''}${v.s?` <small class="muted">• تثبيت ${v.s}</small>`:''}</b></div>`}).join('')}</div><small class="muted">الأحمر = جولات أساسية، البرتقالي = مساعدة (0.5). التثبيت لا يُحسب ضمن الحجم.</small></section>
  <div class="in-two"><section class="in-box"><h3>الدفع / السحب</h3><div class="bal"><div class="bal-bar"><i style="width:${a.push+a.pull?a.push/(a.push+a.pull)*100:50}%"></i></div><div class="row between"><span>دفع ${a.push}</span><span>سحب ${a.pull}</span></div></div></section>
  <section class="in-box"><h3>الجزء السفلي</h3><div class="row between"><span>ركبة/سكوات ${a.knee}</span><span>هنج ${a.hip}</span><span>هامسترنج ${a.ham}</span></div></section></div>
  <section class="in-box"><h3>توزيع أنماط الحركة</h3><div class="ti-volume">${Object.entries(a.pat).sort((x,y)=>y[1]-x[1]).map(([k,n])=>`<div class="ti-vol-row"><span>${esc(k)}</span><div class="ti-bar"><i style="width:${n/a.totalSets*100}%"></i></div><b>${n}</b></div>`).join('')}</div></section>
  <section class="in-box"><h3>اقتراحات للمراجعة والموافقة</h3>${!canApply?'<p class="muted">المصدر برنامج محفوظ: لتطبيق أي اقتراح حمّله أولًا في المنشئ <button class="btn" onclick="CSH_ENC.loadSavedToBuilder()">تحميل في المنشئ</button></p>':'<p class="muted">لن يتغير البرنامج إلا بعد ضغطك «وافق». الإضافة تتم في المنشئ ولا تُحفظ إلا بعد حفظ البرنامج.</p>'}
  ${rep.sugg.length?rep.sugg.map(s=>`<article class="sg"><b>${esc(s.t)}</b><p class="muted">${esc(s.why)}</p>${s.c.length?s.c.map(x=>cand(x,s.swap)).join(''):'<small class="muted">لا يوجد مرشح مناسب لهذه الشروط.</small>'}</article>`).join(''):'<p class="muted">لا توجد اقتراحات حاليًا.</p>'}</section>
  <details class="in-box"><summary>تعديل النطاقات المرجعية (جولات أسبوعية لكل مجموعة)</summary><div class="rng-grid">${GROUPS.map(g=>{const [mn,mx]=rangeOf(g);return `<div class="rng"><span>${esc(g.ar)}</span><input type="number" min="0" max="60" data-rmin="${g.k}" value="${mn}" aria-label="الحد الأدنى ${esc(g.ar)}"><input type="number" min="0" max="60" data-rmax="${g.k}" value="${mx}" aria-label="الحد الأعلى ${esc(g.ar)}"></div>`}).join('')}</div><div class="row"><button class="btn primary" onclick="CSH_ENC.saveRanges()">حفظ النطاقات</button><button class="btn" onclick="CSH_ENC.resetRanges()">الافتراضي</button></div></details>
  <div class="row"><button class="btn" onclick="CSH_ENC.copyReport()">نسخ التقرير كنص</button></div>`;
 },
 text(){const x=Intel.last;if(!x)return '';const {a,rep,src}=x;return `تقرير Exercise Intelligence — ${src.name}\nالتمارين: ${a.count} | الجولات: ${fix(a.totalSets)} | التنوع: ${a.diversity}/100\n\nنقاط القوة:\n${rep.S.map(s=>'• '+s).join('\n')||'—'}\n\nنقاط الضعف:\n${rep.W.map(s=>'• '+s).join('\n')||'—'}\n\nاقتراحات (للمراجعة):\n${rep.sugg.map(s=>'• '+s.t+': '+s.c.map(c=>c.name_ar).join('، ')).join('\n')||'—'}`}
};

/* ============================== TESTS ============================== */
const LEGACY_KEYS=['csh_clients_v1','csh_schedule_v1','csh_weekly_schedule_v1','csh_logs_v1','coachShshtawyPrograms','csh_attendance_v1','csh_payments_v1','csh_measurements_v1','csh_progress_photos_v1','csh_exercise_favorites_v1','csh_training_intelligence_settings_v1'];
const Tests={
 run(){
  const res=[],T=(name,fn)=>{try{const d=fn();res.push({name,pass:d===true||d===undefined||(d&&d.pass!==false),detail:(d&&d.detail)||''})}catch(e){res.push({name,pass:false,detail:'خطأ: '+(e&&e.message||e)})}};
  const snap=()=>JSON.stringify(LEGACY_KEYS.map(k=>[k,localStorage.getItem(k)]));const before=snap();
  const recs=allRecords(),ok=(c,d)=>({pass:!!c,detail:d||''}),blank={q:'',section:'',school:'',group:'',fav:false,muscle:'',inclSec:false,equip:'',diff:'',type:'',pat:'',loc:''};
  T('عدد التمارين يطابق المكتبة',()=>ok(recs.length===EXERCISES.length&&EXERCISES.length>0,`${recs.length}`));
  T('معرّفات فريدة وثابتة',()=>ok(new Set(recs.map(r=>r.id)).size===recs.length));
  T('كل البطاقات تحوي الحقول الإلزامية',()=>{const bad=recs.filter(r=>!(r.name_ar&&r.name_en&&r.primary_muscles.length&&r.equipment.length&&L.diff[r.difficulty]&&L.type[r.exercise_type]&&L.pat[r.movement_pattern]&&r.training_location.length&&r.instructions.length&&r.start_position&&r.breathing&&r.range_of_motion&&r.safety_notes&&Array.isArray(r.common_mistakes)));return ok(!bad.length,bad.length?'ناقصة: '+bad.slice(0,5).map(b=>b.id).join(','):'')});
  T('القاموس الموحد للعضلات والمعدات صالح',()=>{const bad=recs.filter(r=>[...r.primary_muscles,...r.secondary_muscles,...r.stabilizer_muscles].some(k=>!MUSCLES[k])||r.equipment.some(k=>!EQUIP[k]));return ok(!bad.length,bad.map(b=>b.id).join(','))});
  T('لا تتكرر عضلة بأكثر من دور واحد داخل التمرين',()=>{const bad=recs.filter(r=>{const all=[...r.primary_muscles,...r.secondary_muscles,...r.stabilizer_muscles];return new Set(all).size!==all.length});return ok(!bad.length,bad.slice(0,5).map(b=>b.id).join(','))});
  T('كل عضلة أساسية تظهر في منظر أمامي أو خلفي',()=>{const bad=recs.filter(r=>r.primary_muscles.some(k=>!(Anatomy.REG.front[k]||Anatomy.REG.back[k]||k==='core')));return ok(!bad.length,bad.slice(0,5).map(b=>b.id+':'+b.primary_muscles).join(' '))});
  T('الفلاتر بلا قيود تعرض كل المكتبة',()=>ok(applyFilters(blank).length===EXERCISES.length));
  T('البحث بالعربي',()=>{const a=applyFilters({...blank,q:Core.norm('ضغط بنش')});return ok(a.length>0&&a.some(r=>r.id===11),a.length+' نتيجة')});
  T('البحث بالإنجليزي',()=>{const a=applyFilters({...blank,q:Core.norm('bench press')});return ok(a.length>0&&a.some(r=>r.id===11),a.length+' نتيجة')});
  T('البحث بالعربي مع اختلاف الهمزة/التاء المربوطة',()=>ok(applyFilters({...blank,q:Core.norm('اسكوات')}).length>0||applyFilters({...blank,q:Core.norm('سكوات')}).length>0));
  T('الفلاتر تعمل معًا',()=>{const a=applyFilters({...blank,muscle:'chest_mid',equip:'dumbbell',diff:'Beginner',type:'Compound',loc:'home'});return ok(a.length>0&&a.every(r=>r.primary_muscles.includes('chest_mid')&&r.equipment.includes('dumbbell')&&r.difficulty==='Beginner'&&r.exercise_type==='Compound'&&r.training_location.includes('home')),a.length+' نتيجة')});
  T('فلتر العضلة مع تضمين المساعدة يوسّع النتائج',()=>ok(applyFilters({...blank,muscle:'triceps',inclSec:true}).length>applyFilters({...blank,muscle:'triceps'}).length));
  T('فلتر المدرسة الأصلي يعمل (إصلاح عدم التطابق)',()=>ok(applyFilters({...blank,school:'أولد سكول Old School'}).length===EXERCISES.filter(e=>/أولد/.test(e.school)).length));
  T('مسح الفلاتر يعيد المكتبة بالكامل',()=>{const lib=$('page-library');Lib.clear();return ok(applyFilters(filterState()).length===EXERCISES.length)});
  T('التشريح: العضلة الأساسية الصحيحة فقط (ضغط بنش مسطح)',()=>{const s=Anatomy.svgView('front',roleMap(rec(11)));return ok(/data-m="chest_mid"[^>]*>/.test(s)&&/class="mus r-p" data-m="chest_mid"/.test(s)&&!/r-p" data-m="biceps"/.test(s)&&/class="mus r-s" data-m="triceps"/.test(s))});
  T('التشريح: كيرل الباي يضيء الباي لا الصدر',()=>{const s=Anatomy.svgView('front',roleMap(rec(130)));return ok(/class="mus r-p" data-m="biceps"/.test(s)&&/class="mus r-off" data-m="chest_mid"/.test(s))});
  T('التشريح: ديدلفت يضيء الظهر الخلفي والفخذ الخلفي',()=>{const s=Anatomy.svgView('back',roleMap(rec(82)));return ok(/class="mus r-p" data-m="lower_back"/.test(s)&&/class="mus r-p" data-m="hamstrings"/.test(s)&&/class="mus r-p" data-m="glutes"/.test(s))});
  T('التشريح: لا تظهر عضلة غير مستهدفة بصيغة أساسية',()=>{const bad=recs.filter(r=>{const m=roleMap(r);const sv=Anatomy.svgView('front',m)+Anatomy.svgView('back',m);const shown=[...sv.matchAll(/class="mus r-p" data-m="([a-z_]+)"/g)].map(x=>x[1]);return shown.some(k=>!(r.primary_muscles.includes(k)||(r.primary_muscles.includes('core')&&['abs_upper','abs_lower','obliques','lower_back'].includes(k))))});return ok(!bad.length,bad.slice(0,5).map(b=>b.id).join(','))});
  T('البدائل: لكل تمرين بديل واحد على الأقل',()=>{const bad=recs.filter(r=>Alt.find(r.id,{limit:3}).length===0);return ok(!bad.length,bad.slice(0,8).map(b=>b.id+':'+b.name_en).join(' | '))});
  T('البدائل: ليست نفس التمرين وتشترك في عضلة أساسية وبها سبب وفروق',()=>{const bad=[];recs.forEach(r=>Alt.find(r.id,{limit:5}).forEach(x=>{if(x.r.id===r.id||!x.r.primary_muscles.some(k=>r.primary_muscles.includes(k))||!x.why.length||!x.diff.length)bad.push(r.id)}));return ok(!bad.length,bad.slice(0,5).join(','))});
  T('البدائل: فلتر المنزل يحترم مكان التدريب',()=>{const l=Alt.find(11,{home:true,limit:10});return ok(l.length>0&&l.every(x=>x.r.training_location.includes('home')))});
  T('المنشئ: إضافة ثم استبدال مع الحفاظ على الإعدادات + حجم التدريب',()=>{
   const arr=cur();if(!arr)return ok(false,'currentItems غير متاح');const bak=arr.slice();arr.length=0;
   try{Prog.addWith(11,{sets:4,reps:'6–8',rest:'150 ث',load:'80',rir:1,tempo:'3-1-1',rpe:8});
    const v1=Prog.volume();const okVol=v1.byMuscle.chest_mid===4&&v1.byMuscle.triceps===2&&v1.byMuscle.front_delt===2&&v1.total===4;
    const done=Prog.replace(11,12);const it=arr[0];
    const kept=done&&it.id===12&&it.sets===4&&it.reps==='6–8'&&it.rest==='150 ث'&&it.rirTarget===1&&it.tempo==='3-1-1'&&it.rpeTarget===8;
    const v2=Prog.volume();return ok(okVol&&kept&&v2.byMuscle.chest_mid===4,`vol:${okVol} kept:${kept}`)}
   finally{arr.length=0;bak.forEach(x=>arr.push(x));if(typeof renderProgramItems==='function')renderProgramItems()}});
  T('المنشئ: رفض إضافة تمرين مكرر وقيم غير صالحة',()=>{const arr=cur(),bak=arr.slice();arr.length=0;try{const a=Prog.addWith(11,{sets:3});const b=Prog.addWith(11,{sets:3});const c=Prog.validate({sets:0,reps:'8'});const d=Prog.validate({sets:3,reps:'8',tempo:'abc'});return ok(a&&!b&&c&&d)}finally{arr.length=0;bak.forEach(x=>arr.push(x));renderProgramItems()}});
  T('الرسم المجسم: تغطية القوالب وسلامة الـSVG',()=>{const all=allRecords();const m=all.filter(r=>MQ.pick(r));return ok(m.length>=Math.floor(EXERCISES.length*0.6)&&m.every(r=>MQ.has(MQ.pick(r))&&/<svg/.test(MQ.svg(MQ.pick(r),'start'))&&!/NaN/.test(MQ.svg(MQ.pick(r),'end'))))});
  const withPB=fn=>{const a=currentItems.slice(),d=PB.days.map(x=>({...x})),dy=PB.day;try{currentItems.length=0;PB.reset();return fn()}finally{currentItems.length=0;a.forEach(x=>currentItems.push(x));PB.days=d;PB.day=dy}};
  T('مصمم البرامج: أيام متعددة، منع التكرار داخل اليوم فقط',()=>withPB(()=>{const x=PB.add(11),dup=PB.add(11);PB.addDay();const y=PB.add(11);return ok(x&&!dup&&y&&PB.days.length===2&&y.day===1&&currentItems.length===2)}));
  T('القوالب الجاهزة: كل المعرّفات موجودة، بدون تكرار داخل اليوم، والأيام ≤ 7',()=>{let bad=[];Object.entries(PB.TPL).forEach(([k,t])=>Object.entries(t.variants).forEach(([vk,v])=>{const b=PB.tplBuild(k,vk,'hyper','Advanced');if(!b||b.missing.length||b.days.length>7||b.items.length!==v.days.reduce((n,d)=>n+new Set(d.ex.map(e=>Array.isArray(e)?e[0]:e)).size,0))bad.push(k+vk)}));return ok(bad.length===0)});
   T('توقيت مصر: 11:30 م UTC يتحسب اليوم التالي',()=>ok(cairoToday(new Date('2026-12-07T22:30:00Z'))==='2026-12-08'&&cairoToday(new Date('2026-12-07T21:30:00Z'))==='2026-12-07'));
   T('تخفيف الأحمال: جولات أقل، RIR +2، وأوزان −10%',()=>{const a=PB.deloadItems([{id:11,sets:4,reps:'6–10',rest:'2 د',load:'حسب القدرة',rirTarget:2},{id:2,sets:3,rirTarget:1,load:'80'}],'both'),v=PB.deloadItems([{id:11,sets:4,rirTarget:2,load:'x'}],'vol');return ok(a[0].sets===3&&a[1].sets===2&&a[0].rirTarget===4&&/−10%/.test(a[0].load)&&v[0].sets===2&&v[0].load==='x')});
   T('مصمم البرامج: نقل ونسخ وترتيب وحذف يوم',()=>withPB(()=>{const a=PB.add(11),b=PB.add(53);PB.addDay();PB.day=0;PB.move(b.uid,-1);const ord=PB.dayItems().map(x=>x.id).join();PB.toDay(a.uid,1,true);PB.toDay(b.uid,1,false);const d1=PB.dayItems(1).length;PB.day=1;const _c=window.confirm;window.confirm=()=>true;PB.deleteDay();window.confirm=_c;return ok(ord==='53,11'&&d1===2&&PB.days.length===1&&currentItems.every(x=>x.day===0)&&currentItems.length===1)}));
  T('مصمم البرامج: التحقق من Tempo وRIR وRPE والجولات',()=>withPB(()=>{const a=PB.add(11);PB.set(a.uid,'tempo','3-1-1-0');const t1=a.tempo;PB.set(a.uid,'tempo','abc');PB.set(a.uid,'sets','50');PB.set(a.uid,'rirTarget','11');PB.set(a.uid,'rpeTarget','7.5');return ok(t1==='3-1-1-0'&&a.tempo==='3-1-1-0'&&a.sets===3&&a.rirTarget===2&&a.rpeTarget===7.5)}));
  T('مصمم البرامج: وصفات الهدف ومدة الجلسة',()=>{const s=PB.PRESET.strength.Compound,h=PB.PRESET.hyper.Isolation;const m=PB.minutes([{sets:4,reps:'6–10',rest:'2 د',tempo:'3-0-1-0'}]);return ok(s.sets===4&&s.rest==='3 د'&&h.reps==='10–15'&&PB.restSec('90 ث')===90&&PB.restSec('2 د')===120&&PB.tempoSec('3-1-1-0')===5&&m>=8&&m<=14)});
  T('مصمم البرامج: المولّد ينشئ مسودة صالحة بلا تكرار داخل اليوم',()=>withPB(()=>{$('encSplit')&&0;const hold=$('encSplit');if(!hold)PB.render();$('encSplit').value='ppl3';$('encPer').value='6';$('encLoc').value='gym';PB.generate();const ok1=PB.days.length===3&&PB.days.every((_,d)=>{const li=PB.dayItems(d);return li.length>=5&&new Set(li.map(x=>x.id)).size===li.length});const push=PB.dayItems(0).every(x=>/chest|front_delt|side_delt|triceps/.test(rec(x.id).primary_muscles[0]));const legs=PB.dayItems(2).every(x=>/quads|hamstrings|glutes|calves|adductors|abductors|abs|core/.test(rec(x.id).primary_muscles[0]));const valid=currentItems.every(x=>!Prog.validate({sets:x.sets,reps:x.reps,rir:x.rirTarget,tempo:x.tempo}));return ok(ok1&&push&&legs&&valid)}));
  T('مصمم البرامج: برنامج قديم بلا أيام يُفتح كيوم واحد',()=>withPB(()=>{currentItems.push({id:11,sets:3,reps:'8–12',rest:'90 ث',load:'x',notes:''},{id:53,sets:3,reps:'8–12',rest:'90 ث',load:'x',notes:''});PB.ensure();return ok(PB.days.length===1&&currentItems.every(x=>x.day===0&&x.uid))}));
  T('Exercise Intelligence: كشف خلل الدفع/السحب ونقص العضلات',()=>{const a=Intel.analyze([{id:11,sets:4},{id:12,sets:4},{id:91,sets:3}],{freq:1,scope:'full'});const src={items:[{id:11},{id:12},{id:91}],level:'متوسط'},rep=Intel.report(a,src,'');return ok(a.pull===0&&a.push===11&&rep.W.some(w=>/بلا أي سحب/.test(w))&&a.groups.find(g=>g.g.k==='lats').status==='missing'&&rep.sugg.length>0)});
  T('Exercise Intelligence: برنامج متوازن يخلو من تحذير الدفع/السحب',()=>{const a=Intel.analyze([{id:11,sets:3},{id:53,sets:3},{id:222,sets:3},{id:248,sets:3}],{freq:1,scope:'day'});const rep=Intel.report(a,{items:[],level:'متوسط'},'');return ok(a.push===3&&a.pull===3&&!rep.W.some(w=>/السحب:الدفع|بلا أي/.test(w)))});
  T('Exercise Intelligence: لا يعدّل البرامج المحفوظة تلقائيًا',()=>{const b=localStorage.getItem(KEYS.programs);Intel.analyze([{id:11,sets:3}],{});return ok(b===localStorage.getItem(KEYS.programs))});
  T('المنشئ: المبتدئ جولات أقل من المتقدم، والعضلات الخفيفة تكرارات أعلى',()=>{
   const c=recs.find(r=>r.exercise_type==='Compound'),cal=recs.find(r=>r.exercise_type==='Isolation'&&r.primary_muscles[0]==='calves'),bic=recs.find(r=>r.exercise_type==='Isolation'&&r.primary_muscles[0]==='biceps');
   if(!c||!cal||!bic)return ok(false,'تمارين الاختبار غير متاحة');
   const b=PB.presetFor(c,'hyper','Beginner'),a=PB.presetFor(c,'hyper','Advanced'),k=PB.presetFor(cal,'hyper','Intermediate'),m=PB.presetFor(bic,'hyper','Intermediate');
   return ok(b.sets<a.sets&&b.rir>=a.rir&&b.sets>=2&&k.reps==='12–20'&&m.reps==='10–15',`b${b.sets}/a${a.sets}/${k.reps}/${m.reps}`)});
  T('Exercise Intelligence: نطاق الحجم الأسبوعي بيكبر مع المستوى',()=>{
   const g=GROUPS[0];if(intelCfg().ranges&&intelCfg().ranges[g.k])return ok(true,'نطاق يدوي محفوظ — اتخطى');
   const b=rangeOf(g,'مبتدئ'),i=rangeOf(g,'متوسط'),a=rangeOf(g,'متقدم');
   return ok(b[1]<i[1]&&i[1]<=a[1]&&b[0]<=i[0]&&i[0]<=a[0]&&b[0]<=b[1],JSON.stringify([b,i,a]))});
  T('الهجرة: لم تتغير أي مفاتيح بيانات قديمة أثناء الاختبار',()=>ok(snap()===before));
  return res;
 },
 show(){const r=Tests.run(),p=r.filter(x=>x.pass).length;
  Modal.open(`<header class="card-head"><div><h2>فحص النظام</h2><div class="muted">${p} / ${r.length} اختبار ناجح — لا يغيّر بياناتك</div></div><button class="btn" onclick="CSH_ENC.closeModal()">✕ إغلاق</button></header><div class="tests">${r.map(x=>`<div class="t-row ${x.pass?'ok':'bad'}"><b>${x.pass?'✓':'✗'}</b><span>${esc(x.name)}</span>${x.detail?`<small>${esc(x.detail)}</small>`:''}</div>`).join('')}</div>`,'enc-card')}
};

/* ============================== INIT / API ============================== */
const BACKUP_KEYS=[...LEGACY_KEYS,KEYS.overrides,KEYS.media,KEYS.intel];
function exportDB(){
 return allRecords().map(r=>{const o=JSON.parse(JSON.stringify(r));delete o._search;o.alternatives=Alt.find(r.id,{limit:5}).map(x=>({id:x.r.id,name_en:x.r.name_en,score:x.pct}));
  o.media={start_image:r.media.start_image?'(embedded)':'',end_image:r.media.end_image?'(embedded)':'',anatomy:'generated-svg'};return o});
}
const API={
 openCard:(id,o)=>Card.open(id,o||{}),closeModal:()=>Modal.close(),more:()=>Lib.more(),media:Media,edit:Edit,
 refreshCard:()=>{if(Card.current)Card.refresh(Card.current)},
 altRefresh:()=>{const h=$('encAltList');if(h&&Card.current)h.innerHTML=Alt.html(Card.current,Card.altOpts())},
 cardTab:k=>{Card.tab=k;document.querySelectorAll('#encModal .xc-tab').forEach(b=>b.classList.toggle('on',b.dataset.t===k));document.querySelectorAll('#encModal .xc-panel').forEach(p=>p.classList.toggle('on',p.dataset.t===k))},
 addFromCard(id){const g=n=>$(n)?.value??'';const ok=Prog.addWith(id,{sets:g('addSets'),reps:g('addReps'),load:g('addLoad'),rest:g('addRest'),rir:g('addRir'),rpe:g('addRpe'),tempo:g('addTempo'),notes:g('addNotes')});if(ok){Card.refresh(id)}},
 replace(a,b){const done=Prog.replace(a,b);if(done&&$('page-intelligence')&&!$('page-intelligence').classList.contains('hidden'))Intel.render();return done},
 analyzeBuilder(){window.go('intelligence');$('inSource').value='builder';Intel.render()},
 intelRender:()=>Intel.render(),
 applySuggestion(id){if(Prog.addWith(id,{}))Intel.render()},
 loadSavedToBuilder(){const id=$('inSource').value;if(typeof loadProgram==='function'&&id&&id!=='builder'){const p=Core.programs().find(x=>String(x.id)===id);if(p){loadProgram(p.id);$('inSource').value='builder';say('تم تحميل البرنامج في المنشئ — راجع الاقتراحات ثم احفظ عند الرغبة');Intel.render()}}},
 saveRanges(){const ranges={};let bad=false;GROUPS.forEach(g=>{const mn=Number(document.querySelector(`[data-rmin="${g.k}"]`).value),mx=Number(document.querySelector(`[data-rmax="${g.k}"]`).value);if(!(mn>=0&&mx>=mn&&mx<=60))bad=true;ranges[g.k]=[mn,mx]});if(bad){say('تأكد أن الحد الأدنى ≤ الأعلى وكلاهما بين 0 و60');return}const c=intelCfg();c.ranges=ranges;Core.write(KEYS.intel,c);say('تم حفظ النطاقات');Intel.render()},
 resetRanges(){const c=intelCfg();delete c.ranges;Core.write(KEYS.intel,c);Intel.render()},
 copyReport(){const t=Intel.text();const done=()=>say('تم نسخ التقرير');if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,()=>{say('تعذر النسخ')});else{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){say('تعذر النسخ')}ta.remove()}},
 trChange(){Trainee.state.clientId=$('trClient').value;const own=Trainee.programsFor(Trainee.state.clientId).own;Trainee.state.programId=own.length?String(own[0].id):'';Trainee.render()},
 trProgram(){Trainee.state.programId=$('trProgram').value;Trainee.state.day=0;Trainee.render()},
 trDay(i){Trainee.state.day=Number(i)||0;Trainee.render()},
 trDate(){Trainee.state.date=$('trDate').value||todayStr();Trainee.render()},
 trSave:i=>Trainee.save(i),kiosk:()=>Trainee.kiosk(!document.body.classList.contains('trainee-kiosk')),
 runSelfTests:()=>Tests.run(),showTests:()=>Tests.show(),exportDB,
 downloadDB(){const blob=new Blob([JSON.stringify(exportDB(),null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='exercises_db.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)},
 _internals:{rec,allRecords,applyFilters,filterState,Alt,Prog,Intel,Trainee,Anatomy,Core,L,MUSCLES,EQUIP,GROUPS,overrides,invalidate}
};
window.CSH_ENC=API;
function wrap(){
 // Library: replace renderer (same name → every existing inline handler keeps working)
 window.renderExercises=()=>Lib.render();
 const _go=window.go;
 if(typeof _go==='function'&&!_go.__ev){window.go=function(page){_go(page);Anatomy.ensureDefs();
  if(page==='trainee')Trainee.render();
  if(page==='intelligence'){if($('inFreq')&&!$('inFreq').dataset.init){$('inFreq').dataset.init='1'}Intel.render()}
  if(page==='builder')Prog.decorate()};window.go.__ev=1;}
 const _ri=window.renderProgramItems;
 if(typeof _ri==='function')window.renderProgramItems=function(){_ri.apply(this,arguments);Prog.decorate()};
 const _ui=window.updateItem;
 if(typeof _ui==='function')window.updateItem=function(id,key,val){_ui.apply(this,arguments);if(key==='sets')Prog.renderVolume()};
 const _rbc=window.renderBuilderChoices;
 if(typeof _rbc==='function')window.renderBuilderChoices=function(){_rbc.apply(this,arguments);Prog.decorate()};
 const _lp=window.loadProgram;
 if(typeof _lp==='function')window.loadProgram=function(id){
  const p=Core.programs().find(x=>String(x.id)===String(id));
  PB.days=p&&Array.isArray(p.days)&&p.days.length?p.days.map(d=>({name:String(d.name||'يوم'),focus:String(d.focus||'')})):[{name:'اليوم 1',focus:''}];PB.day=0;
  const r=_lp.apply(this,arguments);try{PB.ensure();PB.render();Prog.decorate()}catch(e){}return r};
 const _sp=window.saveProgram;
 if(typeof _sp==='function')window.saveProgram=function(){
  PB.ensure();const before=JSON.stringify(Core.programs());
  const r=_sp.apply(this,arguments);
  try{const all=Core.programs();if(JSON.stringify(all)!==before&&typeof editingProgramId!=='undefined'){
   const p=all.find(x=>String(x.id)===String(editingProgramId));
   if(p){p.days=PB.days.map(d=>({name:d.name,focus:d.focus||''}));p.items=(p.items||[]).map(x=>({...x}));Core.write(KEYS.programs,all)}}}catch(e){}
  return r};
 const _rb=window.resetBuilder;
 if(typeof _rb==='function')window.resetBuilder=function(){const n=PB.items().length;const r=_rb.apply(this,arguments);if(PB.items().length===0&&n>0)PB.reset();PB.render();return r};
 /* الطباعة اتنقلت لنسخة الورقة المُبرّندة (printProgramSheet) */
}
function boot(){
 Core.migrate();Anatomy.ensureDefs();installFilterPanel();wrap();
 if(typeof renderProgramItems==='function')Prog.decorate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

