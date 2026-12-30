---
title: Sub-agents — dedalo, prometeo, forja, centinela, momo
description: The five agents that execute the Inceptor loop.
---

Five Claude Code sub-agents under `.claude/agents/` execute the Inceptor
development loop. The main Claude Code session is the orchestrator — it dispatches
agents via the Task tool and reads their output to drive the next step.

## The five agents

### dedalo — designer

Runs a design round before UI work is planned, so a page is built from a
decision and not from the template's defaults.

- **Does:** read `docs/PRODUCT.md` and the tests, deal design DNA options
  (`npm run design:dna -- --options 3 …`: type pairing, scale, shape, depth,
  density, motion, neutrals, texture, colour harmony and hue, all
  contrast-checked), sketch three to six directions as self-contained HTML under
  `docs/design/sketches/`, lay out each one's strength and cost, and write the
  chosen direction and its DNA into a spec from `docs/design/TEMPLATE.md`, with a
  table of states and events where an empty cell is a question for you
- **Does not:** write product code, or approve its own spec (a human sets
  `status: approved`)
- **Invoked when:** the work adds or restyles a page, a layout or the brand
  (`/design`)

### prometeo — planner

Reads the GitHub issues, the approved design spec, `docs/PRODUCT.md` (if the project
has one) and `docs/lessons.md`, and turns an issue, a milestone or a goal into an ordered, dependency-aware execution plan.

- **Does:** read each issue in full, say whether it is ready to build and what it
  would have to assume, check its state, build a dependency graph, produce a typed
  execution plan with the level of each issue on the risk map
  (`scripts/risk-map.mjs`): what happens if it fails and what evidence is enough
- **Does not:** write code, run `npm`/`npx`, or modify files
- **Invoked when:** the orchestrator receives a phase/milestone/issue to work

### forja — implementer

Implements a single issue: writes code, runs `npx` commands, makes atomic commits
on a feature branch.

- **Does:** create/modify files per acceptance criteria, run `npx shadcn add` /
  `npx astro add`, commit with Conventional Commits + issue ref
- **Does not:** validate work (centinela's job), open PRs (orchestrator's job)
- **Invoked when:** prometeo's plan is approved for a specific issue

### centinela — validator

Validates forja's work and returns APPROVED or REJECTED with a routing token.

- **Does:** run `npm run build`, `npm run check`, `npm run test`, forbidden-import
  scan, ethics checklist check, `npm run design:slop` on UI changes, and each
  criterion of the issue with the `criteria-check` skill
- **Returns:** `APPROVED` | `REJECTED` + one of `RETRY_FORJA`, `NEEDS_HUMAN`,
  `BLOCKED_UPSTREAM`. A second rejection of the same issue is always
  `NEEDS_HUMAN`: cut scope, split it, or try a throwaway experiment
- **Invoked when:** forja finishes a commit sequence

### momo — design critic

Looks at a built page the way a design lead would, after the deterministic
checks.

- **Does:** read the screenshots and lint report of `npm run design:review`
  (390/768/1440 px, light and dark), `DESIGN.md`, the spec and
  `docs/design/ux-ui-playbook.md`; return at most ten ranked findings, each with
  a rule ID, the screenshot and a fix
- **Does not:** edit files, or block a PR on a finding no measurement supports
- **Invoked when:** a page is built, before its PR (the `design-review` skill)

## The loop

```
orchestrator
  → dedalo (design)     → you pick a direction and approve the spec (UI work only)
  → prometeo (plan)     → you answer its questions and approve
  → forja (implement)   → commits on branch
  → momo (critique)     → findings with rule IDs (pages only, advisory)
  → centinela (verify)  → APPROVED / REJECTED
  → (on APPROVED) push branch, open PR, close issue
  → repeat for next issue
```

On REJECTED, the routing token drives what happens next:

| Token              | Meaning                  | Next step                               |
| ------------------ | ------------------------ | --------------------------------------- |
| `RETRY_FORJA`      | Fixable code issue       | Re-dispatch forja with centinela's diff |
| `NEEDS_HUMAN`      | Ambiguous / outside spec | Escalate to human                       |
| `BLOCKED_UPSTREAM` | Dependency unresolved    | Stop; fix the upstream issue first      |

## What each agent may write

The limits above are enforced, not only written down. A `PreToolUse` hook
(`.claude/hooks/guard-paths.mjs`, wired in `.claude/settings.json`) checks every
write and shell command of dedalo, prometeo, momo and centinela against
`.claude/ownership.json`, and blocks the ones outside their territory. forja and
your own session are not guarded.

- To give an agent more room, add the path to its `write` list. To let one shell
  command through, add a pattern to `allow`.
- `npm run doctor` fires a forbidden write for each agent and fails if any
  gets through.
- It is a net against mistakes, not a sandbox: a script can still write a file
  without looking like it.

## Agent spec files

- [dedalo](https://github.com/ArtemioPadilla/inceptor/blob/main/.claude/agents/dedalo.md)
- [prometeo](https://github.com/ArtemioPadilla/inceptor/blob/main/.claude/agents/prometeo.md)
- [forja](https://github.com/ArtemioPadilla/inceptor/blob/main/.claude/agents/forja.md)
- [centinela](https://github.com/ArtemioPadilla/inceptor/blob/main/.claude/agents/centinela.md)
- [momo](https://github.com/ArtemioPadilla/inceptor/blob/main/.claude/agents/momo.md)

Also see the [Inceptor overview](/docs/how-we-work/inceptor/) for the complete
loop description with usage examples.
