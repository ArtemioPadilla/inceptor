#!/usr/bin/env node
/**
 * scripts/sync-stack-versions.mjs
 *
 * Generates the "Stack" table from package.json and writes it between the
 * `<!-- stack:start -->` / `<!-- stack:end -->` markers of every file in
 * TARGETS (CLAUDE.md and the docs overview page). Hand-edited version tables
 * rotted within weeks (issue #377), so versions now come from one place.
 *
 * Usage:
 *   npm run gen:stack                 -- rewrite the blocks (same as --write)
 *   npm run gen:stack -- --check      -- exit 1 if a block is out of date
 *
 * Roles are hand-written in ROLES because package.json cannot say why a
 * package is here. A package with no role makes the generator fail loudly, so
 * a new dependency cannot land undocumented.
 *
 * `workbox-window` is deliberately absent: it is a transitive dependency of
 * @vite-pwa/astro, not a direct one, so it is not in package.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

export const START = '<!-- stack:start -->';
export const END = '<!-- stack:end -->';

/** Files that carry a generated block. Paths are relative to the repo root. */
export const TARGETS = ['CLAUDE.md', 'src/content/docs/stack/overview.md'];

/** One-line role per direct dependency. Keep alphabetical within each group. */
export const ROLES = {
  // dependencies
  '@astrojs/markdown-remark': 'Runs our rehype plugin on Markdown (Astro 7 has another pipeline)',
  '@astrojs/mdx': 'MDX support for docs and blog content',
  '@astrojs/react': 'React 19 integration for interactive islands',
  '@base-ui/react': 'Shadcn primitives (NOT Radix); stable successor of @base-ui-components/react',
  '@fontsource-variable/albert-sans': 'Self-hosted sans serif used by the design catalogue',
  '@fontsource-variable/archivo': 'Self-hosted display sans serif used by the design catalogue',
  '@fontsource-variable/atkinson-hyperlegible-next':
    'Self-hosted high-legibility sans serif used by the design catalogue',
  '@fontsource-variable/bodoni-moda':
    'Self-hosted high-contrast display serif used by the design catalogue',
  '@fontsource-variable/fraunces': 'Self-hosted display webfont (no request to Google Fonts)',
  '@fontsource-variable/fredoka':
    'Self-hosted rounded display sans serif used by the design catalogue',
  '@fontsource-variable/funnel-display':
    'Self-hosted display sans serif used by the design catalogue',
  '@fontsource-variable/funnel-sans': 'Self-hosted sans serif used by the design catalogue',
  '@fontsource-variable/hanken-grotesk': 'Self-hosted body webfont',
  '@fontsource-variable/ibm-plex-sans': 'Self-hosted body sans serif used by the design catalogue',
  '@fontsource-variable/instrument-sans': 'Self-hosted sans serif used by the design catalogue',
  '@fontsource-variable/jetbrains-mono': 'Self-hosted monospace webfont',
  '@fontsource-variable/martian-mono': 'Self-hosted monospace used by the design catalogue',
  '@fontsource-variable/newsreader': 'Self-hosted editorial serif used by the design catalogue',
  '@fontsource-variable/nunito': 'Self-hosted rounded body sans serif used by the design catalogue',
  '@fontsource-variable/public-sans': 'Self-hosted body sans serif used by the design catalogue',
  '@fontsource-variable/rethink-sans': 'Self-hosted sans serif used by the design catalogue',
  '@fontsource-variable/source-code-pro': 'Self-hosted monospace used by the design catalogue',
  '@fontsource-variable/source-sans-3': 'Self-hosted body sans serif used by the design catalogue',
  '@fontsource-variable/source-serif-4': 'Self-hosted body serif used by the design catalogue',
  '@fontsource/ibm-plex-mono': 'Self-hosted monospace used by the design catalogue',
  '@fontsource/instrument-serif': 'Self-hosted display serif used by the design catalogue',
  '@fontsource/young-serif': 'Self-hosted display serif used by the design catalogue',
  '@hookform/resolvers': 'Zod resolver for `<Form>`',
  '@nanostores/react': 'React bindings for Nano Stores (cross-island state)',
  '@tailwindcss/vite': 'Vite plugin for Tailwind v4 (NOT `@astrojs/tailwind`)',
  '@tanstack/query-persist-client-core': 'Query cache persistence',
  '@tanstack/react-query': 'Per-island Query client',
  '@tanstack/react-table': '`<DataTable>` engine',
  '@tanstack/react-virtual': '`<DataTable>` row virtualization',
  '@zag-js/editable': 'Editable primitive, allowed by ADR 0009 (not Radix)',
  '@zag-js/react': 'Zag.js React adapter, allowed by ADR 0009 (not Radix)',
  '@zag-js/splitter': 'Splitter primitive, allowed by ADR 0009 (not Radix)',
  astro: 'Islands architecture — ships zero JS by default',
  'class-variance-authority': 'Variant API for shadcn',
  clsx: '`cn()` helper in `src/lib/utils.ts`',
  'idb-keyval': 'IndexedDB persister backend',
  'lucide-react': 'Icons',
  motion: 'React animations (LazyMotion + domAnimation); import from `motion/react`',
  nanostores: 'Cross-island state',
  react: 'Only for interactive islands',
  'react-day-picker': 'Calendar and date-picker engine',
  'react-dom': 'Only for interactive islands',
  'react-hook-form': '`<Form>` state',
  recharts: 'Charts (lazy chunk)',
  sucrase: 'In-browser TS/JSX transform for the Playground island',
  'tailwind-merge': '`cn()` helper in `src/lib/utils.ts`',
  tailwindcss: 'Styling (via `@tailwindcss/vite`)',
  'tailwindcss-motion': 'CSS-only motion utilities (`@plugin` directive)',
  three: 'WebGL scenes for the on-demand 3D hero',
  zod: 'Schemas for every cross-boundary type; `z.infer` for the type',
  // devDependencies
  'spdx-license-ids': 'SPDX ids for `init --license`',
  '@anthropic-ai/sdk': 'The `vibe-test` harness (dev only)',
  '@astrojs/check': '`npm run check:astro` diagnostics',
  '@astrojs/sitemap': 'Sitemap generation at build',
  '@axe-core/playwright': 'Axe accessibility passes in the browser specs',
  '@fontsource-variable/bricolage-grotesque': 'Self-hosted webfont for a look preset',
  '@guidepup/virtual-screen-reader': 'Screen-reader layer in tests',
  '@lhci/cli': 'Lighthouse CI',
  '@playwright/test': 'Visual, a11y and keyboard specs (`tests/visual/`)',
  '@testing-library/jest-dom': 'DOM matchers for component tests',
  '@testing-library/react': 'Behavior tests for React islands',
  '@testing-library/user-event': 'User-interaction simulation in tests',
  '@types/node': 'Node typings',
  '@types/react': 'React typings',
  '@types/react-dom': 'React DOM typings',
  '@types/three': 'Three.js typings for the 3D hero',
  '@typescript-eslint/eslint-plugin': 'ESLint TypeScript rules',
  '@typescript-eslint/parser': 'ESLint TypeScript parser',
  '@vite-pwa/astro': 'PWA + service worker + offline cache',
  '@vitest/expect': 'Vitest assertion typings',
  eslint: 'Lint (`npm run lint`)',
  'eslint-plugin-jsx-a11y': 'Static accessibility lint for JSX',
  'eslint-plugin-react-hooks': 'Hooks rules for islands',
  fontkit: 'Outlines the wordmark font for the brand kit (`npm run brand:kit`)',
  jsdom: 'DOM environment for Vitest',
  'npm-run-all': 'Runs `check` sub-scripts in parallel and in series',
  pagefind: 'Static site search index built after `astro build`',
  sharp: 'Image processing at build',
  typescript: 'Strict mode',
  vitest: 'Tests',
  prettier: 'Formatting (`npm run format:check`)',
  'prettier-plugin-astro': 'Prettier support for `.astro` files',
};

