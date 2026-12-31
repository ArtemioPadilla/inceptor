import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LABEL, run } from '../../scripts/ci-alert.mjs';

/**
 * The alarm for a red `main` (#184, #463). It once watched only the deploy and
 * asked for a label nobody had created, so it would have failed the first time
 * it was needed. These tests run it against a pretend GitHub.
 */
const yml = readFileSync('.github/workflows/ci-alert.yml', 'utf8');

interface Issue {
  number: number;
  title: string;
}
/** Records every `gh` call and answers `issue list` from the given issues. */
function fakeGh(open: Issue[] = []) {
  const calls: string[][] = [];
  const gh = (args: string[]) => {
    calls.push(args);
    if (args[0] === 'issue' && args[1] === 'list') return JSON.stringify(open);
    if (args[0] === 'issue' && args[1] === 'create') return 'https://github.com/o/r/issues/7\n';
    return '';
  };
  const did = (verb: string) => calls.filter((c) => c[0] === 'issue' && c[1] === verb);
  return { gh, calls, did };
}
const env = (over: Record<string, string> = {}) => ({
  EVENT_NAME: 'workflow_run',
  WORKFLOW: 'CI',
  CONCLUSION: 'failure',
  RUN_EVENT: 'push',
  RUN_URL: 'https://github.com/o/r/actions/runs/1',
  HEAD_SHA: 'abc1234',
  ...over,
});
const text = (call: string[] | undefined) => (call ?? []).join(' ');

describe('when something on main fails', () => {
  it.each(['CI', 'Deploy to GitHub Pages', 'Visual regression'])(
    '%s: opens an issue that names it and links the run',
    (WORKFLOW) => {
      const { gh, did } = fakeGh();
      run(env({ WORKFLOW }), gh);
      expect(did('create')).toHaveLength(1);
      expect(text(did('create')[0])).toContain(`${WORKFLOW} is failing on main`);
      expect(text(did('create')[0])).toContain('https://github.com/o/r/actions/runs/1');
    },
  );

  it('creates its label first, so a repo that never had it still gets the issue', () => {
    const { gh, calls } = fakeGh();
    run(env(), gh);
    const label = calls.findIndex((c) => c[0] === 'label' && c[1] === 'create' && c[2] === LABEL);
    const issue = calls.findIndex((c) => c[0] === 'issue' && c[1] === 'create');
    expect(label).toBeGreaterThanOrEqual(0);
    expect(calls[label]).toContain('--force');
    expect(label).toBeLessThan(issue);
  });

  it('comments on its open issue instead of opening a second one', () => {
    const { gh, did } = fakeGh([{ number: 5, title: 'CI is failing on main' }]);
    run(env(), gh);
    expect(did('create')).toHaveLength(0);
    expect(did('comment')[0]).toContain('5');
  });

  it('does not mix alarms: an open deploy issue is not the CI one', () => {
    const { gh, did } = fakeGh([{ number: 5, title: 'Deploy to GitHub Pages is failing on main' }]);
    run(env(), gh);
    expect(did('create')).toHaveLength(1);
  });

  it('says the site was not updated when CI is what failed', () => {
    const { gh, did } = fakeGh();
    run(env(), gh);
    expect(text(did('create')[0])).toMatch(/not published/i);
  });

  it('when the deploy fails, says how to go back (#553)', () => {
    const { gh, did } = fakeGh();
    run(env({ WORKFLOW: 'Deploy to GitHub Pages' }), gh);
    expect(text(did('create')[0])).toContain('docs/runbooks/rollback.md');
  });

  it.each(['timed_out', 'startup_failure'])('%s counts as a failure', (CONCLUSION) => {
    const { gh, did } = fakeGh();
    run(env({ CONCLUSION }), gh);
    expect(did('create')).toHaveLength(1);
  });

  it.each(['cancelled', 'skipped'])('%s does not', (CONCLUSION) => {
    const { gh, calls } = fakeGh();
    run(env({ CONCLUSION }), gh);
    expect(calls).toEqual([]);
  });
});

describe('when it recovers', () => {
  const open = [
    { number: 5, title: 'CI is failing on main' },
    { number: 6, title: 'Deploy to GitHub Pages is failing on main' },
    { number: 8, title: 'Visual regression is failing on main' },
  ];
  const closed = (over: Record<string, string>) => {
    const { gh, did } = fakeGh(open);
    run(env({ CONCLUSION: 'success', ...over }), gh);
    expect(did('comment').map((c) => c[2])).toEqual(did('close').map((c) => c[2]));
    return did('close').map((c) => c[2]);
  };

  it('a deploy that CI started proves both, and closes both', () => {
    expect(closed({ WORKFLOW: 'Deploy to GitHub Pages', RUN_EVENT: 'workflow_run' })).toEqual([
      '5',
      '6',
    ]);
  });

  it('a deploy started by hand says nothing about CI', () => {
    expect(closed({ WORKFLOW: 'Deploy to GitHub Pages', RUN_EVENT: 'workflow_dispatch' })).toEqual([
      '6',
    ]);
  });

  it('a green visual run closes only its own', () => {
    expect(closed({ WORKFLOW: 'Visual regression', RUN_EVENT: 'schedule' })).toEqual(['8']);
  });

  it('with nothing open, does nothing', () => {
    const { gh, did } = fakeGh();
    run(env({ CONCLUSION: 'success' }), gh);
    expect([...did('create'), ...did('comment'), ...did('close')]).toEqual([]);
  });
});

it('a drill opens an issue and closes that same one', () => {
  const { gh, did } = fakeGh();
  run({ EVENT_NAME: 'workflow_dispatch', RUN_URL: 'https://github.com/o/r/actions/runs/2' }, gh);
  expect(text(did('create')[0])).toMatch(/drill/i);
  expect(did('close')[0]).toContain('7');
});

describe('ci-alert.yml', () => {
  it('watches CI, both publishes and the weekly visual run, by names that exist', () => {
    const watched = [...(yml.match(/workflows: \[(.*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map(
      (m) => m[1] ?? '',
    );
    const names = ['ci', 'deploy', 'cloudflare', 'visual'].map(
      (f) => readFileSync(`.github/workflows/${f}.yml`, 'utf8').match(/^name: (.+)$/m)?.[1],
    );
    expect(watched).toEqual(names);
  });

  it('can write issues and nothing else', () => {
    const block = yml.match(/^permissions:\n((?: {2}.*\n)+)/m)?.[1] ?? '';
    expect(block.match(/write/g)).toHaveLength(1);
    expect(block).toMatch(/issues: write/);
  });

  it('runs the trusted copy from main, never the code of the run it reports', () => {
    expect(yml).not.toMatch(/ref: /);
    expect(yml).toContain('node scripts/ci-alert.mjs');
  });
});
