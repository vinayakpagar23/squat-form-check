# Squat Coach: Implementation Plan

A web app that takes a side-view video of barbell squats, tracks the lifter and the bar, splits the set into reps and judges each rep against the reference document. Each finding cites the page it comes from.

This plan covers decisions, stack, conventions, data model, security, hosting and the phased work. Nothing gets coded until the phase before it is reviewed.

---

## 1. Decisions

| #   | Decision                     | Choice                                                                          | Why                                                                                                       |
| --- | ---------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| D1  | Platform                     | Mobile-first web app, installable as a PWA                                      | Reviewers open a link and that's it. Native store accounts cost money.                                    |
| D2  | Where pose detection runs    | In the browser (MediaPipe Pose Landmarker in Web Workers)                       | Free servers can't process video reliably. Also the video never leaves the device.                        |
| D3  | Who makes the pass/fail call | Deterministic code in `squat-engine`, run on the server                         | Testable and repeatable. The model only writes the wording.                                               |
| D4  | Role of the AI agent         | Turns verdicts and measurements into coaching text, using only the skill        | Its output is checked with zod. If it fails or is unavailable, the feedback is built from the skill text. |
| D5  | UI kit                       | Tailwind CSS + shadcn/ui                                                        | antd looks like an admin panel. This is a consumer app.                                                   |
| D6  | Login                        | None. Results are reached by a private link, and the owner gets a delete token. | Less friction for reviewers                                                                               |
| D7  | Retention                    | Results kept 30 days. The video is never stored.                                | Privacy, and stays inside the free database size                                                          |
| D8  | Hosting                      | Vercel Hobby (web + API, same origin), Neon (Postgres), GitHub Actions          | All free with no card (see section 8)                                                                     |
| D9  | Query style                  | Model-based Sequelize only. No raw SQL outside `database/`.                     | Same as RMS, and lint enforces it                                                                         |
| D10 | Writes                       | Every write runs in a transaction. State changes lock the row.                  | No half-written analyses, no double finishes                                                              |

D5–D7 are defaults. Change them before Phase 0 if needed.

---

## 2. Tech stack

**Frontend (`apps/frontend`)**

- React, TypeScript, Vite
- Tailwind CSS, shadcn/ui, lucide-react icons
- TanStack Query (API calls and polling), React Router, zod
- vite-plugin-pwa
- `@mediapipe/tasks-vision` (Pose Landmarker). The wasm and model files are served from our own origin, not a CDN.
- Canvas 2D overlays drawn in sync through `requestVideoFrameCallback`
- Vitest, Testing Library, Playwright

**Backend (`apps/backend`)**

- Node LTS, Express, TypeScript, with the same module layout as rms-backend
- Sequelize + sequelize-typescript, `pg`, Umzug migrations
- zod (requests, env and AI output)
- helmet, express-rate-limit with a Postgres-backed store. hpp is left out: it silently does nothing on Express 5, where `req.query` is read-only. Strict zod query schemas cover parameter pollution instead.
- winston logger with JSON output to stdout, and a correlation id through AsyncLocalStorage (as in RMS)
- `@google/genai` for Gemini, behind a provider interface
- Vitest, supertest

**Shared packages**

- `packages/squat-skill`: the rules as YAML + JSON Schema, SKILL.md and a validation script
- `packages/squat-engine`: pure TypeScript for geometry, rep detection, metrics and rule checks. No I/O.
- `packages/shared`: zod schemas, enums, limits and the status map. The single source for web and API.

**Tooling**

- npm workspaces
- ESLint 10 (flat config), Prettier, commitlint (conventional), simple-git-hooks, lint-staged
- GitHub Actions: CI, migrations and the cleanup schedule
- Dependabot, gitleaks, and CodeQL through GitHub's default setup (no workflow file)

---

## 3. Repository layout

