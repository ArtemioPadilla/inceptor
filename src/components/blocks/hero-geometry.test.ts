/**
 * Seeded geometry of the CSS heroes (#535,
 * docs/design/2026-12-29-hero-geometry.md). `create-inceptor-app` passes a seed
 * from 0 to 999, so that whole domain is checked, not a sample of it.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

import { heroGeometry, type HeroGeometry } from './hero-geometry';

const KINDS = [
  'exploded',
  'horizon',
  'orbits',
  'mesh',
  'terrain',
  'device',
  'type',
] as const satisfies readonly (keyof HeroGeometry)[];
const SEEDS = Array.from({ length: 1000 }, (_, i) => i);
const ALL = SEEDS.map((seed) => heroGeometry(seed));

const within = (value: number, min: number, max: number) => {
  expect(value).toBeGreaterThanOrEqual(min);
  expect(value).toBeLessThanOrEqual(max);
};

describe('the same seed draws the same', () => {
  it('gives an equal drawing every time, without asking chance or the clock', () => {
    const random = vi.spyOn(Math, 'random');
    const now = vi.spyOn(Date, 'now');
    for (const seed of [0, 1, 42, 999]) expect(heroGeometry(seed)).toEqual(heroGeometry(seed));
    expect(random).not.toHaveBeenCalled();
    expect(now).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('without a seed it is the authored drawing, as before', () => {
    const g = heroGeometry();
    expect(g.exploded).toMatchObject({ yaw: -38, tilt: 62, gap: 26, open: 62 });
    expect(g.exploded.lg).toEqual({ x: 26, y: 10 });
    expect(g.horizon).toMatchObject({ sunX: 76, sunTop: 22, sunSize: 34, cell: 56, ridge: null });
    expect(g.orbits).toMatchObject({ cx: 470, cy: 200, core: 26 });
    expect(g.orbits.rings).toHaveLength(3);
    expect(g.terrain).toMatchObject({ seed: 7, surface: 9, azimuth: 235 });
    expect(g.device.panels).toEqual([]);
    expect(g.type.shape).toBeNull();
  });

  it('a seed that is not a number draws the authored one', () => {
    expect(heroGeometry(Number.NaN)).toEqual(heroGeometry());
    expect(heroGeometry(Number.POSITIVE_INFINITY)).toEqual(heroGeometry());
  });
});

describe('two seeds draw different geometry', () => {
  it.each(KINDS)('%s: the 1000 seeds of a new project give at least 990 drawings', (kind) => {
    expect(new Set(ALL.map((g) => JSON.stringify(g[kind]))).size).toBeGreaterThanOrEqual(990);
  });

  it.each(KINDS)('%s: no seed draws the authored picture', (kind) => {
    const authored = JSON.stringify(heroGeometry()[kind]);
    expect(ALL.filter((g) => JSON.stringify(g[kind]) === authored)).toEqual([]);
  });

  it('the difference shows: structure changes too, not only a few pixels', () => {
    const distinct = (pick: (g: HeroGeometry) => unknown) =>
      new Set(ALL.map((g) => JSON.stringify(pick(g)))).size;
    expect(distinct((g) => g.exploded.middle.map((p) => p.pattern))).toBe(6);
    expect(distinct((g) => Math.sign(g.exploded.yaw))).toBe(2);
    expect(distinct((g) => g.horizon.ridge?.length)).toBeGreaterThanOrEqual(4);
    expect(distinct((g) => g.orbits.rings.length)).toBe(3);
    expect(distinct((g) => g.mesh.rows.length)).toBe(3);
    expect(distinct((g) => g.terrain.pins.length)).toBe(3);
    expect(distinct((g) => g.device.layout)).toBe(3);
    expect(distinct((g) => g.type.shape?.kind)).toBe(4);
  });
});

describe('every seed stays composed (text on the left, picture on the right)', () => {
  it('seeds outside the usual range still draw', () => {
    for (const seed of [-1, 2.5, 2 ** 40]) {
      expect(heroGeometry(seed).orbits.rings.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('exploded: the tilt and turn keep the layers readable and apart', () => {
    for (const { exploded: e } of ALL) {
      within(Math.abs(e.yaw), 24, 50);
      within(e.tilt, 54, 66);
      within(e.gap, 22, 34);
      expect(e.open).toBeGreaterThan(e.gap);
      within(e.width, 46, 66);
      within(e.height, 46, 66);
    }
  });

  it('horizon and orbits: the focus is right of the veil', () => {
    for (const { horizon: h, orbits: o } of ALL) {
      within(h.sunX, 66, 82);
      within(h.sunTop, 10, 30);
      within(o.cx, 440, 490);
      within(o.cy, 180, 220);
      for (const point of h.ridge ?? []) within(point.y, 0, 100);
    }
  });

  it('terrain, device and type: nothing important moves under the text', () => {
    for (const { terrain, device, type } of ALL) {
      for (const pin of terrain.pins) {
        within(pin.x, 340, 600);
        within(pin.y, 110, 290);
      }
      // the screen starts no further left than 36 % of the section
      expect(100 - device.right - device.width).toBeGreaterThanOrEqual(36);
      within(type.right, 0, 14);
    }
  });
});

describe('colour stays in the CSS', () => {
  it('a drawing holds numbers and names, never a colour, so contrast is the DNA’s', () => {
    expect(JSON.stringify(ALL)).not.toMatch(/#[0-9a-f]{3}|rgb|hsl|oklch|var\(--/i);
  });

  it('HeroMedia draws every CSS hero from the seed', () => {
    const media = readFileSync('src/components/blocks/HeroMedia.astro', 'utf8');
    expect(media).toMatch(/heroGeometry\(seed\)/);
    for (const kind of KINDS) expect(media, kind).toMatch(new RegExp(`geo\\.${kind}\\b`));
  });
});
