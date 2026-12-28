<!--
Skip the rest of this template only if your PR is tier-0:
   docs/**, *.md, *.mdx, or tests/** changes only.
Otherwise, fill out the sections below. See docs/ETHICS.md for the tier
rubric and the full 8-item checklist.
-->

## Summary

<!-- What this PR does, in 1-3 sentences. Over about 400 changed lines, also say where to start reading. -->

Closes #

## Criteria

<!--
One line for each criterion of the issue, from centinela's table: met, dropped
(why) or postponed (#N), and where it was checked: in a browser, in a simulation
or by reading. Never tick what nobody looked at.
-->

## TDD evidence

<!-- For type:feat / type:fix only. Skip if tdd-tier:exempt or smoke. -->

- [ ] A failing `test(...)` commit precedes the first `feat(`/`fix(` commit
- [ ] The green commit carries a `Tdd-Red: <sha>` trailer (or `Tdd-Red-Verified: inline`)

## Ethics & UX checklist

<!--
Required items for the tier (see docs/ETHICS.md and the canonical source at
.claude/checklists/ethics.json). N/A is fine for non-required items with a
one-line reason.
-->

**1. Intent declared** *(required at every non-zero tier)*
> What behavior change does this PR push the user toward, and whose benefit?

**2. No deception, no coercion** *(required at tier 2)*

**3. Asymmetric persistence justified**

**4. Borrowed credibility honest**

**5. Emotional cues reciprocal**

**6. Surveillance overt and supportive** *(required at tier 2)*

**7. Vulnerable-group impact considered** *(required at every non-zero tier)*

**8. Unintended-but-predictable outcomes named** *(required at every non-zero tier)*

## Evidence

<!-- "None" is a fine answer, and says somebody thought about it. -->

- **Verified in:** <!-- the commands that ran and passed (`npm run check`, `ux:check` for tier 1, `a11y` for tier 2), and the browsers, sizes and themes someone looked at -->
- **Not verified:** <!-- what, and what it would take -->
- **Decided without asking:** <!-- each choice the issue left open -->
- **Pending:** <!-- each with its issue number -->
