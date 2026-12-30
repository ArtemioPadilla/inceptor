---
title: Design system for every project
description: How each generated project gets its own look, and the checks that keep it good.
---

A project generated from this scaffold should not look like the scaffold, or
like every other generated site. Inceptor handles that in three steps: **choose**
a look as data, **build** with tokens only, **check** what was built.

## 1. Choose: the design DNA

[Compare the directions on the same screen](/looks/#directions), then copy its generation command.

A **direction** is a coherent region of the design space (there are 19: Swiss,
editorial, quiet, luxury, product, instrument, terminal, brutalist, poster,
playful, organic, civic, archival, riso, glass, expressive, workspace,
friendly, bevel). Inside it, a **seed** varies eleven axes: type pairing, scale, shape,
depth, density, motion, neutrals, texture, colour harmony, **composition** (how the sections below the hero are arranged, see the [composition](/blocks/composition/) page) and **hero** (the
landing's picture, drawn in code from the tokens: no photo, no third-party
asset; see the [hero media](/blocks/hero-media/) page), plus the brand hue. Two projects in the same direction still differ; one project always
regenerates the same.

```bash
# at birth; it asks for the licence, or takes --license <SPDX id>
node scripts/init.mjs --name "My App" --direction civic --out ../my-app

# in a project: deal three options for a design round, then apply one
npm run design:dna -- --options 3 --directions civic,editorial,organic \
  --seed "My App" --specimen docs/design/sketches/home/dna-options.html
npm run design:dna -- --direction civic --seed "My App" --write
```

`--write` rewrites the managed block at the end of `src/styles/global.css`,
`design/dna.json`, `design/tokens.json` (W3C Design Tokens), `DESIGN.md` (the
contract agents read) and the font imports. To regenerate exactly what was saved, use
`npm run design:dna -- --from-current --write`. Set `DESIGN_DNA_REGISTRY` to a
`.jsonl` file and every new project moves away from the ones before it.

Accessibility is not an axis. Every combination keeps text at 4.5:1 in light
and dark, glass included. A seeded hue never lands on a major design system's
font, colour and shape fingerprint.

## 2. Build: tokens only

Colours, type, radii, shadows and spacing come from tokens; the DNA cannot
reach a literal. Status colours are `success`, `warning` and `destructive`.
`.glass` is for chrome only (header, menus, dialogs) and turns solid under
reduced transparency, more contrast, forced colours or `data-glass="off"`.

The rules agents follow, each with an ID (`SRCH-1`, `STAGE-1`, `INPUT-1`,
`GLASS-2`, `PLAT-3`…), are in the
[UX/UI playbook](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/design/ux-ui-playbook.md).
The scaffold ships the matching components: `CommandPalette` (recent and
suggested before typing), `EmptyState` (first run, no results), `SliderField`
(approximate by dragging, exact by typing).

## 3. Check: three layers

| Layer                                                      | Command                 | Blocks?                |
| ---------------------------------------------------------- | ----------------------- | ---------------------- |
| Source scan: colour literals, stock palette, generic tells | `npm run design:slop`   | errors (taste never)   |
| Rendered page at 390, 768 and 1440 px, light and dark      | `npm run design:review` | errors with `--strict` |
| Critic: hierarchy, flows, distinctiveness                  | the `momo` sub-agent    | no, advisory           |

`design:slop` has three levels. Errors and warnings are measurable: colours
outside the tokens, remote fonts, placeholder copy. **Taste** suggestions are
opinion, taken from shared "AI slop" lists (arrows on every button, sparkle
icons, pulsing dots, "10x" stats…): they are reported, never fail a run, and a
project switches them off or raises them in `design/slop.json`:

```json
{ "off": ["sparkle-icon"], "warn": ["arrow-buttons"] }
```

All three run locally, never in CI. The maintainers' own check generates a
project per direction and runs the first two: `npm run design:matrix`.

## Agents and skills

`dedalo` deals the options in a design round; `forja` builds with the
`frontend-craft` and `ux-patterns` skills; `centinela` rejects design-slop
errors; `momo` critiques the result (`design-review` skill). See
[Sub-agents](/docs/how-we-work/sub-agents/).
