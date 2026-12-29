import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AXES, DIRECTIONS, resolveDna } from '../../scripts/design-dna.mjs';
import { HERO_KINDS, LOOKS, heroNeeds, landing } from '../../scripts/looks.mjs';
import { scanSource } from '../../scripts/lib/design-slop.mjs';

/**
 * The `hero` axis of the design DNA: the landing's picture is drawn in code
 * (HeroMedia: CSS and SVG from the tokens; Hero3D: three.js on demand), so
 * projects stop sharing one skeleton without any photograph or asset.
 * Spec: docs/design/2026-12-04-hero-media.md.
 */
const media = readFileSync('src/components/blocks/HeroMedia.astro', 'utf8');
const hero3d = readFileSync('src/components/islands/Hero3D.tsx', 'utf8');

describe('hero axis catalogue', () => {
  it('the DNA axis, the generator and the component agree on the kinds', () => {
    expect(Object.keys(AXES.hero).sort()).toEqual([...HERO_KINDS].sort());
    for (const kind of HERO_KINDS.filter((k) => k !== 'lines')) {
      expect(media, kind).toMatch(new RegExp(`'${kind}'`));
    }
    // every kind the component declares is a kind the axis offers
    const union = media.match(/type HeroMediaKind =([^;]+);/)?.[1] ?? '';
    const declared = [...union.matchAll(/'([a-z0-9]+)'/g)].map((m) => m[1]);
    expect(declared.sort()).toEqual(HERO_KINDS.filter((k) => k !== 'lines').sort());
  });

  it('every direction offers 1-3 heroes, and across directions the heroes vary', () => {
    const used = new Set<string>();
    for (const d of Object.values(DIRECTIONS)) {
      expect(d.axes.hero.length).toBeGreaterThan(0);
      expect(d.axes.hero.length).toBeLessThanOrEqual(3);
      d.axes.hero.forEach((h) => used.add(h));
    }
    expect([...used].sort()).toEqual([...HERO_KINDS].sort());
  });

  it('--set hero works, and an unknown hero fails loudly', () => {
    expect(resolveDna({ direction: 'swiss', set: { hero: 'orbits' } }).axes.hero).toBe('orbits');
    expect(() => resolveDna({ direction: 'swiss', set: { hero: 'video' } })).toThrow(/not a value/);
  });
});

describe('landing with a hero', () => {
  it.each(HERO_KINDS)('%s replaces the look hero and keeps its sections', (kind) => {
    for (const look of Object.keys(LOOKS)) {
      const page = landing(look, { name: 'Acme', lang: 'en', hero: kind });
      expect(page, `${look}/${kind}`).toContain(
        kind === 'lines' ? '<HeroGraphic' : `<HeroMedia kind="${kind}"`,
      );
      expect(page).toContain('id="steps"'); // sections after the hero survive
      expect(page).toContain('<CtaBand');
      // exactly one hero, and it renders the page's h1 (the blocks default to tag="h1")
      expect(page.match(/<Hero(Media|Graphic)\b/g)).toHaveLength(1);
    }
  });

  it('imports Hero3D only for the WebGL hero, and only the blocks it renders', () => {
    const three = landing('product', { name: 'Acme', lang: 'en', hero: 'scene3d' });
    expect(three).toContain("import Hero3D from '../components/islands/Hero3D';");
    expect(three).toContain('<Hero3D slot="webgl" client:visible />');
    const plain = landing('product', { name: 'Acme', lang: 'en', hero: 'mesh' });
    expect(plain).not.toContain('Hero3D');
    expect(plain).not.toContain('HeroGraphic');
  });

  it('heroNeeds lists what to copy: lines brings its assets, scene3d its island and three', () => {
    expect(heroNeeds('product', 'lines').assets).toEqual(['hero-lines.svg', 'hero-accents.svg']);
    expect(heroNeeds('product', 'mesh')).toMatchObject({ islands: [], deps: [], assets: [] });
    expect(heroNeeds('product', 'mesh').blocks).toContain('HeroMedia');
    expect(heroNeeds('product', 'scene3d')).toMatchObject({
      islands: ['Hero3D'],
      deps: ['three', '@types/three'],
    });
    // Without a DNA hero the look is exactly as before.
    expect(heroNeeds('bold', null).blocks).toContain('HeroGraphic');
  });
});

