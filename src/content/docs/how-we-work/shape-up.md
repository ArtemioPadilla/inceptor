---
title: Shape Up cadence
description: Pitches, appetites, cycles, cooldown.
---

This project uses **Shape Up** instead of Scrum. Solo-dev-plus-AI-sub-agents makes
Scrum ceremonies degenerate — Shape Up's primitives translate cleanly.

## Core concepts

| Shape Up | This repo |
|---|---|
| Pitch | A written issue spec — problem, appetite, solution sketch, rabbit-holes, no-gos. Example: the forms in `.github/ISSUE_TEMPLATE/` |
| Appetite | Phase or milestone — *fixed time, variable scope* |
| Betting table | Monday ritual: pick the next pitch, hand the scope to Claude Code |
| Cycle | The phase duration |
| Cooldown | 2-day gap after each phase — no new features, only docs / refactors / dep bumps / debt-paying |

## Cooldown is a habit, not a lock

No script or agent stops a feature during those two days. What keeps debt from
piling up between phases is the refactor step that `forja` takes in every
strict-tier issue.

## The Monday ritual (15 min, solo)

1. Open `ROADMAP.md`, pick a phase / milestone — that's the appetite
2. Open or write the pitch as a GitHub issue (use `.github/ISSUE_TEMPLATE/`)
3. Hand the scope to Claude Code — prometeo plans, you approve, forja+centinela execute per issue
4. Friday afternoon: hill-chart update on `ROADMAP.md`
5. End of phase: cooldown — no new features, only debt-paying work

## Why Shape Up over Scrum?

- **Fixed time, variable scope** — the scaffold ships incrementally; a sprint that
  misses its scope goal feels like failure. Shape Up treats scope as the lever.
- **No estimation debt** — pitches contain appetite (time box), not story-point
  estimates. One number, not two.
- **Cooldown pays debt** — a cooldown after each phase slows the
  accumulation of known-bad code that Scrum often lets slide.

Decision recorded in [ADR 0001](/docs/decisions/0001-shape-up-over-scrum/).

Full rationale → [`docs/PRINCIPLES.md §1`](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/PRINCIPLES.md#1-way-of-working--shape-up--inceptor)
