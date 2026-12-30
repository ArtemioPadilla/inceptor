# Documentation index

When you can't remember where something lives, look here first. Each row
points you at exactly one file. The deployed docs site at `/docs/` (content in
[`src/content/docs/`](../src/content/docs/)) uses the same structure.

## Foundation

Core visual and interaction principles every Inceptor contributor must know.

| Topic                                                                         | Read                                                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Design tokens (colours, radius, chart palette)                                | [`docs/foundation/tokens.md`](./foundation/tokens.md)               |
| Density modes (compact vs comfortable)                                        | [`docs/foundation/density.md`](./foundation/density.md)             |
| Page regions, spacing rhythm, responsive breakpoints                          | [`docs/foundation/layout.md`](./foundation/layout.md)               |
| Light/dark theming, CSS variable layering                                     | [`docs/foundation/theming.md`](./foundation/theming.md)             |
| Recording a project's brand: palette, colours to avoid, type, logo (template) | [`docs/foundation/brand.md`](./foundation/brand.md)                 |
| Keyboard, focus, contrast, motion baseline                                    | [`docs/foundation/accessibility.md`](./foundation/accessibility.md) |

## Design system for instanced projects

How each generated project gets its own look, and the rules and checks that keep it good.

| Topic                                                                     | Read                                                                                  |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Design directions, axes and type pairings (generated)                     | [`docs/design/directions.md`](./design/directions.md)                                 |
| UX/UI rules with IDs (STAGE, SRCH, INPUT, VIS, SLOP, A11Y…)               | [`docs/design/ux-ui-playbook.md`](./design/ux-ui-playbook.md)                         |
| Inspiration and evidence sources, and how to use them                     | [`docs/design/references.md`](./design/references.md)                                 |
| Use a page by hand or by agent (Playwright CLI or MCP) beyond screenshots | [`docs/design/playwright-agents.md`](./design/playwright-agents.md)                   |
| Design spec template (design round output)                                | [`docs/design/TEMPLATE.md`](./design/TEMPLATE.md)                                     |
| Skills: design-direction, frontend-craft, ux-patterns, design-review      | [`.claude/skills/`](../.claude/skills/)                                               |
| The research behind it (2026-12, Spanish report + notes)                  | [`docs/design/research/ux-ui-diversity/`](./design/research/ux-ui-diversity/)         |
| Glass, Material/Android, Apple HIG and the major design systems (2026-12) | [`docs/design/research/glass-and-platforms/`](./design/research/glass-and-platforms/) |

## "Where do I find…?"

