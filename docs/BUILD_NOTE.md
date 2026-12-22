# Build note

## Architecture

```
Browser (React)                                   Vercel function (Express)
───────────────                                   ─────────────────────────
file check ─► bar tap ─► MediaPipe pose      ──►  POST /api/v1/assessments
                         + bar tracker            ├─ squat engine: reps, measurements,
                         (15 frames/s,            │  verdicts from the skill rules
                          video stays here)       └─ wording: Gemini, or the rule files
report ◄──────────────────────────────────────── verdicts + measurements + wording
```

One repo, npm workspaces, one origin in production:

| Part                    | Job                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| `apps/frontend`         | Upload checks, bar tap, pose and bar tracking, overlays, report                                            |
| `apps/backend`          | Validates the track, runs the engine, gets the wording, rate limits                                        |
| `packages/squat-engine` | Rep and bottom detection, measurements, verdicts. Pure functions, no I/O, so it runs anywhere and in tests |
| `packages/squat-skill`  | The document as 19 cited YAML rules plus `SKILL.md`, built and validated into `skill.json` and `RULES.md`  |
| `packages/shared`       | zod schemas for every message between browser and server, used as both types and validators                |

**Critical path for one video:**

1. The browser checks format, length, size and resolution before any work, and refuses with a reason.
2. The user taps the bar end on the first frame. A template tracker follows that patch frame to frame
   (normalised cross-correlation). Below a match score of 0.6 the bar counts as lost; from 0.6 to 0.8
   it is drawn as estimated, and above 0.8 as measured.
3. MediaPipe's pose model reads each frame at 15 frames/s by seeking, not playing, so a slow device
   skips nothing. Each joint is **measured** (visibility ≥ 0.7), **estimated** (0.4–0.7) or missing.
   Points outside the picture are dropped rather than trusted.
4. The track is checked for problems that make some rules unreadable: low detection, an angled camera,
   a cropped body, a moving camera (feet that drift), and no bar. Each one blocks only the rules it
   affects.
5. The engine finds reps from the hip's height relative to the ankle, which ignores camera pans. A
   rep needs a drop of at least 0.35 thigh lengths, a knee bent to 140° or less, at least 0.6 s, and
   a return to standing. A rep cut off by the end of the video is listed but not judged.
6. Each of the 8 side-view rules is measured at the right moment (the bottom, or across the rep),
   rounded, and compared with the rule's number. Results close to a limit, or resting on estimated
   points, are reported as such.
7. The wording is written by Gemini if a key is set, otherwise taken from the rule files. Either way
   the verdicts and numbers come from step 6.

## Model and tool choices

| Choice                                               | Why                                                                                                                                                                                                                     |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **MediaPipe Pose Landmarker (full), in the browser** | Free, runs on the user's device, and keeps the video private. Its 33 landmarks include everything needed: shoulder, hip, knee, ankle, heel and foot. Served from our own domain so the security policy can stay strict. |
| **Template tracking from one tap for the bar**       | No free model detects a barbell plate reliably. One tap gives a sure starting point, and the tracker reports when it loses the bar instead of guessing.                                                                 |
| **Rules as YAML, checked by code**                   | A reviewer can read and edit a rule, and an edit changes the result on the next run. Validation refuses a broken rule with the file and field named.                                                                    |
| **Gemini 3.5 Flash-Lite for wording only**           | Free tier, fast (6–10 s for a report), and forced JSON output. Verdicts stay in code, so the AI can't change a result or invent a rule; its output is discarded if it doesn't match the findings.                       |
| **Express on Vercel, React with Vite**               | Free hosting with no card, frontend and API on one origin, fast to build.                                                                                                                                               |
| **No database**                                      | The brief doesn't need saved results. The server is stateless: positions in, report out.                                                                                                                                |

## Time

**Actual time: _to be filled in by Vinayak_** (planned 4–6 hours).

