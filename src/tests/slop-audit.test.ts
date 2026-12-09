import { describe, expect, it } from 'vitest';
import { DIRECTIONS } from '../../scripts/design-dna.mjs';
import { landing } from '../../scripts/looks.mjs';

/**
 * The owner's decisions on the AI-slop audit (#418): what Inceptor generates by
 * default should not carry the signs the shared lists name, unless a project
 * chooses them.
 */
describe('AI-slop audit of generated projects (#418)', () => {
  it('Instrument Serif (the instrument-quiet pairing) belongs to the quiet direction only', () => {
    const using = Object.entries(DIRECTIONS)
      .filter(([, d]) => (d.axes.pairing as string[]).includes('instrument-quiet'))
      .map(([id]) => id);
    expect(using).toEqual(['quiet']);
  });

  it('blurred-glow heroes (mesh) and the aurora texture are canonical only in glass', () => {
    for (const [id, d] of Object.entries(DIRECTIONS)) {
      const canonical = (axis: string) => (d.axes as Record<string, string[]>)[axis]![0];
      if (id === 'glass') continue;
      expect(canonical('hero'), id).not.toBe('mesh');
      expect(canonical('texture'), id).not.toBe('aurora');
    }
    expect(DIRECTIONS.glass?.axes.hero[0]).toBe('mesh');
  });

  it('the painted headline phrase is off by default and on with --highlight', () => {
    for (const look of ['editorial', 'bold', 'product'] as const) {
      for (const hero of [null, 'mesh', 'lines']) {
        const page = landing(look, { name: 'Acme', lang: 'en', hero });
        expect(page, `${look} ${hero}`).not.toMatch(/highlight=\{t\.highlight\}/);
        expect(page, `${look} ${hero}`).toContain('${name} ${t.highlight}');
      }
    }
    expect(landing('product', { name: 'Acme', lang: 'en', highlight: true })).toMatch(
      /highlight=\{t\.highlight\}/,
    );
  });
});
