# inceptor — Claude Code Context

## Repository purpose

A web starter template built around **Inceptor**. Every
feature ships as: GitHub issue → Claude triages → PR → merge → deploy. The
FeedbackFAB lets real users file issues with diagnostics pre-filled.

## CI budget (read `AGENTS.md`)

Actions minutes are money. Read the **CI budget** section of `AGENTS.md`
before pushing: validate locally, push once per ready PR (draft while
iterating), never add the `ci:override` label, ask before anything that
triggers more than ~10 CI runs. Runbook: `docs/runbooks/ci-cost.md`.

The gates behind these rules live in code: `scripts/ci-budget.mjs` (daily
breaker), `scripts/ci-changes.mjs` (docs-only path filter),
`scripts/check-budgets.mjs` (per-page JS budgets, run by `npm run check`) and
`.claude/hooks/ci-push-guard.mjs` (opt-in hook that asks for confirmation once
several CI-triggering commands ran in a day).

## Active integration

Integration complete; `INTEGRATION-PLAN.md` is the historical record of every
phase (0–7) that brought this repo from a bare Astro 4 + Tailwind 3 starter to
the full UI stack now in place.

## Stack (installed)

<!-- stack:start -->
<!-- Generated from package.json by scripts/sync-stack-versions.mjs. Do not edit by hand; run `npm run gen:stack`. -->

