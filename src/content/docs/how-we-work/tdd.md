---
title: TDD with commit trailers
description: Red → green → refactor, recorded in Tdd-Red commit trailers.
---

`type:feat` and `type:fix` issues ship a **failing behavior test first**, then
the implementation. Enforcement uses commit trailers, not git-log topology (which
breaks on squash-merges, rebases, and legitimate single-commit fixes).

## The TDD tier rubric

Not every change deserves a red→green dance:

| Tier | Applies when | Required artifact |
|---|---|---|
| `tdd-tier:strict` | Default for `type:feat` and `type:fix` that change behavior | A `test(...)` commit *and* a `Tdd-Red: <sha>` trailer on the green commit |
| `tdd-tier:smoke` | One-line variants, CSS-only tweaks, prop additions with default | A `?raw` source-text or render-once assertion is enough |
| `tdd-tier:exempt` | Copy fixes, comments, ADR additions, dep bumps with no behavior change | No new test required |

`prometeo` proposes the tier; the human accepts or edits before the run starts.
`centinela` enforces against the labelled tier, not a global rule.

## The trailer convention

The green commit carries a Git trailer:

```text
feat(ui): button supports loading state (#N)

Adds a `loading` prop that disables clicks and shows a spinner.

Tdd-Red: 0a1b2c3
```

`Tdd-Red: <sha>` points back to the originating red commit on the branch. A squash
or a rebase keeps the trailer's text, but the commit it names is then reachable
only from the pull request, so it is checked before the merge. For legitimate single-commit work (regression test+fix in one),
use `Tdd-Red-Verified: inline`.

## The loop

1. **prometeo** emits a `## Behavior contracts` section per issue: 1-3 user-observable
   behaviors that must hold.
2. **forja** writes the failing test, commits it (`test(scope): red for <behavior> (#N)`),
   runs `vitest --run` to confirm red, writes the implementation, commits it with the
   `Tdd-Red:` trailer. Then refactors what it touched while the tests stay green.
3. **centinela** runs `node scripts/check-tdd.mjs`, which finds the red commit and the
   test of each `feat` and `fix`, and opens that test. `npm run ship` puts the same
   lines in the pull request.

Each "must" of the issue also has **a test of how it breaks**. Prometeo names one way it can go
wrong. Forja's report names the test that tries it, or says what trying it takes, or why it
cannot break. `node scripts/break-lines.mjs <issue>` says which must has no line and which
names a test that does not exist, and centinela runs it before anything else.

Source-text `?raw` assertions stay as smoke tests but don't count as a strict-tier
behavior contract.

**Bugs found in production: regression test first, fix second — non-negotiable
regardless of tier.**

Full rationale → [`docs/PRINCIPLES.md §2`](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/PRINCIPLES.md#2-tdd--red--green--refactor)
