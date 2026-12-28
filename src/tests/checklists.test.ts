import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { checkProject, LICENCE_FILE, STEPS, type Answer } from '../../scripts/check-project.mjs';
import { quietItems } from '../../scripts/monday.mjs';

/**
 * A checklist works when it has one moment, few items, a way of using it and a
 * real mistake behind each item. What a script can see is not on a list (#470).
 */
const MERGE = '.claude/checklists/before-merge.md';
const PROJECT = '.claude/checklists/new-project.md';
const DEVICE = 'docs/runbooks/device-checklist.md';
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
/** Each numbered item, whole. */
const items = (md: string) =>
  md.split(/^(?=\d+\. |## )|\n\n(?=\S)/m).filter((part) => /^\d+\. /.test(part ?? ''));

describe.each([
  [MERGE, 'do, then confirm'],
  [PROJECT, 'read, then do'],
])('%s', (file, mode) => {
  const md = read(file);

  it('says when it applies, how to use it and who does', () => {
    expect(md).toMatch(/^\*\*When:\*\* \S/m);
    expect(md).toMatch(new RegExp(`^\\*\\*How:\\*\\* ${mode}`, 'm'));
    expect(md).toMatch(/^\*\*Who:\*\* \S/m);
  });

  it('has five to nine items, each with the mistake it came from', () => {
    expect(items(md).length).toBeGreaterThanOrEqual(5);
    expect(items(md).length).toBeLessThanOrEqual(9);
    for (const item of items(md))
      expect(item).toMatch(
        /_From \[#(\d+)\]\(https:\/\/github\.com\/ArtemioPadilla\/inceptor\/issues\/\1\) \(\d{4}-\d{2}\): \S/,
      );
  });
});

describe('before merging something people see or touch', () => {
  it.each([
    ['the main task, end to end', /start to end/i],
    ['twice, quickly', /twice/i],
    ['a failure with a clear message', /fail/i],
    ['where the focus lands', /focus/i],
    ['a phone', /phone/i],
    ['what was not tested', /not verified/i],
    ['how to undo it', /undo/i],
  ])('asks about %s', (_, words) => {
    expect(items(read(MERGE)).filter((i) => words.test(i.split('\n')[0] ?? ''))).toHaveLength(1);
  });

  it('is offered where the merge happens, and only a person confirms it', () => {
    const template = read('.github/PULL_REQUEST_TEMPLATE.md').replace(/<!--[\s\S]*?-->/g, '');
    expect(template).toContain('blob/main/.claude/checklists/before-merge.md');
    expect(read(MERGE)).toMatch(/\*\*Who:\*\* the person who merges/);
  });

  it('Monday names an item that caught nothing in six months', () => {
    const md = [
      '1. **Old one.** Text.',
      '   _From #1 (2026-01): it broke._',
      '2. **Old one that works.** Text.',
      '   _From [#2](https://x.example/2) (2026-01): it broke. Caught #9 (2026-06)._',
      '3. **New one.** Text.',
      '   _From #3 (2026-07): it broke._',
      '4. **Old one with a link.** Text.',
      '   _From [#4](https://x.example/4) (2026-01): it broke._',
    ].join('\n');
    expect(quietItems(md, new Date('2026-08-15T00:00:00Z'))).toEqual([
      'Old one.',
      'Old one with a link.',
    ]);
    expect(quietItems(read(MERGE), new Date('2027-01-15T00:00:00Z'))).toEqual([]);
  });
});

describe('the device checklist', () => {
  it('says when it applies and how to use it', () => {
    const md = read(DEVICE);
    expect(md).toMatch(/^\*\*When:\*\* \S/m);
    expect(md).toMatch(/^\*\*How:\*\* read, then do/m);
  });
});

describe('the list that mixed three moments is gone', () => {
  it('nothing in the repo points at it', () => {
    expect(existsSync('.claude/checklists/governance.md')).toBe(false);
    const hits = spawnSync(
      'git',
      ['grep', '-l', 'checklists/governance.md', '--', ':!src/tests', ':!docs/superpowers'],
      { encoding: 'utf8' },
    ).stdout;
    expect(hits).toBe('');
  });
});

describe('npm run doctor and the start of a project', () => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'new-project-'));
    app = join(dir, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const put = (root: string, rel: string, text: string) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  /** GitHub, as a table of answers. Anything else could not be asked. */
  const github = (answers: Record<string, Answer>) => (path: string) =>
    answers[path] ?? { ok: false, body: null };
  const state = (root: string, answers: Record<string, Answer> = {}) =>
    Object.fromEntries(checkProject({ root, ask: github(answers) }).map((s) => [s.step, s]));

  const PROTECTED = {
    required_status_checks: { contexts: ['Build & Check'] },
    enforce_admins: { enabled: true },
    required_pull_request_reviews: {},
    required_linear_history: { enabled: true },
  };
  const NO_RULE: Answer = { ok: false, body: { status: '404', message: 'Branch not protected' } };
  const PROTECTION = 'branches/main/protection';

  it('the list and the script name the same steps, in the same order', () => {
    expect(items(read(PROJECT)).map((i) => i.match(/\*\*(.+?)\.?\*\*/)?.[1])).toEqual([...STEPS]);
  });

  it('a project just made has everything left, and says where', () => {
    const s = state(app);
    expect(s['Give it its own name and address']?.state).toBe('left');
    const lines = s['Give it its own name and address']?.lines.join('\n') ?? '';
    expect(lines).toMatch(/astro\.config\.mjs:\d+/);
    expect(lines).toMatch(/src\/lib\/site-meta\.ts:\d+/);
    expect(lines).toMatch(/favicon/);
    expect(s['Choose a licence']?.state).toBe('left');
    expect(s['Decide how it looks']?.state).toBe('left');
    expect(s['Protect `main`']?.state).toBe('unknown');
    expect(s['Put a limit on CI minutes']?.state).toBe('yours');
  });

  it('says a step is done only when it is', () => {
    const root = join(dir, 'done');
    put(root, 'package.json', '{"name":"shop"}');
    put(root, 'src/lib/site-meta.ts', "export const SITE = { name: 'Shop' };\n");
    put(root, LICENCE_FILE, 'MIT License');
    put(root, 'docs/design/2027-01-02-home.md', '---\nstatus: approved\n---\n');
    const s = state(root, {
      [PROTECTION]: { ok: true, body: PROTECTED },
      pages: { ok: true, body: { build_type: 'workflow', html_url: 'https://shop.example/' } },
    });
    for (const step of [
      'Give it its own name and address',
      'Choose a licence',
      'Decide how it looks',
      'Protect `main`',
    ])
      expect(s[step], step).toMatchObject({ state: 'done' });
    // It can see that the site is on, not that somebody opened it.
    expect(s['Publish it and open it']).toMatchObject({ state: 'yours' });
    expect(s['Publish it and open it']?.lines.join()).toContain('https://shop.example/');
  });

  it('a licence that is not the one the site announces is not done', () => {
    const root = join(dir, 'licence');
    put(root, 'src/lib/site-meta.ts', "export const SITE = { license: 'MIT' };");
    put(root, LICENCE_FILE, 'All rights reserved.');
    expect(state(root)['Choose a licence']).toMatchObject({ state: 'left' });
    put(root, LICENCE_FILE, 'MIT License');
    expect(state(root)['Choose a licence']).toMatchObject({ state: 'done' });
    put(root, 'src/lib/site-meta.ts', 'export const SITE = { license: "Apache-2.0" };');
    expect(state(root)['Choose a licence']).toMatchObject({ state: 'left' });
  });

  it('a copy that still carries the template values is not done', () => {
    const root = join(dir, 'copy');
    put(root, 'package.json', '{"name":"shop"}');
    put(root, 'public/robots.txt', 'Sitemap: https://artemiop.com/inceptor/sitemap-index.xml\n');
    expect(state(root)['Give it its own name and address']).toMatchObject({
      state: 'left',
      lines: [expect.stringContaining('public/robots.txt:1')],
    });
  });

  it('a copy made with "Use this template" is told that its name is still inceptor', () => {
    const root = join(dir, 'template-copy');
    put(root, 'package.json', '{"name":"inceptor"}');
    const named = (origin: string) =>
      checkProject({ root, origin, ask: github({}) }).find(
        (s) => s.step === 'Give it its own name and address',
      );
    expect(named('https://github.com/ana/shop.git')).toMatchObject({ state: 'left' });
    expect(named('git@github.com:ana/inceptor.git')).toBeUndefined();
    expect(named('')).toBeUndefined();
  });

  const main = (protection: Answer, rules?: unknown) =>
    state(app, {
      [PROTECTION]: protection,
      ...(rules ? { 'rules/branches/main': { ok: true, body: rules } } : {}),
    })['Protect `main`'];

  it.each<[string, Answer, string, RegExp]>([
    ['no rule at all', NO_RULE, 'left', /anyone can push/i],
    [
      'no required checks',
      { ok: true, body: { ...PROTECTED, required_status_checks: undefined } },
      'left',
      /checks in red/i,
    ],
    [
      'admins exempt',
      { ok: true, body: { ...PROTECTED, enforce_admins: { enabled: false } } },
      'left',
      /admins/i,
    ],
    [
      'merge commits allowed',
      { ok: true, body: { ...PROTECTED, required_linear_history: { enabled: false } } },
      'left',
      /merge commits/i,
    ],
    [
      'a plan without it',
      { ok: false, body: { status: '403', message: 'Upgrade to GitHub Pro or make public' } },
      'left',
      /plan/i,
    ],
    ['no answer', { ok: false, body: null }, 'unknown', /could not/i],
    [
      'a branch that is not on GitHub yet',
      { ok: false, body: { status: '404', message: 'Branch not found' } },
      'unknown',
      /could not/i,
    ],
    [
      'a repository it cannot see',
      { ok: false, body: { status: '404', message: 'Not Found' } },
      'unknown',
      /could not/i,
    ],
  ])('main with %s', (_, answer, expected, words) => {
    expect(main(answer)?.state).toBe(expected);
    expect(main(answer)?.lines.join('\n')).toMatch(words);
  });

  it('main protected with a ruleset counts too, whole or by halves', () => {
    const all = [
      { type: 'pull_request' },
      { type: 'required_status_checks' },
      { type: 'required_linear_history' },
    ];
    expect(main(NO_RULE, all)?.state).toBe('done');
    // Old-style rules that ask for little, next to a ruleset that asks for all.
    expect(main({ ok: true, body: { ...PROTECTED, enforce_admins: {} } }, all)?.state).toBe('done');
    const half = main(NO_RULE, [{ type: 'pull_request' }, null]);
    expect(half?.state).toBe('left');
    expect(half?.lines.join('\n')).toMatch(/checks in red/i);
    expect(half?.lines.join('\n')).not.toMatch(/anyone can push/i);
  });

  it('deleting the reminders is not doing the work', () => {
    const root = join(dir, 'reminders');
    cpSync(app, root, { recursive: true });
    for (const f of [
      'astro.config.mjs',
      'src/lib/site-meta.ts',
      'src/pages/llms.txt.ts',
      'public/robots.txt',
    ])
      put(root, f, readFileSync(join(root, f), 'utf8').replaceAll('TODO(agent)', ''));
    const lines = state(root)['Give it its own name and address']?.lines.join('\n') ?? '';
    expect(lines).toMatch(/astro\.config\.mjs:\d+ .*example\.com/);
    expect(lines).toMatch(/src\/lib\/site-meta\.ts:\d+ .*your-org\//);
    expect(lines).toMatch(/\.github\/ISSUE_TEMPLATE\/config\.yml:\d+ .*your-org\//);
  });

  it('does not ask for the TODO(agent) that tests talk about', () => {
    const root = join(dir, 'tests');
    put(root, 'src/tests/a.test.ts', "expect(x).toContain('TODO(agent)');\n");
    expect(state(root)['Give it its own name and address']?.state).toBe('done');
  });

  it("a copy with the template author's name in it is not done", () => {
    const root = join(dir, 'author');
    put(root, 'src/pages/about.astro', '<a href="https://artemiop.com/">x</a>\n');
    put(root, LICENCE_FILE, read(LICENCE_FILE));
    const steps = (origin: string) =>
      Object.fromEntries(
        checkProject({ root, origin, ask: github({}) }).map((x) => [x.step, x.state]),
      );
    expect(steps('https://github.com/ana/shop')).toMatchObject({
      'Give it its own name and address': 'left',
      'Choose a licence': 'left',
    });
    expect(steps('https://github.com/ArtemioPadilla/shop')).toMatchObject({
      'Give it its own name and address': 'done',
      'Choose a licence': 'done',
    });
  });

  it('the command that protects main names the checks this project has', () => {
    const jobs = (root: string) =>
      [
        ...readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8').matchAll(
          /^ {4}name: (.+)$/gm,
        ),
      ].map((m) => m[1]);
    for (const archetype of ['static', 'backend-node', 'backend-flask']) {
      const root = join(dir, archetype);
      execFileSync(
        'node',
        ['scripts/init.mjs', '--name', 'x', '--out', root, '--archetype', archetype],
        { stdio: 'pipe' },
      );
      const doc = readFileSync(join(root, 'docs/governance/branch-protection.md'), 'utf8');
      const { required_status_checks: checks } = JSON.parse(
        doc.match(/<<'JSON'\n([\s\S]*?)\nJSON/)?.[1] ?? '{}',
      );
      expect(checks.contexts, archetype).toEqual(
        jobs(root).filter((name) => name !== 'Changes gate'),
      );
      expect(doc).not.toMatch(/src\/tests\//);
    }
  });

  it('the pull request template names nothing that a generated project lacks', () => {
    const template = readFileSync(join(app, '.github/PULL_REQUEST_TEMPLATE.md'), 'utf8');
    expect(template).not.toMatch(/npm run ship|ux:check|a11y|docs\/ETHICS\.md/);
  });

  it('a generated project gets the lists, the doctor and all they point at', () => {
    const pkg = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8'));
    expect(pkg.scripts.doctor).toBe('bash scripts/doctor.sh');
    for (const f of [MERGE, PROJECT, '.github/PULL_REQUEST_TEMPLATE.md', 'scripts/check-tdd.mjs'])
      expect(existsSync(join(app, f)), f).toBe(true);
    for (const f of [MERGE, PROJECT]) {
      const text = readFileSync(join(app, f), 'utf8');
      const paths = [...text.matchAll(/`((?:\.?[\w-]+\/)+[\w.-]+\.\w+)`/g)].map((m) => m[1] ?? '');
      expect(paths.filter((p) => !existsSync(join(app, p)))).toEqual([]);
      const scripts = [...text.matchAll(/`npm run ([\w:-]+)/g)].map((m) => m[1] ?? '');
      expect(scripts.filter((n) => !(n in pkg.scripts))).toEqual([]);
    }
    expect(readFileSync(join(app, 'CLAUDE.md'), 'utf8')).toContain(PROJECT);
    // The de-brand must not turn "inceptor" into the project's own name here.
    expect(readFileSync(join(app, 'scripts/check-project.mjs'), 'utf8')).toBe(
      read('scripts/check-project.mjs'),
    );
  });

  it('doctor runs there, prints each step and only asks for labels the project uses', () => {
    const { stdout } = spawnSync('bash', ['scripts/doctor.sh'], {
      cwd: app,
      encoding: 'utf8',
      env: { ...process.env, GH_TOKEN: '', GITHUB_TOKEN: '' },
    });
    for (const step of STEPS) if (step !== 'Create the labels') expect(stdout).toContain(step);
    expect(stdout).not.toMatch(/Claude triage/);
    const labels = readFileSync(join(app, 'scripts/check-labels.mjs'), 'utf8');
    expect(labels).not.toMatch(/ai-approved|'audit'/);
    expect(labels).toContain("name: 'type:feat'");
  }, 30_000);
});

describe('scripts/check-tdd.mjs reads what two boxes used to ask', () => {
  let dir = '';
  const git = (...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], {
      cwd: dir,
      encoding: 'utf8',
      stdio: 'pipe',
    }).trim();
  const commit = (file: string, message: string) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), message);
    git('add', '-A');
    git('commit', '-qm', message);
    return git('rev-parse', '--short', 'HEAD');
  };
  const check = () =>
    spawnSync('node', [resolve('scripts/check-tdd.mjs')], { cwd: dir, encoding: 'utf8' });
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'tdd-'));
    execFileSync('git', ['init', '-q', '-b', 'main', dir]);
    commit('a.md', 'chore: start');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const branch = (name: string) => git('checkout', '-q', '-b', name, 'main');

  it('names the red commit and its test', () => {
    branch('good');
    const red = commit('src/a.test.ts', 'test(a): red for a');
    commit('src/a.ts', `feat(a): add a\n\nTdd-Red: ${red}`);
    const { stdout, status } = check();
    expect(status).toBe(0);
    expect(stdout).toContain(`feat(a): add a`);
    expect(stdout).toContain(red);
    expect(stdout).toContain('src/a.test.ts');
  });

  it('says that inline is a statement, not something it saw', () => {
    branch('inline');
    commit('src/b.test.ts', 'fix(b): fix b\n\nTdd-Red-Verified: inline');
    const { stdout, status } = check();
    expect(status).toBe(0);
    expect(stdout).toMatch(/inline.*not checked/i);
  });

  it('fails without a trailer, with an unknown commit, or with one that has no test', () => {
    branch('none');
    commit('src/c.ts', 'fix(c): fix c');
    expect(check()).toMatchObject({ status: 1, stdout: expect.stringMatching(/no red test/i) });
    branch('unknown');
    commit('src/c.ts', 'fix(c): fix c\n\nTdd-Red: 1234567');
    expect(check()).toMatchObject({
      status: 1,
      stdout: expect.stringMatching(/not on this branch/i),
    });
    branch('no-test');
    const red = commit('src/d.ts', 'test(d): red for d');
    commit('src/c.ts', `fix(c): fix c\n\nTdd-Red: ${red}`);
    expect(check()).toMatchObject({ status: 1, stdout: expect.stringMatching(/touches no test/i) });
  });

  it('is not fooled by a deleted test or a data file, nor by an accent in the name', () => {
    branch('deleted');
    commit('src/old.test.ts', 'chore: old');
    git('rm', '-q', 'src/old.test.ts');
    git('commit', '-qm', 'test(o): red for o');
    let red = git('rev-parse', '--short', 'HEAD');
    commit('src/o.ts', `fix(o): fix o\n\nTdd-Red: ${red}`);
    expect(check()).toMatchObject({ status: 1, stdout: expect.stringMatching(/touches no test/i) });
    branch('data');
    red = commit('tests/data.json', 'test(p): red for p');
    commit('src/p.ts', `fix(p): fix p\n\nTdd-Red: ${red}`);
    expect(check()).toMatchObject({ status: 1, stdout: expect.stringMatching(/touches no test/i) });
    branch('accent');
    red = commit('src/café.test.ts', 'test(q): red for q');
    commit('src/q.ts', `fix(q)!: fix q\n\nTdd-Red: ${red}`);
    expect(check()).toMatchObject({ status: 0, stdout: expect.stringContaining('café.test.ts') });
  });

  it('a base that does not exist gets a sentence, not a crash', () => {
    const { stdout, stderr, status } = spawnSync(
      'node',
      [resolve('scripts/check-tdd.mjs'), 'nope'],
      { cwd: dir, encoding: 'utf8' },
    );
    expect({ status, stderr }).toEqual({ status: 1, stderr: '' });
    expect(stdout).toMatch(/nope/);
  });

  it('asks for nothing when no commit adds or fixes', () => {
    branch('docs');
    commit('b.md', 'docs: more');
    expect(check()).toMatchObject({ status: 0, stdout: expect.stringMatching(/no feat or fix/i) });
  });

  it('npm run ship puts the answer in the PR, where the boxes were', () => {
    expect(read('.github/PULL_REQUEST_TEMPLATE.md')).not.toMatch(/- \[ \]/);
    branch('ship');
    for (const f of [
      'scripts/ship.sh',
      'scripts/check-tdd.mjs',
      '.github/PULL_REQUEST_TEMPLATE.md',
    ]) {
      mkdirSync(dirname(join(dir, f)), { recursive: true });
      cpSync(f, join(dir, f));
    }
    const red = commit('src/e.test.ts', 'test(e): red for e');
    commit('src/e.ts', `feat(e): add e\n\nTdd-Red: ${red}`);
    const { stdout } = spawnSync('bash', ['scripts/ship.sh', '--body'], {
      cwd: dir,
      encoding: 'utf8',
    });
    const evidence = stdout.slice(stdout.indexOf('## TDD evidence'), stdout.indexOf('## Ethics'));
    expect(evidence).toContain('src/e.test.ts');
  });

  it('centinela runs it instead of doing it by hand', () => {
    expect(read('.claude/agents/centinela.md')).toContain('scripts/check-tdd.mjs');
  });
});
