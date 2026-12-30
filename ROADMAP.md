# Roadmap

## Now

`npm run monday` shows this section with what GitHub knows about it.

**Goal:** Mistakes are found by a check or a question before a person finds them.

**Phase:** engineering practices, wave 3 (#472).

### Next, in order

Ten issues at most. The one marked `(debt)` is a fixed slot: when it closes,
another debt takes it. `(waits: …)` names what it needs from outside.

1. #499 One risk map: what happens if this fails, and what else it touches
2. #500 Bugs that leave a lesson
3. #501 Close a phase with its root cause, and stop after the second rejection
4. #411 Try the public demos on a real iPhone (waits: an iPhone)
5. #388 Look at glass and the 3D hero in Safari and Firefox (waits: a Mac)
6. #389 Run the desktop and Android builds on real devices (waits: a Mac and an Android phone)

### In and out

What enters before the phase ends says what leaves, or why nothing does: "in #5, out #9" or "in #5, out nothing, because …".

- 2026-12-27: in #484, a wizard that lost what people typed, out nothing, because it was one small PR and the first case of the pilot
- 2026-12-29: in #503, #504 and #505, mistakes that the table of states found on the published site, out nothing, because each is one small PR
- 2026-12-29: in #511, eight things in the gallery that did not do what they showed, out nothing, because the maintainer asked for them in one PR
- 2026-12-29: in #512, a table that saved what nobody chose and erased parts of the address, out nothing, because it is one small PR found by trying the guide of #495
- 2026-12-29: in #515, focus, announcements and Back on phones, out nothing, because the maintainer asked for them after #511
- 2026-12-29: in #517, the search dialog of /es/ in Spanish, out nothing, because #459 left it half done
- 2026-12-29: in #521, updates and Dependabot for the optional servers, out nothing, because known advisories were open
- 2026-12-29: in #527, a test that opens every demo and three interaction rules, out nothing, because the maintainer asked for them after #515
- 2026-12-29: in #529 to #533 and #522, fixes and review tools from reading nineteen other projects, out nothing, because the maintainer asked for them in one PR
- 2026-12-29: in #534 and #536, three form pieces, guidance on each component and checks on a built page, out nothing, because the maintainer asked for the second PR
- 2026-12-30: in #552, four controls that were small, faint, clipped or not shown as disabled and a filter wider than a phone, out nothing, because the maintainer asked for them after #548

## Implementation status (2026-12-01)

**Inceptor** (renamed from `issue-driven-web-template`, PR #84) is a live,
deployed Astro 7 + React 19 + Tailwind v4 + Base UI scaffold for issue-driven
development. `main` is green: `npm run check` → astro check 0 errors,
**1574 tests in 192 test files**, **102 HTML pages** in `dist/` (Astro reports
98 pages built plus 4 redirect stubs), all within the per-page JS budgets;
deployed to **https://artemiop.com/inceptor/**. Counts were measured on
2026-12-01 on `main` at `76a52c6` plus the #377 documentation-sync branch (which
adds one test file); they drift with every PR, so re-measure rather than copy
them. The version table is generated: see `CLAUDE.md` and
`npm run gen:stack`.

Timeline so far (≈100 merged PRs):

- **Phases A–H** (#57–#66) — methodology, docs site, gallery/demos, TDD/Spec-DD,
  Lighthouse-CI, sitemap/favicon/prettier, feature flags, blog, Pagefind.
- **Deferred-items batch** (#67, #68) — brand/PWA art, governance baseline,
  deploy config, i18n, contact/newsletter/Sentry, ErrorBoundary fan-out,
  analytics skeleton, doctor/monday/ship, Lighthouse budgets, ethics single-source.
- **Maintenance** (#79, #81, #101) — TypeScript 6, vitest 4, zod 4, lucide,
  @astrojs/react; Lighthouse measured + gated; GitHub Actions majors; Astro-6
  dependabot ignore (peer-capped by `@vite-pwa/astro`).
- **Rebrand + deploy** (#83, #84) — Inceptor, custom-domain GitHub Pages at a
  repo subpath (`base`-wired); global nav header (#89).
- **Homepage + theming** (#85, #86, #90) — emerald primary tokens wired through
  the design system, editorial redesign, true light+dark gallery previews,
  live-rendered gallery index.
- **Component library** (#92–#99) — **~44 components across 13 gallery
  categories** at the time (the generated catalog now lists 25 gallery entries
  across 15 categories); see Epic 17 + [`docs/component-catalog.md`](./docs/component-catalog.md).
- **10-subagent enhancement pass** (#100) — gallery source snippets, dashboard
  data-viz, `/demos/settings`, privacy toast, keyboard-nav test, RTL behavior
  tests, Spanish landings, ADRs 0003–0005, forbidden-imports single-source,
  lessons.md, README polish, accurate stats.
- **Self-hosted backend archetypes** (#109) — opt-in `server-node/` (Hono,
  reuses the Zod schemas) + `server-flask/` (Flask + Pydantic), one `/api/*`
  contract (forms, GitHub proxy, feedback→issue, OpenAPI/Swagger), Docker
  compose + bare scripts, `/demos/api`, ADR 0006. See Epic 19.

**Still genuinely deferred** (need external action — each has a runbook):

- Interactive perf probes (`docs/perf-playbook.md`) — 60 fps scroll, < 50 ms
  filter, zero theme flash (manual Chrome DevTools session)
- Refresh visual baselines in Linux Docker (`npm run refresh-baselines`), with
  an image that matches the installed Playwright (see Epic 1; needs Docker running)
- GitHub API token, `ANTHROPIC_API_KEY`, custom-domain DNS — user secrets
- Real (non-algorithmic) brand artwork — needs a designer
- Nightly `vibe-test` cron — the harness itself is built and manually
  invokable today (`npm run vibe-test`, `docs/vibe-test.md`); wiring it into
  a scheduled GitHub Actions workflow is a recurring Anthropic API cost
  commitment that needs explicit human sign-off, not something to silently
  enable

See [`README.md`](./README.md) for the pitch, [`CLAUDE.md`](./CLAUDE.md) for the
stack + workflow, [`docs/component-catalog.md`](./docs/component-catalog.md) for
the component inventory, and [`docs/COMPONENTS.md`](./docs/COMPONENTS.md) for the
contribution guide. Closed items keep their closing PR # inline.

---

## Epic 1 — Make the visual gate real

`visual.yml` no longer carries `continue-on-error`, so it is a blocking gate
whenever it runs. Since #334 it runs only on manual dispatch and weekly, not on
every PR (see Epic 31).

- [x] One-shot Docker refresh wrapper — `scripts/refresh-baselines.sh` + `npm run refresh-baselines` (#68)
- [ ] Run the refresh in a Playwright image that matches the installed `@playwright/test` (needs Docker). `scripts/refresh-baselines.sh` and `CONTRIBUTING.md` still pin `mcr.microsoft.com/playwright:v1.60.0-noble` while `@playwright/test` is 1.65.1 (measured 2026-12-01) — tracked as a follow-up
- [x] Remove `continue-on-error: true` from `.github/workflows/visual.yml` *(DX study B2; verified absent from every workflow on 2026-12-01)*

## Epic 2 — Performance verification

- [x] `lighthouse-budgets.json` + LHCI assertions gating `npm run perf`/`lighthouse` (#68, #79)
- [x] Document the manual perf probes — `docs/perf-playbook.md` (#68)
- [x] Lighthouse measured on `/`, `/gallery`, `/docs`, `/demos/dashboard` — Perf 92–100, ≥ 90 all (#79)
- [x] `npm run lighthouse` a real green gate (category scores + CWV) (#79)
- [ ] Profile `/demos/data/large` scroll — 60 fps *(plan #013, manual)*
- [ ] Measure filter latency on `/demos/data/large` — <50 ms *(plan #013, manual)*
- [ ] Throttle theme toggle to Slow 3G — confirm zero flash *(plan #005, manual)*
- [x] *(follow-up, resolved in the Epic-12 a11y-debt pass)* `/demos/dashboard` a11y was 93 < 0.95 (Recharts SVG labelling + a heading-order bug). Recharts 3.8.1 (installed) ships `accessibilityLayer` on by default (verified `role="application" tabindex="0"` on every rendered `recharts-surface`) and the chart wrappers already carry `role="img" aria-label` — no `accessibilityLayer` wiring was actually needed, that "likely fix" predated the Recharts 2→3 default flip. The real remaining bug was `<h1>` → `<h3>` heading-order skip on the dashboard's 5 card titles, now `<h2>`. Re-measured: **1.0**.

## Epic 3 — ErrorBoundary coverage

- [x] Wrap all 12 Showcase/chart/form islands + runtime test (#66, #68)
- [ ] Wrap `ThemeIndicator` — the one demo island still unwrapped

## Epic 4 — Brand & PWA assets — ✅ closed (#67)

- [x] Logo SVG, pwa-192/512/maskable, theme/background colors, OG + social meta, favicon.ico, sitemap (#64, #67)

## Epic 5 — Dependency hygiene

- [x] TypeScript 6 + `ignoreDeprecations "6.0"`; vitest 4; zod 4; lucide 1.17; @astrojs/react 5.0.6 (#79)
- [x] Suppress Recharts SSR `width/height -1` warnings — `useMounted()` guard (#68)
- [x] GitHub Actions bumped to current majors (#81)
- [x] Retire `document.execCommand('copy')` — gallery `CodeSnippet` + FAB use `navigator.clipboard` (#64, #100)
- [x] Astro-6 dependabot `ignore` so the peer-capped bump stops recurring (#101)
- [x] Re-pin `@base-ui-components/react` `1.0.0-rc.0` → stable: moved to `@base-ui/react` 1.9 (#381), the rc-era axe and screen-reader allowlists removed *(was upstream-gated — confirmed via the 2026-08 ecosystem study: this is the pre-rename package for MUI's own `@base-ui/react`, still at `1.0.0-rc.0` as of Aug 2026 with no GA cut since Dec 2025; check migration notes before bumping)*
- [x] Astro 5 → 7 (#461): `@vite-pwa/astro` 2 lifted the cap
- [ ] Track `tailwindcss-motion` peerDep compat with Tailwind v4 minors *(PR #47)*
- [ ] Resolve Recharts `Cell` deprecation in `donut-chart.tsx` *(astro-check hint, non-blocking)*

## Epic 6 — Production readiness

- [x] Deployment — GitHub Pages workflow + guides (#67); **live at artemiop.com/inceptor/** with base-wired subpath (#83)
- [x] `repoSlug` reads `PUBLIC_REPO_SLUG` env (#68)
- [x] Privacy-respecting analytics skeleton (Plausible/Umami), flag-gated (#68)
- [x] **GitHub API auth** — token-backed server-side proxy (`/api/issues`, `/api/repo-stats`) in the self-hosted backend lifts the 60 req/h cap; islands route through it when `PUBLIC_API_BASE` is set (#109, Epic 19)
- [ ] Set `ANTHROPIC_API_KEY` secret for the Claude triage workflow *(user secret)*

## Epic 7 — Workflow & tooling

- [x] `.editorconfig` + Prettier scripts (#64)
- [ ] `format:check` step in CI — script exists, not gated *(DX study B1)*
- [ ] Refine centinela `React.createContext` grep to exclude `src/components/ui/`
- [ ] Promote prometeo/forja/centinela to a generic skill set for reuse

## Epic 8 — Scope intentionally trimmed in v1.0

- [x] `<DataTable>` column pinning *(deferred from #25 — shipped as part of Epic 23's broader ProTable-style power-features pass, #246)*
- [ ] Evaluate TanStack Form vs the react-hook-form + zod wrapper
- [ ] Tighten Slot/`cloneElement` semantics if prop conflicts surface

## Epic 9 — Feature backlog — ✅ closed (#65, #67)

- [x] i18n es/en routing (#67) + Spanish gallery/docs landings (#100)
- [x] Feature flags (#65); Sentry skeleton (#67); contact form + newsletter (#67); blog (#65); Pagefind search (#65)

---

## Epic 10 — Methodology layer (Shape Up + TDD + Spec-DD)

- [x] `@testing-library/react` + jest-dom; `npm run tdd`; `src/schemas/` (login, contact) (#63, #67)
- [x] `docs/lessons.md` created — lessons log + centinela double-reject convention (#100)
- [~] Behavior tests — RTL runtime tests for button, ErrorBoundary, switch, checkbox, tabs, rating, tag-input (#63, #68, #100); the Form/Field SSR-bug regression test still not written
- [ ] Document Shape Up cadence **in `CONTRIBUTING.md`** (lives in PRINCIPLES today)
- [x] Backend archetype reusing the shared schemas — `server-node/` (Hono) validates against `src/schemas/` directly; OpenAPI from `z.toJSONSchema()` (#109, Epic 19)

## Epic 11 — Governance baseline — ✅ closed (#60, #67, #68)

- [x] LICENSE, SECURITY, CODE_OF_CONDUCT, dependabot.yml, PR template, CODEOWNERS (#60, #67, #68)
- [x] Governance checklist single-sourced (#100); split by moment and partly turned into scripts in #470
- [ ] Branch protection on `main` — runbook shipped (#68); enforcement is a manual `gh api` step *(see DX study B4: align check names first)*

## Epic 12 — UX / ethics quality bar

- [x] `npm run a11y` (axe), `npm run lighthouse` (budgets), contrast + motion checks, `npm run ux:check` (#63, #64, #68)
- [x] `npm run keyboard-nav` — Playwright focus-visible tab-walk (#100)
- [x] Privacy toast on first load — closes the surveillance ethics gap (#100)
- [x] **CI gate on `ux:check` / `a11y` / `keyboard-nav`** — `ux:check` is gated (its tests run in `npm run test` → `npm run check`). `a11y` + `keyboard-nav` are **blocking** in `visual.yml` (`npx playwright test`, no `continue-on-error`) since 2026-06, run on manual dispatch and weekly since #334 — see that workflow's own "Gating since 2026-06" comment. This line previously (and incorrectly) described them as advisory; corrected during the Epic-12 a11y-debt pass below, which re-verified against the actual CI config rather than trusting the stale prose.
  - [x] `/` (home) `link-in-text-block` fixed — in-text gallery link now underlined; `/` dark is axe-clean (#111)
  - [x] `/` (home) light-mode `color-contrast` on decorative eyebrows + step numbers — **already resolved** prior to the a11y-debt pass (the flagged classes were already migrated off `text-primary/70–80` to full-opacity `text-primary`); a full-impact axe scan (all levels, not just critical/serious) on `/` in both color schemes now returns zero violations. No further shade/size change needed.
  - [x] `/gallery/` — `aria-allowed-attr` / `label` on demo instances are the two documented upstream `@base-ui-components/react` rc-status bugs (see `tests/visual/a11y.spec.ts`'s allowlist comment), already correctly excluded from the gate — not a debt item, an upstream-tracked exception. Everything else in the original list (`button-name`, `aria-meter-name`, `aria-toggle-field-name`, `color-contrast`) was already fixed by the time of this pass (a full-impact, scroll-triggered axe scan across all `client:visible` islands found none). The a11y-debt pass *did* find and fix three real, current issues Lighthouse's fuller a11y audit surfaced that the narrower WCAG-A/AA axe gate doesn't cover by design: (1) `heading-order` — `AlertTitle` hardcoded `<h5>`, now a plain `<div>` matching `CardTitle`'s existing convention; (2) `skip-link` — the sitewide "Skip to content" link's `#main-content` target was missing on most pages' `<main>` (only `/`, `/404`, `/how-it-works`, `/es/`, `/demos/ai-chat` had it) — now present on every page, with a regression test (`src/tests/skip-link-target.test.ts`) pinning it; (3) `FileUpload`'s dropzone copy + oversize-file error were hardcoded Spanish on the English `/gallery/` page (visible text vs. English `aria-label="Add files"` was a real mismatch, not just a rule quirk) — translated to English. Lighthouse `/gallery/` accessibility: 0.92 → 0.94 (remaining gap is entirely the two upstream Base UI items, unfixable from this repo).
  - [x] `/demos/dashboard/` — Recharts SVG labelling. Two things already cover this: `role="img" aria-label={ariaLabel}` on all 6 chart wrappers (`src/components/ui/charts/*.tsx`, shipped 2026-06-09) gives every chart an accessible name, and Recharts 3.8.1 (this repo's installed version) ships `accessibilityLayer` **on by default** (`role="application" tabindex="0"` + keyboard data-point nav on every `recharts-surface`, verified in the rendered DOM) — no wiring needed, the "likely fix" in Epic 2's follow-up predates the Recharts 2→3 default flip. The dashboard's own `heading-order` bug (`<h1>` → `<h3>` skip, 5 card titles) and missing skip-link target (see `/gallery/` above) were the two real, current issues; both fixed. Lighthouse `/demos/dashboard/` accessibility: 0.97 → **1.0**.

## Epic 13 — Sub-agent contract upgrades — ✅ closed (#63, #68, #100)

- [x] prometeo behavior-contracts + Triad + governance pre-check (#63)
- [x] forja TDD-trailer + Zod-not-interface + ADR-on-irreversible (#63)
- [x] centinela ethics/UX gate + red→green + failure-class routing (#63)
- [x] `.claude/checklists/ethics.{json,md}` + `forbidden-imports.json` single-sourced (#68, #100)

## Epic 14 — Daily DX surface — ✅ mostly closed (#63, #68, #100)

- [x] `monday` / `ship` / `doctor` / `docs` / `new-issue` scripts + slash mirrors (#63, #68)
- [x] `npm run check` consolidates the local gate (#63). It now runs `check:astro`, `type-check`, `test`, `lint` and `check:pragmas` in parallel, then `build` and `check:budgets` in series
- [x] TDD tiers rubric in PRINCIPLES §2.1 (#63); prometeo `parallel_safe` (#63)
- [x] Centinela verdict tokens + **ADR 0003** (#63, #100)
- [ ] `scripts/parallel-worktrees.sh` — parallel-safe forja worktrees
- [ ] **chore-train lane** — long-lived `chore/<week>` + `centinela-light`

## Epic 15 — Docs site (custom `/docs/*` route)

- [x] Custom `/docs/[...slug].astro` route + sidebar + Pagefind + 7-section IA (#61, #65)
- [x] **ADR 0004** records the Starlight-vs-custom decision (#100)
- [x] **Single-source forbidden-imports JSON** `.claude/checklists/forbidden-imports.json` + scan test (#100) — closes F5's last drift point
- [ ] Move `INTEGRATION-PLAN.md` → `docs/history/`, slim README/CONTRIBUTING *(F5 reorg)*
- [x] `scripts/sync-stack-versions.mjs` — generates the Stack table in `CLAUDE.md` and `src/content/docs/stack/overview.md` from `package.json` (`npm run gen:stack`) (#377). **Deliberate divergence from "regenerate in prebuild":** it is run on demand, and `src/tests/stack-table-drift.test.ts` fails only when the package set, devDep flags or role coverage drift — a version-only difference is a warning, because Dependabot cannot run `gen:stack` and failing on every bump would cost a human commit and an extra CI run per dependency PR
- [ ] `npm run docs:check` — broken-link checker + Pagefind dry-run
- [ ] Flesh out the `docs/building/*` migration-stub pages *(DX study C8)*

## Epic 16 — Gallery + Demo + Marketing surface — ✅ mostly closed (#62, #90, #100)

- [x] Gallery/Demos/Marketing split; manifest; per-component pages; route 301s; launchpad `/` (#62)
- [x] Live-rendered gallery index (every component inline) (#90)
- [x] `CodeSnippet` — Shiki source + clipboard copy on detail pages (#100)
- [x] `/demos/settings` composed demo; dashboard data-viz (sparkline/gauge/bar-list) (#100)
- [ ] `VariantGrid` + full `PropsTable` (recipes shipped #100; prop tables still pending)
- [ ] Per-component Playwright baselines + manifest-driven `gallery.spec.ts` *(unblocks Epic 1)*
- [x] **`<Playground>` live prop editing** *(#248)* — shipped on `sucrase` directly (not `react-runner`, which peer-caps at React ≤18, incompatible with this repo's React 19) — a single-file transpile-on-keystroke editor scoped to a fixed component scope, gated `client:visible`, wired into 3 gallery pages as a proof of concept (`primitives`/`feedback`/`disclosure`). An "Open in StackBlitz" external link and full rollout to every component remain open. `/gallery.json` endpoint stays a stretch add-on.
- [x] **Blocks-style Preview/Code toggle** for composed page sections *(#249)* — `BlockPreviewToggle.astro`, reusing `CodeSnippet`, applied to Epic 27's login/settings/app-layout blocks. Dashboard-KPI-row/settings-form-as-isolated-snippet still open.
- [x] **Inline maturity/hydration badges** on each component's `/gallery` detail page *(#248)* — `src/lib/gallery-badges.ts` extends the existing ✅/🔵/🧪 stability glyphs inline near the title, plus a hydration-directive glyph (optional `hydration?` field on `GalleryEntry`, backward-compatible). `PropsTable`-row-level badges still open (no `PropsTable` exists yet, see the line above in this epic).

### Per-archetype demos (when archetypes land)

- [x] **backend** `/demos/api` — documents the live `/api/*` contract + Swagger link (#109, Epic 19)
- [ ] **decentralized** `/demos/wallet` · **onion** `/demos/onion-safe` (zero-external-request assertion)

---

## Epic 17 — Component library — ✅ shipped (#92–#99)

~44 components across 13 gallery categories, all on Base UI primitives
(shadcn-style) or dependency-free markup. Inventory + scorecard:
[`docs/component-catalog.md`](./docs/component-catalog.md). ADR 0005 records the
choice.

- [x] Form controls — Select, Checkbox, Radio, Switch, Slider, Textarea (#92)
- [x] Overlays — Tooltip, Popover, Alert dialog, Hover card, Context menu (#93)
- [x] Disclosure & layout — Accordion, Collapsible, Avatar, Skeleton, Separator, Scroll area, Aspect ratio (#94)
- [x] Feedback & status — Breadcrumb, Pagination, Alert, Spinner, Meter, Kbd, Empty state, Description list (#95)
- [x] Advanced inputs — Toggle, Toggle group, Number field, Toolbar, Sheet, Rating, Tag input, Input OTP (#96)
- [x] Navigation & menus — Combobox, Command palette (⌘K), Navigation menu, Menubar, Stepper (#97)
- [x] Extras & data-viz — Tree view, Timeline, Bar list, Sparkline, Gauge (#98)
- [x] Catalog doc synced (#99)

## Epic 18 — DX hardening (from the 2026-06 three-agent DX study)

Three subagents studied onboarding, the daily authoring loop, and tooling/CI.
**Cross-cutting finding:** the quality bar (ux:check, a11y, forbidden-imports,
ethics, visual) is enforced only by the `centinela` sub-agent during a Claude Code run —
a human or Dependabot PR bypasses all of it because CI runs only `check` +
`build`. Ordered by impact/effort.

### Gallery wiring (the #1 daily papercut)

- [ ] **Codegen gallery island wiring from the manifest** — generate `src/components/gallery/_islands.generated` (imports + a `<GalleryIsland name>` dispatcher); the 2 pages import one file. Adding a component drops from ~6 edits in 2 files to 1. Delivers the `islands.ts` the manifest comment already promises. *(H/M)*
- [ ] **`npm run new-component` scaffolder** — ui + test + manifest entry + recipe + runs the codegen (mirror `new-issue.sh`). *(H/M)*
- [ ] **Real manifest↔wiring guard test** — `gallery-page.test.ts` checks a hardcoded 12-name list; derive from the manifest and assert import+render in both pages (a half-wired component passes today). *(H/S)*

### Close the CI gate

- [~] **Wire `ux:check` / `a11y` / `keyboard-nav` / `format:check` / `lighthouse` into CI** — `ux:check`'s tests and ESLint run inside `npm run check`; `a11y` and `keyboard-nav` run in `visual.yml` (dispatch + weekly); `format:check` and `lighthouse` are in no workflow (measured 2026-12-01). *(H/M; = Epic 12 + Epic 7)*
- [~] **Promote the visual gate to required** — `continue-on-error` is gone; it is still not a per-PR required check (dispatch + weekly by design, #334). *(H/S; = Epic 1)*
- [x] **Add ESLint** (flat config + typescript-eslint + react-hooks + jsx-a11y) — `eslint.config.mjs`; `npm run lint` is part of `npm run check`. *(Astro-file linting not added.)*
- [ ] **Align governance required-check names** with the actual single `build` CI job (or split into named jobs). *(M/S; = Epic 11)*

### Inner loop & environment

- [ ] **`dev:fresh` + `optimizeDeps`** — kill the `504 Outdated Optimize Dep` blank-island bug after dep changes (`rm -rf node_modules/.vite && astro dev --force` + pre-warm base-ui/recharts/motion/tanstack); document the symptom. *(H/S)*
- [ ] **husky + lint-staged** — pre-commit prettier on staged; pre-push `check:astro`+`type-check`+`test`. *(H/M)*
- [ ] **`check:fast`** (no build) for the inner loop; full `check` for CI/`ship`. *(M/S)*
- [ ] **Global jest-dom types** (`tsconfig types` or `vitest-env.d.ts`) + a behavior-test filename convention to drop the easy-to-forget `// @vitest-environment jsdom` pragma. *(M/S)*
- [ ] **`.vscode/` settings + `extensions.json`** — formatOnSave + Prettier default + Astro/Tailwind/Playwright recommendations (only a stray Snyk line today). *(M/S)*

### Docs / config drift (cheap, high-confusion)

- [x] **Kill the dual deploy workflow** — `cd.yml` is now `workflow_dispatch`-only (a copy-me template for other providers); `deploy.yml` is the sole push-to-`main` deploy, so no more misleading green "deploy" (#110)
- [ ] **Reconcile `SETUP.md`** with `.env.example` (`cp .env.example .env`), `deploy.yml` (not `cd.yml`), and `FeedbackFAB` (`PUBLIC_REPO_SLUG` env, not source edit). *(M/S)*
- [~] **Pin Node** — `.nvmrc` (22) + `engines.node >=22` added (#110); surfacing `npm run doctor` as Quick-Start step 0 still open
- [ ] **Document the non-Claude-Code path** — the sub-agent workflow has no fallback in CONTRIBUTING; add a "two ways to ship" + `docs/start-here/first-feature.md`. *(M/M)*
- [~] CI triggers: `ci.yml` runs on push to `main` and on pull requests to `main` only (#334, narrowed from the branch list added in #110); the README `check` description is corrected (#377); `npm run help` and a post-deploy smoke-check (curl 200) still open

### Component documentation depth *(from the 2026-08 ecosystem-comparison study)*

- [x] **Testing-recipe polyfills in `vitest.setup.ts`** *(#242, #243, #248)* — `matchMedia`, `scrollIntoView`, `ResizeObserver`, `IntersectionObserver` all now polyfilled. Recipe documented as a named section in `docs/COMPONENTS.md` §7 (#248) — directly unblocks the still-partial RTL behavior-test line in Epic 10.
- [x] **Keyboard-navigation contract tables** *(#248)* — MUI Data Grid's `Key | Description` convention, grouped by interaction context, using Inceptor's `<Kbd>` component — added to `docs/component-guidelines/{data,navmenu,extras}.md` for `DataTable`/`Combobox`/`Command palette`/`Menubar`/`Tree view`, read from real source (including honest "not actually keyboard-operable" admissions where true, e.g. DataTable column-resize, Tree view's arrow-key nav despite `role="tree"` markup).

## Epic 19 — Self-hosted backend archetypes — ✅ shipped (#109)

Opt-in backend that fills the gaps the static site left dangling (forms POSTing
nowhere, browser-side GitHub at 60 req/h, feedback as a prefilled URL), **without
dropping the static deploy**. One `PUBLIC_API_BASE` switch; unset = today's
behavior. Two interchangeable runtimes share one `/api/*` contract. ADR 0006.

- [x] `server-node/` — Hono; **reuses** `src/schemas/` (Zod) for validation; OpenAPI from `z.toJSONSchema()`; vitest (#109)
- [x] `server-flask/` — Flask + Pydantic mirror; pytest + ruff; same contract (#109)
- [x] Endpoints — `/api/contact`, `/api/newsletter`, `/api/issues`, `/api/repo-stats`, `/api/feedback`, `/api/openapi.json`, `/api/docs`, `/api/health` (#109)
- [x] `PUBLIC_API_BASE` discovery in `src/lib/api.ts`; islands + forms route through the backend when set (#109)
- [x] Cross-runtime `openapi.golden.json` contract + a test in both suites (#109)
- [x] Docker compose (`--profile backend`) + bare scripts; `/demos/api`; `docs/building/backend` (#109)
- [ ] `FeedbackFAB` → `POST /api/feedback` when a backend is wired (today it still opens the prefilled issue URL) *(follow-up)*

---

## Epic 20 — First-run experience (from POSITIONING §4)

Make `create-inceptor-app`'s first 60 seconds prove the differentiator instead
of hiding it. The positioning decision is fixed in
[`docs/POSITIONING.md`](./docs/POSITIONING.md) §4: **lean by default,
differentiator *shown* not gated, depth *earned* via just-in-time disclosure —
no upfront picker.** This epic turns that decision into shipped surface.

- [ ] **Seeded example issue** — a new project comes with one written issue the loop can run against
- [ ] **`/how-it-works` walkthrough** — the page shows the loop running on that seeded issue
- [ ] **FeedbackFAB live from second one** — it shows on a new project's first run with no setup
- [ ] **Governance dormant-but-visible** — present and documented, off by default, with one README line on how to turn it on
- [ ] **Just-in-time disclosure hooks** — each deeper layer shows up when it matters (POSITIONING §6 has the open question)
- **No upfront picker** — explicitly *not* building a "lean/governed/teaching"
  init prompt; recorded here so it isn't re-proposed.

---

## Epic 21 — Universal input & utility primitives — ✅ shipped (#244)

The single most-repeated gap across a 6-library comparison (Astryx, MUI, shadcn,
Chakra, Ant Design, Ark UI): **date/time picker was the only component all six
had that Inceptor has none of.** Scope resolved by follow-up research — this is
input-only work, *not* a calendar/scheduler app (see the explicit deferral in
Epic 17). Ordered by impact/effort.

- [x] **Date Picker + Date Range Picker** *(H/S–M)* — `Popover` + `Calendar`
  composition on `react-day-picker` (MIT, ~22 kB, actively maintained, 500k+
  weekly downloads), no root component — copy shadcn's Base UI `date-picker`
  pattern near-verbatim, it's built the same way this repo already builds
  primitives. `mode="range"` covers the range variant. (#244)
- [x] **Time Picker** *(M/S)* — a time-input composed alongside the date
  picker (date+time combined), same `react-day-picker`/Base UI foundation. (#244)
- [x] **Color Picker** *(M/S)* — theming/branding admin screens. (#244)
- [x] **Editable** *(H/S)* — inline click-to-edit text; table-cell/settings-label
  renaming is a CRUD staple. Built on `@zag-js/editable` per ADR 0009. (#244)
- [x] **Password Input** *(H/XS)* — reveal toggle on top of the existing
  `Input`; every auth/settings form needs it. (#244)
- [x] **Clipboard** *(M/XS)* — copy-to-clipboard state (icon swap + timeout),
  used constantly for API keys/IDs/webhook URLs in dev-facing admin panels. (#244)
- [x] *(polish, not new)* **Segmented control sliding indicator** — added as
  `variant="segmented"` on the existing Toggle Group, additive, no regression
  to the default variant. (#244)
- [x] *(architecture)* **Write ADR 0009** — "Base UI remains primary; permit
  `@zag-js/*` machines for primitives Base UI does not ship." Base UI is still
  `1.0.0-rc.0` with no GA cut since Dec 2025, while Ark UI (the zag.js-backed
  alternative) ships stable releases every 2–5 weeks. Not a reason to migrate
  (ADR 0002 already logged this risk, and the `render`-prop conversion cost is
  real) — but for primitives Base UI has no equivalent for (date-picker before
  this epic existed, Splitter, Editable, Tour), depending directly on
  `@zag-js/<component>` (not the full `@ark-ui/react` wrapper) and wrapping it
  in the same shadcn-style pattern is lower-risk than either hand-rolling
  every gap primitive or reopening ADR 0002 wholesale. (`docs/decisions/0009-zag-js-for-gap-primitives.md`)

## Epic 22 — Resizable layout & bulk actions — ✅ shipped (#243)

- [x] **Splitter** *(H/M)* — resizable panes for master-detail layouts
  (`AppLayoutIsland`, `ResourceDetails`) — a defining Cloudscape/enterprise-
  console pattern. Built on `@zag-js/splitter` per ADR 0009; keyboard-resizable
  for free from the state machine. (#243)
- [x] **Action Bar** *(H/S)* — contextual bulk-action toolbar, standalone and
  data-source-agnostic (DataTable had no row-selection state yet at ship
  time — wired together in Epic 23). (#243)

## Epic 23 — DataTable power features — ✅ shipped (#246)

Ant Design Pro's `ProTable` is the most feature-complete admin-table prior art
studied. Absorbs the column-pinning line from Epic 8. Combines with the
existing five-state `useListing` model (loading/error/empty-zero/empty-
filtered/ready) rather than replacing it — that model is already more
rigorous about empty/error UX than ProTable's own docs describe.

- [x] Column pinning *(deferred from #25, Epic 8)* (#246)
- [x] Per-column filter dropdowns (not just the current global text filter) (#246)
- [x] Expandable rows (folded into the same virtualized item list so scroll
  offsets stay accurate — regression-tested after a review cycle caught a real
  coverage gap here) + a computed summary/footer row (#246)
- [x] Sticky header with configurable offset (#246)
- [x] Column-visibility persistence in `localStorage` (SSR-safe, post-mount only) (#246)
- [x] A `request(params, sort, filter) => {data, total}`-shaped contract,
  wired through the real `useListing` state machine, not a parallel one (#246)
- [x] **Download Trigger** — standalone export-button-with-loading-state
  component, wired into `DataTable`'s toolbar via `onExport` (#246)

## Epic 24 — Unified field abstraction (`fieldType`) — ✅ shipped (#247)

The highest-leverage single idea from the study, with no exact equivalent in
the other 5 libraries — inspired by Ant ProComponents' `ProField`
`valueType`. One data-type definition (money, date, select w/ options,
status…) driving `DataTable` cell rendering, filter input, `Form` field, and
`description-list` row — previously four separate, independently-wired
surfaces. Directly accelerates the in-flight service-shell/resource-details/
wizard work (Epic from #202).

- [x] Design the `fieldType` union + shared renderer contract — `src/lib/field-type.ts` (#247)
- [x] Wire `DataTable` columns through it (`ColumnMeta.fieldType`, additive — explicit `cell` always wins) (#247)
- [x] Wire `Form` fields through it (react-hook-form + zod stays underneath, via `FieldFormItem`) (#247)
- [x] Wire `description-list` rows through it (#247)
- [x] Wire filter inputs (`PropertyFilter`) through it *(known gap: date/dateRange fieldType only wires the input widget — `filterByTokens`'s numeric coercion isn't date-aware yet; degrades safely, documented in `docs/component-guidelines/data.md`)* (#247)

## Epic 25 — Generative theming — ✅ shipped (#241)

Four of six studied libraries (Chakra semantic tokens, Astryx `defineTheme()`,
MUI CSS-variables mode, Ant Seed→Map→Alias) derive light+dark from a single
definition; `src/styles/global.css` previously hand-duplicated the full
palette under `:root` and `.dark`.

- [x] Semantic tokens as one `{ base, dark }` definition per token via CSS
  `light-dark()` — same CSS variable names, byte-identical resolved values,
  no build step needed (#241)
- [x] `defineTheme(accentColor)` — derive a full accessible palette from one
  brand color (`src/lib/define-theme.ts`); ties into the re-brand-on-instantiate
  workflow `CLAUDE.md` documents for `create-inceptor-app`; wired into the
  setup script by `npm run init -- --accent` (#241, #326)

## Epic 26 — Agent-consumable component registry — ✅ shipped (#245)

Four independent sources (shadcn's registry+MCP, Ark UI's MCP+`llms.txt`, Ant
Pro's agent-facing guideline docs, Astryx's CLI+MCP+vibe-test harness)
converged on this without coordinating — the idea with the most philosophical
fit for a template whose entire premise is "Claude builds the UI."

- [x] `registry.json` (shadcn-`build`-compatible shape) exposing Inceptor's
  own components, generated from `src/content/gallery.ts` via `npm run gen:registry` (#245)
- [x] An MCP server serving that registry — `mcp-server/`, exposing
  `list_components`/`get_component` tools, verified over real stdio transport (#245)
- [x] Per-component guideline docs in Ant Pro's format — Purpose / When to use
  / API overview / Common mistakes — `docs/component-guidelines/`, covering
  15 of the most-used/most-complex components to start (#245)
- [x] **Verified (2026-08-10) — cross-registry `npx shadcn add` is a
  targeted tactic, not a blanket strategy.** Real installs against a
  `components.json`/Tailwind v4 setup matching Inceptor's own, using live
  Kibo UI registry URLs:
  - Primitive-free items install clean: `kibo-ui.com/r/marquee.json` added
    `src/components/kibo-ui/marquee/index.tsx` with zero `@radix-ui`/`radix-ui`
    imports and its real npm dependency (`react-fast-marquee`) resolved and
    installed.
  - Primitive-coupled items pull Radix straight in, with **no warning from
    the CLI**: `kibo-ui.com/r/dialog-stack.json` added a file importing
    `@radix-ui/react-use-controllable-state` and the consolidated `radix-ui`
    package directly.
  - **The sharper, unanticipated risk**: `kibo-ui.com/r/kanban.json` itself
    is Radix-free (dnd-kit-based), but its own `registryDependencies` —
    `["card", "scroll-area"]` — are bare names, which shadcn resolves against
    the *default Radix-based* shadcn/ui registry since Kibo doesn't redefine
    them. The CLI wrote `src/components/ui/scroll-area.tsx` (Radix) straight
    over the filename Inceptor's own hand-built Base UI `ScrollArea`
    occupies. `card.tsx` happened to land byte-identical (no primitive
    involved, so no damage); `scroll-area.tsx` is a **silent destructive
    overwrite** of an owned file with a real consumer
    (`ShowcaseDisclosure.tsx`) — worse than "adds an unwanted dependency,"
    it swaps the accessibility primitive under an existing import without
    tripping a type error, because both versions export a same-shaped
    `<ScrollArea>` component.
  - **Gap found in centinela's own safety net**: its forbidden-import grep
    (`from ['"]@radix-ui/`) catches `@radix-ui/react-use-controllable-state`
    but misses the bare `from "radix-ui"` form used by `dialog-stack` — the
    pattern should check both.
  - **Reverse direction** (third parties installing *from* Inceptor):
    Inceptor's `registry.json` validates cleanly against the real
    `registry-item.json` JSON Schema for 24 of 25 items; `field-type` fails
    one rule (a `registry:file`-typed entry needs an explicit `target`,
    which it's missing) — a one-line fix, not a structural blocker, so this
    direction would work once hosted.
  - **Verdict**: use cross-registry installs case by case for genuinely
    primitive-free components (icons-style, layout-style, data-viz-style),
    always grepping the installed file for *both* `@radix-ui/` and bare
    `radix-ui` afterward, and always diffing/renaming before letting
    anything land under a `src/components/ui/` filename Inceptor already
    owns. Do **not** treat it as a blanket strategy for filling gaps like
    Kanban/Carousel — even a "primitive-light" top-level component can
    smuggle Radix in through `registryDependencies` you never asked for,
    and neither the CLI nor a filename check alone will catch it.
- [x] *(stretch, validates the whole forja/centinela premise)* A "vibe-test"
  harness — spawn a fresh model session, give it ONLY one component's
  `docs/component-guidelines/` section (no source access), ask it to build a
  working usage example, type-check the result for real against the actual
  component. Astryx runs exactly this against its own docs; Inceptor's
  entire workflow depends on the same property holding.
  `npm run vibe-test` (manual today — see `docs/vibe-test.md`, and "Still
  genuinely deferred" below re: nightly automation).

## Epic 27 — Installable page blocks — ✅ shipped (#249)

Inceptor has islands (`AppLayoutIsland`, `WizardIsland`, `DetailsPageSimple`)
but previously had no complete, installable page compositions — a structural
gap, not a component-count one.

- [x] Login/auth page — `LoginForm` island + `/login`, reuses the existing
  `src/schemas/login.ts` (#249)
- [x] Settings page as an installable block — `SettingsDemo.tsx` formalized
  with a Danger-zone tab, now powers both `/demos/settings` and `/blocks/settings` (#249)
- [x] 2 `AppLayout` sidebar variants (icon-collapse, dual-sidebar) — opt-in
  `sidebarVariant` prop on `AppLayoutIsland`, backward-compatible when omitted (#249)
- [x] Preview/Code toggle per block, reusing `CodeSnippet` — `BlockPreviewToggle.astro`
  (Astro-only, no nested islands) + new `/blocks/*` routes (#249)

## Epic 28 — AI kit refinement — ✅ shipped (#242)

- [x] **Chat auto-scroll** — `ChatThread` had no scroll-anchoring at all
  (reported directly against `/demos/ai-chat`); fixed with a bottom-sentinel
  effect (#188 direct fix), then refined to the full shadcn `MessageScroller`
  behavior — stick to bottom *unless* the user has scrolled up, plus a
  "Nuevos mensajes ↓" jump-to-bottom affordance (#242)
- [x] `shimmer` / `scroll-fade-y` CSS utilities for `streaming-text.tsx`
  (shimmer degrades to static under `prefers-reduced-motion`) (#242)
- [x] **Citation** component — `CitationRef`/`CitationList`, source-attribution
  for AI answers, wired into `ShowcaseAI.tsx` (#242)

## Epic 29a — Desktop packaging via Tauri (opt-in) — ✅ shipped (#290)

An Inceptor-derived project can wrap its static build in a real desktop
app (Windows/macOS/Linux) without every project paying for Rust/Tauri
weight by default. Per `docs/POSITIONING.md` §4, this is a layer-in
command, not an init-time picker option.

- [x] `scripts/add-tauri.mjs` generator + `templates/tauri-desktop/`
  scaffold — merges into an existing project's `package.json`/`.gitignore`
  rather than creating a new project (unlike `scripts/init.mjs`) (#290)
- [x] Minimal Tauri v2 capabilities (`core:default` only) — nothing
  granted beyond a plain window until a project deliberately extends it (#290)
- [x] `docs/runbooks/tauri-desktop.md` — copied into every project that
  runs the generator, covers dev workflow, the cross-origin WebView
  gotcha, and what's deliberately NOT included (signing, auto-update,
  store distribution) (#290)
- [x] `.github/workflows/tauri-desktop.yml` — on-demand (`workflow_dispatch`
  only) build verification across all three desktop OSes, zero secrets,
  zero impact on normal push/PR CI (workflow authored and actionlint-clean;
  first real dispatch pending post-merge — see #290) (#290)

**Design spec:** `docs/superpowers/specs/2026-08-20-tauri-desktop-design.md`

## Epic 29b — Mobile packaging via Tauri, Android — ✅ shipped (#292)

Additive to Epic 29a — Android targets share the same `src-tauri/` Cargo
project the desktop scaffold creates. Unlike desktop, "ship unsigned" was
not viable here (Google Play rejects unsigned uploads outright), so the
signing/credential setup is a required, explicitly human-only follow-up,
not optional disclosure.

- [x] `scripts/add-tauri-android.mjs` — requires `add-tauri.mjs` to have
  already run; reads the existing `identifier` back out rather than
  re-prompting (a Play Store `packageName` locks in permanently at first
  upload) (#292)
- [x] `docs/runbooks/tauri-android.md` — copied into every project that
  runs the generator, includes the full signing/Play Console setup
  walkthrough (#292)
- [x] `.github/workflows/tauri-android.yml` — `workflow_dispatch` for
  build verification (never uploads); a `v*` tag push triggers the real
  signed release, failing loudly if any of 5 required secrets are unset
  (#292)
- [x] *(2026-09-27 follow-up)* Installable APK without Google Play —
  `tauri:android:apk[:debug]` scripts; `workflow_dispatch` uploads an
  installable debug APK with zero secrets; a `v*` tag signs the release
  APK with `apksigner` and attaches APK + AAB to a GitHub Release from a
  separate `contents: write` job; `PLAY_SERVICE_ACCOUNT_JSON` is now
  optional (Play upload skipped with a `::notice` when unset); own icon via
  the `TAURI_ICON_SOURCE` repository variable — see the spec's addendum
- [ ] *(a person, once)* Create the Android keystore, and a Play account if a listing is wanted — see the runbook

**Design spec:** `docs/superpowers/specs/2026-08-20-tauri-mobile-android-design.md`

## Epic 30 — Design quality for instanced projects (#341) — in progress

Generated projects start with a design round before implementation. Inceptor
provides highlight and supporting colours, landing blocks and starting looks
to explore during that round.

- [x] **Design round before planning** *(#336, PR #342)* — `dedalo` sub-agent, `/design`,
  `docs/design/TEMPLATE.md`, and a `centinela` gate (`DESIGN_SPEC_MISSING`).
- [x] **Highlight and supporting brand tokens** *(#337, PR #343)* — derived from the
  accent, covered by the contrast test.
- [x] **Marketing blocks** *(#338, PR #344)* — hero with masked graphic, highlight
  headline, paired cards, level ladder, principles, CTA band. Not in `registry.json` yet.
- [x] **`--look` starting landings** *(#339, PR #345)* — three looks built from the
  blocks. They still read as siblings: making them clearly distinct needs
  look-specific blocks or tokens.
- [~] **The site shows it** *(#340, PR #346)* — looks gallery, blocks, the Buró del
  Pueblo case and the live accent picker shipped. Open: rebuild the home with a
  look (needs its own design round) and screenshots for the case post.
- [x] **Design DNA** — `scripts/design-dna.mjs`: 19 directions × 13 OFL type pairings ×
  eleven axes (pairing, scale, shape, depth, density, motion, neutral, texture, harmony, hero, composition)
  plus hue, seeded per project, contrast-checked for every combination
  (`src/tests/design-dna.test.ts`). `init.mjs --direction/--seed/--set/--avoid/--registry`;
  the design round deals options with `--options N --specimen`. Answers "the looks
  still read as siblings" above.
- [x] **DESIGN.md contract** — every DNA writes `DESIGN.md` (Google's DESIGN.md format:
  YAML tokens + ten sections) and `design/dna.json`; the product's own idea and the voice
  are the project's to write and survive regeneration.
- [x] **Slop scanner** — `npm run design:slop`: colour literals and stock palette classes
  (the DNA cannot reach them), AI-default gradients and faces, eyebrow tics, emoji icons,
  placeholder and cliché copy. Status tokens (`success`, `warning`) added; everything
  `init.mjs` copies is clean (tested).
- [x] **Rendered-page design lint** — `npm run design:review`: screenshots at 390/768/1440 in
  light and dark and a deterministic lint of what the browser computed (type scale,
  spacing grid, targets, line length, heading order, template likeness). Local only.
- [x] **Skills and critic** — `.claude/skills/` (`design-direction`, `frontend-craft`,
  `ux-patterns`, `design-review`), the `momo` critic, `docs/design/ux-ui-playbook.md`
  (rule IDs incl. STAGE-1, SRCH-1, INPUT-1), `docs/design/references.md`; `dedalo`,
  `forja` and `centinela` (`DESIGN_SLOP`) use them. Research:
  `docs/design/research/ux-ui-diversity/`.
- [x] **Components for the three habits** — `CommandPalette` (`suggested`, `recentKey`, arrow keys,
  recovery on no results), `SliderField` (slider + exact field), `EmptyState` `kind`
  (`first-run`, `no-results`, `cleared`); tested, `SliderField` in the form-controls showcase.
- [x] **Design checks over every direction** — `npm run design:matrix`: 18 directions × 2 seeds
  generate, build and pass slop and lint (36/36). `design/tokens.json` (DTCG 2025.10) is written
  with every DNA; `DESIGN_DNA_REGISTRY` makes every new project avoid earlier ones.
- [x] **Component slop cleared** — status colours on `success` / `warning` tokens, emoji glyphs on
  lucide icons; `design:slop src/components` has no findings.
- [x] **Hero media** — the `hero` axis: the landing's picture drawn in code from the tokens
  (`HeroMedia`: exploded view, horizon, orbits, mesh, terrain, device, type poster; `Hero3D`:
  three.js on demand, CSS fallback), two or three heroes per direction, `/blocks/hero-media/`
  showcase; spec `docs/design/2026-12-04-hero-media.md`. Found with `design:matrix`: the 18
  directions shared one skeleton and had no picture.
- [x] **Liquid glass and reading sizes** *(#432)* — glass shows what passes behind it: per-theme
  opacity at the computed minimum (about 52 % light, 64 % dark; floor 45 %), clear glass over the
  brand's own hero art computed against its colours, a floating capsule header with a lit rim, and
  glass menus, popovers, dialogs, sheets and toasts (solid in every other depth). Reading sizes now
  grow with each scale (body 16.5-18px at desktop) so text keeps proportion with the headlines;
  spec `docs/design/2026-12-10-liquid-glass.md`.
- [x] **Motion 15 checked, not adopted** — `motion` stays on 12.x: 15.0's new engine adds about 11
  kB gzip to the islands' smallest Motion import for no feature the scaffold uses (decision and
  numbers in `docs/design/references.md`). `motion-hidden` now counts effective opacity under 1 %
  as hidden, since v15 mounts `opacity: 0` as `0.001`.
- [x] **Phone review that matches a phone** — `design:review` emulates touch at phone widths
  (so `pointer-coarse:` 44 px targets are measured as a phone renders them) and leaves fixed
  first-visit notices (`data-transient-notice`) out of the screenshots. The site's remaining small
  targets on phones were fixed (home and footer links, the gallery's search and filter, the
  feedback button, which measured 43 px under the compact density).
- [x] **The site wears its own DNA** *(#340)* — the home rebuilt from the approved round
  (`docs/design/2026-12-16-inceptor-home.md`): direction A, the specimen wall, on the `swiss` DNA
  applied site-wide. The H1 says the product ("One scaffold. Every product looks like itself."), four
  look tiles draw the same card from four directions' real tokens at build time (static, no JS),
  the eleven axes show their values, the numbers strip keeps "0 KB JS" and one count. Found on the
  way: under a `compact` density `min-h-6` and `min-h-11` measured 21.6 and 39.6 px; target sizes
  are now fixed, whatever the density. `data-design-specimen` keeps a deliberate specimen out of
  the page's type lint.
- [x] **The design loop, run end to end** *(#390)* — a generated project taken through dedalo,
  forja, `design:review`, centinela and momo: the gate refused the unapproved redesign and the
  review caught a sideways scroll no agent saw. Fixes from the run: `overflow-x` names the
  element that sticks out; `--accent` and `--set` hold for every dealt option; `design:dna
  --help`; `design:review` reviews sketches from disk; dedalo reads budgets and language and
  decides identity before composition; forja and centinela work in a generated project. Report:
  `docs/design/research/design-loop-2026-12-16.md`.
- [x] **Base UI stable** *(#381)* — `@base-ui/react` 1.9 replaces the rc package; the axe and
  screen-reader allowlists for its rc bugs are gone, and both specs pass.
- [x] **M3 and HIG tokens and behaviours** *(#425, #426, #427)* — state layers: the `state-layer`
  utility (hover 8 %, focus 10 %, pressed 10 %, dragged 16 %, a veil of the content colour) on
  buttons, toggles, tabs and menu items instead of hover fills, and one disabled opacity
  (`--state-disabled`); M3's motion names (`--duration-short|medium|long`, `--ease-standard|exit`)
  over the role tokens; `design:slop` `raw-duration` and `raw-easing`. Type roles
  (`type-display` … `type-label`: size, leading, tracking and weight) in CSS, DESIGN.md and
  `tokens.json`; surface tiers (`bg-surface-container-lowest` … `-highest`, text 4.5:1 on each),
  with popovers on the high tier in dark so a menu separates from a card; window size classes
  (`medium:`, `expanded:`, `large:`, `extra-large:`) beside Tailwind's breakpoints. Appearance
  follows the system by default with a three-way switcher (system, light, dark); `<Kbd
  keys={['mod','K']}>` shows ⌘ or Ctrl by platform; bottom sheets have a grabber (drag down to
  close, tap or Enter as the alternative).
- [x] **Motion quality** — motion has rules and tokens, not just a duration. Role tokens in every
  DNA (`--duration-press`, `-tooltip`, `-menu`, `-dialog`, `-exit`; `--ease-out`, `--ease-in-out`,
  `--ease-drawer`, `--ease-enter` for overshoot on hover and entrances only), in CSS,
  `tokens.json` and DESIGN.md. Playbook `MOTION-6` to `MOTION-10` (frequency, grow from the trigger,
  interruptible, hover only where there is hover, light staggers), after Emil Kowalski's skills
  (MIT). `design:slop` flags `transition-all` (error), `ease-in`, `scale(0)`, long and layout
  transitions, ungated hover movement and `transition-[transform]` beside Tailwind v4's `scale-*`;
  `design:review` adds a motion pass (reduced motion off), a 320 px pass, touch-target spacing, box
  nesting, text left hidden, and `--states` focus and hover screenshots. Found on the way: every
  menu, popover and dialog only faded and the sheet never slid (v4's `scale` and `translate` are
  their own properties); the phone header showed the GitHub link it meant to hide;
  `/how-it-works/` scrolled sideways at 320 px. Playwright CLI and MCP documented for interactive
  checks (`docs/design/playwright-agents.md`).
- [x] **AI-slop audit and taste rules** *(#416–#418)* — `design:slop` splits measurable rules
  from **taste** (opinion from shared "AI slop" lists: reported, never failing, switchable per
  project in `design/slop.json`; playbook `SLOP-14`, `SLOP-15`). Owner's decisions on what the
  generator hands out by default: Instrument Serif only in `quiet`, the `mesh` glow hero canonical
  only in `glass`, the painted headline phrase off unless `init --highlight`; spec
  `docs/design/2026-12-09-slop-audit.md`.
- [x] **Section composition** *(#386)* — the `composition` axis (`stack`, `bento`, `scroller`,
  `editorial`, `timeline`), two or three per direction, `SectionComposition` block (HTML and CSS
  only, a labelled scroller region), `/blocks/composition/`; spec
  `docs/design/2026-12-08-section-composition.md`, playbook `VIS-12`. Applies to the steps section
  only; cards and principles are a follow-up.
- [~] **Verification** — Firefox 159 checked by hand (glass blur, `data-glass=off`, reduced
  motion without WebGL; #388) and the visual workflow now runs Firefox and WebKit. A generated
  project passed `check`, `design:slop` and `design:review --strict`, and its findings
  (phone targets, colour count) are fixed in #412 (#390). Open: real Safari and iPhone/PWA
  (#388, #411) and a live dedalo → forja → momo → centinela cycle (#390).
- [x] **Template debt the scanner found** — status chips moved to tokens and blur removed from
  content cards in the pages (#385); `npm run design:slop src/pages` reports no findings.
- [x] **Glass and platforms** — research on Liquid Glass, Material 3 Expressive and Android,
  Apple HIG, Fluent, Carbon, Polaris, Primer, Atlassian, SLDS 2, Spectrum 2, GOV.UK/USWDS
  (`docs/design/research/glass-and-platforms/`). Shipped: `depth: glass` with a computed
  safe opacity and solid fallbacks, `texture: aurora`, `motion: spring` (CSS `linear()`),
  directions `glass`, `expressive`, `workspace`, `friendly`, clone fingerprints, `soft` off
  shadcn's radius, `prefers-contrast: more` and safe-area handling, playbook `GLASS-*` and
  `PLAT-*` rules.
- [x] **Platform follow-ups, part 1** — `theme-color` per theme from the DNA's page
  background, switched by the layout script and the theme store; `design:review --touch-target 48`
  for Android.
- [x] **Tactile bevel** — `depth: bevel` (lit edge: inner highlight, inner lowlight, tight drop) and
  the `bevel` direction (Polaris idea, original values and a clone warning in its don'ts).
- [~] **Platform follow-ups, part 2** — #384 adds the macOS overlay title bar
  (`add-tauri --chrome overlay`) and the Android back handler; the generated desktop and Android
  Tauri configuration was verified in #397. Open: run them on a Mac and an Android device (#389);
  what native app menu Tauri 2 gives by default is still unchecked.
- [ ] **Directions that need more than tokens** — 8 of the 22 in the taxonomy need components or assets (kinetic type, 3D, collage…)

## Epic 31 — Hardening and CI cost (Nov 2026)

Fixes and guardrails from the November 2026 hardening pass, mostly driven by
real instanced projects and by the cost of running CI on every push. Each item
carries its issue and, where different, its PR.

- [x] **Generated projects pass their own gates** — `create-inceptor-app` output passes `npm run check` with dependency versions taken from the template (#318); generated CI only runs jobs the project has, backend tests are hermetic and never target the template repo (#320); generated `deploy.yml` is valid YAML (#325); `--lang`/`--site`, sitemap, `robots.txt` and stack rules in the generated `CLAUDE.md` (#322)
- [x] **Hermetic server tests** — `server-node` and `server-flask` tests no longer depend on `GITHUB_TOKEN` (#319)
- [x] **Feedback redaction** — issue reports redact query strings and fragments from URLs (#321)
- [x] **Visual smoke tolerates GitHub API rate limits** (#323); **ThemeToggle** keeps a constant localized name and uses `aria-pressed` (#324)
- [x] **`--accent` re-branding** — `npm run init -- --accent` re-brands the palette, favicon and theme-color (#326, PR #332)
- [x] **Self-hosted fonts** — no request to Google Fonts, metric-matched fallbacks (#327, PR #333)
- [x] **Brand recipe and lessons** — brand page template, theme-aware graphics recipe, four lessons (#328, PR #331)
- [x] **CI cost guardrails** — daily budget breaker, changes gate, opt-in push guard hook, `AGENTS.md` CI budget rules and `docs/runbooks/ci-cost.md`; the heavy visual job moved to dispatch + weekly (#334, PR #335)
- [x] **Dependency batches** — Dependabot updates batched and verified together (#348, #371)
- [x] **Per-page static JS budgets** — `npm run check:budgets` gates the gzipped static JS of every built page (#351, PR #352)
- [x] **Screen-reader layers** — live-region observer, aria-tree invariants, virtual screen reader and a browser smoke (#353, PR #354)
- [x] **View-transition abort guard** — aborted cross-document transitions no longer surface as console errors (#355, PR #356)
- [x] **Offline writes kit** — opt-in "writes require a connection" kit and recipe (#357, PR #358)
- [x] **Label-in-name fixes** — search button, docs edit link and file dropzone (#368, PR #369)
- [x] **axe engine pin** — `src/tests/axe-gate-pin.test.ts` fails the PR that changes the engine the browser gate was last verified on (#370, PR #372)
- [x] **Header reflow** — the site header wraps on phones and tablets instead of overflowing (#373, PR #374)
- [x] **Documentation sync** — `CLAUDE.md`, `README.md`, `ROADMAP.md`, `docs/COMPONENTS.md` and the site copies brought back in line, with the Stack table generated from `package.json` (#377)
- [ ] Playwright image drift: `scripts/refresh-baselines.sh` and `CONTRIBUTING.md` pin `v1.60.0-noble` against `@playwright/test` 1.65.1 (see Epic 1)

## Epic 29c — iOS packaging via Tauri — not yet started

Follow-up to Epic 29b. Needs a Mac CI runner, a $99/year Apple Developer
Program membership, and a materially different signing/provisioning flow
(Xcode-based, not keytool/jarsigner) — deferred for the same reason the
sibling `watchboard` repo's reference plan deferred it.

## Not now, and why

Ideas that were open boxes and that nobody is waiting for. They are written down
so they are not proposed again without new reasons. The longer notes are in the
history of this file.

- **Percy or Chromatic**: our own baselines do the job. Look again if screenshots start to differ between machines.
- **A plugin that wraps every island in an ErrorBoundary**: one island is left to wrap, and the plugin is more code than the wrap.
- **A logo drawn by a designer**: needs a designer.
- **An `etico` sub-agent**: `centinela` already asks for the Stakeholder Analysis. Write the agent when doing it by hand hurts.
- **TypeDoc for `src/lib/*`, and "Was this helpful?" on each page**: nobody has asked, and the FeedbackFAB takes comments today.
- **Serverless deploy targets** (Workers, Lambda), with rate limits and a spam filter: nobody has asked. The handlers were written so they can move.
- **Rich text, Carousel, Lightbox, Code block, advanced charts**: each brings a heavy dependency, so each project decides. The catalogue says how.
- **Mentions, Cascader, Transfer, QR, Tour, Watermark, Segment Group, Listbox, JSON tree, Timer, Floating panel, Signature pad, Image cropper**: built when a real screen needs one.
- **Marquee, Angle slider, Swap**: they belong to marketing and creative tools, not to admin screens.
- **Kanban, Gantt**: project-management tools, not general admin. If one is needed, Kanban ports cleanly from Kibo UI (MIT); its Gantt brings `jotai`, which this repo does not use.
- **A full event scheduler**: drag, resources and recurring events are a project of their own, or a paid licence. A month grid with a list of events is the version worth a try.
- **An init prompt that asks "lean, governed or teaching"**: see Epic 20.

---

## Status legend

- `[ ]` open · `[~]` partial (detail in the line) · `[x]` done (carries the PR #)

## Process

1. An idea is one line here, under its epic. It is not an issue yet.
2. It becomes an issue (`npm run new-issue`) when it enters **Now**, in its place in the order.
3. If **Now** is full or the phase has started, say in **In and out** what leaves.
4. On merge, take it off the list. If it was an idea here, check its box and append the PR #.
5. When the goal is met, write the next one: one sentence, before choosing its issues.