| Package | Version | Role |
|---|---|---|
| `@astrojs/markdown-remark` | `^7.4.0` | Runs our rehype plugin on Markdown (Astro 7 has another pipeline) |
| `@astrojs/mdx` | `^8.2.1` | MDX support for docs and blog content |
| `@astrojs/react` | `^7.1.11` | React 19 integration for interactive islands |
| `@base-ui/react` | `^1.9.0` | Shadcn primitives (NOT Radix); stable successor of @base-ui-components/react |
| `@fontsource-variable/fraunces` | `^5.3.0` | Self-hosted display webfont (no request to Google Fonts) |
| `@fontsource-variable/hanken-grotesk` | `^5.3.0` | Self-hosted body webfont |
| `@fontsource-variable/jetbrains-mono` | `^5.3.0` | Self-hosted monospace webfont |
| `@hookform/resolvers` | `^5.4.0` | Zod resolver for `<Form>` |
| `@nanostores/react` | `^1.1.0` | React bindings for Nano Stores (cross-island state) |
| `@tailwindcss/vite` | `^4.3.5` | Vite plugin for Tailwind v4 (NOT `@astrojs/tailwind`) |
| `@tanstack/query-persist-client-core` | `^5.108.8` | Query cache persistence |
| `@tanstack/react-query` | `^5.108.8` | Per-island Query client |
| `@tanstack/react-table` | `^8.21.3` | `<DataTable>` engine |
| `@tanstack/react-virtual` | `^3.15.3` | `<DataTable>` row virtualization |
| `@zag-js/editable` | `^1.49.5` | Editable primitive, allowed by ADR 0009 (not Radix) |
| `@zag-js/react` | `^1.49.5` | Zag.js React adapter, allowed by ADR 0009 (not Radix) |
| `@zag-js/splitter` | `^1.49.5` | Splitter primitive, allowed by ADR 0009 (not Radix) |
| `astro` | `^7.5.3` | Islands architecture — ships zero JS by default |
| `class-variance-authority` | `^0.7.1` | Variant API for shadcn |
| `clsx` | `^2.1.1` | `cn()` helper in `src/lib/utils.ts` |
| `idb-keyval` | `^6.2.5` | IndexedDB persister backend |
| `lucide-react` | `^1.82.0` | Icons |
| `motion` | `^12.40.0` | React animations (LazyMotion + domAnimation); import from `motion/react` |
| `nanostores` | `^1.4.2` | Cross-island state |
| `react` | `^19.2.7` | Only for interactive islands |
| `react-day-picker` | `^10.0.1` | Calendar and date-picker engine |
| `react-dom` | `^19.2.8` | Only for interactive islands |
| `react-hook-form` | `^7.92.0` | `<Form>` state |
| `recharts` | `^3.8.1` | Charts (lazy chunk) |
| `sucrase` | `^3.35.1` | In-browser TS/JSX transform for the Playground island |
| `tailwind-merge` | `^3.6.0` | `cn()` helper in `src/lib/utils.ts` |
| `tailwindcss` | `^4.3.3` | Styling (via `@tailwindcss/vite`) |
| `tailwindcss-motion` | `^1.1.1` | CSS-only motion utilities (`@plugin` directive) |
| `three` | `^0.180.0` | WebGL scenes for the on-demand 3D hero |
| `zod` | `^4.4.3` | Schemas for every cross-boundary type; `z.infer` for the type |
| `@anthropic-ai/sdk` (dev) | `^0.117.1` | Feedback/triage tooling (dev only) |
| `@astrojs/check` (dev) | `^0.9.12` | `npm run check:astro` diagnostics |
| `@astrojs/sitemap` (dev) | `^3.7.8` | Sitemap generation at build |
| `@axe-core/playwright` (dev) | `^4.14.1` | Axe accessibility passes in the browser specs |
| `@fontsource-variable/albert-sans` (dev) | `^5.3.0` | Self-hosted sans serif used by the design catalogue |
| `@fontsource-variable/archivo` (dev) | `^5.3.0` | Self-hosted display sans serif used by the design catalogue |
| `@fontsource-variable/atkinson-hyperlegible-next` (dev) | `^5.3.0` | Self-hosted high-legibility sans serif used by the design catalogue |
| `@fontsource-variable/bodoni-moda` (dev) | `^5.3.0` | Self-hosted high-contrast display serif used by the design catalogue |
| `@fontsource-variable/bricolage-grotesque` (dev) | `^5.3.0` | Self-hosted webfont for a look preset |
| `@fontsource-variable/fredoka` (dev) | `^5.3.0` | Self-hosted rounded display sans serif used by the design catalogue |
| `@fontsource-variable/funnel-display` (dev) | `^5.3.0` | Self-hosted display sans serif used by the design catalogue |
| `@fontsource-variable/funnel-sans` (dev) | `^5.3.0` | Self-hosted sans serif used by the design catalogue |
| `@fontsource-variable/ibm-plex-sans` (dev) | `^5.3.0` | Self-hosted body sans serif used by the design catalogue |
| `@fontsource-variable/instrument-sans` (dev) | `^5.3.0` | Self-hosted sans serif used by the design catalogue |
| `@fontsource-variable/martian-mono` (dev) | `^5.3.0` | Self-hosted monospace used by the design catalogue |
| `@fontsource-variable/newsreader` (dev) | `^5.3.0` | Self-hosted editorial serif used by the design catalogue |
| `@fontsource-variable/nunito` (dev) | `^5.3.0` | Self-hosted rounded body sans serif used by the design catalogue |
| `@fontsource-variable/public-sans` (dev) | `^5.3.0` | Self-hosted body sans serif used by the design catalogue |
| `@fontsource-variable/rethink-sans` (dev) | `^5.3.0` | Self-hosted sans serif used by the design catalogue |
| `@fontsource-variable/source-code-pro` (dev) | `^5.3.1` | Self-hosted monospace used by the design catalogue |
| `@fontsource-variable/source-sans-3` (dev) | `^5.3.1` | Self-hosted body sans serif used by the design catalogue |
| `@fontsource-variable/source-serif-4` (dev) | `^5.3.1` | Self-hosted body serif used by the design catalogue |
| `@fontsource/ibm-plex-mono` (dev) | `^5.3.0` | Self-hosted monospace used by the design catalogue |
| `@fontsource/instrument-serif` (dev) | `^5.3.0` | Self-hosted display serif used by the design catalogue |
| `@fontsource/young-serif` (dev) | `^5.3.0` | Self-hosted display serif used by the design catalogue |
| `@guidepup/virtual-screen-reader` (dev) | `^0.33.0` | Screen-reader layer in tests |
| `@lhci/cli` (dev) | `^0.16.1` | Lighthouse CI |
| `@playwright/test` (dev) | `^1.66.1` | Visual, a11y and keyboard specs (`tests/visual/`) |
| `@testing-library/jest-dom` (dev) | `^8.0.0` | DOM matchers for component tests |
| `@testing-library/react` (dev) | `^16.3.3` | Behavior tests for React islands |
| `@testing-library/user-event` (dev) | `^14.6.15` | User-interaction simulation in tests |
| `@types/node` (dev) | `^25.9.2` | Node typings |
| `@types/react` (dev) | `^19.2.17` | React typings |
| `@types/react-dom` (dev) | `^19.2.4` | React DOM typings |
| `@types/three` (dev) | `^0.180.0` | Three.js typings for the 3D hero |
| `@typescript-eslint/eslint-plugin` (dev) | `^8.67.0` | ESLint TypeScript rules |
| `@typescript-eslint/parser` (dev) | `^8.66.0` | ESLint TypeScript parser |
| `@vite-pwa/astro` (dev) | `^2.0.5` | PWA + service worker + offline cache |
| `@vitest/expect` (dev) | `^4.1.8` | Vitest assertion typings |
| `eslint` (dev) | `^9.39.5` | Lint (`npm run lint`) |
| `eslint-plugin-jsx-a11y` (dev) | `^6.10.2` | Static accessibility lint for JSX |
| `eslint-plugin-react-hooks` (dev) | `^7.1.1` | Hooks rules for islands |
| `fontkit` (dev) | `^3.0.0` | Outlines the wordmark font for the brand kit (`npm run brand:kit`) |
| `jsdom` (dev) | `^29.1.1` | DOM environment for Vitest |
| `npm-run-all` (dev) | `^4.1.5` | Runs `check` sub-scripts in parallel and in series |
| `pagefind` (dev) | `^1.5.2` | Static site search index built after `astro build` |
| `prettier` (dev) | `^3.10.3` | Formatting (`npm run format:check`) |
| `prettier-plugin-astro` (dev) | `^0.14.1` | Prettier support for `.astro` files |
| `sharp` (dev) | `^0.35.6` | Image processing at build |
| `typescript` (dev) | `^6.0.3` | Strict mode |
| `vitest` (dev) | `^5.1.2` | Tests |
| `node` (engines) | `>=22.23.4` | Runtime |

