#!/usr/bin/env node
/**
 * design-slop — scan the source for the looks every AI-generated site shares
 * and for colours that bypass the design tokens.
 *
 *   node scripts/design-slop.mjs                 # scans src/
 *   node scripts/design-slop.mjs src/pages src/components/islands
 *   node scripts/design-slop.mjs --strict        # warnings fail too
 *   node scripts/design-slop.mjs --json          # machine-readable
 *   node scripts/design-slop.mjs --config design/slop.json
 *
 * Taste rules (opinion) are reported but never fail the run, not even with
 * --strict. design/slop.json, when present, switches them off or raises them
 * to warnings: { "off": ["sparkle-icon"], "warn": ["arrow-buttons"] }.
 *
 * Exit 1 on any error, or with --strict on any warning; taste suggestions
 * never change the exit code. Exit 2 on a bad flag or config. Rules and the ignore
 * comment are documented in scripts/lib/design-slop.mjs and
 * docs/design/ux-ui-playbook.md. Local and advisory: not a CI job.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { applyConfig, formatSlopReport, scanSource, summarize } from './lib/design-slop.mjs';

const SCANNED = /\.(astro|tsx|jsx|html|vue|svelte|css|scss|md|mdx|ts|js|mjs)$/;
const SKIPPED_DIRS = new Set(['node_modules', 'dist', '.astro', 'tests', '__tests__', 'coverage']);

/** Files under `paths` the scanner reads (tests and generated output excluded). */
export function listFiles(paths) {
  const out = [];
  const walk = (path) => {
    let stat;
    try {
      stat = statSync(path);
    } catch {
      return;
    }
    if (stat.isDirectory()) {
      for (const name of readdirSync(path).sort()) {
        if (!SKIPPED_DIRS.has(name) && !name.startsWith('.')) walk(join(path, name));
      }
    } else if (
      SCANNED.test(path) &&
      !/\.(test|spec)\.[jt]sx?$/.test(path) &&
      !path.endsWith('.d.ts')
    ) {
      out.push(path);
    }
  };
  for (const p of paths) walk(p);
  return out;
}

export function parseArgs(argv) {
  const opts = { paths: [], strict: false, json: false, config: 'design/slop.json' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--strict') opts.strict = true;
    else if (arg === '--config') {
      const value = argv[++i];
      if (!value || value.startsWith('--'))
        throw new Error('design-slop: --config needs a path, e.g. --config design/slop.json');
      opts.config = value;
      opts.configGiven = true;
    } else if (arg === '--json') opts.json = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('--')) throw new Error(`design-slop: unknown flag ${arg}`);
    else opts.paths.push(arg);
  }
  if (!opts.paths.length) opts.paths = ['src'];
  return opts;
}

/** The project's design/slop.json, or an empty config when there is none. */
export function readConfig(path, { required = false } = {}) {
  if (!path || !existsSync(path)) {
    if (required) throw new Error(`design-slop: config not found: ${path}`);
    return {};
  }
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    throw new Error(`design-slop: ${path} is not valid JSON (${err.message})`);
  }
}

export function scanPaths(paths, cwd = process.cwd(), config = {}) {
  return applyConfig(
    listFiles(paths).flatMap((file) =>
      scanSource(relative(cwd, file) || file, readFileSync(file, 'utf8')),
    ),
    config,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }
  if (opts.help) {
    console.log(
      'Usage: node scripts/design-slop.mjs [paths…] [--strict] [--json] [--config design/slop.json]',
    );
    process.exit(0);
  }
  let findings;
  try {
    findings = scanPaths(
      opts.paths,
      process.cwd(),
      readConfig(opts.config, { required: opts.configGiven }),
    );
  } catch (err) {
    console.error(`${err.message} [config: ${opts.config}]`);
    process.exit(2);
  }
  const { errors, warnings } = summarize(findings);
  console.log(opts.json ? JSON.stringify(findings, null, 2) : formatSlopReport(findings));
  // exitCode, not exit(): a large report piped to another process must flush first.
  process.exitCode = errors || (opts.strict && warnings) ? 1 : 0;
}
