# Working notes archive (artemis-tracker)

Older `AGENTS.md` Working notes bullets moved here verbatim on 2026-12-21 to keep root `AGENTS.md` within the 24 KB (Antigravity) / 32 KiB (Codex) budgets.

- NOAA SWPC and NASA DSN are current Earth-context feeds. Public snapshots use schema version 1 and retain observation timestamps when a refresh fails; `public/data/status.json` records feed health. Never reuse current weather or DSN readings as historical mission data.

- `/compare`, event replays, charts, moment links, bookmarks, and exports use the shared UTC mission clock. The route-only 2D view avoids importing WebGL assets until 3D is requested.

- Offline mission packs are opt-in and managed by Cache Storage. The 3D model and textures are optional; external NASA media remains linked rather than cached or rehosted.

- `npm run dev` starts Vite. `npm run check` validates the catalog, regenerates the offline flight-data bundle and calendars, type-checks, runs unit tests, builds, and runs Playwright/axe browser checks. Install Chromium with `npx playwright install chromium` for local browser tests. The legacy `api/` directory is not part of the published runtime.

- Artemis II phase and event timestamps come from NASA post-flight records; the currently displayed date window and crew list were checked against NASA mission pages on 2026-09-27.

- 2026-09-27 — At the user's direction, the five-person newcomer study (#13) and two-week return-use pilot (#6) were removed from roadmap acceptance. Do not report study or pilot outcomes; see `docs/validation/manual-acceptance.md` for the recorded scope decision.

- 2026-09-27 — The pinned NASA OEM archives and JPL Horizons lunar responses in `data/sources/` are the source of truth for both flown paths. Run `npm run prepare:ephemeris` after changing those inputs; it deterministically rewrites the test-only combined fixture in `data/generated/` and the per-mission public bundles in `public/data/`. Do not reintroduce the previous unverified point arrays as measured telemetry.

- 2026-09-27 — Offline packs use schema v2 with app/data versions, SHA-256 checksums for every resource, post-cache verification, and a manifest written only after full completion. The service worker ignores partial caches; updates preserve the previous complete pack until the replacement is verified. The v1 timestamp-only IndexedDB history migrates to explicitly unattributed records; new records are source-tagged, mission-keyed replay values only.

- 2026-09-27 — `npm run check` is the PR release gate. `docs/validation/manual-acceptance.md` records the user-directed de-scope of participant, third-party calendar-client, screen-reader, browser-zoom, and physical-device checks; these are out of scope, not reported as passed.

- 2026-09-27 — Roadmap implementation merged in PRs #20–#31; GitHub validation and Pages deployment passed. PR #21 adds checkout to the deploy job so post-deploy verification can find its source script. NASA item-level media review is recorded in `docs/validation/manual-acceptance.md`; issue #19 is closed.

- Flight records use Earth-centered EME2000 and UTC; Moon states are interpolated by epoch and ignored across gaps over 30 minutes. NASA splashdown and flyby events may lie just outside OEM coverage and should remain readable while their positions/metrics stay unavailable.

- Live NOAA/DSN snapshots remain current Earth context. The generated same-origin data manifest is `public/data/status.json`; on deployment the workflow tries to restore the prior Pages snapshot before refreshing it.

- The Pages deployment for merge SHA `2803bd2` succeeded as workflow run `32529322946`; the custom domain root, live JSON snapshots, and direct crew route were checked afterward.

- Keep the test script as `node --import tsx --test` without a quoted shell glob: GitHub's Linux runner does not expand the Windows-oriented glob form.

- Mission comparisons accept independent `left` and `right` flown-mission IDs in the query string; profile selection, event/elapsed/UTC alignment, selected offset, and browser history are restored together. Keep samples separate by mission and preserve explicit nulls for missing coverage.

- 2026-09-27 — A flown-mission route with no explicit shared UTC time starts at the first covered NASA state-vector epoch, not liftoff when the OEM has no sample yet. This puts Orion in view immediately without inventing pre-coverage position; moment links retain their exact requested epoch, and the replay reset returns to first covered data.

- Replay acceleration is the magnitude of the finite-difference NASA velocity vector across covered OEM epochs, in km/s²; samples without a neighboring covered epoch remain null. It describes the ephemeris velocity change, not spacecraft thrust.

- 2D epoch playback and 3D mission-day playback use deterministic `src/lib/replayClock.ts` steps. When a tab becomes hidden, both control surfaces pause instead of integrating suspended wall time into an unexpected jump.

- Mission-event IDs are stable. If editorial data is corrected, append a dated field/old-value/new-value/reason/source entry to that event; the event validator requires the correction record and the UI exposes it.

- `npm run prepare:pages` creates the `404.html` SPA fallback and copies the root `CNAME` into `dist`; `npm run verify:pages` asserts those files and the application mount point before Pages uploads the artifact.

- The sticky metrics bar includes its trajectory provenance badge; a replay epoch must not be announced as an observation time. Keep the three-run mobile performance check isolated from concurrent browser and axe tests so its CPU/network profile stays reproducible.

