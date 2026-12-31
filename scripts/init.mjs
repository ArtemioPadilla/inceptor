#!/usr/bin/env node
/**
 * create-inceptor-app — genera un proyecto LEAN a partir de este scaffold.
 *
 *   node scripts/init.mjs --name my-app --archetype static --out ../my-app \
 *     [--repo owner/repo] [--lang en|es] [--site https://example.com] \
 *     [--accent '#d6006f'] [--look editorial|bold|product] \
 *     [--direction swiss|editorial|…] [--seed <s>] [--set axis=value]… \
 *     [--avoid ../other/design/dna.json,…] [--registry ~/dna.jsonl] [--highlight] \
 *     [--license MIT]
 *
 * The licence has no default: at a terminal it is asked for, and without an answer
 * the project declares none.
 * Copia un subconjunto *core* (UI ~18, lib, stores/theme, islas de infra,
 * layout, landing mínima), renombra/de-brandea, y deja `npm run check` verde.
 * Archetypes: static | backend-node | backend-flask.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { accentHex, parseAccent, rebrandCss } from './accent.mjs';
import { fallbackFaces } from './font-fallbacks.mjs';
import { SPDX_LIST, askLicence, licenceText, notices, spdxId } from './lib/licence.mjs';
import { LOOKS, fontPackages, heroNeeds, landing, lookCss } from './looks.mjs';
import {
  PAIRINGS,
  cloneOf,
  dealDna,
  dnaFontPackages,
  readDnas,
  hash,
  themeColors,
  writeDna,
} from './design-dna.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// --- args ---
const args = process.argv.slice(2);
const flag = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const name = flag('name', 'my-app');
const archetype = flag('archetype', 'static');
const out = flag('out', null);
// Strip diacritics before slugging so "Buró del Pueblo" → "buro-del-pueblo"
// (not "bur-del-pueblo"): NFD splits "ó" into "o" + U+0301, which we drop.
const slug = name
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+|-+$/g, '');
const ident = slug.replace(/-/g, '_');
const repoSlug = flag('repo', `your-org/${slug}`);
// UI language of the generated shell (<html lang>, landing copy, FeedbackFAB).
const lang = flag('lang', 'en');
// Production origin (no trailing slash) → astro `site`, sitemap, robots.txt.
const site = flag('site', null)?.replace(/\/+$/, '') ?? null;

// Brand colour (#hex or oklch(L C H)): its hue re-brands the palette and the
// favicon. Without it the template's emerald is kept.
const accent = flag('accent', null);
let accentHue = null;
if (accent !== null) {
  try {
    accentHue = parseAccent(accent).h;
  } catch (err) {
    console.error(`✗ --accent inválido: ${err.message}`);
    process.exit(1);
  }
}
// Design DNA (Epic 30, scripts/design-dna.mjs): a direction from
// docs/design/directions.md, varied per project by a seed (the name by
// default) and moved away from earlier projects (--avoid, --registry). It
// sets the type pairing, scale, shape, depth, density, motion, neutrals,
// texture, colour harmony and, without --accent, the brand hue. Without
// --direction the scaffold's look is kept and the design round deals one.
const direction = flag('direction', null);
let dna = null;
if (direction !== null) {
  const set = {};
  args.forEach((a, i) => {
    if (a === '--set' && args[i + 1]) {
      const [axis, value] = args[i + 1].split('=');
      set[axis] = value;
    }
  });
  // DESIGN_DNA_REGISTRY: one registry for every project this person generates.
  const registry = flag('registry', process.env.DESIGN_DNA_REGISTRY ?? null);
  const avoid = readDnas([...flag('avoid', '').split(',').filter(Boolean), ...(registry ? [registry] : [])]);
  try {
    dna = dealDna({ direction, seed: flag('seed', name), set, accentHue, avoid });
  } catch (err) {
    console.error(`✗ ${err.message}`);
    process.exit(1);
  }
  if (accentHue === null) accentHue = dna.hue;
  const clone = cloneOf(dna);
  if (clone) console.warn(`⚠ design DNA: --accent + ${dna.axes.pairing} + ${dna.axes.shape} reads as a copy of ${clone}`);
}
const brandHex = accentHue === null ? '#10b981' : accentHex(accentHue);
// Browser toolbar colour per theme: the page background (the template's neutral
// greys, or the design DNA's tinted ones), so it joins the header.
const { light: themeLight, dark: themeDark } = themeColors(
  dna ?? { hue: 0, axes: { neutral: 'pure', harmony: 'complementary', depth: 'soft', texture: 'none' } },
);
// Starting landing built from the marketing blocks (scripts/looks.mjs). Without
// it the minimal landing is kept; a direction brings its own starting look.
const look = flag('look', dna?.look ?? null);
// The headline's painted closing phrase (HighlightHeadline): off unless asked for (SLOP-15).
const highlight = args.includes('--highlight');
if (look !== null && !Object.hasOwn(LOOKS, look)) {
  console.error(`✗ --look inválido: ${look} (usa ${Object.keys(LOOKS).join(' | ')})`);
  process.exit(1);
}
// Display, text and mono font packages the layout imports.
const FONT_PACKAGES = dna
  ? dnaFontPackages(dna)
  : look === null
    ? ['@fontsource-variable/fraunces', '@fontsource-variable/hanken-grotesk', '@fontsource-variable/jetbrains-mono']
    : fontPackages(look);

if (!out) {
  console.error('✗ Falta --out <dir>. Ej: node scripts/init.mjs --name app --archetype static --out ../app');
  process.exit(1);
}
if (!['en', 'es'].includes(lang)) {
  console.error(`✗ --lang inválido: ${lang} (usa en | es)`);
  process.exit(1);
}
if (site !== null && !/^https?:\/\/[^/]+$/.test(site)) {
  console.error(`✗ --site debe ser un origen, p.ej. https://example.com (recibido: ${site})`);
  process.exit(1);
}
if (!['static', 'backend-node', 'backend-flask'].includes(archetype)) {
  console.error(`✗ --archetype inválido: ${archetype} (usa static | backend-node | backend-flask)`);
  process.exit(1);
}
if (existsSync(out)) {
  console.error(`✗ El destino ya existe: ${out}`);
  process.exit(1);
}

// The licence (#554): --license, or a question when somebody is at the terminal. With
// neither, the project declares none. Last of the checks, and before anything is written.
const licenceFlag = args.indexOf('--license');
let licenceAnswer = licenceFlag >= 0 ? (args[licenceFlag + 1] ?? '') : null;
const misspelt = args.find((a) => /^--licen[sc]e=|^--licence$/.test(a));
if (licenceAnswer === null && !misspelt && process.stdin.isTTY && process.stdout.isTTY) {
  licenceAnswer = (await askLicence(name)) || null;
}
const licence = licenceAnswer === null ? null : spdxId(licenceAnswer);
if (misspelt || (licenceAnswer !== null && licence === null)) {
  console.error(
    `✗ Licencia no reconocida: ${misspelt ?? (licenceAnswer || '(vacía)')}. Se escribe --license <identificador SPDX> (${SPDX_LIST}), p. ej. MIT, Apache-2.0 o GPL-3.0-only; sin --license no se declara ninguna.`,
  );
  process.exit(1);
}
const licenceBody = licence && licenceText(licence, { year: new Date().getFullYear(), name });

const CORE_UI = [
  'button', 'input', 'label', 'textarea', 'form', 'card', 'alert', 'callout',
  'skeleton', 'spinner', 'badge', 'separator', 'table', 'data-table', 'select',
  'dialog', 'toast', 'dropdown-menu',
];
// disposer + use-client-preference back the island rules in the generated CLAUDE.md.
const LIB = ['utils', 'api', 'href', 'flags', 'report-issue', 'queryClient', 'disposer', 'use-client-preference'];

// --- helpers ---
const dst = (p) => join(out, p);
// Copia con de-brand: reemplaza el nombre interno del scaffold por el del
// proyecto en strings/comentarios. No-op en archivos sin referencias.
const copied = new Set();
function copy(rel) {
  const src = join(ROOT, rel);
  if (!existsSync(src)) return;
  copied.add(rel);
  mkdirSync(dirname(dst(rel)), { recursive: true });
  const text = readFileSync(src, 'utf8')
    .replaceAll('the Inceptor integration of this Astro+React UI template', `the issue-driven development of the ${name} project`)
    .replaceAll('Inceptor', name)
    .replaceAll('ArtemioPadilla/inceptor', repoSlug)
    // Inside JS identifiers (`W.__inceptor_diag`) a hyphenated slug is a
    // syntax error, so use an identifier-safe variant there.
    .replace(/(?<=[\w$])inceptor|inceptor(?=[\w$])/g, ident)
    .replaceAll('inceptor', slug);
  writeFileSync(dst(rel), text);
}
// Copy without de-branding: docs about the scaffold itself (the UX playbook,
// its references and the direction catalogue) link to the scaffold's research
// by URL, which copy() would rewrite to the new project's repository.
function copyAsIs(rel) {
  const src = join(ROOT, rel);
  if (!existsSync(src)) return;
  copied.add(rel);
  mkdirSync(dirname(dst(rel)), { recursive: true });
  cpSync(src, dst(rel));
}
function write(rel, content) {
  mkdirSync(dirname(dst(rel)), { recursive: true });
  writeFileSync(dst(rel), content);
}

// Follow local imports (`@/…` and relative) of every copied src/ file and copy
// whatever they pull in, so a core component that grows a new internal
// dependency in the template (e.g. data-table → action-bar, use-listing,
// i18n) can't silently break the generated project's type-check.
const IMPORT_RE = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
const RESOLVE_EXTS = ['', '.ts', '.tsx', '.astro', '/index.ts', '/index.tsx'];
function resolveLocal(spec, fromRel) {
  let base;
  if (spec.startsWith('@/')) base = `src/${spec.slice(2)}`;
  else if (spec.startsWith('.')) base = posix.join(posix.dirname(fromRel), spec);
  else return null;
  for (const ext of RESOLVE_EXTS) {
    const p = join(ROOT, base + ext);
    if (existsSync(p) && statSync(p).isFile()) return base + ext;
  }
  return null;
}
function copyImportClosure() {
  const queue = [...copied].filter((f) => f.startsWith('src/') && /\.(tsx?|astro)$/.test(f));
  while (queue.length) {
    const rel = queue.shift();
    for (const [, spec] of readFileSync(join(ROOT, rel), 'utf8').matchAll(IMPORT_RE)) {
      const dep = resolveLocal(spec, rel);
      if (!dep || copied.has(dep) || !/\.(tsx?|astro)$/.test(dep)) continue;
      copy(dep);
      queue.push(dep);
    }
  }
}

console.log(`→ Generando ${name} (${archetype}) en ${out}…`);
mkdirSync(out, { recursive: true });

// --- reusable copies (self-contained: solo dependen de @/lib/utils, base-ui, etc.) ---
copy('src/styles/global.css');
copyAsIs('components.json');
if (accentHue !== null) {
  writeFileSync(dst('src/styles/global.css'), rebrandCss(readFileSync(dst('src/styles/global.css'), 'utf8'), accentHue));
}
if (look !== null) {
  const { display } = LOOKS[look];
  // The DNA's hero (HeroMedia kinds) replaces the look's own hero block.
  const { blocks, assets, islands } = heroNeeds(look, dna?.axes.hero ?? null, dna?.axes.composition ?? 'stack');
  // The look's display face: its stack and, for a face the template does not
  // ship, fallback faces computed from the font file.
  const faces = display.file
    ? fallbackFaces(readFileSync(join(ROOT, 'node_modules', display.pkg, 'files', display.file)), { family: display.family, kind: 'sans' })
    : '';
  writeFileSync(dst('src/styles/global.css'), lookCss(readFileSync(dst('src/styles/global.css'), 'utf8'), look, faces));
  for (const block of blocks) copy(`src/components/blocks/${block}.astro`);
  for (const asset of assets) copy(`src/assets/blocks/${asset}`);
  for (const island of islands) copy(`src/components/islands/${island}.tsx`);
}
for (const f of LIB) copy(`src/lib/${f}.ts`);
copy('src/lib/api.test.ts');
copy('src/stores/theme.ts');
for (const c of CORE_UI) copy(`src/components/ui/${c}.tsx`);
copy('src/components/ui/use-data-table-url-state.ts');
copy('src/components/islands/ErrorBoundary.tsx');
copy('src/components/islands/QueryProvider.tsx');
copy('src/components/common/ThemeToggle.astro');
copy('src/components/common/FeedbackFAB.astro');
copy('src/components/ui/slider-field.tsx');
copy('src/components/ui/command-palette.tsx');
copyImportClosure();
for (const f of ['vitest.config.ts', 'vitest.setup.ts', '.prettierrc.json', '.prettierignore', '.editorconfig', '.nvmrc']) copy(f);
copy('.claude/agents/dedalo.md');
copy('.claude/commands/design.md');
copy('.claude/commands/product.md');
copy('docs/design/TEMPLATE.md');
copy('.claude/agents/prometeo.md');
copy('.claude/agents/forja.md');
copy('.claude/agents/centinela.md');
copy('.claude/checklists/ethics.json');
copy('.claude/checklists/ethics.md');
// The two lists for a person, and the doctor that says which steps are done.
// check-project.mjs looks for the template's own values, so it stays as it is.
// The lists keep their links to the template's issues: the mistakes happened there.
copyAsIs('.claude/checklists/before-merge.md');
copyAsIs('.claude/checklists/new-project.md');
copyAsIs('.claude/checklists/quality-numbers.md');
// Before a release that matters. The sessions of the template are not the project's.
copyAsIs('docs/runbooks/try-it.md');
if (existsSync(dst('docs/runbooks/try-it.md')))
  writeFileSync(
    dst('docs/runbooks/try-it.md'),
    readFileSync(dst('docs/runbooks/try-it.md'), 'utf8').replace(/(\n\| -+ \|.*\n)(?:\|.*\n)+$/, '$1'),
  );
copy('docs/governance/branch-protection.md');
copy('.github/PULL_REQUEST_TEMPLATE.md');
/** Replace text in a copied file, and stop if the template no longer has it. */
function change(rel, pairs) {
  let text = readFileSync(dst(rel), 'utf8');
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`init.mjs: ${rel} no longer says: ${from}`);
    text = text.replace(from, () => to);
  }
  writeFileSync(dst(rel), text);
}
// GitHub waits forever for a required check that nothing reports, so the command
// that protects main names only the jobs rewriteCi() leaves.
change('docs/governance/branch-protection.md', [
  [
    '      "Lint workflows (actionlint)",\n      "server-node tests",\n      "server-flask tests"\n',
    `      "Lint workflows (actionlint)"${archetype === 'static' ? '' : ',\n      "server tests"'}\n`,
  ],
  [
    'A generated project keeps only the checks it has: the first two, plus\n`server tests` if it has a backend.\n\n',
    '',
  ],
  [
    'name blocks every PR. `src/tests/deploy-after-ci.test.ts` compares this list\n  with the workflow.',
    'name blocks every PR.',
  ],
]);
change('.github/PULL_REQUEST_TEMPLATE.md', [
  [
    '`npm run ship` fills this in; by hand, paste what `node scripts/check-tdd.mjs`\nprints.',
    'Paste what `node scripts/check-tdd.mjs` prints.',
  ],
  [' (`npm run check`, `ux:check` for tier 1, `a11y` for tier 2)', ' (`npm run check`)'],
  ['`npm run ship` copies them from the\ncommit; by hand, paste', 'Paste'],
]);
copy('scripts/doctor.sh');
copy('scripts/check-tdd.mjs');
// The test of how each must breaks, which forja names and centinela looks for.
copy('scripts/break-lines.mjs');
// The three lines of a fix, and what reads them.
copy('scripts/fix-lines.mjs');
copy('scripts/lib/bug-lines.mjs');
// What comes next, and what a phase leaves when it closes.
copy('scripts/monday.mjs');
copy('scripts/lib/phase.mjs');
copyAsIs('docs/runbooks/retro.md');
// The risk map is data about paths, so a generated project gets one of its own.
copy('scripts/risk-map.mjs');
write('.claude/risk-map.json', readFileSync(join(ROOT, 'templates/risk-map.json'), 'utf8'));
copyAsIs('scripts/check-project.mjs');
copy('scripts/check-labels.mjs');
{
  // One label belongs to work that only the template has.
  const labels = dst('scripts/check-labels.mjs');
  writeFileSync(labels, readFileSync(labels, 'utf8').replace(/ {2}\{\s+name: 'audit',[^}]*\},\n/g, ''));
}
copy('.claude/checklists/forbidden-imports.json');
copy('docs/decisions/TEMPLATE.md');
copy('.github/workflows/ci.yml');
// The secret check and the hook `npm install` puts in place.
copy('scripts/check-secrets.mjs');
copy('scripts/install-hooks.mjs');
// What deploy.yml asks the published site with, and how to go back.
copy('scripts/check-published.mjs');
copy('docs/runbooks/rollback.md');
// The alarm for a red main. A generated project has no visual run to watch.
copy('scripts/ci-alert.mjs');
copy('.github/workflows/ci-alert.yml');
{
  const alert = dst('.github/workflows/ci-alert.yml');
  // Nor the template's second publish, on Cloudflare (#570).
  writeFileSync(
    alert,
    readFileSync(alert, 'utf8')
      .replace(", 'Visual regression'", '')
      .replace(", 'Deploy to Cloudflare'", ''),
  );
}
// CI cost guardrails (#334): the rules file for agents, its runbook, the
// scripts ci.yml calls (breaker + changes gate) and the opt-in hook. ci.yml
// would fail on day one without the scripts, so they travel together.
for (const f of [
  'AGENTS.md',
  'docs/runbooks/ci-cost.md',
  'scripts/ci-budget.mjs',
  'scripts/ci-changes.mjs',
  '.claude/hooks/ci-push-guard.mjs',
  '.claude/hooks/guard-paths.mjs',
  '.claude/hooks/design-slop-on-edit.mjs',
  '.claude/ownership.json',
  '.claude/settings.json',
  '.claude/settings.example.json',
]) copy(f);
// Brand kit (#349): the logo as files that can leave the repo. The config
// starts from what init knows (name, display font, favicon, accent) and is
// meant to be edited once the project has a real mark.
copy('scripts/brand-kit.mjs');
{
  const dnaDisplay = dna ? PAIRINGS[dna.axes.pairing].display : null;
  const displayPkg = dnaDisplay?.pkg ?? LOOKS[look ?? 'editorial'].display.pkg;
  const file = dnaDisplay?.file ?? `${displayPkg.split('/').pop()}-latin-wght-normal.woff2`;
  // A static face ships one weight (400); a variable one draws the wordmark at 700.
  const weight = dnaDisplay && dnaDisplay.cssFamily === dnaDisplay.family ? 400 : 700;
  write('brand-kit.config.json', JSON.stringify({
    name,
    lang: 'en',
    wordmark: { text: name, font: `node_modules/${displayPkg}/files/${file}`, weight, tracking: -0.01 },
    symbol: 'public/favicon.svg',
    ink: '#0a0a0a',
    paper: '#ffffff',
    negative: {},
    oneInk: { drop: [], allowance: 0.05 },
    palette: [
      { name: 'Brand', hex: brandHex, use: 'The mark, actions' },
      { name: 'Ink', hex: '#0a0a0a', use: 'Text, one-ink versions' },
      { name: 'Paper', hex: '#ffffff', use: 'Backgrounds, reversed versions' },
    ],
    type: [{ use: 'Logo and display', family: displayPkg.split('/').pop(), licence: 'TODO(agent): check the licence in node_modules/' + displayPkg }],
    notes: [],
  }, null, 2) + '\n');
}
// Design system tooling (Epic 30): the DNA engine and its catalogue, the slop
// scanner, the rendered-page review, the skills that drive them, the critic
// and the playbook they cite. Copied whether or not --direction was given:
// the design round deals a DNA with the same engine.
for (const f of [
  'scripts/design-dna.mjs',
  'scripts/design-companion.mjs',
  'scripts/design-companion-client.mjs',
  'scripts/design-companion.html',
  'scripts/lib/design-catalog.mjs',
  'scripts/font-fallbacks.mjs',
  'scripts/accent.mjs',
  'scripts/design-slop.mjs',
  'scripts/lib/design-slop.mjs',
  'scripts/design-review.mjs',
  'scripts/lib/design-lint.mjs',
  'scripts/lib/design-runtime.mjs',
  'scripts/design-rule.mjs',
  'scripts/check-classes.mjs',
  'scripts/lib/unresolved-classes.mjs',
  '.claude/agents/momo.md',
  '.claude/skills/criteria-check/SKILL.md',
  '.claude/skills/design-direction/SKILL.md',
  '.claude/skills/frontend-craft/SKILL.md',
  '.claude/skills/frontend-craft/figures.md',
  '.claude/skills/ux-patterns/SKILL.md',
  '.claude/skills/design-review/SKILL.md',
  '.claude/skills/test-design/SKILL.md',
]) copy(f);
for (const f of [
  'docs/design/companion.md',
  'docs/design/directions.md',
  'docs/design/ux-ui-playbook.md',
  'docs/design/references.md',
]) copyAsIs(f);
// The copied runbook is the template's: drop the table rows for workflows a
// generated project does not have, so it only claims what exists.
{
  const rb = dst('docs/runbooks/ci-cost.md');
  writeFileSync(
    rb,
    readFileSync(rb, 'utf8')
      .split('\n')
      .filter((l) => !/`visual\.yml`|`tauri-\*\.yml`/.test(l))
      .join('\n'),
  );
}