/**
 * Names in `pkg` that have no entry in ROLES.
 * @param {{dependencies?: Record<string,string>, devDependencies?: Record<string,string>}} pkg
 */
export function missingRoles(pkg) {
  const names = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})];
  return names.filter((n) => !(n in ROLES));
}

/**
 * Render the block (markers included) for the given package.json content.
 * Throws when a package has no role so a new dependency cannot go undocumented.
 */
export function renderStackBlock(pkg) {
  const missing = missingRoles(pkg);
  if (missing.length > 0) {
    throw new Error(
      `No role for: ${missing.join(', ')}. ` +
        'Add a one-line role to ROLES in scripts/sync-stack-versions.mjs, then run npm run gen:stack.',
    );
  }
  const rows = [];
  for (const [name, version] of Object.entries(pkg.dependencies ?? {})) {
    rows.push(`| \`${name}\` | \`${version}\` | ${ROLES[name]} |`);
  }
  for (const [name, version] of Object.entries(pkg.devDependencies ?? {})) {
    rows.push(`| \`${name}\` (dev) | \`${version}\` | ${ROLES[name]} |`);
  }
  if (pkg.engines?.node) {
    rows.push(`| \`node\` (engines) | \`${pkg.engines.node}\` | Runtime |`);
  }
  const scripts = Object.keys(pkg.scripts ?? {})
    .map((s) => `\`${s}\``)
    .join(', ');
  return [
    START,
    '<!-- Generated from package.json by scripts/sync-stack-versions.mjs. Do not edit by hand; run `npm run gen:stack`. -->',
    '',
    '| Package | Version | Role |',
    '|---|---|---|',
    ...rows,
    '',
    `npm scripts (see \`package.json\`): ${scripts}.`,
    END,
  ].join('\n');
}