- 2026-09-16 — Codex-first layout sweep: repository-local shared skills use `.agents/skills/` as the canonical source. Any `.claude/skills/` path is only a compatibility bridge or generated mirror.

- 2026-09-27 — Artemis roadmap implementation for #7–#19 shipped across PRs #20–#31, with later 3D and font corrections in PRs #36–#38 and desktop browser evidence in #39–#40. Issue #19's source-backed media review, including the direct NASA SRT transcript, is recorded in `docs/validation/manual-acceptance.md`. The user removed participant studies, external calendar-client, manual screen-reader/zoom, and physical-device checks from goal acceptance; do not describe those de-scoped checks as passed.

- 2026-09-27 — Offline-pack quota and private-profile failures give distinct recovery guidance; unit and Playwright tests cover `QuotaExceededError`, `SecurityError`, update preservation, and cold offline navigation. Microsoft Edge 154 desktop product results are recorded in `docs/validation/manual-acceptance.md`; physical mobile-browser validation is out of scope by user direction.

- 2026-09-27 — Primary mission-selector, phase-replay, provenance, event-source, and media-guidance touch targets are at least 44 CSS pixels. Playwright covers the mission → event → source → share journey and asserts core target bounds. Manual screen-reader, actual browser-zoom, and physical-device checks were removed from roadmap acceptance at the user's direction.

- 2026-09-27 — Mission-phase replay controls are command buttons with `aria-current="step"`, not toggle buttons; their active name also announces “current phase.” Activating one seeks to that phase and cannot turn it off. Preserve these button semantics in the accessibility tree.

- 2026-09-27 — Three.js scene positions must be transformed with `horizonsToThree`: live mission getters return EME2000 kilometer vectors, while scene geometry uses scaled Y-up coordinates. Initialize the 3D replay from the shared selected epoch; when an epoch is outside OEM coverage, leave spacecraft/Moon positions unavailable while keeping Earth focus usable. Camera presets must also snap into place for reduced-motion users.

- 2026-12-04 — The media archive accepts non-NASA sources by publisher: `PUBLISHER_HOSTS` in `src/data/mediaArchive.ts` lists each publisher's approved hosts (NASA, and AIUB for the Zimmerwald Observatory footage). NASA records still need NASA reuse guidance; a third-party record leaves its copyright notice on its own page and is linked, never embedded or cached. A record can carry a `replayWindow` (UTC start and end inside the flight) instead of event IDs; its card seeks the shared clock to the window start without setting `event`, so the moment link is `?t=<start>&view=2d`.

- 2026-11-23 — The dependency audit covers the root and `api/` (one `ACCEPTED` map per directory in `scripts/audit-dependencies.mjs`; it reads each `package-lock.json`, so `api/` needs no install). The picomatch entry is gone: GitHub withdrew GHSA-fc5q-39xc-vjpf on 2026-11-18. `azure-functions-core-tools` ships an `npm-shrinkwrap.json` that pins its own dependencies, so `npm audit fix` cannot move them; `api/package.json` overrides rimraf, glob and minimatch to patched versions. Two high advisories stay accepted for `api/`: GHSA-jmr9-qjv8-65gv and GHSA-7pqw-9j4j-h8q3 (extract-zip <= 2.0.1, no patched release, used by the Core Tools install script). They go away with a patched extract-zip, a Core Tools release without it, or by removing `azure-functions-core-tools` from `api/`. Core Tools 4.17.0 pins a vulnerable brace-expansion on top; stay on 4.16.1 or add an override when it moves.

- 2026-11-18 — The release gate's dependency audit is `npm run audit:dependencies` (`scripts/audit-dependencies.mjs`). It fails on every high or critical advisory except those in its `ACCEPTED` list, which is only for advisories with no patched release, and it also fails once an accepted advisory stops applying. GHSA-fc5q-39xc-vjpf (picomatch <= 4.0.7 via Vite, build-time only) is accepted because every published picomatch is affected; remove the entry when a fixed version ships.

- 2026-11-18 — Visual identity is a printed "flight data file": warm paper, ink, hairline rules, international-orange signal and NASA blue links, defined as `paper`/`ink`/`rule`/`signal`/`blue` tokens in `src/index.css`. Dark surfaces (the mission clock strip, the 3D scene, the guided tour) opt in with the `.plate` class, which re-declares the same tokens; do not reintroduce glass panels, glows, scan lines or Orbitron. Shared parts are `.sheet`, `.eyebrow`, `.btn`, `.field` and `.stamp`. The mission clock strip is the only sticky bar; the header scrolls away so the two can never overlap.

- 2026-09-27 (fonts revised 2026-11-18) — Self-host the interface typefaces through Fontsource so live and offline views use the same Arial/system body copy, Space Grotesk headings, and Space Mono telemetry and 3D scene labels. Keep their WOFF2 assets discoverable through the Vite manifest and cover successful local font loading in browser tests. Keep Space Grotesk off body copy to protect the cold-mobile LCP budget.
