# Squat Form Check

Upload a side-view video of your barbell squats and get rep-by-rep feedback, checked against a
coaching reference document. Every finding points to the rep, the moment in your video, the
measurement and the page of the document it comes from.

**Live app:** https://squat-form-check.vercel.app (no sign-up; works best in Chrome, Edge or Safari
on a computer)

![Report summary](docs/screens/report-summary.jpg)

![Rule grid and annotated video](docs/screens/report-evidence.jpg)

## What it does

1. **Upload** an MP4, MOV or WebM, 2–60 seconds, up to 200 MB, at least 360p. The app checks the file
   before doing anything and explains what is wrong if it can't use it.
2. **Mark the bar.** Tap the end of the bar once on the first frame, or skip if there is no barbell.
   This is the one manual step.
3. **Analyse.** Pose and bar tracking run in the browser, frame by frame. The video never leaves
   the device; only joint and bar positions are sent to the server.
4. **Report.** A summary, what to work on first, a rule-by-rep grid, and a finding for every rule on
   every rep: verdict, timestamp and frame, measurement, the standard it was judged against, the
   source pages, and what to do. The annotated video is linked to every finding.

Each verdict is one of **meets standard**, **does not meet standard** or **cannot assess**. When the
video can't show something (no bar, camera moving, joint hidden, too close to call), the app says
"cannot assess" and why, instead of guessing.

<img src="docs/screens/phone-dark-finding.jpg" alt="A finding on a phone, dark mode" width="300">

## Use it on a phone

- **Android:** download the app from
  [squat-form-check.vercel.app/squat-form-check.apk](https://squat-form-check.vercel.app/squat-form-check.apk).
  It isn't from the Play Store, so Android asks you to allow installs from Chrome, and Play Protect may
  ask you to confirm. The app opens the live site full-screen, so it updates with every deploy.
- **iPhone:** open the site in Safari, tap Share, then **Add to Home Screen**.

Tracking runs on the phone itself, so it is slower than on a laptop, especially on older phones.

## The skill

The reference document is turned into 19 rules in [`packages/squat-skill`](packages/squat-skill):
one YAML file per criterion, each citing its reference pages and section and quoting the document.

- **8 rules are judged from a side view:** depth, bar over midfoot, vertical bar path, back angle,
  knee position, hips leading out of the bottom, no pause, heels down.
- **11 are not,** each with the reason and how to check it another way (stance width, toe angle,
  knees out, grip, breath and others).
- **Every number says where it came from.** `from: document` when the document states it (about 45°
  for the back angle, knees in front of the toes); `from: app` when the document describes the idea
  but gives no number. The report shows the difference to the user.

[`RULES.md`](packages/squat-skill/RULES.md) is the one-page overview. Editing a rule file changes the
assessment on the next run; see [changing a rule](docs/EVALUATION.md#changing-a-rule).

## How it works

```mermaid
flowchart LR
  A[Video file] -->|stays on device| B[Browser: MediaPipe pose + bar tracker]
  B -->|joint and bar positions| C[Backend: squat engine]
  S[Skill: 19 cited rules] --> C
  C -->|verdicts and measurements| D{Gemini key set?}
  D -->|yes| E[Gemini writes the wording]
  D -->|no, or it fails| F[Wording from the rule files]
  E --> G[Report]
  F --> G
```

The code decides every verdict. The AI only writes the explanations, and its output is thrown away
unless it covers exactly the findings the engine produced. Details are in the
[build note](docs/BUILD_NOTE.md).

## Documents

| Document                               | What's in it                                                               |
| -------------------------------------- | -------------------------------------------------------------------------- |
| [Build note](docs/BUILD_NOTE.md)       | Architecture, model and tool choices, time, costs, trade-offs, limitations |
| [How I used AI](docs/AI_USAGE.md)      | What was delegated, what was checked, and the mistakes caught              |
| [Evaluation](docs/EVALUATION.md)       | The common sample and a difficult video, checked by hand                   |
| [Rules](packages/squat-skill/RULES.md) | Every rule with its pages, side-view status and the source of each number  |

## Mocked or manual

- **Bar tap:** the user taps the bar end once. There is no automatic bar detection.
- **Skill rules:** extracted from the document with AI assistance, then checked against each page by hand.
- **Nothing else is mocked.** Every report comes from a fresh upload; no results are stored.

## Run it locally

Needs Node 22 (see `.nvmrc`).

```sh
npm install
cp apps/backend/.env.example apps/backend/.env   # optional; the defaults work
npm run dev                                      # app on http://localhost:5173, API on :4000
```

The frontend dev server proxies `/api` to the backend, so both run on one origin, as in production.

### Environment variables (backend)

None are required. Set them in `apps/backend/.env` locally, or in the Vercel project settings.

| Name                     | Default                    | Purpose                                                                                                                  |
| ------------------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `GEMINI_API_KEY`         | not set                    | Free key from [Google AI Studio](https://aistudio.google.com/apikey). Without it, the wording comes from the rule files. |
| `GEMINI_MODEL`           | `gemini-flash-lite-latest` | Model used for the wording                                                                                               |
| `GEMINI_TIMEOUT_MS`      | `20000`                    | Gives up on Gemini after this and uses the rule wording                                                                  |
| `TRUST_PROXY_HOPS`       | `0`                        | Set to `1` on Vercel so rate limits apply per visitor                                                                    |
| `ASSESSMENTS_PER_MINUTE` | `10`                       | Assessments allowed per visitor per minute                                                                               |
| `LOG_LEVEL`              | `info`                     | `error`, `warn`, `info` or `debug`                                                                                       |

### Scripts

| Command              | What it does                                                                    |
| -------------------- | ------------------------------------------------------------------------------- |
| `npm run dev`        | Skill watcher, backend and frontend with reload                                 |
| `npm test`           | Every test in every workspace                                                   |
| `npm run lint`       | ESLint across the repo                                                          |
| `npm run type-check` | `tsc` in each workspace                                                         |
| `npm run evaluate`   | Runs the engine on the saved evidence tracks, writes `docs/evidence/results.md` |
| `npm run build`      | Builds the skill, frontend and backend                                          |

## Repository layout

```
apps/frontend          React app: upload, in-browser tracking, report
apps/backend           Express API: assessment and skill endpoints, AI wording
packages/squat-skill   The skill: rules/*.yaml, SKILL.md, generated RULES.md
packages/squat-engine  Rep detection and rule checks (pure TypeScript, no I/O)
packages/shared        zod schemas and types shared by both apps
docs/                  Build note, AI usage, evaluation and evidence
```

CI runs formatting, lint, type-check, tests, the build, `npm audit` and a secret scan on every pull
request. Commits follow [Conventional Commits](https://www.conventionalcommits.org).
