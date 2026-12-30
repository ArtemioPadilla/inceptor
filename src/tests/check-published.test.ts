import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

/**
 * #553: nothing looked at what was published. After a deploy this asks the site for its home
 * page and a few routes, and fails unless they answer 200 and the home carries the commit.
 */
const SHA = '0123456789abcdef0123456789abcdef01234567';
type Answer = { status: number; body?: string };
let answer: (path: string, asked: number) => Answer;
let asked: string[] = [];
const server = createServer((req, res) => {
  asked.push(req.url ?? '');
  const path = (req.url ?? '').split('?')[0] ?? '';
  const times = asked.filter((u) => u.split('?')[0] === path).length;
  const { status, body = '' } = answer(path, times);
  res.writeHead(status);
  res.end(body);
});
let site = '';
beforeAll(async () => {
  await new Promise<void>((up) => server.listen(0, '127.0.0.1', up));
  site = `http://127.0.0.1:${(server.address() as AddressInfo).port}/shop/`;
});
afterAll(() => new Promise((down) => server.close(down)));
beforeEach(() => {
  asked = [];
  answer = () => ({ status: 200, body: `<meta name="build-sha" content="${SHA}">` });
});

/** Not spawnSync: the server answers from this same process. */
function check(env: Record<string, string>) {
  return new Promise<{ status: number | null; out: string }>((done) => {
    const child = spawn('node', ['scripts/check-published.mjs'], {
      env: {
        ...process.env,
        SITE_URL: site,
        BUILD_SHA: SHA,
        ROUTES: '/es/ /llms.txt',
        WAIT_SECONDS: '0.05',
        MINUTES: '0.005',
        ...env,
      },
    });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('close', (status) => done({ status, out }));
  });
}

describe('scripts/check-published.mjs', () => {
  it('passes when every route answers and the home page carries the commit', async () => {
    const { status, out } = await check({});
    expect(out).toContain(SHA);
    expect(status).toBe(0);
    // Under the folder that the site is published in, and past the cache.
    expect(asked.map((u) => u.split('?')[0]).sort()).toEqual([
      '/shop/',
      '/shop/es/',
      '/shop/llms.txt',
    ]);
    expect(asked.every((u) => u.includes('?'))).toBe(true);
  });

  it.each([404, 500, 204])('fails when a route answers %i, and names it', async (code) => {
    const home = answer;
    answer = (path, n) => (path === '/shop/llms.txt' ? { status: code } : home(path, n));
    const { status, out } = await check({});
    expect(status).toBe(1);
    expect(out).toContain(`llms.txt answered ${code}`);
  });

  it('fails when the home page is still the earlier version', async () => {
    answer = () => ({ status: 200, body: '<meta name="build-sha" content="an-earlier-commit">' });
    const { status, out } = await check({});
    expect(status).toBe(1);
    expect(out).toMatch(/does not carry/);
    expect(out).toContain(SHA);
  });

  it('asks a site that takes a while again, and passes once it has updated', async () => {
    answer = (path, n) => ({ status: n < 3 ? 404 : 200, body: SHA });
    const { status } = await check({ MINUTES: '1' });
    expect(status).toBe(0);
    expect(asked.filter((u) => u.startsWith('/shop/?'))).toHaveLength(3);
  });

  it('does not ask for ever', async () => {
    answer = () => ({ status: 404 });
    const { status } = await check({});
    expect(status).toBe(1);
    expect(asked.length).toBeGreaterThan(3); // more than one round
  });

  it('fails when nobody answers at the address', async () => {
    const { status, out } = await check({ SITE_URL: 'http://127.0.0.1:1/' });
    expect(status).toBe(1);
    expect(out).toMatch(/did not answer/);
  });

  it.each([
    ['SITE_URL', /no published address/i],
    ['BUILD_SHA', /no commit/i],
  ])('without %s it says so instead of passing', async (name, words) => {
    const { status, out } = await check({ [name]: '' });
    expect(status).toBe(1);
    expect(out).toMatch(words);
    expect(asked).toEqual([]);
  });
});