npm scripts (see `package.json`): `dev`, `server:flask`, `server:node`, `build`, `build:no-search`, `preview`, `check:astro`, `check:pragmas`, `check:secrets`, `check:links`, `check:budgets`, `check`, `type-check`, `test`, `test:watch`, `tdd`, `test:visual`, `test:visual:update`, `a11y`, `a11y:sr`, `keyboard-nav`, `ux:check`, `format`, `format:check`, `lighthouse`, `perf`, `refresh-baselines`, `monday`, `ship`, `doctor`, `docs`, `new-issue`, `init`, `add-tauri`, `add-tauri-android`, `brand:kit`, `design:companion`, `design:dna`, `design:review`, `design:slop`, `design:matrix`, `gen:catalog`, `gen:stack`, `gen:registry`, `vibe-test`, `lint`, `prepare`, `hooks:install`.
<!-- stack:end -->

The table above is generated from `package.json` by
`scripts/sync-stack-versions.mjs` — never edit it by hand; change
`package.json` (or a role in the script) and run `npm run gen:stack`.
`src/tests/stack-table-drift.test.ts` fails when the package set drifts.

- `@zag-js/*` is allowed by [ADR 0009](docs/decisions/0009-zag-js-for-gap-primitives.md)
  for primitives Base UI does not cover; it is not Radix.
- `workbox-window` is **not** a direct dependency: it is installed
  transitively by `@vite-pwa/astro`, so it is absent from the table on purpose.
- `@radix-ui/*`, `@tremor/react`, `framer-motion`, and `@astrojs/tailwind` are intentionally absent (see warnings below).

## File organization

