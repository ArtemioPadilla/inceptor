import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_THRESHOLDS } from '../../scripts/lib/design-lint.mjs';

/**
 * design:review on a generated swiss project (issue #390) flagged two phone
 * targets under 44 px (the header brand link, 98x28, and the theme toggle,
 * 36x36) and 9 text colours. The first two are fixed at the source; the
 * colour count was a threshold too tight for pages with brand-fill blocks.
 */
describe('phone touch targets (playbook PLAT-2)', () => {
  it('the theme toggle is 44 px on a phone and keeps its 36 px size from sm up', () => {
    const toggle = readFileSync('src/components/common/ThemeToggle.astro', 'utf8');
    expect(toggle).toMatch(/h-11 w-11[^"]*sm:h-9 sm:w-9/);
  });

  it('the generated header brand link is at least 44 px tall', () => {
    const init = readFileSync('scripts/init.mjs', 'utf8');
    expect(init).toMatch(/class="inline-flex min-h-11 items-center font-display text-lg/);
  });

  it('the generated header nav links are at least 44 px tall too', () => {
    const init = readFileSync('scripts/init.mjs', 'utf8');
    expect(init).toMatch(/class="inline-flex min-h-11 items-center rounded-md px-2 text-muted-foreground/);
  });

  it('the text-colour warning allows the ink of each brand fill', () => {
    expect(DEFAULT_THRESHOLDS.textColorsWarn).toBe(11);
  });
});
