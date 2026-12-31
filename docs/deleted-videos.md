# Deleted videos

Every file below was deleted on 2026-12-27 after checking it against the copy that stayed. Nothing unique was removed: each deleted file had an identical twin (same movement, same name) still in the repo. Restore any of them from git history.

## 1. Loose Title-Case copies in the repo root and trainee-app/ (23 files)

These sat outside `trainee-app/assets/videos/` and duplicated a slug clip that the apps actually use. The app never pointed at them; the old `exercise-video-library.js` gallery did, and that file was deleted too.

| Deleted | Kept (the copy in use) |
|---|---|
| `TRX Calf Raise.mp4` | `trainee-app/assets/videos/calves/trx-calf-raise.mp4` |
| `TRX Glute Bridge.mp4` | `trainee-app/assets/videos/glutes/trx-glute-bridge.mp4` |
| `TRX Pistol Squat.mp4` | `trainee-app/assets/videos/quads/trx-pistol-squat.mp4` |
| `TRX Squat.mp4` | `trainee-app/assets/videos/quads/trx-squat.mp4` |
| `trainee-app/Bench Kneeling Lat Stretch.mp4` | `trainee-app/assets/videos/stretching/upper/bench-kneeling-lat-stretch.mp4` |
| `trainee-app/Child's Pose Back Stretch.mp4` | `trainee-app/assets/videos/stretching/upper/childs-pose-back-stretch.mp4` |
| `trainee-app/Downward Facing Dog.mp4` | `trainee-app/assets/videos/stretching/upper/downward-facing-dog.mp4` |
| `trainee-app/Hip Flexor Stretch.mp4` | `trainee-app/assets/videos/stretching/lower/hip-flexor-stretch.mp4` |
| `trainee-app/Kneeling Hamstring Stretch.mp4` | `trainee-app/assets/videos/stretching/lower/kneeling-hamstring-stretch.mp4` |
| `trainee-app/Lunging Calf Stretch.mp4` | `trainee-app/assets/videos/stretching/lower/lunging-calf-stretch.mp4` |
| `trainee-app/Lying Glute Stretch.mp4` | `trainee-app/assets/videos/stretching/lower/lying-glute-stretch.mp4` |
| `trainee-app/Smith Back Squat.mp4` | `trainee-app/assets/videos/quads/smith-back-squat.mp4` |
| `trainee-app/Smith Bench Press (side view).mp4` | `trainee-app/assets/videos/chest/smith-bench-press-side-view.mp4` |
| `trainee-app/Smith Bulgarian Split Squat.mp4` | `trainee-app/assets/videos/quads/smith-bulgarian-split-squat.mp4` |
| `trainee-app/Smith Deadlift.mp4` | `trainee-app/assets/videos/back/smith-deadlift.mp4` |
| `trainee-app/Smith Decline Bench Press.mp4` | `trainee-app/assets/videos/chest/smith-decline-bench-press.mp4` |
| `trainee-app/Smith Front Squat.mp4` | `trainee-app/assets/videos/quads/smith-front-squat.mp4` |
| `trainee-app/Smith Hip Thrust.mp4` | `trainee-app/assets/videos/glutes/smith-hip-thrust.mp4` |
| `trainee-app/Smith Split Squat.mp4` | `trainee-app/assets/videos/quads/smith-split-squat.mp4` |
| `trainee-app/Smith Standing Calf Raise.mp4` | `trainee-app/assets/videos/calves/smith-standing-calf-raise.mp4` |
| `trainee-app/Smith Sumo Deadlift.mp4` | `trainee-app/assets/videos/glutes/smith-sumo-deadlift.mp4` |
| `trainee-app/Standing Forward Bending.mp4` | `trainee-app/assets/videos/stretching/lower/standing-forward-bending.mp4` |
| `trainee-app/Standing Knee to Chest Stretch.mp4` | `trainee-app/assets/videos/stretching/lower/standing-knee-to-chest-stretch.mp4` |

## 2. Byte-identical copies inside chest/ (35 files)

Each of these was byte-for-byte identical (md5) to the clip in its correct muscle folder, so the chest/ copy was a duplicate in the wrong place.

