import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { oldFlaky } from '../../scripts/monday.mjs';
import sourceOnly from './source-only-tests.json';

/**
 * One page says which check catches which mistake, when it runs and what nobody tests, so
 * that after a bug it is clear whether a check failed or the risk was accepted (#498).
 */
const PAGE = 'docs/testing/strategy.md';
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const tracked = (...globs: string[]) =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', ...globs], {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter((f) => existsSync(f));

/** The commands, scripts, workflows and files that a text names and a project does not have. */
function missing(text: string, root = '.'): string[] {
  const has = (f: string) => existsSync(join(root, f));
  const { scripts } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const text1 = [...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1] ?? '');
  return text1.filter((c) => {
    const npm = c.match(/^npm run ([\w:-]+)/)?.[1];
    if (npm) return !(npm in scripts);
    if (c === 'npm test') return !('test' in scripts);
    if (/^[\w-]+\.yml$/.test(c)) return !has(`.github/workflows/${c}`);
    if (/^\/[\w-]+$/.test(c)) return !has(`.claude/commands${c}.md`);
    return /^\.?[\w-]+\/[\w./-]*$/.test(c) && !has(c);
  });
}

describe(PAGE, () => {
  const md = read(PAGE);
  const tableUnder = (title: RegExp) =>
    (md.split(/^## /m).find((s) => title.test(s.split('\n')[0] ?? '')) ?? '')
      .split('\n')
      .filter((l) => l.startsWith('|'));

  it.each([
    ['every pull request', /on every pull request/i, /Check.*Catches.*Does not see/],
    ['once a week or by hand', /by hand/i, /Check.*Catches.*Does not see.*When/],
    ['what is for a person', /for a person/i, /Who.*When/],
    ['what nobody tests', /nobody tests/i, /Why/],
  ])('has a short table: %s', (_, title, header) => {
    const rows = tableUnder(title);
    expect(rows[0]).toMatch(header);
    expect(rows.length).toBeGreaterThan(4);
    expect(rows.length).toBeLessThanOrEqual(14);
  });

  it('names only what exists', () => {
    expect(md).not.toBe('');
    expect(missing(md)).toEqual([]);
    expect(missing('`npm run nope`, `nope.yml`, `/nope`, `docs/nope.md`, `npm test`')).toEqual([
      'npm run nope',
      'nope.yml',
      '/nope',
      'docs/nope.md',
    ]);
  });

  it('says something about every workflow and every part of npm run check', () => {
    for (const f of readdirSync('.github/workflows')) expect(md).toContain(`\`${f}\``);
    const { check } = JSON.parse(read('package.json')).scripts as { check: string };
    for (const part of check
      .replace(/npm-run-all|--\w+/g, '')
      .trim()
      .split(/\s+/))
      expect(md, part).toMatch(new RegExp(`\`npm (?:run )?${part}\``));
  });

  it('the other documents point to it', () => {
    for (const f of [
      'CLAUDE.md',
      'CONTRIBUTING.md',
      'docs/INDEX.md',
      'docs/PRINCIPLES.md',
      'src/content/docs/building/testing.md',
      'src/content/docs/building/visual-regression.md',
    ])
      expect(read(f), f).toContain('testing/strategy.md');
  });
});

describe('the rules of the page', () => {
  const tests = tracked('*.test.ts', '*.test.tsx', '*.spec.ts', '*/tests/*.py');

  it('test data is invented: no address at a real domain', () => {
    const real = tests.flatMap((f) =>
      [...read(f).matchAll(/[\w.+-]+@([\w-]+(?:\.[\w-]+)*\.[a-z]{2,})\b/g)]
        .filter(([, host]) => !/(^|\.)example(\.(com|org|net|test))?$|\.(test|png)$/.test(host!))
        .map(([address]) => `${f}: ${address}`)
        .filter((hit) => !hit.endsWith('git@github.com')),
    );
    expect(real).toEqual([]);
  });

  it('a test that is turned off says why and since when', () => {
    // `test.skip(condition, …)` in a browser spec is about the machine, not about the test.
    const off = tests.flatMap((f) =>
      read(f)
        .split('\n')
        .filter((l) => /\b(?:it|test|describe)\.(?:skip|fixme|todo)(?:\.\w+)?\(\s*['"`]/.test(l))
        .filter((l) => !/\/\/ flaky #\d+ since \d{4}-\d{2}-\d{2}/.test(l))
        .map((l) => `${f}: ${l.trim()}`),
    );
    expect(off).toEqual([]);
  });

  it('Monday names the ones that have been off for more than 14 days', () => {
    const off = (file: string, since: string) =>
      `${file}:  }); // flaky #7 since ${since}`;
    const grep = [off('a.test.ts', '2027-01-01'), off('b.test.ts', '2027-01-10'), ''].join('\n');
    expect(oldFlaky(grep, new Date('2027-01-16T12:00:00Z'))).toEqual(['a.test.ts (#7): 15 days']);
    expect(oldFlaky(grep, new Date('2027-01-15T12:00:00Z'))).toEqual([]);
  });

  it('no test deletes the folder above the one it made', () => {
    // One did: when the generator failed, it took the whole temporary folder with it.
    const above = tests.flatMap((f) =>
      read(f)
        .split('\n')
        .filter((l) => /\brm(?:Sync)?\([^)]*(?:'\.\.'|dirname\()/.test(l))
        .map((l) => `${f}: ${l.trim()}`),
    );
    expect(above).toEqual([]);
  });

  /** Reads our code as text and runs none of it. */
  const onlyReads = (f: string) => {
    const text = read(f);
    const from = [
      ...text.matchAll(/^(?:import|export)\s[^;]*?from\s+['"]([^'"]+)['"]/gms),
      ...text.matchAll(/\bimport\(\s*['"`]([^'"`]+)/g),
      ...text.matchAll(/^import\s+['"]([^'"]+)['"]/gm),
    ].map((m) => m[1] ?? '');
    const code =
      from.some((i) => /^(?:\.|@\/).*\.(?:tsx?|astro|css|mjs)\?raw$/.test(i)) ||
      (/readFileSync|import\.meta\.glob/.test(text) &&
        /['"`/]src\/|\.\.\/(?:components|pages|layouts|lib|styles)\//.test(text));
    const runs =
      from.some((i) => /^(?:\.|@\/)/.test(i) && !/\?raw$|\.json$/.test(i)) ||
      /\b(?:exec|execFile|spawn)(?:Sync)?\(/.test(text);
    return code && !runs;
  };

  it('no new test only reads the code', () => {
    const found = tests.filter((f) => f.startsWith('src/') && onlyReads(f));
    expect(
      found.filter((f) => !sourceOnly.includes(f)),
      'These read the code and run none of it: test what it does (docs/testing/strategy.md)',
    ).toEqual([]);
    expect(
      sourceOnly.filter((f) => !found.includes(f)),
      'These are gone or run something now: take them off src/tests/source-only-tests.json',
    ).toEqual([]);
  });

  it('and the list only gets shorter: lower this number with it, never raise it', () => {
    expect(sourceOnly.length).toBeLessThanOrEqual(69);
  });
});

describe.each(['static', 'backend-node'])('a generated project (%s)', (archetype) => {
  let dir = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'strategy-'));
    execFileSync(
      'node',
      ['scripts/init.mjs', '--name', 'Probe', '--out', join(dir, 'app'), '--archetype', archetype],
      { stdio: 'pipe' },
    );
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('gets the page with only the checks it has', () => {
    const page = read(join(dir, 'app', PAGE));
    expect(page).toContain('`npm test`');
    expect(page).toContain('`ci.yml`');
    expect(missing(page, join(dir, 'app'))).toEqual([]);
    // Our open issues are not theirs.
    expect(page).not.toMatch(/\(#\d+/);
    expect(/server tests/.test(page)).toBe(archetype !== 'static');
    expect(page).toContain('What nobody tests');
  });
});
