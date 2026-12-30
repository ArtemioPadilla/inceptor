import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * #554: a generated project said it was MIT without anybody having chosen it. The licence is
 * asked for or given with --license; with neither, none is declared. What was copied from
 * Inceptor keeps its notice.
 */
const dir = mkdtempSync(join(tmpdir(), 'init-licence-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const args = (out: string, more: string[]) => [
  'scripts/init.mjs',
  '--name',
  'Probe Shop',
  '--out',
  out,
  ...more,
];
/** Nobody at the terminal: the input and the output are pipes. */
const init = (out: string, ...more: string[]) =>
  spawnSync('node', args(out, more), { encoding: 'utf8' });
const read = (root: string, f: string) => readFileSync(join(root, f), 'utf8');
const pkg = (root: string) => JSON.parse(read(root, 'package.json')) as { license?: string };
const licenceFiles = (root: string) => readdirSync(root).filter((f) => /^licen[sc]e/i.test(f));
const doctor = (root: string) =>
  execFileSync('node', ['scripts/check-project.mjs'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, GH_TOKEN: '', GITHUB_TOKEN: '' },
  });
const files = (root: string): string[] =>
  readdirSync(root).flatMap((n) => {
    const p = join(root, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });

describe('with no --license and nobody at the terminal', () => {
  const app = join(dir, 'none');
  let stdout = '';
  beforeAll(() => {
    const made = init(app, '--direction', 'swiss');
    expect(made.status, made.stderr).toBe(0);
    stdout = made.stdout;
  }, 60_000);

  it('declares none', () => {
    expect(pkg(app).license).toBe('UNLICENSED');
    expect(licenceFiles(app)).toEqual([]);
    expect(read(app, 'src/lib/site-meta.ts')).toMatch(/license: '' as string/);
    expect(stdout).toMatch(/UNLICENSED/);
  });

  it('nowhere in what the site is built from says MIT', () => {
    const saying = files(join(app, 'src')).filter((f) => /\bMIT\b/.test(readFileSync(f, 'utf8')));
    expect(saying).toEqual([]);
  });

  it('keeps the notice of the code it copied, word for word', () => {
    const notices = read(app, 'THIRD-PARTY-NOTICES.md');
    expect(notices).toContain(readFileSync('LICENSE', 'utf8').trim());
    expect(notices).toContain('Copyright (c) 2023 shadcn');
  });

  it('npm run doctor says that no licence is chosen', () => {
    expect(doctor(app)).toMatch(/Choose a licence: no licence is chosen/);
  });
});

describe('--license', () => {
  it.each([
    ['MIT', 'MIT', /Permission is hereby granted, free of charge/],
    ['isc', 'ISC', /Permission to use, copy, modify, and\/or distribute/],
    ['BSD-2-Clause', 'BSD-2-Clause', /Redistributions in binary form/],
    ['BSD-3-Clause', 'BSD-3-Clause', /Neither the name of the copyright holder/],
    ['0BSD', '0BSD', /Permission to use, copy, modify, and\/or distribute/],
  ])('%s writes the licence with its text', (given, id, words) => {
    const app = join(dir, `with-${id}`);
    const made = init(app, '--license', given);
    expect(made.status, made.stderr).toBe(0);
    expect(pkg(app).license).toBe(id);
    expect(licenceFiles(app)).toEqual(['LICENSE']);
    expect(read(app, 'LICENSE')).toMatch(words);
    expect(read(app, 'LICENSE')).not.toContain('Artemio');
    if (id !== '0BSD') expect(read(app, 'LICENSE')).toContain('Probe Shop');
    expect(read(app, 'src/lib/site-meta.ts')).toContain(`license: '${id}' as string`);
    expect(read(app, 'THIRD-PARTY-NOTICES.md')).toContain('Artemio Padilla');
    expect(doctor(app)).toMatch(/Choose a licence: LICENSE is there/);
  });

  it('with a licence whose text it does not carry, says where to get it', () => {
    const app = join(dir, 'apache');
    const made = init(app, '--license', 'apache-2.0');
    expect(made.status, made.stderr).toBe(0);
    expect(pkg(app).license).toBe('Apache-2.0');
    expect(licenceFiles(app)).toEqual([]);
    expect(made.stdout).toContain('https://spdx.org/licenses/Apache-2.0.html');
    expect(doctor(app)).toMatch(/package\.json says Apache-2\.0 and there is no LICENSE/);
  });

  it.each([
    ['an unknown id', ['--license', 'Nope-1.0']],
    ['an expression', ['--license', 'MIT OR Apache-2.0']],
    ['a retired id', ['--license', 'GPL-3.0']],
    ["npm's word for none", ['--license', 'UNLICENSED']],
    ['nothing after it', ['--license']],
    ['another option after it', ['--license', '--highlight']],
    ['an empty text', ['--license', '']],
    ['the = form, which no option takes', ['--license=MIT']],
    ['the British spelling', ['--licence', 'MIT']],
  ])('%s stops, says the accepted form and writes nothing', (_, more) => {
    const app = join(dir, 'refused');
    const made = init(app, ...more);
    expect(made.status).toBe(1);
    expect(made.stderr).toContain('https://spdx.org/licenses/');
    expect(existsSync(app)).toBe(false);
  });
});

// `script` gives the generator a terminal. Its options are those of Linux, where CI runs.
describe.skipIf(process.platform !== 'linux')('with somebody at the terminal', () => {
  const atTerminal = (out: string, typed: string, ...more: string[]) => {
    const command = ['node', ...args(out, more)].map((a) => `'${a}'`).join(' ');
    return spawnSync('script', ['-qec', command, '/dev/null'], {
      input: typed,
      encoding: 'utf8',
      timeout: 30_000,
    });
  };

  it.each([
    ['an identifier', 'MIT\n', 'MIT'],
    ['Enter alone', '\n', 'UNLICENSED'],
  ])('asks, and takes %s', (_, typed, expected) => {
    const app = join(dir, `typed-${expected}`);
    const made = atTerminal(app, typed);
    expect(made.status, made.stdout).toBe(0);
    expect(made.stdout).toMatch(/Licencia de «Probe Shop»/);
    expect(pkg(app).license).toBe(expected);
  });

  it('an answer that is not a licence writes nothing', () => {
    const app = join(dir, 'typed-wrong');
    const made = atTerminal(app, 'whatever\n');
    expect(made.status).toBe(1);
    expect(made.stdout).toContain('https://spdx.org/licenses/');
    expect(existsSync(app)).toBe(false);
  });

  it('does not ask when --license already says', () => {
    const made = atTerminal(join(dir, 'typed-flag'), '', '--license', 'ISC');
    expect(made.status, made.stdout).toBe(0);
    expect(made.stdout).not.toContain('Licencia de');
  });
});

describe('docs/licences.md', () => {
  const page = () => readFileSync('docs/licences.md', 'utf8');

  it('travels with the project', () => {
    const app = join(dir, 'table');
    expect(init(app).status).toBe(0);
    expect(read(app, 'docs/licences.md')).toBe(page());
  });

  it('names the licence of each piece, and it is the one each package declares', () => {
    const rows = page()
      .split('\n')
      .filter((l) => l.startsWith('|'));
    const row = (words: RegExp) => rows.find((l) => words.test(l)) ?? '';
    expect(row(/^\| Template code/)).toContain('MIT');
    expect(row(/shadcn/)).toContain('MIT');
    expect(row(/^\| Fonts/)).toContain('OFL 1.1');
    expect(row(/^\| Icons/)).toContain('ISC');

    const { dependencies, devDependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
    const declared = (name: string) =>
      JSON.parse(readFileSync(resolve('node_modules', name, 'package.json'), 'utf8')).license;
    const fonts = Object.keys({ ...dependencies, ...devDependencies }).filter((n) =>
      n.startsWith('@fontsource'),
    );
    expect(fonts.length).toBeGreaterThan(5);
    expect(fonts.filter((n) => declared(n) !== 'OFL-1.1')).toEqual([]);
    expect(declared('lucide-react')).toBe('ISC');
  });
});