// --- templated files ---
const TEMPLATE_PKG = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const TEMPLATE_VERSIONS = { ...TEMPLATE_PKG.dependencies, ...TEMPLATE_PKG.devDependencies };
function pick(names) {
  return Object.fromEntries(names.map((n) => {
    const v = TEMPLATE_VERSIONS[n];
    if (!v) throw new Error(`init.mjs: ${n} is not a dependency of the template package.json`);
    return [n, v];
  }));
}
const backend = archetype !== 'static';
for (const file of ['scripts/check-budgets.mjs', 'scripts/lib/bundle-graph.mjs', 'scripts/lib/bundle-graph.d.mts']) {
  copy(file);
}
// The three archetypes share the same generated frontend. Only the optional
// WebGL hero hydrates React on the starter route (63.7 kB gz measured).
const sceneHero = dna?.axes.hero === 'scene3d';
write('performance-budgets.json', JSON.stringify({
  '//': 'Measure new routes with npm run check:budgets -- --report. Set their own budgets with about 5% headroom and never raise a limit to absorb a regression.',
  groups: {
    home: { pages: ['/'], maxStaticJsGzKb: sceneHero ? 67 : 1, dominantChunk: sceneHero ? 'client' : 'none' },
  },
}, null, 2) + '\n');
write('package.json', JSON.stringify({
  name: slug,
  type: 'module',
  version: '0.1.0',
  // npm's word for "no licence": nobody may reuse the code until one is chosen.
  license: licence ?? 'UNLICENSED',
  engines: TEMPLATE_PKG.engines,
  scripts: {
    dev: 'astro dev',
    build: 'astro build',
    preview: 'astro preview',
    'check:astro': 'astro check',
    'check:budgets': 'node scripts/check-budgets.mjs',
    'check:classes': 'node scripts/check-classes.mjs',
    'check:secrets': 'node scripts/check-secrets.mjs --all',
    'new-issue': 'bash scripts/new-issue.sh',
    doctor: 'bash scripts/doctor.sh',
    monday: 'node scripts/monday.mjs',
    // Tolerates a missing script: a Dockerfile often copies only package.json.
    prepare: `node -e "import('./scripts/install-hooks.mjs').catch(() => {})"`,
    check: 'npm-run-all --parallel check:astro type-check test check:secrets --serial build check:budgets check:classes',
    'type-check': 'tsc --noEmit',
    test: 'vitest run',
    format: 'prettier --write .',
    'brand:kit': 'node scripts/brand-kit.mjs',
    'design:companion': 'node scripts/design-companion.mjs',
    'design:dna': 'node scripts/design-dna.mjs',
    'design:review': 'node scripts/design-review.mjs',
    'design:rule': 'node scripts/design-rule.mjs',
    'design:slop': 'node scripts/design-slop.mjs',
  },
  // Versions come from the template's own package.json so the generated
  // project can never drift from what this repo actually builds and tests
  // with (drift once paired TS 5 with ignoreDeprecations: '6.0' → TS5103).
  dependencies: pick([
    '@astrojs/check', '@astrojs/react', '@astrojs/sitemap', '@base-ui/react',
    ...FONT_PACKAGES,
    '@hookform/resolvers', '@nanostores/react', '@tailwindcss/vite',
    '@tanstack/query-persist-client-core', '@tanstack/react-query',
    '@tanstack/react-table', '@tanstack/react-virtual', 'astro',
    'class-variance-authority', 'clsx', 'idb-keyval', 'lucide-react', 'motion',
    'nanostores', 'react', 'react-day-picker', 'react-dom', 'react-hook-form',
    'recharts', 'tailwind-merge', 'tailwindcss', 'tailwindcss-motion', 'zod',
    // three.js only for the WebGL hero (loaded on demand by Hero3D).
    ...(dna?.axes.hero === 'scene3d' ? ['three'] : []),
  ]),
  devDependencies: pick([
    '@axe-core/playwright', '@playwright/test', '@testing-library/jest-dom', '@testing-library/react',
    '@testing-library/user-event', '@types/node', '@types/react',
    '@types/react-dom', 'fontkit', 'jsdom', 'npm-run-all', 'prettier',
    'prettier-plugin-astro', 'sharp', 'typescript', 'vitest',
    ...(dna?.axes.hero === 'scene3d' ? ['@types/three'] : []),
  ]),
}, null, 2) + '\n');

