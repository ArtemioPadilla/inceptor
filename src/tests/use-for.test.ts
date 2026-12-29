/**
 * Every component says when to use it and when not (#534), where an agent reads
 * it: the gallery, the registry the web serves and the committed registry.json,
 * which the MCP server lists.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateInstallItems } from '../../scripts/gen-registry';
import { galleryManifest } from '../content/gallery';

const USE_FOR = /Use for: .+\. Not for: .+\.$/;
const silent = (items: [name: string, text: string][]) =>
  items.filter(([, text]) => !USE_FOR.test(text)).map(([name]) => name);

describe('use for / not for', () => {
  it('every gallery entry says it', () => {
    expect(silent(galleryManifest.map((e) => [e.slug, e.summary]))).toEqual([]);
  });

  it('every item the registry serves says it, the ones outside the gallery too', async () => {
    const items = await generateInstallItems();
    expect(silent(items.map((i) => [i.name, i.description]))).toEqual([]);
  });

  it('the committed registry.json, which the MCP server reads, says it', () => {
    const { items } = JSON.parse(readFileSync('registry.json', 'utf8')) as {
      items: { name: string; description: string }[];
    };
    expect(silent(items.map((i) => [i.name, i.description]))).toEqual([]);
  });
});
