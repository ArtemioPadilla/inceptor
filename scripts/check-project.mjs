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
  'Say what it is and who it is for',
  'Decide how it looks',
  'Publish it and open it',
];
export const LICENCE_FILE = 'LICENSE';
const PRODUCT = 'docs/PRODUCT.md';
/** What docs/PRODUCT.md must say. Its last section is the log of the interview. */
export const PRODUCT_SECTIONS = [
  'In one sentence',
  'How it is solved today',
  'Users',
  'Affected, though they do not use it',
  'Where it runs',
  'What it is not',
  'When to stop',
  'Words',
];
const MOST_LINES = 12;
const TEXT = /\.(astro|css|html|js|json|mdx?|mjs|py|tsx?|txt|svg|toml|ya?ml)$|^\.env\.example$/;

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
    .filter((e) => e.isFile() && !/node_modules/.test(e.parentPath) && TEXT.test(e.name))
    .map((e) => join(e.parentPath, e.name).slice(root.length + 1));
}

const notATest = (file) => !/\.(test|spec)\.|(^|\/)tests?\//.test(file);
/** The template's author, whose own projects may well carry the name. */
const AUTHOR = /ArtemioPadilla|artemiop\.com/i;
const byAuthor = (origin) => /[/:]ArtemioPadilla\//i.test(origin);

