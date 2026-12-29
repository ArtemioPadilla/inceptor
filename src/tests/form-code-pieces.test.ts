/**
 * Field, InputGroup and CodeBlock are offered to people and agents (#534): a
 * gallery entry that says when to use each, its own registry install and a
 * catalogue line.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateInstallItems } from '../../scripts/gen-registry';
import { galleryManifest } from '../content/gallery';

describe.each(['field', 'input-group', 'code-block'])('%s', (slug) => {
  const source = `src/components/ui/${slug}.tsx`;

  it('has a gallery entry that says what it is for and what not', () => {
    const entry = galleryManifest.find((e) => e.slug === slug);
    expect(entry?.source).toBe(source);
    expect(entry?.summary).toMatch(/Use for: .+\. Not for: .+\./);
  });

  it('installs from the registry, on Base UI only, and is in the catalogue', async () => {
    const item = (await generateInstallItems()).find(({ name }) => name === slug);
    expect(item?.files.map(({ path }) => path)).toContain(source);
    expect(item?.dependencies.join()).not.toMatch(/radix/);
    expect(readFileSync('docs/component-catalog.md', 'utf8')).toContain(source);
  });
});
