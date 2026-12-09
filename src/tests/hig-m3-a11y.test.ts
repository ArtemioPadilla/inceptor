import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { listFiles } from '../../scripts/design-slop.mjs';

/**
 * Objective gaps found against Apple's HIG and Material 3 (#424): focus that
 * survives forced colours, touch-size controls on coarse pointers, overlays
 * that clear the safe areas, and no text under the HIG minimum.
 */
const read = (f: string) => readFileSync(f, 'utf8');

describe('HIG / M3 objective gaps (#424)', () => {
  it('no Tailwind v4 outline-none anywhere in the UI (forced colours keep the focus outline)', () => {
    const offenders = listFiles(['src']).filter((f) =>
      /(?<![\w-])(?:[\w-]+:|[\w-]+-\[[^\]]*\]:)*outline-none(?![\w-])/.test(read(f)),
    );
    expect(offenders).toEqual([]);
  });

  it.each(['button', 'input', 'select', 'toggle', 'tabs'])(
    '%s grows to a 44 px target on coarse pointers',
    (name) => {
      expect(read(`src/components/ui/${name}.tsx`)).toMatch(/pointer-coarse:min-h-11/);
    },
  );

  it('the sheet and the toast viewport clear the safe areas; the bottom sheet is capped', () => {
    const sheet = read('src/components/ui/sheet.tsx');
    for (const side of ['top', 'bottom', 'left', 'right'])
      expect(sheet, side).toMatch(new RegExp(`env\\(safe-area-inset-${side}\\)`));
    expect(sheet).toMatch(/max-h-\[90dvh\]/);
    expect(read('src/components/ui/toast.tsx')).toMatch(/env\(safe-area-inset-bottom\)/);
  });

  it('no arbitrary text size under 11 px (Apple HIG minimum) in the template', () => {
    const tiny = /text-\[(?:0\.6rem|0\.[0-5]\d*rem|0\.6[0-7]\d*rem|(?:[0-9]|10)(?:\.\d+)?px)\]/;
    const offenders = listFiles(['src']).filter((f) => tiny.test(read(f)));
    expect(offenders).toEqual([]);
  });
});

describe('brand hue vs the destructive red (HIG: one colour, one meaning)', () => {
  it('a seeded DNA never picks a brand hue within 20 degrees of the destructive red', async () => {
    const { DIRECTIONS, nearDestructive, resolveDna } =
      await import('../../scripts/design-dna.mjs');
    for (const direction of Object.keys(DIRECTIONS)) {
      for (let i = 0; i < 40; i++) {
        const dna = resolveDna({ direction, seed: `project-${i}` });
        expect(nearDestructive(dna.hue), `${direction} seed ${i}: ${dna.hue}`).toBe(false);
      }
    }
  });

  it('a red brand stays available when asked for explicitly (--accent)', async () => {
    const { resolveDna } = await import('../../scripts/design-dna.mjs');
    expect(resolveDna({ direction: 'swiss', seed: 'x', accentHue: 25 }).hue).toBe(25);
  });
});
