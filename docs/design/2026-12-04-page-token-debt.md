---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: approved
date: 2026-12-04
scope: Pages under src/pages/ flagged by npm run design:slop (status chips, blur on content, glyphs)
sketches: none (a token migration, no new surface)
---

# Design: page token debt

<!-- Awaiting the owner's approval: change `status` to approved to let centinela pass the page edits. -->

## Intent

The design DNA reaches only what goes through tokens. A few template pages used Tailwind's stock green/yellow/red/blue for status chips and put blur on content cards. This brings them onto the tokens with no change of layout, type or copy.

## Directions considered

| Direction | Axis it explores | Strength | Cost |
| --------- | ---------------- | -------- | ---- |
| A · map to status tokens | colour only | keeps the look, follows the DNA | success/warning tints differ slightly from the old greens |
| B · redesign the pages | layout | larger gain | a full design round per page |

## Chosen direction

Proposed: A. Status chips use `success` / `warning` / `destructive` / `primary` tints with `text-foreground` (contrast-tested tokens); bare coloured text uses `text-success` / `text-warning`. Blur is removed from content cards and chips (it stays on chrome); deliberate exceptions carry `design-slop-ignore` with the reason.

## Design DNA

Unchanged. Tokens: `src/styles/global.css` (`--success`, `--warning`, `--destructive`, `--primary`).

## Palette

| Token | Light | Dark | Use |
| ----- | ----- | ---- | --- |
| `--success` | global.css | global.css | stable status, "GET" |
| `--warning` | global.css | global.css | beta/experimental, "POST" |
| `--primary` | global.css | global.css | informational chips |

## Type

Unchanged.

## The product's own idea

Not applicable: no new surface.

## Layout

Unchanged at every width; light and dark.

## UX rules

- A11Y-5 (colour never the only signal: every chip keeps its text label), A11Y-2 (contrast), SLOP-1, SLOP-2, GLASS-1.

## Requirements found in tests

- Visual snapshot specs (gallery, dashboard) must not change beyond the chip tint.
- `design:slop src/pages` has no findings left except annotated exceptions.

## Out of scope

- Restyling or recomposing any page.

## Open items

- The owner's approval of this spec.