| Deleted | Kept (identical, correct folder) |
|---|---|
| `trainee-app/assets/videos/chest/hip-flexor-stretch.mp4` | `trainee-app/assets/videos/stretching/lower/hip-flexor-stretch.mp4` |
| `trainee-app/assets/videos/chest/kneeling-hamstring-stretch.mp4` | `trainee-app/assets/videos/stretching/lower/kneeling-hamstring-stretch.mp4` |
| `trainee-app/assets/videos/chest/lunging-calf-stretch.mp4` | `trainee-app/assets/videos/stretching/lower/lunging-calf-stretch.mp4` |
| `trainee-app/assets/videos/chest/lying-glute-stretch.mp4` | `trainee-app/assets/videos/stretching/lower/lying-glute-stretch.mp4` |
| `trainee-app/assets/videos/chest/smith-back-squat.mp4` | `trainee-app/assets/videos/quads/smith-back-squat.mp4` |
| `trainee-app/assets/videos/chest/smith-bulgarian-split-squat.mp4` | `trainee-app/assets/videos/quads/smith-bulgarian-split-squat.mp4` |
| `trainee-app/assets/videos/chest/smith-deadlift.mp4` | `trainee-app/assets/videos/back/smith-deadlift.mp4` |
| `trainee-app/assets/videos/chest/smith-front-squat.mp4` | `trainee-app/assets/videos/quads/smith-front-squat.mp4` |
| `trainee-app/assets/videos/chest/smith-split-squat.mp4` | `trainee-app/assets/videos/quads/smith-split-squat.mp4` |
| `trainee-app/assets/videos/chest/smith-standing-calf-raise.mp4` | `trainee-app/assets/videos/calves/smith-standing-calf-raise.mp4` |
| `trainee-app/assets/videos/chest/standing-forward-bending.mp4` | `trainee-app/assets/videos/stretching/lower/standing-forward-bending.mp4` |
| `trainee-app/assets/videos/chest/standing-knee-to-chest-stretch.mp4` | `trainee-app/assets/videos/stretching/lower/standing-knee-to-chest-stretch.mp4` |
| `trainee-app/assets/videos/chest/trx-ab-rollout.mp4` | `trainee-app/assets/videos/core/trx-ab-rollout.mp4` |
| `trainee-app/assets/videos/chest/trx-atomic-push-up.mp4` | `trainee-app/assets/videos/core/trx-atomic-push-up.mp4` |
| `trainee-app/assets/videos/chest/trx-bent-knee-row.mp4` | `trainee-app/assets/videos/back/trx-bent-knee-row.mp4` |
| `trainee-app/assets/videos/chest/trx-bicep-curl.mp4` | `trainee-app/assets/videos/biceps/trx-bicep-curl.mp4` |
| `trainee-app/assets/videos/chest/trx-body-saw.mp4` | `trainee-app/assets/videos/core/trx-body-saw.mp4` |
| `trainee-app/assets/videos/chest/trx-calf-raise.mp4` | `trainee-app/assets/videos/calves/trx-calf-raise.mp4` |
| `trainee-app/assets/videos/chest/trx-hammer-curl.mp4` | `trainee-app/assets/videos/biceps/trx-hammer-curl.mp4` |
| `trainee-app/assets/videos/chest/trx-hamstring-curl.mp4` | `trainee-app/assets/videos/hamstrings/trx-hamstring-curl.mp4` |
| `trainee-app/assets/videos/chest/trx-lunge.mp4` | `trainee-app/assets/videos/quads/trx-lunge.mp4` |
| `trainee-app/assets/videos/chest/trx-mountain-climber.mp4` | `trainee-app/assets/videos/core/trx-mountain-climber.mp4` |
| `trainee-app/assets/videos/chest/trx-overhead-bicep-curl.mp4` | `trainee-app/assets/videos/biceps/trx-overhead-bicep-curl.mp4` |
| `trainee-app/assets/videos/chest/trx-pike.mp4` | `trainee-app/assets/videos/core/trx-pike.mp4` |
| `trainee-app/assets/videos/chest/trx-pistol-squat.mp4` | `trainee-app/assets/videos/quads/trx-pistol-squat.mp4` |
| `trainee-app/assets/videos/chest/trx-pullover.mp4` | `trainee-app/assets/videos/back/trx-pullover.mp4` |
| `trainee-app/assets/videos/chest/trx-reverse-lunge-to-knee-drive.mp4` | `trainee-app/assets/videos/quads/trx-reverse-lunge-to-knee-drive.mp4` |
| `trainee-app/assets/videos/chest/trx-romanian-deadlift.mp4` | `trainee-app/assets/videos/hamstrings/trx-romanian-deadlift.mp4` |
| `trainee-app/assets/videos/chest/trx-row.mp4` | `trainee-app/assets/videos/back/trx-row.mp4` |
| `trainee-app/assets/videos/chest/trx-side-bridge.mp4` | `trainee-app/assets/videos/core/trx-side-bridge.mp4` |
| `trainee-app/assets/videos/chest/trx-squat.mp4` | `trainee-app/assets/videos/quads/trx-squat.mp4` |
| `trainee-app/assets/videos/chest/trx-standing-row.mp4` | `trainee-app/assets/videos/back/trx-standing-row.mp4` |
| `trainee-app/assets/videos/chest/trx-standing-wide-grip-row.mp4` | `trainee-app/assets/videos/back/trx-standing-wide-grip-row.mp4` |
| `trainee-app/assets/videos/chest/trx-tuck-knee.mp4` | `trainee-app/assets/videos/core/trx-tuck-knee.mp4` |
| `trainee-app/assets/videos/chest/trx-wide-grip-row.mp4` | `trainee-app/assets/videos/back/trx-wide-grip-row.mp4` |

