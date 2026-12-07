import type { APIRoute } from 'astro';
import { generateInstallItems } from '../../scripts/gen-registry.ts';

export const GET: APIRoute = async ({ site, url }) =>
  Response.json({
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'inceptor',
    homepage: new URL(import.meta.env.BASE_URL, site ?? url).href,
    items: (await generateInstallItems()).map(({ $schema: _schema, files, ...item }) => ({
      ...item,
      files: files.map(({ content: _content, ...file }) => file),
    })),
  });
