import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import siteHeader from '../components/common/SiteHeader.astro?raw';

const mobileSpec = readFileSync(
  new URL('../../tests/visual/mobile.spec.ts', import.meta.url),
  'utf8',
);

/**
 * Issue #373: the header pushed every page into a horizontal scroll on phones
 * and tablets. Its links, search and theme buttons sat in one row that could
 * neither wrap nor shrink, so the row was as wide as its contents. Adding
 * "Looks" (#340) made it 35px wider than a 390px phone, and even before that
 * it overflowed at 320–370px and 640–720px, widths the browser check never
 * measured.
 *
 * The overflow check (tests/visual/mobile.spec.ts) needs a browser, so it runs
 * only in visual.yml (dispatch and weekly, #334). These source pins run in
 * `npm run check`. A PR that puts the header back into a row that can't reflow
 * fails here, not days later in the weekly run.
 */

/** The opening tag of the header's `<nav aria-label="Main">`. */
function mainNavTag(src: string): string {
  const tag = src.match(/<nav\b[^>]*aria-label="Main"[^>]*>/);
  expect(tag, 'SiteHeader has a <nav aria-label="Main">').not.toBeNull();
  return tag![0];
}

/** The section-links wrapper: the element whose first child is `nav.map(`. */
function linksWrapper(src: string): { classes: string[]; start: number; end: number } {
  const m = src.match(/<div\s+class="([^"]+)"\s*>\s*\{\s*nav\.map\(/);
  expect(m, 'the section links (nav.map) have a wrapper of their own').not.toBeNull();
  const start = m!.index!;
  // The links are <a>s, so the first </div> after nav.map closes the wrapper.
  const end = src.indexOf('</div>', start + m![0].length);
  return { classes: (m![1] ?? '').split(/\s+/), start, end };
}

describe('SiteHeader reflows instead of overflowing (#373)', () => {
  it('the main nav row may wrap', () => {
    expect(mainNavTag(siteHeader)).toMatch(/class="[^"]*\bflex-wrap\b/);
  });

  it('the section links sit in their own wrapper, apart from the search and theme buttons', () => {
    const { end } = linksWrapper(siteHeader);
    expect(siteHeader.indexOf('<GlobalSearch')).toBeGreaterThan(end);
    expect(siteHeader.indexOf('<ThemeToggle')).toBeGreaterThan(end);
  });

  it('below lg the links take a full row of their own, and wrap within it', () => {
    const { classes } = linksWrapper(siteHeader);
    for (const c of ['order-last', 'w-full', 'flex-wrap', 'min-w-0']) {
      expect(classes, `links wrapper needs "${c}"`).toContain(c);
    }
  });

  it('from lg up the links rejoin the single row, between the wordmark and the tools', () => {
    const { classes } = linksWrapper(siteHeader);
    for (const c of ['lg:order-none', 'lg:w-auto', 'lg:ml-auto']) {
      expect(classes, `links wrapper needs "${c}"`).toContain(c);
    }
  });

  it('keeps the links before the tools in source order, so tab and reading order do not change', () => {
    const { start } = linksWrapper(siteHeader);
    expect(start).toBeLessThan(siteHeader.indexOf('<GlobalSearch'));
  });
});

describe('the mobile overflow check covers phones and tablets (#373)', () => {
  it('measures 320px (WCAG 1.4.10 reflow), 390px and the 640–768px tablet band', () => {
    const widths = mobileSpec.match(/const WIDTHS = \[([^\]]+)\]/);
    expect(widths, 'mobile.spec.ts declares const WIDTHS = [...]').not.toBeNull();
    const list = (widths![1] ?? '').split(',').map((w) => Number(w.trim()));
    for (const w of [320, 390, 640, 768]) expect(list).toContain(w);
  });

  it('still allows at most a 1px rounding artifact', () => {
    expect(mobileSpec).toMatch(/toBeLessThanOrEqual\(1\)/);
  });
});