write('astro.config.mjs', `import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const BASE = process.env.ASTRO_BASE || '/';

export default defineConfig({
  site: '${site ?? 'https://example.com'}',${site ? '' : ' // TODO(agent): production origin — feeds the sitemap and public/robots.txt'}
  base: BASE,
  // Astro 7 would drop the space between inline elements on separate lines.
  compressHTML: true,
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    // The browsers Tailwind v4 supports. Without a target, the CSS loses the
    // prefixes that Safari 17 and older need.
    build: { cssTarget: ['chrome111', 'edge111', 'firefox128', 'safari16.4', 'ios16.4'] },
  },
  output: 'static',
});
`);

write('tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler',
    strict: true, skipLibCheck: true, jsx: 'react-jsx', baseUrl: '.',
    // TS6 errors on the deprecated baseUrl unless this is present (same as
    // the template's own tsconfig).
    ignoreDeprecations: '6.0',
    paths: { '@/*': ['./src/*'] },
  },
  include: ['src/**/*'],
}, null, 2) + '\n');

write('src/env.d.ts', '/// <reference types="astro/client" />\n');

write('src/components/common/SiteHeader.astro', `---
import ThemeToggle from './ThemeToggle.astro';
import { withBase } from '@/lib/href';
// TODO(agent): the page's sections or routes, e.g. { href: '/#mapa', label: 'Mapa' }.
const nav: { href: string; label: string }[] = [];
---
<header class="glass glass-bar sticky top-0 z-40 border-b border-border/60 pt-[env(safe-area-inset-top)]">
  <nav class="mx-auto flex max-w-6xl items-center gap-3 px-5 py-2.5">
    <a href={withBase('/')} class="inline-flex min-h-11 items-center font-display text-lg font-semibold tracking-tight text-foreground">
      ${name}
    </a>
    <div class="ml-auto flex items-center gap-1 font-mono text-xs sm:text-sm">
      {nav.map((n) => (
        <a href={withBase(n.href)} class="inline-flex min-h-11 items-center rounded-md px-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">{n.label}</a>
      ))}
      <span class="ml-1"><ThemeToggle lang="${lang}" /></span>
    </div>
  </nav>
</header>
`);

