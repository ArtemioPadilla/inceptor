---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: proposed
date: YYYY-MM-DD
# The page, flow or surface this spec covers.
scope: …
# Folder with the sketches the decision was made on.
sketches: docs/design/sketches/…
---

# Design: …

<!--
Written by dedalo after the design round, approved by a human, read by
prometeo and forja. A builder should be able to build the page from this file
without asking what it should look like. Replace every "…" and delete these
comments.
-->

## Intent

<!-- What the product is, who lands here, and the one thing they should do. -->

## Directions considered

<!-- One row per sketch, including the ones that lost. -->

| Direction | Axis it explores | Strength | Cost |
| --------- | ---------------- | -------- | ---- |
| A · …     | …                | …        | …    |

## Chosen direction

<!-- Which one, what was taken from the others, and why. In the human's words where possible. -->

## Design DNA

<!-- The decision as data. dedalo deals options with
     `npm run design:dna -- --options 3 --directions … --specimen …`; once this spec is
     approved, forja applies the chosen one with the command below, which writes the
     tokens (src/styles/global.css), design/dna.json, DESIGN.md and the font imports. -->

- Direction: `…` (docs/design/directions.md)
- Seed: `…`
- Axes: pairing `…` · scale `…` · shape `…` · depth `…` · density `…` · motion `…` · neutral `…` · texture `…` · harmony `…` · hue `…`
- Apply: `npm run design:dna -- --direction … --seed "…" --write --idea "…"` (`--idea`: the product's own idea in one line, kept in the registry when there is one)
- Options that lost: …

## Palette

<!-- Tokens, never hex in components. Say what each colour is for and which text goes on it.
     Say which colours are ruled out and why (docs/foundation/brand.md). -->

| Token       | Light | Dark | Use |
| ----------- | ----- | ---- | --- |
| `--primary` | …     | …    | …   |

## Type

| Use     | Family | Weight | Token            |
| ------- | ------ | ------ | ---------------- |
| Display | …      | …      | `--font-display` |
| Text    | …      | …      | `--font-sans`    |

## The product's own idea

<!-- The one thing on this page that only this product has (its data, its place, an
     object from its world), and how it is drawn. If there is none yet, say so. -->

- The obvious idea here is: …
- Ours is: … because …

## Layout

<!-- Section by section, at desktop and at phone width. What moves, what is hidden,
     what stays on the first screen. Light and dark. -->

## Primary task and acceptance

<!-- Describe the entry point and the expected result. Cover keyboard order,
     mobile and desktop composition, and what shows on a first visit, with
     nothing to show and with far more than expected. Link the compared sketches by stable option ID.
     Record the user's reasoning and any open decisions. -->

## States and events

<!-- One table for each piece that somebody operates: a form, a wizard, a table with
     filters, a dialog. For a page that is only read, delete the table and write "none:
     it is only read". Each cell says what the person sees and what is kept of theirs, or
     "cannot happen", with the reason. An empty cell is a question that nobody has
     answered: leave it empty and copy it to Open items. The spec is approved once none
     is left. How to fill it in: the ux-patterns skill. -->

| What happens                        | Idle | Busy | Failed | Done |
| ----------------------------------- | ---- | ---- | ------ | ---- |
| Click or tap                        |      |      |        |      |
| Double click                        |      |      |        |      |
| Keyboard: Enter, Escape, Tab        |      |      |        |      |
| Back, close or reload               |      |      |        |      |
| A late answer, to an older question |      |      |        |      |
| No answer, or no connection         |      |      |        |      |
| The session expired                 |      |      |        |      |
| An error comes back                 |      |      |        |      |

## UX rules

<!-- The playbook rules (docs/design/ux-ui-playbook.md) this page depends on, by flow,
     e.g. "Search: SRCH-1 recent and popular searches on focus". momo and centinela
     check them by ID. -->

- …

## Requirements found in tests

<!-- What the existing tests assert about this page (headings, link targets, accessible
     names, request and print budgets, CSP). These are requirements, not obstacles. -->

- …

## Out of scope

- …

## Open items

<!-- Decisions still the human's (each empty cell of States and events is one), assets still missing, things not verified. -->

- …
