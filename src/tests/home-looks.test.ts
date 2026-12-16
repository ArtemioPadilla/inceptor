import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DIRECTIONS, resolveDna, tileTokens } from '../../scripts/design-dna.mjs';

/**
 * The home's looks wall (#340, spec docs/design/2026-12-16-inceptor-home.md):
 * four directions draw the same card from their real tokens, at build time.
 */
const tiles = readFileSync('src/components/marketing/LookTiles.astro', 'utf8');
const ids = JSON.parse(
  /HOME_DIRECTIONS = (\[[^\]]+\])/.exec(tiles)![1]!.replace(/'/g, '"'),
) as string[];

describe('home looks wall', () => {
  it('shows four directions, not the site’s own, each a real catalogue entry', () => {
    expect(ids).toHaveLength(4);
    const site = JSON.parse(readFileSync('design/dna.json', 'utf8')).direction;
    expect(ids).not.toContain(site);
    for (const id of ids) expect(DIRECTIONS).toHaveProperty(id);
  });

  it('imports the display face of every tile, so the card wears its own type', () => {
    for (const id of ids) {
      const pkg = tileTokens(resolveDna({ direction: id })).displayPackage;
      expect(tiles, id).toContain(`import '${pkg}'`);
    }
  });

  it('is static: no script and no client island', () => {
    expect(tiles).not.toMatch(/<script/);
    for (const page of ['src/pages/index.astro', 'src/pages/es/index.astro']) {
      const src = readFileSync(page, 'utf8');
      expect(src).toContain('<LookTiles lang=');
      expect(src).not.toMatch(/client:(load|idle|visible)/);
      expect(src).toMatch(/style="view-transition-name: page-title"/);
    }
  });

  it('both homes carry the approved H1', () => {
    expect(readFileSync('src/i18n/es.ts', 'utf8')).toContain(
      'Un andamio. Cada producto con su propia cara.',
    );
    expect(readFileSync('src/pages/index.astro', 'utf8')).toContain(
      'One scaffold. Every product looks like itself.',
    );
  });
});
