import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  AXE_GATE_TAGS,
  diffRuleSets,
  gatedRuleIds,
  loadGateAxe,
} from '../../scripts/lib/axe-gate.mjs';
import verified from '../../scripts/lib/axe-gate.verified.json';

/**
 * The axe gate (tests/visual/a11y.spec.ts) runs in visual.yml on dispatch and
 * weekly, never per PR (#334). So nothing per PR noticed when the Dependabot
 * batch (#348) moved axe-core 4.11.4 -> 4.14.1, which started gating
 * `label-content-name-mismatch` and `aria-tab-name`: main was red on all six
 * a11y routes (#368) and the first browser run to see it was days later.
 *
 * This pin runs in `npm run check`, so the PR that changes the engine fails
 * here, names the rules that joined or left, and says what to run. It is not a
 * second axe scan: it only asserts that the engine is the one the browser gate
 * was last verified green against (scripts/lib/axe-gate.verified.json).
 */
const axe = loadGateAxe();
const current = gatedRuleIds(axe);

function bumpMessage() {
  const { added, removed } = diffRuleSets(verified.rules, current);
  return [
    `axe-core is ${axe.version}; the a11y gate was last verified green on ${verified.axeCore}.`,
    added.length ? `Rules the gate now runs: ${added.join(', ')}.` : 'No rules joined the gate.',
    removed.length ? `Rules it no longer runs: ${removed.join(', ')}.` : '',
    'Run `npm run build && npm run a11y` (or dispatch visual.yml), fix what it finds, then',
    'update scripts/lib/axe-gate.verified.json (src/content/docs/building/testing.md, "When axe-core changes").',
  ]
    .filter(Boolean)
    .join('\n');
}

describe('axe gate engine pin', () => {
  it('the installed axe-core is the version the gate was last verified green on', () => {
    expect(axe.version, bumpMessage()).toBe(verified.axeCore);
  });

  it('the rules the gate runs are the verified set', () => {
    expect(current, bumpMessage()).toEqual([...verified.rules].sort());
  });

  it('the browser gate scans the pinned tags', () => {
    const spec = readFileSync(new URL('../../tests/visual/a11y.spec.ts', import.meta.url), 'utf8');
    expect(spec).toMatch(/\.withTags\(AXE_GATE_TAGS\)/);
    expect(AXE_GATE_TAGS).toEqual(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
  });
});

describe('gatedRuleIds', () => {
  const rule = (ruleId: string, tags: string[]) => ({ ruleId, tags });
  const fake = (rules: { ruleId: string; tags: string[] }[], tagExclude?: string[]) => ({
    version: '0.0.0',
    getRules: (tags?: string[]) =>
      rules.filter((r) => !tags || r.tags.some((t) => tags.includes(t))),
    ...(tagExclude ? { _audit: { tagExclude } } : {}),
  });

  it('drops experimental and deprecated rules, as axe does for a tag run', () => {
    const engine = fake(
      [
        rule('b-rule', ['wcag2a']),
        rule('a-rule', ['wcag21aa']),
        rule('trial', ['wcag2a', 'experimental']),
        rule('old', ['wcag2aa', 'deprecated']),
        rule('aaa-only', ['wcag2aaa']),
      ],
      ['experimental', 'deprecated'],
    );
    expect(gatedRuleIds(engine)).toEqual(['a-rule', 'b-rule']);
  });

  it('a promoted rule (experimental tag removed) joins the gate', () => {
    const before = fake([rule('lcnm', ['wcag21a', 'experimental'])], ['experimental']);
    const after = fake([rule('lcnm', ['wcag21a'])], ['experimental']);
    expect(gatedRuleIds(before)).toEqual([]);
    expect(gatedRuleIds(after)).toEqual(['lcnm']);
  });

  it('diffRuleSets names what joined and what left', () => {
    expect(diffRuleSets(['a', 'b'], ['b', 'c'])).toEqual({ added: ['c'], removed: ['a'] });
  });
});
