/**
 * The catalogue other tools read (#531): the shadcn CLI must resolve Base UI
 * items, find the index at /r/registry.json, and the committed registry.json
 * (what mcp-server reads) must hold what the web serves.
 */

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateInstallItems } from '../../scripts/gen-registry.ts';

const json = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

interface CatalogItem {
  name: string;
  files: { path: string }[];
}

const shape = (items: CatalogItem[]) =>
  items.map(({ name, files }) => ({ name, files: files.map(({ path }) => path) }));

describe('registry as other tools see it', () => {
  it('asks the shadcn CLI for Base UI items, not Radix ones', () => {
    // "default" and "new-york" resolve to Radix; every base-* style is Base UI.
    expect(json('../../components.json').style).toMatch(/^base-/);
  });

  it('serves the index at /r/registry.json with every item served under /r/', async () => {
    const path = '../pages/r/registry.json';
    const { GET } = await import(/* @vite-ignore */ path);
    const response = await GET({ url: new URL('http://localhost/r/registry.json') });
    const body = (await response.json()) as { name: string; items: CatalogItem[] };

    expect(body.name).toBe('inceptor');
    expect(shape(body.items)).toEqual(shape(await generateInstallItems()));
  });

  it('commits a registry.json with the items and files the web serves', async () => {
    expect(shape(json('../../registry.json').items)).toEqual(shape(await generateInstallItems()));
  });
});
