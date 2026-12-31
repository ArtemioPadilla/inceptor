import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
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
import { countChecks, type MergedPull } from '../../scripts/lib/bug-lines.mjs';

/**
 * Each fix says where the bug came from, what should have caught it and what prevents it now,
 * so that after twenty bugs the weakest check has a name and a number (#500).
 */
const read = (f: string) => readFileSync(f, 'utf8');
const FORM = '.github/ISSUE_TEMPLATE/bug_report.yml';
const TEMPLATE = '.github/PULL_REQUEST_TEMPLATE.md';
const SCRIPT = resolve('scripts/fix-lines.mjs');

const lines = (caught = '`npm test`, no case for an empty name', from = '#12') =>
  `Introduced by: ${from}\nShould have caught it: ${caught}\nPrevented now by: a.test.ts`;

/** A repository with `main` and one commit on it, to branch from. */
function repo() {
  const dir = mkdtempSync(join(tmpdir(), 'fix-lines-'));
  const git = (...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], {
      cwd: dir,
      encoding: 'utf8',
      stdio: 'pipe',
    }).trim();
  const commit = (message: string, file = 'a.txt') => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), `${message}\n${Math.random()}`);
    git('add', '-A');
    git('commit', '-qm', message);
  };
  execFileSync('git', ['init', '-q', '-b', 'main', dir]);
  commit('chore: start');
  return { dir, git, commit };
}

describe('scripts/fix-lines.mjs', () => {
  let r: ReturnType<typeof repo>;
  beforeAll(() => {
    r = repo();
  });
  afterAll(() => rmSync(r.dir, { recursive: true, force: true }));
  let n = 0;
  const check = (...messages: string[]) => {
    r.git('checkout', '-q', '-b', `b${++n}`, 'main');
    for (const m of messages) r.commit(m);
    return spawnSync('node', [SCRIPT], { cwd: r.dir, encoding: 'utf8' });
  };

  it('asks for nothing when no commit fixes', () => {
    expect(check('feat: more')).toMatchObject({ status: 0 });
  });

  it('prints the three lines of a fix', () => {
    const { stdout, status } = check(`fix(a): b\n\n${lines()}\nTdd-Red: 1234567`);
    expect(status).toBe(0);
    expect(stdout.trim()).toBe(lines());
  });

  it('takes them from any commit of the branch, one set for each bug', () => {
    const { stdout, status } = check('fix: a', `docs: what happened\n\n${lines()}\n\n${lines()}`);
    expect(status).toBe(0);
    expect(stdout.match(/^Introduced by:/gm)).toHaveLength(2);
  });

  it('asks for one set for each issue that a fix closes', () => {
    const { stdout, status } = check(`fix: a (#1)\n\n${lines()}`, 'fix(ui): b (#2)');
    expect(status).toBe(1);
    expect(stdout).toMatch(/Introduced by/);
  });

  it('takes one set for two commits of the same issue', () => {
    expect(check(`fix: a (#1)\n\n${lines()}`, 'fix: a again (#1)').status).toBe(0);
  });

  it.each([
    ['a fix with no lines', 'fix: a', /Introduced by.*Should have caught it.*Prevented now by/s],
    ['one line left out', `fix: a\n\n${lines().replace(/\nPrevented.*/, '')}`, /Prevented now by/],
    ['an empty line', `fix: a\n\n${lines('')}`, /Should have caught it/],
    ['a placeholder', `fix: a\n\n${lines('<the check>')}`, /Should have caught it/],
    ['unknown, and nothing tried', `fix: a\n\n${lines('nobody', 'unknown')}`, /what was tried/],
  ])('fails with %s', (_, message, says) => {
    const { stdout, status } = check(message);
    expect(status).toBe(1);
    expect(stdout).toMatch(says);
  });

  it('accepts "unknown" with what was tried', () => {
    expect(check(`fix: a\n\n${lines('nobody', 'unknown: git log -S found nothing')}`).status).toBe(
      0,
    );
  });

  it('says so, and does not pass, when the base does not exist', () => {
    const { stdout, status } = spawnSync('node', [SCRIPT, 'nope'], {
      cwd: r.dir,
      encoding: 'utf8',
    });
    expect(status).toBe(1);
    expect(stdout).toMatch(/nope/);
  });

  it('npm run ship puts them in the pull request', () => {
    r.git('checkout', '-q', '-b', 'ship', 'main');
    for (const f of ['scripts/ship.sh', 'scripts/fix-lines.mjs', 'scripts/lib/bug-lines.mjs']) {
      mkdirSync(dirname(join(r.dir, f)), { recursive: true });
      cpSync(f, join(r.dir, f));
    }
    mkdirSync(join(r.dir, '.github'), { recursive: true });
    cpSync(TEMPLATE, join(r.dir, TEMPLATE));
    r.commit(`fix: a\n\n${lines()}`);
    const { stdout } = spawnSync('bash', ['scripts/ship.sh', '--body'], {
      cwd: r.dir,
      encoding: 'utf8',
    });
    const section = stdout.slice(
      stdout.indexOf('## If this fixes a bug'),
      stdout.indexOf('## Ethics'),
    );
    expect(section).toContain(lines());
    expect(countChecks([pull({ body: stdout })]).rows).toEqual([{ check: 'npm test', bugs: 1 }]);
  });
});

const pull = (extra: Partial<MergedPull> = {}): MergedPull => ({
  title: 'fix: a',
  body: lines(),
  merged_at: '2027-01-10T00:00:00Z',
  ...extra,
});