| Phase                                 | Planned | Actual |
| ------------------------------------- | ------- | ------ |
| 0. Setup, tooling, CI, deploy         | —       |        |
| 1. Skill from the document            | 60 min  |        |
| 2. Tracking in the browser            | 90 min  |        |
| 3. Squat engine                       | 60 min  |        |
| 4. Assessment endpoint and AI wording | 45 min  |        |
| 5. Report UI                          | 60 min  |        |
| 6. Evidence                           | 30 min  |        |
| UI polish, bug fixes                  | —       |        |
| 7. Submission docs                    | 30 min  |        |

## Costs

**Build cost: $0.** Vercel Hobby, GitHub, Google AI Studio's free tier and open-source libraries, none
needing a card.

**Per video:**

| Item                 | Amount                                                                                          | Cost                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Tracking             | Runs on the user's device                                                                       | $0                                                                                                       |
| First-visit download | 12.4 MB, measured on the live site (pose model 8.5 MB, engine 3.6 MB, compressed); cached after | $0 within Vercel Hobby's 100 GB/month, about 8,000 first visits                                          |
| Assessment request   | One serverless call: 1–2 s with rule wording, 4–10 s with Gemini                                | $0 on Hobby                                                                                              |
| Wording (Gemini)     | About 4,000–6,000 input and 1,500–4,000 output tokens, depending on the number of reps          | $0 on the free tier; about **$0.005–0.012** at paid Flash-Lite prices ($0.30 / $2.50 per million tokens) |

The free Gemini tier has per-minute and per-day limits, and Google sometimes answers "busy". When
that happens the app falls back to the rule wording, so a report always arrives. In three quick calls
to the live site, one got AI wording and two fell back; there is no retry yet.

## Trade-offs

- **Browser tracking instead of a server.** Private, free and scalable, but speed depends on the
  user's device, and a weak phone is slow. A server fallback is the obvious next step.
- **A manual bar tap instead of automatic detection.** Reliable to start, but the bar-over-midfoot
  number moves by up to ±0.15 foot lengths with where you tap (see the
  [evaluation](EVALUATION.md#repeatability)). The verdict didn't flip in testing.
- **Verdicts in code, wording by AI.** Results are repeatable and testable, and the AI can't make
  things up. The cost is that the AI can't notice anything the rules don't measure.
- **App-set numbers where the document gives none.** For example, how much bar drift counts as
  "over midfoot". Each one is marked `from: app` with a reason, shown to the user as "set by this
  app", and can be changed in one file.
- **"Cannot assess" over a guess.** Six checks on the common sample and 23 on the difficult video are
  "cannot assess". That is less impressive on screen but honest.

## Known limitations

- **Hip joint, not hip crease.** The document judges depth at the hip crease; the pose model marks
  the hip joint. Depths near parallel are reported as too close to call, but the bias remains.
- **Hidden points can look visible.** On the barbell video the plate hides the shoulder, yet the
  model reports it with high confidence. Back angle there rests on a point the model can't see.
- **An angled camera isn't always caught.** The common sample is filmed slightly off side-on and the
  check didn't fire.
- **One lift.** The document teaches the low-bar back squat. Goblet, front and bodyweight squats are
  judged against the same 45° back angle. The skill tells the AI to mention this, and in testing it
  didn't always.
- **Small test set.** Three usable videos, one with a barbell. The app-set limits come from the
  document's wording, not from data.
- **Rate limits are per server instance.** Fine for a demo; a shared store is needed at scale.
- **Results aren't saved.** Closing the tab loses the report; "Save as PDF" is the way to keep it.

## Next steps (not built)

1. Snap the bar tap to the bar end automatically, then replace the tap with a trained plate detector.
2. A pose model better suited to side views, or a second pass on the frames around each bottom.
3. Server-side tracking as a fallback for weak phones.
4. Saved reports with shareable links, with retention and deletion, and accounts.
5. More test videos with hand-labelled bottoms, to set the app's own limits from data.
