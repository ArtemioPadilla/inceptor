---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: proposed
date: 2026-12-10
scope: the `glass` depth of the design DNA and every floating surface of the template (issue #341)
sketches: published comparison "Glass: tres opciones" (A today, B liquid chrome, C liquid chrome plus clear glass over brand art)
---

# Design: liquid glass that shows what passes behind it

## Intent

The `glass` direction did not read as glass: only a full-width header was
glass, at 70-85 % opacity, over a plain page; menus and dialogs were solid.
The owner picked option C on 2026-12-10 from a sketch that showed content
scrolling under the glass. This spec records that choice for approval.

## Decision

- **Opacity per theme, at the computed minimum.** The engine finds the lowest
  opacity at which foreground text clears 4.5:1 on the glass base (page
  background and popover surface) over a black and over a white backdrop,
  adds 4 points, floor 45 %. Glass DNAs land at about 52 % light, 64 % dark
  (was 70 %).
- **Floating chrome.** In the `glass` direction the header is an inset capsule
  (`.glass-bar`) with a lit rim. Menus, popovers, selects, tooltips, dialogs,
  alert dialogs, sheets, toasts and the command palette use `.glass` with the
  popover or page colour as base; in every other depth they stay solid and
  look as before. The first section of the page runs under the capsule, and a
  band of the brand's colours sits behind the bar only (it fades out by 104px,
  above the first line of text), so the glass shows colour even at rest; when
  the page scrolls, headlines and art read through it.
- **Liquid look.** 6 px blur (what passes behind stays recognisable), 1.9 saturation, a rim (highlight on top, shade
  below) and a soft lift (`--glass-shadow`, `--glass-rim`).
- **Clear glass over the brand's art.** `.glass-clear` (the hero's floating
  chips) is computed against the art's own colours (background, primary,
  brand fills, highlight, and a grey stand-in), not black or white: about
  33 % light, 51 % dark.
- **Reading sizes grow with the scale (every direction).** The owner found the
  text too small and out of proportion: display sizes grew with the scale while
  body text stayed at 16px. Each scale now has a reading ramp (xs to xl) that
  keeps phone sizes and grows at desktop: body 16.5-18px, lead 19-21px. The
  glass bar is as wide as the content it holds, and the hero chips use the
  small step.
- **Unchanged:** reduced transparency, increased contrast, forced colours and
  `data-glass="off"` make every glass surface solid; muted text becomes full
  ink only where glass is translucent.

## Requirements found in tests

- `src/tests/design-dna.test.ts`: every glass DNA at every hue, neutral and
  harmony keeps text at 4.5:1 on glass and on clear glass.
- `design:matrix` stays clean.

## Out of scope

- Real refraction (SVG displacement): Chromium-only, decoration (GLASS-6).
- Glass on content cards: content stays solid (GLASS-1).
