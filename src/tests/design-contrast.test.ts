import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lintContrast } from '../../scripts/lib/design-lint.mjs';

/**
 * design:review measures text contrast on the rendered page with axe-core's
 * color-contrast rule: token tests only cover the pairs the tokens promise,
 * not what a page puts on what.
 */
const node = (target: string, data: Record<string, unknown>) => ({
  target: [target],
  any: [{ data }],
});
const low = node('p.faint', {
  contrastRatio: 2.3,
  expectedContrastRatio: '4.5:1',
  fgColor: '#aaaaaa',
  bgColor: '#ffffff',
});

describe('contrast findings', () => {
  it('text below WCAG AA is an error that names the element and both ratios', () => {
    const [finding, ...rest] = lintContrast({
      violations: [{ id: 'color-contrast', nodes: [low] }],
      incomplete: [],
    });
    expect(rest).toEqual([]);
    expect(finding).toMatchObject({ rule: 'contrast', severity: 'error' });
    expect(finding!.message).toContain('p.faint 2.3:1 (needs 4.5:1, #aaaaaa on #ffffff)');
  });

  it('text axe cannot measure (on an image or a gradient) is listed, never failed', () => {
    const findings = lintContrast({
      violations: [],
      incomplete: [{ id: 'color-contrast', nodes: [node('h1', {})] }],
    });
    expect(findings.map((f) => `${f.severity}:${f.rule}`)).toEqual(['taste:contrast-unmeasured']);
    expect(findings[0]!.message).toContain('h1');
  });

  it('a page with enough contrast has no finding', () => {
    expect(lintContrast({ violations: [], incomplete: [] })).toEqual([]);
  });

  it('design:review runs it on every theme and width, and generated projects get axe', () => {
    const review = readFileSync('scripts/design-review.mjs', 'utf8');
    expect(review).toMatch(/withRules\(\['color-contrast'\]\)/);
    expect(review).toContain('lintContrast(');
    expect(readFileSync('scripts/init.mjs', 'utf8')).toContain("'@axe-core/playwright'");
  });
});
