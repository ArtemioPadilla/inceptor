import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LABELS, missingLabels } from '../../scripts/check-labels.mjs';

/**
 * A written rule nobody applies is worse than none: everyone thinks it holds.
 * docs/PRINCIPLES.md once said a git tag enforced the cooldown; no script or
 * agent ever read it. So each rule names what enforces it, or says "nobody
 * yet", and these tests check that what it names exists.
 */
const read = (rel: string) => readFileSync(rel, 'utf8');
const scripts = (JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts;

/** Files and npm scripts a line cites in backticks that do not exist. */
function broken(line: string): string[] {
  const cited = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1] ?? '');
  return cited.filter((c) => {
    const npm = c.match(/^npm run ([\w:-]+)$/)?.[1];
    if (npm) return !(npm in scripts);
    return /^\.?[\w-]+\/[\w./-]+$/.test(c) && !existsSync(c);
  });
}
const cites = (line: string) => /`(npm run [\w:-]+|\.?[\w-]+\/[\w./-]+)`/.test(line);

describe('docs/PRINCIPLES.md says who enforces each rule', () => {
  const md = read('docs/PRINCIPLES.md');
  const sections = md.split(/^## /m).filter((s) => /^\d+\. /.test(s));
  const rules = sections.map((s) => ({
    title: s.split('\n')[0] ?? '',
    line: s.match(/^\*\*Enforced by:\*\* [\s\S]*?(?=\n\n)/m)?.[0] ?? '',
  }));

  it('finds the numbered sections', () => {
    expect(rules.length).toBeGreaterThanOrEqual(7);
  });

  it.each(rules)('$title', ({ line }) => {
    expect(line).not.toBe('');
    expect(cites(line) || /nobody yet/i.test(line)).toBe(true);
    expect(broken(line)).toEqual([]);
  });

  it('each non-negotiable names its own mechanism', () => {
    const body = sections.find((s) => /non-negotiables/.test(s)) ?? '';
    const bullets = body.match(/^- [\s\S]*?(?=\n- |\n\n)/gm) ?? [];
    expect(bullets.length).toBeGreaterThanOrEqual(5);
    for (const b of bullets) {
      expect(b).toMatch(/Enforced by/);
      expect(cites(b) || /nobody yet/i.test(b), b).toBe(true);
      expect(broken(b), b).toEqual([]);
    }
  });

  it('a citation to a missing file or script is caught', () => {
    expect(broken('**Enforced by:** `scripts/nope.mjs` and `npm run nope`')).toEqual([
      'scripts/nope.mjs',
      'npm run nope',
    ]);
  });
});

describe('no document promises a cooldown lock that nothing implements', () => {
  it.each([
    'docs/PRINCIPLES.md',
    'docs/POSITIONING.md',
    'src/content/docs/how-we-work/shape-up.md',
  ])('%s', (file) => {
    expect(read(file)).not.toMatch(/cooldown-cleared|refuses\s+(to\s+plan\s+)?`type:feat`/);
  });
});

describe('.claude/checklists/governance.md', () => {
  it('ships with every box empty: init.mjs copies it into projects that have none of it', () => {
    expect(read('.claude/checklists/governance.md')).not.toMatch(/- \[x\]/i);
  });
});

describe('labels', () => {
  const names = LABELS.map((l) => l.name);

  it('lists every label the agents, workflows, issue forms and Dependabot use', () => {
    const files = [
      'AGENTS.md',
      'CLAUDE.md',
      'docs/PRINCIPLES.md',
      '.github/dependabot.yml',
      ...['.claude/agents', '.github/workflows', '.github/ISSUE_TEMPLATE'].flatMap((d) =>
        readdirSync(d).map((f) => `${d}/${f}`),
      ),
    ];
    const used = new Set<string>();
    for (const f of files) {
      const text = read(f);
      for (const m of text.matchAll(
        /\b(tdd-tier:(?:strict|smoke|exempt)|risk:high|ci:override|type:(?:feat|fix|chore|docs))\b/g,
      ))
        used.add(m[1] ?? '');
      for (const m of text.matchAll(/label\.name == '([^']+)'|DEPLOY_LABEL: ['"]?([\w:-]+)/g))
        used.add(m[1] ?? m[2] ?? '');
      if (f.includes('ISSUE_TEMPLATE')) {
        const block = text.match(/^labels:(.*(?:\n\s+- .*)*)/m)?.[1] ?? '';
        for (const m of block.matchAll(/"([^"]+)"/g)) used.add(m[1] ?? '');
      }
    }
    expect(used).toContain('tdd-tier:strict');
    expect(used).toContain('ai-approved');
    expect(used).toContain('deploy-failure');
    expect([...used].filter((u) => !names.includes(u))).toEqual([]);
  });

  it('reports only what the repository lacks, ignoring case as GitHub does', () => {
    const have = names.filter((n) => n !== 'risk:high').map((n) => n.toUpperCase());
    expect(missingLabels(have).map((l) => l.name)).toEqual(['risk:high']);
    expect(missingLabels(names)).toEqual([]);
  });

  it('npm run doctor runs the check', () => {
    expect(read('scripts/doctor.sh')).toContain('scripts/check-labels.mjs');
  });
});
