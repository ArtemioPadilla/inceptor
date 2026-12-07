import type { APIRoute } from 'astro';
import settings from '../../../components.json';

export const GET: APIRoute = () =>
  Response.json({
    ...settings,
    tailwind: { ...settings.tailwind, css: 'src/styles/inceptor.css' },
  });
