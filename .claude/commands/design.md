---
description: Run a design round before building a page — sketches of several directions, then a spec in docs/design/.
---

Dispatch the `dedalo` sub-agent for the scope the user names (a page, a flow
or "the brand"). If no scope is given, ask which page.

1. `dedalo` reads the product and the tests, profiles it, deals design DNA
   options (`npm run design:dna -- --options 3 …`, a specimen in light and
   dark) and writes three to six self-contained sketches under
   `docs/design/sketches/<slug>/`, each on one dealt DNA.
2. Show the user where the sketches are and each direction's strength and
   cost. The user picks, mixes or asks for another round.
3. `dedalo` writes `docs/design/YYYY-MM-DD-<slug>.md` from
   `docs/design/TEMPLATE.md`, with `status: proposed`.
4. The user sets `status: approved`. Only then hand the spec to `prometeo`;
   `forja` applies the DNA with the command the spec records, and the
   `design-review` skill (with the `momo` critic) checks the built page.

Never mark a spec approved on the user's behalf.
