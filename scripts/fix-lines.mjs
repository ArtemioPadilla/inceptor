#!/usr/bin/env node
/**
 * The three lines of each fix on this branch, from the bodies of its commits (#500).
 * centinela reads it, and `npm run ship` puts them in the pull request.
 *
 *   node scripts/fix-lines.mjs [<base>]    exit 0: they are there, or nothing is
 *                                          fixed; 1: a line is missing
 */
import { execFileSync } from 'node:child_process';
import { bugLines, KEYS } from './lib/bug-lines.mjs';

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

function check() {
  const base =
    process.argv[2] ??
    git('merge-base', 'HEAD', 'origin/main') ??
    git('merge-base', 'HEAD', 'main');
  if (!base || git('rev-parse', '--verify', `${base}^{commit}`) === null)
    return [
      1,
      base
        ? `There is no commit \`${base}\` to compare with.`
        : 'Could not tell where this branch starts: give the base, `fix-lines.mjs <base>`.',
    ];
  const commits = git('log', '--reverse', '--format=%s%x00%b%x01', `${base}..HEAD`)
    .split('\x01')
    .map((c) => c.trim().split('\0'));
  const fixes = commits.map(([subject]) => subject).filter((s) => /^fix(\([^)]*\))?!?:/.test(s));
  if (fixes.length === 0) return [0, 'No fix commit on this branch: no lines needed.'];

  const found = bugLines(commits.map(([, body]) => body ?? '').join('\n'));
  const [introduced, caught, prevented] = found;
  // Two issues are two bugs at least; two commits of one issue can be one.
  const issues = new Set(fixes.map((s) => s.match(/\(#(\d+)\)/)?.[1]).filter(Boolean));
  const sets = Math.max(1, issues.size, ...found.map((f) => f.length));
  const missing = KEYS.filter((_, i) => found[i].length < sets);
  if (missing.length > 0)
    return [
      1,
      [
        'A fix says three things in the body of a commit, one set for each bug:',
        ...KEYS.map((k) => `  ${k}: …`),
        `Missing: ${missing.join(', ')}.`,
      ].join('\n'),
    ];
  if (introduced.some((a) => /^unknown\W*$/i.test(a)))
    return [1, `\`${KEYS[0]}: unknown\` also says what was tried. Nothing is guessed.`];
  return [
    0,
    introduced
      .map((_, n) =>
        [introduced, caught, prevented].map((f, i) => `${KEYS[i]}: ${f[n]}`).join('\n'),
      )
      .join('\n\n'),
  ];
}

const [code, says] = check();
console.log(says);
process.exitCode = code;
