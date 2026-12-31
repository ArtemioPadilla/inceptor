#!/usr/bin/env node
/**
 * Does each "must" of an issue have a test of how it breaks (#567)? The musts come from the
 * issue and the lines from forja's report, under "How each must breaks":
 *
 *   1. <how it breaks> — `src/a.test.ts` "the name of the test"
 *   2. Cannot break: <why>
 *
 *   node scripts/break-lines.mjs <issue> [--report <file>] [--issue <file>]
 *
 * exit 0: every must has a line, and every test it names exists and runs
 *      1: a gap, or a report that cannot be read
 *      2: an issue that cannot be read or has no criteria, so there was nothing to compare
 *
 * It looks for the test by its file and its name. Whether that test tries what the line says
 * is for whoever reviews it.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, normalize } from 'node:path';
import ts from 'typescript';

const HEADING = 'How each must breaks';
const FORMAT = `  1. <how it breaks> — \`src/a.test.ts\` "the name of the test"\n  2. Cannot break: <why>`;

/** An issue is text from outside and this goes to a terminal: one line, no control characters. */
const short = (text, max = 90) => {
  const line = text
    .replace(/\s+/g, ' ')
    .replace(/\p{Cc}/gu, '')
    .trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
};
const uncommented = (text) => text.replace(/<!--[\s\S]*?-->/g, '').replace(/\r\n?/g, '\n');
const isPlaceholder = (text) => /^<[^>]*>$/.test(text);

/** The lines under the first heading that matches, up to the next one of its size or bigger. */
function section(text, heading) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^#+\s/.test(l) && heading.test(l.replace(/^#+\s+/, '')));
  if (start < 0) return null;
  const size = lines[start].match(/^#+/)[0].length;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => (l.match(/^(#+)\s/)?.[1].length ?? Infinity) <= size);
  return rest.slice(0, end < 0 ? undefined : end);
}

/** The criteria of an issue: `{ n, text, must }`. One without "(if it fits)" is a must. */
export function criteria(body) {
  const text = uncommented(body).replace(/^```[\s\S]*?^```/gm, '');
  const steps = section(text, /^how to check it\b/i);
  const lines = section(text, /^(acceptance )?criteria\b/i) ?? steps ?? text.split('\n');
  const items = (pattern) => lines.map((l) => l.match(pattern)).filter(Boolean);
  const numbered = lines === steps || lines.length < text.split('\n').length;
  let found = numbered ? items(/^ {0,2}(\d+)[.)]\s+(.*)$/) : [];
  if (found.length === 0) found = items(/^ {0,2}([-*+])\s+\[.\]\s+(.*)$/);
  // A small issue can say how to check it in a sentence: that is its one criterion.
  if (found.length === 0 && lines === steps && steps.join('').trim())
    found = [[null, '1', steps.join(' ')]];
  let last = 0;
  return found
    .map(([, mark, said]) => {
      // As Markdown shows them: `1. 1. 1.` is one, two, three.
      last = Number(mark) > last ? Number(mark) : last + 1;
      const must = !/^[*_]*\(if it fits\)/i.test(said);
      return {
        n: last,
        must,
        text: said.replace(/^[*_]*\((must|if it fits)\)[*_]*:?/i, '').trim(),
      };
    })
    .filter((c) => c.text !== '');
}

const QUOTES = { '"': '"', '“': '”', "'": "'", '‘': '’', '`': '`', '«': '»' };
const Q = '`\'"“”‘’«»';
const TEST_FILE = new RegExp(
  `[^\\s${Q}(<][^\\s${Q}]*?\\.(?:test|spec)\\.[cm]?[jt]sx?(?!\\w)|(?:[^\\s${Q}(<]*/)?(?:test_\\w+|\\w+_test)\\.py(?!\\w)`,
  'gu',
);
const PAUSE = /^[\s`*_:,.–—-]+|[\s`*_:,.–—-]+$/gu;

/** What a line says of one must: how it breaks and the test, or why it cannot. */
function readLine(said) {
  const files = [...said.matchAll(TEST_FILE)].map((m) => ({
    file: m[0],
    before: said.slice(0, m.index),
    after: said.slice(m.index + m[0].length).replace(/^`/, ''),
  }));
  const quoted = new RegExp(`^[\\s:,›>–—-]*[${Q}]`, 'u');
  const at = files.find((f) => quoted.test(f.after)) ?? files.at(-1);
  if (!at) {
    const [, why] = said.match(/^\W*(?:it )?(?:cannot|can['’]t) break\b(.*)$/i) ?? [];
    return { cannot: why?.replace(PAUSE, ''), how: said.replace(PAUSE, '') };
  }
  const name = at.after.replace(/^[\s:,›>–—-]+/u, '').trim();
  const close = QUOTES[name[0]];
  const names = close
    ? // A name can have quotes inside, and a line can go on after it.
      [name.slice(1, name.lastIndexOf(close)), name.slice(1, name.indexOf(close, 1))]
    : [name.replace(/[.`\s]+$/, '')];
  return {
    how: at.before.replace(PAUSE, ''),
    file: at.file,
    names: [...new Set(names.map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean))],
  };
}

