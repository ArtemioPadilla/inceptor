---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: proposed
date: 2026-12-22
scope: one scroll-driven landing section as a `composition` value (issue #447, item 7)
sketches: docs/design/sketches/scroll-moment/
---

# Design: the scroll moment

## Intent

A generated project's landing has a picture on the first screen (`hero`) and a
structure below it (`composition`), but nothing that answers the scroll. This
adds one section whose picture advances as the visitor reads the steps. The
visitor's task does not change: understand how the product works from the steps.

This spec supersedes the "animation on scroll" line under Out of scope in
`2026-12-08-section-composition.md`, for this one value only.

## Directions considered

| Direction | Axis it explores | Strength | Cost |
| --------- | ---------------- | -------- | ---- |
| [A · Thread](sketches/scroll-moment/index.html#a) ([png](sketches/scroll-moment/a-mid.png)) | a line drawn from step to step | No pinning, no extra scroll, works for any number of steps | Faint; close to `timeline` plus a progress line |
| [B · Docket](sketches/scroll-moment/index.html#b) ([png](sketches/scroll-moment/b-mid.png)) | one object that stays and gets ticked | A real picture that records progress; the text never moves | Pins; repeats the titles visually; adds scroll on tall screens |
| [C · Lock](sketches/scroll-moment/index.html#c) ([png](sketches/scroll-moment/c-mid.png)) | the steps themselves assemble into one block | No added element, no extra scroll, bold in print-like DNAs | The text being read moves sideways; reads as a scroll reveal (`SLOP-14`) |

## Chosen direction

**Recommended, not yet chosen: B · Docket**, as the value `docket`. It is the
only one where something advances that the page did not already show: a job card
that fills in. A is the safe alternative if pinning or extra scroll is not
acceptable. C is not recommended because it moves the text while it is read.

The human's choice and reasoning: pending.

## Design DNA

- Axis: `composition`, new value `docket`. Summary: "steps beside a pinned job
  card that is ticked as you scroll".
- Allowed as **third** value, never canonical, in:

| Direction | Values |
| --------- | ------ |
| product   | bento, stack, docket |
| workspace | bento, stack, docket |
| organic   | timeline, scroller, docket |
| friendly  | scroller, bento, docket |

- Why these: their motion is `calm` or `lively`, and each already has ordered or
  operational content. Directions whose canonical motion is `still` (swiss,
  instrument, terminal, civic, archival) do not list it, because `still` promises
  state changes only. `--set composition=docket` stays available to a human.
- Never canonical: it needs 3 to 6 ordered items, which not every landing has,
  and pinning should be a deliberate choice.
- Side effect: `resolveDna` picks by `hash % allowed.length`, so for these four
  directions a seeded deal can return a different `composition` than before.
  Stored `design/dna.json` files are unaffected.
- The sketches use this repository's DNA (swiss) only to hold the look fixed
  while comparing ideas.

## Palette

Tokens only. No new token.

| Token | Use |
| ----- | --- |
| `--foreground`, `--muted-foreground` | titles; body text, empty tick box outline |
| `--primary` | step code, tick, progress rule |
| `--card`, `--border` | the card and its row dividers |

Text never changes colour, background or opacity during the animation, so
contrast is the DNA's 4.5:1 at every scroll position.

## Type

Unchanged: `--font-display` for the heading and step titles, `--font-sans` for
text, `tabular-nums` for codes.

## The product's own idea

- The obvious idea here is: each step card fades up as it enters.
- Ours is: the steps fill in one job card, because in Inceptor every change is
  one issue that collects marks until it ships. For another product the card
  shows that product's own step codes and titles, nothing invented.

## Layout

- **Markup:** a root with `data-scroll-scene` holding an `aria-hidden` card (code
  and title per item) and the ordered list (code, title, body). The list is the
  content; the card is its picture. DOM order: card, then list.
- **From 720 px:** two columns, list left, card right, card sticky under the
  header. Each step has `min-height: 34svh`.
- **Below 720 px:** one column; the card is sticky under the header with 32 px
  rows (about 140 px for four items) and the steps pass beneath it.
- **Short screens (`max-height: 480px`):** 36 px rows (156 px for four items at
  844x390).
- **Timelines:** each step names a view timeline (`--s0` ...), the root declares
  `timeline-scope`, and each row's tick and rule follow their own step. The rule
  fills over `cover 25%` to `55%`; the tick is drawn (`stroke-dashoffset`) over
  `cover 40%` to `55%`.
- **Gate:** all motion, pinning and added height live inside
  `@supports (animation-timeline: view()) and (timeline-scope: --a)` and
  `@media screen and (prefers-reduced-motion: no-preference)`.
- **Static state** (no support, reduced motion, print): every row ticked, rules
  full, nothing pinned, no added height.
- **Extra scroll**, measured on the sketch with four items, against its static
  state:

| Viewport | Extra |
| -------- | ----- |
| 1440x900 | 607 px (0.67 screen) |
| 390x844  | 465 px (0.55 screen) |
| 844x390  | 0 px |
| 320x640  | 123 px |

## Primary task and acceptance

A visitor scrolls the landing and reads how the product works.

- Renders the same items as the other values, in order; no copy exists only in
  the card or only in an intermediate moment.
- Screen readers and the keyboard meet the list once, in document order; the card
  is `aria-hidden` and holds nothing focusable.
- Native scroll speed; no `scroll-snap`, no script, no `client:*`. Page
  JavaScript budgets unchanged.
- Animates only `transform`, `opacity`, `clip-path` or `stroke-dashoffset`.
- With reduced motion, without scroll timelines and in print, the static state
  above is what shows.
- The last step's tick completes on a page where the section is followed by the
  rest of the landing, at 1440x900, 390x844 and 844x390.
- With more than 6 items the card is not pinned (static state), so it cannot
  outgrow a short screen.
- No sideways scroll from 320 px.
- One per landing; `npm run design:review -- --scroll` reports no `scroll-dead`,
  `scroll-stuck` or `overflow-x` at its two viewports.
- A generated project with `--set composition=docket` builds, and
  `design:matrix` stays at 0 errors and 0 warnings.

## UX rules

- `MOTION-3` this is the page's one authored moment; `MOTION-4` reduced motion
  wins and nothing stays hidden; `MOTION-5` cheap properties only.
- `VIS-10` no sideways scroll; `VIS-12` structure only, same items and order.
- `SLOP-14` no fade-up on scroll: the text does not enter, it is already there.

## Requirements found in tests

- `src/tests/section-composition.test.ts`: the exact list of axis values; two or
  three allowed values per direction; every kind renders `items.map` and
  `role="list"` once, counted across the file. The card adds a second
  `items.map`, so that count assertion must change to check the content list per
  kind.
- Same file: the block is token-only (`scanSource` returns nothing), ships no
  `<script>` or `client:`, and `landing()` keeps `#steps`.
- `performance-budgets.json`: `/` is in the 6 kB group; this adds 0 kB.

## Out of scope

- JavaScript fallbacks or polyfills for browsers without scroll timelines.
- Scroll effects on the hero, cards, principles or call to action.
- Scroll snapping, horizontal pinned tracks, parallax, video or canvas scenes.
- A scroll moment on this repository's own home page.
- Changing any direction's canonical value.

## Open items

- The human picks A, B or C, and confirms the four directions.
- On a phone, the static state shows the ticked card above the same titles.
  Keep it (as sketched) or hide the card there.
- A hero that loops (for example `orbits`) plus `docket` gives two motions on one
  page; decide whether `MOTION-3` should forbid the pair.
- `timeline-scope` and per-item timelines need inline `style` attributes; check
  them against the site's CSP, if it restricts styles.
- `design:review --scroll` on the sketch: three scenes, no findings.
- Not verified: Safari, Firefox, a real touch device, a screen reader, print.
