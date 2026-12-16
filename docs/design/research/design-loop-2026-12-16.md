# The design loop, run end to end (issue #390)

2026-12-16. A project was generated and taken through every step of the
design loop, with the real agents and skills, to find where they stall,
contradict each other or give little value.

## What was run

| Step | Who | Result |
|---|---|---|
| Generate | `init.mjs --name "Huerto Común" --direction organic --seed huerto` | Built. The seed gave a teal hue for a garden network. |
| Design round | `dedalo` (its own agent file, `/design`, the `design-direction` skill) | Three DNA options and three sketches, spec `status: proposed`. The dealt options needed hand-adjusting (a plum hue, the scaffold's default pairing). |
| Approval | human | **Not done.** Only the owner approves a spec, so the test kept it `proposed`. |
| Build | `forja` | Option A as a static page: 0 kB of JS against a 1 kB budget, `design:slop` 0 errors. |
| Deterministic review | `design:review` | **Caught what no agent saw:** the page scrolled sideways by 166 px at 390 px and 236 px at 320 px. |
| Gate | `centinela` | `REJECTED`, `NEEDS_HUMAN` / `DESIGN_SPEC_MISSING` (spec not approved). It also flagged the overflow error. The gate works. |
| Critique | `momo` | `RETRY_FORJA`: 1 Blocker (the overflow), 2 High (the waitlist form has no success or error state, and "Apuntarme" does not preselect the garden), 5 Medium, 3 Nit. It blamed the wrong element for the overflow (a wide table that was in fact scrolled correctly). |

The loop holds together: the review measures, the gate refuses an unapproved
redesign, the critic routes back to the builder. Its weak points were in what
each agent was told about a *generated* project, which differs from the
scaffold the agents were written in.

## Friction found, and what changed

Fixed in this change:

- **The overflow had no culprit.** `overflow-x` now lists the outermost
  elements past the right edge, with a selector and a hint. Here it was
  `span.sr-only` labels inside a table cell, absolutely positioned against
  nothing inside an unpositioned scroller, so they escaped it. The check
  follows containing blocks (playbook VIS-10).
- **`--accent` was silently ignored with `--options`**, so a round could not
  keep the product's colour family. It now holds for every dealt option, as
  does `--set`.
- **`design:dna --help` printed the direction list.** It now documents every
  flag.
- **Sketches could not be reviewed.** `design:review --base file://…` reviews
  them from disk, and `design:slop` scans them (it reads HTML).
- **dedalo's step 2 found nothing**: a generated project has almost no tests.
  It now also reads `performance-budgets.json`, the layout and `src/i18n/`,
  and checks the project's language (`init --lang`).
- **Identity and composition were sketched together**, which confounded the
  choice. dedalo now decides identity first (the DNA specimen), then
  composition on the chosen DNA.
- **Example data had no rule**: dedalo now labels it ("Ejemplo") or uses
  placeholders, and lists the real data the build needs.
- **The init DNA read as the product's**: the generated `CLAUDE.md` now says
  it is a placeholder until the first design round.
- **The generated header's nav was an empty array** with no hint: it carries
  a `TODO(agent)`.
- **forja and centinela assumed the scaffold**: `INTEGRATION-PLAN.md`, a
  `main` branch, `ux:check`, `lint`. Both now say what to use in a generated
  project; a missing script is reported as not run, never as pass or fail.
- **forja built states the budget could not hold** (form success and error
  need script on a 1 kB page). It now reads the budget first and sends the
  decision back; momo reads it too.
- **The design-direction skill said `npm run test` re-checks contrast**: true
  only in the scaffold. Corrected.
- **The generated README pointed at `docs/recipes/` without a link**: it now
  links to the scaffold's recipes.

Left as they are, with the reason:

- **The specimen uses generic copy and does not draw the hero or the
  composition.** The sketches carry the product; the specimen compares type,
  colour and shape, which is its job now that identity comes first.
- **No `--sketch-css` helper for fonts.** The `--write` in a throwaway copy
  that dedalo now documents gives the exact tokens; a helper can follow if
  every round keeps rebuilding it.
- **`report.json` has no summary line.** `report.md` has the table; the JSON
  stays a plain array so existing readers (`design:matrix`) keep working.
- **HeroMedia `terrain` has no pins API, and `SectionComposition` timeline
  has no action slot.** Both are decorative by design; a product's own data
  view (a map of its gardens) belongs in the product, as forja did here.
- **The human steps** (approving the spec, looking at the page on a phone)
  stay human. The loop stopped where it should.

## Not done

The second fix round (forja on momo's findings, then review again) was not
run: it waits on the spec's approval, which is a human step even in a test.
