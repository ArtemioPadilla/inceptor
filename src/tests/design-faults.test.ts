import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_THRESHOLDS,
  lintDesignSample,
  lintHoverSample,
  shiftedNeighbours,
  type DesignSample,
} from '../../scripts/lib/design-lint.mjs';
import { parseArgs } from '../../scripts/design-review.mjs';

/**
 * Three faults design:review finds in the browser (#536): a hover or focus
 * that moves its neighbours, text cut off with no way to read it, and more
 * glass than GLASS-5 allows. The pure halves are pinned here; the browser
 * halves in tests/visual/design-review-faults.spec.ts.
 */
function sample(over: Partial<DesignSample> = {}): DesignSample {
  return {
    url: '/',
    viewport: { width: 1000, height: 800 },
    theme: 'light',
    overflowX: 0,
    tokens: {},
    text: [],
    spacing: [],
    radii: [],
    shadows: [],
    backgrounds: [],
    targets: [],
    headings: [{ level: 1, text: 'T' }],
    primaryActions: [],
    ...over,
  };
}
const found = (s: DesignSample, rule: string) =>
  lintDesignSample(s).findings.find((f) => f.rule === rule);

describe('text-clipped', () => {
  it('text cut off with no way to read it is a warning that names it', () => {
    const clipped = [{ selector: 'p.card', text: 'A long sentence', axis: 'y' as const, px: 14 }];
    const f = found(sample({ clipped }), 'text-clipped');
    expect(f).toMatchObject({ severity: 'warn', evidence: clipped });
    expect(f?.message).toContain('p.card');
  });

  it('a page that cuts nothing has no finding', () => {
    expect(found(sample({ clipped: [] }), 'text-clipped')).toBeUndefined();
  });
});

describe('glass-budget (GLASS-5)', () => {
  const glass = (y: number, over: { height?: number; width?: number; pinned?: boolean } = {}) => ({
    selector: 'div.glass',
    x: 0,
    y,
    width: 200,
    height: 100,
    pinned: false,
    ...over,
  });
  const budget = (list: ReturnType<typeof glass>[]) =>
    found(sample({ glass: list }), 'glass-budget');

  it('three small surfaces on a screen are inside the budget; a fourth is not', () => {
    expect(budget([glass(0), glass(200), glass(400)])).toBeUndefined();
    expect(budget([glass(0), glass(200), glass(400), glass(600)])).toMatchObject({
      severity: 'warn',
    });
  });

  it('counts per screen, not per page', () => {
    expect(budget([0, 900, 1800, 2700, 3600].map((y) => glass(y)))).toBeUndefined();
  });

  it('counts a pinned bar with what scrolls under it, at any depth', () => {
    const bar = glass(0, { pinned: true, height: 60 });
    expect(budget([bar, glass(3000), glass(3200), glass(3400)])?.message).toContain('4');
  });

  it('a quarter of the screen is the limit, however few the surfaces', () => {
    expect(budget([glass(0, { width: 1000, height: 200 })])).toBeUndefined();
    expect(budget([glass(2000, { width: 1000, height: 240 })])?.message).toContain('30%');
  });

  it('the playbook states the limits the lint enforces', () => {
    const rule = readFileSync('docs/design/ux-ui-playbook.md', 'utf8')
      .split('### GLASS-5')[1]!
      .split('### ')[0]!;
    expect(rule).toContain(`${DEFAULT_THRESHOLDS.glassSurfacesMax} blurred surfaces`);
    expect(rule).toContain(`${DEFAULT_THRESHOLDS.glassShareMax * 100}%`);
  });
});

describe('hover-shift (MOTION-9)', () => {
  const box = (x: number, y: number) => ({ name: 'p "Next"', box: [x, y, 100, 20] });

  it('a neighbour that moves on hover and comes back has shifted', () => {
    expect(shiftedNeighbours([box(0, 0)], [box(0, 2)], [box(0, 0)])).toEqual([
      { name: 'p "Next"', px: 2 },
    ]);
  });

  it('a neighbour that stays where it went moved on its own (a late image)', () => {
    expect(shiftedNeighbours([box(0, 0)], [box(0, 40)], [box(0, 40)])).toEqual([]);
    expect(shiftedNeighbours([box(0, 0)], [box(0, 0)], [box(0, 0)])).toEqual([]);
  });

  const hover = (over: Partial<Parameters<typeof lintHoverSample>[0]> = {}) =>
    lintHoverSample({ url: '/', tried: 3, shifts: [], unmeasured: [], skipped: 0, ...over });

  it('names the control, the state and what it moved', () => {
    const shifts = [
      { target: 'a "Docs"', state: 'focus' as const, moved: [{ name: 'a "Blog"', px: 3 }] },
    ];
    const [f] = hover({ shifts }).findings;
    expect(f).toMatchObject({ rule: 'hover-shift', severity: 'warn' });
    expect(f?.message).toContain('a "Docs" (focus)');
    expect(f?.message).toContain('a "Blog" 3px');
  });

  it('a page whose controls move nothing passes', () => {
    expect(hover().findings).toEqual([]);
  });

  it('a control that could not be tried is reported, not passed', () => {
    expect(hover({ unmeasured: ['button "Menu"'] }).findings).toMatchObject([
      { rule: 'hover-unmeasured', severity: 'warn' },
    ]);
    expect(hover({ skipped: 7 }).findings[0]?.message).toContain('7');
  });

  it('design:review runs the pass unless it is turned off', () => {
    expect(parseArgs([]).hover).toBe(true);
    expect(parseArgs(['--no-hover']).hover).toBe(false);
    expect(readFileSync('scripts/design-review.mjs', 'utf8')).toMatch(/hoverPass\(browser, opts\)/);
  });
});
