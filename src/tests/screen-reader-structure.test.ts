import { t } from '@/i18n';
import { describe, expect, it } from 'vitest';
import siteHeader from '../components/common/SiteHeader.astro?raw';
import docsLayout from '../layouts/DocsLayout.astro?raw';
import blogPost from '../pages/blog/[...slug].astro?raw';
import galleryEntry from '../pages/gallery/[component].astro?raw';
import login from '../pages/login.astro?raw';
import showcaseNav from '../components/islands/ShowcaseNav.tsx?raw';

/**
 * Issue #353: page-level structure the accessibility-tree invariants
 * (scripts/lib/aria-invariants.mjs, run by tests/visual/screen-reader.spec.ts)
 * found broken on the a11y routes. Source-level pins, so the defect is caught
 * in `npm run check` and not only when the browser smoke is dispatched.
 *
 *  - Every page has the header nav plus at least the footer nav, so each
 *    `<nav>` needs its own label or a screen reader's landmark list shows
 *    several indistinguishable "navigation" entries.
 *  - /login had no level-1 heading (the form's heading is an h2).
 */
const navTags = (src: string) => src.match(/<nav\b[^>]*>/g) ?? [];

describe('navigation landmarks are labelled', () => {
  it.each([
    ['SiteHeader.astro', siteHeader],
    ['DocsLayout.astro (previous/next)', docsLayout],
    ['blog/[...slug].astro (back link)', blogPost],
    ['gallery/[component].astro (back link)', galleryEntry],
  ])('%s labels every <nav>', (_name, src) => {
    const tags = navTags(src);
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) expect(tag).toMatch(/aria-label(ledby)?=/);
  });

  it('labels the header nav "Main", in the language of the page', () => {
    expect(navTags(siteHeader)[0]).toContain("aria-label={t(lang, 'chrome.main')}");
    expect(t('en', 'chrome.main')).toBe('Main');
  });

  it('the gallery NavigationMenu demo (a <nav>) is labelled', () => {
    expect(showcaseNav).toMatch(/<NavigationMenu\s+aria-label="[^"]+"/);
  });
});

describe('/login', () => {
  it('has exactly one level-1 heading', () => {
    expect(login.match(/<h1\b/g)).toHaveLength(1);
  });
});

describe('wiring', () => {
  it('`npm run a11y` runs the screen-reader smoke beside the axe gate', async () => {
    const { readFileSync } = await import('node:fs');
    const pkg = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.a11y).toContain('tests/visual/a11y.spec.ts');
    expect(pkg.scripts.a11y).toContain('tests/visual/screen-reader.spec.ts');
    expect(pkg.scripts['a11y:sr']).toBe('playwright test tests/visual/screen-reader.spec.ts');
  });
});

describe('label in name (#368, WCAG 2.5.3)', () => {
  it('the docs "Edit this page on GitHub" link has no aria-label replacing its visible text', () => {
    const link = docsLayout.match(/<a\b[^>]*>\s*Edit this page on GitHub/)?.[0] ?? '';
    expect(link).not.toBe('');
    expect(link).not.toMatch(/aria-label=/);
  });
});
