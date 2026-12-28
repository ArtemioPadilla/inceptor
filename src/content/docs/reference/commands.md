---
title: Commands cheatsheet
description: Every npm script and shell helper, in one table.
---

## Daily

| Command | What it does |
|---|---|
| `npm run dev` | Astro dev server (port 4321, includes `/docs/*`) |
| `npm run build` | Production build (static + service worker) |
| `npm run check` | Composite: `check:astro` + `type-check` + `test` + `build` |
| `npm run test` | Vitest unit tests (one-shot) |
| `npm run test:watch` (alias `npm run tdd`) | Vitest in watch mode |
| `npm run test:visual` | Playwright visual regression |
| `npm run test:visual:update` | Refresh visual baselines |

## Workflow

| Command | What it does |
|---|---|
| `npm run monday` | What comes next: the goal, open bugs, the order, what is stuck, the files fixed most |
| `npm run ship` | Run `check` + push + open a PR from the template (`-- --body` only prints its text) |
| `npm run doctor` | Preflight: node version, gh auth, working tree, and what a new project has left to do |
| `npm run new-issue` | Write and file an issue from `docs/templates/issue.md` (add `-- small` or `-- full`); prints it when an agent runs it |
| `npm run docs` | Open `docs/INDEX.md` |

## Sub-agents (dispatched by the main Claude Code session)

| Agent | When |
|---|---|
| `prometeo` | Plans an issue/phase: whether it is ready to build, dependency graph, behavior contracts, Functional Triad |
| `forja` | Implements with red-then-green commits + `Tdd-Red:` trailer |
| `centinela` | Validates: each criterion of the issue, build, type-check, tests, ethics checklist, forbidden-import scan |

## Maintenance

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm outdated` | List packages with newer versions |
| `npx shadcn@latest add <name>` | Add a primitive-free shadcn component |
