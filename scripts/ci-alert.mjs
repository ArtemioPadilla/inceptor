#!/usr/bin/env node
/**
 * The alarm for a red `main` (#184, #463). `.github/workflows/ci-alert.yml` runs
 * it when CI, the deploy or the visual run ends. One open issue per workflow: a
 * failure opens it or comments on it, a recovery closes it.
 *
 * It creates its own label: an alarm that needs someone to have created a label
 * fails the first time it is needed.
 */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LABEL = 'ci-alert';
const CI = 'CI';
const DEPLOY = 'Deploy to GitHub Pages';
const CLOUDFLARE = 'Deploy to Cloudflare';
const FAILED = ['failure', 'timed_out', 'startup_failure'];
const EFFECT = {
  [CI]: 'This commit was not published. The site still shows the last version that passed.',
  [DEPLOY]:
    'The tests passed, but the site may still show the previous version, or what was published\ndoes not answer as it should: the run says which. To go back: `docs/runbooks/rollback.md`.',
  [CLOUDFLARE]:
    'GitHub Pages is not affected. The copy on Cloudflare may still show the previous version:\n`docs/runbooks/cloudflare.md`.',
};
const titleFor = (workflow) => `${workflow} is failing on main`;

export function run(env, gh) {
  const open = (title, body) => {
    gh(['label', 'create', LABEL, '--color', 'B60205', '--description', 'main is red', '--force']);
    return gh(['issue', 'create', '--title', title, '--label', LABEL, '--body', body]).trim();
  };
  const close = (number, body) => {
    gh(['issue', 'comment', number, '--body', body]);
    gh(['issue', 'close', number, '--reason', 'completed']);
  };

  const drill = env.EVENT_NAME === 'workflow_dispatch';
  const { WORKFLOW, CONCLUSION, RUN_EVENT, RUN_URL, HEAD_SHA } = env;
  const failed = FAILED.includes(CONCLUSION);
  if (!drill && !failed && CONCLUSION !== 'success') return;

  const issues = JSON.parse(
    gh(['issue', 'list', '--label', LABEL, '--state', 'open', '--json', 'number,title']),
  );
  if (drill) {
    const url = open('CI alert drill', `Nothing is broken. Started by hand: ${RUN_URL}`);
    close(url.split('/').pop(), 'The alarm works.');
    return;
  }

  const find = (workflow) => issues.find((i) => i.title === titleFor(workflow));

  if (failed) {
    const facts = `**Run:** ${RUN_URL}\n**Commit:** ${HEAD_SHA}`;
    const known = find(WORKFLOW);
    if (known)
      gh(['issue', 'comment', String(known.number), '--body', `Still failing.\n\n${facts}`]);
    else {
      const effect = EFFECT[WORKFLOW] ? `${EFFECT[WORKFLOW]}\n\n` : '';
      open(titleFor(WORKFLOW), `${effect}${facts}\n\nThis issue closes itself when it recovers.`);
    }
    return;
  }

  // The deploy only starts by itself after a green CI, so it proves both.
  const recovered = WORKFLOW === DEPLOY && RUN_EVENT === 'workflow_run' ? [CI, DEPLOY] : [WORKFLOW];
  for (const issue of recovered.map(find)) {
    if (issue) close(String(issue.number), `Passing again.\n\n**Run:** ${RUN_URL}`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run(process.env, (args) => execFileSync('gh', args, { encoding: 'utf8' }));
}
