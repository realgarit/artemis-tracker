# Repository instructions

Keep the GitHub Pages deployment workflow aligned with the Vite build and preserve the root `CNAME` file for `artemis.realgar.ch`.

## Agent files

- This `AGENTS.md` is the canonical project instruction file; keep any Claude or Copilot files as pointers.
- Shared repository skills belong in `.agents/skills/`, which Codex scans natively. A `.claude/skills/` path is only a compatibility bridge or generated mirror.

<!-- agent-hybridization: v2 -->
## Cross-agent conventions

- This file (`AGENTS.md`) is the single source of truth for always-on agent instructions in this repo (AAIF open standard). Tool-specific pointer files (`CLAUDE.md`, `.github/copilot-instructions.md`, `GEMINI.md` if present) are pointers only — never duplicate content into them. Keep this file focused on **non-discoverable** facts and well under 24 KB (Antigravity per-file budget) / 32 KiB (Codex default cap).
- Shared repository skills live in `.agents/skills/` (one folder per skill with a `SKILL.md` per the `agentskills.io` open standard). Codex, GitHub Copilot, Cursor, Google Antigravity, and Gemini CLI scan `.agents/skills/`. Claude Code scans `.claude/skills/` natively — keep any `.claude/skills/` compatibility bridge pointer-only or generated from `.agents/skills/`; never maintain two independent sources. New shared skills always go in `.agents/skills/`.
- Path-scoped rules (e.g., `.claude/rules/`, `.agents/rules/`, `.github/instructions/`, `.cursor/rules/`) stay scoped to their file globs rather than being flattened into root `AGENTS.md`.
- Local/personal overrides (`AGENTS.override.md`, `CLAUDE.local.md`, `.claude/settings.local.json`) belong outside shared instructions.
- MCP server configs vary by tool (`.mcp.json`, `.cursor/mcp.json`, `.github/mcp.json`/`.vscode/mcp.json`, `.codex/config.toml`, `.gemini/settings.json`). Keep server definitions aligned when modifying them.
- Session continuity across tools: before ending substantial work in ANY tool, record durable context (decisions, gotchas, resumable state) in "Working notes" below or fold it into the relevant section above.

## Working notes

<!-- Any agent: keep at most 5–10 short dated bullets (YYYY-MM-DD — note). Prune stale notes, fold durable rules into sections above, or spill longer logs to .agents/notes/ or docs/ so AGENTS.md stays lean. -->

- Earlier working notes archived in [`.agents/notes/working-notes-archive.md`](.agents/notes/working-notes-archive.md).
- 2026-12-10: CI is hosting only (owner's decision for all his repositories). `validate.yml` only builds, and the Pages deploy runs no tests. Run the checks on your machine before a PR. CI will not catch a failing test. Dependabot merges every minor and patch update by itself now; major updates wait for a person.
- 2026-10-19: TypeScript 7.0.2 (native Go compiler) is used for the site and the
  legacy api/. Nothing here uses the TypeScript JS API: there is no ESLint or
  typescript-eslint, and Vite, tsx and Playwright transpile without the
  `typescript` package. TS 7 no longer auto-includes every `@types/*` package,
  so both tsconfig.json files list `"types": ["node"]` (needed for the
  `node:` test imports and the api's fetch/console globals). CI does not build
  api/; check it locally with `cd api && npx tsc` on Node 22. TS 7 ships no
  tsserver.js, so editors cannot select it as the workspace TypeScript; the
  editor's bundled version or the TS native preview extension is used instead.
  lucide-react 1.x adds `aria-hidden` to icons by default; every icon here is
  decorative or sits in a labelled control, and no removed brand icon is used.
- 2026-10-19: Node 20 reached end of life on 2026-04-30. CI and the Pages build now run
  Node 24 (Active LTS), with @types/node 24 pinned as a direct dev dependency; Dependabot
  ignores @types/node majors so types follow the runtime. The unused legacy SWA config
  names `node:22`, the newest Node runtime Azure Static Web Apps lists for APIs.
- 2026-10-08: Dependabot alerts/security updates are enabled. Version updates run
  weekly on Monday at 06:00 Europe/Zurich for the manifests in .github/dependabot.yml.
  Minor/patch updates are grouped, majors stay separate, and merging remains review-driven.
  Routine versions have a seven-day cooldown; security updates are not delayed.
- GitHub Pages is configured for the `main` branch and deploys the compiled `dist` artifact through `.github/workflows/deploy-pages.yml`.
- The workflow copies `dist/index.html` to `dist/404.html` so the client-side mission routes work on direct navigation.
- The former Azure Static Web Apps origin is no longer serving the API; the published frontend must not reintroduce `/api/artemis/*` runtime calls.
- Flown mission replays use NASA/JSC OEM spacecraft vectors and time-matched JPL Horizons Moon vectors. Source archives and checksums live in `data/sources/`; `npm run prepare:ephemeris` rebuilds the checked-in generated dataset. Re-run `npm run fetch:ephemeris` only when deliberately refreshing the Moon input, then inspect source hashes and reference checks.
