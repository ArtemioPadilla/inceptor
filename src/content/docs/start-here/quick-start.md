---
title: Quick start
description: Get a working local copy of the scaffold in under five minutes.
---

## Prerequisites

- **Node.js** ≥ 22 (use `nvm` or `fnm`)
- **npm** ≥ 10
- **git**, **gh** (GitHub CLI) — gh is required for the Inceptor sub-agent workflow

Run `npm run doctor` at any time to verify your environment.

## Start from the complete template

```sh
gh repo create my-thing --template ArtemioPadilla/inceptor --public --clone
cd my-thing
npm install
```

## Run the dev server

```sh
npm run dev
```

Visit `http://localhost:4321/` for the app, `http://localhost:4321/docs/` for these docs.

## Generate a lean app

Use this path when you want a starter with the core components and your
own design, using the complete site as a reference.

```bash
git clone https://github.com/ArtemioPadilla/inceptor.git
cd inceptor
npm install
node scripts/init.mjs --name my-app --out ../my-app --direction glass --seed inceptor-looks
cd ../my-app
npm install
npm run check
npm run dev
```

Choose a different direction in [Looks](/looks/#directions), or add more
components using the [install guide](/docs/building/adding-a-component/#install-from-inceptor).
To try a complete screen, follow [Build the budget demo](/docs/building/demo-project/).

## Commands

| Command               | What it does                                        |
| --------------------- | --------------------------------------------------- |
| `npm run dev`         | Astro dev server with HMR                           |
| `npm run build`       | Production build (static + service worker)          |
| `npm run check`       | All gates: type-check + Astro check + tests + build |
| `npm run test`        | Vitest unit tests                                   |
| `npm run test:visual` | Playwright visual regression                        |
| `npm run monday`      | Monday-morning dashboard                            |
| `npm run ship`        | Push current branch + open PR                       |
| `npm run doctor`      | Preflight environment check                         |
| `npm run docs`        | Open the docs INDEX                                 |

## Next

Read [What you get](/docs/start-here/what-you-get/) for the feature inventory,
or [The 60-second Inceptor tour](/docs/start-here/inceptor-tour/) to understand the
workflow before you make your first change.
