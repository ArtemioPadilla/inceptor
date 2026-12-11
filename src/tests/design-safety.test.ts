import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { createRunDirectory, reviewProblems } from '../../scripts/design-matrix.mjs';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'inceptor-design-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

it('keeps an existing file and earlier matrix runs', () => {
  const note = join(dir, 'notes.txt');
  writeFileSync(note, 'keep');
  const first = createRunDirectory(dir);
  const report = join(first, 'report.json');
  writeFileSync(report, '[]');
  expect(createRunDirectory(dir)).not.toBe(first);
  expect(readFileSync(report, 'utf8')).toBe('[]');
  expect(readFileSync(note, 'utf8')).toBe('keep');
});

it('requires every matrix combination to have a successful review', () => {
  const viewport = { width: 390, height: 844 };
  const opts = { pages: ['/'], viewports: [viewport], themes: ['light', 'dark'] };
  const success = { url: '/', viewport, theme: 'light', screenshot: 'light.png', findings: [] };
  expect(reviewProblems([success], opts)).toEqual([expect.stringContaining('missing review')]);
  const failure = {
    ...success,
    theme: 'dark',
    failure: { stage: 'navigation', message: 'HTTP 404' },
  };
  expect(reviewProblems([success, failure], opts)).toEqual([expect.stringContaining('HTTP 404')]);
  expect(reviewProblems([success, { ...success, theme: 'dark' }], opts)).toEqual([]);
  // The motion and 320 px passes add rows without screenshots; only their errors count.
  const both = [success, { ...success, theme: 'dark' }];
  const motion = { url: '/', viewport, theme: 'light', pass: 'motion', findings: [] };
  expect(reviewProblems([...both, motion], opts)).toEqual([]);
  const narrow = {
    ...motion,
    pass: 'narrow',
    findings: [{ rule: 'overflow-x', severity: 'error', message: 'x' }],
  };
  expect(reviewProblems([...both, narrow], opts)).toEqual([
    expect.stringContaining('narrow: review errors'),
  ]);
});

it('regenerates the resolved DNA with explicit choices and preserves editorial sections', () => {
  const app = join(dir, 'app');
  const init = spawnSync(
    'node',
    [
      'scripts/init.mjs',
      '--name',
      'Proof',
      '--out',
      app,
      '--direction',
      'civic',
      '--accent',
      '#15686e',
      '--set',
      'shape=round',
    ],
    { encoding: 'utf8' },
  );
  expect(init.status, init.stderr).toBe(0);
  symlinkSync(resolve('node_modules'), join(app, 'node_modules'));
  const read = (file: string) => readFileSync(join(app, file), 'utf8');
  const md = 'DESIGN.md';
  writeFileSync(
    join(app, md),
    read(md).replaceAll(/^TODO\(agent\):.*$/gm, 'Keep this product copy.'),
  );
  const files = ['design/dna.json', 'design/tokens.json', 'src/styles/global.css', md];
  const before = files.map(read);
  expect(JSON.parse(before[0]!)).toMatchObject({ hueSource: 'accent', axes: { shape: 'round' } });
  for (let i = 0; i < 2; i++) {
    const regen = spawnSync('node', ['scripts/design-dna.mjs', '--from-current', '--write'], {
      cwd: app,
      encoding: 'utf8',
    });
    expect(regen.status, regen.stderr).toBe(0);
    expect(files.map(read)).toEqual(before);
  }
});
