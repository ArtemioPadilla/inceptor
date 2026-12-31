/**
 * Each "must" of an issue has a test of how it breaks (#567). forja writes the lines in its
 * report and `scripts/break-lines.mjs` looks for the test that each one names. The script runs
 * here for real, in a project of its own, with a fake `gh` that answers from a file.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');
const words = (path: string) => read(path).replace(/\s+/g, ' ');
const SCRIPT = resolve('scripts/break-lines.mjs');
const FORJA = '.claude/agents/forja.md';
const PROMETEO = '.claude/agents/prometeo.md';
const CENTINELA = '.claude/agents/centinela.md';

// Written in two halves, so that this file is not read as one with tests turned off.
const OFF = ['it', 'skip'].join('.');
const LATER = ['it', 'todo'].join('.');
const OFF_GROUP = ['describe', 'skip'].join('.');

let dir = '';
const put = (file: string, text: string) => {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), text);
};
/** Runs the script for issue 7, whose text `gh` gives, against a report in its usual place. */
const check = (issue: string | null, report: string | null, ...args: string[]) => {
  rmSync(join(dir, 'issue.txt'), { force: true });
  rmSync(join(dir, '.git/forja-report.md'), { force: true });
  if (issue !== null) put('issue.txt', issue);
  if (report !== null) put('.git/forja-report.md', report);
  const { status, stdout, stderr } = spawnSync(
    'node',
    [SCRIPT, ...(args.length > 0 ? args : ['7'])],
    {
      cwd: dir,
      encoding: 'utf8',
      timeout: 10_000,
      env: { ...process.env, PATH: join(dir, 'bin') + delimiter + process.env.PATH },
    },
  );
  return { status, stdout, stderr };
};
const report = (lines: string, issue = 7) =>
  `# Forja report — issue #${issue}\n\n## Commits\n\n- \`feat: a (#${issue})\`\n\n## How each must breaks\n\n${lines}\n\n## Test cases\n\n- limits: 0 and 1\n`;
