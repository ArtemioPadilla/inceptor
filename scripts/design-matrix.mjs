#!/usr/bin/env node
/**
 * design-matrix — maintainer check of the scaffold itself (not copied into
 * generated projects). Generates one project per direction and seed with
 * init.mjs, builds it, runs design:slop and design:review on it, and reports
 * what breaks. Local only (a build and a browser per project).
 *
 *   node scripts/design-matrix.mjs [--directions a,b] [--seeds 2] [--out <dir>]
 *
 * Needs the template's node_modules (projects link to it) and Chromium
 * (CHROMIUM_PATH=/path/to/chrome when Playwright's own is not installed).
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs as parseReviewArgs } from './design-review.mjs';
import { DIRECTIONS, cloneOf, resolveDna } from './design-dna.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function parseArgs(argv) {
  const flag = (n, d) => {
    const i = argv.indexOf(`--${n}`);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : d;
  };
  const directions = flag('directions', Object.keys(DIRECTIONS).join(',')).split(',');
  for (const d of directions)
    if (!DIRECTIONS[d]) throw new Error(`design-matrix: unknown direction "${d}"`);
  const seeds = Number(flag('seeds', '2'));
  if (!Number.isInteger(seeds) || seeds < 1 || seeds > 10)
    throw new Error('design-matrix: --seeds is 1–10');
  return { directions, seeds, out: resolve(flag('out', 'design-matrix')) };
}

const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: 'utf8' });

async function waitFor(url) {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(url)).ok) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

export function createRunDirectory(parent) {
  mkdirSync(parent, { recursive: true });
  return mkdtempSync(join(parent, 'run-'));
}

export function reviewProblems(report, { pages, viewports, themes }) {
  const key = (url, { width, height }, theme) => JSON.stringify([url, width, height, theme]);
  const remaining = themes.flatMap((theme) =>
    viewports.flatMap((viewport) => pages.map((page) => key(page, viewport, theme))),
  );
  const problems = [];
  for (const row of report) {
    const id = key(row.url, row.viewport, row.theme);
    // The motion and 320 px passes add rows of their own, with no screenshot.
    if (row.pass) {
      if (row.failure)
        problems.push(`${id} ${row.pass}: ${row.failure.stage}: ${row.failure.message}`);
      else if (row.findings.some((finding) => finding.severity === 'error'))
        problems.push(`${id} ${row.pass}: review errors`);
      continue;
    }
    const index = remaining.indexOf(id);
    if (index === -1) problems.push(`unexpected review: ${id}`);
    else remaining.splice(index, 1);
    if (row.failure) problems.push(`${id}: ${row.failure.stage}: ${row.failure.message}`);
    else if (!row.screenshot || row.findings.some((finding) => finding.severity === 'error'))
      problems.push(`${id}: missing screenshot or review errors`);
  }
  return problems.concat(remaining.map((id) => `missing review: ${id}`));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const output = createRunDirectory(opts.out);
  console.log(`Matrix artifacts: ${output}`);
  const rows = [];
  let port = 4500;
  for (const direction of opts.directions) {
    for (let i = 0; i < opts.seeds; i++) {
      const name = `${direction}-${i}`;
      const dir = join(output, name);
      const row = { name, problems: [] };
      rows.push(row);
      const gen = run(
        'node',
        [
          join(ROOT, 'scripts/init.mjs'),
          '--name',
          `Matrix ${name}`,
          '--direction',
          direction,
          '--seed',
          name,
          '--out',
          dir,
        ],
        ROOT,
      );
      if (gen.status !== 0) {
        row.problems.push(`init failed: ${gen.stderr.trim().split('\n').pop()}`);
        continue;
      }
      symlinkSync(join(ROOT, 'node_modules'), join(dir, 'node_modules'));
      const dna = JSON.parse(readFileSync(join(dir, 'design/dna.json'), 'utf8'));
      row.dna = `${dna.axes.pairing}/${dna.axes.shape}/${dna.axes.depth}/${dna.hue}°`;
      const clone = cloneOf(dna);
      if (clone) row.problems.push(`reads as ${clone}`);
      const build = run('npx', ['astro', 'build'], dir);
      if (build.status !== 0) {
        row.problems.push('build failed');
        continue;
      }
      const slop = run('node', ['scripts/design-slop.mjs', 'src', '--json'], dir);
      const slopErrors = JSON.parse(slop.stdout || '[]').filter((f) => f.severity === 'error');
      if (slopErrors.length) row.problems.push(`${slopErrors.length} slop error(s)`);
      const p = port++;
      const server = spawn(
        process.execPath,
        [join(ROOT, 'node_modules/astro/astro.js'), 'preview', '--port', String(p)],
        {
          cwd: dir,
          stdio: 'ignore',
        },
      );
      try {
        if (!(await waitFor(`http://localhost:${p}/`))) {
          row.problems.push('preview did not start');
          continue;
        }
        const reviewDir = join(dir, 'design-review');
        const args = [
          '--base',
          `http://localhost:${p}`,
          '--viewports',
          '390x844,1440x900',
          '--out',
          reviewDir,
          '--strict',
        ];
        const review = run('node', ['scripts/design-review.mjs', ...args], dir);
        try {
          const report = JSON.parse(readFileSync(join(reviewDir, 'report.json'), 'utf8'));
          row.problems.push(...reviewProblems(report, parseReviewArgs(args)));
        } catch (err) {
          row.problems.push(`invalid or missing review report: ${err.message}`);
        }
        if (review.status !== 0 && !row.problems.length) row.problems.push('design:review failed');
      } finally {
        server.kill();
      }
    }
  }
  console.log(
    '\n' +
      rows
        .map(
          (r) =>
            `${r.problems.length ? '✗' : '✓'} ${r.name.padEnd(16)} ${r.dna ?? ''}${r.problems.length ? '  ← ' + r.problems.join('; ') : ''}`,
        )
        .join('\n'),
  );
  const bad = rows.filter((r) => r.problems.length);
  console.log(`\n${rows.length - bad.length}/${rows.length} clean.`);
  process.exitCode = bad.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((e) => {
    console.error(e);
    process.exit(2);
  });
}
