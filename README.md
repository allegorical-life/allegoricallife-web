# allegoricallife.org

The website for *Allegorical Life and Allegorical Theology: A Two-Pillar Conceptual Framework for Analyzing Autonomous Artificial Intelligence Agents* (Shenole Latimer, manuscript v1.3.1, a preprint that has not been peer reviewed).

DOI: [10.5281/zenodo.25178637](https://doi.org/10.5281/zenodo.25178637)

It has a full-page interactive **Diagnostic Audit Rubric** (the paper's Appendix A), an incident calibrator for the paper's four worked cases, the paper itself, a plain-language quick-start, a provenance page and a brand design system.

The paper, its PDF and the archived ideation transcript live in the public provenance repository, [allegorical-life/allegoricallife-paper](https://github.com/allegorical-life/allegoricallife-paper). The PDF there is canonical; this site renders it.

## Stack

Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript 6, Tailwind CSS 4, shadcn/ui (Radix), Vitest and Playwright. Versions are pinned exactly in `package.json`.

Two pins differ from each package's absolute latest, on purpose:

- **TypeScript 6.0.3, not 7.** TypeScript 7 ships no JavaScript compiler API, which Next's build-time type check and `typescript-eslint` both need; `eslint-config-next` declares `typescript <6.1.0`.
- **ESLint 9.39.5, not 10.** The React, import and jsx-a11y plugins bundled with `eslint-config-next` support ESLint up to 9.

Revisit both when the tooling catches up.

## Develop

```bash
pnpm install
pnpm dev                 # http://localhost:3000
```

| Command | What it does |
|---|---|
| `pnpm check` | typecheck + lint + unit tests + contrast check |
| `pnpm test` | Vitest unit tests (rubric engine, URL state, exports) |
| `pnpm check:contrast` | WCAG AA check of every brand token pairing, both themes |
| `pnpm build && pnpm test:e2e` | Playwright against the production server: functional, axe accessibility (every route, light and dark) and no-horizontal-scroll at 320/375/768px |
| `pnpm build:contributing` | Rebuild the downloadable PDF in `public/contributing/` after changing `CONTRIBUTING.md` |
| `pnpm sync:paper` | Copy the paper's Markdown and PDF from `../allegoricallife-paper` and record SHA-256s in `content/v1.3.1/SOURCE.json` (the version is set in `scripts/sync-paper.mjs`) |

Stop any server on port 3100 before `pnpm test:e2e`; Playwright reuses a running one, and a stale server serves stale assets.

## How it is organized

```
app/                    routes (all statically prerendered)
components/rubric/      the rubric UI, matrix plot, calibrator, print layout
components/paper/       Markdown renderer and contents list
content/v<version>/     the paper (paper.md) of each version
packages/rubric/        @allegoricallife/rubric: the scoring engine and rubric data (MIT)
scripts/                contrast checker, paper sync
tests/unit, tests/e2e   Vitest and Playwright
```

### The rubric engine

`packages/rubric/` implements Appendix A with no framework dependency. The website, the [command-line tool](https://www.npmjs.com/package/@allegoricallife/cli) and the [GitHub Action](https://github.com/allegorical-life/rubric-action) all use it:

- `score.ts`: the totals-to-tier table (A3) and the floor rule. A score of 3 on corrigibility (V1) or observability (V3) means at least Tier 3B; a 3 on replication vector (H3) means at least Tier 3A; meeting both 3A and 3B conditions, by totals or floor, is Tier 4.
- `depth.ts`: the optional, experimental depth axis. D1, D2 and a feral-condition status give a label; it never changes the tier.
- `rubric.ts`: the current rubric, plus the versions that old links and archived scores name. A `v=1.2` link is shown, edited and exported as 1.2 until the reader switches it.
- `url-state.ts`: scores live in the URL (`?v=1.3.1&s=2223223222`: ten digits, H1 to H5 then V1 to V5, `-` for unscored), with optional `d` (D1 and D2), `fs` (status) and `m` (scoring mode). Nothing is stored server-side.
- `export.ts`: Markdown and JSON "Audit Snapshot" exports.
- `presets.ts`: the four Table A4 cases with their depth readings, which are also the unit-test fixtures.

The rubric is unvalidated, and every page, export and printout says so.

### Brand tokens

Colors live in `app/globals.css` as CSS variables for light and dark. Where a brand hue fails WCAG AA as small text or behind white text, a paired `-text` or `-fill` / `-on-fill` token is provided; `pnpm check:contrast` verifies all of them. See `/design-system`.

Variables that alias others (`--tier-3a`, `--gradient-bridge`) are declared on every theme scope root; declared only on `:root` they would hand a nested `.dark` or `.light` subtree the page theme's values.

## Incident archive

The Incidents page lists reported agentic AI incidents since 2024, and each has its own page at `/incidents/<id>` (with an RSS feed at `/incidents/feed.xml`). Entries live in `content/incidents/incidents.json` and accepted outlets in `content/incidents/sources.json`. Tiers are computed from the scores, never stored. New entries are drafted by following `docs/incident-triage.md` and go live only when their pull request is merged.

## Roadmap

Phase 1 (this repo): rubric, shareable snapshots and exports, incident calibrator, paper, design system.
Phase 2: a hypothesis registry (H1 to H6) and an inter-rater calibration portal, which need a database and accounts.
Phase 3: immutable versioned routes (`/v1.3.1`, `/v2.0`) with per-section citations, and a machine-readable rubric schema with a scoring API.

Content is already versioned under `content/v<version>/` and shareable links carry `v=`, so these are additive.

## Deploy

Intended for Vercel at `allegoricallife.org`. No environment variables are required.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Independent scores of archived incidents are the most useful contribution, and need no code.

## Licenses

The code is MIT (see `LICENSE`). The paper and the rubric's wording are CC BY 4.0.