## Not deleted, on purpose

- The 35 clips drawn in a bright white room instead of the gray gym. Same character, same style; the coach said keep them.

- Any pair that only looked duplicated by name. None were found in the two groups above.


## 31 ديسمبر 2026 — تنضيف نسخ الفيديو البديلة

قرار المستخدم: تتشال النسخ البديلة والمكررة، وتفضل ملفات التمارين اللي مش موجودة في المكتبة.

- عدد الملفات المحذوفة: 134 (67 فيديو + 67 غلاف) — 10.12 ميجا.
- السبب: كل تمرين في المكتبة عنده فيديو مربوط بالفعل (519 ربط، صفر روابط مكسورة قبل وبعد)، والملفات دي نسخ تانية لنفس التمارين (معظمها النسخة اللي من غير لاحقة -g بينما المربوط هو -g).
- اللي اتفضل: 11 فيديو لتمارين مش موجودة في المكتبة (1.55 ميجا).
- الرجوع: `git revert` للكوميت ده بيرجّع كل الملفات.

<details><summary>قايمة الملفات المحذوفة</summary>

- `trainee-app/assets/videos/back/bird-dog.mp4`
- `trainee-app/assets/videos/back/cable-y-raise.mp4`
- `trainee-app/assets/videos/back/chin-up.mp4`
- `trainee-app/assets/videos/back/machine-pullover.mp4`
- `trainee-app/assets/videos/back/machine-shrug.mp4`
- `trainee-app/assets/videos/back/reverse-grip-lat-pulldown.mp4`
- `trainee-app/assets/videos/back/trap-bar-deadlift.mp4`
- `trainee-app/assets/videos/back/weighted-back-extension.mp4`
- `trainee-app/assets/videos/back/wide-grip-pull-up.mp4`
- `trainee-app/assets/videos/biceps/ez-bar-curl.mp4`
- `trainee-app/assets/videos/biceps/ez-bar-preacher-curl.mp4`
- `trainee-app/assets/videos/biceps/machine-preacher-curl.mp4`
- `trainee-app/assets/videos/calves/donkey-calf-raise.mp4`
- `trainee-app/assets/videos/calves/leg-press-calf-raise.mp4`
- `trainee-app/assets/videos/calves/tibialis-raise.mp4`
- `trainee-app/assets/videos/cardio/bear-crawl.mp4`
- `trainee-app/assets/videos/cardio/elliptical.mp4`
- `trainee-app/assets/videos/cardio/inchworm.mp4`
- `trainee-app/assets/videos/cardio/rowing-machine.mp4`
- `trainee-app/assets/videos/cardio/stair-climber.mp4`
- `trainee-app/assets/videos/cardio/stationary-bike.mp4`
- `trainee-app/assets/videos/chest/dumbbell-floor-press.mp4`
- `trainee-app/assets/videos/chest/wide-grip-push-up.mp4`
- `trainee-app/assets/videos/core/ab-wheel-rollout.mp4`
- `trainee-app/assets/videos/core/hanging-knee-raise.mp4`
- `trainee-app/assets/videos/core/hanging-leg-raise.mp4`
- `trainee-app/assets/videos/core/lying-leg-raise.mp4`
- `trainee-app/assets/videos/core/machine-crunch.mp4`
- `trainee-app/assets/videos/core/russian-twist.mp4`
- `trainee-app/assets/videos/core/side-plank.mp4`
- `trainee-app/assets/videos/core/toes-to-bar.mp4`
- `trainee-app/assets/videos/neck/plate-neck-extension.mp4`
- `trainee-app/assets/videos/back/barbell-good-morning.mp4`
- `trainee-app/assets/videos/back/barbell-rack-pull.mp4`
- `trainee-app/assets/videos/back/barbell-single-arm-landmine-row.mp4`
- `trainee-app/assets/videos/back/dumbbell-single-arm-row.mp4`
- `trainee-app/assets/videos/back/ez-bar-reverse-grip-bent-over-row.mp4`
- `trainee-app/assets/videos/biceps/barbell-curl.mp4`
- `trainee-app/assets/videos/biceps/barbell-drag-curl.mp4`
- `trainee-app/assets/videos/biceps/barbell-reverse-curl.mp4`
- `trainee-app/assets/videos/biceps/dumbbell-concentration-curl.mp4`
- `trainee-app/assets/videos/biceps/dumbbell-zottman-curl.mp4`
- `trainee-app/assets/videos/calves/dumbbell-single-leg-calf-raise.mp4`
- `trainee-app/assets/videos/calves/machine-standing-calf-raise.mp4`
- `trainee-app/assets/videos/cardio/dumbbell-single-arm-snatch.mp4`
- `trainee-app/assets/videos/cardio/jump-squat.mp4`
- `trainee-app/assets/videos/chest/barbell-reverse-grip-bench-press.mp4`
- `trainee-app/assets/videos/chest/cable-high-to-low-fly.mp4`
- `trainee-app/assets/videos/chest/cable-low-to-high-fly.mp4`
- `trainee-app/assets/videos/chest/machine-incline-chest-press.mp4`
- `trainee-app/assets/videos/core/cable-pallof-press.mp4`
- `trainee-app/assets/videos/glutes/hip-thrust.mp4`
- `trainee-app/assets/videos/back/dumbbell-incline-y-raise.mp4`
- `trainee-app/assets/videos/calves/smith-machine-reverse-calf-raise.mp4`
- `trainee-app/assets/videos/chest/cable-standing-chest-fly.mp4`
- `trainee-app/assets/videos/chest/dumbbell-incline-neutral-grip-bench-press.mp4`
- `trainee-app/assets/videos/core/cable-high-to-low-woodchop.mp4`
- `trainee-app/assets/videos/back/back-extension.mp4`
- `trainee-app/assets/videos/biceps/cable-hammer-curl.mp4`
- `trainee-app/assets/videos/cardio/high-knee.mp4`
- `trainee-app/assets/videos/chest/plate-svend-press.mp4`
- `trainee-app/assets/videos/core/hollow-body-hold.mp4`
- `trainee-app/assets/videos/core/kettlebell-suitcase-carry.mp4`
- `trainee-app/assets/videos/neck/plate-neck-curl.mp4`
- `trainee-app/assets/videos/core/captains-chair-leg-raise.mp4`
- `trainee-app/assets/videos/biceps/cable-high-pulley-curl-x.mp4`
- `trainee-app/assets/videos/chest/machine-incline-chest-press-n.mp4`

</details>