function nameAndAddress(root, origin) {
  const left = [];
  if (/"name":\s*"inceptor"/.test(read(join(root, 'package.json'))))
    left.push('package.json: the name is still "inceptor"');
  const identity = ['src/lib/site-meta.ts', 'site.config.mjs', 'public/robots.txt'];
  const files = [
    'astro.config.mjs',
    'brand-kit.config.json',
    '.env.example',
    ...['src', 'public', 'server', '.github'].flatMap((folder) => filesUnder(root, folder)),
  ].filter(notATest);
  left.push(
    ...find(root, ['astro.config.mjs'], /site: 'https:\/\/example\.com'/),
    ...find(root, files, /TODO\(agent\)(?!.*production origin)|\byour-org\//),
    ...find(
      root,
      identity,
      byAuthor(origin) ? /artemiop\.com\/inceptor|ArtemioPadilla\/inceptor/ : AUTHOR,
    ),
  );
  if (!byAuthor(origin)) {
    const named = files.filter(
      (f) => !identity.includes(f) && AUTHOR.test(read(join(root, f))),
    ).length;
    if (named > 0)
      left.push(
        `${named} more file(s) name the template's author: git grep -il "artemiop.com\\|ArtemioPadilla" -- src public server .github`,
      );
  }
  if (/#10b981/i.test(read(join(root, 'public/favicon.svg'))))
    left.push("public/favicon.svg: the colour is still the template's green");
  return left.length > 0
    ? { state: 'left', lines: left }
    : { state: 'done', lines: ['no template value left'] };
}

/** How to tell, in the text of a licence, the ones people name most. */
const LICENCES = [
  [/^MIT$/, /\bMIT\b|Permission is hereby granted, free of charge/],
  [/^Apache-/, /Apache License/i],
  [/^(A|L)?GPL-/, /GNU .*GENERAL PUBLIC LICENSE/i],
];

function licence(root, origin) {
  const file = [LICENCE_FILE, `${LICENCE_FILE}.md`, `${LICENCE_FILE}.txt`].find((f) =>
    existsSync(join(root, f)),
  );
  if (!file)
    return { state: 'left', lines: ['there is no licence file, so nobody may reuse the code'] };
  const text = read(join(root, file));
  if (!byAuthor(origin) && /Artemio Padilla/i.test(text))
    return { state: 'left', lines: [`${file} is the template's, with its author's name`] };
  const [says] = find(root, ['src/lib/site-meta.ts'], /\blicense:/);
  const id = says?.match(/\blicense:\s*['"]([^'"]+)/)?.[1] ?? '';
  const words = LICENCES.find(([name]) => name.test(id))?.[1];
  return words && !words.test(text)
    ? { state: 'left', lines: [`${file} is not the licence the site announces: ${says}`] }
    : { state: 'done', lines: [`${file} is there`] };
}

/** What nobody has said about the product yet: open, assumed, or erased. */
function product(root) {
  const page = read(join(root, PRODUCT));
  const run = 'run /product, ten questions with an answer to correct';
  if (page === '') return { state: 'left', lines: [`there is no ${PRODUCT}: ${run}`] };
  const body = Object.fromEntries(
    page.split(/^## /m).map((part) => {
      const [title, ...rest] = part.split('\n');
      return [title.trim(), rest.join('\n').trim()];
    }),
  );
  const pending = PRODUCT_SECTIONS.filter((title) => (body[title] ?? '').includes('(open)'));
  if (pending.length === PRODUCT_SECTIONS.length)
    return { state: 'left', lines: [`nobody has filled in ${PRODUCT}: ${run}`] };
  // What comes before the first section explains the marks, and the last one is a log.
  const lineOf = (pattern) => page.split('\n').findIndex((line) => pattern.test(line)) + 1;
  const [first, log] = [lineOf(/^## /), lineOf(/^## Interview/) || Infinity];
  const left = [
    ...PRODUCT_SECTIONS.filter((title) => !body[title]).map(
      (title) => `${PRODUCT}: nothing under "${title}"`,
    ),
    ...find(root, [PRODUCT], /\(open\)|\(assumed\b/).filter((found) => {
      const line = Number(found.slice(PRODUCT.length + 1).match(/^\d+/));
      return line > first && line < log;
    }),
  ];
  return left.length > 0
    ? { state: 'left', lines: left }
    : { state: 'done', lines: [`${PRODUCT} has nothing open or assumed`] };
}

function looks(root) {
  const specs = filesUnder(root, 'docs/design').filter((f) => f.endsWith('.md'));
  if (!specs.some((f) => /^status: approved\s*$/m.test(read(join(root, f)))))
    return { state: 'left', lines: ['no approved spec in docs/design/: run the design round'] };
  const todo = find(root, ['DESIGN.md'], /TODO\(agent\)/);
  return todo.length > 0
    ? { state: 'left', lines: todo }
    : { state: 'done', lines: ['there is an approved spec'] };
}

function protection(ask) {
  const classic = ask('branches/main/protection');
  const rules = ask('rules/branches/main');
  const rule = (type) => Array.isArray(rules.body) && rules.body.some((r) => r?.type === type);
  const old = classic.ok ? classic.body : null;

  const has = {
    pullRequest: Boolean(old?.required_pull_request_reviews) || rule('pull_request'),
    checks:
      Boolean(
        old?.required_status_checks?.contexts?.length ||
        old?.required_status_checks?.checks?.length,
      ) || rule('required_status_checks'),
    // A ruleset applies to admins too, unless somebody listed them as an exception.
    admins:
      Boolean(old?.enforce_admins?.enabled) ||
      (rule('pull_request') && rule('required_status_checks')),
    linear: Boolean(old?.required_linear_history?.enabled) || rule('required_linear_history'),
  };
  if (Object.values(has).every(Boolean))
    return { state: 'done', lines: ['it asks for a pull request and green checks, admins too'] };

  const message = String(classic.body?.message ?? '');
  if (!classic.ok && /upgrade to github/i.test(message))
    return {
      state: 'left',
      lines: [
        'your GitHub plan does not protect private repositories: only habit keeps anyone from pushing to main',
      ],
    };
  // Any other refusal can mean no rule, no branch yet, or no right to look.
  if (!classic.ok && !/branch not protected/i.test(message))
    return {
      state: 'unknown',
      lines: ['could not ask GitHub: signed out, offline, not an admin, or main is not there yet'],
    };
  if (!Object.values(has).some(Boolean))
    return { state: 'left', lines: ['anyone can push to main: it has no rule'] };
  return {
    state: 'left',
    lines: [
      !has.pullRequest && 'a push to main needs no pull request',
      !has.checks && 'a pull request can be merged with its checks in red',
      !has.admins && 'the rules skip admins, and agents work with your account',
      !has.linear && 'it takes merge commits, so its history is not one line for each change',
    ].filter(Boolean),
  };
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
    step('Choose a licence', licence(root, origin)),
    step('Protect `main`', protection(ask)),
    ...(template
      ? []
      : [
          step('Say what it is and who it is for', product(root)),
          step('Decide how it looks', looks(root)),
        ]),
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
