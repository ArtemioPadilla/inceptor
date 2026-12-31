---
title: Stack overview
description: Installed versions and architectural choices.
---

The scaffold ships a curated, opinionated stack. Every dependency was chosen by
an explicit ADR or emerged from a documented trade-off.

## Installed packages

This table is generated from `package.json` by
`scripts/sync-stack-versions.mjs` (run `npm run gen:stack`); a test fails if the
package set drifts. `@zag-js/*` is allowed by
[ADR 0009](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/decisions/0009-zag-js-for-gap-primitives.md)
for primitives Base UI does not cover (it is not Radix). `workbox-window` is
installed transitively by `@vite-pwa/astro`, so it is not listed.

<!-- stack:start -->
<!-- Generated from package.json by scripts/sync-stack-versions.mjs. Do not edit by hand; run `npm run gen:stack`. -->

| Package | Version | Role |
|---|---|---|
| `@astrojs/markdown-remark` | `^7.4.0` | Runs our rehype plugin on Markdown (Astro 7 has another pipeline) |
| `@astrojs/mdx` | `^8.2.1` | MDX support for docs and blog content |
| `@astrojs/react` | `^7.1.11` | React 19 integration for interactive islands |
| `@base-ui/react` | `^1.10.0` | Shadcn primitives (NOT Radix); stable successor of @base-ui-components/react |
| `@fontsource-variable/fraunces` | `^6.0.2` | Self-hosted display webfont (no request to Google Fonts) |
| `@fontsource-variable/hanken-grotesk` | `^5.3.0` | Self-hosted body webfont |
| `@fontsource-variable/jetbrains-mono` | `^6.0.2` | Self-hosted monospace webfont |
| `@hookform/resolvers` | `^5.4.0` | Zod resolver for `<Form>` |
| `@nanostores/react` | `^1.1.0` | React bindings for Nano Stores (cross-island state) |
| `@tailwindcss/vite` | `^4.3.5` | Vite plugin for Tailwind v4 (NOT `@astrojs/tailwind`) |
| `@tanstack/query-persist-client-core` | `^5.109.0` | Query cache persistence |
| `@tanstack/react-query` | `^5.109.0` | Per-island Query client |
| `@tanstack/react-table` | `^8.21.3` | `<DataTable>` engine |
| `@tanstack/react-virtual` | `^3.15.5` | `<DataTable>` row virtualization |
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
| `three` | `^0.188.0` | WebGL scenes for the on-demand 3D hero |
| `zod` | `^4.4.3` | Schemas for every cross-boundary type; `z.infer` for the type |
| `@anthropic-ai/sdk` (dev) | `^0.117.1` | The `vibe-test` harness (dev only) |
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
| `@fontsource-variable/martian-mono` (dev) | `^6.0.3` | Self-hosted monospace used by the design catalogue |
| `@fontsource-variable/newsreader` (dev) | `^5.3.0` | Self-hosted editorial serif used by the design catalogue |
| `@fontsource-variable/nunito` (dev) | `^5.3.0` | Self-hosted rounded body sans serif used by the design catalogue |
| `@fontsource-variable/public-sans` (dev) | `^5.3.0` | Self-hosted body sans serif used by the design catalogue |
| `@fontsource-variable/rethink-sans` (dev) | `^5.3.0` | Self-hosted sans serif used by the design catalogue |
| `@fontsource-variable/source-code-pro` (dev) | `^6.0.2` | Self-hosted monospace used by the design catalogue |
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
| `@types/three` (dev) | `^0.188.0` | Three.js typings for the 3D hero |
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
| `pagefind` (dev) | `^1.6.0` | Static site search index built after `astro build` |
| `prettier` (dev) | `^3.10.3` | Formatting (`npm run format:check`) |
| `prettier-plugin-astro` (dev) | `^0.14.1` | Prettier support for `.astro` files |
| `sharp` (dev) | `^0.35.6` | Image processing at build |
| `spdx-license-ids` (dev) | `^3.0.23` | SPDX ids for `init --license` |
| `typescript` (dev) | `^6.0.3` | Strict mode |
| `vitest` (dev) | `^5.1.2` | Tests |
| `node` (engines) | `>=22.23.4` | Runtime |

npm scripts (see `package.json`): `dev`, `server:flask`, `server:node`, `build`, `build:no-search`, `preview`, `check:astro`, `check:pragmas`, `check:secrets`, `check:links`, `check:budgets`, `check:classes`, `check`, `type-check`, `test`, `test:watch`, `tdd`, `test:visual`, `test:visual:update`, `a11y`, `a11y:sr`, `keyboard-nav`, `ux:check`, `format`, `format:check`, `lighthouse`, `perf`, `refresh-baselines`, `monday`, `ship`, `doctor`, `docs`, `new-issue`, `init`, `add-tauri`, `add-tauri-android`, `brand:kit`, `design:companion`, `design:dna`, `design:review`, `design:rule`, `design:slop`, `design:matrix`, `gen:catalog`, `gen:stack`, `gen:registry`, `vibe-test`, `lint`, `prepare`, `hooks:install`.
<!-- stack:end -->

## What is intentionally absent

| Package | Why excluded |
|---|---|
| `@radix-ui/*` | Replaced by Base UI — see [ADR 0002](/docs/decisions/0002-base-ui-over-radix/) |
| `@tremor/react` | Use Tremor Raw (copy-paste) — tree-shakes naturally, you own the source |
| `framer-motion` | Merged into `motion` package (Dec 2024) — always import from `motion/react` |
| `@astrojs/tailwind` | Tailwind v4 uses `@tailwindcss/vite` directly — `@astrojs/tailwind` doesn't exist for v4 |

## Key architectural choices

**Islands architecture** — Astro ships zero JS by default. React only hydrates
where `client:*` directives appear. See [Hydration directives](/docs/building/hydration/).

**Cross-island state via Nano Stores** — React Context can't span separate island
roots. `nanostores` + `@nanostores/react` is the bridge. Never `React.createContext`
for cross-island values.

**Base UI over Radix** — Interactive primitives use `@base-ui/react`.
Mixing Radix and Base UI in the same component is forbidden. See [ADR 0002](/docs/decisions/0002-base-ui-over-radix/).

**Zod for cross-boundary types** — every network/storage/form type is a Zod schema.
TypeScript interfaces for cross-boundary types are forbidden. See [Spec-DD](/docs/how-we-work/spec-dd/).

Authoritative source → [`CLAUDE.md — Stack`](https://github.com/ArtemioPadilla/inceptor/blob/main/CLAUDE.md#stack-installed)