- `src/components/ui/` — shadcn primitives (owned, copy-pasted)
- `src/components/ui/charts/` — Recharts wrappers themed to shadcn CSS vars
- `src/components/blocks/` — Astro page blocks (`CtaBand`, `HeroGraphic`, …) used by `/blocks/marketing` and `/looks`
- `src/components/gallery/` — gallery chrome (`CodeSnippet`, `BlockPreviewToggle`)
- `src/components/marketing/` — marketing pieces (`StatusBadgeStrip`, `TimelineStage`)
- `src/components/docs/` — docs chrome (`DocsSidebar`, `DocsSearch`)
- `src/components/islands/` — React islands (hydrated via `client:*` directives)
- `src/components/common/` — Astro components shared across pages (FeedbackFAB lives here)
- `src/layouts/` — Astro layouts
- `src/lib/` — utilities (`cn()`, `queryClient`, etc.)
- `src/stores/` — Nano Stores for cross-island state
- `src/styles/global.css` — Tailwind v4 import + CSS vars + dark-mode tokens
- `src/pages/` — Astro pages (routes)
- `src/tests/` — Vitest tests for pages, configs, and docs
- `src/types/` — shared TypeScript types
- `src/schemas/` — Zod schemas for every cross-boundary type (`z.infer` for the type)
- `src/content/` — content collections (docs, blog) plus `gallery.ts`, the manifest every new component is added to
- `src/i18n/` — EN/ES UI strings
- `scripts/` — repo tooling (`init.mjs`, generators, CI gates)
- `server-node/`, `server-flask/` — optional self-hosted backend archetypes (ADR 0006)
- `mcp-server/` — MCP server that exposes `registry.json` to coding agents
- `templates/` — scaffolding templates (e.g. `tauri-desktop`) copied by the `add-tauri*` scripts
- `registry.json` — shadcn-style component registry, generated by `npm run gen:registry`
- `.claude/{agents,commands,hooks,checklists}` — sub-agents, slash commands, push guard and ethics checklist

## Path aliases

`@/*` → `./src/*` — configured in `tsconfig.json`; required by the shadcn CLI.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | local dev server (port 4321) |
| `npm run build` | production build |
| `npm run preview` | preview the production build |
| `npm run check` | the full local gate: `check:astro`, `type-check`, `test`, `lint`, `check:pragmas` and `check:secrets` in parallel, then `build` and `check:budgets` in series |
| `npm run check:budgets` | per-page JS budgets against `dist/` (run after `build`) |
| `npm run check:pragmas` | fails on a `@ts-nocheck` / `@ts-expect-error` without a ` -- reason` |
| `npm run type-check` | `tsc --noEmit` |
| `npm run test` | Vitest |
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier check (not part of `check` or any workflow) |
| `npm run a11y` | Playwright axe + screen-reader specs (browser; CI runs them only in `visual.yml`) |
| `npm run a11y:sr` | screen-reader layer only |
| `npm run gen:catalog` | regenerate `docs/component-catalog.md` from `src/content/gallery.ts` |
| `npm run gen:stack` | regenerate the Stack table from `package.json` (`-- --check` to verify) |
| `npx shadcn@latest add <component>` | add a shadcn/ui component |
| `npx astro add <integration>` | add an Astro integration |

Everything else (`init`, `ship`, `doctor`, `test:visual`, `perf`, …) is listed in
the `scripts` block of `package.json`.

## Inceptor conventions

- **Branch naming**: `phase-N/issue-NNN-short-slug`
  (e.g. `phase-0/issue-001-upgrade-astro-5`)
- **Commit messages**: Conventional Commits + issue ref
  (`feat(ui): add Button component (#6)`)
- **PR title**: same as the issue title; PR body must include `Closes #N`
- **Issue labels**: `phase-0` through `phase-7`, plus one of `type:chore`,
  `type:feat`, `type:docs`
- **Milestones**: `v0.2 - Stack modernization` through `v1.0 - Inceptor-aware stack`

## Workflow: Claude Code orchestration + Inceptor sub-agents

