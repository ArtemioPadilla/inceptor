---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: approved
date: 2026-12-22
scope: the `timeline` composition draws its line with the scroll (issue #447, item 7)
sketches: docs/design/sketches/scroll-moment/
---

# Design: the scroll moment

## Intent

A generated project's landing has a picture on the first screen (`hero`) and a
structure below it (`composition`), but nothing that answers the scroll. This
gives one of the compositions a line that is drawn as the visitor reads the
steps. The visitor's task does not change: understand how the product works.

This spec supersedes the "animation on scroll" line under Out of scope in
`2026-12-08-section-composition.md`, for `timeline` only.

## Directions considered

| Direction                                                                                   | Axis it explores                             | Strength                                                   | Cost                                                                     |
| ------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| [A · Thread](sketches/scroll-moment/index.html#a) ([png](sketches/scroll-moment/a-mid.png)) | a line drawn from step to step               | No pinning, no extra scroll, works for any number of steps | Faint; close to `timeline` plus a progress line                          |
| [B · Docket](sketches/scroll-moment/index.html#b) ([png](sketches/scroll-moment/b-mid.png)) | one object that stays and gets ticked        | A picture that records progress; the text never moves      | Pins; repeats the titles; adds 0.67 screens on desktop; much empty space |
| [C · Lock](sketches/scroll-moment/index.html#c) ([png](sketches/scroll-moment/c-mid.png))   | the steps themselves assemble into one block | No added element, no extra scroll, bold in print-like DNAs | The text being read moves; reads as a scroll reveal (`SLOP-14`)          |

## Chosen direction

**A · Thread, as the new form of `timeline`** and not as a new axis value. The
owner approved it on 2026-12-22, following the main session's recommendation.
dedalo had recommended B. Reasons for A: B repeats every title, lengthens the
page and leaves large gaps on a phone; A is so close to `timeline` that two
values would be the same option twice; and with no new value, seeded deals stay
as they were.

## Design DNA

- Axis: none added. `timeline` stays canonical in terminal and organic, and
  allowed in editorial, brutalist and archival.
- `motion: still` promises state changes only, so it turns the drawing off
  (`--scroll-moment: none` in the DNA block) and shows the whole line.
- The marks take their corner from the DNA's shape (`rounded-sm`).

## The product's own idea

- The obvious idea here is: each step card fades up as it enters.
- Ours is: a thread that joins the steps, because their order is the message.

## Layout

- From 768 px the steps alternate either side of a centred line; the left side
  is aligned to the line. Below that, one column with the line at the start.
- Reading order is the document's order. The line and marks are `aria-hidden`.
- The line fills over `cover 25%` to `65%` of its step's way through the screen;
  the mark over `cover 15%` to `30%`.
- Gate: `@supports (animation-timeline: view())` and
  `@media screen and (prefers-reduced-motion: no-preference)`. Otherwise the
  line is whole and every mark is filled.

## Primary task and acceptance

A visitor scrolls the landing and reads how the product works.

- Same items, same order, no copy that exists only in a moment of the animation.
- Text never moves, fades or changes colour with the scroll.
- Native scroll; nothing pins; the page is no longer for it. No JavaScript.
- Animates `transform` and `opacity` only.
- `npm run design:review -- --scroll` reports no `scroll-dead`, `scroll-stuck`
  or `overflow-x` on `/blocks/composition/`.
- No sideways scroll from 320 px.

## UX rules

- `MOTION-3` one authored moment; `MOTION-4` reduced motion wins and nothing
  stays hidden; `MOTION-5` cheap properties only.
- `VIS-10` no sideways scroll; `SLOP-14` no fade-up on scroll.

## Out of scope

- JavaScript fallbacks for browsers without scroll timelines.
- Scroll effects on the hero, cards, principles or call to action; snapping,
  pinned tracks, parallax.
- This repository's own home page.

## Open items

- Not verified: Safari, Firefox, a real touch device, a screen reader (#388).