describe('which check should have caught the last twenty bugs', () => {
  it('counts each set of lines by the check it names first, the weakest on top', () => {
    const { bugs, rows } = countChecks([
      pull({ body: lines('`visual.yml`, it runs on Mondays') }),
      pull({ body: `${lines('`npm test`')}\n\n${lines('**`visual.yml`**')}` }),
      pull({ title: 'feat: b', body: lines('Nobody tests it: a real phone') }),
      pull({ body: lines('unknown: nobody saw it') }),
      pull({ body: 'no lines here' }),
    ]);
    expect(bugs).toBe(6);
    expect(rows).toEqual([
      { check: 'visual.yml', bugs: 2 },
      { check: 'nobody', bugs: 1 },
      { check: 'npm test', bugs: 1 },
      { check: 'unknown', bugs: 1 },
      { check: 'not said', bugs: 1 },
    ]);
  });

  it.each(['npm run check:links', 'npm run check:budgets'])(
    'keeps the whole name of %s, written without backticks',
    (name) => {
      const { rows } = countChecks([pull({ body: lines(`${name}: it was not looked at`) })]);
      expect(rows).toEqual([{ check: name, bugs: 1 }]);
    },
  );

  it('counts merged pull requests only, the latest twenty bugs first', () => {
    const old = pull({ body: lines('`old`'), merged_at: '2026-01-01T00:00:00Z' });
    const many = Array.from({ length: 20 }, () => pull());
    expect(countChecks([old, ...many, pull({ merged_at: null })])).toEqual({
      bugs: 20,
      rows: [{ check: 'npm test', bugs: 20 }],
    });
  });

  it('counts nothing for the blank template, or for work that fixes nothing', () => {
    const blank = pull({ title: 'docs: c', body: read(TEMPLATE) });
    expect(countChecks([blank, pull({ title: 'feat: d', body: null })])).toEqual({
      bugs: 0,
      rows: [],
    });
  });

  it('npm run monday shows the count', () => {
    const dir = mkdtempSync(join(tmpdir(), 'monday-bugs-'));
    try {
      writeFileSync(join(dir, 'now.md'), '## Now\n\n**Goal:** A goal.\n');
      // What GitHub says of the maintainer's own: an outsider's words would be marked.
      const own = { ...pull(), author_association: 'OWNER' };
      writeFileSync(join(dir, 'pulls.json'), JSON.stringify([own, own]));
      writeFileSync(
        join(dir, 'gh'),
        `#!/usr/bin/env bash\ncase "$*" in *pulls*) cat "${dir}/pulls.json";; *) echo '[]';; esac\n`,
      );
      chmodSync(join(dir, 'gh'), 0o755);
      const run = () =>
        spawnSync('node', [resolve('scripts/monday.mjs'), '--file', 'now.md'], {
          cwd: dir,
          encoding: 'utf8',
          env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
        }).stdout;
      expect(run()).toMatch(/caught the last 2 bugs[\s\S]*2\s+npm test/);
      writeFileSync(join(dir, 'gh'), '#!/usr/bin/env bash\nexit 1\n');
      expect(run()).toMatch(/caught the last[^\n]*\n\s+\(not loaded\)/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('the bug form', () => {
  const form = read(FORM);

  it('asks what happened, whether it always does, and how bad it is', () => {
    expect(form).toMatch(/What happened/);
    expect(form).toMatch(/label: Does it always happen\?/);
    expect(form).toMatch(/label: How bad is it\?/);
  });

  it.each(['P0', 'P1', 'P2'])('%s comes with an example', (level) => {
    expect(form).toMatch(new RegExp(`- ['"]${level}: .+\\(example: .+\\)['"]$`, 'm'));
  });
});

describe('who asks for the lines', () => {
  const agent = (name: string) => read(`.claude/agents/${name}.md`);

  it('the pull request template and forja name the three', () => {
    for (const f of [TEMPLATE, '.claude/agents/forja.md']) {
      for (const key of ['Introduced by:', 'Should have caught it:', 'Prevented now by:'])
        expect(read(f), f).toContain(key);
    }
  });

  it('centinela rejects a fix without them, and a P0 or P1 without its lesson', () => {
    const centinela = agent('centinela');
    expect(centinela).toContain('node scripts/fix-lines.mjs "$BASE"');
    expect(centinela).toMatch(/^- `BUG_LINES_MISSING`/m);
    expect(centinela).toMatch(/P0 or P1[\s\S]{0,120}docs\/lessons\.md/);
    expect(agent('forja')).toMatch(/P0 or P1[\s\S]{0,160}docs\/lessons\.md/);
    expect(read('docs/lessons.md')).toMatch(/P0 or P1[^.]*`main`/);
  });
});

describe('a generated project', () => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'bugs-init-'));
    app = join(dir, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('gets the form, the three lines and the script that asks for them', () => {
    expect(read(join(app, FORM))).toMatch(/How bad is it\?/);
    expect(read(join(app, TEMPLATE))).toContain('Should have caught it:');
    expect(read(join(app, TEMPLATE))).toContain('node scripts/fix-lines.mjs');
    expect(existsSync(join(app, 'scripts/fix-lines.mjs'))).toBe(true);
    const r = spawnSync('node', ['scripts/fix-lines.mjs', 'nope'], { cwd: app, encoding: 'utf8' });
    expect(r.stderr).toBe('');
    expect(r.stdout).toMatch(/nope/);
  });
});
