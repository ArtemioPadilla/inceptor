---
title: Testing — Vitest + Playwright
description: Unit tests with Vitest, visual regression with Playwright.
---

What each check catches, when it runs and what nobody tests is on one page,
[`docs/testing/strategy.md`](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/testing/strategy.md).
This one is about the tools.

This scaffold uses two test layers: **Vitest** for source-level and behavior tests,
**Playwright** for visual regression and end-to-end accessibility checks.

Which cases to write comes first: the `test-design` skill
([`.claude/skills/test-design/`](https://github.com/ArtemioPadilla/inceptor/blob/main/.claude/skills/test-design/SKILL.md))
goes from the shape of the problem to a list of cases.

## Vitest — unit and source-text tests

Test files live next to the source they test (for component behavior tests) or in
`src/tests/` (for page-level and cross-cutting assertions).

### Pattern A — behavior tests (React Testing Library)

The minimum for a component: render it, do what a person would do, check what
they get, and include one case where it refuses:

```ts
// src/components/ui/button.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeDefined();
  });
});
```

### Pattern B — source-text inspection (`?raw`)

Only on top of a behavior test, for what a render cannot see, like a banned import.
It proves something is written, not that it works:

```ts
// src/tests/my-component.test.ts
import { describe, expect, it } from 'vitest';
import source from '../components/ui/my-component.tsx?raw';

describe('MyComponent', () => {
  it('exports MyComponent', () => {
    expect(source).toMatch(/export\s+\{[^}]*\bMyComponent\b/);
  });

  it('uses cn from @/lib/utils', () => {
    expect(source).toMatch(/from ['"]@\/lib\/utils['"]/);
  });
});
```

### Running tests

```bash
npm run test            # vitest watch
npx vitest --run        # single run (CI mode)
```

## Playwright — visual regression + accessibility

Playwright tests live in `tests/` at the repo root. Two separate runs:

- **`visual.yml`** CI workflow — snapshots in `tests/__screenshots__/`
- **`tests/visual/keyboard-nav.spec.ts`** — checks tab order and visible focus on the home page, gallery, form controls and dashboard

```bash
npx playwright test                         # run all
npx playwright test tests/visual/a11y.spec.ts tests/visual/screen-reader.spec.ts
npx playwright test --update-snapshots      # refresh screenshots (Linux env required)
```

> Snapshot updates must be run in the same Linux environment as CI to avoid
> pixel-level OS rendering differences. See `CONTRIBUTING.md — Visual regression`.

## Screen-reader checks

axe (`tests/visual/a11y.spec.ts`) checks attributes element by element. Three
more layers check what a screen-reader user actually meets:

| Layer | Where | What it catches |
|---|---|---|
| 1. Virtual screen reader | `src/tests/screen-reader.ts` (jsdom, `npm run test`) | what a person is **told** when a component renders or gets focus: role + name + state + description |
| 2. Live announcements | `scripts/lib/live-announcements.mjs` | the same sentence announced twice (or by two regions), an assertive interruption that is not an error, text sent into a region hidden from assistive technology |
| 3. Accessibility-tree invariants | `scripts/lib/aria-invariants.mjs` | not one `main` or one `h1`, unnamed controls or dialogs, several `navigation` landmarks without distinct labels, focus inside `aria-hidden` / `inert` |

Layers 2 and 3 run in the browser in `tests/visual/screen-reader.spec.ts`, over
the same routes as the axe gate plus a toast flow. They also have Vitest suites
of their own (`src/tests/live-announcements.test.ts`,
`src/tests/aria-invariants.test.ts`).

```bash
npm run build
npm run a11y        # axe + screen-reader smoke
npm run a11y:sr     # screen-reader smoke only
```

### When axe-core changes

Which rules the axe gate runs depends on the axe-core version as well as the
WCAG tags: a minor release can promote a rule out of `experimental` into the
tags we scan. That is how axe-core 4.11 → 4.14 turned the gate red on every
route without a UI change (#370). Since the browser gate does not run per PR,
`src/tests/axe-gate-pin.test.ts` does, in `npm run test`: it compares the
installed engine with `scripts/lib/axe-gate.verified.json` (the version and
rule ids the gate last ran green against) and, on a bump, names the rules that
joined or left. To take the bump: `npm run build && npm run a11y`, fix what it
finds in the components (never by disabling a rule or skipping a route), then
update the pin.

In a component test:

```tsx
import { readAll, speakFocused, spokenWith, trackAnnouncements } from '@/tests/screen-reader';

const announcements = await trackAnnouncements(); // start BEFORE rendering
render(<MyForm />);
await user.click(screen.getByRole('button', { name: 'Save' }));
const log = await announcements.settled();
expect(log.filter((e) => /saved/i.test(e.text))).toHaveLength(1);
expect(announcements.problems()).toEqual([]);
expect(spokenWith(await readAll(), 'button', 'Save')).toBe(true);
announcements.stop();
```

Rules these checks enforce, worth knowing when you write UI:

- Label every `<nav>`: each page already has the header and footer navs.
- Only errors interrupt: `<Alert variant="destructive">` is `role="alert"`, the
  other variants are a polite `role="status"`.
- One `<Toaster />` per page: `toast()` goes through one shared manager, so
  every mounted Toaster announces every toast.
- Assert stable meaning (role, name, state), never a whole spoken log.

What they cannot tell you: whether a name is a *good* name, reading order, or
how NVDA, JAWS, VoiceOver or TalkBack render the tree. They do not replace a
manual pass with a real screen reader.

## TDD tier rubric

Not every change needs a full red→green dance. See [TDD with commit trailers](/docs/how-we-work/tdd/)
for the `tdd-tier:strict` / `tdd-tier:smoke` / `tdd-tier:exempt` rubric.

**Bugs found in production: regression test first, fix second — non-negotiable
regardless of tier.**

Full guide → [`docs/COMPONENTS.md §7`](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/COMPONENTS.md#7-tests)
