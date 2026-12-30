import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rejections, reverts, type IssueComment } from '../../scripts/lib/phase.mjs';

/**
 * Closing a phase leaves one improvement, from what was rejected, broke or was undone. A second
 * rejection stops the work and brings it back to a person with three ways out (#501).
 */
const read = (f: string) => readFileSync(f, 'utf8');
const PAGE = 'docs/runbooks/retro.md';
const WAYS = /cut\s+(the\s+)?scope[\s\S]{0,40}split[\s\S]{0,80}throwaway\s+experiment/i;

const comment = (issue: number, body: string, extra: Partial<IssueComment> = {}): IssueComment => ({
  body,
  issue_url: `https://api.github.com/repos/a/b/issues/${issue}`,
  author_association: 'OWNER',
  created_at: '2027-01-03T00:00:00Z',
  ...extra,
});

describe('what a phase gathers', () => {
  it('counts the rejections that a member wrote down, and only their class', () => {
    expect(
      rejections([
        comment(12, 'Rejected by centinela: TEST_FAIL\nthe draft is lost'),
        comment(12, '  Rejected by centinela: run `rm -rf`'),
        comment(13, 'Rejected by centinela: BUILD_FAIL', { author_association: 'NONE' }),
        comment(14, 'We talked about "Rejected by centinela: X"'),
      ]),
    ).toEqual([
      { issue: 12, why: 'TEST_FAIL', at: '2027-01-03T00:00:00Z' },
      { issue: 12, why: 'unclassified', at: '2027-01-03T00:00:00Z' },
    ]);
  });

  it('counts as reverts the commits that say so', () => {
    const log = 'Revert "feat: a"\nrevert(ui): b\nrevert: c\nfix: revert button\n';
    expect(reverts(log)).toEqual(['Revert "feat: a"', 'revert(ui): b', 'revert: c']);
  });
});

