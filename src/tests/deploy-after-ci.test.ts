import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * #463: the deploy started next to CI, so a red commit reached the site. Now it
 * starts when CI ends. These tests evaluate the workflow's own conditions
 * against the events GitHub sends (the expressions used are valid JavaScript).
 */
interface Run {
  conclusion?: string;
  event?: string;
  run_attempt?: number;
  head_sha?: string;
}
const TIP = 'tip';
const afterCi = (over: Run = {}) => ({
  event_name: 'workflow_run',
  sha: TIP,
  run_id: 99,
  event: {
    workflow_run: { conclusion: 'success', event: 'push', run_attempt: 1, head_sha: 'a', ...over },
  },
});
const byHand = {
  event_name: 'workflow_dispatch',
  sha: TIP,
  run_id: 99,
  event: { workflow_run: {} },
};

function evaluate(expression: string, github: unknown): unknown {
  return new Function('github', `return (${expression.replace(/\s+/g, ' ')})`)(github);
}
const job = (yml: string, name: string) =>
  yml.slice(yml.indexOf(`\n  ${name}:\n`)).split(/\n {2}(?=[\w-]+:\n)/)[1] ?? '';
const expr = (text: string, key: string) =>
  text.match(new RegExp(`\\b${key}: (?:>-\\s+)?\\$\\{\\{([\\s\\S]*?)\\}\\}`))?.[1] ?? 'undefined';

const dir = mkdtempSync(join(tmpdir(), 'init-deploy-'));
beforeAll(() => {
  execFileSync('node', ['scripts/init.mjs', '--name', 'deploy-probe', '--out', join(dir, 'app')], {
    stdio: 'pipe',
  });
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe.each([
  ['this repo', '.'],
  ['a generated project', join(dir, 'app')],
])('deploy.yml in %s', (_, root) => {
  const read = () => readFileSync(join(root, '.github/workflows/deploy.yml'), 'utf8');
  const deploys = (github: unknown) => evaluate(expr(job(read(), 'build'), 'if'), github);
  const checksOut = (github: unknown) => evaluate(expr(read(), 'ref'), github);
  const group = (github: unknown) => evaluate(expr(read(), 'group'), github);

  it('starts when CI ends on main, or by hand; a push alone does not start it', () => {
    const on = read().slice(read().indexOf('\non:'), read().indexOf('\nconcurrency:'));
    const ci = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8').match(
      /^name: (.+)$/m,
    )?.[1];
    expect(on).toMatch(new RegExp(`workflow_run:\\s+workflows: \\['${ci}'\\]`));
    expect(on).toMatch(/branches: \[main\]/);
    expect(on).toContain('workflow_dispatch');
    expect(on).not.toMatch(/\bpush:/);
  });

  it('publishes after a green CI', () => {
    expect(deploys(afterCi())).toBe(true);
    expect(deploys(byHand)).toBe(true);
  });

  it.each(['failure', 'cancelled', 'timed_out', 'skipped'])('does not after %s', (conclusion) => {
    expect(deploys(afterCi({ conclusion }))).toBe(false);
  });

  it('does not after a green pull request, even from a fork branch called main', () => {
    expect(deploys(afterCi({ event: 'pull_request' }))).toBe(false);
  });

  it('a re-run of CI publishes the tip of main, never an older commit', () => {
    expect(deploys(afterCi({ run_attempt: 2, head_sha: TIP }))).toBe(true);
    expect(deploys(afterCi({ run_attempt: 2, head_sha: 'old' }))).toBe(false);
  });

  it('builds the commit CI tested, not whatever main points to by then', () => {
    expect(checksOut(afterCi({ head_sha: 'tested' }))).toBe('tested');
    expect(checksOut(byHand)).toBe(TIP);
  });

  it('a run that will not publish does not push a waiting deploy out of the queue', () => {
    expect(group(afterCi())).toBe('pages');
    expect(group(byHand)).toBe('pages');
    expect(group(afterCi({ conclusion: 'failure' }))).not.toBe('pages');
    expect(group(afterCi({ event: 'pull_request' }))).not.toBe('pages');
  });
});

it('a generated project gets the alarm too, without the workflow it does not have', () => {
  const alert = join(dir, 'app/.github/workflows/ci-alert.yml');
  expect(existsSync(join(dir, 'app/scripts/ci-alert.mjs'))).toBe(true);
  expect(readFileSync(alert, 'utf8')).toContain("workflows: ['CI', 'Deploy to GitHub Pages']");
});

describe('docs/governance/branch-protection.md', () => {
  const md = readFileSync('docs/governance/branch-protection.md', 'utf8');
  const rules = JSON.parse(md.match(/<<'JSON'\n([\s\S]*?)\nJSON/)?.[1] ?? '{}') as {
    required_status_checks?: { contexts?: string[] };
    required_pull_request_reviews?: { required_approving_review_count?: number };
  };

  it('requires checks by the names ci.yml reports', () => {
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
    const jobs = [...ci.matchAll(/^ {4}name: (.+)$/gm)].map((m) => m[1]);
    const required = rules.required_status_checks?.contexts ?? [];
    expect(required).toContain('Build & Check');
    expect(required.filter((c) => !jobs.includes(c))).toEqual([]);
    // Skipped on some runs by its own `if`, so it can prove nothing.
    expect(required).not.toContain('Changes gate');
  });

  it('a person working alone can still merge', () => {
    expect(rules.required_pull_request_reviews?.required_approving_review_count).toBe(0);
  });

  it('sends every field the API demands', () => {
    for (const key of [
      'required_status_checks',
      'enforce_admins',
      'required_pull_request_reviews',
      'restrictions',
    ])
      expect(rules).toHaveProperty(key);
  });
});