This repo ships five project-specific sub-agents under `.claude/agents/`. There
is **no** native `/goal` loop — the main Claude Code session is the orchestrator.
In a normal conversation, Claude triages an issue and dispatches the sub-agents
(via the Task tool) to plan, implement, and validate the work, then opens a PR.

### Sub-agents (invoked via the Task tool)

- **dedalo** — runs a design round before UI work is planned: profiles the
  product, deals design DNA options (`npm run design:dna -- --options 3 …`),
  sketches several directions under `docs/design/sketches/`, helps you pick one,
  and records the decision in a spec (`docs/design/`, from `TEMPLATE.md`). Does
  not write product code. `/design` dispatches it. In a generated project,
  `/product` comes first and writes `docs/PRODUCT.md`.
- **prometeo** — reads the GitHub issue, its approved spec and `docs/lessons.md`,
  and returns an ordered, dependency-aware execution plan. Does not write code.
- **forja** — implements a single issue: writes code, runs `npx` commands, makes
  atomic commits on a feature branch. Does not validate or open PRs.
- **centinela** — validates forja's work (build, type-check, tests,
  forbidden-import scan, `design:slop`) and returns APPROVED or REJECTED.
- **momo** — design critic: reads the screenshots and lint report of
  `npm run design:review` against `DESIGN.md`, the spec and the UX playbook,
  and returns ranked findings with rule IDs. Advisory, read-only.

`.claude/hooks/guard-paths.mjs` (wired in `.claude/settings.json`) blocks writes
outside the territory `.claude/ownership.json` gives each agent but forja;
`npm run doctor` proves it still blocks.

### How the orchestration runs

The main session drives the loop, one issue at a time:

0. For work that changes what a page looks like, **dedalo** runs the design
   round first and you approve its spec. `centinela` rejects a page or layout PR
   that cites no approved spec (`DESIGN_SPEC_MISSING`).
1. **prometeo** says whether each issue is ready, what it would have to assume, and
   in what order to build; you answer and approve. The session writes your answers
   in the issue, under `### Decisions`: forja and centinela never see the chat.
2. **forja** implements a single issue on a feature branch with atomic commits.
3. **centinela** validates, checks each criterion of the issue itself, and returns
   APPROVED or REJECTED. On REJECTED it emits
   a routing token (`RETRY_FORJA`, `NEEDS_HUMAN`, or `BLOCKED_UPSTREAM`) the
   session reads to re-dispatch forja, escalate to you, or stop.
4. On APPROVED, the session pushes the branch and opens a PR that closes the issue,
   with centinela's criteria table and what nobody verified. If people see or touch
   the change, it points you to `.claude/checklists/before-merge.md`.

After a page is built, the `design-review` skill runs the deterministic checks
and dispatches **momo** before the PR.

### Design system for every instanced project (Epic 30)

Each generated project gets its own **design DNA** instead of the scaffold's
look: a direction from `docs/design/directions.md` (19, each with do's and
don'ts) varied by a seed across eleven axes — type pairing (13 self-hosted OFL
pairings), scale, shape, depth, density, motion, neutrals, texture, colour
harmony and **hero** (the landing's picture, drawn in code: exploded view,
horizon, orbits, mesh, terrain, device, type poster, or WebGL on demand;
`HeroMedia` + `Hero3D`, spec `docs/design/2026-12-04-hero-media.md`) and
**composition** (the sections below it: stack, bento, scroller, editorial, timeline;
`SectionComposition`, spec `docs/design/2026-12-08-section-composition.md`) — plus the
brand hue. Accessibility is not an axis: every combination
clears 4.5:1 in both themes (`src/tests/design-dna.test.ts`).

- `scripts/design-dna.mjs` (`npm run design:dna`) — deal options for a design
  round (`--options 3 --directions … --specimen …`), apply one (`--write`:
  managed block at the end of `src/styles/global.css`, `design/dna.json`,
  `DESIGN.md`, font imports), avoid earlier projects (`--avoid`, `--registry`).
  `init.mjs --direction <id> [--seed] [--set axis=value]` does it at birth.
  A seeded hue never lands on a major design system's font + hue + shape
  fingerprint (clone check); directions borrow those systems' rules, not
  their faces.
