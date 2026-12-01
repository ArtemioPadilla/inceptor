/**
 * The axe gate's rule set, as data a unit test can pin.
 *
 * The browser gate (`tests/visual/a11y.spec.ts`) runs in `visual.yml`, on
 * dispatch and weekly, never per PR (#334). Its verdict depends on two inputs:
 * our pages and the axe-core engine. Our pages change in PRs that touch UI; the
 * engine changes in dependency PRs, and a minor axe-core release can promote a
 * rule into the WCAG tags we gate on. That is how `main` went red without a
 * single UI change: axe-core 4.11.4 -> 4.14.1 (the Dependabot batch, #348)
 * started gating `label-content-name-mismatch` and `aria-tab-name`, and no
 * browser run happened between that merge and the next UI PR.
 *
 * `axe-gate.verified.json` records the axe-core version and the rule ids the
 * gate was last run green against; `src/tests/axe-gate-pin.test.ts` compares it
 * with the installed engine in `npm run check`, so the PR that bumps axe-core
 * fails per PR and says which rules joined, instead of a later scheduled run.
 */
import { createRequire } from 'node:module';

/** WCAG 2.1 AA, the baseline the gate scans for (docs/PRINCIPLES.md §5). */
export const AXE_GATE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/**
 * The axe-core instance the browser gate injects: the one `@axe-core/playwright`
 * resolves, not whatever copy happens to sit at the top of node_modules.
 */
export function loadGateAxe() {
  const fromHere = createRequire(import.meta.url);
  const fromAxePlaywright = createRequire(fromHere.resolve('@axe-core/playwright'));
  return fromAxePlaywright('axe-core');
}

/**
 * The rule ids axe runs for `runOnly: { type: 'tag', values: tags }`, which is
 * what `AxeBuilder.withTags(tags)` sends: every rule carrying one of the tags,
 * minus the engine's default tag exclusions (`experimental`, `deprecated`)
 * unless a tag asks for them. Sorted, so a diff reads cleanly.
 */
export function gatedRuleIds(axe, tags = AXE_GATE_TAGS) {
  const defaultExclude = axe._audit?.tagExclude ?? ['experimental', 'deprecated'];
  const exclude = defaultExclude.filter((tag) => !tags.includes(tag));
  return axe
    .getRules(tags)
    .filter((rule) => !rule.tags.some((tag) => exclude.includes(tag)))
    .map((rule) => rule.ruleId)
    .sort();
}

/** Rules gated now but not in the verified set, and the reverse. */
export function diffRuleSets(verified, current) {
  return {
    added: current.filter((id) => !verified.includes(id)),
    removed: verified.filter((id) => !current.includes(id)),
  };
}
