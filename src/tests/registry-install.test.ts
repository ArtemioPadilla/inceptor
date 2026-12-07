import { describe, expect, it } from 'vitest';
import { generateInstallItems } from '../../scripts/gen-registry';
import { galleryManifest } from '../content/gallery';

describe('public installation registry', () => {
  it('publishes every gallery entry as an install with complete local files', async () => {
    const items = await generateInstallItems();
    expect(items.map(({ name }) => name)).toEqual(
      expect.arrayContaining(galleryManifest.map(({ slug }) => slug)),
    );
    for (const item of items) {
      expect(item.files.length).toBeGreaterThan(0);
      expect(new Set(item.files.map(({ target }) => target)).size).toBe(item.files.length);
      expect(
        item.files.every(({ target, content }) => target.startsWith('src/') && content.length > 0),
      ).toBe(true);
      expect(item.dependencies.some((dep) => /^(@radix-ui\/|radix-ui@)/.test(dep))).toBe(false);
    }
  });

  it('includes the TypeScript declarations for the optional WebGL hero', async () => {
    const item = (await generateInstallItems()).find(({ name }) => name === 'hero-media')!;
    expect(item.devDependencies).toEqual(
      expect.arrayContaining([expect.stringMatching(/^@types\/three@/)]),
    );
  });

  it('includes the exact control and shared imports when adding SliderField', async () => {
    const item = (await generateInstallItems()).find(({ name }) => name === 'slider-field')!;
    expect(item.files.map(({ path }) => path)).toEqual(
      expect.arrayContaining([
        'src/components/ui/slider-field.tsx',
        'src/components/ui/slider.tsx',
        'src/lib/utils.ts',
      ]),
    );
  });
});
