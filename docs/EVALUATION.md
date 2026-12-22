# Evaluation

What I ran, what came out, what I checked by hand, and where it goes wrong.

All runs used skill 1.0.0 (hash `440c84e4f761`) and Chrome on a MacBook. The full per-rep numbers
are in [evidence/results.md](evidence/results.md), generated from the saved tracks.

## Inputs

| Video                                                                   | Why it's here                                                                                           | Length, size    |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------- |
| Common sample ([YouTube Short](https://youtube.com/shorts/TRvg083BrXY)) | Required by the brief                                                                                   | 11 s, 1080×1920 |
| Barbell back squat, side view (YouTube Short)                           | The only input with a real barbell                                                                      | 7.9 s, 608×1080 |
| Dumbbell squats (YouTube Short)                                         | The difficult video: handheld camera that pans and zooms, cropped feet, the lifter walks off at the end | 20 s, 1080×1920 |
| Bodyweight pulse squats, 144p                                           | Below the 360p minimum                                                                                  | 8 s, 144×256    |

The common sample is a **bodyweight** squat with the arms held forward, filmed at a slight angle. It
has no barbell, so the bar checks are "cannot assess" by design, not because tracking failed.

## Results

| Video                | Reps found                                                           | Met | Not met | Cannot assess | Tap → report |
| -------------------- | -------------------------------------------------------------------- | --- | ------- | ------------- | ------------ |
| Common sample        | 3                                                                    | 15  | 3       | 6             | 13 s         |
| Barbell back squat   | 2                                                                    | 8   | 8       | 0             | 4 s          |
| Dumbbell (difficult) | 6                                                                    | 16  | 9       | 23            | 13 s         |
| 144p clip            | refused before tracking: "Use at least 360p so joints can be found." |     |         |               |              |

Times are from tapping "Analyse" to the finished report, on the local dev server, after the pose
model was cached. The first visit also downloads 12.4 MB (pose model and runtime, compressed),
measured on the live site; after that it is cached.

**Common sample.** All three reps fail depth: the hip stops about half a thigh length above the
knee. Back angle (56°), knee position, pause, heels and hip drive pass. Hip drive on rep 1 sits
exactly on the app's 10° allowance, so a little tracking noise could flip it; an earlier build that
counted reps differently reported 13° there and a fail.

![Common sample summary](evidence/screens/common-sample-1-summary.jpg)
![Common sample, rep 2 at the bottom](evidence/screens/common-sample-3-rep2-bottom.jpg)

**Barbell back squat.** Both reps stop just above depth (−0.16 and −0.19 thigh lengths), the knees
travel well past the toes (0.3–0.36 foot lengths against "just a little", capped at 0.25 by the app),
and the bar drifts forward about 0.6 foot lengths. Back angle, pause, heels and hip drive pass.

![Barbell grid](evidence/screens/barbell-2-grid.jpg)
![Barbell, rep 1 at the bottom](evidence/screens/barbell-3-rep1-bottom.jpg)

**Dumbbell (difficult).** The camera moves, so the app refuses bar and heel checks on every rep
instead of reading camera motion as lifter motion. Four of six depths land between the knee centre and
the estimated top of the kneecap and are reported as too close to call. The back is 62–66° on every
rep, which fails the document's "about 45°". That is expected for a goblet squat; the document
teaches the low-bar back squat. The AI writer is told to say so, but did not in testing (see AI wording).

![Dumbbell grid](evidence/screens/difficult-2-grid.jpg)

## Checked by hand

I paused each rep's bottom frame and measured the overlay points in the screenshot.

| Frame                       | By hand                                         | Engine | Verdict                                |
| --------------------------- | ----------------------------------------------- | ------ | -------------------------------------- |
| Sample rep 2, hip vs knee   | hip 69 px above the knee, thigh ≈136 px → −0.51 | −0.50  | does not meet; visibly a partial squat |
| Sample rep 2, back angle    | shoulder–hip line ≈56°                          | 56°    | meets                                  |
| Barbell rep 1, hip vs knee  | hip 16 px above, thigh ≈94 px → −0.17           | −0.16  | does not meet; just above parallel     |
| Dumbbell rep 3, hip vs knee | hip 9 px above, thigh ≈140 px → −0.06           | −0.07  | cannot assess; about parallel          |

I also checked that the overlay follows the body in every rep-bottom frame
([sample](evidence/screens/common-sample-3-rep1-bottom.jpg),
[barbell](evidence/screens/barbell-3-rep2-bottom.jpg),
[dumbbell](evidence/screens/difficult-3-rep3-bottom.jpg)), and that the rep counts match what I see
when watching each video.

## Repeatability

The same video with the same tap gives the same track to the pixel. Three runs of the barbell video
had a maximum difference of 0.0 px in every joint and the bar.

The bar results **do** depend on where you tap. Seven taps within about ±12 px of the plate centre:

| Tap (x, y) | Bar measured in | Bar over midfoot, rep 1 | Bar path, rep 1 |
| ---------- | --------------- | ----------------------- | --------------- |
| 0.60, 0.37 | 82 / 118 frames | ✗ 0.56                  | ✗ 0.61          |
| 0.61, 0.38 | 82 / 118        | ✗ 0.49                  | ✗ 0.61          |
| 0.62, 0.37 | 82 / 118        | ✗ 0.41                  | ✗ 0.61          |
| 0.60, 0.39 | 80 / 118        | ✗ 0.57                  | ✗ 0.62          |
| 0.60, 0.35 | 107 / 118       | ✗ 0.67                  | ✗ 0.65          |
| 0.59, 0.36 | 42 / 118        | ? bar lost              | ? bar lost      |
| 0.58, 0.37 | 37 / 118        | ? bar lost              | ? bar lost      |

The verdict never flipped, but the bar-over-midfoot number swings by ±0.15 foot lengths, because the
tapped spot is treated as the bar's position. Bar path is stable because it only uses movement
relative to the tap. Taps on the plain black plate lose the bar, and the app then says so instead of
guessing. The tap screen now asks for the bar end in the middle of the plate and explains why.

## Several videos in one session

The runs above each used a fresh page. Uploading videos one after another in the same page exposed
a bug: every video after the first failed with "Tracking stopped unexpectedly", because the pose
model's frame clock restarted for each video (details in [How I used AI](AI_USAGE.md)). After the
fix, four videos in a row (barbell, barbell again, dumbbell, sample) all produced reports locally,
and three in a row did on the live site.

## AI wording

The runs above used the wording from the rule files. With a Gemini key set
(`gemini-flash-lite-latest`, which resolved to `gemini-3.5-flash-lite`), I ran the three saved tracks
through the backend:

| Video              | Written by                             | Time   | Findings covered |
| ------------------ | -------------------------------------- | ------ | ---------------- |
| Barbell back squat | rule files: Gemini answered 503 (busy) | 3.4 s  | 16 / 16          |
| Common sample      | Gemini                                 | 6.0 s  | 24 / 24          |
| Dumbbell           | Gemini                                 | 10.1 s | 48 / 48          |

What I checked in the Gemini text:

- **Verdicts unchanged** and every finding covered; the backend rejects anything else.
- **Real numbers quoted**, for example "back angle measured at 56 degrees" and "0.27 seconds at the
  bottom".
- **App numbers labelled as the app's**: "within the app's range of 15 degrees from the document's
  target of about 45 degrees".
- **"Cannot assess" explained**: "the camera moved, so movement in the picture is not your movement".
- **Every action ends with reference pages**, for example "ref. p. 22, 32, 33, 35".

One miss: on the goblet-squat video the summary says to lean forward towards 45°, without the
caveat `SKILL.md` asks for, that the document's angle is for the low-bar back squat. The verdict is
right by the document; the advice could mislead someone doing a different lift.

On the live site, one of three quick calls got Gemini wording and two fell back to the rule wording
after Google refused the request. The report says which writer was used.

## Changing a rule

Reviewers may change a rule in the document. To see the effect without a browser:

1. In `packages/squat-skill/rules/back-angle.bottom.yaml`, change `target.value` from `45` to `30`.
2. Run `npm run evaluate`.

Result: the skill hash changes from `440c84e4f761` to `c7cb76087f2d`, and back angle flips from ✓ to
✗ on every rep of the sample (56°) and the barbell video (57–58°), because both are now more than 15°
from 30°. In the running app the same edit takes effect on save. An invalid edit (for example a page
number of 40) stops the build with the file and the field named.

## Limitations found

- **Hip landmark vs hip crease.** The document judges depth by the hip crease; the pose model marks
  the hip joint. The kneecap side has an allowance and an in-between "too close to call" band, but the
  hip side does not.
- **Hidden shoulder.** On the barbell video the plate covers the shoulder, yet the model reports it as
  visible with high confidence. Back angle there rests on a point the model can't actually see.
- **Bar tap accuracy.** See Repeatability. An automatic snap to the bar end would remove most of the
  error.
- **Angled camera not detected.** The sample is filmed at a slight angle and the angled-view check did
  not fire. Angles and forward-back distances on that video are slightly distorted.
- **Lift type.** The skill is for the low-bar back squat. Goblet, front and bodyweight squats are
  judged against the same 45° back angle, which they are not meant to meet. The AI wording doesn't
  reliably add that caveat (see AI wording).
- **AI wording falls back often on the free tier.** There is no retry when Google is busy.
- **Small sample.** Three usable videos, one with a barbell. The app-set limits (bar drift, knee
  travel, pause length) were chosen from the document's wording, not fitted to data.

## Reproduce

```bash
npm ci
npm run evaluate        # engine on the saved tracks → docs/evidence/results.md
npm run dev             # full app at http://localhost:5173
```

The saved tracks in `evidence/tracks/` are joint and bar positions exported from the browser
pipeline, with no video. To make a new one, upload any video in the app.
