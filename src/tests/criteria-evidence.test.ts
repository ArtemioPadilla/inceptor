import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Every criterion of an issue ends met, dropped with a reason or postponed with
 * an issue number, and says where it was checked: centinela walks them with the
 * criteria-check skill, and the PR carries the result.
 */
const SKILL = '.claude/skills/criteria-check/SKILL.md';
const TEMPLATE = '.github/PULL_REQUEST_TEMPLATE.md';
const read = (f: string) => readFileSync(f, 'utf8');

describe('centinela checks the criteria itself', () => {
  const centinela = read('.claude/agents/centinela.md');
  const skill = existsSync(SKILL) ? read(SKILL) : '';

  it('the agent file points to the skill and names both ways to fail', () => {
    expect(centinela).toContain(SKILL);
    for (const c of ['CRITERION_NOT_MET', 'NO_CRITERIA']) {
      expect(centinela).toMatch(new RegExp(`^- \`${c}\``, 'm'));
      expect(skill).toContain(c);
    }
    expect(centinela).toMatch(/^## Criteria$/m);
  });

  it('it reads the issue, not the report, and marks each criterion one of five ways', () => {
    expect(skill).toMatch(/gh issue view/);
    expect(skill).toMatch(/### Decisions/);
    for (const mark of ['met', 'missing', 'wrong', 'extra', 'untested']) {
      expect(skill, mark).toMatch(new RegExp(`^\\| \\*\\*${mark}\\*\\*`, 'm'));
    }
  });

  it('it says where each was checked: a browser, a simulation or by reading', () => {
    for (const where of ['browser', 'simulation', 'reading']) expect(skill).toContain(where);
  });

  it('a generated project gets the skill its centinela needs', () => {
    const dir = mkdtempSync(join(tmpdir(), 'criteria-init-'));
    try {
      execFileSync('node', ['scripts/init.mjs', '--name', 'probe', '--out', join(dir, 'app')], {
        stdio: 'pipe',
      });
      expect(existsSync(join(dir, 'app', SKILL))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});

describe('the PR says what is known and what is not', () => {
  const template = read(TEMPLATE);

  it('has a place for each criterion and four lines of evidence instead of boxes', () => {
    expect(template).toMatch(/^## Criteria$/m);
    const evidence = template.slice(template.indexOf('## Evidence'));
    expect([...evidence.matchAll(/^- \*\*(.+?):\*\*/gm)].map((m) => m[1])).toEqual([
      'Verified in',
      'Not verified',
      'Decided without asking',
      'Pending',
    ]);
    expect(template).not.toMatch(/Mechanical checks|`npm run check` passes/);
  });

  it('a large one says where to start reading', () => {
    expect(template).toMatch(/where to start reading/);
  });
});

describe('npm run ship', () => {
  let dir = '';
  let bin = '';
  const git = (...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], {
      cwd: join(dir, 'repo'),
      stdio: 'pipe',
    });
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'ship-'));
    bin = join(dir, 'bin');
    execFileSync('mkdir', ['-p', bin, join(dir, 'repo/.github'), join(dir, 'repo/scripts')]);
    writeFileSync(join(dir, 'repo', TEMPLATE), read(TEMPLATE));
    writeFileSync(join(dir, 'repo/scripts/ship.sh'), read('scripts/ship.sh'));
    execFileSync('git', ['init', '-q', '--bare', join(dir, 'remote.git')]);
    execFileSync('git', ['init', '-q', '-b', 'main', join(dir, 'repo')]);
    git('add', '-A');
    git('commit', '-qm', 'chore: start');
    git('remote', 'add', 'origin', join(dir, 'remote.git'));
    git('push', '-qu', 'origin', 'main');
    git('checkout', '-qb', 'fix/lost-text');
    git('commit', '-q', '--allow-empty', '-m', 'test(form): red for lost text (#42)');
    git('commit', '-q', '--allow-empty', '-m', 'fix(form): keep the text (#42)');
    for (const [name, body] of [
      ['npm', `echo "npm $*" >> "${dir}/calls"`],
      ['gh', `echo "gh $*" >> "${dir}/calls"; [ "$2" = create ]`],
    ] as const) {
      writeFileSync(join(bin, name), `#!/usr/bin/env bash\n${body}\n`);
      chmodSync(join(bin, name), 0o755);
    }
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const ship = (...args: string[]) =>
    spawnSync('bash', [resolve(dir, 'repo/scripts/ship.sh'), ...args], {
      cwd: join(dir, 'repo'),
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, TMPDIR: dir },
    });

  it('--body prints the template with the commits and the issue, and does nothing else', () => {
    const { stdout, status } = ship('--body');
    expect(status).toBe(0);
    expect(stdout).toMatch(/^Closes #42$/m);
    expect(stdout).toContain('- fix(form): keep the text (#42)');
    for (const h of ['## Criteria', '## Evidence', '## TDD evidence']) expect(stdout).toContain(h);
    expect(existsSync(join(dir, 'calls'))).toBe(false);
  });

  it('without a person it checks, pushes and leaves the text to fill in, not an empty PR', () => {
    const { stdout, status } = ship();
    expect(status).toBe(0);
    const calls = read(join(dir, 'calls'));
    expect(calls).toMatch(/npm run check/);
    expect(calls).not.toMatch(/pr create/);
    const file = stdout.match(/--body-file (\S+)/)?.[1] ?? '';
    expect(read(file)).toMatch(/^Closes #42$/m);
    expect(stdout).toContain('fix(form): keep the text (#42)');
  });

  it('never fills the PR from the commits alone', () => {
    expect(read('scripts/ship.sh')).not.toMatch(/--fill/);
    expect(read('.claude/commands/ship.md')).not.toMatch(/--fill/);
  });
});
