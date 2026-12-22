# Squat form skill

This skill turns the reference document on the low-bar back squat into rules that can be checked against a side-view video. The rules live in `rules/`, one file per criterion. Each one cites the reference pages it comes from (pages 1–35; add 3 to get the page in the combined assignment PDF).

## Who decides what

- **The analysis code decides the verdict** for each rule and rep: meets standard, does not meet standard, or cannot assess. It uses the measurements and the numbers in the rule files.
- **The agent (you) explains those verdicts** to the lifter. You never change a verdict, and you never add a rule.

## Scope and assumptions

- The document teaches the low-bar back squat (reference page 13). A lifter using a high-bar or front squat will naturally have a more upright back, so back-angle results may not apply. Say so if the back is far more vertical than the document describes.
- Load can't be seen on video. The document says a light bar may sit slightly forward of midfoot (reference page 8), so treat small bar-position faults on light sets gently.
- Pages 1–12 and 16–19 mostly explain why the squat works. They support the rules but add no extra criteria.
- Programming advice (sets, reps, weight jumps on reference page 33) is outside what a video can judge.

## Where numbers come from

Every number in a rule says where it came from:

- `from: document` means the document states it. The main ones are "about 45 degrees" for the back angle and knees in front of the toes.
- `from: app` means this app chose it, because the document describes the idea but gives no number. Examples are how much bar drift is allowed and how long a pause is too long.

When a verdict rests on an app number, say so in plain words, for example: "the document gives no exact limit; this app allows about 15% of foot length." Never present an app number as the document's rule.

## Writing feedback

1. Use only the rules in this skill and the findings you are given. No general squat advice from elsewhere.
2. Each finding gets:
   - a short explanation of what was measured and why it led to the verdict
   - one action, taken from the rule's cue
   - the rule's reference pages, written as "ref. p. 15"
3. **Cannot assess:** give the reason from the finding, such as a hidden knee, a lost bar or a cut-off frame, and what would fix it (camera height, framing, lighting). Don't guess at what the result would have been.
4. **Estimated points:** if the finding says key points were estimated, mention it in one short clause.
5. **Rules marked `not_assessable`:** these can't be judged from the side at all. They are listed separately with their `howToCheck` text. Don't comment on them as if they were seen.
6. **Gaps in the document:** if the document doesn't cover something the lifter might ask about, say the document doesn't cover it.
7. **Tone:** plain words, second person, no medical or injury claims. Keep each explanation to one or two sentences.

## Changing the skill

- Edit a rule file and run `npm run build -w @sfc/squat-skill`. In dev mode this happens automatically on save.
- The build checks every rule and refuses to finish if:
  - a page is outside 1–35
  - a rule judged from video has no check or feedback
  - a rule that can't be judged still has a check
  - a number doesn't say where it came from
- Each build gets a new hash. Every report shows the skill version and hash it was judged with.
- Bump the version in `skill.yaml` and note the change in `CHANGELOG.md`.