```
squat-coach/
├── apps/
│   ├── frontend/
│   │   ├── public/mediapipe/            # self-hosted wasm + pose model
│   │   └── src/
│   │       ├── config/                  # env access (only place that reads import.meta.env)
│   │       ├── lib/api/                 # fetch client, zod-checked responses, error mapping
│   │       ├── lib/logger/              # no console in app code
│   │       ├── lib/query/               # query keys
│   │       ├── service/api/  service/hooks/
│   │       ├── components/common/  components/layout/  components/ui/ (shadcn)
│   │       ├── pages/
│   │       │   ├── upload/
│   │       │   ├── processing/
│   │       │   ├── results/
│   │       │   └── shared-result/       # opened from a private link, no video
│   │       └── vision/
│   │           ├── workers/             # pose.worker.ts, bar.worker.ts
│   │           ├── intake/              # file checks, codec probe
│   │           ├── pose/  bar/  smoothing/  quality/
│   │           ├── overlay/
│   │           └── export/              # annotated WebM download
│   └── backend/
│       ├── database/
│       │   ├── migrate.ts               # Umzug runner, scopes: master | app | audit
│       │   ├── lib/                     # storage, prompter, generator (ported from RMS)
│       │   ├── migrations/{master,app,audit}/
│       │   └── seeders/
│       ├── eslint-rules/                # local rules (section 4.3)
│       └── src/
│           ├── api/v1/
│           │   ├── analyses/            # routes, controller, service, repository, validator, types
│           │   ├── skill/
│           │   ├── internal/            # cleanup trigger, secret-protected
│           │   └── routes.ts
│           ├── api/health/
│           ├── services/coach-agent/    # prompt builder, providers/, output schema, fallback
│           ├── middleware/              # correlation, request-logger, security, rate-limit, validate-resource, error-handler, not-found
│           ├── models/{master,app,audit}/
│           ├── config/                  # env.ts (zod), db.config.ts, app.config.ts
│           ├── utils/                   # logger, custom-error, transaction helper, async-context
│           ├── app.ts                   # builds the Express app
│           ├── server.ts                # local listen
│           └── vercel.ts                # serverless entry, bundled by tsup
├── packages/
│   ├── squat-skill/  squat-engine/  shared/
├── docs/
│   ├── ARCHITECTURE.md  DECISIONS.md  LIMITATIONS.md  EVALUATION.md  SECURITY.md  PRIVACY.md
├── .github/
│   ├── workflows/  ci.yml  migrate.yml  cleanup.yml
│   └── dependabot.yml
├── eslint.config.mjs  tsconfig.base.json  .prettierrc  .commitlintrc.json  .simple-git-hooks.js
├── api/index.js                 # Vercel function entry, re-exports the bundled API
├── vercel.json                  # build, rewrites, security headers for the web app
├── package.json  README.md       # env example lives next to the app that reads it (apps/backend/.env.example)
```

---

## 4. Code rules

### 4.1 General

- **DRY:** a check used in two places goes into one helper or one constant. Limits, enums, status changes and error codes live in `packages/shared` and both apps import them.
- **Env:** read only in `config/env.ts`. It is parsed with zod at startup, and the app refuses to boot on a bad value.
- **Logging:** only through the logger, never `console`. Every log line is JSON with a level, message, correlation id and context. Secrets, tokens and full payloads never go into logs.
- **Errors:** all thrown errors are `AppError` subclasses (validation, not found, conflict, rate limited, upstream). One error handler maps them to `{ error: { code, message, requestId } }`. Stack traces never reach the client in production.
- **Comments:** few, short and plain, written the way a teammate would. Explain why, not what. No banner or section comments, no docstring on every function, no emojis.
- **Commits:** conventional commits, short subject, no attribution lines.
- **Tests:** engine and skill logic must have unit tests before their phase is done. Every API module has supertest coverage.

### 4.2 TypeScript

- `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noImplicitOverride`
- `consistent-type-imports`. Type aliases are prefixed `T`, interfaces are PascalCase (as in RMS).

### 4.3 ESLint

**Kept from RMS**

- js recommended, typescript-eslint, prettier, unused-imports
- `no-explicit-any`: error
- `consistent-type-imports`: error
- naming convention for types and interfaces
- unused vars allowed only with a `_` prefix

