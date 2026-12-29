import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The wizard had a well-written issue and still skipped a step on a double click,
 * because nobody had asked what a second click does while the first one runs.
 * A table of what can happen by state makes that question visible: an empty cell (#494).
 */
const TEMPLATE = 'docs/design/TEMPLATE.md';
const SKILL = '.claude/skills/ux-patterns/SKILL.md';
const STATES = ['Idle', 'Busy', 'Failed', 'Done'];
const EVENTS = [
  /^click/i,
  /^double click/i,
  /^keyboard/i,
  /^back/i,
  /^a late answer/i,
  /^no answer/i,
  /^.*session/i,
  /^an error/i,
];
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const section = (md: string, title: string) =>
  md.split(/^## /m).find((part) => part.startsWith(`${title}\n`)) ?? '';
/** The rows of the first table under a heading, cell by cell, without its header. */
const rows = (md: string) =>
  md
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) =>
      l
        .slice(1, l.lastIndexOf('|'))
        .split('|')
        .map((c) => c.trim()),
    )
    .filter((cells) => !/^-+$/.test(cells[0] ?? ''));

describe('the design template', () => {
  const part = section(read(TEMPLATE), 'States and events');

  it('has a row for each thing that can happen and a column for each state', () => {
    const [head, ...body] = rows(part);
    expect(head?.slice(1)).toEqual(STATES);
    expect(body).toHaveLength(EVENTS.length);
    EVENTS.forEach((event, i) => expect(body[i]?.[0]).toMatch(event));
  });

  it('starts with every cell empty, and says what an empty cell means', () => {
    const body = rows(part).slice(1);
    expect(body).not.toEqual([]);
    for (const cells of body) expect(cells.slice(1)).toEqual(['', '', '', '']);
    expect(part).toMatch(/an empty\s+cell is a question/i);
  });

  it('says when it applies and what a page that is only read writes instead', () => {
    expect(part).toMatch(/somebody operates/i);
    expect(part).toMatch(/only read/i);
  });

  it('no approved spec has an empty cell', () => {
    for (const f of readdirSync('docs/design').filter((x) => /^\d{4}-.*\.md$/.test(x))) {
      const spec = read(join('docs/design', f));
      if (!/^status: approved/m.test(spec)) continue;
      for (const cells of rows(section(spec, 'States and events')).slice(1))
        expect(cells, `${f}: ${cells[0]}`).not.toContain('');
    }
  });
});

describe('the ux-patterns skill', () => {
  const part = section(read(SKILL), 'States and events');

  it('says how to fill the table in, with a real example', () => {
    expect(part).toContain(TEMPLATE);
    const example = rows(part);
    expect(example[0]?.slice(1)).toEqual(STATES);
    expect(example.length).toBeGreaterThanOrEqual(4);
    // The example is a component that exists.
    const file = part.match(/`(src\/components\/[^`]+)`/)?.[1] ?? '';
    expect(existsSync(file), file).toBe(true);
  });

  it('says what to do with a piece that exists and does something nobody decided', () => {
    expect(part).toMatch(/already exists[\s\S]*leave the cell empty/i);
  });

  it('knows a cell that cannot happen from one that nobody answered', () => {
    expect(part).toMatch(/cannot happen/i);
  });
});

describe('an empty cell reaches the human', () => {
  it.each([
    ['.claude/agents/dedalo.md', /Open items/],
    ['.claude/agents/prometeo.md', /assumption/i],
    ['.claude/agents/forja.md', /BLOCKED/],
  ])('%s never fills it in', (agent, where) => {
    const paragraph =
      read(agent)
        .split(/\n(?=\n|- |#)/)
        .find((p) => /empty\s+cell/i.test(p)) ?? '';
    expect(paragraph).toMatch(/never\s+(fill|guess)/i);
    expect(paragraph).toMatch(where);
  });

  it("prometeo's plan has a place for the table, so it is not lost without a spec", () => {
    const format = read('.claude/agents/prometeo.md').split('## Output format')[1] ?? '';
    expect(format).toMatch(/- \*\*States and events\*\*/);
  });

  it('and each cell is checked once the piece is built', () => {
    expect(read('.claude/skills/criteria-check/SKILL.md')).toMatch(
      /States and events`[^-]*a test[^-]*looked/,
    );
  });
});

describe('a new project', () => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'states-'));
    app = join(dir, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('gets the table, the way to fill it in, and the example', () => {
    expect(section(read(join(app, TEMPLATE)), 'States and events')).not.toBe('');
    const part = section(read(join(app, SKILL)), 'States and events');
    const file = part.match(/`(src\/components\/[^`]+)`/)?.[1] ?? 'none';
    expect(existsSync(join(app, file)), file).toBe(true);
  });
});
