#!/usr/bin/env node
/**
 * Does each "must" of an issue have a test of how it breaks (#567)? The musts come from the
 * issue and the lines from forja's report, under "How each must breaks", in one of three ways:
 *
 *   1. <how it breaks> — `src/a.test.ts` "the name of the test"
 *   2. <how it breaks> — not tested here: <what it takes>
 *   3. Cannot break: <why>
 *
 *   node scripts/break-lines.mjs <issue> [--report <file>] [--issue <file>]
 *
 * exit 0: every must has its line, and every test they name exists and is not turned off
 *      1: a gap, or a report that cannot be read
 *      2: an issue that cannot be read or has no criteria, so there was nothing to compare
 *
 * It looks for a test by its file and its name. Whether the test tries what the line says,
 * and whether a must without one had to have it, is for whoever reviews the work.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isAbsolute, normalize } from 'node:path';

/** Loaded by the first test file that has to be read: it takes most of the time. */
let ts;

const HEADING = 'How each must breaks';
const FORMAT = [
  '  1. <how it breaks> — `src/a.test.ts` "the name of the test"',
  '  2. <how it breaks> — not tested here: <what it takes>',
  '  3. Cannot break: <why>',
].join('\n');
const ONE_EACH =
  'names more than one test, or says something after the name: write one test in each line, the next one in another line with the same number';

/** An issue is text from outside and this goes to a terminal: one line, no control characters. */
const short = (text, max = 90) => {
  const line = text
    .replace(/\s+/g, ' ')
    .replace(/\p{Cc}/gu, '')
    .trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
};
const isPlaceholder = (text) => /^<[^>]*>$/.test(text);
/** Without comments or Windows endings, and with a title in bold as the heading it stands for. */
const clean = (text) =>
  text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/^\*\*([^*\n]+)\*\*:?[ \t]*$/gm, '###### $1');
const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** The lines under every heading that matches, or null when there is none. */
function under(lines, heading) {
  const inside = new Set();
  let size = 0;
  let found = false;
  for (const line of lines.keys()) {
    const [, marks, title] = lines[line].match(/^(#+)\s+(.*)$/) ?? [];
    if (marks && heading.test(title)) {
      found = true;
      size = marks.length;
    } else if (marks && marks.length <= size) size = 0;
    else if (size > 0) inside.add(line);
  }
  return found ? inside : null;
}

/** The issue says something that this script cannot read. */
class Unreadable extends Error {}

/** The criteria of an issue: `{ n, text, must }`. One without "(if it fits)" is a must. */
export function criteria(body) {
  const lines = clean(body)
    .replace(/^```[\s\S]*?^```/gm, '')
    .split('\n');
  const steps = under(lines, /^how to check it\b/i);
  const inside = under(lines, /\bcriteria\b/i) ?? steps;
  let last = 0;
  let seen = 0;
  const add = (mark, said) => {
    // As Markdown shows them: `1. 1. 1.` is one, two, three.
    last = Number(mark) > last ? Number(mark) : last + 1;
    const must = !/^[*_]*\(if it fits\)/i.test(said);
    const text = said.replace(/^[*_]*\((must|if it fits)\)[*_]*:?/i, '').trim();
    return text ? [{ n: last, must, text }] : [];
  };
  const found = lines.flatMap((line, i) => {
    const [, indent, dot, box, bold, said] = line.match(
      /^(\s*)(?:(?:[-*+]|(\d+)[.)])\s+)?(\[.\]\s+)?(?:\*\*(\d+)[.)]?\*\*[.):]?\s+)?(.*)$/,
    );
    // One marked as a must counts wherever it is, so that none is lost for how it is written.
    const marked = /^[*_]*\((must|if it fits)\)/i.test(said);
    const listed = indent.length < 3 && (dot || bold || box) && (inside?.has(i) ?? box);
    if (marked) seen += 1;
    return marked || listed ? add(dot ?? bold, said) : [];
  });
  // What it cannot read is said, and never left out: a gap would pass without a word.
  const marks =
    lines
      .join('\n')
      .replace(/`[^`\n]*`/g, '')
      .match(/\((must|if it fits)\)/gi) ?? [];
  if (marks.length > seen)
    throw new Unreadable(
      `the issue has "(must)" or "(if it fits)" ${marks.length} times and ${seen} of them could be read. Write each criterion as \`2. (must) …\`, in a line of its own`,
    );
  // A small issue can say how to check it in a sentence: that is its one criterion.
  const sentence = [...(inside === steps ? (steps ?? []) : [])].map((i) => lines[i]).join(' ');
  return found.length > 0 || !sentence.trim() ? found : add('1', sentence);
}

