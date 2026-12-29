import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { groupsFor } from '../../scripts/lib/bundle-graph.mjs';

/**
 * Issue #351: `performance-budgets.json` is the single source of the page-size
 * budgets `scripts/check-budgets.mjs` enforces inside `npm run check` (so on
 * every PR). This pins its shape and the policy around it. The numbers come
 * from a measurement with ~5% headroom and are never raised to absorb a
 * regression (docs/building/performance-budgets.md).
 */
const ROOT = resolve(__dirname, '../..');
type Group = {
  '//': string;
  pages: string[];
  maxStaticJsGzKb: number;
  maxTotalGzKb?: number;
  dominantChunk: string | string[];
  overrides?: Record<string, number>;
};
const budgets = JSON.parse(readFileSync(resolve(ROOT, 'performance-budgets.json'), 'utf8')) as {
  groups: Record<string, Group>;
};
const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};

describe('performance-budgets.json', () => {
  it('gives every group a comment that names the chunk dominating it', () => {
    for (const [name, group] of Object.entries(budgets.groups)) {
      const dominant = [group.dominantChunk].flat();
      expect(dominant.length, name).toBeGreaterThan(0);
      for (const chunk of dominant) expect(group['//'], name).toContain(chunk);
      expect(group['//'].length, name).toBeGreaterThan(60);
    }
  });

  it('never lets an override loosen its group', () => {
    for (const [name, group] of Object.entries(budgets.groups)) {
      for (const [pattern, kb] of Object.entries(group.overrides ?? {})) {
        expect(kb, `${name} ${pattern}`).toBeLessThanOrEqual(group.maxStaticJsGzKb);
      }
    }
  });

  it('covers every route family of this repo exactly once', () => {
    const owner: Record<string, string> = {
      '/': 'site',
      '/404': 'site',
      '/blog/': 'site',
      '/blog/welcome/': 'site',
      '/docs/': 'site',
      '/docs/start-here/quick-start/': 'site',
      '/es/': 'site',
      '/es/docs/': 'site',
      '/how-it-works/': 'site',
      '/looks/': 'looks',
      '/login/': 'forms',
      '/contact/': 'forms',
      '/gallery/': 'gallery',
      '/gallery/dialog/': 'gallery',
      '/demos/': 'demos',
      '/demos/dashboard/': 'demos',
      '/blocks/': 'demos',
      '/blocks/settings/': 'demos',
      '/showcase/': 'demos',
      '/showcase/wizard/': 'demos',
      '/dashboard/': 'redirects',
      '/data/': 'redirects',
      '/data/large/': 'redirects',
    };
    for (const [route, group] of Object.entries(owner)) {
      expect(groupsFor(route, budgets), route).toEqual([group]);
    }
  });

  it('names every chunk that dominates some page, so the gate prints no false warning', () => {
    expect(budgets.groups.gallery?.dominantChunk).toEqual([
      'client',
      'use-mounted',
      'preload-helper',
    ]);
    expect(budgets.groups.demos?.dominantChunk).toEqual([
      'client',
      'use-mounted',
      'preload-helper',
      'schemas',
    ]);
  });

  it('writes a limit for the on-demand three.js chunk (#530)', () => {
    const { lazyChunks } = budgets as unknown as { lazyChunks?: { three?: { maxGzKb: number } } };
    expect(lazyChunks?.three?.maxGzKb).toBeGreaterThan(0);
  });

  it('holds the redirect stubs (meta refresh, no script) to zero JS', () => {
    expect(budgets.groups.redirects?.maxStaticJsGzKb).toBe(1);
  });
});

describe('npm run check', () => {
  it('runs the budget gate after the build, in the serial tail', () => {
    expect(pkg.scripts['check:budgets']).toBe('node scripts/check-budgets.mjs');
    expect(pkg.scripts.check).toMatch(/--serial build check:budgets check:classes check:links$/);
  });
});
