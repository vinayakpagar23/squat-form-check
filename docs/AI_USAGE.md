# How I used AI

I used an AI coding assistant in my editor to move faster on implementation, and Gemini inside
the app to word the feedback. I owned the scope, the architecture and the product decisions, reviewed
every change before it reached `main`, and verified the results on real videos.

## How I worked

- **Plan before code.** I broke the brief into phases with explicit decisions and risks before
  building anything, and kept the scope tight: no database (the brief doesn't need one), tracking in
  the browser (private and free), and verdicts decided in code rather than by a model.
- **One branch and pull request per phase.** Nothing reached `main` without my review. For the later
  phases I reviewed the running app before anything was committed.
- **Design decisions first.** For larger changes (report layout, dark mode, animation, error
  handling) I compared the options and their trade-offs before any code was written, then chose.
- **Evidence over test counts.** Every phase was checked against the real app in a browser: uploads,
  bar taps, screenshots of each step, accessibility and Lighthouse runs. I judged the screenshots and
  the overlays, not just green tests.

## Where AI helped, and how I verified it

| Where I used AI                                         | How I verified it                                                                                              |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Extracting the 19 rules from reference pages 1–35       | Each rule's quote checked against its page; I decided which numbers are the document's and which are the app's |
| Implementing tracking, the squat engine, the API and UI | Overlays checked on every rep's bottom frame; rep counts checked against each video                            |
| Writing tests and a browser test harness                | Tests reviewed for what they actually prove; gaps found in real use were turned into new tests                 |
| The Gemini prompt, response schema and fallback         | Gemini's wording read on three videos: verdicts unchanged, pages cited, app numbers labelled as the app's      |
| UI polish, SEO, dark mode, animations                   | Reviewed in the browser; I pushed for the clickable states, clearer errors and a code structure review         |

I designed the system so that a wrong AI answer can't produce a wrong result: the engine decides every
verdict, every number in a rule is tagged `document` or `app` and a test enforces the list, and
Gemini's output is discarded unless it covers exactly the findings the engine produced.

## The mistake that mattered most

**Every video after the first one failed.** While testing the finished UI, I uploaded several videos
in a row and got "Tracking stopped unexpectedly" on most of them, but not all. It looked random.

I reproduced it by running videos back to back in one page with an automated browser: the first
worked, the second and third failed. The console had the real error, _"Packet timestamp mismatch …
expected 8800001 but received 1000000"_. MediaPipe's video mode needs frame times that only ever
increase while the model is loaded. The model was loaded once and shared, which was right, but the
frame clock restarted at zero for each new video. MediaPipe rejected the second video and then stayed
broken, so even "Try again" failed.

Why it slipped through: every automated check, including the evidence runs, used a fresh page per
video. The unit tests covered the tracking logic, not two clips sharing one model. Real use found it,
which is why I test the app the way a user would, not only through tests.

The fix keeps one clock for as long as the model lives, never lets time step back (even when a
cancelled run overlaps a new one), and discards the model after any error so a retry starts clean.
Three tests now cover it. Four videos back to back pass locally, and three in a row on the live site.

## Other mistakes caught along the way

- **An incomplete citation.** Checking each rule's quote against its page showed the knee rule's
  advice ("knees far forward shift the work to the quads") comes from reference page 17, but the rule
  only cited page 22. Fixed.
- **A security package that did nothing.** `hpp` (protection against repeated query parameters)
  doesn't work on Express 5; a quick test showed it silently passed the input through. I removed it,
  since the zod request schemas already reject that input.
- **Rep detection fooled by real footage.** Synthetic tests passed, but on real videos:
  - a camera pan read as squats, fixed by measuring the hip against the ankle rather than the picture;
  - walking towards the camera counted as a rep, fixed by requiring a bent knee, a minimum duration
    and a return to standing;
  - two reps merged when the lifter didn't fully stand between them;
  - a back angle of 45.0000001° failed a 45° limit while the screen showed 45°, fixed by judging the
    same rounded number that is displayed.
- **A wrong number in a draft.** An early draft of the evaluation said hip drive failed on rep 1 of
  the sample. The generated results showed it sits exactly on the limit and passes. Corrected, and
  flagged as borderline.
- **Bar results depend on the tap.** Testing seven taps around the plate centre showed the
  bar-over-midfoot number moving by ±0.15 foot lengths and some taps losing the bar. That is now in
  the limitations, and the tap instructions were rewritten.
- **Misleading messages.** Every tracking failure said "use another browser", which was wrong for a
  dropped connection or a page left open across a deploy. The loading screen also quoted a 40 MB
  download; measured on the live site it is 12.4 MB. Both fixed.
