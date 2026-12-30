#!/usr/bin/env node
/**
 * What happens if this fails, and what else it touches (#499). Reads the paths of
 * a change against `.claude/risk-map.json` and prints the level, the least
 * evidence that is enough and what the change drags along.
 *
 *   node scripts/risk-map.mjs [--base <ref>]   the change since the base, with
 *                                              what is not committed yet
 *   node scripts/risk-map.mjs <file>…          these files, before they change
 *
 * A change with files of several levels takes the highest. A path that is not on
 * the map counts as the top level, and is named. Exit 1 and no level when the
 * change or the map cannot be read.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAP = '.claude/risk-map.json';

/** `**` crosses folders, `*` does not, `{a,b}` is one of them. */
export function matches(glob, file) {
  let braces = 0;
  const source = glob.replace(/\*\*\/|\*\*|\*|\{|\}|,|[.+?^$()|[\]\\]/g, (token) => {
    if (token === '**/') return '(?:.*/)?';
    if (token === '**') return '.*';
    if (token === '*') return '[^/]*';
    if (token === '{') return (braces++, '(?:');
    if (token === '}') return (braces--, ')');
    if (token === ',') return braces > 0 ? '|' : ',';
    return `\\${token}`;
  });
  return new RegExp(`^${source}$`).test(file);
}

export function assess(files, map) {
  const top = map.levels.length - 1;
  const seen = files.map((file) => {
    const rule = map.paths.find((r) => r.files.some((glob) => matches(glob, file)));
    return { file, rule, level: rule ? rule.level : top };
  });
  const level = Math.max(0, ...seen.map((s) => s.level));
  const drags = {};
  for (const name of seen.flatMap((s) => s.rule?.drags ?? [])) drags[name] = map.drags[name];
  return {
    level,
    name: map.levels[level].name,
    because: seen.filter((s) => s.level === level).map((s) => s.file),
    unmapped: seen.filter((s) => !s.rule).map((s) => s.file),
    // Each level adds to the one below; the check of level 0 is inside the one of level 1.
    evidence:
      level === 0
        ? map.levels[0].evidence
        : map.levels.slice(1, level + 1).flatMap((l) => l.evidence),
    drags,
    security: level === top ? map.security : [],
  };
}

function git(root, ...args) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 32 * 1024 * 1024,
  });
}
const tryGit = (root, ...args) => {
  try {
    return git(root, ...args).trim();
  } catch {
    return null;
  }
};

/** The files of the change, or the sentence that says why it could not be read. */
function changed(root, asked) {
  const base =
    asked ??
    tryGit(root, 'merge-base', 'HEAD', 'origin/main') ??
    tryGit(root, 'merge-base', 'HEAD', 'main');
  if (!base) return { error: 'Could not read the change: no base found. Give it with `--base`.' };
  if (tryGit(root, 'rev-parse', '--verify', `${base}^{commit}`) === null)
    return { error: `Could not read the change: there is no commit \`${base}\`.` };
  try {
    const list = [
      // Without renames, a file that moved counts where it was and where it is.
      git(root, 'diff', '--no-renames', '--name-only', '-z', base),
      git(root, 'ls-files', '--others', '--exclude-standard', '-z'),
    ];
    const files = [...new Set(list.join('').split('\0').filter(Boolean))];
    return files.length > 0
      ? { files }
      : { error: 'Nothing changed since the base, so there is no level to give.' };
  } catch {
    return { error: `Could not read the change since \`${base}\`.` };
  }
}

function report(result) {
  const list = (title, lines) => [`\n${title}`, ...lines.map((l) => `  - ${l}`)];
  return [
    `Level ${result.level}: ${result.name}`,
    ...list(
      'Because of',
      result.because.length > 10
        ? [...result.because.slice(0, 10), `and ${result.because.length - 10} more`]
        : result.because,
    ),
    ...(result.unmapped.length > 0
      ? list(`Not on the map, so counted as the top level. Add it to ${MAP}`, result.unmapped)
      : []),
    ...list('Evidence, at least', result.evidence),
    ...Object.entries(result.drags).flatMap(([name, lines]) => list(`Also touch (${name})`, lines)),
    ...(result.security.length > 0
      ? list('Security, answered in the pull request', result.security)
      : []),
  ].join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const at = args.indexOf('--base');
  const asked = at < 0 ? undefined : args.splice(at, 2)[1];
  const stop = (message) => {
    console.log(message);
    process.exitCode = 1;
  };
  const root = realpathSync(tryGit(process.cwd(), 'rev-parse', '--show-toplevel') ?? process.cwd());
  let map;
  try {
    map = JSON.parse(readFileSync(join(root, MAP), 'utf8'));
  } catch {
    return stop(`Could not read ${MAP}, so there is no level.`);
  }
  const { files, error } =
    args.length > 0
      ? {
          files: args.map((f) =>
            relative(root, resolve(realpathSync(process.cwd()), f))
              .split(sep)
              .join('/'),
          ),
        }
      : changed(root, asked);
  if (error) return stop(error);
  console.log(report(assess(files, map)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
