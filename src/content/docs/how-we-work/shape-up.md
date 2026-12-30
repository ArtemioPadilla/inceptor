---
title: Shape Up cadence
description: Pitches, appetites, cycles, cooldown.
---

This project uses **Shape Up** instead of Scrum. Solo-dev-plus-AI-sub-agents makes
Scrum ceremonies degenerate — Shape Up's primitives translate cleanly.

## Core concepts

| Shape Up | This repo |
|---|---|
| Pitch | A written issue spec — problem, appetite, solution sketch, rabbit-holes, no-gos. Format, in three sizes: `docs/templates/issue.md` |
| Appetite | Phase — *fixed time, variable scope*. Its goal is one sentence, in **Now** at the top of `ROADMAP.md` |
| Betting table | The order in **Now**: ten issues at most, one slot always for debt |
| Cycle | The phase duration |
| Cooldown | 2-day gap after each phase — no new features, only docs / refactors / dep bumps / debt-paying |

## Cooldown is a habit, not a lock

No script or agent stops a feature during those two days. What keeps debt from
piling up between phases is the refactor step that `forja` takes in every
strict-tier issue.

## The Monday ritual (15 min, solo)

1. Run `npm run monday`: the goal, the bugs, the order and what is stuck
2. Take the first issue in the order, or say what leaves if another one goes first
3. Hand the scope to Claude Code — prometeo plans, you approve, forja+centinela execute per issue
4. Friday afternoon: update **Now** in the roadmap — what closed, what enters, what leaves
5. End of phase: close it with one page (`npm run monday -- --retro`), then cooldown — no new features, only debt-paying work

## Why Shape Up over Scrum?

- **Fixed time, variable scope** — the scaffold ships incrementally; a sprint that
  misses its scope goal feels like failure. Shape Up treats scope as the lever.
- **No estimation debt** — pitches contain appetite (time box), not story-point
  estimates. One number, not two.
- **Cooldown pays debt** — a cooldown after each phase slows the
  accumulation of known-bad code that Scrum often lets slide.

Decision recorded in [ADR 0001](/docs/decisions/0001-shape-up-over-scrum/).

Full rationale → [`docs/PRINCIPLES.md §1`](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/PRINCIPLES.md#1-way-of-working--shape-up--inceptor)
