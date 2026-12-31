# Principles

The non-code substrate of this scaffold. The technical stack (Astro, React 19,
shadcn/Base UI, TanStack, Tremor Raw, Motion, vite-pwa) is documented in
[`CLAUDE.md`](../CLAUDE.md). This file documents *how we work* and *what we
won't ship*.

Sections below are the single source of truth. When the constellation lands
(`backend`, `decentralized`, `onion` archetypes), each archetype inherits this
file and only overrides stack/deploy specifics in its own `archetype.md`.

Each section ends by naming what enforces it, or "nobody yet". A sub-agent is a
weaker guard than a test: it only acts when a session dispatches it.
`src/tests/rules-enforced.test.ts` checks that every file and script named there
exists.

---

## 1. Way of working — Shape Up + Inceptor

We use a **Shape Up** cadence, not Scrum. Solo-dev-plus-AI-sub-agents makes the
team ceremonies of Scrum degenerate. Shape Up's primitives translate cleanly:

| Shape Up | This repo |
|---|---|
| Pitch | A written issue spec — problem, appetite, solution sketch, rabbit-holes, no-gos. Format, in three sizes: `docs/templates/issue.md` |
| Appetite | Phase — *fixed time, variable scope*. Its goal is one sentence, in **Now** at the top of `ROADMAP.md` |
| Betting table | The order in **Now**: ten issues at most, one slot always for debt |
| Cycle | The phase duration |
| Cooldown | 2-day gap after each phase — no new features, only docs / refactors / dep bumps / debt-paying |

Cooldown is a habit, not a lock: no script or agent stops a feature during
those two days. What keeps debt from piling up between phases is the refactor
step in every strict-tier issue (§2.3).

The Agile Manifesto values (working software over docs, responding to change,
collaboration over contracts, individuals over process) live as **taste**, not
ceremony.

See [`docs/decisions/0001-shape-up-over-scrum.md`](./decisions/0001-shape-up-over-scrum.md)
for the full rationale.

### The Monday ritual (15 min, solo)

1. Run `npm run monday`: the goal, the bugs, the order and what is stuck
2. Take the first issue in the order, or say what leaves if another one goes first
3. Hand the scope to Claude Code — prometeo plans, you approve, forja+centinela execute per issue
4. Friday afternoon: update **Now** in the roadmap — what closed, what enters, what leaves
5. End of phase: close it with one page (`npm run monday -- --retro`), then cooldown — no new features, only debt-paying work

Lessons-learned is captured in `docs/lessons.md` on two triggers: centinela
rejects the same issue twice in a row, or a P0 or P1 bug reaches `main`. Specific
triggers, low overhead. `prometeo` reads that log before it plans.

A second rejection also stops the work: it goes back to the maintainer, who cuts
scope, splits the issue or tries a throwaway experiment. A phase closes with one
page, `docs/runbooks/retro.md`, and one improvement comes out of it: no meetings,
no scores, no sprints.

**Enforced by:** nobody yet for the cadence, the appetite and the cooldown.
`npm run monday` says when **Now** has no goal, more than ten issues, no slot for
debt, or something in with nothing out, and names an open issue rejected twice;
nobody yet for whether the page of a phase is filled in.
Whether an issue is ready to build: `.claude/agents/prometeo.md` (§4) says it in
the plan, when a session dispatches it, and you decide. That the issue template,
the script and the web forms agree: `src/tests/issue-templates.test.ts`. The
format and length of the lessons log: `src/tests/agents-contract.test.ts`.

---

## 2. TDD — red → green → refactor

`type:feat` and `type:fix` issues ship a **failing behavior test first**, then
the implementation. Enforcement uses **commit trailers**, not git-log topology
(which breaks on squash-merges, rebases, and legitimate single-commit fixes).

### 2.1 The TDD tier rubric

Not every change deserves a red→green dance. Three tiers, set via
`tdd-tier:` issue label:

| Tier | Applies when | Required artifact |
|---|---|---|
| `tdd-tier:strict` | Default for `type:feat` and `type:fix` that change behavior | A `test(...)` commit *and* a `Tdd-Red: <sha>` trailer on the green commit *(or `Tdd-Red-Verified: inline` if test and fix landed in one commit after the test was verified red in-tree)* |
| `tdd-tier:smoke` | One-line variants, CSS-only tweaks, prop additions with default | A `?raw` source-text or render-once assertion is enough |
| `tdd-tier:exempt` | Copy fixes, comments, ADR additions, dep bumps with no behavior change | No new test required |

`prometeo` proposes the tier in its plan output; the human accepts or edits
the label before the run starts. `centinela` enforces against the labelled
tier, not against a global rule.

### 2.2 The trailer convention

The green commit carries a Git trailer:

```
feat(ui): button supports loading state (#N)

Adds a `loading` prop that disables clicks and shows a spinner.

Tdd-Red: 0a1b2c3
```

`Tdd-Red: <sha>` points back to the originating red commit on the branch. A
squash or a rebase keeps the trailer's text, but the commit it names is then
reachable only from the pull request, so check it before the merge. For
legitimate single-commit work (regression test+fix in one), use
`Tdd-Red-Verified: inline` — declares that the test was written and verified
red in the working tree before the fix.

### 2.3 The loop

