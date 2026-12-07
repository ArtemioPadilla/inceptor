import type { APIRoute, GetStaticPaths } from 'astro';
import { generateInstallItems } from '../../../scripts/gen-registry.ts';

export const getStaticPaths = (async () =>
  (await generateInstallItems()).map((item) => ({
    params: { slug: item.name },
    props: { item },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => Response.json(props.item);
