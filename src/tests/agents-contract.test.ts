import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The sub-agents talk to each other through words in Markdown files: tool
 * lists, routing tokens, failure classes, who exists. Nothing compiled that
 * contract, and it drifted (centinela emitted a failure class it never
 * declared; a docs page counted three agents out of five). These tests read
 * the files the way the orchestrator does.
 */
const read = (rel: string) => readFileSync(rel, 'utf8');
const DIR = '.claude/agents';
const files = readdirSync(DIR).filter((f) => f.endsWith('.md'));
const names = files.map((f) => f.replace(/\.md$/, ''));

const frontmatter = (md: string) => md.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
const field = (md: string, key: string) =>
  frontmatter(md)
    .match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]
    ?.trim() ?? '';
const tools = (name: string) => field(read(`${DIR}/${name}.md`), 'tools').split(/,\s*/);
/** `TOKEN`s of a bullet list that follows a heading line. */
const declared = (md: string, after: string) => {
  const list = md.slice(md.indexOf(after)).match(/\n\n((?:- [\s\S]*?\n)+?)\n(?!\s*-)/)?.[1] ?? '';
  return [...list.matchAll(/^- `([A-Z_]+)`/gm)].map((m) => m[1] ?? '');
};

const ROUTING = ['BLOCKED_UPSTREAM', 'NEEDS_HUMAN', 'RETRY_FORJA'];

describe('sub-agent files', () => {
  it.each(names)('%s has a name, a description, tools and a model', (name) => {
    const md = read(`${DIR}/${name}.md`);
    expect(field(md, 'name')).toBe(name);
    expect(field(md, 'description').length).toBeGreaterThan(40);
    expect(field(md, 'model')).not.toBe('');
    const known = ['Read', 'Glob', 'Grep', 'Bash', 'Write', 'Edit'];
    expect(tools(name).filter((t) => !known.includes(t))).toEqual([]);
  });

  it('only forja edits; only forja and dedalo write', () => {
    expect(names.filter((n) => tools(n).includes('Edit'))).toEqual(['forja']);
    expect(names.filter((n) => tools(n).includes('Write'))).toEqual(['dedalo', 'forja']);
  });

  it('stay small enough to be read whole: raise a limit only with a reason', () => {
    // These files are loaded into every session or every dispatch.
    const limits: Record<string, number> = { 'CLAUDE.md': 30_000, 'AGENTS.md': 5_000 };
    for (const f of files) limits[`${DIR}/${f}`] = 14_500;
    for (const [file, max] of Object.entries(limits)) {
      expect(statSync(file).size, file).toBeLessThanOrEqual(max);
    }
  });
});