write('src/layouts/BaseLayout.astro', `---
// Self-hosted fonts (#327): no request to a third party, so no visitor IP
// leaves for Google Fonts and a strict CSP needs no extra host. Variable
// files: one request per family, fetched per unicode-range.
${FONT_PACKAGES.map((pkg) => `import '${pkg}';`).join('\n')}
import '../styles/global.css';
import FeedbackFAB from '../components/common/FeedbackFAB.astro';
import SiteHeader from '../components/common/SiteHeader.astro';
import { withBase } from '../lib/href';
interface Props { title?: string; description?: string; lang?: 'es' | 'en'; }
const { title = '${name}', description = '', lang = '${lang}' } = Astro.props;
---
<!doctype html>
<html lang={lang}>
  <head>
    <meta charset="UTF-8" />
    <style is:inline>
      @view-transition {
        navigation: auto;
      }
    </style>
    <meta name="theme-color" content="${themeLight}" data-light="${themeLight}" data-dark="${themeDark}" />
    <script is:inline>
      (function () {
        try {
          const s = localStorage.getItem('theme');
          const d = window.matchMedia('(prefers-color-scheme: dark)').matches;
          const dark = s === 'dark' || (s === null && d);
          if (dark) document.documentElement.classList.add('dark');
          // The browser toolbar follows the resolved theme, not only the OS preference.
          const m = document.querySelector('meta[name="theme-color"][data-dark]');
          if (m) m.setAttribute('content', dark ? m.dataset.dark : m.dataset.light);
        } catch (_) {}
      })();
    </script>
    <!-- The commit this was built from: deploy.yml looks for it on the published site. -->
    <meta name="build-sha" content={import.meta.env.PUBLIC_BUILD_SHA || 'dev'} />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="description" content={description} />
    <title>{title}</title>
    <link rel="icon" type="image/svg+xml" href={withBase('/favicon.svg')} />
  </head>
  <body class="relative min-h-screen bg-background text-foreground antialiased">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
    >${lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a>
    <SiteHeader />
    <slot />
    <FeedbackFAB lang={lang} />
  </body>
</html>
`);

