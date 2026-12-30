<!--
Skip the rest of this template only if your PR is tier-0:
   docs/**, *.md, *.mdx, or tests/** changes only.
Otherwise, fill out the sections below. See .claude/checklists/ethics.md for
the tier rubric and the full 8-item checklist.
-->

## Summary

<!-- What this PR does, in 1-3 sentences. Over about 400 changed lines, also say where to start reading. -->

Closes #

## Criteria

<!--
One line for each criterion of the issue, from centinela's table: met, dropped
(why), postponed (#N) or untested (what it would take), and where it was checked: in
a browser, in a simulation or by reading. Never tick what nobody looked at.
-->

## TDD evidence

<!--
`npm run ship` fills this in; by hand, paste what `node scripts/check-tdd.mjs`
prints. Where it finds no red test, say why: tdd-tier:smoke or exempt.
-->

## If this fixes a bug

<!--
Three lines for each bug, or delete the section. `npm run ship` copies them from the
commit; by hand, paste what `node scripts/fix-lines.mjs` prints.

Introduced by: the pull request or commit. If nobody knows, "unknown" and what was tried
Should have caught it: the check, first, as `docs/testing/strategy.md` names it
Prevented now by: the test or rule
-->

## Ethics & UX checklist

<!--
Required items for the tier (see .claude/checklists/ethics.md). N/A is fine for non-required items with a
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

## Security (level 3 only)

<!--
`node scripts/risk-map.mjs` says the level of the change. At level 3: who gains from
attacking it, what comes in, what leaks and how we recover. Otherwise delete the section.
-->

## Evidence

<!-- "None" is a fine answer, and says somebody thought about it. -->

- **Verified in:** <!-- the commands that ran and passed (`npm run check`, `ux:check` for tier 1, `a11y` for tier 2), and the browsers, sizes and themes someone looked at -->
- **Not verified:** <!-- what, and what it would take -->
- **Decided without asking:** <!-- each choice the issue left open -->
- **Pending:** <!-- each with its issue number -->

---

Before merging something people see or touch: [seven things a script cannot check](https://github.com/ArtemioPadilla/inceptor/blob/main/.claude/checklists/before-merge.md), about ten minutes, for the person who merges.