**Added for production**

| Area       | Rules                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Logging    | `no-console`: error everywhere (not a warning)                                                                                                                                                         |
| Async      | `no-floating-promises`, `no-misused-promises`, `await-thenable`, `require-await`, `return-await` (in try-catch)                                                                                        |
| Safety     | `no-non-null-assertion`, `switch-exhaustiveness-check`, `eqeqeq`, `no-implicit-coercion`, `prefer-const`, `no-var`, `curly` (multi-line)                                                               |
| Boundaries | `explicit-module-boundary-types` on exported functions                                                                                                                                                 |
| Imports    | `import-x/no-cycle`, `import-x/no-extraneous-dependencies`, sorted imports, `no-restricted-imports` so `squat-engine` can't import express, sequelize, fs or the DOM, and apps can't import each other |
| Env        | `n/no-process-env` outside `config/`                                                                                                                                                                   |
| Security   | `eslint-plugin-security` (except `detect-object-injection`, which is too noisy), `no-eval`, `no-new-func`, and `no-restricted-syntax` banning `dangerouslySetInnerHTML`                                |
| React      | `react-hooks` recommended (includes rules-of-hooks and exhaustive-deps), `react-refresh`, `jsx-a11y-x` recommended                                                                                     |

**Local rules (`apps/backend/eslint-rules/`)**

1. `sequelize-table-prefix`: ported from RMS. Table names must be snake_case and start with `mst_`, `tr_` or `audit_`.
2. `no-raw-query`: blocks `sequelize.query`, `QueryTypes` and `sequelize.literal` under `src/`. `database/` is exempt.
3. `repository-write-needs-transaction`: in `*.repository.ts`, every `create`, `update`, `destroy`, `upsert`, `bulkCreate`, `increment`, `decrement` and `save` must pass a `transaction` option.
4. `lock-needs-transaction`: any query that uses `lock` must also pass `transaction`.

**Where they run:** pre-commit (lint-staged runs eslint and prettier on staged files), pre-push (type-check), and CI on every PR.

### 4.4 API module shape (as in RMS)

- `*.routes.ts`: routes, middleware and the validator
- `*.validator.ts`: zod schemas for params, query and body. Strict: unknown keys are rejected.
- `*.controller.ts`: maps HTTP to the service. No business logic.
- `*.service.ts`: business rules. Opens the transaction.
- `*.repository.ts`: model calls only. Takes the transaction as a parameter.
- `*.types.ts`

---

## 5. Data model

All tables use model-based access and the prefixes from 4.3. Enums are Postgres enums in `master`.

**master**

- `mst_skill_version`: version, content hash, published at. A report always points to the skill version that judged it.
- Enums:
  - `analysis_status`: created, assessed, feedback_generating, feedback_ready, failed
  - `verdict`: meets, does_not_meet, cannot_assess
  - `threshold_source`: document, app_tolerance, none
  - `point_quality`: measured, estimated, missing
  - `feedback_source`: agent, fallback

**app**

- `tr_analysis`
  - id (UUID v4, also the private link), status, skill_version_id
  - idempotency_key (unique), owner_token_hash
  - video_meta jsonb (duration, fps, size, side used, with no file and no name)
  - quality_flags jsonb, summary jsonb
  - track jsonb (smoothed points and bar path, for the shared view)
  - feedback_attempt_id, feedback_source, expires_at, timestamps
- `tr_analysis_rep`
  - analysis_id, rep_index (unique per analysis)
  - start, bottom and end (frame + ms)
  - metrics jsonb, point quality summary
- `tr_analysis_finding`
  - analysis_id, rep_id (null for findings about the whole set)
  - rule_id, source_ref_page, source_section (NOT NULL)
  - verdict, measurement value and unit, threshold_source
  - explanation, action, uncertainty, frame ref
- `tr_rate_limit`: key, window start, count (unique on key + window)

**audit**

