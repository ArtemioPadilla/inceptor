import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (f: string) => readFileSync(f, 'utf8');
/** The markup alone: no frontmatter, no script, no comments. */
const markup = (f: string) =>
  read(f)
    .replace(/^---[\s\S]*?\n---/, '')
    .replace(/<script>[\s\S]*?<\/script>/g, '')
    .replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}/g, '');

describe('the page around /es/ speaks Spanish', () => {
  const layout = read('src/layouts/BaseLayout.astro');

  it.each(['SiteHeader', 'SiteFooter', 'SiteNotices'])('BaseLayout tells %s the language', (c) => {
    expect(layout).toContain(`<${c} lang={lang} />`);
  });

  it('the header passes it on to the search button and the theme button', () => {
    const header = read('src/components/common/SiteHeader.astro');
    expect(header).toContain('<GlobalSearch lang={lang} />');
    expect(header).toContain('<ThemeToggle lang={lang} />');
  });

  it.each([
    ['src/layouts/BaseLayout.astro', ['Skip to content']],
    ['src/components/common/SiteHeader.astro', ['Switch language', 'aria-label="Main"']],
    [
      'src/components/common/SiteFooter.astro',
      ['Explore', 'Language<', 'MIT License', 'Built with <'],
    ],
    ['src/components/common/GlobalSearch.astro', ['>Search<']],
    [
      'src/components/common/SiteNotices.astro',
      ['Got it', 'Install app', 'Reload', 'Update available', 'Diagnostics are captured'],
    ],
  ])('%s hard-codes no English', (file, phrases) => {
    for (const phrase of phrases) expect(markup(file)).not.toContain(phrase);
  });
});

describe('README', () => {
  it('shows the real state of CI, not a picture that always says passing', () => {
    const readme = read('README.md');
    expect(readme).not.toContain('build-passing');
    expect(readme).toContain('actions/workflows/ci.yml/badge.svg?branch=main');
  });
});
