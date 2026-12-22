<!-- Generated from rules/*.yaml by `npm run build -w @sfc/squat-skill`. Do not edit by hand. -->

# Rules (skill 1.0.0)

Reference pages are numbered 1–35 as in the document. PDF pages are the same pages in the combined assignment file.
In the Numbers column, "document" means the value is stated in the document. "app" means this app chose it because the document gives none.

## Judged from a side view

| Rule | Criterion | Reference pages | Side view | Numbers |
| --- | --- | --- | --- | --- |
| Back angle at the bottom (`back-angle.bottom`) | At the bottom, the back is inclined at roughly 45 degrees, clearly not vertical. | 22 (PDF 25), 32 (PDF 35), 33 (PDF 36), 35 (PDF 38) | Yes | target: 45 deg (document)<br>tolerance: 15 deg (app) |
| Bar over midfoot (`balance.bar-over-midfoot`) | The bar stays vertically over the middle of the foot through the whole rep. | 8 (PDF 11), 9 (PDF 12), 11 (PDF 14), 32 (PDF 35) | Partly | maxOffset: 0.15 foot_length (app) |
| Vertical bar path (`bar-path.vertical`) | The bar moves in a straight vertical line on the way down and up. | 6 (PDF 9), 7 (PDF 10), 11 (PDF 14) | Partly | maxDrift: 0.15 foot_length (app) |
| No pause at the bottom (`bottom.no-pause`) | The lifter goes down and immediately comes back up, using the rebound at the bottom. | 16 (PDF 19), 32 (PDF 35) | Yes | maxPause: 0.5 s (app) |
| Full depth (`depth.hip-below-knee`) | At the bottom of the rep, the hip crease drops below the level of the top of the kneecap. | 2 (PDF 5), 15 (PDF 18), 33 (PDF 36), 35 (PDF 38) | Yes | patellaTopOffset: 0.1 thigh_length (app) |
| Heels stay down (`feet.heels-down`) | The feet stay flat on the floor through the rep. | 22 (PDF 25), 24 (PDF 27) | Partly | maxLift: 0.08 foot_length (app) |
| Hips lead out of the bottom (`hip-drive.hips-lead`) | Leaving the bottom, the hips drive straight up and the chest does not rise first. | 22 (PDF 25), 23 (PDF 26), 35 (PDF 38) | Partly | window: 0.3 ascent_fraction (app)<br>maxBackAngleRise: 10 deg (app) |
| Knees just in front of the toes (`knees.slightly-forward-of-toes`) | At the bottom, the knees are a little in front of the toes, not behind them and not far past them. | 17 (PDF 20), 22 (PDF 25) | Partly | minForward: 0 foot_length (document)<br>maxForward: 0.25 foot_length (app) |

## Not assessable from a side view

| Rule | Reference pages | Why not |
| --- | --- | --- |
| Back flat and tight (`back.flat-and-tight`) | 11 (PDF 14), 22 (PDF 25), 32 (PDF 35) | The pose model gives shoulders and hips but no points along the spine, so back curvature can't be measured. |
| Bar just below the spine of the scapula (`bar.low-position`) | 13 (PDF 16), 29 (PDF 32), 30 (PDF 33), 35 (PDF 38) | The shoulder blade isn't visible and the pose model has no point for it, so the bar position on the back can't be placed precisely enough. |
| Big breath held (`breath.hold`) | 32 (PDF 35) | Breathing isn't visible on video. |
| Thumbs over the bar, wrists straight (`grip.wrists-straight`) | 27 (PDF 30), 28 (PDF 31), 29 (PDF 32) | Hand and thumb detail is too small to resolve, and the far hand is hidden. |
| Eyes on the floor (`head.eyes-down`) | 23 (PDF 26), 24 (PDF 27), 26 (PDF 29), 32 (PDF 35), 35 (PDF 38) | Head position is visible, but where the eyes look is not, and the rule is about gaze. |
| Knees shoved out (`knees.out`) | 14 (PDF 17), 21 (PDF 24), 22 (PDF 25), 33 (PDF 36), 35 (PDF 38) | Knees moving in or out is sideways movement, invisible from the side. The document names this as the most common reason for missing depth, so it matters most when depth fails. |
| Chest and elbows up (`setup.chest-and-elbows-up`) | 29 (PDF 32), 31 (PDF 34) | Elbow height is partly visible, but how tightly the bar is held can't be seen on video. |
| Rack at mid-sternum height (`setup.rack-height`) | 26 (PDF 29), 27 (PDF 30), 35 (PDF 38) | Rack setup happens before the set and is outside the rep analysis. |
| One step back from the rack (`setup.unrack-and-walkout`) | 30 (PDF 33), 31 (PDF 34), 32 (PDF 35) | This happens before the first rep and is usually not in the clip, so it isn't part of the rep analysis. |
| Heels about shoulder width (`stance.heel-width`) | 14 (PDF 17), 19 (PDF 22), 20 (PDF 23), 32 (PDF 35) | Stance width runs across the camera's line of sight, so a side view can't measure it. |
| Toes out about 30 degrees (`stance.toe-angle`) | 14 (PDF 17), 19 (PDF 22), 32 (PDF 35) | Foot rotation happens in the floor plane, which a side camera sees edge-on. |