/** The lines of a report: those of a must, by its number, and those that name none. */
function readReport(lines) {
  const items = [];
  let open = false;
  for (const line of lines) {
    const [, mark, said] = line.match(/^( {0,3}(?:[-*+]|\d+[.)])\s+)(.*)$/) ?? [];
    if (mark) items.push(line.trim());
    else if (open && line.trim()) items[items.length - 1] += ` ${line.trim()}`;
    open = Boolean(said ?? (open && line.trim()));
  }
  return items.map((item) => {
    const [, n, said] =
      item.match(
        /^(?:[-*+]\s+)?(?:\[.\]\s*)?[*_]*(?:(?:must|criterion)\s+)?#?(\d+)[*_]*\s*[.):–—-][*_]*(?:\s+(.*))?$/iu,
      ) ?? [];
    return n ? { n: Number(n), said: said ?? '' } : { n: null, said: item };
  });
}

const RUNS = new Set('only concurrent sequential fails fail each for skipIf runIf'.split(' '));
const SKIPS = new Set(['skip', 'todo', 'fixme']);

/** `it.each(…)` is `['it', 'each']`; anything that is not a name with its parts is null. */
function parts(node) {
  if (ts.isIdentifier(node)) return [node.text];
  if (ts.isPropertyAccessExpression(node)) {
    const before = parts(node.expression);
    return before && [...before, node.name.text];
  }
  if (ts.isCallExpression(node)) return parts(node.expression);
  if (ts.isTaggedTemplateExpression(node)) return parts(node.tag);
  return null;
}

/** The pieces of a title, with null where only running the code would tell. */
function pieces(node) {
  if (ts.isStringLiteralLike(node)) return [node.text];
  if (ts.isTemplateExpression(node))
    return [node.head.text, ...node.templateSpans.flatMap((s) => [null, s.literal.text])];
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const [a, b] = [pieces(node.left), pieces(node.right)];
    return a || b ? [...(a ?? [null]), ...(b ?? [null])] : null;
  }
  return null;
}

/** The tests of a file: `{ title, runs }`, and the values their titles can be filled with. */
function testsOf(file) {
  const code = readFileSync(file, 'utf8');
  if (file.endsWith('.py')) {
    const names = code.matchAll(/^[ \t]*(?:async )?def (test\w*)\s*\(/gm);
    return {
      values: new Set(),
      tests: [...names].map((m) => ({ title: [m[1]], raw: m[1], runs: true })),
    };
  }
  const kind = /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, kind);
  const tests = [];
  const values = new Set();
  const visit = (node, runs) => {
    if (ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) values.add(node.text);
    if (['true', 'false', 'null', 'undefined'].includes(node.getText(source)))
      values.add(node.getText(source));
    const name = ts.isCallExpression(node) ? parts(node.expression) : null;
    const [root, ...rest] = name ?? [];
    const group = root === 'describe' || (root === 'test' && rest[0] === 'describe');
    const extras = rest.filter((p) => p !== 'describe');
    const known = extras.every((p) => RUNS.has(p) || SKIPS.has(p));
    const title =
      (group || root === 'it' || root === 'test') && known && node.arguments[0]
        ? pieces(node.arguments[0])
        : null;
    if (!title) {
      ts.forEachChild(node, (child) => visit(child, runs));
      return;
    }
    const goes = runs && !extras.some((p) => SKIPS.has(p));
    if (!group) {
      const filled = extras.some((p) => p === 'each' || p === 'for');
      tests.push({
        title: filled ? title.flatMap((p) => (p === null ? [null] : fill(p))) : title,
        raw: title.map((p) => p ?? '${}').join(''),
        runs: goes,
      });
    }
    // The title is not one of the values that can fill another.
    visit(node.expression, runs);
    node.arguments.slice(1).forEach((child) => visit(child, goes));
  };
  visit(source, true);
  return { tests, values };
}

