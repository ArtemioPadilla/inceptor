import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  AXES,
  AXIS_NAMES,
  BLOCK_END,
  BLOCK_START,
  DESIGN_MD_SECTIONS,
  DIRECTIONS,
  PAIRINGS,
  applyDnaBlock,
  dealDna,
  dealOptions,
  designMd,
  directionsDoc,
  dnaBlock,
  dnaContrastReport,
  dnaDistance,
  dnaFontPackages,
  resolveDna,
  sectionOf,
  specimenHtml,
  typeSteps,
  writeDna,
} from '../../scripts/design-dna.mjs';

/**
 * Design DNA: projects instanced from the scaffold read as siblings because
 * only the hue and the display face varied (ROADMAP Epic 30). A DNA varies
 * nine axes inside a named direction, seeded per project, and never trades
 * away contrast. These tests pin the catalogue (real fonts, valid values),
 * the accessibility invariant across every direction and seed, the
 * distinctness of the directions, and that the CSS really compiles.
 */
const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const SEEDS = [null, 'a', 'b', 'My App', 'Buró del Pueblo', 'travel-plan', 'x7', 'ledger', 'Zine'];

describe('design catalogue', () => {
  it('every pairing font is a template dependency whose file and family are real', () => {
    for (const [id, p] of Object.entries(PAIRINGS)) {
      for (const font of [p.display, p.text, p.mono]) {
        expect(deps[font.pkg], `${id}: ${font.pkg} in package.json`).toBeTruthy();
        const dir = join(require.resolve(`${font.pkg}/package.json`), '..');
        expect(existsSync(join(dir, 'files', font.file)), `${id}: ${font.file}`).toBe(true);
        const css = readFileSync(join(dir, 'index.css'), 'utf8');
        expect(css, `${id}: ${font.pkg} registers '${font.cssFamily}'`).toContain(
          `font-family: '${font.cssFamily}'`,
        );
        expect(['sans', 'serif', 'mono']).toContain(font.kind);
      }
    }
  });

  it('every direction allows only real values, and says why it exists', () => {
    expect(Object.keys(DIRECTIONS).length).toBeGreaterThanOrEqual(12);
    for (const [id, d] of Object.entries(DIRECTIONS)) {
      for (const axis of AXIS_NAMES) {
        const valid = axis === 'pairing' ? Object.keys(PAIRINGS) : Object.keys(AXES[axis]!);
        expect(d.axes[axis]!.length, `${id}.${axis}`).toBeGreaterThan(0);
        for (const value of d.axes[axis]!) expect(valid, `${id}.${axis}=${value}`).toContain(value);
      }
      expect(['editorial', 'bold', 'product']).toContain(d.look);
      expect(d.hues.length).toBeGreaterThan(0);
      expect(d.do.length).toBeGreaterThanOrEqual(3);
      expect(d.dont.length).toBeGreaterThanOrEqual(3);
      expect(d.suits && d.avoidFor && d.summary).toBeTruthy();
    }
  });

  it('every pairing is used by at least one direction', () => {
    const used = new Set(Object.values(DIRECTIONS).flatMap((d) => d.axes.pairing));
    expect([...used].sort()).toEqual(Object.keys(PAIRINGS).sort());
  });
});