- `.glass` (in `global.css`) is chrome only — header, menus, dialogs. It is
  solid unless the DNA's depth is `glass`, where the engine computes an
  opacity that keeps text at 4.5:1 over any backdrop; it turns solid again
  under `prefers-reduced-transparency`, `prefers-contrast: more`, forced
  colours or `<html data-glass="off">`.
- `DESIGN.md` — the design contract in Google's DESIGN.md format (YAML tokens,
  ten sections). Agents read it before writing UI.
- `design/tokens.json` (W3C Design Tokens) is written with every DNA;
  `DESIGN_DNA_REGISTRY=<file.jsonl>` makes new projects avoid earlier ones.
  `npm run design:matrix` (maintainers) generates and checks a project per direction.
- `scripts/design-slop.mjs` (`npm run design:slop`) — source scan: colour
  literals and stock palette classes (the DNA cannot reach them; status colours
  are `success` / `warning` / `destructive` tokens), AI-default gradients and
  faces, eyebrow tics, emoji icons, placeholder and cliché copy, and motion
  outside the `MOTION-*` rules (`transition-all`, `ease-in`, `scale(0)`, long
  or layout transitions). Motion uses the DNA's role tokens
  (`duration-(--duration-menu)`, `ease-drawer`); in Tailwind v4 `scale-*` and
  `translate-*` need `transition-[opacity,scale]`, not `transition-[transform]`.
- `scripts/design-review.mjs` (`npm run design:review`) — screenshots at
  390/768/1440 in light and dark plus a deterministic lint of the rendered page,
  a motion pass (reduced motion off), a 320 px overflow pass and, with
  `--states`, focus and hover screenshots. Local only, never CI. Interactive
  checks with Playwright CLI or MCP: `docs/design/playwright-agents.md`.
- Skills in `.claude/skills/`: `criteria-check`, `design-direction`, `frontend-craft`,
  `ux-patterns`, `design-review`, `test-design`. Rules with IDs: `docs/design/ux-ui-playbook.md`;
  inspiration policy: `docs/design/references.md`; research:
  `docs/design/research/ux-ui-diversity/` and
  `docs/design/research/glass-and-platforms/` (Liquid Glass, Material 3
  Expressive and Android, Apple HIG, Fluent, Carbon, Spectrum, GOV.UK…).

Repeat until the scope is shipped. A typical kickoff is just a plain request, for
example: "Land issue #N — PR open against `main`,
centinela APPROVED, branch named per the plan."

## Critical warnings — read before touching code

1. ❌ **NEVER install `@astrojs/tailwind` for v4** — it doesn't exist. Tailwind
   v4 goes through `@tailwindcss/vite` directly.
2. ❌ **NEVER use React Context for state shared between islands** — Astro's
   partial hydration breaks Context across islands. Use Nano Stores.
3. ❌ **NEVER wrap the whole app in one `client:load` island** — that defeats
   Astro. Use `client:idle` / `client:visible` for non-critical islands.
4. ❌ **NEVER mix Radix and Base UI primitives in the same component** — pick
   one per component. Prefer Base UI for new code; Radix has slowed since the
   WorkOS acquisition.
5. ❌ **NEVER copy Tremor from `@tremor/react`** — use Tremor Raw (copy-paste).
   Tree-shakes naturally and you own the source.
6. ❌ **NEVER import from `framer-motion`** — Framer Motion merged with
   Motion One into the `motion` package (Dec 2024). Always import from
   `motion/react`.

## shadcn/ui + Astro: the compound-component gotcha

Components that compose multiple parts and share state — `Dialog`, `Tabs`,
controlled `DropdownMenu`, `Toast` — **cannot span multiple islands**. Astro
hydrates each `client:*` boundary as its own React root, so a `<Dialog>` wrapper
in one island won't see a `<DialogContent>` in a separate island.

### Wrong

