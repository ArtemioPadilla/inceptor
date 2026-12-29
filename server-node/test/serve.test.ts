import type { AddressInfo } from 'node:net';
import { serve } from '@hono/node-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

// The other tests call app.request(), which never goes through the Node
// adapter. These go over a real socket, the way `npm start` serves the app.
let server: ReturnType<typeof serve>;
let base: string;

beforeAll(async () => {
  const { port } = await new Promise<AddressInfo>((resolve) => {
    server = serve({ fetch: createApp().fetch, port: 0 }, resolve);
  });
  base = `http://127.0.0.1:${port}`;
});

afterAll(() => {
  server.close();
});

describe('served over HTTP by @hono/node-server', () => {
  it('reads a JSON request body and answers with the validation errors', async () => {
    const res = await fetch(`${base}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Ada', email: 'nope', message: 'Hello there, friend.', website: '' }),
    });
    expect(res.status).toBe(422);
    const json = await res.json();
    expect(json.errors.map((e: { path: string }) => e.path)).toEqual(['email']);
  });

  it('answers a CORS preflight', async () => {
    const res = await fetch(`${base}/api/contact`, {
      method: 'OPTIONS',
      headers: {
        origin: 'https://site.example',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'content-type',
      },
    });
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('access-control-allow-methods')).toContain('POST');
    expect(res.headers.get('access-control-allow-headers')).toBe('content-type');
  });

  it('redirects the root to the docs', async () => {
    const res = await fetch(`${base}/`, { redirect: 'manual' });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/api/docs');
  });
});