write('src/pages/index.astro', look !== null ? landing(look, { name, lang, hero: dna?.axes.hero ?? null, composition: dna?.axes.composition ?? 'stack', highlight, seed: dna ? hash(`${dna.seed}`) % 1000 : 7 }) : `---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="${name}">
  <main id="main" class="mx-auto max-w-3xl px-5 py-24 text-center">
    <h1 class="font-display text-5xl font-semibold tracking-tight text-foreground">${name}</h1>
    <p class="mt-4 text-lg text-muted-foreground">
      ${lang === 'es'
        ? 'Tu nuevo proyecto, listo. Edita <code class="font-mono">src/pages/index.astro</code> y empieza.'
        : 'Your new project is ready. Edit <code class="font-mono">src/pages/index.astro</code> to get started.'}
    </p>
  </main>
</BaseLayout>
`);

write('.nvmrc', '22\n');
// robots.txt: the deploy workflow serves under /${slug}/ by default (ASTRO_BASE).
write('public/robots.txt', site
  ? `User-agent: *\nAllow: /\n\n# Deploy base /${slug}/ (ASTRO_BASE in .github/workflows/deploy.yml)\nSitemap: ${site}/${slug}/sitemap-index.xml\n`
  : `User-agent: *\nAllow: /\n\n# TODO(agent): point at the production sitemap (deploy base included), e.g.\n# Sitemap: https://example.com/${slug}/sitemap-index.xml\n`);
