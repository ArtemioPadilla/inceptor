import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { scanSource } from '../../scripts/lib/design-slop.mjs';
import { AXES, DIRECTIONS, dnaDistance, resolveDna } from '../../scripts/design-dna.mjs';
import { heroNeeds, landing } from '../../scripts/looks.mjs';

/**
 * The `composition` axis: how the sections below the hero are arranged.
 * Spec: docs/design/2026-12-08-section-composition.md.
 */
const block = readFileSync('src/components/blocks/SectionComposition.astro', 'utf8');
const kinds = Object.keys(AXES.composition).filter((k) => k !== 'stack');

describe('composition axis', () => {
  it('has the five values of the spec', () => {
    expect(Object.keys(AXES.composition)).toEqual([
      'stack',
      'bento',
      'scroller',
      'editorial',
      'timeline',
    ]);
  });

  it('every direction allows two or three real values, no repeats', () => {
    for (const [id, dir] of Object.entries(DIRECTIONS)) {
      const allowed = dir.axes.composition as string[];
      expect(allowed.length, id).toBeGreaterThanOrEqual(2);
      expect(allowed.length, id).toBeLessThanOrEqual(3);
      expect(new Set(allowed).size, id).toBe(allowed.length);
      for (const v of allowed) expect(Object.keys(AXES.composition), `${id}:${v}`).toContain(v);
    }
  });

  it('the canonical values are not all the same, and the axis moves directions apart', () => {
    const canonical = Object.values(DIRECTIONS).map((d) => d.axes.composition[0]);
    expect(new Set(canonical).size).toBeGreaterThanOrEqual(4);
    const a = resolveDna({ direction: 'product' });
    const b = resolveDna({ direction: 'product', set: { composition: 'timeline' } });
    expect(dnaDistance(a, b)).toBeGreaterThan(0);
  });

  it('--set composition accepts a value and rejects others', () => {
    expect(resolveDna({ direction: 'swiss', set: { composition: 'bento' } }).axes.composition).toBe(
      'bento',
    );
    expect(() => resolveDna({ direction: 'swiss', set: { composition: 'masonry' } })).toThrow(
      /not a value/,
    );
  });
});

describe('SectionComposition block', () => {
  it('is token-only (no slop findings)', () => {
    expect(scanSource('src/components/blocks/SectionComposition.astro', block)).toEqual([]);
  });

  it('renders every item in a list, in order, for every kind', () => {
    for (const kind of kinds) expect(block, kind).toContain(`kind === '${kind}'`);
    expect((block.match(/items\.map/g) ?? []).length).toBe(kinds.length);
    expect((block.match(/role="list"/g) ?? []).length).toBe(kinds.length);
  });

  it('the scroller is a labelled, focusable region and respects reduced motion', () => {
    expect(block).toContain('role="region"');
    expect(block).toContain('aria-label={label}');
    expect(block).toContain('tabindex="0"');
    expect(block).toContain('motion-safe:scroll-smooth');
  });

  it('ships no client script', () => {
    expect(block).not.toMatch(/<script|client:/);
  });
});

describe('landing with a composition', () => {
  it('stack keeps the level ladder; other values use the block and keep #steps', () => {
    const stack = landing('product', { name: 'Acme', lang: 'en', composition: 'stack' });
    expect(stack).toContain('<LevelLadder');
    expect(stack).not.toContain('SectionComposition');
    for (const kind of kinds) {
      const page = landing('product', { name: 'Acme', lang: 'en', composition: kind });
      expect(page, kind).toContain(`<SectionComposition kind="${kind}"`);
      expect(page, kind).toContain(
        "import SectionComposition from '../components/blocks/SectionComposition.astro';",
      );
      expect(page, kind).toContain('id="steps"');
      expect(page, kind).not.toContain('<LevelLadder');
    }
  });

  it('works with every look and with a hero, and heroNeeds lists the block', () => {
    for (const look of ['editorial', 'bold', 'product']) {
      const page = landing(look, { name: 'Acme', lang: 'es', hero: 'mesh', composition: 'bento' });
      expect(page, look).toContain('<SectionComposition kind="bento"');
    }
    expect(heroNeeds('product', 'mesh', 'bento').blocks).toContain('SectionComposition');
    expect(heroNeeds('product', null, 'bento').blocks).toContain('SectionComposition');
    expect(heroNeeds('product', 'mesh').blocks).not.toContain('SectionComposition');
  });
});

describe('create-inceptor-app with a composition', () => {
  let dir = '';
  const gen = (name: string, composition: string) =>
    spawnSync(
      process.execPath,
      [
        'scripts/init.mjs',
        name,
        '--direction',
        'product',
        '--set',
        `composition=${composition}`,
        '--out',
        join(dir, name),
      ],
      { encoding: 'utf8' },
    );
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'init-composition-'));
    for (const c of ['bento', 'stack']) {
      const res = gen(c, c);
      if (res.status !== 0) throw new Error(res.stderr);
    }
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('copies the block and uses it only when the DNA chose one', () => {
    const bento = readFileSync(join(dir, 'bento', 'src/pages/index.astro'), 'utf8');
    expect(bento).toContain('<SectionComposition kind="bento"');
    expect(
      readFileSync(join(dir, 'bento', 'src/components/blocks/SectionComposition.astro'), 'utf8'),
    ).toBe(block);
    const stack = readFileSync(join(dir, 'stack', 'src/pages/index.astro'), 'utf8');
    expect(stack).not.toContain('SectionComposition');
    expect(
      JSON.parse(readFileSync(join(dir, 'bento', 'design/dna.json'), 'utf8')).axes.composition,
    ).toBe('bento');
  });
});