/** `it.each` fills `%s` and `$name`; `%%` is a plain one. */
function fill(text) {
  return text
    .split(/(%[sdifjoOc#$%]|\$[A-Za-z_][\w.]*)/)
    .map((p, i) => (i % 2 === 0 ? p : p === '%%' ? '%' : null));
}

const flat = (text) => text.replace(/\s+/g, ' ').trim();
const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');

/** Whether a test has this name, as it is written or with values that its file has. */
function hasName({ title, raw }, name, values) {
  if (flat(raw) === flat(name.replace(/\$\{[^}]*\}/g, '${}'))) return true;
  if (!title.includes(null)) return false;
  const found = name.match(
    new RegExp(`^${title.map((p) => (p === null ? '(.*?)' : literal(p))).join('')}$`, 'su'),
  );
  return Boolean(found) && found.slice(1).every((value) => values.has(value));
}

/** What is wrong with the test that a line names, or null. */
function lookFor({ file, names }) {
  if (isAbsolute(file) || normalize(file).startsWith('..'))
    return `\`${file}\` is outside this project`;
  if (!existsSync(file))
    return `\`${file}\` does not exist: write its path from the root of the project`;
  if (names.length === 0) return `names \`${file}\` and no test by its name`;
  const { tests, values } = testsOf(file);
  // A reporter writes the groups first: "notes > says that there are none".
  const wanted = names.flatMap((n) => [n, n.split(/ [>›] /).at(-1)]);
  const same = tests.filter((t) => wanted.some((n) => hasName(t, n, values)));
  if (same.some((t) => t.runs)) return null;
  return same.length > 0
    ? `"${short(names[0])}" does not run: it is skipped in \`${file}\``
    : `there is no test "${short(names[0])}" in \`${file}\``;
}

function readIssue(n, file) {
  if (file !== undefined) {
    if (!existsSync(file)) return { error: `There is no \`${file}\` to read the issue from.` };
    return { body: readFileSync(file, 'utf8') };
  }
  try {
    return {
      body: execFileSync('gh', ['api', `repos/{owner}/{repo}/issues/${n}`, '--jq', '.body // ""'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    };
  } catch (e) {
    return {
      error: `Could not read issue #${n} (${short(String(e.stderr || e.message))}).\nSave its text in a file and add \`--issue <file>\`.`,
    };
  }
}

function check(args) {
  const option = (name) => (args.includes(name) ? (args[args.indexOf(name) + 1] ?? '') : undefined);
  const n = args[0]?.replace(/^#/, '');
  if (!/^\d+$/.test(n ?? ''))
    return [2, 'Say which issue: `break-lines.mjs <number> [--report <file>] [--issue <file>]`.'];

  const { body, error } = readIssue(n, option('--issue'));
  if (error) return [2, error];
  const all = criteria(body);
  if (all.length === 0)
    return [2, `Issue #${n} has no criteria: there is nothing to compare with.`];

  const path =
    option('--report') ??
    execFileSync('git', ['rev-parse', '--git-path', 'forja-report.md'], {
      encoding: 'utf8',
    }).trim();
  if (!existsSync(path)) return [1, `There is no report in \`${path}\`.`];
  const text = uncommented(readFileSync(path, 'utf8'));
  if (text.trim() === '') return [1, `The report in \`${path}\` is empty.`];
  const [, about] = text.match(/^#+\s.*\bissue\s*#?(\d+)/im) ?? [];
  if (!about) return [1, `The report in \`${path}\` does not say of which issue it is.`];
  if (about !== n) return [1, `The report in \`${path}\` is of issue #${about}, not of #${n}.`];
  const lines = section(text, new RegExp(`^${HEADING}\\b`, 'i'));
  if (!lines)
    return [1, `The report has no "## ${HEADING}", with a line for each must:\n${FORMAT}`];

  const good = [];
  const gaps = [];
  const said = readReport(lines);
  for (const { n: must, said: line } of said) {
    const gap = (what) => gaps.push(`${must}: ${what}`);
    if (must === null) {
      gaps.push(`A line without the number of its must: "${short(line)}"`);
      continue;
    }
    if (!all.some((c) => c.n === must)) {
      gap(`no criterion of #${n} has this number: "${short(line)}"`);
      continue;
    }
    const { how, cannot, file, names } = readLine(line);
    if (cannot !== undefined) {
      if (cannot === '' || isPlaceholder(cannot)) gap('says that it cannot break, and not why');
      else good.push(`${must}. Cannot break: ${short(cannot)}`);
    } else if (how === '' || isPlaceholder(how)) gap('does not say how it breaks');
    else if (!file) gap(`names no test: "${short(how)}"`);
    else {
      const wrong = lookFor({ file, names });
      if (wrong) gap(wrong);
      else good.push(`${must}. ${short(how)} — \`${file}\` "${short(names[0])}"`);
    }
  }
  for (const c of all.filter((c) => c.must && !said.some((l) => l.n === c.n)))
    gaps.push(`${c.n}: has no line: "${short(c.text)}"`);
  if (gaps.length === 0) return [0, good.join('\n') || 'No must in this issue.'];
  return [
    1,
    [
      `Musts of #${n} without a test of how they break:`,
      ...gaps.map((g) => `- ${g}`),
      '',
      'Each must has a line, in one of these two ways:',
      FORMAT,
    ].join('\n'),
  ];
}

const [code, says] = check(process.argv.slice(2));
console.log(says);
process.exitCode = code;