```astro
---
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';
---
<DialogTrigger client:load>Open</DialogTrigger>
<DialogContent client:load>...</DialogContent>
```

Each `client:*` creates a separate React root; trigger and content cannot share state.

### Right

Wrap the whole composition in **one** React file under `src/components/islands/`:

`src/components/islands/MyDialogIsland.tsx`:

```tsx
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';

export default function MyDialogIsland() {
  return (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>...</DialogContent>
    </Dialog>
  );
}
```

Then hydrate as a single island in the page:

```astro
<MyDialogIsland client:visible />
```

This is what `src/components/islands/ShowcaseDialog.tsx`, `ShowcaseTabs.tsx`,
`ShowcaseDropdown.tsx`, `ShowcaseToast.tsx`, and `ShowcaseForm.tsx` all do today.

## Island lifecycle discipline

React islands that attach event listeners, start intervals, or create observers
**must clean up all side-effects when the component unmounts.** Stale listeners
are the most common memory leak in island-heavy Astro pages, and they are
especially dangerous if Astro's `<ClientRouter />` is ever adopted (the old
island unmounts but its listeners persist).

Navigation uses **cross-document** View Transitions through the inline
`@view-transition { navigation: auto; }` rule in `src/layouts/BaseLayout.astro`.
`<ClientRouter />` is **not** used, so every navigation is a full page load and
islands unmount normally. If `<ClientRouter />` is ever adopted, the cleanup
rules below become critical rather than hygiene. Details and the abort guard:
`docs/COMPONENTS.md` section 12.

### Rules

1. **Never call `addEventListener` without a paired `removeEventListener`.**
2. **Never start `setInterval` / `setTimeout` without storing the id and calling
   `clearInterval` / `clearTimeout` in the `useEffect` cleanup.**
3. **Use `createDisposer()` from `src/lib/disposer.ts`** to group all teardowns
   in one `dispose()` call. Return `d.dispose` as the `useEffect` cleanup.

### Pattern (exemplar: `HydrationCanary.tsx`)

```tsx
import { createDisposer } from '@/lib/disposer';

export default function MyIsland() {
  React.useEffect(() => {
    const d = createDisposer();

    d.on(window, 'resize', handleResize);      // addEventListener + auto removeEventListener
    d.interval(5000, () => poll());            // setInterval + auto clearInterval
    const observer = new IntersectionObserver(cb);
    observer.observe(el);
    d.add(() => observer.disconnect());        // arbitrary teardown

    return d.dispose;  // ← single cleanup call
  }, []);
  return null;
}
```

### Hydration-safe client preferences

For browser-only values (theme, locale, `prefers-reduced-motion`) that must not
cause SSR/hydration mismatches, use `useClientPreference` from
`src/lib/use-client-preference.ts`. It wraps `useSyncExternalStore` and renders
a stable `serverDefault` on the server and first paint, then switches to the real
browser value post-hydration without triggering a mismatch warning.

```ts
import { useClientPreference, staticSubscribe } from '@/lib/use-client-preference';

const theme = useClientPreference(
  () => localStorage.getItem('theme') ?? 'light',
  'light',  // server default — must match what SSR would produce
  (onChange) => {
    window.addEventListener('storage', onChange);
    return () => window.removeEventListener('storage', onChange);
  },
);
```

## Inceptor reporting (Phase 7)

React islands are wrapped in `<ErrorBoundary>` (from
`src/components/islands/ErrorBoundary.tsx`) which captures runtime errors and
builds a pre-filled GitHub issue with stack, component path, URL, and user agent.
The `HydrationCanary` island listens for `window 'error'` events and stores
hydration-mismatch URLs in `sessionStorage`; the `FeedbackFAB` reads that key on
click. See `docs/COMPONENTS.md` for opt-in usage.

## Auth gating rules (#182)

`src/lib/route-guard.tsx` is the **only** gating module: `<RouteGuard>`,
`hasRole()`, `hasFlag()`. Hard rules, enforced in review:

- Permission checks are **explicit allowlists / `=== true`** — never
  `!== false`: an absent field passes `!== false` and silently grants
  access (shipped bug; the unit test asserts the absent-field case).