const QUOTES = { '"': '"', '“': '”', "'": "'", '‘': '’', '`': '`', '«': '»' };
const NOT_PATH = '\\s`\'"“”‘’«»()<>|';
const TEST_FILE = new RegExp(
  `[^${NOT_PATH}]+?\\.(?:test|spec)\\.[cm]?[jt]sx?(?!\\w)|(?:[^${NOT_PATH}]*/)?(?:test_\\w+|\\w+_test)\\.py(?!\\w)`,
  'u',
);
const PAUSE = /^[\s`*_:,.()[\]→–—-]+|[\s`*_:,.([→–—-]+$/gu;
const answer = (text) => {
  const said = text.replace(PAUSE, '');
  return isPlaceholder(said) ? '' : said;
};

/**
 * What a line says of its must: `{ cannot }` and why, `{ how, takes }` when nobody tries it
 * here, or `{ how, file, names }`. A name can have quotes inside, so `names` has each way to
 * read it, with what the line says after it.
 */
function readLine(said) {
  const file = said.match(TEST_FILE);
  const [, why] = said.match(/^\W*(?:(?:it|this|that) )?(?:can ?not|can['’]t) break\b(.*)$/i) ?? [];
  if (why !== undefined && (!file || /^[*_]*\s*[:.,–—-]/u.test(why)))
    return { cannot: answer(why) };
  const [, before, takes] = said.match(/^(.*?)\bnot tested here\b(.*)$/i) ?? [];
  if (takes !== undefined && !TEST_FILE.test(before))
    return { how: answer(before), takes: answer(takes) };
  if (!file) return { how: answer(said) };

  const after = said
    .slice(file.index + file[0].length)
    .replace(/^(:\d+)+/, '')
    .replace(/^[\s`:,→›>–—()*-]+(?=\S)/u, (gap) => (gap.length > 1 && gap.endsWith('`') ? '`' : ''))
    .trim();
  const close = QUOTES[after[0]];
  const names = [];
  for (let at = after.length; close && (at = after.lastIndexOf(close, at - 1)) > 0;)
    names.push({ name: flat(after.slice(1, at)), rest: after.slice(at + 1) });
  if (names.length === 0) names.push({ name: flat(after).replace(/[.`*)\s]+$/, ''), rest: '' });
  return {
    how: answer(said.slice(0, file.index)),
    file: file[0],
    names: names.filter(({ name }) => name),
  };
}

/** The lines of a report: those of a must, by its number, and those that name none. */
function readReport(lines) {
  const items = [];
  for (const line of lines) {
    const mark = /^ {0,3}(?:[-*+]\s|\*{0,2}\d+[.)]?\*{0,2}[.):]?\s)/.test(line);
    const detail = items.length > 0 && /^\s{2,}(?!\d+[.)]\s)\S/.test(line);
    const goesOn = items.length > 0 && items.at(-1).open && !mark;
    if (line.trim() === '') {
      if (items.length > 0) items.at(-1).open = false;
    } else if (detail || goesOn) items.at(-1).text += ` ${line.trim()}`;
    // Anything else is prose, unless it names a test: then it is a line, and it is read.
    else if (mark || TEST_FILE.test(line)) items.push({ text: line.trim(), open: true });
  }
  return items.map(({ text }) => {
    const [, n, said] =
      text.match(
        /^(?:[-*+]\s+)?(?:\[.\]\s*)?[*_]*(?:(?:must|criterion)\s+)?#?(\d+)[*_]*\s*[.):–—-][*_]*(?:\s+(.*))?$/iu,
      ) ?? [];
    return n ? { n: Number(n), said: said ?? '' } : { n: null, said: text };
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

/** Turned off without `.skip`: an option, a condition that is always so, or nothing inside. */
function isOff(call, group) {
  if (/\.skipIf\(\s*true\s*\)|\.runIf\(\s*false\s*\)/.test(call.expression.getText())) return true;
  const options = call.arguments.filter(ts.isObjectLiteralExpression).flatMap((o) => o.properties);
  const off = options.some((p) => /^['"]?(?:skip|todo)['"]?\s*:\s*true$/.test(p.getText()));
  return off || (!group && call.arguments.length === 1);
}

/** The tests of a file: `{ path, runs }`, where the path is its groups and its own title. */
function testsOf(file) {
  const code = readFileSync(file, 'utf8');
  if (file.endsWith('.py')) {
    const names = code.matchAll(/^[ \t]*(?:async )?def (test\w*)\s*\(/gm);
    return [...names].map(({ 1: name, index }) => ({
      path: [{ title: [name], raw: name }],
      // Its marks are right above it, and one can take several lines.
      runs: !/@(?:pytest\.mark\.|unittest\.)skip\b/.test(
        code
          .slice(0, index)
          .split(/\n\s*\n/)
          .at(-1),
      ),
    }));
  }
  ts ??= createRequire(import.meta.url)('typescript');
  const kind = /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, kind);
  const tests = [];
  /** The strings and numbers inside a piece of code, except the names of what it imports. */
  const valuesIn = (node, found = new Set()) => {
    if (ts.isImportDeclaration(node)) return found;
    if (ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) found.add(node.text);
    if (/^(true|false|null|undefined)$/.test(node.getText())) found.add(node.getText());
    ts.forEachChild(node, (child) => void valuesIn(child, found));
    return found;
  };
  let all;
  const everything = () => (all ??= valuesIn(source));
  /** What can fill a title: its own table, or the file when the table comes from elsewhere. */
  const fillers = (call) => {
    const table = ts.isCallExpression(call.expression) ? call.expression.arguments[0] : null;
    return table && ts.isArrayLiteralExpression(table) && table.elements.every(isWritten)
      ? valuesIn(table)
      : everything();
  };
  const visit = (node, runs, groups) => {
    const name = ts.isCallExpression(node) ? parts(node.expression) : null;
    const [root, ...rest] = name ?? [];
    const group = root === 'describe' || (root === 'test' && rest[0] === 'describe');
    const extras = rest.filter((p) => p !== 'describe');
    const known = extras.every((p) => RUNS.has(p) || SKIPS.has(p));
    const first = (group || root === 'it' || root === 'test') && known && node.arguments[0];
    // A group can be named by a constant; its tests still have to be found by their own name.
    const title = first ? (pieces(first) ?? (group ? [null] : null)) : null;
    if (!title) {
      ts.forEachChild(node, (child) => visit(child, runs, groups));
      return;
    }
    const goes = runs && !extras.some((p) => SKIPS.has(p)) && !isOff(node, group);
    const filled = extras.some((p) => p === 'each' || p === 'for');
    const path = [
      ...groups,
      {
        title: filled ? title.flatMap((p) => (p === null ? [null] : fill(p))) : title,
        raw: pieces(first) ? title.map((p) => p ?? '${}').join('') : first.getText(),
        values: title.includes(null) || !filled ? everything : () => fillers(node),
      },
    ];
    if (!group) tests.push({ path, runs: goes });
    node.arguments.slice(1).forEach((child) => visit(child, goes, group ? path : groups));
  };
  visit(source, true, []);
  return tests;
}

/** Whether a value is written there, with no name of something defined in another place. */
function isWritten(node) {
  if (ts.isIdentifier(node)) return node.text === 'undefined';
  if (ts.isPropertyAssignment(node)) return isWritten(node.initializer);
  if (ts.isArrayLiteralExpression(node)) return node.elements.every(isWritten);
  if (ts.isObjectLiteralExpression(node)) return node.properties.every(isWritten);
  return ts.isLiteralExpression(node) || /^(true|false|null|-?\d.*)$/.test(node.getText());
}

/** `it.each` fills `%s` and `$name`; `%%` is a plain one. */
function fill(text) {
  return text
    .split(/(%[sdifjoOc#$%]|\$[A-Za-z_][\w.]*)/)
    .map((p, i) => (i % 2 === 0 ? p : p === '%%' ? '%' : null));
}

const flat = (text) => text.replace(/\s+/g, ' ').trim();
const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');

/** Whether a title is this text, as it is written or with values that can fill it. */
function isTitle({ title, raw, values }, said) {
  // Copied with the marks of its string, as in `it\\'s`, or with other names inside `${}`.
  const name = said.replace(/\\(["'`/])/g, '$1');
  const same = (text) => flat(raw) === flat(text);
  if (same(said) || same(name) || same(name.replace(/\$\{[^}]*\}/g, '${}'))) return true;
  const blanks = title.filter((p) => p === null).length;
  // Each blank multiplies the ways to try: with many, only the name as it is written.
  if (blanks === 0 || blanks > 6) return false;
  const found = name.match(
    new RegExp(`^${title.map((p) => (p === null ? '(.*?)' : literal(p))).join('')}$`, 'su'),
  );
  return Boolean(found) && found.slice(1).every((value) => values().has(value));
}

/** Whether a test has this name, alone or after its groups: "notes > says that there are none". */
function hasName(path, name) {
  const [first, ...rest] = path;
  if (rest.length === 0) return isTitle(first, name);
  if (hasName(rest, name)) return true;
  return [...name.matchAll(/ [>›] /g)].some(
    (m) => isTitle(first, name.slice(0, m.index)) && hasWhole(rest, name.slice(m.index + 3)),
  );
}
/** The same, with every group of the path in the name. */
function hasWhole([first, ...rest], name) {
  if (rest.length === 0) return isTitle(first, name);
  return [...name.matchAll(/ [>›] /g)].some(
    (m) => isTitle(first, name.slice(0, m.index)) && hasWhole(rest, name.slice(m.index + 3)),
  );
}

/** What is wrong with the test that a line names, or null. */
function lookFor({ file, names }) {
  if (isAbsolute(file) || normalize(file).startsWith('..'))
    return `\`${file}\` is outside this project`;
  if (!isFile(file))
    return names.some(({ name, rest }) => TEST_FILE.test(name + rest))
      ? ONE_EACH
      : `there is no file \`${file}\`: write its path from the root of the project`;
  if (names.length === 0) return `names \`${file}\` and no test by its name`;
  const tests = testsOf(file);
  let off = null;
  for (const { name, rest } of names) {
    const same = tests.filter((t) => hasName(t.path, name));
    if (same.length === 0) continue;
    // A remark in parentheses can follow the name, as in "(simulation)", and nothing else.
    if (/[^\s.,;*_`)]/.test(rest.replace(/\([^()"“`«]*\)/, ''))) return ONE_EACH;
    if (same.some((t) => t.runs)) return null;
    off ??= name;
  }
  if (off) return `"${short(off)}" does not run: it is turned off in \`${file}\``;
  const { name, rest } = names.at(-1);
  if (TEST_FILE.test(name) || TEST_FILE.test(rest)) return ONE_EACH;
  const built = tests.some((t) => t.path.some((p) => p.title.includes(null)))
    ? '. The code builds some names there: write this one as the file does'
    : '';
  return `there is no test "${short(names[0].name)}" in \`${file}\`${built}`;
}

function readIssue(n, file) {
  if (file !== undefined)
    return isFile(file)
      ? { body: readFileSync(file, 'utf8') }
      : { error: `There is no file \`${file}\` to read the issue from.` };
  try {
    const body = execFileSync(
      'gh',
      ['api', `repos/{owner}/{repo}/issues/${n}`, '--jq', '.body // ""'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    return { body };
  } catch (e) {
    return {
      error: `Could not read issue #${n} (${short(String(e.stderr || e.message))}).\nSave its text in a file and add \`--issue <file>\`.`,
    };
  }
}

/** The lines of forja's report about this issue, or what is wrong with it. */
function readForja(n, given) {
  let path = given;
  try {
    path ??= execFileSync('git', ['rev-parse', '--git-path', 'forja-report.md'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return { error: 'This is not a git repository: say where the report is, `--report <file>`.' };
  }
  if (!isFile(path)) return { error: `There is no report in \`${path}\`.` };
  const text = clean(readFileSync(path, 'utf8'));
  if (text.trim() === '') return { error: `The report in \`${path}\` is empty.` };
  const [, about] = text.match(/^#+\s.*\bissue\s*#?(\d+)/im) ?? [];
  if (!about) return { error: `The report in \`${path}\` does not say of which issue it is.` };
  if (Number(about) !== Number(n))
    return { error: `The report in \`${path}\` is of issue #${about}, not of #${n}.` };
  const lines = text.split('\n');
  const inside = under(lines, new RegExp(`^${HEADING}\\b`, 'i'));
  return inside
    ? { said: readReport([...inside].map((i) => lines[i])) }
    : { error: `The report has no "## ${HEADING}", with a line for each must:\n${FORMAT}` };
}

/** One line against the criteria: `{ gap }`, `{ apart }` for what nobody tries here, or `{ good }`. */
function judge({ n, said }, all, issue) {
  if (n === null) return { gap: `A line without the number of its must: "${short(said)}"` };
  if (!all.some((c) => c.n === n))
    return { gap: `${n}: no criterion of #${issue} has this number: "${short(said)}"` };
  const { how, cannot, takes, ...test } = readLine(said);
  if (cannot === '') return { gap: `${n}: says that it cannot break, and not why` };
  if (cannot) return { good: `${n}. Cannot break: ${short(cannot)}` };
  if (!how) return { gap: `${n}: does not say how it breaks` };
  if (takes === '') return { gap: `${n}: is not tested here, and does not say what it takes` };
  if (takes) return { apart: `${n}. ${short(how)}: ${short(takes)}` };
  if (!test.file) return { gap: `${n}: names no test: "${short(how)}"` };
  const wrong = lookFor(test);
  return wrong
    ? { gap: `${n}: ${wrong}` }
    : { good: `${n}. ${short(how)} — \`${test.file}\` "${short(test.names[0].name)}"` };
}

function check(args) {
  const option = (name) => (args.includes(name) ? (args[args.indexOf(name) + 1] ?? '') : undefined);
  const n = args[0]?.replace(/^#/, '');
  if (!/^\d+$/.test(n ?? ''))
    return [2, 'Say which issue: `break-lines.mjs <number> [--report <file>] [--issue <file>]`.'];

  const issue = readIssue(n, option('--issue'));
  if (issue.error) return [2, issue.error];
  const all = criteria(issue.body);
  if (all.length === 0)
    return [2, `Issue #${n} has no criteria: there is nothing to compare with.`];
  const report = readForja(n, option('--report'));
  if (report.error) return [1, report.error];

  const judged = report.said.map((line) => judge(line, all, n));
  const missing = all
    .filter((c) => c.must && !report.said.some((l) => l.n === c.n))
    .map((c) => `${c.n}: has no line: "${short(c.text)}"`);
  const gaps = [...judged.flatMap((j) => j.gap ?? []), ...missing];
  if (gaps.length > 0)
    return [
      1,
      [
        `Musts of #${n} without a test of how they break:`,
        ...gaps.map((g) => `- ${g}`),
        '',
        'Each must has a line, in one of these three ways:',
        FORMAT,
      ].join('\n'),
    ];
  const good = judged.flatMap((j) => j.good ?? []);
  const apart = judged.flatMap((j) => j.apart ?? []);
  if (apart.length > 0) good.push('', 'Not tested here, so somebody has to look:', ...apart);
  return [0, good.join('\n').trim() || 'No must in this issue.'];
}

let result;
try {
  result = check(process.argv.slice(2));
} catch (e) {
  // Nothing was found out, so it is not a gap: whoever runs it hears why.
  result = [2, `Could not check: ${short(e.message, 400)}.`];
}
const [code, says] = result;
console.log(says);
process.exitCode = code;
