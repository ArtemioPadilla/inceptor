import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { assess, matches, type RiskMap } from '../../scripts/risk-map.mjs';

/**
 * One map of the paths of the repo answers how much is at stake, what evidence is enough and
 * what else a change drags along (#499). The level comes from the consequence, not the size.
 */
const MAP = '.claude/risk-map.json';
const SCRIPT = resolve('scripts/risk-map.mjs');
const read = (f: string) => readFileSync(f, 'utf8');
const map = (): RiskMap => JSON.parse(read(MAP));
const level = (...files: string[]) => assess(files, map()).level;

/** The commands, scripts, workflows and files that a text names and a project does not have. */
function missing(text: string, root = '.'): string[] {
  const { scripts } = JSON.parse(read(join(root, 'package.json')));
  const has = (f: string) => existsSync(join(root, f));
  return [...text.matchAll(/`([^`\n]+)`/g)]
    .map((m) => m[1] ?? '')
    .filter((c) => {
      const npm = c.match(/^npm run ([\w:-]+)/)?.[1];
      if (npm) return !(npm in scripts);
      if (c === 'npm test') return !('test' in scripts);
      if (/^[\w-]+\.yml$/.test(c)) return !has(`.github/workflows/${c}`);
      const script = c.match(/^node (\S+)/)?.[1];
      if (script) return !has(script);
      return /^\.?[\w-]+\/[\w./-]*$/.test(c) && !has(c);
    });
}
const everyText = (m: RiskMap) =>
  [...m.levels.flatMap((l) => l.evidence), ...Object.values(m.drags).flat()].join('\n');

describe(MAP, () => {
  it('has four levels, by what happens when it fails, each with its evidence', () => {
    expect(map().levels.map((l) => l.name)).toEqual([
      'nothing breaks',
      'it looks wrong',
      'somebody cannot finish their task',
      'data is lost or exposed, there is money, or every generated project breaks',
    ]);
    for (const l of map().levels) expect(l.evidence.length).toBeGreaterThan(0);
  });

  it('names only commands and files that exist', () => {
    expect(everyText(map())).not.toBe('');
    expect(missing(everyText(map()))).toEqual([]);
    expect(missing('`npm run nope`, `node scripts/nope.mjs`, `nope.yml`')).toHaveLength(3);
  });

  it('covers every file the repo has today', () => {
    const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
      encoding: 'utf8',
    })
      .split('\n')
      .filter(Boolean);
    expect(assess(files, map()).unmapped).toEqual([]);
  });

  it.each([
    [0, ['docs/testing/strategy.md', 'README.md', 'src/tests/monday.test.ts']],
    [1, ['src/content/blog/a.md', 'src/i18n/es.ts', 'public/favicon.svg']],
    [2, ['src/components/ui/button.tsx', 'src/pages/es/index.astro', 'src/styles/global.css']],
    [3, ['src/schemas/contact.ts', 'scripts/init.mjs', '.github/workflows/ci.yml']],
    [3, ['src/pages/login.astro', 'src/pages/payments/index.astro', 'server-node/src/app.ts']],
  ])('level %i: %j', (expected, files) => {
    for (const file of files) expect(level(file), file).toBe(expected);
  });

  it('says what a component and a page drag along', () => {
    const component = assess(['src/components/ui/button.tsx'], map()).drags;
    expect(Object.keys(component)).toEqual(['component']);
    expect(component.component?.join(' ')).toMatch(
      /gallery\.ts.*registry.*guide.*[Kk]eyboard.*touch/s,
    );
    const page = assess(['src/pages/contact.astro'], map()).drags;
    expect(page.page?.join(' ')).toMatch(/Spanish.*sitemap.*weight/s);
  });

  it('asks the four security questions at level 3, and only there', () => {
    const questions = assess(['src/schemas/contact.ts'], map()).security;
    expect(questions).toHaveLength(4);
    expect(questions.join(' ')).toMatch(/attacking.*comes in.*leaks.*recover/is);
    expect(assess(['src/components/ui/button.tsx'], map()).security).toEqual([]);
  });

  /**
   * Failures of June (docs/AUDIT-2026-06.md) and November 2026: each one's file, the level it
   * gets and the words of the evidence that would have shown it.
   */
  it.each([
    ['a QueryProvider error on every page', 'src/lib/queryClient.ts', 3, /console/],
    ['a 50k table that says "No results"', 'src/components/ui/data-table.tsx', 2, /do the task/i],
    ['empty dashboard charts', 'src/components/islands/DashboardIsland.tsx', 2, /do the task/i],
    ['search dead under the site base', 'src/components/docs/DocsSearch.astro', 2, /ASTRO_BASE/],
    ['errors in the console on navigation', 'src/layouts/BaseLayout.astro', 2, /console/],
    ['names a screen reader did not match', 'src/layouts/DocsLayout.astro', 2, /visual\.yml/],
    ['a header wider than a phone', 'src/components/common/SiteHeader.astro', 2, /320 px/],
    ['English on a Spanish page', 'src/pages/es/gallery.astro', 2, /Spanish/],
  ])('%s', (_, file, atLeast, caughtBy) => {
    const got = assess([file], map());
    expect(got.level).toBeGreaterThanOrEqual(atLeast);
    expect(got.evidence.join(' ')).toMatch(caughtBy);
  });
});

describe('a change with several files', () => {
  it('takes the highest level and names what decided it', () => {
    const got = assess(['README.md', 'src/schemas/contact.ts', 'src/i18n/es.ts'], map());
    expect(got.level).toBe(3);
    expect(got.because).toEqual(['src/schemas/contact.ts']);
  });

  it('asks for the evidence of the lower levels too', () => {
    const all = map().levels.map((l) => l.evidence);
    expect(assess(['src/components/ui/button.tsx'], map()).evidence).toEqual([
      ...all[1]!,
      ...all[2]!,
    ]);
    expect(assess(['README.md'], map()).evidence).toEqual(all[0]);
  });

  it('gives a path nobody mapped the level above all the mapped ones, and names it', () => {
    const got = assess(['README.md', 'somewhere/new.ts'], map());
    expect(got.level).toBe(3);
    expect(got.unmapped).toEqual(['somewhere/new.ts']);
  });

  it.each([
    ['src/**', 'src/a/b.ts', true],
    ['**/*.md', 'README.md', true],
    ['**/*.md', 'docs/a/b.md', true],
    ['*.md', 'docs/b.md', false],
    ['src/pages/{login,auth}{.astro,/**}', 'src/pages/auth/x/y.astro', true],
    ['src/pages/{login,auth}{.astro,/**}', 'src/pages/login.astro', true],
    ['src/pages/{login,auth}{.astro,/**}', 'src/pages/loginx.astro', false],
    ['a.b', 'axb', false],
  ])('the glob %s against %s: %s', (glob, file, expected) => {
    expect(matches(glob, file)).toBe(expected);
  });
});

describe('node scripts/risk-map.mjs', () => {
  let dir = '';
  const git = (...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], {
      cwd: dir,
      stdio: 'pipe',
    });
  const put = (file: string, text: string) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), text);
  };
  const run = (...args: string[]) =>
    spawnSync('node', [SCRIPT, ...args], { cwd: dir, encoding: 'utf8' });

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'risk-'));
    execFileSync('git', ['init', '-q', '-b', 'main', dir]);
    put(MAP, read(MAP));
    put('src/schemas/a.ts', 'a');
    git('add', '-A');
    git('commit', '-qm', 'chore: start');
    git('checkout', '-q', '-b', 'work');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('does not print a level when nothing changed', () => {
    const { stdout, status } = run();
    expect(status).toBe(1);
    expect(stdout).toMatch(/nothing changed/i);
    expect(stdout).not.toMatch(/Level \d/);
  });

  it('does not print a level when it cannot read the change', () => {
    const { stdout, stderr, status } = run('--base', 'nope');
    expect({ status, stderr }).toEqual({ status: 1, stderr: '' });
    expect(stdout).toMatch(/could not read.*nope/i);
    expect(stdout).not.toMatch(/Level \d/);
  });

  it('reads what was committed, what was not and what is new', () => {
    put('src/i18n/es.ts', 'x');
    git('add', '-A');
    git('commit', '-qm', 'docs: text');
    expect(run().stdout).toMatch(/^Level 1: it looks wrong/);
    put('src/components/ui/new.tsx', 'x');
    expect(run().stdout).toMatch(/^Level 2: [\s\S]*gallery\.ts/);
    put('src/schemas/a.ts', 'b');
    const { stdout, status } = run();
    expect(status).toBe(0);
    expect(stdout).toMatch(/^Level 3: /);
    expect(stdout).toContain('Who gains');
  });

  it('counts both ends of a file that moved', () => {
    git('add', '-A');
    git('commit', '-qm', 'docs: more');
    git('checkout', '-q', '-b', 'moved');
    mkdirSync(join(dir, 'docs'), { recursive: true });
    git('mv', 'src/schemas/a.ts', 'docs/a.ts');
    expect(run('--base', 'work').stdout).toMatch(/^Level 3: /);
  });

  it('takes files instead of a change, and says when one is not on the map', () => {
    const { stdout, status } = run('./elsewhere/x.ts');
    expect(status).toBe(0);
    expect(stdout).toMatch(/^Level 3: /);
    expect(stdout).toMatch(/not on the map[\s\S]*elsewhere\/x\.ts/i);
  });

  it('does not print a level without a map', () => {
    rmSync(join(dir, MAP));
    const { stdout, status } = run('README.md');
    expect(status).toBe(1);
    expect(stdout).toMatch(/could not read.*risk-map/i);
    expect(stdout).not.toMatch(/Level \d/);
  });
});

describe('who uses the map', () => {
  const agent = (name: string) => read(`.claude/agents/${name}.md`);

  it('prometeo takes the level from it, and has no scale of its own', () => {
    const prometeo = agent('prometeo');
    expect(prometeo).toContain('node scripts/risk-map.mjs');
    expect(prometeo).toMatch(/\*\*Level\*\*:/);
    expect(prometeo).toMatch(/four security questions/i);
    expect(prometeo).not.toMatch(/low \/ medium \/ high|\*\*Risk\*\*:|`high` risk/);
  });

  it('forja answers the questions, and centinela rejects without the answers', () => {
    expect(agent('forja')).toMatch(/security questions/i);
    const centinela = agent('centinela');
    expect(centinela).toContain('node scripts/risk-map.mjs --base "$BASE"');
    expect(centinela).toMatch(/^- `SECURITY_UNANSWERED`/m);
    expect(read('.github/PULL_REQUEST_TEMPLATE.md')).toMatch(/Security \(level 3/);
  });
});

describe.each(['static', 'backend-node', 'backend-flask'])('a generated project (%s)', (kind) => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'risk-init-'));
    app = join(dir, 'app');
    execFileSync(
      'node',
      ['scripts/init.mjs', '--name', 'Probe', '--out', app, '--archetype', kind],
      { stdio: 'pipe' },
    );
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const theirs = (): RiskMap => JSON.parse(read(join(app, MAP)));

  it('gets a map of its own paths, with every file it starts with', () => {
    const files = (readdirSync(app, { recursive: true, withFileTypes: true }) ?? [])
      .filter((e) => e.isFile())
      .map((e) => join(e.parentPath, e.name).slice(app.length + 1));
    expect(files.length).toBeGreaterThan(50);
    expect(assess(files, theirs()).unmapped).toEqual([]);
    expect(assess(['src/schemas/contact.ts'], theirs()).level).toBe(3);
    expect(assess(['src/pages/index.astro'], theirs()).level).toBe(2);
    expect(assess(['docs/PRODUCT.md'], theirs()).level).toBe(0);
  });

  it('with the same levels and questions, and evidence it can produce', () => {
    expect(theirs().levels.map((l) => l.name)).toEqual(map().levels.map((l) => l.name));
    expect(theirs().security).toEqual(map().security);
    expect(missing(everyText(theirs()), app)).toEqual([]);
  });

  it('and the script reads it there', () => {
    const { stdout, status } = spawnSync(
      'node',
      ['scripts/risk-map.mjs', 'src/pages/index.astro'],
      {
        cwd: app,
        encoding: 'utf8',
      },
    );
    expect(status).toBe(0);
    expect(stdout).toMatch(/^Level 2: /);
  });
});
