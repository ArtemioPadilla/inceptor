---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: approved
date: 2026-12-08
scope: landing sections below the hero, in every generated project (issue #386, epic #341)
sketches: docs/design/sketches/section-composition/
---

# Design: section composition below the hero

## Intent

The `hero` axis (#382) varies the first screen, but below it every project still
gets the same skeleton: cards, steps, principles, call to action. A visitor who
scrolls sees the same page whatever the direction. This spec adds a
`composition` axis so the sections themselves are arranged differently per
direction, with real content, not placeholder tiles.

## Directions considered

| Direction                                                  | Axis it explores | Strength                                              | Cost                                                           |
| ---------------------------------------------------------- | ---------------- | ----------------------------------------------------- | -------------------------------------------------------------- |
| [A · Bento](sketches/section-composition/index.html#a)     | `bento`          | Anchor feature plus supporting facts; fits product UI | Needs 4 to 6 items of uneven weight                            |
| [B · Scroller](sketches/section-composition/index.html#b)  | `scroller`       | Compact; shows steps or cases in one band             | Content off-screen is missed; needs a scroll cue               |
| [C · Editorial](sketches/section-composition/index.html#c) | `editorial`      | Reads like a publication; suits serious products      | Text-heavy; needs real copy                                    |
| [D · Timeline](sketches/section-composition/index.html#d)  | `timeline`       | Order and time are the message                        | Reads as a list on phones                                      |
| Current                                                    | `stack`          | Works everywhere, already tested                      | It is the shared skeleton this spec removes as the only option |

## Chosen direction (proposed)

All five become values of one axis; no single option wins globally. `stack` stays
as the safe value. Each direction allows two or three values (like `hero`), the
first being its canonical one. Boldness stays in one place: the composition
changes structure, never colour, contrast or target size.

## Design DNA

- Axis: `composition` with values `stack`, `bento`, `scroller`, `editorial`, `timeline`.
- Allowed per direction (first is canonical; proposal, to adjust in review):

| Direction  | Values              | Direction  | Values              |
| ---------- | ------------------- | ---------- | ------------------- |
| swiss      | editorial, stack    | archival   | editorial, timeline |
| editorial  | editorial, timeline | riso       | bento, scroller     |
| quiet      | stack, editorial    | glass      | bento, scroller     |
| luxury     | scroller, editorial | expressive | bento, scroller     |
| product    | bento, stack        | workspace  | bento, stack        |
| instrument | bento, stack        | friendly   | scroller, bento     |
| terminal   | timeline, stack     | bevel      | bento, scroller     |
| brutalist  | bento, timeline     | poster     | scroller, bento     |
| playful    | scroller, bento     | organic    | timeline, scroller  |
| civic      | stack, editorial    |            |                     |

## Layout

- All values render the same items, so no copy is lost by switching. In the
  first implementation the composition replaces the steps section (the look's
  `levels`); cards, principles and the call to action keep their bands.
- Phone width: `bento` collapses to one column; `scroller` stacks vertically
  below `sm` and scrolls sideways only from `sm` up, as a focusable labelled
  `region`; `editorial` stacks label above text; `timeline` keeps the rail
  (its line is drawn with the scroll since `2026-12-22-scroll-moment.md`).
- Light and dark: tokens only; no colour literals (design:slop).

## Primary task and acceptance

A visitor scrolls the landing and understands what the product does from the
sections alone, with the keyboard or a screen reader.

- Keyboard order follows reading order in every value; the scroller is reachable
  and scrollable with arrow keys; nothing essential exists only off-screen.
- `prefers-reduced-motion`: no animated scrolling or reveals.
- No-JS: all values render as static HTML; no value needs an island.
- Tests: for every direction pair, structural distance (hero + composition
  differ for at least half of the direction pairs) stays above a minimum;
  `design:matrix` stays clean (0 errors, 0 warnings).

## UX rules

- `VIS-8` one h1, headings in order inside every value; `VIS-9` targets
  big enough to hit; `MOTION-4` reduced motion always wins.
- `VIS-10` (no sideways scroll) applies to the page, not to a labelled region:
  the scroller scrolls inside its own `region` only from `sm` up and stacks
  vertically below it, so 320 px never needs sideways scrolling. The rule text gets that clarification when
  implemented, plus a new rule `VIS-12`: composition changes structure only,
  never hides essential content.

## Requirements found in tests

- `src/tests/design-dna.test.ts`: directions stay at distance >= 0.3; each new
  axis needs entries per direction.
- `src/tests/init-design-dna.test.ts`: generated projects are covered per axis.
- Page JS budgets (`check:budgets`): compositions are CSS-only, no new JS.

## Out of scope

- Per-section imagery (covered by `hero`); section copy generation; animation on scroll.

## Open items

- Confirm the per-direction table above.
- Whether `timeline` needs dated copy, or ordered steps are enough.

## Implementation notes (deviations from the plan, found in review)

- One `SectionComposition` block with a `kind` prop instead of four blocks.
- Only the steps section is swapped; applying the axis to cards and principles
  is a follow-up.
- The structural-distance test is the existing `dnaDistance >= 0.3` check across
  canonical directions, which now includes this axis.

## Implementation plan (after approval)

1. **Blocks** (`src/components/blocks/`): `SectionBento`, `SectionScroller`, `SectionEditorial`, `SectionTimeline`, taking the same props as `PairedCards` / `LevelLadder`; gallery entries in `src/content/gallery.ts` and `npm run gen:catalog`; demo page `/blocks/composition`.
2. **DNA** (`scripts/design-dna.mjs`, `scripts/lib/design-catalog.mjs`): axis `composition`, per-direction lists, `dnaDistance` weighting, DESIGN.md and `design/dna.json` output, `directions.md` regenerated.
3. **Generation** (`scripts/looks.mjs`, `scripts/init.mjs`): `landing(look, { composition })` swaps the section blocks like `heroNeeds`; copy only the needed blocks.
4. **Tests**: axis values, contrast untouched, structural-distance test, init per value, a11y of the scroller.
5. **Verify**: `npm run check`, `design:matrix` over all 19 directions, `design:review` on three generated projects, then momo.
6. **Ship**: one branch, one push, PR closing #386; playbook rule `VIS-12`; ROADMAP line.
