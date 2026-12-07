import type { APIRoute } from 'astro';
import styles from '../../styles/global.css?raw';

export const GET: APIRoute = () =>
  new Response(styles, {
    headers: { 'Content-Type': 'text/css; charset=utf-8' },
  });