write('.gitignore', '.env\n.env.*\n!.env.example\n*.pem\n*.key\n*.p8\n*.p12\n*.pfx\n*.cer\n*.crt\n*.der\n*.jks\n*.keystore\n*.ppk\nid_rsa\nid_ed25519\nkaggle.json\nnode_modules/\ndist/\n.astro/\n*.log\nbrand-kit/\n/design-review/\n/design-review-*/\n/.inceptor/design-companion/\n');
write('.env.example', `PUBLIC_REPO_SLUG=${repoSlug}\n${backend ? 'PUBLIC_API_BASE=\n' : ''}PUBLIC_BUILD_SHA=dev\nPUBLIC_VERSION=dev\n`);
// public/ con un favicon mínimo
write('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="${brandHex}"/></svg>\n`);

// minimal README
write('README.md', `# ${name}\n\nGenerado con create-inceptor-app (archetype: \`${archetype}\`).\n\n\`\`\`bash\nnpm install\nnpm run dev      # http://localhost:4321\nnpm run check    # gate: astro check + type-check + tests + build\n\`\`\`\n\n> CI y deploy instalan con \`npm ci\`: haz commit de \`package-lock.json\` tras el primer \`npm install\`. Si npm 10.9 truena con \`Cannot read properties of null (reading 'edgesOut')\`, genera el lockfile con \`npx npm@11 install\`.\n\nRecetas (auth, IA, hosting): https://github.com/ArtemioPadilla/inceptor/tree/main/docs/recipes\n\n## Licence\n\n${licence ?? 'None chosen yet, so nobody may reuse the code.'}\nThe code copied from the template keeps its notices in \`THIRD-PARTY-NOTICES.md\`;\n\`docs/licences.md\` says which licence covers each piece.\n`);

// --- licence (#554) ---
if (licenceBody) write('LICENSE', licenceBody);
// Written, not copied: copy() would put the new project's name on somebody else's notice.
write('THIRD-PARTY-NOTICES.md', notices(readFileSync(join(ROOT, 'LICENSE'), 'utf8')));
copyAsIs('docs/licences.md');
// The interface strings of the template name its licence, ready for a footer.
for (const [file, was, says] of [
  ['src/i18n/en.ts', "license: 'MIT License',", licence ? `${licence} License` : ''],
  ['src/i18n/en.ts', "license: 'MIT licensed',", licence ? `${licence} licensed` : ''],
  ['src/i18n/es.ts', "license: 'Licencia MIT',", licence ? `Licencia ${licence}` : ''],
  ['src/i18n/es.ts', "license: 'Licencia MIT',", licence ? `Licencia ${licence}` : ''],
])
  change(file, [[was, `license: '${says}',`]]);

// deploy workflow (Pages) con el slug
write('.github/workflows/deploy.yml', `name: Deploy to GitHub Pages
# Starts when CI ends on main, and publishes only if CI passed. By hand it
# publishes main, or the commit given, without waiting for CI: for emergencies,
# such as going back (docs/runbooks/rollback.md). Then the published site is
# asked for that commit.
on:
  workflow_run:
    workflows: ['CI']
    types: [completed]
    branches: [main]
  workflow_dispatch:
    inputs:
      commit:
        description: 'Commit to publish (the whole SHA). Empty publishes main.'
        required: false
        type: string
concurrency:
  group: \${{ (github.event_name == 'workflow_dispatch' || (github.event.workflow_run.conclusion == 'success' && github.event.workflow_run.event == 'push')) && 'pages' || github.run_id }}
  cancel-in-progress: false
permissions: { contents: read, pages: write, id-token: write }
jobs:
  build:
    if: >-
      \${{ github.event_name == 'workflow_dispatch' ||
          (github.event.workflow_run.conclusion == 'success' &&
           github.event.workflow_run.event == 'push' &&
           (github.event.workflow_run.run_attempt == 1 || github.event.workflow_run.head_sha == github.sha)) }}
    runs-on: ubuntu-latest
    outputs:
      sha: \${{ steps.commit.outputs.sha }}
    steps:
      - uses: actions/checkout@df4cb1c069e1874edd31b4311f1884172cec0e10 # v6
        with:
          ref: \${{ inputs.commit || github.event.workflow_run.head_sha || github.sha }}
          fetch-depth: 0
      # Its code runs here with the right to publish: only what was merged.
      - name: Only a commit of main
        run: git merge-base --is-ancestor HEAD origin/main
      - id: commit
        run: echo "sha=\$(git rev-parse HEAD)" >> "\$GITHUB_OUTPUT"
      - uses: actions/setup-node@48b55a011bda9f5d6aeb4c2d9c7362e8dae4041e # v6
        with: { node-version: '22', cache: 'npm' }
      - run: npm ci
      - run: npm run build
        env:
          ASTRO_BASE: \${{ secrets.ASTRO_BASE || '/${slug}' }}
          PUBLIC_BUILD_SHA: \${{ steps.commit.outputs.sha }}
      - uses: actions/upload-pages-artifact@fc324d3547104276b827a68afc52ff2a11cc49c9 # v5
        with: { path: ./dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    outputs:
      url: \${{ steps.deployment.outputs.page_url }}
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5
  # A run that fails here opens or updates the alert issue (ci-alert.yml).
  verify:
    needs: [build, deploy]
    runs-on: ubuntu-latest
    # Longer than the script insists: a job that times out ends as cancelled, not failed.
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      # The script of the branch this runs on, not of the commit published.
      - uses: actions/checkout@df4cb1c069e1874edd31b4311f1884172cec0e10 # v6
      - run: node scripts/check-published.mjs
        env:
          SITE_URL: \${{ needs.deploy.outputs.url }}
          BUILD_SHA: \${{ needs.build.outputs.sha }}
          # Besides the home page: add the routes that must not break.
          ROUTES: /llms.txt /sitemap-index.xml /favicon.svg
`);

// --- agent-readable surface (llms.txt + structured identity) -------------
// The template's own llms endpoints read its content collections, which the
// generated project doesn't have — so emit simple, already-re-branded
// versions instead, plus the single-source identity file with explicit
// TODOs the instancing agent must resolve.
write('src/lib/site-meta.ts', `/**
 * ⚠️ SINGLE SOURCE of this site's machine-readable identity (llms.txt,
 * JSON-LD, default meta description). Generated by create-inceptor-app —
 * the TODO below is yours to resolve before shipping.
 */
export const SITE = {
  name: '${name}',
  // TODO(agent): replace with ${name}'s real one-line positioning. This is
  // what search engines and LLM crawlers will quote about the site.
  description: '${name} — built on the Inceptor issue-driven scaffold.',
  repoSlug: (import.meta.env.PUBLIC_REPO_SLUG as string | undefined) ?? '${repoSlug}',
  // SPDX identifier, the same as in package.json. Empty: no licence has been chosen.
  license: '${licence ?? ''}' as string,
} as const;

export const REPO_URL = \`https://github.com/\${SITE.repoSlug}\`;
`);

write('src/pages/llms.txt.ts', `import type { APIRoute } from 'astro';
import { SITE, REPO_URL } from '@/lib/site-meta';

/**
 * /llms.txt — agent-first index (llmstxt.org). Keep this in sync as routes
 * grow; an agent reads this before crawling anything else.
 */
export const GET: APIRoute = () => {
  const body = \`# \${SITE.name}

> \${SITE.description}

Source: \${REPO_URL}\${SITE.license && \` (\${SITE.license})\`}. Agent/contributor context:
\${REPO_URL}/blob/main/CLAUDE.md

## Pages

- [Home](/): TODO(agent): describe the landing page
\`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
`);

const lookNote = look === null
  ? ''
  : '\nStarting landing: generated with `--look ' + look + '` (' + LOOKS[look].summary + '),\n'
    + 'from the blocks in `src/components/blocks/`. It is a starting point, not a\n'
    + 'design: its copy is placeholder and the design round still comes first.\n';
const dnaNote = dna === null
  ? ''
  : '\nDesign DNA: direction `' + dna.direction + '`, seed `' + dna.seed + '`, hue ' + dna.hue + '° ('
    + Object.entries(dna.axes).map(([axis, value]) => axis + ' ' + value).join(', ') + ').\n'
    + 'Applied at init (`design/dna.json`, the managed block at the end of\n'
    + '`src/styles/global.css`, `DESIGN.md`). It is a placeholder until the first\n'
    + 'design round (`/design`), which deals options for this product and may replace\n'
    + 'it: the seed picked the hue, not the product.\n';
write('CLAUDE.md', `# ${name} — agent context

Generated by create-inceptor-app from the Inceptor scaffold
(https://github.com/ArtemioPadilla/inceptor). Workflow: issue → Claude Code
orchestrates dedalo (design) → prometeo (plan) → forja (implement) →
centinela (validate) → PR → merge; momo (critique) reviews built pages.
prometeo lists what an issue leaves open; write the answers in the issue, under
\`### Decisions\`, before forja starts, because forja and centinela never see
the chat. Each rejection by centinela is a comment on the issue
(\`Rejected by centinela: …\`). At the second one the work stops, and you pick: cut
scope, split it, or try a throwaway experiment. When a phase ends,
\`docs/runbooks/retro.md\`.
${lookNote}${dnaNote}
## Before the first feature

This project came out of a template and still carries values of it. \`npm run
doctor\` lists them with file and line, and \`.claude/checklists/new-project.md\`
has the eight steps, which ones an agent can do, and why each exists. Do not add
features while the name, the address or the look are still the template's.

- Run \`/product\` before the design: ten questions, each with an answer to
  correct, that write \`docs/PRODUCT.md\`: who this is for, what it is not and
  when to stop.
  Never take a mark (\`(open)\`, \`(assumed: …)\`) off yourself.
- Run \`/design\` (the \`dedalo\` sub-agent) before any page: it profiles the
  product, deals design DNA options, you pick one, and the decision lands in
  \`docs/design/\`. \`centinela\` rejects page work with no approved spec.
- \`DESIGN.md\` is ${dna === null ? 'created when a design DNA is applied (\`npm run design:dna -- --direction … --write\`)' : 'already there'}.
  Write its two \`TODO(agent)\` parts with the human: the product's own idea and
  its voice. Regenerating the DNA keeps them.
- Brand colour: choose it on purpose (a green brand can read as an "approved"
  state) and re-run with \`--accent <colour>\`, or rotate the hue of the brand
  tokens by hand; the favicon follows it.
- \`src/pages/llms.txt.ts\` lists the routes: update it as they are built.

Before something people see or touch is merged, send the person to
\`.claude/checklists/before-merge.md\`. Only they can confirm it.

Conventions inherited from the scaffold: Conventional Commits + issue refs,
never push to main, every PR passes \`npm run check\`.

## Design system — read \`DESIGN.md\` before touching UI

- \`DESIGN.md\` (Google's DESIGN.md format: YAML tokens, then prose) is the
  design contract: tokens, the direction's do's and don'ts, the voice. It is
  generated from \`design/dna.json\` by \`npm run design:dna -- … --write\`,
  which also rewrites the managed block at the end of
  \`src/styles/global.css\` (never edit that block by hand).
- Skills (\`.claude/skills/\`): \`design-direction\` (choose and apply a DNA),
  \`frontend-craft\` (tokens only, every state, no generic tells),
  \`ux-patterns\` (rule IDs from \`docs/design/ux-ui-playbook.md\`),
  \`design-review\` (deterministic checks, then the \`momo\` critic),
  \`test-design\` (which cases to test, from the shape of the problem),
  \`criteria-check\` (each criterion of the issue, before you call it done).
- Checks, local only (never in CI): \`npm run design:slop\` scans the source;
  \`npm run design:review\` renders pages at 390, 768 and 1440 px in light and
  dark and lints them (run \`npx playwright install chromium\` once).
- Directions and type pairings: \`docs/design/directions.md\`. Inspiration
  and its limits: \`docs/design/references.md\`.

## CI budget — set this up now, agents read \`AGENTS.md\`

CI minutes cost money on private repos and agents push often. Before the first
real PR: in GitHub **Billing > Budgets and alerts** create an Actions budget
with **stop usage** and alerts (see \`docs/runbooks/ci-cost.md\`). The rules
every agent must follow (validate locally, push once per ready PR, never add
the \`ci:override\` label) are in \`AGENTS.md\`.

## Stack rules (from the Inceptor scaffold — read before touching code)

Astro 7 islands + React 19 + Tailwind v4 + Base UI primitives.

1. Never install \`@astrojs/tailwind\` — Tailwind v4 goes through
   \`@tailwindcss/vite\`.
2. Never use React Context for state shared between islands — each
   \`client:*\` island is its own React root. Use Nano Stores (\`src/stores/\`).
3. Never wrap the whole app in one \`client:load\` island — prefer
   \`client:idle\` / \`client:visible\`; ship zero JS by default.
4. Never mix Radix and Base UI primitives in one component (prefer Base UI);
   never import \`@radix-ui/*\`, \`@tremor/react\` or \`framer-motion\` —
   animations come from \`motion/react\`.
5. The compound-component gotcha: \`Dialog\`, \`Tabs\`, controlled
   \`DropdownMenu\`, \`Toast\` cannot span islands. Compose the whole thing in
   ONE file under \`src/components/islands/\` and hydrate that single island.
6. Island lifecycle: every listener, interval, timeout or observer is torn
   down on unmount. Use \`createDisposer()\` from \`src/lib/disposer.ts\` and
   return \`d.dispose\` from the \`useEffect\`.
7. Browser-only values (theme, locale, reduced motion) go through
   \`useClientPreference\` (\`src/lib/use-client-preference.ts\`) to avoid
   hydration mismatches.
8. Path alias \`@/*\` → \`./src/*\`.
`);

// Issue forms ARE the Inceptor workflow's front door (issue → Claude → PR):
// a generated project without them can't run the loop. Copy them de-branded.
for (const tpl of [
  'config.yml',
  'bug_report.yml',
  'feature_request.yml',
  'question.yml',
]) {
  copy(`.github/ISSUE_TEMPLATE/${tpl}`);
}
// The format those forms follow, and the script that opens it.
copy('docs/templates/issue.md');
// The product page: the project's own copy, all open, and the blank one /product starts from.
copy('docs/templates/product.md');
write('docs/PRODUCT.md', readFileSync(dst('docs/templates/product.md'), 'utf8'));
copy('scripts/new-issue.sh');

// --- archetype backend (excluye artefactos locales) ---
const SKIP = new Set(['.venv', 'node_modules', '__pycache__', '.pytest_cache', 'dist', '.env']);
const noArtifacts = (src) => !SKIP.has(src.split('/').pop());
if (archetype === 'backend-flask') {
  cpSync(join(ROOT, 'server-flask'), dst('server'), { recursive: true, filter: noArtifacts });
  // The parity test compares Flask's OpenAPI surface against the node
  // archetype's golden contract, which lives in server-node/ only in the
  // template. Ship the golden next to the server and point the test at it.
  cpSync(join(ROOT, 'server-node/openapi.golden.json'), dst('server/openapi.golden.json'));
  const testPath = dst('server/tests/test_app.py');
  writeFileSync(
    testPath,
    readFileSync(testPath, 'utf8')
      .replace('"..", "..", "server-node", "openapi.golden.json"', '"..", "openapi.golden.json"')
      .replace('run `npm run gen:openapi` in server-node/ ', 'regenerate it with `npm run gen:openapi` in the Inceptor template\'s server-node/ '),
  );
}
if (archetype === 'backend-node') {
  cpSync(join(ROOT, 'server-node'), dst('server'), { recursive: true, filter: noArtifacts });
}

// De-brand the copied backend like every other file: otherwise REPO_SLUG
// defaults to the template repo and a generated project's feedback endpoint
// files issues into Inceptor. (Same replacements as copy().)
function debrandTree(rel) {
  for (const e of readdirSync(dst(rel), { withFileTypes: true })) {
    const child = `${rel}/${e.name}`;
    if (e.isDirectory()) debrandTree(child);
    else {
      const text = readFileSync(dst(child), 'utf8');
      const next = text
        .replaceAll('ArtemioPadilla/inceptor', repoSlug)
        .replaceAll('inceptor', slug);
      if (next !== text) writeFileSync(dst(child), next);
    }
  }
}
if (backend) debrandTree('server');

// The node Dockerfile builds from the repo root (it needs ../src/schemas) and
// referenced the template's server-node/ paths and docker-compose.yml.
if (archetype === 'backend-node') {
  const df = dst('server/Dockerfile');
  writeFileSync(
    df,
    readFileSync(df, 'utf8')
      .replace(/\(see docker-compose\.yml\)/, '(docker build -f server/Dockerfile .)')
      .replaceAll('server-node', 'server'),
  );
}

// The node backend reuses the frontend's Zod schemas
// (server/src/schemas.ts imports ../../src/schemas/index).
if (archetype === 'backend-node') {
  cpSync(join(ROOT, 'src/schemas'), dst('src/schemas'), { recursive: true });
}

// --- CI: only the jobs this project actually has ---
// The template's ci.yml also tests server-node/ and server-flask/, which exist
// only in the template. Keep the job matching this archetype — renamed and
// pointed at server/, so its SHA pins stay in sync with the template — and
// drop the other one (both, for static). The MCP server stays in the template,
// so its step goes too.
function rewriteCi() {
  const path = dst('.github/workflows/ci.yml');
  if (!existsSync(path)) return;
  const BACKEND_JOBS = { 'backend-node': 'server-node', 'backend-flask': 'server-flask' };
  const keep = BACKEND_JOBS[archetype];
  const lines = [];
  let job = null;
  const template = readFileSync(path, 'utf8').replace(
    /\n {6}# Same job on purpose:.*\n {6}- name: MCP server .*(?:\n {8}.*)+/,
    '',
  );
  for (const line of template.split('\n')) {
    const key = /^ {2}([\w-]+):\s*$/.exec(line);
    if (key) job = key[1];
    if (job !== 'server-node' && job !== 'server-flask') {
      lines.push(line);
    } else if (job === keep) {
      lines.push(
        line
          .replace(/^ {2}[\w-]+:\s*$/, '  server:')
          .replace(/^( {4}name: ).*$/, '$1server tests')
          .replaceAll(`${keep}/`, 'server/')
          .replace(new RegExp(`(working-directory: )${keep}$`), '$1server'),
      );
    }
  }
  writeFileSync(path, lines.join('\n'));
}
rewriteCi();

// What is tested, with only the checks this project has: last, once they are all written.
// A row that names a script, a workflow or a file that is not here goes, and so do the
// sentences about the template's own (`change` stops if one of them is reworded).
copy('docs/testing/strategy.md');
{
  const { scripts } = JSON.parse(readFileSync(dst('package.json'), 'utf8'));
  const here = (cited) => {
    const npm = cited.match(/^npm run ([\w:-]+)/)?.[1];
    if (npm) return npm in scripts;
    if (/^[\w-]+\.yml$/.test(cited)) return existsSync(dst(`.github/workflows/${cited}`));
    return !/^\.?[\w-]+\/[\w./-]*$/.test(cited) || existsSync(dst(cited));
  };
  const page = dst('docs/testing/strategy.md');
  const server =
    archetype === 'static' ? '' : '| `server/` | the same as `npm test`, in the job `server tests` | the real services it sends messages to |\n';
  writeFileSync(
    page,
    readFileSync(page, 'utf8')
      .replace(/^\| `mcp-server\/test\/`.*\n/m, server)
      .replace(/^\| .*\n/gm, (row) =>
        [...row.matchAll(/`([^`]+)`/g)].every(([, cited]) => here(cited)) ? row : '',
      )
      .replace(/ \((?:#\d+(?:, )?)+\)/g, ''),
  );
}
change('docs/testing/strategy.md', [
  [',\nand with which tool, in `src/content/docs/building/testing.md`', ''],
  ['## Which check catches what, once a week or by hand\n\nA pull request does not wait for these, so what only they see can be published. Before\nmerging a change that people see, somebody runs the first one on its branch.', '## Which check catches what, by hand\n\nA pull request does not wait for these, so what only they see can be published.'],
  ['\n`cd.yml` is an example for other hosts. It checks nothing.\n', ''],
  [' `visual.yml` tries\n   each test up to three times: one that needed the second is one of these.', ''],
  [' The ones we had are in `src/tests/source-only-tests.json`, and that list only gets\n   shorter. If yours runs the text in another way, say how: `// runs the code: …`.', ''],
]);

// Apply the design DNA last: global.css is final (accent, look) and the
// layout exists. The template's node_modules holds every catalogue font, so
// the metric-matched fallback faces are computed here.
if (dna) {
  writeDna({ root: out, dna, name, nodeModules: join(ROOT, 'node_modules') });
  const registry = flag('registry', process.env.DESIGN_DNA_REGISTRY ?? null);
  if (registry) {
    mkdirSync(dirname(registry), { recursive: true });
    writeFileSync(registry, `${JSON.stringify({ ...dna, name, date: new Date().toISOString().slice(0, 10) })}\n`, { flag: 'a' });
  }
}

console.log(`✓ Listo: ${out}`);
if (!licence) console.log('  licencia: ninguna (UNLICENSED): nadie puede reutilizar el código hasta que elijas una');
else if (!licenceBody) console.log(`  licencia: ${licence}: añade su texto en LICENSE (${SPDX_LIST}${licence}.html)`);
if (dna) console.log(`  design DNA: ${dna.direction} · seed «${dna.seed}» · hue ${dna.hue}° → DESIGN.md, design/dna.json`);
console.log(`  cd ${out} && npm install && npm run check`);
console.log('  después: npm run doctor dice qué falta para empezar; los pasos están en .claude/checklists/new-project.md');
console.log('  ⚠ CI: configura un presupuesto de Actions con «stop usage» y alertas (Billing > Budgets and alerts); ver docs/runbooks/ci-cost.md y AGENTS.md');
if (backend) console.log('  backend en ./server (ver su README); PUBLIC_API_BASE → su URL');