describe('design DNA', () => {
  it('every direction, under every seed, clears 4.5:1 on every text/fill pair in both themes', () => {
    const failures = [];
    for (const direction of Object.keys(DIRECTIONS)) {
      for (const seed of SEEDS) {
        const dna = resolveDna({ direction, seed });
        for (const r of dnaContrastReport(dna)) {
          if (!r.ok) failures.push(`${direction}/${seed}: ${r.pair} (${r.theme}) ${r.ratio}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('every axis value combination of neutral × harmony is safe at any hue', () => {
    const failures = [];
    for (let hue = 0; hue < 360; hue += 15) {
      for (const neutral of Object.keys(AXES.neutral)) {
        for (const harmony of Object.keys(AXES.harmony)) {
          const dna = resolveDna({
            direction: 'product',
            set: { neutral, harmony },
            accentHue: hue,
          });
          for (const r of dnaContrastReport(dna)) {
            if (!r.ok)
              failures.push(`${hue}/${neutral}/${harmony}: ${r.pair} ${r.theme} ${r.ratio}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('the directions are distinct: any two canonical DNAs differ on at least 3 of 10 dimensions', () => {
    const ids = Object.keys(DIRECTIONS);
    for (const a of ids) {
      for (const b of ids) {
        if (a >= b) continue;
        const d = dnaDistance(resolveDna({ direction: a }), resolveDna({ direction: b }));
        expect(d, `${a} vs ${b}`).toBeGreaterThanOrEqual(0.3);
      }
    }
  });

  it('a seed is deterministic, and different seeds give different projects', () => {
    const one = resolveDna({ direction: 'product', seed: 'Ledger' });
    expect(resolveDna({ direction: 'product', seed: 'Ledger' })).toEqual(one);
    const variants = new Set(
      SEEDS.map((seed) => JSON.stringify(resolveDna({ direction: 'product', seed }))),
    );
    expect(variants.size).toBeGreaterThan(3);
  });

  it('--set overrides an axis; unknown directions, axes and values fail loudly', () => {
    expect(resolveDna({ direction: 'swiss', set: { shape: 'round' } }).axes.shape).toBe('round');
    expect(() => resolveDna({ direction: 'nope' })).toThrow(/unknown direction/);
    expect(() => resolveDna({ direction: 'swiss', set: { colour: 'red' } as never })).toThrow(
      /unknown axis/,
    );
    expect(() => resolveDna({ direction: 'swiss', set: { shape: 'blob' } })).toThrow(/not a value/);
  });

  it('the brand hue comes from the accent when there is one, else from the direction', () => {
    expect(resolveDna({ direction: 'civic', accentHue: 42.4 })).toMatchObject({
      hue: 42.4,
      hueSource: 'accent',
    });
    const dna = resolveDna({ direction: 'civic', seed: 'x' });
    expect(DIRECTIONS.civic!.hues).toContain(dna.hue);
    expect(dna.hueSource).toBe('direction');
  });

  it('dealDna moves away from the DNAs of earlier projects', () => {
    const earlier = [resolveDna({ direction: 'product', seed: 'Ledger' })];
    const plain = resolveDna({ direction: 'product', seed: 'Ledger' });
    const dealt = dealDna({ direction: 'product', seed: 'Ledger', avoid: earlier });
    expect(dnaDistance(dealt, earlier[0]!)).toBeGreaterThan(dnaDistance(plain, earlier[0]!));
    expect(dealt.seed).toMatch(/^Ledger/);
    // The returned seed reproduces the dealt DNA.
    expect(resolveDna({ direction: 'product', seed: dealt.seed })).toEqual(dealt);
  });

  it('dealOptions gives a design round options from different directions, safest first', () => {
    const options = dealOptions({
      directions: ['editorial', 'quiet', 'archival'],
      seed: 'Buró del Pueblo',
      count: 3,
    });
    expect(options).toHaveLength(3);
    expect(options[0]!.direction).toBe('editorial');
    expect(new Set(options.map((o) => o.direction)).size).toBe(3);
  });

  it('type steps grow monotonically and are never larger on a phone than on a desktop', () => {
    const px = (v: string) =>
      [...v.matchAll(/([\d.]+)rem/g)].map((m) => Number(m[1]) * 16).filter((n) => n > 0);
    for (const scale of Object.keys(AXES.scale)) {
      const steps = Object.values(typeSteps(scale));
      let prev = 0;
      for (const step of steps) {
        const values = px(step);
        const [min, max] = [values[0]!, values[values.length - 1]!];
        expect(min, `${scale} ${step}`).toBeLessThanOrEqual(max);
        expect(max).toBeGreaterThan(prev);
        prev = max;
      }
    }
  });

  it('font packages are the pairing families, without repeats', () => {
    const dna = resolveDna({ direction: 'instrument' });
    const pkgs = dnaFontPackages(dna);
    expect(new Set(pkgs).size).toBe(pkgs.length);
    expect(pkgs).toContain(PAIRINGS[dna.axes.pairing]!.text.pkg);
  });
});

describe('design DNA CSS', () => {
  const template = readFileSync('src/styles/global.css', 'utf8');

  it('the managed block is appended once and replaced on regeneration', () => {
    const a = applyDnaBlock(template, dnaBlock(resolveDna({ direction: 'swiss' })));
    const b = applyDnaBlock(a, dnaBlock(resolveDna({ direction: 'playful' })));
    expect(b.split(BLOCK_START)).toHaveLength(2);
    expect(b.split(BLOCK_END)).toHaveLength(2);
    expect(b).toContain('direction: playful');
    expect(b).not.toContain('direction: swiss');
    expect(b.startsWith(template.trimEnd())).toBe(true);
  });

  it('compiles with Tailwind v4 and overrides the scaffold tokens', async () => {
    const { compile } = await import('@tailwindcss/node');
    const dna = resolveDna({ direction: 'brutalist', set: { shape: 'sharp', depth: 'hard' } });
    const css = applyDnaBlock(template, dnaBlock(dna));
    const compiler = await compile(css, { base: process.cwd(), onDependency: () => {} });
    const out = compiler.build(['rounded-3xl', 'shadow-md', 'font-display', 'p-4', 'text-5xl']);
    expect(out).toMatch(/--radius-3xl:\s*0rem/);
    // Tailwind inlines shadow utilities, keeping the ink colour as the fallback.
    expect(out).toContain('--tw-shadow: 4px 4px 0 0 var(--tw-shadow-color, var(--foreground))');
    expect(out).toContain(`--font-display: '${PAIRINGS[dna.axes.pairing]!.display.cssFamily}'`);
    expect(out).toMatch(/--text-5xl:\s*clamp\(/);
    expect(out).toMatch(/--spacing:\s*0\.25rem/);
  });

  it('honours reduced motion, and the still motion stops the entrance animations', () => {
    const still = dnaBlock(resolveDna({ direction: 'civic' }));
    expect(still).toMatch(/prefers-reduced-motion: reduce/);
    expect(still).toMatch(/\.rise,[\s\S]*animation: none/);
    const lively = dnaBlock(resolveDna({ direction: 'playful' }));
    expect(lively).not.toMatch(/\.rise,[\s\S]*animation: none/);
  });

  it('flat depth removes shadows; soft depth keeps Tailwind defaults', () => {
    expect(dnaBlock(resolveDna({ direction: 'swiss' }))).toMatch(/--shadow-md: 0 0 #0000/);
    expect(dnaBlock(resolveDna({ direction: 'product', set: { depth: 'soft' } }))).not.toMatch(
      /--shadow-md/,
    );
  });
});

describe('DESIGN.md', () => {
  const dna = resolveDna({ direction: 'editorial', seed: 'Mi App' });
  const md = designMd(dna, { name: 'Mi App' });

  it("follows Google's DESIGN.md spec: YAML tokens, then the ten sections in order", () => {
    const front = md.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
    expect(front).toMatch(/^version: alpha$/m);
    expect(front).toMatch(/^name: "Mi App"$/m);
    for (const key of ['colors', 'typography', 'rounded', 'spacing', 'motion', 'components']) {
      expect(front).toMatch(new RegExp(`^${key}:$`, 'm'));
    }
    expect(front).toMatch(/^ {2}primary: "oklch\(/m);
    expect(front).toMatch(/backgroundColor: "\{colors\.primary\}"/);
    const headings = [...md.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    expect(headings).toEqual(DESIGN_MD_SECTIONS);
  });

  it('leaves the parts only the project can write as TODO(agent)', () => {
    expect(sectionOf(md, "### The product's own idea")).toMatch(/TODO\(agent\)/);
    expect(sectionOf(md, '## Voice & Content Strategy')).toMatch(/TODO\(agent\)/);
  });

  it("carries the direction's do's and don'ts and the tokens-only rule", () => {
    for (const rule of DIRECTIONS.editorial!.dont) expect(md).toContain(rule);
    expect(md).toMatch(/hex colours, pixel radii or font names in components/);
  });
});

describe('writeDna in a generated project', () => {
  let root: string;
  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'dna-'));
    mkdirSync(join(root, 'src/styles'), { recursive: true });
    mkdirSync(join(root, 'src/layouts'), { recursive: true });
    writeFileSync(
      join(root, 'src/styles/global.css'),
      readFileSync('src/styles/global.css', 'utf8'),
    );
    writeFileSync(
      join(root, 'src/layouts/BaseLayout.astro'),
      "---\nimport '@fontsource-variable/fraunces';\nimport '@fontsource-variable/hanken-grotesk';\nimport '../styles/global.css';\n---\n<slot />\n",
    );
    writeFileSync(
      join(root, 'package.json'),
      JSON.stringify({
        name: 'mi-app',
        dependencies: { '@fontsource-variable/jetbrains-mono': '^5' },
      }),
    );
  });
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it('writes the block, dna.json, DESIGN.md and the font imports, and lists fonts to install', () => {
    const dna = resolveDna({ direction: 'civic', seed: 'mi-app' });
    const res = writeDna({
      root,
      dna,
      name: 'mi-app',
      nodeModules: join(process.cwd(), 'node_modules'),
    });
    const css = readFileSync(join(root, 'src/styles/global.css'), 'utf8');
    expect(css).toContain(BLOCK_START);
    // Metric-matched fallbacks for the new faces were computed from the font files.
    const text = PAIRINGS[dna.axes.pairing]!.text.family;
    expect(css).toContain(`font-family: '${text} Fallback'`);
    expect(JSON.parse(readFileSync(join(root, 'design/dna.json'), 'utf8'))).toEqual(dna);
    const layout = readFileSync(join(root, 'src/layouts/BaseLayout.astro'), 'utf8');
    for (const p of dnaFontPackages(dna)) expect(layout).toContain(`import '${p}';`);
    expect(layout).not.toContain('fraunces');
    expect(layout.indexOf('@fontsource')).toBeLessThan(layout.indexOf('global.css'));
    expect(res.toInstall).not.toContain('@fontsource-variable/jetbrains-mono');
    expect(res.missingFaces).toBe(false);
  });

  it('regenerating keeps the product idea and the voice once the project has written them', () => {
    const path = join(root, 'DESIGN.md');
    const written = readFileSync(path, 'utf8')
      .replace(
        /(### The product's own idea\n[\s\S]*?)TODO\(agent\)[^\n]*/,
        '$1The colonias map is the hero.',
      )
      .replace(
        /(## Voice & Content Strategy\n[\s\S]*?)TODO\(agent\)[^\n]*/,
        '$1Plain, warm, direct.',
      );
    writeFileSync(path, written);
    writeDna({ root, dna: resolveDna({ direction: 'organic' }), name: 'mi-app' });
    const md = readFileSync(path, 'utf8');
    expect(md).toContain('The colonias map is the hero.');
    expect(md).toContain('Plain, warm, direct.');
    expect(md).toContain('Organic / craft');
  });
});

describe('design round artefacts', () => {
  it('docs/design/directions.md is the generated catalogue (regenerate with --docs)', () => {
    expect(readFileSync('docs/design/directions.md', 'utf8')).toBe(directionsDoc());
  });

  it('the specimen is self-contained: one panel per option, light and dark, no remote request', () => {
    const options = dealOptions({ directions: ['swiss', 'playful'], seed: 's', count: 2 });
    const html = specimenHtml(options, { nodeModules: 'node_modules' });
    expect(html.match(/<section class="option">/g)).toHaveLength(2);
    expect(html).toMatch(/color-scheme:light/);
    expect(html).toMatch(/color-scheme:dark/);
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).toMatch(/data:font\/woff2;base64,/);
  });
});
