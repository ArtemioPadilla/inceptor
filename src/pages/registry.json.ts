import type { APIRoute } from 'astro';
import { generateCatalog } from '../../scripts/gen-registry.ts';

export const GET: APIRoute = async ({ site, url }) =>
  Response.json(await generateCatalog(new URL(import.meta.env.BASE_URL, site ?? url).href));