- Identity always comes from the **auth context** — never from prop
  defaults, query params, or placeholder literals (`userId="user123"`
  reached production once; that class of bug is banned).
- **Deny by default**: no user, unknown role, or missing flag ⇒ blocked.
- Adapt your provider's user to `GuardUser` once at the context boundary;
  don't sprinkle provider-specific checks across islands.

## Agent-readable surface — ⚠️ re-brand when instantiating

The site introduces itself to LLM crawlers/agents through a small set of
artifacts, all single-sourced from **`src/lib/site-meta.ts`** (name,
description, repoSlug, license):

- `/llms.txt` + `/llms-full.txt` (`src/pages/llms*.txt.ts`) — agent-first
  index + full docs as one markdown file, generated at build from the
  content collections
- JSON-LD blocks — `WebSite` + `SoftwareSourceCode` (home), `Article`
  (blog posts), `BreadcrumbList` (docs), emitted via BaseLayout's `jsonLd`
  prop
- The default `<meta name="description">` in BaseLayout

**If you are an agent using this repo as a reference/template for a new
project**: these artifacts will describe *Inceptor*, not the new project,
until you update `src/lib/site-meta.ts` (plus `astro.config.mjs` `site`,
`public/robots.txt` Sitemap URL, and `PUBLIC_REPO_SLUG`). Projects created
with `create-inceptor-app` get simplified `site-meta.ts`/`llms.txt` with
`TODO(agent)` markers. `npm run doctor` lists what is left of the template;
the steps are in `.claude/checklists/new-project.md`.

## Quality bar

- Every PR must pass `npm run build`, `npm run check`, `npm run test`.
- New UI components get an entry in `src/content/gallery.ts` (rendered at
  `/gallery`), then `npm run gen:catalog` to refresh `docs/component-catalog.md`.
  The root `/showcase` is only a redirect to `/gallery` (`astro.config.mjs`), but
  `src/pages/showcase/` still holds real pages (`app-layout`, `wizard`,
  `resource-details`) for composed layouts.
- New dashboards go under `/demos/dashboard` (`/dashboard` redirects there).
- Other gates in `npm run check`: ESLint (`lint`), `check:pragmas`,
  `check:budgets` (per-page JS budgets) and the axe-core pin
  (`src/tests/axe-gate-pin.test.ts`, part of `npm run test`).
- Browser accessibility passes (`npm run a11y`) run in CI only from
  `visual.yml` (manual dispatch and weekly), not per PR. For UI changes, ask
  the human and dispatch `visual.yml` once when it is justified; it is not an
  automatic requirement (see the CI budget rules in `AGENTS.md`).

## References

- **Principles (how we work + ethics)**: `docs/PRINCIPLES.md` — Shape Up
  cadence, TDD, Spec-DD, persuasive-design ethics summary, UX quality bar,
  governance baseline, non-negotiables
- **Ethics framework**: `docs/ETHICS.md` — Fogg's Functional Triad, the 8-item
  ethics checklist, Stakeholder Analysis for `risk:high` PRs
- **Decisions log**: `docs/decisions/` — every irreversible architectural
  decision is an ADR
- Full plan of phases 0–7 (history): `INTEGRATION-PLAN.md`
- Setup: `SETUP.md`
- Roadmap: `ROADMAP.md`
- Component guide: `docs/COMPONENTS.md`
- Astro docs: <https://docs.astro.build>
- shadcn/ui + Astro: <https://ui.shadcn.com/docs/installation/astro>
- Tailwind v4 + Astro: <https://tailwindcss.com/docs/installation/framework-guides/astro>
- TanStack Table: <https://tanstack.com/table/latest>
- TanStack Query: <https://tanstack.com/query/latest>
- @vite-pwa/astro: <https://vite-pwa-org.netlify.app/frameworks/astro.html>
- Base UI: <https://base-ui.com>
- Tremor Raw: <https://raw.tremor.so>
- Motion: <https://motion.dev>
