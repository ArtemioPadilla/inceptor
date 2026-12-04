import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RULES as SLOP_RULES } from '../../scripts/lib/design-slop.mjs';

/**
 * docs/design/ux-ui-playbook.md is the citation key for specs, plans and
 * reviews: every rule ID an agent, skill or template cites must exist, and
 * every deterministic check must name the rule it enforces.
 */
const playbook = readFileSync('docs/design/ux-ui-playbook.md', 'utf8');
const defined = new Set([...playbook.matchAll(/^### ([A-Z0-9]+-\d+) · /gm)].map((m) => m[1]));
const ID =
  /\b(VIS|SLOP|HEU|LAW|STAGE|SRCH|INPUT|FORM|FLOW|COPY|PERF|MOTION|A11Y|GLASS|PLAT)-\d+\b/g;

describe('UX/UI playbook', () => {
  it('defines the rule families, including the three habits, glass and platforms', () => {
    for (const id of ['STAGE-1', 'SRCH-1', 'INPUT-1', 'GLASS-1', 'GLASS-4', 'PLAT-1', 'PLAT-12']) {
      expect(defined, id).toContain(id);
    }
    expect(defined.size).toBeGreaterThan(100);
  });

  it('every rule ID cited by the agents, skills and spec template exists', () => {
    const skills = readdirSync('.claude/skills').map((d) => join('.claude/skills', d, 'SKILL.md'));
    for (const file of [
      ...skills,
      '.claude/agents/momo.md',
      '.claude/agents/dedalo.md',
      'docs/design/TEMPLATE.md',
      'docs/design/references.md',
      'docs/design/ux-ui-playbook.md',
    ]) {
      const cited = [...readFileSync(file, 'utf8').matchAll(ID)].map((m) => m[0]);
      for (const id of cited) expect(defined, `${file} cites ${id}`).toContain(id);
    }
  });

  it('every design:slop and design:review rule is named in a Check line', () => {
    const checks = playbook
      .split('\n')
      .filter((l) => l.startsWith('**Check.**'))
      .join('\n');
    const lint = [
      ...readFileSync('scripts/lib/design-lint.mjs', 'utf8').matchAll(/add\(\s*'([a-z0-9-]+)',/g),
    ].map((m) => m[1]!);
    expect(new Set(lint).size).toBeGreaterThanOrEqual(15);
    for (const rule of [...Object.keys(SLOP_RULES), ...new Set(lint)]) {
      expect(checks, rule).toContain(rule);
    }
  });

  it('points at the research by URL, so generated projects keep a working link', () => {
    expect(playbook).toContain(
      'https://github.com/ArtemioPadilla/inceptor/tree/main/docs/design/research',
    );
  });
});