/** Replace version cells (second column of table rows) so only structure remains. */
export function maskVersions(block) {
  return block.replace(/^(\| `[^`]+`(?: \((?:dev|engines)\))? \| )`[^`]*`( \|)/gm, '$1`<v>`$2');
}

/** The block (markers included) found in `text`, or null when markers are absent. */
export function extractBlock(text) {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start === -1 || end === -1 || end < start) return null;
  return text.slice(start, end + END.length);
}

/**
 * Human-readable list of packages whose version in `block` differs from `pkg`.
 * Informational only: version drift never fails the drift test.
 */
export function versionDrift(pkg, block) {
  const out = [];
  const current = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  for (const m of block.matchAll(/^\| `([^`]+)`(?: \(dev\))? \| `([^`]*)` \|/gm)) {
    const [, name, version] = m;
    if (name in current && current[name] !== version) {
      out.push(`${name}: table says ${version}, package.json has ${current[name]}`);
    }
  }
  return out;
}

/** Splice a freshly rendered block into `text`. Returns null when markers are missing. */
export function applyBlock(text, block) {
  const existing = extractBlock(text);
  return existing === null ? null : text.replace(existing, () => block);
}

/**
 * Write or check every target. Returns the process exit code.
 * @param {{check?: boolean, root?: string, log?: (m: string) => void, error?: (m: string) => void}} [opts]
 */
export function run({
  check = false,
  root = repoRoot,
  log = console.log,
  error = console.error,
} = {}) {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
  const block = renderStackBlock(pkg);
  let code = 0;
  for (const rel of TARGETS) {
    const path = join(root, rel);
    const text = readFileSync(path, 'utf-8');
    const next = applyBlock(text, block);
    if (next === null) {
      error(`${rel}: missing ${START} / ${END} markers`);
      code = 1;
    } else if (next === text) {
      log(`${rel}: up to date`);
    } else if (check) {
      error(`${rel}: stack table is out of date. Run: npm run gen:stack`);
      code = 1;
    } else {
      writeFileSync(path, next);
      log(`${rel}: updated`);
    }
  }
  return code;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exitCode = run({ check: process.argv.includes('--check') });
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}