describe('HeroMedia is token-only, accessible and calm', () => {
  it('has no slop: no colour literals, no stock palette', () => {
    expect(scanSource('src/components/blocks/HeroMedia.astro', media)).toEqual([]);
    expect(scanSource('src/components/islands/Hero3D.tsx', hero3d)).toEqual([]);
  });

  it('renders the title as the page h1 by default', () => {
    expect(media).toMatch(/tag = 'h1'/);
  });

  it('keeps the text on a veil of the page background (contrast never depends on the picture)', () => {
    expect(media).toMatch(
      /\.hm-veil\s*\{\s*background:\s*linear-gradient\(\s*180deg,\s*var\(--background\)/,
    );
    expect(media).toMatch(
      /\.hm-veil\s*\{\s*background:\s*linear-gradient\(\s*90deg,\s*var\(--background\) 0%,\s*var\(--background\) 40%/,
    );
    expect(media).toMatch(/aria-hidden="true"/);
  });

  it('every animation runs only when the user has not asked for reduced motion', () => {
    let css = media.slice(media.indexOf('<style>'));
    // remove each `@media (prefers-reduced-motion: no-preference) { … }` block (balanced braces)
    for (;;) {
      const at = css.indexOf('@media (prefers-reduced-motion: no-preference)');
      if (at < 0) break;
      let depth = 0;
      let end = css.indexOf('{', at);
      for (let i = end; i < css.length; i++) {
        if (css[i] === '{') depth++;
        if (css[i] === '}' && --depth === 0) {
          end = i;
          break;
        }
      }
      css = css.slice(0, at) + css.slice(end + 1);
    }
    expect(css).not.toMatch(/animation:/);
  });
});

/**
 * MOTION-4 (#529): the movement ends by itself. The end frame of every
 * animation is the element's own style (no `to` / `100%` stop, no fill), so
 * what stays on screen is the composed picture, the same as without motion.
 */
describe('HeroMedia moves once and comes to rest', () => {
  const css = media.slice(media.indexOf('<style>'));
  const animations = [...css.matchAll(/\banimation:\s*([^;]+);/g)].map((m) => m[1]!);
  const seconds = (value: string) =>
    [...value.matchAll(/(-?[\d.]+)(ms|s)\b/g)].map(
      (m) => Number(m[1]) / (m[2] === 'ms' ? 1000 : 1),
    );
  const delays = [...css.matchAll(/animation-delay:\s*([^;]+);/g)].flatMap((m) => seconds(m[1]!));

  it('every animation is over within 5 s of starting, delays counted', () => {
    expect(animations.length).toBeGreaterThan(0);
    expect(delays.every((d) => d >= 0)).toBe(true); // a negative delay starts mid-movement
    for (const value of animations) {
      expect(value).not.toContain('infinite');
      const [duration = 0, delay = 0] = seconds(value);
      const times = Number(value.match(/(?:^|\s)(\d+)(?=\s|$)/)?.[1] ?? 1);
      expect(duration * times + Math.max(delay, 0, ...delays), value).toBeLessThanOrEqual(5);
    }
    // no other way to lengthen or repeat one
    expect(css).not.toMatch(/animation-(duration|iteration-count|direction|fill-mode):/);
  });

  it('ends on the element’s own style, not on a frame of the movement', () => {
    const frames = [...css.matchAll(/@keyframes hm-[\w-]+\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)];
    expect(frames.length).toBe(animations.length);
    for (const [all, body] of frames) {
      expect(body, all).not.toMatch(/(^|[\s,])(to|100%)\s*[,{]/);
    }
    expect(animations.join(' ')).not.toMatch(/forwards|both|reverse|alternate/);
  });

  it('the DNA can switch all of them off with --hero-motion', () => {
    for (const value of animations) expect(value).toMatch(/^var\(--hero-motion, hm-[\w-]+\)/);
  });
});

describe('Hero3D (three.js) cost and lifecycle', () => {
  it('three is a dynamic import, so it never enters a page static JS', () => {
    expect(hero3d).toMatch(/import\('three'\)/);
    expect(hero3d).not.toMatch(/from 'three'/);
  });

  it('skips reduced motion and missing WebGL, pauses off-screen, and releases everything', () => {
    expect(hero3d).toMatch(/prefers-reduced-motion: reduce/);
    expect(hero3d).toMatch(/catch \{\s*return;/);
    expect(hero3d).toMatch(/IntersectionObserver/);
    expect(hero3d).toMatch(/document\.hidden/);
    expect(hero3d).toMatch(/createDisposer/);
    expect(hero3d).toMatch(/renderer\.dispose\(\)/);
    expect(hero3d).toMatch(/cancelAnimationFrame/);
    expect(hero3d).toMatch(/ErrorBoundary/);
  });
});

describe('software GPUs keep the CSS view', () => {
  it('asks who draws before downloading three.js, and tests can force the scene', () => {
    expect(hero3d.indexOf('drawnBySoftware()')).toBeGreaterThan(0);
    expect(hero3d.lastIndexOf('drawnBySoftware()')).toBeLessThan(hero3d.indexOf("import('three')"));
    expect(hero3d).toMatch(/swiftshader\|llvmpipe/i);
    // The review browser is itself a software GPU: without this it goes blind again.
    expect(hero3d).toContain('__forceWebgl');
    expect(readFileSync('scripts/design-review.mjs', 'utf8')).toContain('__forceWebgl = true');
  });
});

describe('one picture at a time (spec 2026-12-04: the CSS view shows until WebGL loads)', () => {
  it('Hero3D marks its hero only after a frame is drawn, and unmarks it when WebGL goes', () => {
    const drawn = hero3d.indexOf('renderer.render(scene, camera);');
    expect(drawn).toBeGreaterThan(0);
    expect(hero3d.indexOf("dataset.webgl = 'on'", drawn)).toBeGreaterThan(drawn);
    expect(hero3d).toMatch(/webglcontextlost/);
    expect(hero3d).toMatch(/delete \w+\.dataset\.webgl/);
  });

  it('HeroMedia hides the CSS exploded view while the mark is on', () => {
    expect(media).toMatch(/\.hm\[data-webgl='on'\] \.hm-scene\s*\{\s*visibility: hidden;/);
  });
});

describe('create-inceptor-app with a hero', () => {
  let dir: string;
  const gen = (name: string, hero: string) =>
    spawnSync(
      'node',
      [
        'scripts/init.mjs',
        '--name',
        name,
        '--direction',
        'product',
        '--set',
        `hero=${hero}`,
        '--out',
        join(dir, name),
      ],
      { encoding: 'utf8' },
    );
  const read = (name: string, rel: string) => readFileSync(join(dir, name, rel), 'utf8');
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'init-hero-'));
    for (const hero of ['scene3d', 'terrain', 'lines']) {
      const res = gen(hero, hero);
      if (res.status !== 0) throw new Error(res.stderr);
    }
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('the WebGL hero brings three.js, its types and the island; the others bring none of it', () => {
    const three = JSON.parse(read('scene3d', 'package.json'));
    expect(three.dependencies.three).toBeTruthy();
    expect(three.devDependencies['@types/three']).toBeTruthy();
    expect(existsSync(join(dir, 'scene3d', 'src/components/islands/Hero3D.tsx'))).toBe(true);
    for (const name of ['terrain', 'lines']) {
      const pkg = JSON.parse(read(name, 'package.json'));
      expect(pkg.dependencies.three, name).toBeUndefined();
      expect(existsSync(join(dir, name, 'src/components/islands/Hero3D.tsx')), name).toBe(false);
    }
  });

  it('the page uses the hero the DNA chose, and the block files exist', () => {
    expect(read('terrain', 'src/pages/index.astro')).toContain('<HeroMedia kind="terrain"');
    expect(existsSync(join(dir, 'terrain', 'src/components/blocks/HeroMedia.astro'))).toBe(true);
    expect(read('lines', 'src/pages/index.astro')).toContain('<HeroGraphic');
    expect(existsSync(join(dir, 'lines', 'src/assets/blocks/hero-lines.svg'))).toBe(true);
    expect(JSON.parse(read('terrain', 'design/dna.json')).axes.hero).toBe('terrain');
  });
});
