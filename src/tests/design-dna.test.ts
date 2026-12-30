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
  cloneOf,
  dealDna,
  dealOptions,
  designMd,
  directionsDoc,
  dnaBlock,
  dnaContrastReport,
  dnaDistance,
  dnaFontPackages,
  dtcgTokens,
  glassOpacity,
  MOTION_ROLES,
  SURFACE_TIERS,
  STATE_LAYERS,
  typeRoles,
  motionRoles,
  glassAlpha,
  clearGlassAlpha,
  resolveDna,
  sectionOf,
  specimenHtml,
  springEasing,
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
  // The scaffold's own site carries a DNA (#340): the template is the CSS
  // without that managed block, which is what init replaces per project.
  const css = readFileSync('src/styles/global.css', 'utf8');
  const start = css.indexOf(BLOCK_START);
  const template = start === -1 ? css : `${css.slice(0, start).trimEnd()}\n`;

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
    // A page that promises to hold still does not draw with the scroll either.
    expect(still).toContain('--scroll-moment: none;');
    expect(dnaBlock(resolveDna({ direction: 'organic' }))).not.toContain('--scroll-moment');
    // Nor does the landing's picture move (#529): HeroMedia and Hero3D read this.
    expect(still).toContain('--hero-motion: none;');
    expect(dnaBlock(resolveDna({ direction: 'organic' }))).not.toContain('--hero-motion');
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