- **prometeo** emits a `## Behavior contracts` section per issue: the 1-3
  user-observable behaviors that must hold (e.g. *"Field.Control renders
  without `useId` SSR error"*, *"Button with `loading` prop disables clicks"*).
  Also proposes a `tdd-tier:` label.
- **forja** writes the failing test, commits it (`test(scope): red for
  <behavior> (#N)`), runs `vitest --run` to confirm red, writes the
  implementation, commits it with the `Tdd-Red:` trailer pointing at the
  red commit's SHA. Then refactors what it touched while the tests stay green.
- For each "must", prometeo names one way it can break, and forja's report names the test
  that tries it, or what trying it takes when no test can. `scripts/break-lines.mjs` looks
  for those tests, and centinela runs it before anything else (#567). Tests that come from
  the solution show what it does, not how it breaks: most first versions of wave 3 were
  rejected for a case nobody had tried.
- **centinela** runs `scripts/check-tdd.mjs`, which finds the red commit and the test
  of each `feat` and `fix`, and opens that test. `npm run ship` puts the same lines in
  the pull request.

Source-text `?raw` assertions stay as smoke tests but they don't count as a
strict-tier behavior contract. The Form ↔ Field.Control SSR bug from Phase 1
would have been caught by a real render test.

Bugs found in production: **regression test first, fix second** — non-negotiable
regardless of tier. The fix says what introduced the bug, what should have caught
it and what prevents it now (`scripts/fix-lines.mjs`); `npm run monday` counts
the second over the last twenty bugs.

**Enforced by:** `.claude/agents/centinela.md` (§3.1), on the branch, when a
session dispatches it. CI runs the tests but does not check the trailer.

---

## 3. Spec-DD — Zod as the source of truth

Every cross-boundary type is a Zod schema, not a TypeScript interface. Types are
derived (`z.infer<typeof X>`), never authored alongside the schema.

- Schemas live in `src/schemas/`
- Forms: existing pattern in `src/components/ui/form.tsx` (already Zod-backed)
- Backend archetype (when it lands): `@hono/zod-openapi` produces OpenAPI specs
  from the same schemas → typed client + runtime validation share one source
- Tests assert **against** schemas
  (`expect(UserSchema.safeParse(input).success).toBe(true)`); schemas are not
  replaced by tests
- TypeScript `interface` for cross-boundary types is forbidden — use Zod, then
  `z.infer`

**Enforced by:** `.claude/agents/forja.md`, which is told to stop and report
instead of writing one. Nobody yet for code written any other way.

---

## 4. Persuasive design — ethical by default

This project ships persuasive technology. The FeedbackFAB is a *reduction-tech
trigger*; the sub-agent loop is a *tunneling sequence*; ErrorBoundary fallbacks are
*social-actor consolations*. We've been doing captology without naming it.

The full framework — grounded in BJ Fogg's *Persuasive Technology* (2003) plus
modern dark-patterns guidance — lives in [`docs/ETHICS.md`](./ETHICS.md).

Every UI-affecting PR passes the **8-item ethics checklist** before merge. The
checklist is **tiered** by PR surface area (full rubric in `docs/ETHICS.md`):

- **Tier-0** (docs / tests / typo fixes via path glob) — auto-skip
- **Tier-1** (UI tweaks that don't add behavior) — required items: **#1, #7, #8**
- **Tier-2** (new persuasive surface, new affordance, new flow, new telemetry) — required items: **#1, #2, #6, #7, #8** (Functional Triad classification may promote optional items #3, #4, #5 to required — see `docs/ETHICS.md`)

The 8 items:

1. Intent declared
2. No deception, no coercion
3. Asymmetric persistence justified
4. Borrowed credibility honest
5. Emotional cues reciprocal or disclosed
6. Surveillance overt and supportive
7. Vulnerable-group impact considered
8. Unintended-but-predictable outcomes named

**Item #7 is required at every non-zero tier** — it catches the most common
real-harm vector (quiet exclusion of screen-reader / anxious / non-native /
motor-impaired users), which the previous (1, 2, 6, 8) required set missed.

### `risk:high` follows triggers, not opinion

`prometeo` proposes `risk:high` when its planned changes match any of:

- New network request to a non-same-origin endpoint
- New `localStorage` / `IndexedDB` / cookie write of user input
- Routes under `/learn`, `/kids`, `/payments`, `/auth`
- Any change to `src/lib/diagnostics.*` or telemetry surfaces

`risk:high` requires the [Stakeholder Analysis ADR](./ETHICS.md#stakeholder-analysis)
in `docs/decisions/` before merge.

How much evidence a change needs, and what else it drags along, comes from the
risk map (`.claude/risk-map.json`, read by `scripts/risk-map.mjs`): four levels by
what happens if it fails. A fired trigger is level 3, the top one.

Mechanical checks via `npm run ux:check` catch the dark-pattern signatures that
have measurable forms (deceptive defaults, `prefers-reduced-motion` violations,
contrast failures, accessibility-washed CTAs — see ETHICS.md "false hierarchy").

**Enforced by:** `npm run ux:check` for contrast and reduced motion, whose tests
also run in CI. The checklist answers and the `risk:high` ADR:
`.claude/agents/centinela.md` (§5.1), when a session dispatches it.

---

## 5. UX/UI quality bar

7 measurable criteria (tracked in [`ROADMAP.md`](../ROADMAP.md) Epic 12):

| # | Criterion | Tool | Threshold |
|---|---|---|---|
| 1 | a11y violations | axe-core via Playwright | 0 serious, 0 critical |
| 2 | Lighthouse Performance | `@lhci/cli` mobile preset | ≥ 90 |
| 3 | Lighthouse a11y + Best Practices | `@lhci/cli` mobile preset | ≥ 95 each |
| 4 | `prefers-reduced-motion` respected | lint: every `motion/react animate=` is inside `LazyMotion` + `useReducedMotion()` branch (or `tailwindcss-motion`) | 0 unguarded |
| 5 | WCAG AA contrast | build-time check on `:root` / `.dark` var pairs | 0 failures (≥ 4.5:1) |
| 6 | Keyboard nav + visible focus | Playwright tab-walk on `/gallery/` | 100% reachable + `:focus-visible` ring |
| 7 | Theme-toggle zero-flash on Slow 3G | Playwright with network throttling | 0 FOUC frames |

What each check catches, when it runs and what nobody tests:
[`docs/testing/strategy.md`](./testing/strategy.md).

**Enforced by:** `npm run ux:check` for 4 and 5, on every PR.
`.github/workflows/visual.yml` for 1 and 6, weekly or by hand: a merge does not
wait for it. `npm run lighthouse` for 2 and 3, by hand. Nobody yet for 7.

---

## 6. Governance baseline

Minimum baseline (tracked in [`ROADMAP.md`](../ROADMAP.md) Epic 11):

- **LICENSE** — MIT for the scaffold; switch per project as needed
- **`SECURITY.md`** — vulnerability disclosure policy
- **`CODE_OF_CONDUCT.md`** — Contributor Covenant 2.1
- **`.github/dependabot.yml`** — weekly npm + Actions dependency updates
- **ADRs in `docs/decisions/`** — every irreversible architectural decision
  gets one ([template](./decisions/TEMPLATE.md))
- **CODEOWNERS** — optional; useful when the scaffold becomes shared
- **Branch protection** on `main`: require PR, require status checks, require
  linear history

**Enforced by:** `npm run doctor`, which warns when one of the files or a label
is missing, or when `main` is not protected. Branch protection is a GitHub setting
that a person turns on (`docs/governance/branch-protection.md`).

### Checklists

A list for a person has one moment, five to nine items, a way of using it (do, then
confirm; or read, then do) and the mistake behind each item. What a script can see is
not on a list.

- `.claude/checklists/before-merge.md`: before merging something people see or touch
- `.claude/checklists/new-project.md`: once, before the first feature

`.claude/checklists/quality-numbers.md` is not one of these: it is a menu for whoever
plans, with the quality requirements that people only miss when they are gone. Each one
chosen carries a number, the limit that fails and what measures it.

`docs/runbooks/device-checklist.md` is not one of these either: it is a script to follow with
a real phone or Mac in your hand, one block for each open question.

**Enforced by:** `src/tests/checklists.test.ts` for the shape. Nobody yet for whether
the person went through the list before merging.

---

## 7. The non-negotiables

These are absolute, whether or not a machine catches the violation:

- Never push to `main` — every change goes through a feature branch + PR.
  _Enforced by_ GitHub's branch protection once a person sets it
  (`docs/governance/branch-protection.md`); `npm run ship` also refuses
- Never bypass centinela. _Enforced by_ nobody yet: GitHub cannot tell whether
  it ran
- Never ship code that fails the 8-item ethics checklist (required items).
  _Enforced by_ `.claude/agents/centinela.md` (§5.1)
- Never use `--no-verify` or skip hooks. _Enforced by_ `npm run check:secrets` in
  CI for the hook that matters most: it reads every tracked file again. Nobody
  yet for the opt-in lint and type hook (`scripts/hooks/pre-commit`)
- Never use the prohibitions in [`CLAUDE.md`](../CLAUDE.md): `@radix-ui/*`,
  `framer-motion`, `@tremor/react`, `@astrojs/tailwind`, cross-island
  `React.createContext`. _Enforced by_ `src/tests/forbidden-imports.test.ts` in
  CI; `React.createContext` only by `.claude/agents/centinela.md` (§4)

**Enforced by:** the mechanism named in each line, or nobody yet where it says
so.

---

## References

- Fogg, B.J. (2003). *Persuasive Technology: Using Computers to Change What We
  Think and Do.* Morgan Kaufmann.
- Beck, K. et al. (2001). [Manifesto for Agile Software Development.](https://agilemanifesto.org/)
- Singer, R. (2019). [Shape Up: Stop Running in Circles and Ship Work that Matters.](https://basecamp.com/shapeup) Basecamp.
- Beck, K. (2002). *Test-Driven Development: By Example.* Addison-Wesley.
- European Commission (2022). [Digital Services Act, Article 25.](https://eur-lex.europa.eu/eli/reg/2022/2065)
