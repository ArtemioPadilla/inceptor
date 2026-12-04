import { describe, expect, it } from 'vitest';
import {
  formatDesignReport,
  lintDesignSample,
  spacingUnitPx,
  type DesignSample,
} from '../../scripts/lib/design-lint.mjs';
import { parseArgs, slugForPath } from '../../scripts/design-review.mjs';

/**
 * The deterministic half of the design review: what a computer can say about
 * a rendered page without taste. Each rule is pinned on a minimal sample so a
 * threshold change is a visible decision.
 */
function sample(over: Partial<DesignSample> = {}): DesignSample {
  return {
    url: '/',
    viewport: { width: 1440, height: 900 },
    theme: 'light',
    overflowX: 0,
    tokens: {
      primary: 'oklch(0.5 0.123 25)',
      radius: '0.25rem',
      fontDisplay: 'Instrument Serif',
      fontSans: 'Public Sans Variable',
    },
    text: [
      {
        tag: 'h1',
        chars: 20,
        fontSize: 48,
        fontFamily: 'Display',
        fontWeight: 700,
        leading: 1.1,
        color: 'a',
      },
      {
        tag: 'p',
        chars: 300,
        fontSize: 18,
        fontFamily: 'Text',
        fontWeight: 400,
        leading: 1.6,
        color: 'b',
        lineLengthCh: 68,
      },
      {
        tag: 'a',
        chars: 10,
        fontSize: 16,
        fontFamily: 'Text',
        fontWeight: 600,
        leading: 1.5,
        color: 'c',
      },
    ],
    spacing: [8, 16, 24, 32, 48, 64, 1],
    radii: [4, 8],
    shadows: ['0 1px 2px black'],
    backgrounds: ['white'],
    targets: [{ tag: 'a', name: 'Start', width: 160, height: 48, inline: false }],
    headings: [
      { level: 1, text: 'Title' },
      { level: 2, text: 'Section' },
    ],
    primaryActions: [{ tag: 'a', name: 'Start' }],
    ...over,
  };
}
const rules = (s: DesignSample) =>
  lintDesignSample(s).findings.map((f) => `${f.severity}:${f.rule}`);

