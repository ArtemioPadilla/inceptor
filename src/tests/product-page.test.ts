import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { checkProject, PRODUCT_SECTIONS } from '../../scripts/check-project.mjs';

/**
 * A generated project had a whole look and no page that said who it was for.
 * docs/PRODUCT.md says it in one page, /product fills it in with the person,
 * and what nobody has answered stays marked (#471).
 */
const TEMPLATE = 'docs/templates/product.md';
const PAGE = 'docs/PRODUCT.md';
const COMMAND = '.claude/commands/product.md';
const STEP = 'Say what it is and who it is for';
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const headings = (md: string) => [...md.matchAll(/^## (.+)$/gm)].map((m) => m[1] ?? '');
const section = (md: string, title: string) =>
  md.split(/^## /m).find((part) => part.startsWith(`${title}\n`)) ?? '';

describe('the product page', () => {
  const page = read(TEMPLATE);

  it('has a place for each thing it must say', () => {
    expect(headings(page)).toEqual([
      'In one sentence',
      'How it is solved today',
      'Users',
      'Affected, though they do not use it',
      'Where it runs',
      'What it is not',
      'When it works',
      'When to stop',
      'What else matters',
      'Words',
      'Interview',
    ]);
  });

  it('starts with every answer open, and none made up', () => {
    expect(headings(page)).not.toEqual([]);
    for (const title of headings(page).filter((h) => h !== 'Interview'))
      expect(section(page, title), title).toContain('(open)');
    expect(page.split(/^## /m).slice(1).join('')).not.toContain('(assumed');
  });

  it('explains its two marks before the first section', () => {
    const intro = page.split(/^## /m)[0] ?? '';
    expect(intro).toMatch(/`\(open\)`/);
    expect(intro).toMatch(/`\(assumed: /);
  });

  it('asks four things of each user, takes six at most, and counts what runs by itself', () => {
    const users = section(page, 'Users');
    expect(users).toMatch(
      /^\| Who +\| What they come to do +\| How often +\| On which device +\| Must not see or do +\|$/m,
    );
    expect(users).toMatch(/six at most/i);
    expect(users).toMatch(/runs by itself/i);
    expect(users).toMatch(/^\*\*Kept out:\*\*/m);
  });

  it('has a line for each thing somebody can leave without an answer', () => {
    // One question for each heading, so that erasing it leaves the heading empty.
    for (const title of headings(page).filter((h) => !['Users', 'Interview'].includes(h)))
      expect(section(page, title).match(/^- \(open\) .+\?$/gm), title).toHaveLength(1);
  });
});

describe('/product, the interview', () => {
  const command = read(COMMAND);
  const questions = [...command.matchAll(/^\| (\d+) +\| (.+?) +\| (.+?) +\|$/gm)];

  it('asks ten questions, each with an answer to correct', () => {
    expect(questions.map((q) => Number(q[1]))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const [, n, question, propose] of questions) {
      expect(question, `question ${n}`).toMatch(/\?/);
      expect(propose, `proposal ${n}`).toMatch(/\w{3}/);
    }
  });

  it.each([
    ['how the problem is solved today', /today/i],
    ['where it will run', /where will it run/i],
    ['who must be kept out', /kept out/i],
    ['who is affected without using it', /affect/i],
    ['what it is not', /not\b/i],
    ['when to stop', /stop/i],
    ['what it forgot to ask', /forget to ask/i],
  ])('asks %s', (_, words) => {
    expect(questions.some(([, , question]) => words.test(question ?? ''))).toBe(true);
  });

  it('asks why when the answer is a solution', () => {
    expect(command).toMatch(/solution[^.]*ask why/i);
  });

  it('never fills in what the person did not answer', () => {
    expect(command).toMatch(/silence is not a yes/i);
    expect(command).toMatch(/`\(open\)`/);
    expect(command).toMatch(/`\(assumed: /);
    expect(command).toContain(PAGE);
    expect(command).toContain(TEMPLATE);
    expect(command).toMatch(/half of a question[^.]*`\(open\)`/i);
    // A translated mark would read as an answer.
    expect(command).toMatch(/headings, the marks and `Kept out`[^.]*in English/i);
  });
});

describe('who reads the page', () => {
  it.each(['.claude/agents/dedalo.md', '.claude/agents/prometeo.md'])('%s', (agent) => {
    expect(read(agent)).toMatch(/docs\/PRODUCT\.md/);
    expect(read(agent)).toMatch(/`\(open\)` or `\(assumed/);
  });

  it('CLAUDE.md says that /product exists', () => {
    expect(read('CLAUDE.md')).toMatch(/`\/product`/);
  });
});

describe('a new project', () => {
  let dir = '';
  let app = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'product-page-'));
    app = join(dir, 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', app], { stdio: 'pipe' });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const step = (root: string) =>
    checkProject({ root, ask: () => ({ ok: false, body: null }) }).find((s) => s.step === STEP);
  const put = (name: string, text: string) => {
    const root = join(dir, name);
    mkdirSync(dirname(join(root, PAGE)), { recursive: true });
    writeFileSync(join(root, PAGE), text);
    return root;
  };
  const HEAD = '| Who | What | How often | Device | Must not |\n| --- | --- | --- | --- | --- |\n';
  const ROW = '| Clerk | sells | daily | phone | the payroll |\n';
  const USERS = `${HEAD}${ROW}\n**Kept out:** the public.`;
  /** The page with each section answered, but for what `except` says. */
  const answered = (except: Record<string, string> = {}) =>
    `# Shop\n\n\`(open)\`: nobody has answered.\n\n${PRODUCT_SECTIONS.map(
      (title) =>
        `## ${title}\n\n${except[title] ?? (title === 'Users' ? USERS : 'It is answered.')}\n`,
    ).join('\n')}`;

  it('gets the page, with its own name, and the command that fills it in', () => {
    expect(read(join(app, PAGE))).toMatch(/^# Probe$/m);
    expect(headings(read(join(app, PAGE)))).toEqual(headings(read(TEMPLATE)));
    expect(existsSync(join(app, COMMAND))).toBe(true);
    expect(existsSync(join(app, TEMPLATE))).toBe(true);
    expect(read(join(app, 'CLAUDE.md'))).toContain('/product');
  });

  it('doctor says that nobody has filled it in', () => {
    expect(step(app)).toMatchObject({ state: 'left' });
    expect(step(app)?.lines.join('\n')).toMatch(/\/product/);
    expect(step(join(dir, 'nothing-here'))).toMatchObject({ state: 'left' });
  });

  it('doctor points at each answer that is open or assumed', () => {
    const root = put(
      'half',
      answered({
        'Where it runs': 'A phone. (assumed: from the README)',
        'When to stop': '(open) What would make you stop?',
      }),
    );
    expect(step(root)).toMatchObject({
      state: 'left',
      lines: [
        expect.stringMatching(/^docs\/PRODUCT\.md:\d+ .*\(assumed: from the README\)/),
        expect.stringMatching(/^docs\/PRODUCT\.md:\d+ .*\(open\) What would make you stop\?/),
      ],
    });
  });

  it('erasing a question is not answering it', () => {
    expect(step(put('empty', answered({ Users: '' })))).toMatchObject({
      state: 'left',
      lines: [expect.stringContaining('Users')],
    });
    expect(step(put('gone', answered().replace(/^## Users\n\n.*\n/m, '')))).toMatchObject({
      state: 'left',
      lines: [expect.stringContaining('Users')],
    });
  });

  const template = read(TEMPLATE);
  it.each<[string, string]>([
    ['a mark in another case', answered({ Words: 'Lot: a batch. (Assumed: a guess)' })],
    ['a mark with a note', answered({ Words: '(open: ask Ana)' })],
    ['a mark after the log', `# Shop\n\n## Interview\n\n${answered({ Words: '(open)' })}`],
    ['no user', answered({ Users: `${HEAD}\n**Kept out:** the public.` })],
    [
      'a blank cell',
      answered({ Users: `${HEAD}| Clerk | sells | | phone | x |\n\n**Kept out:** x` }),
    ],
    ['nobody kept out', answered({ Users: `${HEAD}${ROW}` })],
    ['an empty kept out', answered({ Users: `${HEAD}${ROW}\n**Kept out:**` })],
    ['the hint alone', answered({ Words: '<!-- Five to ten words. -->' })],
    ['a bullet with nothing after it', answered({ 'When to stop': '-' })],
    [
      'a user somebody still wonders about',
      answered({ Users: `${HEAD}| Clerk | ? | ? | ? | ? |\n\n**Kept out:** x` }),
    ],
    ['a translated question', answered({ 'When to stop': '- (abierto) ¿Qué te haría parar?' })],
    ['the questions without their mark', template.replaceAll('(open) ', '')],
  ])('%s is not an answer', (name, text) => {
    const root = put(name.replaceAll(' ', '-'), text);
    mkdirSync(dirname(join(root, TEMPLATE)), { recursive: true });
    writeFileSync(join(root, TEMPLATE), template);
    expect(step(root)).toMatchObject({ state: 'left' });
  });

  it.each([
    ['a word that is not a mark', answered({ 'What it is not': 'Not a bank (open banking).' })],
    [
      'kept out written another way',
      answered({ Users: `${HEAD}${ROW}\n- **Kept out**: the public.` }),
    ],
    [
      'an answer of two lines',
      answered({ 'Where it runs': '- A phone.\n- The shop (open late).' }),
    ],
  ])('%s is an answer', (name, text) => {
    expect(step(put(name.replaceAll(' ', '-'), text))).toMatchObject({ state: 'done' });
  });

  it('a first answer shows, and the rest is listed line by line', () => {
    const root = put(
      'begun',
      template.replace(/^- \(open\) .+$/m, '- Neighbours see who watered.'),
    );
    expect(step(root)?.lines.join('\n')).not.toMatch(/nobody has filled/);
    expect(step(root)?.lines.length).toBeGreaterThan(5);
  });

  it('is done when the person has answered or accepted everything', () => {
    expect(step(put('full', answered()))).toMatchObject({ state: 'done' });
    // The log of the interview may talk about what was open then.
    const log = '\n## Interview\n\n- 2027-01-02: corrected 2; Words was (open).\n';
    expect(step(put('logged', answered() + log))).toMatchObject({ state: 'done' });
  });

  it('the script looks for the sections that the page has', () => {
    expect([...PRODUCT_SECTIONS, 'Interview']).toEqual(headings(read(TEMPLATE)));
  });
});
