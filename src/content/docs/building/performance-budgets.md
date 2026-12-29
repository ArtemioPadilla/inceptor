---
title: Performance budgets
description: A hard per-page gate on the JavaScript each built page loads up front.
---

Every PR runs `npm run check`, which ends with `npm run check:budgets`
(`scripts/check-budgets.mjs`). It reads the built `dist/`, measures the
**statically loaded** gzipped JavaScript of every page and fails when a page is
over the budget of its group in `performance-budgets.json`. It needs no server
and no browser, so it costs seconds inside the existing Build & Check job.

## What is measured

"Statically loaded" means the chunks a page's HTML names directly
(`astro-island` `component-url` / `renderer-url`, `<script src>`), plus every
chunk they import statically, transitively (`scripts/lib/bundle-graph.mjs`).
A chunk reached only through a dynamic `import()` is fetched on demand, so it
is not part of the gated figure.

```sh
npm run build
npm run check:budgets -- --report   # print the table, never fail
npm run check:budgets               # the gate
```

The table also shows two numbers for information only: **JS+CSS** (what the
page transfers up front) and **+lazy JS** (the worst case if every lazy chunk
loaded). Watch +lazy JS when you "fix" a regression: moving weight behind a
lazy boundary lowers the gated figure but not the worst case.

## Chunks fetched on demand

A heavy library behind `import()` is in no page's figure, so it can grow
unnoticed. `lazyChunks` in `performance-budgets.json` gives it a limit by chunk
name: every `dist/_astro/<name>.*.js`, gzipped and added up. Today that is
`three`, for the WebGL hero. The service worker does not precache it
(`astro.config.mjs`): it is cached once used.

## What fails the gate

- A page over its group budget, or over a tighter per-page `overrides` entry.
- A page that no group covers. A new page must not ship unmeasured: measure it
  with `--report` and add it to a group.
- A page covered by two groups (patterns must be disjoint).
- A budget entry or override that matches no built page, so a stale entry
  cannot leave a family ungated.
- An override that is looser than its group.
- A `lazyChunks` entry over its limit, or one that matches no built chunk.

Patterns are an exact route (`/looks`), a family (`/gallery/*`, which also
covers `/gallery` itself) or a prefix (`/demos/data*`). Trailing slashes never
matter. Overrides are tried in order; the first match wins, so put an exact page
before its family.

## Policy

**Never raise a budget to absorb a regression; fix the regression.** The usual
fixes are moving a dialog, a chart or a heavy form behind `import()`, hydrating
an island with `client:visible` instead of `client:load`, or dropping a
dependency. A budget is only set from a measurement with about 5% headroom, and
the group's `//` comment records the measured figure and the chunk that
dominates it.

`lighthouse-budgets.json` (Lighthouse CI, run locally with `npm run perf`) is
complementary: it measures timings and resource counts in a browser, which this
gate does not.

## Generated projects

All three archetypes start with an explicit budget for `/`. They run the
budget check after the build in `npm run check`. The default starter has a
1 kB gz limit. The optional WebGL hero starts at 67 kB gz, based on a measured
63.7 kB gz plus about 5%. Run `npm run check:budgets -- --report` to measure
new routes before assigning their budgets.

From the Inceptor template, run `bash scripts/smoke-generated.sh static` with
Node 22 and npm 11 to check a clean generation. Use `backend-node` or
`backend-flask` to verify the corresponding API as well.