describe('routing contract (ADR 0003)', () => {
  const centinela = read(`${DIR}/centinela.md`);

  it('the three tokens are the same in centinela, the ADR, CLAUDE.md and the docs', () => {
    expect(declared(centinela, '**`verdict_token`**').sort()).toEqual(ROUTING);
    const adr = read('docs/decisions/0003-centinela-verdict-tokens.md');
    expect([...adr.matchAll(/^\| `([A-Z_]+)` \|/gm)].map((m) => m[1]).sort()).toEqual(ROUTING);
    for (const file of [
      'CLAUDE.md',
      'src/content/docs/how-we-work/orchestration.md',
      'src/content/docs/how-we-work/sub-agents.md',
    ]) {
      for (const token of ROUTING) expect(read(file), `${file}: ${token}`).toContain(token);
    }
  });

  it('every failure class centinela uses is one it declares', () => {
    const classes = declared(centinela, '**`failure_class`**');
    expect(classes).toContain('BUILD_FAIL');
    const used = [...centinela.matchAll(/`([A-Z]+(?:_[A-Z]+)+)`/g)].map((m) => m[1] ?? '');
    const unknown = used.filter((t) => !classes.includes(t) && !ROUTING.includes(t));
    expect([...new Set(unknown)]).toEqual([]);
  });

  it('a rejection says what must not change', () => {
    expect(centinela).toMatch(/^## Keep$/m);
    expect(read(`${DIR}/forja.md`)).toMatch(/`## Keep`/);
  });
});

describe('an approved spec cannot change under the plan', () => {
  it('prometeo records the hash; centinela compares it', () => {
    expect(read(`${DIR}/prometeo.md`)).toMatch(/git hash-object/);
    const centinela = read(`${DIR}/centinela.md`);
    expect(centinela).toMatch(/git hash-object/);
    expect(centinela).toMatch(/SPEC_CHANGED/);
  });
});

describe('the issue is the source of truth', () => {
  const prometeo = read(`${DIR}/prometeo.md`);

  it('no agent depends on the integration plan: it ends at issue 27 and generated projects lack it', () => {
    expect(names.filter((n) => read(`${DIR}/${n}.md`).includes('INTEGRATION-PLAN'))).toEqual([]);
  });

  it('prometeo reads the body of each issue, not only its title', () => {
    expect(prometeo).toMatch(/gh issue view .*--json \S*\bbody\b/);
  });

  it('prometeo reads the lessons log before it plans, and the plan has a place for them', () => {
    expect(prometeo).toMatch(/docs\/lessons\.md/);
    expect(prometeo).toMatch(/^## Lessons that apply$/m);
  });

  it('the line prometeo reads dependencies from is a field in the forms', () => {
    expect(prometeo).toMatch(/"Depends on"/);
    for (const form of ['story.yml', 'feature_request.yml']) {
      expect(read(`.github/ISSUE_TEMPLATE/${form}`), form).toMatch(/label: .*Depends on/);
    }
  });

  it('forja has a refactor step after green', () => {
    const forja = read(`${DIR}/forja.md`);
    expect(forja.slice(forja.indexOf('## TDD discipline'))).toMatch(/^\d+\. .*[Rr]efactor/m);
  });
});

describe('momo looks before it reads', () => {
  it('writes its first impression before the contract', () => {
    const momo = read(`${DIR}/momo.md`);
    const look = momo.indexOf('### 1. First look');
    expect(look).toBeGreaterThan(0);
    expect(momo.indexOf('Read the contract')).toBeGreaterThan(look);
    expect(momo).toMatch(/First look:/);
  });
});

describe('docs name every agent', () => {
  it.each([
    'CLAUDE.md',
    'src/content/docs/how-we-work/orchestration.md',
    'src/content/docs/how-we-work/sub-agents.md',
  ])('%s', (file) => {
    const md = read(file);
    expect(names.filter((n) => !md.includes(n))).toEqual([]);
    expect(md).not.toMatch(/\b(three|four) (project |Inceptor )?(sub-)?agents/i);
  });

  it('AGENTS.md points each kind of task at the files to read first', () => {
    const md = read('AGENTS.md');
    const paths = [
      ...md.slice(md.indexOf('## Where to start')).matchAll(/`([\w./-]+\/[\w./-]*|DESIGN\.md)`/g),
    ].map((m) => m[1] ?? '');
    expect(paths.length).toBeGreaterThan(8);
    for (const p of paths) expect(() => statSync(p), p).not.toThrow();
  });
});

describe('docs/lessons.md', () => {
  const md = read('docs/lessons.md');
  const entries = md.split(/^## (?=\d{4}-\d{2}-\d{2} · )/m).slice(1);

  it('each lesson has a rule, its source and what enforces it now', () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const e of entries) {
      const title = e.split('\n')[0] ?? '';
      expect(e, title).toMatch(/\*\*Rule:\*\*/);
      expect(e, title).toMatch(/\*\*Source:\*\* .*(#\d+|[0-9a-f]{7})/);
      expect(e, title).toMatch(/\*\*Enforced by:\*\* \S/);
    }
  });

  it('is short: promote old lessons to a check or a rule, then drop them', () => {
    expect(entries.length).toBeLessThanOrEqual(12);
  });
});