- `audit_analysis_status_history`: analysis_id, from, to, reason, at. Written in the same transaction as every status change.

**Constraints:** foreign keys with cascade delete from analysis, a check that `cannot_assess` findings carry a reason, and indexes on `expires_at` and `status`.

---

## 6. Transactions and locking

- **One helper:** `withTransaction(fn)` in `utils/`. Services use it. Repositories receive the transaction and never open their own.
- **Saving a new analysis** is one transaction: the analysis, reps, findings and the first status history row. All of it is saved or none of it.
- **Idempotency:** `POST /analyses` needs an `Idempotency-Key` header. A unique constraint on the key plus a lookup inside the transaction means a retried request returns the first result.
- **Status changes:** lock the row (`lock: UPDATE`), check the move against the single transition map in `shared`, update it, write history, commit.
- **AI feedback without holding a lock:**
  1. Transaction 1 locks the row, moves it to `feedback_generating`, saves a new attempt id and commits.
  2. The AI call runs outside any transaction, with its own timeout.
  3. Transaction 2 locks the row again, checks the attempt id still matches, saves the feedback, moves to `feedback_ready` and commits.
  - If the AI fails, the fallback text is saved through the same transaction 2 path with `feedback_source = fallback`.
- **Cleanup:** selects expired rows with `lock: UPDATE` + `skipLocked`, deletes them in batches and logs the counts.
- **Rate limiting:** an upsert + increment on `tr_rate_limit` inside a transaction. A row lock makes concurrent requests from one IP count correctly.
- **Lock order:** analysis first, then reps, then findings. This is the same everywhere, so there are no deadlocks.
- **Timeouts:** `lock_timeout` and `statement_timeout` are set per transaction, so a stuck lock fails fast with a `CONFLICT` error.
- **Isolation:** Read Committed plus explicit row locks. Serializable isn't needed.
- **Database roles:**
  - `app_rw` (used by the API): DML only, no DDL.
  - `app_migrator` (used only by the migration workflow): owns the schema.

---

## 7. Security

**Transport and headers**

- HTTPS only (Vercel), HSTS
- helmet with a strict CSP:
  - `default-src 'self'`
  - `script-src 'self' 'wasm-unsafe-eval'`
  - `worker-src 'self' blob:`
  - `img-src 'self' blob: data:`
  - `media-src 'self' blob:`
  - `connect-src 'self'`
- `Referrer-Policy: no-referrer`, so private links don't leak through the Referer header
- `X-Robots-Tag: noindex` on result pages, `X-Content-Type-Options`, `frame-ancestors 'none'`

**Origin and CORS:** web and API share one origin, so CORS stays closed.

**Input**

- zod on every request, strict schemas
- JSON body limit of 1 MB
- Range checks: points must be inside 0–1 and the frame count is capped. Arrays have maximum lengths.

**Access**

- Analysis ids are random UUIDs.
- Delete needs the owner token. It is returned once, kept in the browser's localStorage, and only its SHA-256 hash is stored.
- The internal cleanup endpoint needs a secret header, compared in constant time.

**Rate limits**

- Per IP on all routes
- Tighter on creating analyses and generating feedback
- A per-IP daily cap on AI calls, which protects the free quota

**AI safety**

- No user free text ever reaches the model, only numbers, rule ids and the skill text.
- The output must parse against the zod schema and may only reference rule ids from the input. Anything else is dropped, and the fallback text is used.
- React escapes all output, and `dangerouslySetInnerHTML` is banned by lint.

**Secrets**

- Only in Vercel and GitHub encrypted env vars
- `.env` is gitignored, with an `.env.example` documenting each variable
- gitleaks in CI

**Supply chain**

- `npm ci` with a lockfile
- `npm audit --audit-level=high` in CI
- Dependabot weekly
- CodeQL

**Privacy**

- The video never leaves the device, and no names or files are stored.
- 30-day retention, and a delete button.
- PRIVACY.md states what is sent to the AI provider (numbers and rule text only).

**Errors:** generic messages to the client. Details go to the logs with the request id.

