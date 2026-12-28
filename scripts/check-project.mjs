#!/usr/bin/env node
/**
 * The steps of .claude/checklists/new-project.md, and which of them this
 * project has done (#470). A step a script can see is not a box to tick by
 * hand: `npm run doctor` prints this, and says which steps only a person can
 * confirm. It changes nothing and never fails.
 *
 *   node scripts/check-project.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const STEPS = [
  'Put a limit on CI minutes',
  'Give it its own name and address',
  'Choose a licence',
  'Create the labels',
  'Protect `main`',
  'Decide how it looks',
  'Publish it and open it',
];
export const LICENCE_FILE = 'LICENSE';
const MOST_LINES = 12;

const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');

/** `file:line  text` for each line of these files that matches. */
function find(root, files, pattern) {
  return files.flatMap((file) =>
    read(join(root, file))
      .split('\n')
      .flatMap((line, n) => (pattern.test(line) ? `${file}:${n + 1}  ${line.trim()}` : [])),
  );
}

function filesUnder(root, folder) {
  if (!existsSync(join(root, folder))) return [];
  return readdirSync(join(root, folder), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && /\.(astro|css|html|js|json|mdx?|mjs|tsx?|txt|svg)$/.test(e.name))
    .map((e) => join(e.parentPath, e.name).slice(root.length + 1));
}

function nameAndAddress(root, origin) {
  const left = [];
  if (/"name":\s*"inceptor"/.test(read(join(root, 'package.json'))))
    left.push('package.json: the name is still "inceptor"');
  left.push(
    ...find(
      root,
      [
        'astro.config.mjs',
        'brand-kit.config.json',
        ...filesUnder(root, 'src'),
        ...filesUnder(root, 'public'),
      ],
      /TODO\(agent\)/,
    ),
    ...find(
      root,
      ['src/lib/site-meta.ts', 'site.config.mjs', 'public/robots.txt'],
      /artemiop\.com\/inceptor|ArtemioPadilla\/inceptor/,
    ),
  );
  if (!/[/:]ArtemioPadilla\//i.test(origin))
    left.push(
      ...find(root, ['src/lib/site-meta.ts', 'site.config.mjs'], /SITE_ORIGIN = .*artemiop\.com/),
    );
  if (/#10b981/i.test(read(join(root, 'public/favicon.svg'))))
    left.push("public/favicon.svg: the colour is still the template's green");
  return left.length > 0
    ? { state: 'left', lines: left }
    : { state: 'done', lines: ['no template value left'] };
}

function licence(root) {
  const text = read(join(root, LICENCE_FILE));
  if (!text)
    return { state: 'left', lines: ['there is no LICENSE file, so nobody may reuse the code'] };
  const saysMit = find(root, ['src/lib/site-meta.ts'], /license: 'MIT'/);
  return saysMit.length > 0 && !/\bMIT\b|Permission is hereby granted/.test(text)
    ? { state: 'left', lines: [`${saysMit[0]}, and LICENSE says something else`] }
    : { state: 'done', lines: ['LICENSE is there'] };
}

function looks(root) {
  const specs = filesUnder(root, 'docs/design').filter((f) => f.endsWith('.md'));
  if (!specs.some((f) => /^status: approved\b/m.test(read(join(root, f)))))
    return { state: 'left', lines: ['no approved spec in docs/design/: run the design round'] };
  const todo = find(root, ['DESIGN.md'], /TODO\(agent\)/);
  return todo.length > 0
    ? { state: 'left', lines: todo }
    : { state: 'done', lines: ['there is an approved spec'] };
}

function protection(ask) {
  const { ok, body } = ask('branches/main/protection');
  if (!ok) {
    const rules = ask('rules/branches/main');
    const has = (type) => Array.isArray(rules.body) && rules.body.some((r) => r.type === type);
    if (rules.ok && has('pull_request') && has('required_status_checks'))
      return { state: 'done', lines: ['a ruleset asks for a pull request and green checks'] };
    if (/upgrade to github/i.test(body?.message ?? ''))
      return {
        state: 'left',
        lines: [
          'your GitHub plan does not protect private repositories: only habit keeps anyone from pushing to main',
        ],
      };
    if (String(body?.status) === '404')
      return { state: 'left', lines: ['anyone can push to main: it has no rule'] };
    return {
      state: 'unknown',
      lines: ['could not ask GitHub (offline, signed out, or not an admin of the repository)'],
    };
  }
  const left = [];
  if (!body?.required_pull_request_reviews) left.push('a push to main needs no pull request');
  const checks = body?.required_status_checks;
  if (!checks?.contexts?.length && !checks?.checks?.length)
    left.push('a pull request can be merged with its checks in red');
  if (!body?.enforce_admins?.enabled)
    left.push('the rules skip admins, and agents work with your account');
  return left.length > 0
    ? { state: 'left', lines: left }
    : { state: 'done', lines: ['it asks for a pull request and green checks, admins too'] };
}

function published(ask) {
  const { ok, body } = ask('pages');
  return {
    state: 'yours',
    lines: [
      ok && body?.html_url
        ? `GitHub Pages is on: open ${body.html_url} and follow a few links`
        : 'nothing here says that it is on GitHub Pages: open the address where you publish it',
    ],
  };
}

/** The template itself, or somebody's fork of it, keeps its name and its look. */
function isTemplate(root, origin) {
  return (
    /"name":\s*"inceptor"/.test(read(join(root, 'package.json'))) &&
    (origin === '' || /[/:]inceptor(\.git)?\/?$/i.test(origin))
  );
}

/**
 * The labels are missing here on purpose: scripts/check-labels.mjs answers for
 * them, and prints the commands.
 */
export function checkProject({ root, ask, origin = '' }) {
  const template = isTemplate(root, origin);
  const step = (name, answer) => ({ step: name, ...answer });
  return [
    step('Put a limit on CI minutes', {
      state: 'yours',
      lines: ['only you can see it: GitHub, Billing, Budgets and alerts'],
    }),
    ...(template ? [] : [step('Give it its own name and address', nameAndAddress(root, origin))]),
    step('Choose a licence', licence(root)),
    step('Protect `main`', protection(ask)),
    ...(template ? [] : [step('Decide how it looks', looks(root))]),
    step('Publish it and open it', published(ask)),
  ];
}

function run(command, args) {
  try {
    const text = execFileSync(command, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 15_000,
    });
    return { ok: true, text };
  } catch (err) {
    return { ok: false, text: String(err.stdout ?? '') };
  }
}

function askGitHub(path) {
  const { ok, text } = run('gh', ['api', `repos/{owner}/{repo}/${path}`]);
  try {
    return { ok, body: JSON.parse(text) };
  } catch {
    return { ok: false, body: null };
  }
}

function main() {
  const marks = { done: '\x1b[32m✓\x1b[0m', left: '\x1b[33m!\x1b[0m', yours: '?', unknown: '?' };
  const steps = checkProject({
    root: process.cwd(),
    ask: askGitHub,
    origin: run('git', ['remote', 'get-url', 'origin']).text.trim(),
  });
  for (const { step, state, lines } of steps) {
    const more = lines.length - MOST_LINES;
    const shown = more > 0 ? [...lines.slice(0, MOST_LINES), `and ${more} more`] : lines;
    console.log(
      shown.length === 1
        ? `  ${marks[state]} ${step}: ${shown[0]}`
        : `  ${marks[state]} ${step}:\n${shown.map((l) => `      ${l}`).join('\n')}`,
    );
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
