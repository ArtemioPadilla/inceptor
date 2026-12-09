---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: approved
date: 2026-12-09
scope: the landings and design DNA that create-inceptor-app generates (issue #418)
sketches: none (no new layout; decisions on existing defaults)
---

# Design: AI-slop audit of generated projects

## Intent

A shared list of "signs a design is AI slop" named several things Inceptor
generates by default. The list is opinion, so nothing here bans a look; it
only stops Inceptor from handing the same signs to every project by default.

## Decisions (the owner's, recorded in #418 on 2026-12-09)

| Sign | Decision | Change |
| --- | --- | --- |
| Instrument Serif as display face | Canonical in `quiet` only | `instrument-quiet` removed from `workspace`'s pairings |
| Blurry glows behind the hero | Canonical in `glass` only, where glass needs a backdrop | `mesh` moves to second place in `quiet`, `playful`, `organic` and `expressive`; their canonical heroes become `type`, `lines`, `terrain` and `device` |
| One painted word in the headline | Off by default | `landing()` writes the phrase as plain headline text; `init --highlight` restores the painted block |
| Taste rules in `design:slop` | Inform, never block | Shipped in #420 (`SLOP-14`, `SLOP-15`) |

Kept on purpose: the editorial look's lead paragraph keeps its start rule in
the foreground ink. It marks a standfirst, like a pull quote, and uses no
accent colour, so `accent-border` does not apply.

## Layout

No section moves. Generated first screens change only where a direction's
canonical hero changed (four directions) and in the headline treatment.

## Requirements found in tests

- `src/tests/design-dna.test.ts`: canonical directions stay at distance >= 0.3.
- `src/tests/slop-audit.test.ts`: the three decisions above.
- `design:matrix`: 19/19 clean.

## Out of scope

- Removing Instrument Serif from the catalogue; reducing glow intensity.
