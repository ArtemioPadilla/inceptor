---
title: What you get
description: Feature inventory shipped with the scaffold.
---

## See it and use it

| Capability                                 | Try it                                                                                                                                                                                          | Use it                                                                                                     |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| UI components                              | [Gallery](/gallery/)                                                                                                                                                                            | Follow the setup and install command on the component's page.                                              |
| Design directions                          | [Looks](/looks/#directions)                                                                                                                                                                     | Copy the direction's seed and generator command.                                                           |
| Hero graphics and page layouts             | [Blocks](/blocks/)                                                                                                                                                                              | Install the block, then copy its usage from the Code tab.                                                  |
| Dashboard, AI chat, data, settings and API | [Demos](/demos/)                                                                                                                                                                                | Open the source on each demo. Chat uses simulated responses.                                               |
| PWA and feedback                           | [PWA controls](/gallery/pwa/)                                                                                                                                                                   | Follow the [runtime recipe](/docs/building/adding-a-component/#pwa-and-feedback).                          |
| Design checks                              | [Design system](/docs/how-we-work/design-system/)                                                                                                                                               | Run the source scan, browser review or maintainer matrix locally.                                          |
| Design Companion                           | [Companion guide](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/design/companion.md)                                                                                                | Run `npm run design:companion -- start` locally, then publish a sketch in that session.                    |
| Brand exports                              | [Brand kit recipe](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/recipes/brand-kit.md)                                                                                              | Run `npm run brand:kit` to produce the zip and logo variants.                                              |
| Node and Flask backends                    | [Backend guide](/docs/building/backend/)                                                                                                                                                        | Generate the backend archetype, start it and check `/api/health`.                                          |
| Tauri desktop and Android                  | [Desktop](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/runbooks/tauri-desktop.md) · [Android](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/runbooks/tauri-android.md) | Apply the scripts from an Inceptor checkout to the target project, then verify the native app on a device. |

## Runtime stack

- **Astro 5** — islands architecture, ships zero JS by default
- **React 19** — for interactive islands only
- **Tailwind CSS v4** via `@tailwindcss/vite`
- **shadcn/ui** primitives on **Base UI** (not Radix)
- **TanStack** Table + Virtual + Query (with idb-keyval persistence)
- **Tremor Raw** copy-paste KPI primitives
- **Recharts** wrappers themed to shadcn CSS vars
- **Motion** (post-Framer merge) via `LazyMotion` + `domAnimation`
- **tailwindcss-motion** for CSS-only utility animations
- **`@vite-pwa/astro`** — service worker, manifest, install + update prompts
- **Nano Stores** for cross-island state

## Built-in workflow

- **Inceptor sub-agents** — `prometeo`, `forja`, `centinela` in `.claude/agents/`
- **FeedbackFAB** — floating button that captures errors and pre-fills GitHub issues
- **ErrorBoundary + HydrationCanary** — runtime errors become pre-filled issue reports
- **Visual regression** — Playwright snapshots in CI
- **One issue format in three sizes** — `docs/templates/issue.md`, used by `npm run new-issue`, the agents and the web forms

## Disciplines

- **Shape Up** cadence (pitches, appetite, cycles, cooldown)
- **TDD** red→green with `Tdd-Red:` commit trailers
- **Spec-DD** via Zod schemas in `src/schemas/`
- **8-item ethics checklist** with tiered enforcement
- **7-criterion UX quality bar** (a11y, Lighthouse, contrast, motion, keyboard nav, no-flash)