describe('design lint', () => {
  it('a disciplined page has no findings', () => {
    expect(rules(sample())).toEqual([]);
  });

  it('flags a page that follows no type scale', () => {
    const text = Array.from({ length: 13 }, (_, i) => ({
      tag: 'span',
      chars: 5,
      fontSize: 11 + i,
      fontFamily: 'Text',
      fontWeight: 400,
      leading: 1.5,
      color: 'a',
    }));
    expect(rules(sample({ text: [...sample().text, ...text] }))).toContain('error:type-scale');
  });

  it('flags a fourth font family and spacing off the 4 px grid', () => {
    const text = ['A', 'B', 'C', 'D'].map((f) => ({ ...sample().text[0]!, fontFamily: f }));
    expect(rules(sample({ text }))).toContain('error:type-families');
    expect(rules(sample({ spacing: [7, 13, 18, 22, 8] }))).toContain('warn:spacing-grid');
  });

  it('flags targets under 24 px, but not links inside a sentence', () => {
    const small = { tag: 'button', name: 'x', width: 20, height: 20, inline: false };
    expect(rules(sample({ targets: [small] }))).toContain('error:target-size');
    expect(rules(sample({ targets: [{ ...small, tag: 'a', inline: true }] }))).not.toContain(
      'error:target-size',
    );
  });

  it('warns about touch targets under 44 px only at phone width', () => {
    const t = { tag: 'button', name: 'Go', width: 80, height: 36, inline: false };
    expect(rules(sample({ targets: [t] }))).not.toContain('warn:touch-target');
    expect(rules(sample({ targets: [t], viewport: { width: 390, height: 844 } }))).toContain(
      'warn:touch-target',
    );
  });

  it('flags sideways scroll, long lines, heading jumps and a crowd of primary actions', () => {
    expect(rules(sample({ overflowX: 120 }))).toContain('error:overflow-x');
    const long = { ...sample().text[1]!, lineLengthCh: 110 };
    expect(rules(sample({ text: [long] }))).toContain('warn:line-length');
    expect(
      rules(
        sample({
          headings: [
            { level: 1, text: 'T' },
            { level: 3, text: 'S' },
          ],
        }),
      ),
    ).toContain('warn:heading-order');
    const actions = ['A', 'B', 'C'].map((name) => ({ tag: 'button', name }));
    expect(rules(sample({ primaryActions: actions }))).toContain('warn:primary-actions');
  });

  it('says when a page still wears the scaffold identity', () => {
    const template = {
      primary: 'oklch(0.5 0.123 163)',
      radius: '0.625rem',
      fontDisplay: 'Fraunces Variable',
      fontSans: 'Hanken Grotesk Variable',
    };
    const { findings, metrics } = lintDesignSample(sample({ tokens: template }));
    expect(findings.map((f) => f.rule)).toContain('template-look');
    expect(metrics.templateLikeness).toBe(1);
  });

  it('the spacing grid follows the project --spacing token', () => {
    // A compact DNA: --spacing 0.225rem = 3.6 px, so 7.2, 14.4, 21.6 are on grid.
    const compact = sample({
      spacing: [7.2, 14.4, 21.6, 28.8],
      tokens: { ...sample().tokens, spacing: '0.225rem' },
    });
    expect(rules(compact)).not.toContain('warn:spacing-grid');
    expect(rules({ ...compact, tokens: { ...compact.tokens, spacing: '0.25rem' } })).toContain(
      'warn:spacing-grid',
    );
    expect(spacingUnitPx('0.275rem')).toBeCloseTo(4.4);
    expect(spacingUnitPx('')).toBeNull();
  });

  it('thresholds are overridable', () => {
    const s = sample({ radii: [2, 4, 6, 8, 12] });
    expect(rules(s)).toContain('warn:radius-scale');
    expect(lintDesignSample(s, { thresholds: { radiiWarn: 8 } }).findings).toEqual([]);
  });

  it('formats a report with a row per capture and the findings under it', () => {
    const { metrics, findings } = lintDesignSample(sample({ overflowX: 40 }));
    const md = formatDesignReport([
      {
        url: '/',
        viewport: { width: 390, height: 844 },
        theme: 'dark',
        metrics,
        findings,
        screenshot: 'home-390-dark.png',
      },
    ]);
    expect(md).toMatch(/\| \/ \| 390×844 \| dark \|/);
    expect(md).toMatch(/\*\*error\*\* `overflow-x`/);
    expect(md).toContain('home-390-dark.png');
  });
});

describe('design-review CLI', () => {
  it('parses pages, viewports and themes', () => {
    const o = parseArgs([
      '--pages',
      '/,/about/',
      '--viewports',
      '390x844,1440x900',
      '--themes',
      'dark',
    ]);
    expect(o.pages).toEqual(['/', '/about/']);
    expect(o.viewports).toEqual([
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ]);
    expect(o.themes).toEqual(['dark']);
    expect(o.base).toBe('http://localhost:4321');
  });

  it('the phone touch-target threshold is 44 px, and 48 px for Android on request', () => {
    expect(parseArgs([]).touchTarget).toBe(44);
    expect(parseArgs(['--touch-target', '48']).touchTarget).toBe(48);
    expect(() => parseArgs(['--touch-target', 'big'])).toThrow(/touch-target/);
    expect(() => parseArgs(['--touch-target', '12'])).toThrow(/touch-target/);
    const t = { tag: 'button', name: 'Go', width: 80, height: 46, inline: false };
    const phone = sample({ targets: [t], viewport: { width: 390, height: 844 } });
    expect(rules(phone)).not.toContain('warn:touch-target');
    expect(
      lintDesignSample(phone, { thresholds: { touchTargetPx: 48 } }).findings.map((f) => f.rule),
    ).toContain('touch-target');
  });

  it('rejects a malformed viewport or theme', () => {
    expect(() => parseArgs(['--viewports', 'wide'])).toThrow(/viewport/);
    expect(() => parseArgs(['--themes', 'sepia'])).toThrow(/theme/);
  });

  it('names screenshots after the path', () => {
    expect(slugForPath('/')).toBe('home');
    expect(slugForPath('/docs/intro/')).toBe('docs-intro');
  });
});
