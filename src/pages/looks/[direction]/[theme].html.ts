import type { APIRoute, GetStaticPaths } from 'astro';
import { DIRECTIONS, resolveDna, specimenHtml } from '../../../../scripts/design-dna.mjs';
import { DESIGN_PREVIEW_SEED } from '@/lib/design-preview';

export const getStaticPaths = (() =>
  Object.keys(DIRECTIONS).flatMap((direction) =>
    (['light', 'dark'] as const).map((theme) => ({
      params: { direction, theme },
      props: { theme, direction },
    })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { direction, theme } = props as { direction: string; theme: 'light' | 'dark' };
  const dna = resolveDna({ direction, seed: DESIGN_PREVIEW_SEED });
  return new Response(specimenHtml([dna], { title: DIRECTIONS[direction]!.name, theme }), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
};