---

## 8. Free hosting (no card anywhere)

| Need                             | Service                                 | Free limits / notes                                                                                                                                                                                                                                                                  |
| -------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web + API                        | Vercel Hobby                            | No card. The API runs as a serverless function from `vercel.ts`. Hobby is for non-commercial use, which fits an assignment. The `*.vercel.app` subdomain means no domain to buy.                                                                                                     |
| Postgres                         | Neon Free                               | No card. 1 GB per project, 100 CU-hours per project per month. Sleeps after about 5 minutes idle and wakes in a few hundred ms. Branches for testing migrations. The API uses the pooled connection string with a pool of 1 per function instance. Migrations use the direct string. |
| AI                               | Google AI Studio key (Gemini free tier) | Never link a billing account. Free limits aren't published as a fixed table, so check AI Studio. Free-tier inputs may be used by Google, which is why we send only numbers and rule text.                                                                                            |
| CI, migrations, cleanup schedule | GitHub Actions                          | Free on public repos. 2,000 minutes a month on private ones.                                                                                                                                                                                                                         |
| Security scanning                | Dependabot, CodeQL, gitleaks            | Free                                                                                                                                                                                                                                                                                 |
| Error tracking (optional)        | Sentry free Developer plan              | Skip it if signup asks for a card                                                                                                                                                                                                                                                    |

**Dropped:**

- **Render:** recent reports of card verification.
- **Render Postgres:** expires after 30 days.
- **Supabase:** pauses after 7 days idle.
- **Hugging Face Spaces:** free CPU access unclear since mid-2026.

**Serverless consequences, handled in the design:**

- No in-memory state, so the rate limit lives in Postgres.
- No local files.
- No node-cron, so cleanup runs from a GitHub Actions schedule calling the internal endpoint.
- Logs go to stdout and appear in Vercel's log view.

---

## 9. API