| I want to…                                                                    | Read                                                                                                                                                                            |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Understand the stack at a glance                                              | [`CLAUDE.md`](../CLAUDE.md) — Stack section                                                                                                                                     |
| See installed package versions                                                | [`CLAUDE.md`](../CLAUDE.md) — Stack table                                                                                                                                       |
| Understand how we position Inceptor (category, wedge, audience)               | [`docs/POSITIONING.md`](./POSITIONING.md)                                                                                                                                       |
| See the June 2026 site + codebase audit (bugs, UX, proposals)                 | [`docs/AUDIT-2026-06.md`](./AUDIT-2026-06.md)                                                                                                                                   |
| See how we reach Cloudscape-grade robustness (gap roadmap)                    | [`docs/CLOUDSCAPE-GAP-ROADMAP.md`](./CLOUDSCAPE-GAP-ROADMAP.md)                                                                                                                 |
| Understand the workflow / methodology                                         | [`docs/PRINCIPLES.md`](./PRINCIPLES.md)                                                                                                                                         |
| Build a surface (listing, create, details, delete, states)                    | [`src/content/docs/patterns/`](../src/content/docs/patterns/) — live at `/docs/patterns/`                                                                                       |
| Know the rules for CI minutes (validate locally, push once, `ci:override`)    | [`AGENTS.md`](../AGENTS.md) — CI budget; runbook [`docs/runbooks/ci-cost.md`](./runbooks/ci-cost.md)                                                                            |
| See every gallery component (generated from `gallery.ts`)                     | [`docs/component-catalog.md`](./component-catalog.md) — `npm run gen:catalog`                                                                                                   |
| Read the per-category component guidelines                                    | [`docs/component-guidelines/`](./component-guidelines/)                                                                                                                         |
| Learn from past mistakes                                                      | [`docs/lessons.md`](./lessons.md)                                                                                                                                               |
| Know what a change puts at stake and what else to touch                       | `node scripts/risk-map.mjs`, from [`.claude/risk-map.json`](../.claude/risk-map.json)                                                                                           |
| Profile or budget page performance                                            | [`docs/perf-playbook.md`](./perf-playbook.md); per-page JS budgets in [`src/content/docs/building/performance-budgets.md`](../src/content/docs/building/performance-budgets.md) |
| Say what the product is, for whom, and what it is not                         | [`docs/templates/product.md`](./templates/product.md); the `/product` command fills it in                                                                                       |
| Run a design round before building a page                                     | [`docs/design/TEMPLATE.md`](./design/TEMPLATE.md) and the `/design` command                                                                                                     |
| Keep two sibling sources in sync (the parity-test pattern)                    | [`docs/patterns/parity-tests.md`](./patterns/parity-tests.md)                                                                                                                   |
| Set up branch protection                                                      | [`docs/governance/branch-protection.md`](./governance/branch-protection.md)                                                                                                     |
| Find the plans and specs behind opt-in packaging                              | [`docs/superpowers/`](./superpowers/)                                                                                                                                           |
| Look up the ethics checklist                                                  | [`docs/ETHICS.md`](./ETHICS.md)                                                                                                                                                 |
| Add a new component                                                           | [`docs/COMPONENTS.md`](./COMPONENTS.md)                                                                                                                                         |
| Check whether a component guideline doc alone builds working code (vibe-test) | [`docs/vibe-test.md`](./vibe-test.md) — `npm run vibe-test`                                                                                                                     |
| Compare Inceptor to Cloudscape and see the gap roadmap                        | [`docs/CLOUDSCAPE-GAP-ROADMAP.md`](./CLOUDSCAPE-GAP-ROADMAP.md)                                                                                                                 |
| Build auth + DB, an AI feature, or host a backend                             | [`docs/recipes/`](./recipes/) (Supabase, BYOK, hosting, CI migrations)                                                                                                          |
| Ship a desktop app (Windows/macOS/Linux)                                      | `npm run add-tauri` — [`docs/runbooks/tauri-desktop.md`](./runbooks/tauri-desktop.md)                                                                                           |
| Ship an Android app                                                           | `npm run add-tauri-android` — [`docs/runbooks/tauri-android.md`](./runbooks/tauri-android.md)                                                                                   |
| Check glass, the 3D hero, the PWA and the native shells on real devices       | [`docs/runbooks/device-checklist.md`](./runbooks/device-checklist.md) (about 10 minutes per device)                                                                             |
| Merge something people see or touch                                           | [`.claude/checklists/before-merge.md`](../.claude/checklists/before-merge.md), seven things a script cannot check                                                               |
| Try it without a script, or watch somebody use it                             | [`docs/runbooks/try-it.md`](./runbooks/try-it.md), before a release that matters                                                                                                |
| Close a phase with one improvement                                            | [`docs/runbooks/retro.md`](./runbooks/retro.md), with `npm run monday -- --retro`                                                                                               |
| Start a new project                                                           | `npm run doctor`, then [`.claude/checklists/new-project.md`](../.claude/checklists/new-project.md)                                                                              |
| Know which licence covers what in a generated project                         | [`docs/licences.md`](./licences.md)                                                                                                                                             |
| Go back to an earlier version of the published site                           | [`docs/runbooks/rollback.md`](./runbooks/rollback.md)                                                                                                                           |
| Improve the DX (FinSight learnings)                                           | [`docs/DX-IMPROVEMENT-PLAN.md`](./DX-IMPROVEMENT-PLAN.md)                                                                                                                       |
| See the Inceptor workflow + sub-agents                                        | [`CLAUDE.md`](../CLAUDE.md) — Workflow section                                                                                                                                  |
| Pick the next thing to ship                                                   | [`ROADMAP.md`](../ROADMAP.md)                                                                                                                                                   |
| See what's already shipped                                                    | [`INTEGRATION-PLAN.md`](../INTEGRATION-PLAN.md) — historical record                                                                                                             |
| Open a PR                                                                     | `npm run ship`                                                                                                                                                                  |
| Run the Monday ritual                                                         | `npm run monday`                                                                                                                                                                |
| Diagnose a broken environment                                                 | `npm run doctor`                                                                                                                                                                |
| Open this index                                                               | `npm run docs`                                                                                                                                                                  |
| Put a number on speed, privacy or volume                                      | [`.claude/checklists/quality-numbers.md`](../.claude/checklists/quality-numbers.md)                                                                                             |
| Decide which cases to test                                                    | [`.claude/skills/test-design/`](../.claude/skills/test-design/SKILL.md)                                                                                                         |
| Know which check should have caught a mistake                                 | [`docs/testing/strategy.md`](./testing/strategy.md), and what nobody tests                                                                                                      |
| Run tests                                                                     | `npm test` (Vitest) or `npm run test:visual` (Playwright)                                                                                                                       |
| Refresh visual baselines                                                      | `npm run test:visual:update` (see [`CONTRIBUTING.md`](../CONTRIBUTING.md))                                                                                                      |
| Write an ADR                                                                  | Copy [`docs/decisions/TEMPLATE.md`](./decisions/TEMPLATE.md)                                                                                                                    |
| Browse past ADRs                                                              | [`docs/decisions/`](./decisions/)                                                                                                                                               |
| Report a bug                                                                  | Use the FeedbackFAB on any rendered page, or [open an issue](https://github.com/ArtemioPadilla/inceptor/issues/new/choose)                                                      |

## Quick refs

### Forbidden imports

Single source of truth: [`.claude/checklists/forbidden-imports.json`](../.claude/checklists/forbidden-imports.json)
(read by `centinela` and by `src/tests/forbidden-imports.test.ts`); rationale in
`docs/PRINCIPLES.md` §7. Never use:

- `@astrojs/tailwind` (Tailwind v4 uses `@tailwindcss/vite`)
- `@radix-ui/*` (use `@base-ui/react`)
- `framer-motion` (use `motion/react`)
- `@tremor/react` (use the copy-pasted Tremor Raw components)
- `React.createContext` for state shared between islands (use Nano Stores)

### Branch naming

`phase-N/issue-NNN-short-slug` for plan-driven work, `chore/<thing>` for
maintenance, `docs/<thing>` for doc-only changes, `fix/<thing>` for hotfixes.

### Commit format

Conventional Commits + issue ref: `feat(ui): add Button component (#6)`. Use
the `Tdd-Red: <sha>` trailer on green commits (see PRINCIPLES.md §2.2).

### TDD tiers

| Label             | When                                   | Required artifact               |
| ----------------- | -------------------------------------- | ------------------------------- |
| `tdd-tier:strict` | default for `type:feat` and `type:fix` | red commit + `Tdd-Red:` trailer |
| `tdd-tier:smoke`  | one-line variant, CSS-only tweak       | `?raw` source assertion         |
| `tdd-tier:exempt` | typo, comment, dep bump, ADR           | no test needed                  |

### Ethics checklist tiers

| Tier       | Triggers when…                                   | Required items                          |
| ---------- | ------------------------------------------------ | --------------------------------------- |
| **Tier-0** | only `docs/**`, `*.md`, `tests/**` change        | (gate skipped)                          |
| **Tier-1** | UI tweak without new behavior                    | #1, #7, #8                              |
| **Tier-2** | new persuasive surface, telemetry, or affordance | #1, #2, #6, #7, #8 (+ Triad promotions) |

Full checklist: [`docs/ETHICS.md`](./ETHICS.md).