const ISSUE = `### Problem

1. This is not a criterion.

### Criteria

1. (must) A sent note appears in the list.
2. (must) The list says when it is empty.
3. (if it fits) Notes print on one page.

### When it fails

1. Nor is this.
`;
const GOOD = [
  '1. Sent twice: the note appears once — `src/a.test.ts` "a double press sends one note"',
  '2. Empty: no note yet — `src/a.test.ts` "says that there are none"',
];

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'breaks-'));
  execFileSync('git', ['init', '-q', '-b', 'main', dir]);
  put(
    'bin/gh',
    '#!/bin/sh\n[ -f issue.txt ] || { echo "HTTP 404: Not Found" >&2; exit 1; }\ncat issue.txt\n',
  );
  chmodSync(join(dir, 'bin/gh'), 0o755);
  put(
    'src/a.test.ts',
    `import { it, test, describe } from 'vitest';
describe('drafts', () => { it('is kept in its group', () => {}); });
const PAGE = 'docs/a.md';
describe(PAGE, () => { it('fits on a page', () => {}); });
describe('notes', () => {
  it('a double press sends one note', () => {});
  test("says that there are none", () => {});
  it('it\\'s kept when the "Send" button fails', async () => {});
  it.each([
    ['only spaces', '  '],
    ['a file)', 'x'],
  ])('refuses %s as a note', () => {});
  it.each([{ size: 'tiny' }])('fits a $size screen', () => {});
  it.each([['pasted twice']])('%s', () => {});
  it.each([['typed by hand']])('refuses %s', () => {});
  it(\`\${a}\${b}\${c}\${d}\${e}\${f}\${g}\${h}\${i}\${j}\${k}\${l}\${m}\${n}\${o}\${p}\${q}!\`, () => {});
  for (const lang of ['es', 'fr']) it(\`speaks \${lang}\`, () => {});
  ${OFF}('survives a reload', () => {});
  ${LATER}('syncs two tabs');
  it('opens in a tab', { skip: true }, () => {});
  it.skipIf(true)('opens in a window', () => {});
  it('has nothing inside');
  it('keeps a > b > c', () => {});
  // it('was commented out', () => {});
  /* it('was commented out too', () => {}); */
});
${OFF_GROUP}('later', () => {
  it('runs without a network', () => {});
});
const notes = "it('is only text', () => {})";
`,
  );
  put(
    'tests/visual/b.spec.ts',
    `import { test } from '@playwright/test';\ntest.describe('phone', () => { test('keeps the button in view', async () => { await test.step('scroll', async () => {}); }); });\n`,
  );
  mkdirSync(join(dir, 'src/folder.test.ts'));
  put(
    'server/tests/test_app.py',
    'def test_empty_body_is_refused(client):\n    pass\n\n' +
      '@pytest.mark.skip(\n    reason="later"\n)\ndef test_big_body(client):\n    pass\n',
  );
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('scripts/break-lines.mjs', () => {
  it('passes when each must names a test that exists, and lists them', () => {
    const { status, stdout, stderr } = check(ISSUE, report(GOOD.join('\n')));
    expect({ status, stderr }).toEqual({ status: 0, stderr: '' });
    expect(stdout).toContain('src/a.test.ts');
    expect(stdout).toContain('a double press sends one note');
  });

  it('says which must has no line, with its text, and asks nothing for "if it fits"', () => {
    const { status, stdout } = check(ISSUE, report(GOOD[0] ?? ''));
    expect(status).toBe(1);
    expect(stdout).toMatch(/2\b.*no line.*The list says when it is empty/i);
    expect(stdout).not.toMatch(/^\W*[13]\b.*no line/im);
  });

  it.each([
    ['a file that is not there', '`src/z.test.ts` "a double press sends one note"', /src\/z/],
    ['a test that is not there', '`src/a.test.ts` "sends it once"', /"sends it once"/],
    ['the name of a group', '`src/a.test.ts` "notes"', /"notes"/],
    ['a step of a test', '`tests/visual/b.spec.ts` "scroll"', /"scroll"/],
    ['a test in a comment', '`src/a.test.ts` "was commented out"', /commented out/],
    ['a test in a longer comment', '`src/a.test.ts` "was commented out too"', /out too/],
    ['a test inside a string', '`src/a.test.ts` "is only text"', /only text/],
    ['a test that is skipped', '`src/a.test.ts` "survives a reload"', /does not run/i],
    ['a test nobody wrote yet', '`src/a.test.ts` "syncs two tabs"', /does not run/i],
    ['a test inside a skipped group', '`src/a.test.ts` "runs without a network"', /does not run/i],
    ['a test with the option to skip it', '`src/a.test.ts` "opens in a tab"', /does not run/i],
    ['a test that is always skipped', '`src/a.test.ts` "opens in a window"', /does not run/i],
    ['a test with nothing inside', '`src/a.test.ts` "has nothing inside"', /does not run/i],
    ['a skipped test in Python', '`server/tests/test_app.py` "test_big_body"', /does not run/i],
    ['a value the table does not have', '`src/a.test.ts` "refuses a photo as a note"', /a photo/],
    ['a name that a bare %s would take', '`src/a.test.ts` "anything at all"', /anything at all/],
    ['a value of another table', '`src/a.test.ts` "refuses pasted twice"', /pasted twice/],
    ['the name of an import', '`src/a.test.ts` "vitest"', /"vitest"/],
    ['a test of another group', '`src/a.test.ts` "notes > is kept in its group"', /in its group/],
    ['a group nobody wrote', '`src/a.test.ts` "photos > says that there are none"', /photos/],
    [
      'something more after the name',
      '`src/a.test.ts` "says that there are none" and gone in the b file',
      /one test in each line/i,
    ],
    [
      'another name in single quotes',
      '`src/a.test.ts` "says that there are none", \'gone\'',
      /one test in each line/i,
    ],
    ['a file without a name', '`src/a.test.ts`', /no test by its name/i],
    ['no test at all', '', /names no test/i],
    ['a file that is not a test', '`src/a.ts` "a double press sends one note"', /names no test/i],
    [
      'a second test that is not there',
      '`src/a.test.ts` "says that there are none", `src/z.test.ts` "gone"',
      /one test in each line/i,
    ],
    [
      'a second name that is not there',
      '`src/a.test.ts` "says that there are none" and "a test nobody wrote"',
      /one test in each line/i,
    ],
    [
      'a first file that is not there',
      '`src/z.test.ts`, `src/a.test.ts` "says that there are none"',
      /one test in each line/i,
    ],
    ['a folder', '`src/folder.test.ts` "x"', /folder\.test\.ts/],
    ['a file outside the project', '`../a.test.ts` "x"', /\.\.\/a\.test\.ts/],
  ])('does not pass with %s', (_, test, says) => {
    const { status, stdout, stderr } = check(
      ISSUE,
      report(`${GOOD[0]}\n2. Empty: no note yet — ${test}`),
    );
    expect({ status, stderr }).toEqual({ status: 1, stderr: '' });
    expect(stdout).toMatch(says);
    expect(stdout).toMatch(/\b2\b/);
  });

  it('finds the test however the line is written, and whatever its name is made of', () => {
    const lines = [
      '2. Empty - src/a.test.ts: says that there are none',
      '2) Empty: `src/a.test.ts` › notes > says that there are none',
      '- **2.** Empty – `src/a.test.ts` — “says that there are none”.',
      '- [x] Must 2: empty, `src/a.test.ts` `says that there are none`',
      '2. Empty: a very long way to break\n   that goes on — `src/a.test.ts`\n   "says that there are none"',
      '2. False: "Send" is off — `src/a.test.ts` "it\'s kept when the "Send" button fails"',
      '2. False: "Send" is off — `src/a.test.ts` "it\\\'s kept when the \\"Send\\" button fails"',
      '2. Empty — `src/a.test.ts` "refuses only spaces as a note"',
      '2. Empty — `src/a.test.ts` "refuses a file) as a note"',
      '2. Empty — `src/a.test.ts` "refuses %s as a note"',
      '2. Empty — `src/a.test.ts` "fits a tiny screen"',
      '2. Repeated — `src/a.test.ts` "pasted twice"',
      '2. Repeated — `src/a.test.ts` "speaks fr"',
      '2. Half done — `tests/visual/b.spec.ts` "keeps the button in view"',
      '2. Empty — `server/tests/test_app.py` "test_empty_body_is_refused"',
      '**2.** Empty → `src/a.test.ts` → "says that there are none"',
      '2. Empty — `src/a.test.ts` **"says that there are none"** (simulation)',
      '2. Empty ([test](src/a.test.ts) "says that there are none")',
      '2. Empty — `src/a.test.ts:4` ("says that there are none")',
      '2. Empty\n   - `src/a.test.ts` "says that there are none"',
      '2. False — `src/a.test.ts` "notes > keeps a > b > c"',
      '2. False — `src/a.test.ts` "docs/a.md > fits on a page"',
      '2. Empty — `src/a.test.ts` "says that there are none"\n2. False — `src/a.test.ts` "keeps a > b > c"',
    ];
    for (const line of lines) {
      const { status, stdout } = check(ISSUE, report(`${GOOD[0]}\n${line}`));
      expect({ line, status, stdout }).toMatchObject({ line, status: 0 });
    }
  }, 60_000);

  it('a must that cannot break says why', () => {
    const line = (why: string) => check(ISSUE, report(`${GOOD[0]}\n2. ${why}`));
    for (const why of [
      'Cannot break: it is a sentence in a guide',
      'This cannot break: `src/a.test.ts` is only renamed',
      'Can not break — nothing runs it',
    ])
      expect(line(why), why).toMatchObject({ status: 0 });
    for (const why of ['Cannot break', 'Cannot break:', 'cannot break: <why>', 'Cannot break. —'])
      expect(line(why), why).toMatchObject({ status: 1, stdout: expect.stringMatching(/why/i) });
  }, 60_000);

  it('a must that no test here can try says what it takes, and is listed apart', () => {
    const line = (test: string) =>
      check(ISSUE, report(`${GOOD[0]}\n2. False: it reads well and sounds wrong${test}`));
    const { status, stdout } = line(' — not tested here: a person with a screen reader');
    expect(status).toBe(0);
    expect(stdout).toMatch(/not tested here[\s\S]*2\b.*a person with a screen reader/i);
    expect(check(ISSUE, report(GOOD.join('\n'))).stdout).not.toMatch(/not tested here/i);
    for (const why of [' — not tested here', ' — not tested here:', ' — not tested here: <why>'])
      expect(line(why), why).toMatchObject({
        status: 1,
        stdout: expect.stringMatching(/what it takes/i),
      });
    expect(
      check(ISSUE, report(`${GOOD[0]}\n2. Not tested here: a phone`)),
      'and says how it breaks',
    ).toMatchObject({ status: 1, stdout: expect.stringMatching(/how it breaks/i) });
  }, 60_000);

  it('a line without the way it breaks is not one, and neither is a placeholder', () => {
    for (const line of [
      '`src/a.test.ts` "says that there are none"',
      '<how it breaks> — `src/a.test.ts` "says that there are none"',
    ])
      expect(check(ISSUE, report(`${GOOD[0]}\n2. ${line}`)), line).toMatchObject({
        status: 1,
        stdout: expect.stringMatching(/how it breaks/i),
      });
  });

  it('every line counts: a second one, one for no criterion, and one it cannot place', () => {
    const more = (line: string) => check(ISSUE, report(`${GOOD.join('\n')}\n${line}`));
    expect(more('2. Repeated — `src/a.test.ts` "not there"').status).toBe(1);
    expect(more('3. Empty — `src/a.test.ts` "not there"').status).toBe(1);
    expect(more('9. Empty — `src/a.test.ts` "says that there are none"')).toMatchObject({
      status: 1,
      stdout: expect.stringMatching(/9.*no criterion/i),
    });
    expect(more('- Out of order: the second arrives first')).toMatchObject({
      status: 1,
      stdout: expect.stringContaining('Out of order: the second arrives first'),
    });
  }, 60_000);

  it('a line that is commented out is not there', () => {
    const { status, stdout } = check(ISSUE, report(`${GOOD[0]}\n<!--\n${GOOD[1]}\n-->`));
    expect(status).toBe(1);
    expect(stdout).toMatch(/2\b.*no line/i);
  });

  it.each([
    ['is not there', null, /no report/i],
    ['is empty', ' \n', /empty/i],
    ['has no such section', '# Forja report — issue #7\n\n## Commits\n', /How each must breaks/],
    ['is of another issue', report(GOOD.join('\n'), 6), /#6/],
    ['does not say of which issue', GOOD.join('\n'), /which issue/i],
  ])('does not pass when the report %s', (_, text, says) => {
    const { status, stdout, stderr } = check(ISSUE, text);
    expect({ status, stderr }).toEqual({ status: 1, stderr: '' });
    expect(stdout).toMatch(says);
  });

  it('when it cannot read the issue says so apart, and takes its text from a file', () => {
    const lines = report(GOOD.join('\n'));
    const gone = check(null, lines);
    expect({ status: gone.status, stderr: gone.stderr }).toEqual({ status: 2, stderr: '' });
    expect(gone.stdout).toMatch(/404[\s\S]*--issue/);
    put('saved.md', ISSUE);
    expect(check(null, lines, '7', '--issue', 'saved.md').status).toBe(0);
    expect(check(null, lines, '7', '--issue', 'nope.md')).toMatchObject({
      status: 2,
      stderr: '',
      stdout: expect.stringContaining('nope.md'),
    });
    expect(check(ISSUE, lines, 'seven')).toMatchObject({ status: 2, stderr: '' });
  }, 60_000);

  it('says what it could not read, and never shows a crash', () => {
    const lines = report(GOOD.join('\n'));
    for (const [args, status] of [
      [['7', '--issue', 'src'], 2],
      [['7', '--issue'], 2],
      [['7', '--report', 'src'], 1],
      [['7', '--report'], 1],
    ] as const)
      expect(check(ISSUE, lines, ...args), args.join(' ')).toMatchObject({ status, stderr: '' });
    const outside = mkdtempSync(join(tmpdir(), 'no-git-'));
    writeFileSync(join(outside, 'issue.md'), ISSUE);
    const r = spawnSync('node', [SCRIPT, '7', '--issue', 'issue.md'], {
      cwd: outside,
      encoding: 'utf8',
    });
    expect({ status: r.status, stderr: r.stderr }).toEqual({ status: 1, stderr: '' });
    expect(r.stdout).toMatch(/--report/);
  }, 60_000);

  it('takes the report from another place', () => {
    put('other.md', report(GOOD.join('\n')));
    expect(check(ISSUE, null, '7', '--report', 'other.md').status).toBe(0);
  });

  it('reads the criteria of every size of issue', () => {
    const cases: [string, number][] = [
      // The small size: its steps, or all of the section when it has none.
      ['### Problem\n\nx\n\n### How to check it\n\n1. Open it.\n2. Close it.\n', 2],
      ['### Problem\n\nx\n\n### How to check it\n\nOpen it and close it.\n', 1],
      // An older one: boxes, and a heading of another size.
      ['## Acceptance criteria\n\n- [ ] Opens\n- [x] Closes\n', 2],
      ['Some text\n\n- [ ] Opens\n- [ ] Closes\n', 2],
      // Markdown counts by itself, and Windows ends its lines in another way.
      ['### Criteria\r\n\r\n1. (must) Opens\r\n1. (must) Closes\r\n', 2],
      ['### Criteria\n\n1. (must) Opens\n   1. a detail\n2. Closes\n3. (If it fits) Prints\n', 2],
      // No must is lost for the way it is written, or for the place it is in.
      ['### Criteria\n\n1. (must) A\n- (must) B\n- [ ] (must) C\n**4.** (must) D\n', 4],
      ['### Criteria\n\n1. (must) A\n   2. (must) B\n', 2],
      ['### Criteria\n\n1. (must) A\n\n### Criteria for the server\n\n1. (must) B\n2. C\n', 3],
      ['**Problem**\n\n1. x\n\n**Criteria**\n\n1. (must) A\n2. B\n\n**Appetite**\n\n1. y\n', 2],
      ['### How to check it\n\n- (must) Open it.\n- (must) Close it.\n', 2],
      ['### Success criteria\n\n1. A\n2. B\n', 2],
      ['### Criteria\n\n<!-- 1. an example -->\n\n1. (must) Opens\n2. (must)\n', 1],
    ];
    for (const [issue, musts] of cases) {
      const { status, stdout } = check(issue, report('none yet'));
      expect({ issue, status }).toEqual({ issue, status: 1 });
      expect(stdout.match(/no line/gi)?.length, issue).toBe(musts);
    }
  }, 60_000);

  it('says so when the issue has a must that it cannot read, instead of passing without it', () => {
    for (const lost of ['#### 2. (must) B', '**2. (must) B**', '1.1 (must) B', '| 2 | (must) B |'])
      expect(
        check(`### Criteria\n\n1. (must) A\n\n${lost}\n`, report('1. Cannot break: a')),
        lost,
      ).toMatchObject({ status: 2, stderr: '', stdout: expect.stringMatching(/2\b.*\(must\)/) });
    const said = '### Criteria\n\n1. (must) A line that starts with `(must)`\n';
    expect(check(said, report('1. Cannot break: a')).status).toBe(0);
  }, 60_000);

  it('without what it needs to read a test, it asks for it', () => {
    const bare = mkdtempSync(join(tmpdir(), 'no-modules-'));
    mkdirSync(join(bare, 'scripts'));
    writeFileSync(join(bare, 'scripts/break-lines.mjs'), read(SCRIPT));
    // A copy that is half installed, wherever this runs: the folder is there and the code is not.
    mkdirSync(join(bare, 'node_modules/typescript'), { recursive: true });
    writeFileSync(join(bare, 'node_modules/typescript/package.json'), '{"main":"gone.js"}');
    put('saved.md', ISSUE);
    put('.git/forja-report.md', report(GOOD.join('\n')));
    const r = spawnSync(
      'node',
      [join(bare, 'scripts/break-lines.mjs'), '7', '--issue', 'saved.md'],
      { cwd: dir, encoding: 'utf8' },
    );
    expect({ status: r.status, stderr: r.stderr }).toEqual({ status: 2, stderr: '' });
    expect(r.stdout).toMatch(/typescript/);
  });

  it('an issue without criteria is not an issue without gaps', () => {
    for (const issue of ['', 'Make it nice.', '### Criteria\n\n### Appetite\n\nOne PR.'])
      expect(check(issue, report('none')), issue).toMatchObject({
        status: 2,
        stderr: '',
        stdout: expect.stringMatching(/no criteria/i),
      });
  }, 60_000);
});

/**
 * The first versions of #500 and #501, as they were before anybody tried to break them. Both
 * had green tests and both were rejected: the cases that broke them had no test.
 */
describe('the gap in two first versions', () => {
  const tests = (names: string[]) => names.map((n) => `it('${n}', () => {});`).join('\n');

  it('#500: the count broke when the line had no backticks', () => {
    const issue = `### Criteria

1. (must) The PR of a fix has three lines: what introduced it, what should have caught it, what prevents it now.
2. (must) \`npm run monday\` counts, over the last twenty bugs, which check should have caught them.
`;
    const lines = report(
      [
        '1. Half done: only two of the three — `src/bug-origin.test.ts` "in three lines of the pull request"',
        '2. False: the line has no backticks — `src/bug-origin.test.ts` "reads it with no backticks"',
      ].join('\n'),
    );
    const first = [
      'in three lines of the pull request',
      'counts the first check that each fix names, the weakest first',
      'looks at merged fixes only, the last twenty',
    ];
    put('src/bug-origin.test.ts', tests(first));
    const { status, stdout } = check(issue, lines);
    expect(status).toBe(1);
    expect(stdout).toMatch(/2\b.*"reads it with no backticks"/);
    expect(stdout).not.toMatch(/"in three lines/);

    put(
      'src/bug-origin.test.ts',
      `${tests(first)}\nit.each([['no backticks', 'npm test'], ['a workflow', 'visual.yml']])('reads it with %s', () => {});`,
    );
    expect(check(issue, lines).status).toBe(0);
  });

  it('#501: a rejection written with a dash disappeared, and the phase closed', () => {
    const issue = `### Criteria

1. (must) At the end of a phase, \`npm run monday\` gathers its rejections, bugs and reverts.
2. (must) At the second rejection the work stops and returns to the maintainer with three options.
`;
    const first = [
      'are lines with a date and a class, and nothing else in the issue is',
      'counts its rejections, bugs and reverts, and not those of another phase',
      'stops, and offers the three ways out in the places that decide',
    ];
    put('src/phase-close.test.ts', tests(first));
    const second =
      '2. Out of order: a way out is chosen before the second — `src/phase-close.test.ts` "stops, and offers the three ways out in the places that decide"';
    // Whoever saw the way it breaks had no test to name, and whoever did not has no line.
    for (const [lines, says] of [
      [
        `1. False: a rejection written with a dash is not counted\n${second}`,
        /1\b.*names no test/i,
      ],
      [second, /1\b.*no line.*gathers its rejections/i],
    ] as const) {
      const { status, stdout } = check(issue, report(lines));
      expect(status).toBe(1);
      expect(stdout).toMatch(says);
    }
  });
});

describe('who writes the lines and who reads them', () => {
  it('the plan names one way each must can break, before anybody builds', () => {
    const plan = read(PROMETEO).split(/^## Output format/m)[1] ?? '';
    expect(plan).toMatch(/^- \*\*How each must breaks\*\*/m);
    for (const kind of ['false', 'empty', 'repeated', 'out of order', 'half done'])
      expect(plan, kind).toContain(kind);
    expect(plan).toMatch(/cannot break: <why>/i);
  });

  it('the report that forja copies is one that the script reads', () => {
    const format = read(FORJA).split(/^## Output format/m)[1] ?? '';
    const section = format.match(/^## How each must breaks$[\s\S]*?(?=^## )/m)?.[0] ?? '';
    expect(section).toMatch(/^1\. /m);
    expect(words(FORJA)).toContain('git rev-parse --git-path forja-report.md');
    // The example itself, for an issue with as many musts as it has lines.
    const musts = section.match(/^\d+\. /gm) ?? [];
    const issue = `### Criteria\n\n${musts.map((n) => `${n}(must) x`).join('\n')}\n`;
    const [, file = '', name] = section.match(/`([^`]+)` "([^"]+)"/) ?? [];
    put(file, `it('${name}', () => {});`);
    const { status, stdout } = check(issue, `# Forja report — issue #7\n\n${section}`);
    expect({ status, stdout }).toMatchObject({ status: 0 });
  });

  it('the report has a line for a must that no test can try, and for one that is blocked', () => {
    expect(words(FORJA)).toMatch(/not tested here: <what it takes>/i);
    expect(words(FORJA)).toMatch(/BLOCKED[^.]*not tested here/i);
    expect(words('.claude/skills/criteria-check/SKILL.md')).toMatch(/not tested here/i);
  });

  it('centinela runs it before anything else, and a gap goes back to forja', () => {
    const flow = read(CENTINELA).split(/^## Your workflow/m)[1] ?? '';
    const at = (text: string) => flow.indexOf(text);
    expect(at('node scripts/break-lines.mjs')).toBeGreaterThan(-1);
    for (const later of [
      '### 1. Anchor',
      'git diff --stat',
      'npm run check',
      'scripts/check-tdd.mjs',
    ])
      expect(at('node scripts/break-lines.mjs'), later).toBeLessThan(at(later));
    expect(words(CENTINELA)).toMatch(
      /break-lines\.mjs[^#]{0,300}REJECT[^#]{0,40}`BREAK_UNTESTED`, `RETRY_FORJA`/,
    );
    expect(read(CENTINELA)).toMatch(/^- `BREAK_UNTESTED`/m);
  });
});

describe('a generated project', () => {
  let app = '';
  let out = '';
  beforeAll(() => {
    out = mkdtempSync(join(tmpdir(), 'breaks-init-'));
    app = join(out, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
  });
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  it('gets the script, what it needs, and the agents that use it', () => {
    expect(existsSync(join(app, 'scripts/break-lines.mjs'))).toBe(true);
    expect(JSON.parse(read(join(app, 'package.json'))).devDependencies).toHaveProperty(
      'typescript',
    );
    for (const f of [FORJA, PROMETEO, CENTINELA])
      expect(read(join(app, f)), f).toMatch(/each must breaks|break-lines/);
    symlinkSync(resolve('node_modules'), join(app, 'node_modules'));
    writeFileSync(join(app, 'issue.md'), ISSUE);
    writeFileSync(join(app, 'report.md'), report('none'));
    const { status, stdout, stderr } = spawnSync(
      'node',
      ['scripts/break-lines.mjs', '7', '--issue', 'issue.md', '--report', 'report.md'],
      { cwd: app, encoding: 'utf8' },
    );
    expect({ status, stderr }).toEqual({ status: 1, stderr: '' });
    expect(stdout).toMatch(/no line/i);
  });
});
