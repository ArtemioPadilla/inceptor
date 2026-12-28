#!/usr/bin/env node
/**
 * Where the failing test of each `feat` and `fix` on this branch is, from the
 * trailers of docs/PRINCIPLES.md §2.2. centinela reads it, and `npm run ship`
 * puts it in the pull request, so nobody ticks a box about it (#470).
 *
 *   node scripts/check-tdd.mjs [<base>]    exit 0: each one has it, or there are
 *                                          none; 1: one does not. A change of
 *                                          tier smoke or exempt says so instead.
 */
import { execFileSync } from 'node:child_process';

const git = (...args) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
};

const base =
  process.argv[2] ?? git('merge-base', 'HEAD', 'origin/main') ?? git('merge-base', 'HEAD', 'main');
if (!base || git('rev-parse', '--verify', `${base}^{commit}`) === null) {
  console.log(
    base
      ? `There is no commit \`${base}\` to compare with.`
      : 'Could not tell where this branch starts: give the base, `check-tdd.mjs <base>`.',
  );
  process.exit(1);
}

const isTest = (file) => /\.(test|spec)\.[cm]?[jt]sx?$|(^|\/)test_[^/]+\.py$/.test(file);

function evidence(sha, trailers) {
  const red = trailers.match(/^Tdd-Red:\s*([0-9a-f]{7,40})\b/im)?.[1];
  if (!red)
    return /^Tdd-Red-Verified:\s*inline\b/im.test(trailers)
      ? { ok: true, says: 'test and change in one commit (`inline`: stated, not checked)' }
      : { ok: false, says: 'no red test. If the tier is smoke or exempt, say it here' };
  const onBranch =
    git('merge-base', '--is-ancestor', red, sha) !== null &&
    git('merge-base', '--is-ancestor', red, base) === null;
  if (!onBranch)
    return {
      ok: false,
      says: `\`${red}\` is not on this branch: after a rebase, name the new commit`,
    };
  const tests = git('show', '--format=', '--name-only', '--diff-filter=d', '-z', red)
    .split('\0')
    .filter(isTest);
  return tests.length > 0
    ? { ok: true, says: `red in \`${red}\`: ${tests.map((t) => `\`${t}\``).join(', ')}` }
    : { ok: false, says: `\`${red}\` touches no test` };
}

const changes = git('log', '--reverse', '--format=%H%x00%s%x00%b%x01', `${base}..HEAD`)
  .split('\x01')
  .map((c) => c.trim().split('\0'))
  .filter(([, subject]) => /^(feat|fix)(\([^)]*\))?!?:/.test(subject ?? ''))
  .map(([sha, subject, trailers]) => ({ subject, ...evidence(sha, trailers ?? '') }));

if (changes.length === 0) console.log('No feat or fix commit on this branch: no red test needed.');
for (const { subject, says } of changes) console.log(`- ${subject}: ${says}`);
process.exitCode = changes.every((c) => c.ok) ? 0 : 1;