describe('clones of major design systems', () => {
  it('no direction, under any seed, reads as a copy of a design system', () => {
    const clones = [];
    for (const direction of Object.keys(DIRECTIONS)) {
      for (let i = 0; i < 60; i++) {
        const dna = resolveDna({ direction, seed: `seed-${i}` });
        if (cloneOf(dna)) clones.push(`${direction}/seed-${i}: ${cloneOf(dna)}`);
      }
    }
    expect(clones).toEqual([]);
  });

  it("moves a seeded hue off Carbon's fingerprint, but keeps an accent the caller chose", () => {
    const swiss = resolveDna({ direction: 'swiss', set: { pairing: 'plex' } });
    expect(swiss.hue).not.toBe(264);
    expect(cloneOf(swiss)).toBeNull();
    const forced = resolveDna({ direction: 'swiss', set: { pairing: 'plex' }, accentHue: 262 });
    expect(forced.hue).toBe(262);
    expect(cloneOf(forced)).toBe('IBM Carbon');
  });

  it("the soft shape is not shadcn's 0.625rem default", () => {
    expect(AXES.shape.soft!.radius).not.toBe(0.625);
  });

  it('the directions page lists the fingerprints, checked or not', () => {
    const doc = directionsDoc();
    expect(doc).toMatch(/## Clone fingerprints/);
    expect(doc).toMatch(/\| IBM Carbon \| .* \| yes \|/);
    expect(doc).toMatch(/\| shadcn\/ui \| .* \| no \|/);
  });
});

describe('glass, aurora and spring', () => {
  it('glass at any hue, neutral and harmony keeps text at 4.5:1 over a black or white backdrop', () => {
    const failures = [];
    for (let hue = 0; hue < 360; hue += 15) {
      for (const neutral of Object.keys(AXES.neutral)) {
        for (const harmony of Object.keys(AXES.harmony)) {
          const dna = resolveDna({
            direction: 'glass',
            set: { neutral, harmony, texture: 'aurora' },
            accentHue: hue,
          });
          // Owner's decision (#341, option C): the floor sits just above the WCAG minimum.
          for (const a of [
            ...Object.values(glassAlpha(dna)),
            ...Object.values(clearGlassAlpha(dna)),
          ]) {
            expect(a).toBeGreaterThanOrEqual(0.2);
            expect(a).toBeLessThanOrEqual(0.95);
          }
          expect(glassAlpha(dna).light).toBeGreaterThanOrEqual(0.45);
          expect(glassAlpha(dna).dark).toBeGreaterThanOrEqual(0.45);
          for (const r of dnaContrastReport(dna)) {
            if (!r.ok)
              failures.push(`${hue}/${neutral}/${harmony}: ${r.pair} ${r.theme} ${r.ratio}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
    // Every hue by every neutral by every harmony: about 4 s on a CI runner, 5.4 under load.
  }, 30_000);

  it('the report checks glass and aurora only when the DNA uses them', () => {
    const pairs = (dna: ReturnType<typeof resolveDna>) => dnaContrastReport(dna).map((r) => r.pair);
    const glass = pairs(resolveDna({ direction: 'glass', set: { texture: 'aurora' } }));
    expect(glass.some((p) => /on glass .* over black/.test(p))).toBe(true);
    expect(glass.some((p) => /muted-foreground on the primary aurora field/.test(p))).toBe(true);
    expect(pairs(resolveDna({ direction: 'swiss' })).some((p) => /glass|aurora/.test(p))).toBe(
      false,
    );
    expect(glassOpacity(resolveDna({ direction: 'swiss' }))).toBe(1);
  });

  it('glass does not combine with grain or a compact layout', () => {
    expect(() => resolveDna({ direction: 'glass', set: { texture: 'grain' } })).toThrow(
      /texture=grain/,
    );
    expect(() => resolveDna({ direction: 'glass', set: { density: 'compact' } })).toThrow(
      /density=compact/,
    );
    for (const seed of SEEDS) expect(() => resolveDna({ direction: 'glass', seed })).not.toThrow();
  });

  it('the block makes .glass translucent for glass DNAs and solid for every other depth', () => {
    const glass = dnaBlock(resolveDna({ direction: 'glass' }));
    expect(glass).toMatch(/--glass-opacity-light: (4[5-9]|[5-8]\d|9[0-5])%;/);
    expect(glass).toMatch(/--glass-opacity-dark: (4[5-9]|[5-8]\d|9[0-5])%;/);
    expect(glass).toMatch(/--glass-clear-light: \d+%;/);
    expect(glass).toMatch(/--glass-blur: 6px;/);
    expect(glass).toMatch(/\.glass-bar ~ main > :first-child \{[^}]*padding-top: 76px;/);
    // The band behind the bar fades out before the first line of text.
    expect(glass).toMatch(
      /:first-child::before \{[^}]*height: 104px;[^}]*mask-image: linear-gradient\(180deg, #000 20px, transparent 104px\)/,
    );
    expect(glass).toMatch(/--glass-muted: var\(--foreground\);/);
    // Liquid glass floats: the header becomes an inset capsule with a lit rim.
    expect(glass).toMatch(/\.glass-bar \{[^}]*border-radius: 9999px/);
    expect(glass).toMatch(/background-attachment: fixed/);
    const flat = dnaBlock(resolveDna({ direction: 'civic' }));
    expect(flat).toMatch(/--glass-opacity: 100%;/);
    expect(flat).toMatch(/--glass-opacity-light: 100%;/);
    expect(flat).toMatch(/--glass-blur: 0px;/);
    expect(flat).toMatch(/--glass-shadow: none;/);
    expect(flat).toMatch(/--glass-muted: var\(--muted-foreground\);/);
    expect(flat).not.toMatch(/\.glass-bar/);
  });

  it('the scaffold ships .glass solid by default, with every way back to solid', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    const glass = css.slice(css.indexOf('Glass chrome'));
    expect(glass).toMatch(
      /\.glass,\s*\.glass-clear \{\s*background-color: var\(--glass-base, var\(--background\)\);/,
    );
    expect(glass).toMatch(
      /@supports \(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter/,
    );
    expect(glass).toMatch(/:root:not\(\[data-glass='off'\]\) \.glass/);
    expect(glass).toMatch(/--muted-foreground: var\(--glass-muted, var\(--foreground\)\)/);
    expect(glass).toMatch(
      /@media \(prefers-reduced-transparency: reduce\), \(prefers-contrast: more\), \(forced-colors: active\)/,
    );
  });

  it('the glass defaults are layered (the DNA overrides them); the contrast layer is not', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    // Depth of `{` nesting at an offset: 0 means top level, i.e. unlayered.
    const depth = (at: number) =>
      [...css.slice(0, at)].reduce((d, c) => d + (c === '{' ? 1 : c === '}' ? -1 : 0), 0);
    const defaults = css.indexOf('--glass-opacity: 85%');
    expect(css.lastIndexOf('@layer base', defaults)).toBeGreaterThan(
      css.lastIndexOf('}\n', defaults - 200),
    );
    expect(depth(defaults)).toBe(2);
    const more = css.indexOf('@media (prefers-contrast: more) {\n  :root');
    expect(more).toBeGreaterThan(-1);
    expect(depth(more)).toBe(0);
    expect(css.slice(more, more + 300)).toMatch(/--muted-foreground: var\(--foreground\)/);
  });

  it('an accent and pinned axes hold for every dealt option (#390)', () => {
    const dealt = dealOptions({
      directions: ['organic', 'civic'],
      seed: 'garden',
      count: 3,
      accentHue: 142,
      set: { hero: 'terrain' },
    });
    expect(dealt.map((d) => d.hue)).toEqual([142, 142, 142]);
    expect(dealt.every((d) => d.axes.hero === 'terrain')).toBe(true);
  });

  it('surface tiers step forward in order, and text clears 4.5:1 on each, in every direction', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    const lightness = (tier: string, theme: 0 | 1) =>
      Number(
        new RegExp(
          `--${tier}: light-dark\\(oklch\\(([\\d.]+) 0 0\\), oklch\\(([\\d.]+) 0 0\\)\\)`,
        ).exec(css)![theme + 1],
      );
    const light = SURFACE_TIERS.map((t) => lightness(t, 0));
    const dark = SURFACE_TIERS.map((t) => lightness(t, 1));
    // Forward is darker in light, lighter in dark.
    expect([...light].sort((a, b) => b - a)).toEqual(light);
    expect([...dark].sort((a, b) => a - b)).toEqual(dark);
    // Menus and dialogs sit above cards in dark.
    expect(css).toMatch(/--popover: light-dark\(oklch\(1 0 0\), oklch\(0\.25 0 0\)\)/);
    for (const direction of Object.keys(DIRECTIONS)) {
      const rows = dnaContrastReport(resolveDna({ direction, seed: 'tiers' })).filter((r) =>
        r.pair.includes('surface-container'),
      );
      expect(rows.length).toBe(SURFACE_TIERS.length * 2 * 2);
      expect(rows.filter((r) => !r.ok)).toEqual([]);
    }
  });

  it('type roles: five roles from the scale, in CSS, DESIGN.md and tokens.json', () => {
    const dna = resolveDna({ direction: 'swiss', seed: 'roles' });
    const roles = typeRoles(dna);
    expect(Object.keys(roles)).toEqual(['display', 'headline', 'title', 'body', 'label']);
    expect(roles.display.lineHeight).toBeLessThan(roles.body.lineHeight);
    expect(roles.body.fontWeight).toBe(400);
    // The base CSS defines the same leading and tracking, and a utility per role.
    const css = readFileSync('src/styles/global.css', 'utf8');
    for (const [role, r] of Object.entries(roles)) {
      expect(css).toContain(`@utility type-${role} {`);
      expect(css).toContain(`--type-${role}-leading: ${r.lineHeight};`);
      expect(css).toContain(`--type-${role}-tracking: ${r.letterSpacing};`);
      expect(css).toContain(`--type-${role}-size: var(--text-${r.step});`);
    }
    expect(dnaBlock(dna)).toContain(`--type-display-weight: ${roles.display.fontWeight};`);
    const tokens = dtcgTokens(dna) as { typography: Record<string, { $type: string }> };
    expect(Object.values(tokens.typography).every((t) => t.$type === 'typography')).toBe(true);
    expect(designMd(dna, { name: 'Roles' })).toContain('type-headline');
  });

  it('state layers: one set of opacities in CSS and tokens.json, on the shared controls', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    for (const [k, v] of Object.entries(STATE_LAYERS)) expect(css).toContain(`--state-${k}: ${v};`);
    expect(css).toContain('@utility state-layer {');
    // Hover only where there is hover (MOTION-9).
    expect(css).toMatch(/@media \(hover: hover\) and \(pointer: fine\) \{\s*&:hover::after/);
    const tokens = dtcgTokens(resolveDna({ direction: 'swiss', seed: 's' })) as {
      state: Record<string, { $value: number }>;
      motion: Record<string, { $value: unknown }>;
    };
    expect(tokens.state.hover!.$value).toBe(0.08);
    expect(tokens.motion.medium!.$value).toBe('{motion.role.menu}');
    for (const file of ['button', 'toggle', 'tabs', 'dropdown-menu', 'context-menu', 'menubar']) {
      const src = readFileSync(`src/components/ui/${file}.tsx`, 'utf8');
      expect(src, file).toContain('state-layer');
      expect(src, file).not.toMatch(/disabled:opacity-(?:40|50|70)\b/);
    }
    // The fill no longer changes on hover: the layer does it.
    expect(readFileSync('src/components/ui/button.tsx', 'utf8')).not.toMatch(/hover:bg-/);
  });

  it('window size classes sit beside Tailwind breakpoints without changing them', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(css).toContain('--breakpoint-medium: 37.5rem;');
    expect(css).toContain('--breakpoint-expanded: 52.5rem;');
    expect(css).toContain('--breakpoint-large: 75rem;');
    expect(css).toContain('--breakpoint-extra-large: 100rem;');
    expect(css).not.toMatch(/--breakpoint-(?:sm|md|lg|xl|2xl):/);
  });

  it('motion roles stay in their ranges, exits are shorter, and menus never overshoot', () => {
    const bezier = (ease: string) => (ease.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    for (const key of Object.keys(AXES.motion)) {
      const r = motionRoles(key);
      expect(MOTION_ROLES[key]).toBeDefined();
      expect(r.press).toBeGreaterThanOrEqual(80);
      expect(r.press).toBeLessThanOrEqual(160);
      expect(r.tooltip).toBeLessThanOrEqual(200);
      expect(r.menu).toBeGreaterThanOrEqual(r.tooltip);
      expect(r.menu).toBeLessThanOrEqual(250);
      expect(r.dialog).toBeGreaterThan(r.menu);
      expect(r.dialog).toBeLessThanOrEqual(500);
      expect(r.exit).toBeLessThan(r.menu);
      // Overshoot is for hover and entrances only (MOTION-2).
      expect(r.ease.out).toMatch(/^cubic-bezier\(/);
      expect(Math.max(...bezier(r.ease.out))).toBeLessThanOrEqual(1);
      expect(Math.max(...bezier(r.ease.drawer))).toBeLessThanOrEqual(1);
    }
    expect(motionRoles('lively').ease.enter).toBe(AXES.motion.lively!.ease);
  });

  it('the DNA writes the role tokens to CSS, tokens.json and DESIGN.md', () => {
    const dna = resolveDna({ direction: 'playful', seed: 'motion' });
    const roles = motionRoles(dna.axes.motion);
    const css = dnaBlock(dna);
    for (const r of ['press', 'tooltip', 'menu', 'dialog', 'exit'] as const)
      expect(css).toContain(`--duration-${r}: ${roles[r]}ms;`);
    expect(css).toContain(`--ease-out: ${roles.ease.out};`);
    expect(css).toContain('--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);');
    expect(css).toMatch(/prefers-reduced-motion[\s\S]*--duration-press: 0\.01ms;/);
    const tokens = dtcgTokens(dna) as {
      motion: { easing: { $value: number[] }; role: Record<string, unknown> };
    };
    expect(tokens.motion.easing.$value.every((n) => Number.isFinite(n))).toBe(true);
    expect(Object.keys(tokens.motion.role)).toEqual(['press', 'tooltip', 'menu', 'dialog', 'exit']);
    const md = designMd(dna, { name: 'Motion' });
    expect(md).toContain('--duration-menu');
    expect(md).toMatch(/never from 0/);
  });

  it('a spring easing starts at 0, ends at 1, overshoots only when underdamped', () => {
    const values = (ease: string) => ease.slice(7, -1).split(', ').map(Number);
    const bouncy = springEasing({ stiffness: 800, dampingRatio: 0.6 });
    expect(values(bouncy.ease)[0]).toBe(0);
    expect(values(bouncy.ease).at(-1)).toBe(1);
    expect(Math.max(...values(bouncy.ease))).toBeGreaterThan(1.05);
    expect(bouncy.duration).toBeGreaterThan(150);
    expect(bouncy.duration).toBeLessThan(600);
    const critical = springEasing({ stiffness: 1600, dampingRatio: 1 });
    expect(Math.max(...values(critical.ease))).toBeLessThanOrEqual(1);
    expect(AXES.motion.spring!.ease).toMatch(/^linear\(0, /);
  });

  it('DESIGN.md says where glass goes and how islands use the spring', () => {
    const md = designMd(resolveDna({ direction: 'glass', set: { motion: 'spring' } }), {
      name: 'x',
    });
    expect(sectionOf(md, '## Elevation & Depth')).toMatch(/chrome layer only/);
    expect(sectionOf(md, '## Elevation & Depth')).toMatch(/data-glass="off"/);
    expect(sectionOf(md, '## Motion & Micro-interaction')).toMatch(
      /type: 'spring', stiffness: 380, damping: 31\.2/,
    );
  });

  it('a glass DNA compiles with Tailwind and keeps the .glass component', async () => {
    const { compile } = await import('@tailwindcss/node');
    const css = applyDnaBlock(
      readFileSync('src/styles/global.css', 'utf8'),
      dnaBlock(resolveDna({ direction: 'glass' })),
    );
    const compiler = await compile(css, { base: process.cwd(), onDependency: () => {} });
    const out = compiler.build(['glass', 'p-4']);
    expect(out).toMatch(/backdrop-filter: blur\(var\(--glass-blur\)\)/);
    expect(out).toMatch(/--glass-opacity: \d+%/);
  });
});

describe('DTCG tokens', () => {
  const dna = resolveDna({ direction: 'glass', seed: 'x', set: { motion: 'spring' } });
  const tokens = dtcgTokens(dna) as Record<string, any>;

  it('is a W3C Design Tokens tree: every leaf has $type and $value', () => {
    const leaves: string[] = [];
    const walk = (node: Record<string, any>, path: string) => {
      if ('$value' in node) {
        expect(typeof node.$type, path).toBe('string');
        leaves.push(path);
      } else {
        for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) walk(v, `${path}.${k}`);
      }
    };
    walk(tokens, 'root');
    expect(leaves.length).toBeGreaterThan(60);
  });

  it('carries both themes, OKLCH colours, rem dimensions and ms durations', () => {
    expect(tokens.color.light.primary.$value).toMatchObject({ colorSpace: 'oklch' });
    expect(tokens.color.dark.background.$value.components).toHaveLength(3);
    expect(tokens.color.light.background.$value.components[0]).not.toBe(
      tokens.color.dark.background.$value.components[0],
    );
    expect(tokens.radius.md.$value.unit).toBe('rem');
    expect(tokens.motion.duration.$value).toEqual({
      value: AXES.motion.spring!.duration,
      unit: 'ms',
    });
    expect(tokens.glass.opacity.$value).toBe(glassOpacity(dna));
  });

  it('names the font families the CSS registers, and leaves glass out of other depths', () => {
    expect(tokens.font.display.$value[0]).toBe(PAIRINGS[dna.axes.pairing]!.display.cssFamily);
    expect(
      (dtcgTokens(resolveDna({ direction: 'civic' })) as Record<string, unknown>).glass,
    ).toBeUndefined();
  });
});

describe('bevel depth', () => {
  it('writes lit-edge shadows: inner highlight and lowlight plus a drop, in every step', () => {
    const block = dnaBlock(resolveDna({ direction: 'bevel', seed: 'k' }));
    for (const step of ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl']) {
      const line = block.split('\n').find((l) => l.includes(`--shadow-${step}:`)) ?? '';
      expect(line, step).toMatch(
        /inset 0 1px 0 0 oklch\(1 0 0 \/ 0\.32\), inset 0 -1px 0 0 oklch\(0 0 0 \/ 0\.22\)/,
      );
    }
  });

  it('is a direction of its own, and keeps contrast (it never touches a fill or an ink)', () => {
    const dna = resolveDna({ direction: 'bevel', seed: 'k' });
    expect(dna.axes.depth).toBe('bevel');
    expect(dnaContrastReport(dna).every((r) => r.ok)).toBe(true);
    expect(DIRECTIONS.bevel!.dont.join(' ')).toMatch(/Polaris/);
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
