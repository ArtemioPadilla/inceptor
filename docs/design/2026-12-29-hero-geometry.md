---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: approved
date: 2026-12-29
scope: Seeded geometry of the CSS landing heroes (HeroMedia), issue 535
sketches: none (the maintainer judges screenshots of each hero with several seeds)
---

# Design: a geometry of its own per project

## Intent

Two generated projects with the same `hero` draw the same shapes: the DNA seed
reaches only the terrain's relief. Each project should get its own drawing of the
same hero, from the seed it already has, with nothing to configure.

## Directions considered

| Direction                        | Axis it explores  | Strength                                   | Cost                                        |
| -------------------------------- | ----------------- | ------------------------------------------ | ------------------------------------------- |
| A · more `hero` kinds            | what is drawn     | each new kind is fully designed            | out of scope (issue 535); collisions remain |
| B · seeded numbers only          | sizes and offsets | little code, low risk                      | two projects still look like the same hero  |
| C · seeded numbers and structure | shapes and counts | visibly different, same kind and same code | more combinations than anyone can look over |

## Chosen direction

C. The maintainer approved this spec on 2026-12-30, from its text: the pictures
of the seeds were not in front of them.

## Design DNA

No new axis and nothing to apply. `create-inceptor-app` already passes
`seed={0…999}` to `HeroMedia`; the same seed draws the same picture, and without
a seed the hero draws the geometry it had before.

| Kind     | What the seed changes                                                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| exploded | turn (to either side) and tilt, gap, size and stagger of the layers, order of the three middle layers, their cells, tiles and bars |
| horizon  | sun size and place, floor cell, angle and depth, a ridge of 5 to 9 points                                                          |
| orbits   | centre, core, 2 to 4 rings with their size, tilt, line and satellites                                                              |
| mesh     | size and place of the fields, which token each takes, place of the card, 3 to 5 rows                                               |
| terrain  | relief, grain, height and light, 3 to 5 pins and their wires                                                                       |
| device   | proportions and place, the screen's gradient and layout (sidebar, top bar, split), chip places                                     |
| type     | place, size and tilt of the letter, its outlines, a shape behind it (disc, ring, bars, dots)                                       |

`scene3d` shows the seeded `exploded` view until WebGL loads; the WebGL scene
itself is not seeded.

## Palette

Unchanged: tokens only, mixed with `color-mix`. The geometry module holds numbers
and names, never a colour.

## Type

Unchanged.

## The product's own idea

Not this: seeded shapes set projects apart but say nothing about the product. The
`graphic` slot is still where a project puts its own drawing.

## Layout

Same shell. The focus of every picture stays right of the veil; on a phone the
picture stays below the text. The resting frame is composed: the one movement a
hero makes ends on the element's own style, as before (`MOTION-4`), and
`--hero-motion: none` still switches it off.

The veil change that keeps the lead at 4.5:1 is a fix to the approved spec
[2026-12-04](./2026-12-04-hero-media.md) and does not depend on this one.

## Primary task and acceptance

A visitor reads the headline and uses the first action; the picture is
decorative (`aria-hidden`) and takes no focus. Accepted when the maintainer finds
the seeds of each kind different enough and every one of them composed.

## States and events

None: it is only read.

## UX rules

- `A11Y-2`: contrast in both themes, from the veil.
- `A11Y-8` and `MOTION-4`: motion only under `prefers-reduced-motion: no-preference`, once, within 5 s.

## Requirements found in tests

- Every `animation` uses `var(--hero-motion, …)`, has no `to` frame and no fill.
- No colour literal or stock palette class (`design:slop`).
- A generated project gets `hero-geometry.ts` with `HeroMedia`.

## Out of scope

- New kinds of hero, WebGPU, seeding the WebGL scene, section composition.

## Open items

- The maintainer has not yet looked at the pictures of the seeds.
- Is the change between seeds enough for `mesh` (mostly colour fields and card rows)?
- On a phone the shape behind the `type` letter sits above it, not behind it.
- The seeds were looked at in Chromium only; one of them also in Firefox and WebKit (#388).
