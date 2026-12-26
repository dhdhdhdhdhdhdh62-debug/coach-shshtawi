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