| Method | Path                            | Notes                                                                                                                                                    |
| ------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/health`                   | DB ping, skill version                                                                                                                                   |
| GET    | `/api/v1/skill`                 | Current skill version and rules for the UI. Cacheable.                                                                                                   |
| POST   | `/api/v1/analyses`              | Needs the `Idempotency-Key` header. Body is the track payload. Runs the engine, saves everything in one transaction, returns the id and the owner token. |
| POST   | `/api/v1/analyses/:id/feedback` | Runs the agent with the two-step locking flow. Idempotent.                                                                                               |
| GET    | `/api/v1/analyses/:id`          | Report, reps, findings, track                                                                                                                            |
| DELETE | `/api/v1/analyses/:id`          | Needs the owner token header                                                                                                                             |
| POST   | `/api/v1/internal/cleanup`      | Secret header. Called by GitHub Actions.                                                                                                                 |

---

## 10. Phases

Each phase ends with a review. The next one starts after approval.

### Phase 0: Foundation

1. Read the PDF and map reference pages 1–35 to PDF pages 4–38.
2. Collect the common sample video plus 2–3 internet side-view videos. Include one with poor framing and one with something blocking the view.
3. Set up the npm workspace skeleton, `tsconfig.base.json` and path aliases.
4. Set up ESLint with every rule in 4.3, including the four local rules, each with its own small test.
5. Set up Prettier, commitlint, simple-git-hooks and lint-staged.
6. Shared logger and error classes for the API, and the logger wrapper for the web app.
7. `config/env.ts` with zod for both apps, and `.env.example`.
8. CI workflow: install, lint, type-check, test, skill validation, npm audit, gitleaks. Add Dependabot, and turn on CodeQL default setup under Settings → Code security.
9. Create the Vercel project (from GitHub, no card), the Neon project with `main` and `dev` branches and both database roles, and the AI Studio key.
10. A hello-world deploy: the web page and `/api/health` both live on Vercel.

**Done when:** a commit with `console.log`, `any` or a raw query fails the hook and CI, and the health endpoint is live.

### Phase 1: Skill from the document

1. Write the rule schema: id, title, source (ref page, PDF page, section), side-view status + reason, metric, phase of the rep, criterion type, threshold value + quote, `app_tolerance` (always labelled), and feedback text for meets, does-not-meet and the cue.
2. Use AI to draft the rules section by section from the PDF.
3. Check every rule against its page by hand, and keep notes on what was changed.
4. Classify each rule as assessable, partly assessable or not assessable from a side view, with a reason.
5. Write SKILL.md: how the agent must use the rules, how it cites them, that it never invents thresholds, and what to say when the document or the video doesn't give enough information.
6. Validation script (run in CI): schema, unique ids, valid page ranges, every threshold either quoted or labelled as app tolerance, metric names known to the engine.
7. CHANGELOG and version stamping. A seeder writes `mst_skill_version` with the content hash.

**Done when:** validation passes, and a coverage table (rule → page → side-view status) is in `docs/EVALUATION.md`.

### Phase 2: Video intake and tracking (browser)

1. File checks: type, codec probe (catches HEVC with a how-to-fix message), size ≤ 200 MB, length ≤ 60 s, minimum resolution. Limits live in `shared`.
2. Frame loop with `requestVideoFrameCallback`, progress shown as frame X of N, and cancel.
3. Pose worker: Pose Landmarker in VIDEO mode, keeping shoulder, hip, knee, ankle, heel, toe, ear and wrist.
4. Pick the side facing the camera by average visibility.
5. Label each point measured, estimated (short gap filled or low confidence) or missing (long gap).
6. Smoothing with a One-Euro filter that never bridges long gaps.
7. Bar worker:
   - automatic search near the wrists
   - template tracking of the bar end
   - if that fails, the user taps the bar end once
   - if tracking is lost, fall back to the wrist midpoint labelled as estimated
8. Quality checks: no person, wrong angle, body cut off at the edge, too much camera motion, too little visible. Each gives a plain-language message.
9. Build the payload: a compact track, video meta and quality flags. Validated with the `shared` schema before sending.

**Done when:** the sample video produces a valid payload, and the bad-input videos produce clear messages instead of a payload with made-up points.

### Phase 3: Squat engine

1. Geometry: knee, hip, torso and shin angles, and hip-to-knee depth relation, using the image's vertical axis.
2. Rep detection from the hip's vertical path with hysteresis: start, bottom, end, and partial reps flagged.
3. Per-rep metrics: only those the skill's rules need.
4. One evaluator per metric type, driven by the rule YAML. Returns verdict, measurement, threshold source and reason.
5. Confidence: if a rule's key points at the frame that matters are estimated beyond the limit, or missing, the verdict is `cannot_assess` with the reason.
6. Whole-set summary: rep count, verdict totals, the top items to work on.
7. Unit tests on synthetic tracks and snapshot tests on the sample video track.

**Done when:** tests pass, and the rep count on the sample video matches a manual count.

### Phase 4: API, database and agent

1. Port the migration runner from RMS: Umzug, scopes, enriched storage table, prompt and generator.
2. First migrations: `master` enums and skill version, the `app` tables, the `audit` history, constraints, indexes, and grants for both roles.
3. Models and associations (sequelize-typescript).
4. Transaction helper, repositories with a required transaction, and the status transition map in `shared`.
5. Analyses module: create (idempotent, one transaction), get, delete (owner token).
6. Coach agent:
   - provider interface with Gemini
   - prompt built from SKILL.md and the findings
   - zod output check that only allows known rule ids
   - timeout
   - fallback text built from the skill
7. Feedback endpoint with the two-step locking flow.
8. Middleware: correlation id, request logger, helmet/CSP, body limit, Postgres rate limiter, validator, not-found, error handler.
9. Internal cleanup endpoint and the GitHub Actions schedule.
10. Skill endpoint and health endpoint.
11. Tests (supertest): validation errors, idempotent retry, two parallel feedback requests, expired cleanup, delete without a token, rate limit.

**Done when:** all tests pass against a Neon dev branch, every migration goes up and down cleanly in CI, and lint shows no raw queries.

### Phase 5: Consumer UI

1. Upload page: drop zone, gallery or camera on phones, supported formats and limits, recording tips with good and bad framing examples.
2. Processing page:
   - named steps: checking video, tracking body, tracking bar, finding reps, assessing, writing feedback
   - progress for each step
   - errors with a plain message and a next step
   - retry
3. Results summary: overall verdict, reps found, top 2–3 things to work on, skill version.
4. Video player with overlays:
   - skeleton, joint angles, bar path, rep and bottom markers
   - solid lines for measured points, dashed for estimated, gaps left blank
   - a legend explaining them
5. Rep timeline: tapping a rep or a finding jumps the video to that frame.
6. Finding cards: rep, rule, cited page and section, verdict badge, timestamp, measurement, explanation, what to do next, uncertainty, and a note when the threshold is an app tolerance.
7. "Can't be checked from the side" section, from the skill.
8. Download of the annotated video.
9. Shared-link view: report, charts from the track, and a note that the video stays on the original device.
10. Delete button, and a privacy note.
11. Mobile layout, PWA install, loading and empty states.

**Done when:** a new user goes from upload to feedback on a phone and a laptop without help.

### Phase 6: Quality and evaluation

1. Run the sample video and the internet videos, and record rep counts, verdicts and screenshots in `EVALUATION.md`.
2. Bad cases: front view, cropped body, someone blocking the view, shaky phone, no barbell. Each should give an honest message or `cannot_assess`.
3. Playwright end-to-end test of the full flow on a fresh video.
4. Concurrency tests: two finishes at once, a retried upload, cleanup racing a read.
5. Speed check on a mid-range phone, then tune frame skipping if needed.
6. Accessibility pass: contrast, keyboard use, labels, a text legend for colour meaning.
7. Security pass: headers checked against the deployed site, `npm audit` clean, no secrets in the bundle.

**Done when:** EVALUATION.md is filled in and every known gap is listed in LIMITATIONS.md.

### Phase 7: Release and docs

1. Production env vars in Vercel and GitHub, and the migration workflow run against Neon `main`.
2. README: what it does, the live link, local setup, how to deploy, how to update the skill.
3. ARCHITECTURE.md and DECISIONS.md (the decisions in section 1, with reasons).
4. LIMITATIONS.md:
   - the bar tap is manual when automatic detection fails
   - the rules were AI-drafted and checked by hand
   - rules that can't be judged from the side
   - phone speed
5. "How I used AI" section: what AI did, what I checked, and where I overruled it, with examples.
6. SECURITY.md and PRIVACY.md.
7. Final run on a newly uploaded video on the live site.

---

## 11. What is mocked or manual

- **Bar tap:** the user taps the bar end only when automatic detection fails. The UI says so.
- **Skill rules:** drafted with AI from the PDF, checked by hand against every page.
- **Nothing in the analysis flow is pre-computed.** Every result comes from the uploaded video.

---

## 12. Risks

| Risk                                                                                      | Plan                                                                                                                                                        |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gemini free-tier limits change, or the quota runs out                                     | Fallback text from the skill. Reports show which source wrote the feedback.                                                                                 |
| Gemini terms require paid use for apps offered to users in the EEA, Switzerland or the UK | Provider is set through env. If reviewers are there, switch the agent off (the fallback is complete) or use another free provider after checking its terms. |
| HEVC videos from iPhones in Chrome                                                        | Codec probe and a clear message on how to fix it                                                                                                            |
| Slow pose detection on older phones                                                       | Frame skipping, progress with a time estimate, recording tips                                                                                               |
| Weak bar tracking                                                                         | Wrist fallback labelled as estimated, manual tap, `cannot_assess` for bar-path rules when tracking is poor                                                  |
| Neon 1 GB cap                                                                             | 30-day retention, compact track format, row counts tracked in logs                                                                                          |
| Vercel Hobby is non-commercial only                                                       | Fine for the assignment. A paid plan would be needed only for commercial use.                                                                               |
