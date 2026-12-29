import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Speed, privacy or working offline are only noticed when they are missing. The menu makes
 * whoever plans ask for the ones that apply, each with a number and who measures it (#496).
 */
const MENU = '.claude/checklists/quality-numbers.md';
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
/** Prettier breaks lines anywhere: compare the words. */
const words = (f: string) => read(f).replace(/\s+/g, ' ');
const entries = () =>
  read(MENU)
    .split(/^(?=\d+\. |## )/m)
    .filter((part) => /^\d+\. /.test(part))
    .map((part) => part.replace(/\s+/g, ' '));
const UNIT = /\d[\d,]* (?:ms|seconds?|characters?|requests?|rows?|fields?|calls?|days?)\b/;

describe('the menu of quality requirements', () => {
  it('says when, how and who', () => {
    for (const label of ['When', 'How', 'Who'])
      expect(read(MENU)).toMatch(new RegExp(`^\\*\\*${label}:\\*\\* \\S`, 'm'));
  });

  it('has the six that people only miss when they are gone', () => {
    expect(entries().map((e) => e.match(/\*\*(.+?)\.\*\*/)?.[1])).toEqual([
      'Slow answer',
      'No connection',
      'Double submit',
      'Expected volume',
      'Personal data',
      'Cost of services',
    ]);
  });

  it('each one shows a number with its unit, the limit that fails and what measures it', () => {
    expect(entries()).toHaveLength(6);
    for (const entry of entries()) {
      const [, asks, limit, how] = entry.match(/_"(.+?) Fails: (.+?)"_ Measured by: (.+)$/) ?? [];
      expect(asks, entry).toMatch(UNIT);
      expect(limit, entry).toMatch(/\d|\bany\b/);
      expect(how, entry).toMatch(/\btest\b|`npm run /);
    }
  });

  it('says what to write when nothing here can measure it, and what is measured already', () => {
    expect(words(MENU)).toMatch(/Not measured: needs/);
    expect(words(MENU)).toContain('`performance-budgets.json`');
  });
});

describe('the agents use it', () => {
  const plan = words('.claude/agents/prometeo.md');

  it('prometeo proposes up to three before the build, or says why none applies', () => {
    expect(plan).toContain(MENU);
    expect(plan).toMatch(/\*\*Quality numbers\*\*: "none: <why>", or up to three/);
    // The human accepts the number as they accept the other assumptions.
    expect(plan).toMatch(/takes one of the seven/);
  });

  it('an accepted number ends as a criterion of the issue, which is what centinela reads', () => {
    expect(plan).toMatch(/accepted number is added to the criteria/);
    const check = words('.claude/skills/criteria-check/SKILL.md');
    expect(check).toMatch(/A number is met when you ran what measures it/);
    expect(check).toMatch(/"Not measured" is \*\*untested\*\*/);
    expect(words('.github/PULL_REQUEST_TEMPLATE.md')).toMatch(/untested \(what it would take\)/);
  });
});

describe('a generated project', () => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'quality-'));
    app = join(dir, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('gets the menu, and has every command and file that it names', () => {
    const menu = read(join(app, MENU));
    expect(menu).toBe(read(MENU));
    expect(menu).not.toBe('');
    const { scripts } = JSON.parse(read(join(app, 'package.json')));
    for (const [, name] of menu.matchAll(/`npm run ([\w:-]+)/g))
      expect(scripts).toHaveProperty([name!]);
    expect(existsSync(join(app, 'performance-budgets.json'))).toBe(true);
  });
});