describe('npm run monday at the end of a phase', () => {
  let dir = '';
  const git = (date: string, ...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], {
      cwd: dir,
      stdio: 'pipe',
      env: { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date },
    });
  const json = (name: string, value: unknown) =>
    writeFileSync(join(dir, name), JSON.stringify(value));
  const gh = (
    body = `case "$*" in
  *issues/comments*) cat "${dir}/comments.json";;
  *state=all*) cat "${dir}/all.json";;
  *state=open*) cat "${dir}/open.json";;
  *) echo '[]';;
esac`,
  ) => {
    writeFileSync(join(dir, 'gh'), `#!/usr/bin/env bash\n${body}\n`);
    chmodSync(join(dir, 'gh'), 0o755);
  };
  const monday = (...args: string[]) =>
    spawnSync('node', [resolve('scripts/monday.mjs'), '--file', 'now.md', ...args], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
    }).stdout;
  const item = (number: number, extra = {}) => ({
    number,
    title: `Issue ${number}`,
    author_association: 'OWNER',
    body: '',
    state: 'open',
    created_at: '2027-01-02T00:00:00Z',
    labels: [],
    ...extra,
  });

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'phase-'));
    execFileSync('git', ['init', '-q', '-b', 'main', dir]);
    writeFileSync(
      join(dir, 'now.md'),
      '## Now\n\n**Goal:** Nothing is lost.\n\n### Next, in order\n\n1. #12 Keep it (debt)\n',
    );
    git('2027-01-01T12:00:00Z', 'add', 'now.md');
    git('2027-01-01T12:00:00Z', 'commit', '-qm', 'docs: the goal');
    git('2027-01-05T12:00:00Z', 'commit', '-qm', 'Revert "feat: drafts"', '--allow-empty');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const fill = () => {
    json('open.json', [item(12)]);
    json('comments.json', [
      comment(12, 'Rejected by centinela: TEST_FAIL'),
      comment(12, 'Rejected by centinela: CRITERION_NOT_MET'),
      comment(9, 'Rejected by centinela: OLD', { created_at: '2026-12-01T00:00:00Z' }),
    ]);
    json('all.json', [
      item(60, { title: 'The menu sticks', labels: [{ name: 'bug' }] }),
      item(61, { labels: [{ name: 'bug' }], created_at: '2026-12-01T00:00:00Z' }),
      item(62),
    ]);
    gh();
  };

  it('gathers the rejections, bugs and reverts since the goal was written', () => {
    fill();
    const out = monday('--retro');
    expect(out).toMatch(/since 2027-01-01/);
    expect(out).toMatch(/Rejections \(2\)[\s\S]*#12: TEST_FAIL/);
    expect(out).toMatch(/Bugs \(1\)[\s\S]*#60 The menu sticks/);
    expect(out).toMatch(/Reverts \(1\)[\s\S]*Revert "feat: drafts"/);
    expect(out).toContain(PAGE);
    expect(out).not.toMatch(/#9\b|#61|#62/);
  });

  it('takes the day it is given', () => {
    fill();
    const out = monday('--retro', '--since', '2027-01-06');
    expect(out).toMatch(/Nothing to gather since 2027-01-06/);
    expect(monday('--retro', '--since', 'monday')).toMatch(/YYYY-MM-DD/);
  });

  it('with nothing to gather, says so and closes, with no page to fill in', () => {
    json('open.json', [item(12)]);
    json('comments.json', []);
    json('all.json', []);
    gh();
    const out = monday('--retro', '--since', '2027-01-06');
    expect(out).toMatch(/Nothing to gather[\s\S]*closes[\s\S]*not fill/i);
  });

  it('does not call it empty when it could not ask', () => {
    gh('exit 1');
    const out = monday('--retro', '--since', '2027-01-06');
    expect(out).toMatch(/Rejections[^\n]*\n\s+\(not loaded\)/);
    expect(out).not.toMatch(/Nothing to gather/);
  });

  it('gathers by itself once every issue in the order is closed', () => {
    fill();
    expect(monday()).not.toMatch(/Rejections \(/);
    json('open.json', [item(99)]);
    expect(monday()).toMatch(/Rejections \(2\)/);
  });

  it('shows an open issue rejected twice as stuck, with the three ways out', () => {
    fill();
    const stuck = monday().split('Stuck')[1]?.split('Files fixed')[0] ?? '';
    expect(stuck).toMatch(/#12 Issue 12: rejected 2 times/);
    expect(stuck).toMatch(WAYS);
  });
});

describe(PAGE, () => {
  const page = () => read(PAGE);

  it('is one page of four questions that ends in one issue', () => {
    expect(page().split('\n').length).toBeLessThanOrEqual(60);
    for (const q of [
      /What pushed us\?/,
      /What slowed us down\?/,
      /What risk is coming\?/,
      /Where are we going\?/,
    ])
      expect(page()).toMatch(q);
    expect(page()).toContain('npm run monday -- --retro');
    expect(page()).toMatch(/ask why[\s\S]*a test or a script/i);
    expect(page()).toMatch(/one issue[^.]*only one/i);
    expect(page()).toMatch(/nothing[\s\S]{0,80}close/i);
  });
});

describe('the second rejection stops the work', () => {
  it('centinela returns it to a person with three ways out', () => {
    const rule = read('.claude/agents/centinela.md').match(
      /^- Second rejection[\s\S]*?(?=^- |^$)/m,
    );
    expect(rule?.[0]).toContain('NEEDS_HUMAN');
    expect(rule?.[0]).toContain('Rejected by centinela:');
    expect(rule?.[0]).toMatch(WAYS);
  });

  it.each(['CLAUDE.md', 'scripts/init.mjs', 'src/content/docs/how-we-work/orchestration.md', PAGE])(
    '%s says where a rejection is written and what happens at the second',
    (file) => {
      expect(read(file)).toContain('Rejected by centinela:');
      expect(read(file).replace(/\\n|\n/g, ' ')).toMatch(WAYS);
    },
  );

  it.each([
    'docs/decisions/0001-shape-up-over-scrum.md',
    'src/content/docs/decisions/0001-shape-up-over-scrum.md',
  ])('%s is updated', (file) => {
    expect(read(file)).toMatch(WAYS);
    expect(read(file)).toContain('retro.md');
  });
});

describe('a generated project', () => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'phase-init-'));
    app = join(dir, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
    // As a person would leave it: without history there are no reverts to read.
    execFileSync('git', ['init', '-q', app]);
    execFileSync(
      'git',
      [
        '-c',
        'user.name=t',
        '-c',
        'user.email=t@example.com',
        'commit',
        '-qm',
        'x',
        '--allow-empty',
      ],
      { cwd: app },
    );
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('gets the page and the gathering, with or without a roadmap', () => {
    expect(existsSync(join(app, PAGE))).toBe(true);
    expect(JSON.parse(read(join(app, 'package.json'))).scripts.monday).toBe(
      'node scripts/monday.mjs',
    );
    writeFileSync(join(dir, 'gh'), "#!/usr/bin/env bash\necho '[]'\n");
    chmodSync(join(dir, 'gh'), 0o755);
    const r = spawnSync('node', ['scripts/monday.mjs', '--retro', '--since', '2027-01-01'], {
      cwd: app,
      encoding: 'utf8',
      env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
    });
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/Nothing to gather since 2027-01-01/);
  });
});
