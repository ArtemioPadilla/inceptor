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
import { existsSync, mkdirSync, rmSync, symlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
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

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  rmSync(opts.out, { recursive: true, force: true });
  mkdirSync(opts.out, { recursive: true });
  const rows = [];
  let port = 4500;
  for (const direction of opts.directions) {
    for (let i = 0; i < opts.seeds; i++) {
      const name = `${direction}-${i}`;
      const dir = join(opts.out, name);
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
      const dna = JSON.parse(run('cat', [join(dir, 'design/dna.json')], ROOT).stdout);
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
      const server = spawn('npx', ['astro', 'preview', '--port', String(p)], {
        cwd: dir,
        stdio: 'ignore',
      });
      try {
        if (!(await waitFor(`http://localhost:${p}/`))) {
          row.problems.push('preview did not start');
          continue;
        }
        const review = run(
          'node',
          [
            'scripts/design-review.mjs',
            '--base',
            `http://localhost:${p}`,
            '--viewports',
            '390x844,1440x900',
            '--out',
            join(dir, 'design-review'),
          ],
          dir,
        );
        const errs = review.stdout.match(/✗ .*/g) ?? [];
        if (review.status !== 0 && !review.stdout.includes('→'))
          row.problems.push('design:review failed to run');
        for (const e of errs) row.problems.push(e.slice(0, 90));
        const warn = (review.stdout.match(/(\d+) warning/g) ?? [])
          .map((w) => Number(w))
          .reduce((a, b) => a + b, 0);
        row.warnings = warn;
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
