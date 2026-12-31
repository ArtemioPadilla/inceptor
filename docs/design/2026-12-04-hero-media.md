---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: approved
date: 2026-12-04
scope: Landing hero of generated projects (HeroMedia, design DNA axis `hero`) and its showcase page
sketches: docs/design/sketches/hero-media/
---

# Design: programmatic hero media

<!-- Approval: the owner, in the session chat on 2026-12-04, after seeing the six sketches
     and the twelve reference sites: "avanza con todos, incluye todo" (all six heroes, a
     type-only hero and on-demand 3D). Recorded here so centinela can find it. -->

## Intent

Projects generated from the scaffold look alike because they share one landing skeleton and have no picture. The product's first screen should carry an image that is its own. Claude cannot draw photographs, so the picture is **drawn in code** from the project's tokens: no photo, no third-party asset, no request.

## Directions considered

| Direction | Axis it explores | Strength | Cost |
| --------- | ---------------- | -------- | ---- |
| A · exploded | product layers in 3D (CSS) | explains a product, modern | needs a product to explode |
| B · horizon | wireframe floor and sun | technical, bold | genre cliché if overused |
| C · orbits | SVG rings around a core | light, animated, infra/AI | abstract |
| D · mesh | colour fields and glass card | warm, human | the "AI gradient" risk: fields come from the brand hue |
| E · terrain | lit relief and annotation pins | industrial, operational | heavy SVG filter |
| F · device | a screen with floating chips | familiar product shot | looks like a template if unadorned |
| G · type | giant first letter in the display face | zero weight, distinctive per font | needs a strong face |
| H · scene3d | exploded view in WebGL | the most spectacular | three.js cost, loaded on demand only |

References (links only, nothing copied): tesla.com, apple.com, arkham.tech, nvidia.com, meta.com, spacex.com, anthropic.com, microsoft.com, abc.xyz, tsmc.com, salesforce.com, palantir.com. What they share: the image is the hero, one short headline, one action.

## Chosen direction

All of them, as values of a new DNA axis `hero`; each design direction allows two or three (catalogue). `lines` stays for the existing `bold` look.

## Design DNA

- Direction: any; axis `hero`: `lines | exploded | horizon | orbits | mesh | terrain | device | type | scene3d`
- Apply: `npm run design:dna -- --direction <id> --set hero=<kind> --write`, or `init.mjs --direction <id> --set hero=<kind>`
- Heroes per direction: scripts/lib/design-catalog.mjs (`axes.hero`, canonical first)

## Palette

Tokens only: `--primary`, `--brand-2`, `--brand-3`, `--highlight`, `--foreground`, `--background`, mixed with `color-mix`. No literal colour. Text always sits on a veil of `--background` (same as HeroGraphic), so contrast is the DNA's 4.5:1 whatever the picture does.

## Type

Unchanged (`--font-display`, `--font-sans`); the `type` hero uses the display face at poster size, decoratively (`aria-hidden`).

## The product's own idea

The generic heroes are a start. The design round of each project replaces the picture (`graphic` slot) with its own: a map, its data, the real product.

## Layout

Same shell as HeroGraphic: text column on the left over a veil; the picture fills the section behind it from `lg`, below the text on a phone. Light and dark. `scene3d`: the CSS exploded view shows until three.js loads (`client:visible`), always without WebGL or when the CPU would draw it (no GPU), and for `prefers-reduced-motion`.

## UX rules

- A11Y-2 contrast in both themes (veil); A11Y-8 motion only under `prefers-reduced-motion: no-preference`; PERF: three.js is a dynamic import, never in a page's static JS (budget); SLOP-10, SLOP-11 (the skeleton and the picture now vary per project).

## Requirements found in tests

- Page JS budgets (`check-budgets`): Hero3D must stay out of static JS.
- `design:slop`: no literal colours or stock palette in the blocks.
- init output tests: generated projects build, and import `three` only for `scene3d`.

## Out of scope

- Photography, video, Lottie. Section-level composition (cards, rhythm) is a later round.

## Open items

- WebGL verified in Chromium only (software rendering). The CSS and SVG heroes were also looked at
  in Firefox and in Playwright's WebKit on 2026-12-31 (#388), not in Safari: the type poster's bars
  were hairlines in Firefox (fixed), and the lit terrain is almost flat in that WebKit.
- The sketches under docs/design/sketches/hero-media/ are throwaway.
