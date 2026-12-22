# squat-form-check

Upload a side-view video of barbell squats and get rep-by-rep feedback, checked against a coaching reference document. Body and bar tracking run in the browser, so the video never leaves your device.

Work in progress. The build plan and its current phase are in [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).

## Stack

- **Web:** React, Vite, Tailwind, TanStack Query (`apps/web`)
- **API:** Express 5 on Node 22, deployed as a Vercel function (`apps/api`)
- **Shared:** zod schemas, error codes and constants used by both apps (`packages/shared`)

## Running it locally

You need Node 22 (see `.nvmrc`).

```sh
npm install
cp apps/api/.env.example apps/api/.env   # optional, the defaults work
npm run dev                              # web on :5173, API on :4000
```

The web dev server proxies `/api` to the API, so both run on one origin, as they do in production.

## Scripts

| Command              | What it does                                                         |
| -------------------- | -------------------------------------------------------------------- |
| `npm run dev`        | API and web with reload                                              |
| `npm test`           | Every test in every workspace                                        |
| `npm run lint`       | ESLint, including the project's own rules in `apps/api/eslint-rules` |
| `npm run type-check` | `tsc` in each workspace                                              |
| `npm run build`      | Builds the web app and bundles the API                               |

Commits must follow [Conventional Commits](https://www.conventionalcommits.org). Git hooks lint staged files on commit and type-check on push.
