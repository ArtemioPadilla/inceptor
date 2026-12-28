#!/usr/bin/env node
/**
 * Puts the secret check in .git/hooks/pre-commit (#465). `npm install` runs it
 * through `prepare`, so it reaches people and agents without being remembered.
 *
 * It never replaces a hook that is already there, and never writes into a
 * folder set with core.hooksPath, which can be shared by every repo you have.
 * It never fails: `npm install` must not break because of it.
 *
 *   node scripts/install-hooks.mjs           install
 *   node scripts/install-hooks.mjs --check   only say whether commits are checked
 */
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const CALL = 'scripts/check-secrets.mjs';
const HOOK = `#!/bin/sh
# Installed by scripts/install-hooks.mjs. Delete this file to turn it off;
# npm run check still looks for secrets, and so does CI.
[ -f ${CALL} ] || exit 0
if ! command -v node >/dev/null 2>&1; then
  echo "Secrets not checked: node is not on this PATH. Run npm run check before you push." >&2
  exit 0
fi
exec node ${CALL}
`;
const git = (...args) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
};

const checkOnly = process.argv.includes('--check');
// Only in the root of a repository: from a subfolder, the hook would not find the script.
if (existsSync('.git')) {
  const custom = git('config', 'core.hooksPath');
  const file = join(custom || git('rev-parse', '--git-path', 'hooks'), 'pre-commit');
  const present = existsSync(file) ? readFileSync(file, 'utf8') : null;

  if (present?.includes(CALL)) console.log('Secret check: runs before every commit');
  else if (present !== null || custom) {
    console.log(`Secret check: off. ${file} is already yours; add this line to it: node ${CALL}`);
    if (checkOnly) process.exitCode = 1;
  } else if (checkOnly) {
    console.log('Secret check: off. Turn it on with: npm run prepare');
    process.exitCode = 1;
  } else {
    try {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, HOOK);
      chmodSync(file, 0o755);
      console.log('Secret check: runs before every commit');
    } catch (err) {
      console.log(`Secret check: could not install the hook (${err.code ?? err})`);
    }
  }
}
