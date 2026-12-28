# Repository instructions

Artemis mission tracker static Vite/React site deployed to GitHub Pages (`artemis.realgar.ch`).

## Deployment & runtime constraints

- GitHub Pages deploys `dist/` from `main` via `.github/workflows/deploy-pages.yml`. Keep the workflow aligned with the Vite build and preserve root `CNAME`.
- The workflow copies `dist/index.html` to `dist/404.html` so client-side mission routes work on direct navigation.
- The former Azure Static Web Apps origin no longer serves the API; do not reintroduce `/api/artemis/*` runtime calls in the frontend.

## Build, checks & CI

- CI (`.github/workflows/validate.yml`) only runs `npm run build` on Node 24; Pages deploy runs no tests. Run checks locally before opening a PR (`npm run check` covers validation, ephemeris/calendar generation, dependency audit, `npx tsc --noEmit`, `npm test`, `npm run test:e2e`, and Pages artifact prep/verify).
- CI does not build the legacy `api/` package; check it locally with `cd api && npx tsc` (Node 22, matching the legacy SWA config).
- Node 24 (Active LTS) is used in CI/Pages, with `@types/node` 24 pinned and ignored for majors by Dependabot.
- Dependabot auto-merges minor and patch updates; major updates require manual review.

## Gotchas

- TypeScript 7 (native Go compiler) does not auto-include all `@types/*` packages and ships no `tsserver.js`. Keep `"types": ["node"]` in both `tsconfig.json` files.
- Flown mission replays use NASA/JSC OEM spacecraft vectors and time-matched JPL Horizons Moon vectors (`data/sources/`). Run `npm run prepare:ephemeris` to rebuild the checked-in dataset; only run `npm run fetch:ephemeris` when deliberately refreshing Moon input, then inspect hashes and reference checks.
