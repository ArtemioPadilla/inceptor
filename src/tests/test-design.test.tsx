// @vitest-environment jsdom
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cleanup, render } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { RouteGuard } from '@/lib/route-guard';
import { ContactSchema } from '@/schemas/contact';

/**
 * Tests used to cover the example in the issue and little more. The test-design skill
 * goes from the shape of the problem to the cases (#495). Its examples are run here,
 * because an example that stopped being true teaches the wrong case.
 */
const SKILL = '.claude/skills/test-design/SKILL.md';
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const skill = read(SKILL);
const section = (title: string) =>
  skill.split(/^## /m).find((part) => part.startsWith(`${title}\n`)) ?? '';
/** The rows of the first table of a section, without its header. */
const rows = (part: string) =>
  part
    .split('\n')
    .filter((l) => l.startsWith('|'))
    .map((l) =>
      l
        .slice(1, l.lastIndexOf('|'))
        .split('|')
        .map((c) => c.trim()),
    )
    .filter((cells) => !/^-+$/.test(cells[0] ?? ''))
    .slice(1);
const TECHNIQUES = [
  'Boundaries',
  'Decision table',
  'State transitions',
  'Saved data',
  'Typical errors',
];

afterEach(cleanup);

describe('from the shape of the problem to the cases', () => {
  it('one table takes a signal to a technique, and each technique has its section', () => {
    const table = rows(section('Pick the technique'));
    expect(table.map((cells) => cells[1])).toEqual(TECHNIQUES);
    for (const cells of table) for (const cell of cells) expect(cell).not.toBe('');
    for (const technique of TECHNIQUES)
      expect(section(technique), technique).toMatch(/`(src|docs)\/[^`]+\.\w+`/);
  });

  it('every file it names exists', () => {
    const files = [...skill.matchAll(/`((?:src|docs|server-node)\/[^`\s]+\.\w+)`/g)].map(
      (m) => m[1]!,
    );
    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const file of files) expect(existsSync(file), file).toBe(true);
  });

  it('says what to do when no technique fits', () => {
    expect(section('Pick the technique')).toMatch(/none fits[\s\S]*say so[\s\S]*why/i);
  });
});

describe('the examples are true', () => {
  it('boundaries: the message of the contact form', () => {
    const cases = rows(section('Boundaries'));
    expect(cases.length).toBeGreaterThanOrEqual(6);
    const contact = { name: 'Ada', email: 'ada@example.com', website: '' };
    for (const [what = '', result] of cases) {
      const [, count = '', padded] = what.match(/^(\d+) (?:letters|spaces)( and a space)?/) ?? [];
      const message = (/spaces/.test(what) ? ' ' : 'a').repeat(Number(count)) + (padded ? ' ' : '');
      expect(message.length, what).toBeGreaterThan(0);
      const { success } = ContactSchema.safeParse({ ...contact, message });
      expect(success ? 'accepted' : 'refused', what).toBe(result);
    }
  });

  it('decision table: who sees what is behind RouteGuard', () => {
    const cases = rows(section('Decision table'));
    expect(cases.length).toBeGreaterThanOrEqual(5);
    const FLAGS: Record<string, [string[], Record<string, boolean>]> = {
      'none asked for': [[], {}],
      'all true': [['paid', 'verified'], { paid: true, verified: true }],
      'one false': [['paid', 'verified'], { paid: true, verified: false }],
      'one missing': [['paid', 'verified'], { paid: true }],
    };
    expect(cases.map((c) => `${c[0]}, ${c[1]}`)).toContain('no, all true');
    for (const [role = '', flags = '', result] of cases) {
      const [requireFlags, own] = FLAGS[flags]!;
      const user =
        role === 'no user'
          ? null
          : { id: '1', roles: [role === 'yes' ? 'admin' : 'viewer'], flags: own };
      const { container } = render(
        <RouteGuard user={user} allow={['admin']} requireFlags={requireFlags}>
          shown
        </RouteGuard>,
      );
      expect(container.textContent || 'hidden', `${role}, ${flags}`).toBe(result);
      cleanup();
    }
  });
});

describe('what already broke is tried first', () => {
  const part = section('Typical errors');

  it('starts at the lessons log, then a short list with where each one happened', () => {
    expect(part).toMatch(/docs\/lessons\.md/);
    const list = part.match(/^- .+(?:\n {2}.+)*/gm) ?? [];
    expect(list.length).toBeGreaterThanOrEqual(6);
    expect(list.length).toBeLessThanOrEqual(12);
    for (const item of list) expect(item).toMatch(/#\d+|`src\//);
  });
});

it('saved data goes the whole way round, and is gone at the end', () => {
  const part = section('Saved data');
  const steps = ['Create', 'Read', 'Change', 'Read', 'Delete', 'Read'];
  expect([...part.matchAll(/^\d\. \*\*(\w+)/gm)].map((m) => m[1])).toEqual(steps);
});

describe('forja uses it', () => {
  const forja = read('.claude/agents/forja.md');

  it('reads it before the failing test', () => {
    const tdd = forja.slice(forja.indexOf('## TDD discipline'));
    expect(tdd.indexOf('test-design')).toBeGreaterThan(-1);
    expect(tdd.indexOf('test-design')).toBeLessThan(tdd.indexOf('Write a failing test'));
  });

  it('reports the technique and the cases', () => {
    const format = forja.split('## Output format')[1] ?? '';
    expect(format).toMatch(/^## Test cases$[\s\S]*technique/im);
  });
});

describe('a new project', () => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'test-design-'));
    app = join(dir, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
  }, 60_000);
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('gets the skill, and its CLAUDE.md says so', () => {
    expect(existsSync(join(app, SKILL))).toBe(true);
    expect(read(join(app, 'CLAUDE.md'))).toMatch(/`test-design`/);
    // The files of the examples stay behind. init puts the new name where it says
    // "Inceptor", so the skill must not use it.
    expect(read(join(app, SKILL))).toMatch(/are the template's\. Your project may not have/);
    expect(skill).not.toMatch(/inceptor/i);
  });
});
