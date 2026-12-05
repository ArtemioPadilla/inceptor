import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { publishScreen, startSession } from '../../scripts/design-companion.mjs';

let dir: string;
let sketches: string;
let manifest: string;
const sessions: Awaited<ReturnType<typeof startSession>>[] = [];

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'inceptor-companion-'));
  sketches = join(dir, 'docs/design/sketches');
  manifest = join(sketches, 'screen.json');
  mkdirSync(sketches, { recursive: true });
  writeFileSync(join(sketches, 'layout.html'), '<h1>Layout</h1>');
  writeFileSync(
    manifest,
    JSON.stringify({
      id: 'layout',
      question: 'Which layout?',
      options: [{ id: 'catalog', title: 'Catalog', file: 'layout.html' }],
    }),
  );
});
afterEach(() => {
  sessions.splice(0).forEach((session) => session.close());
  rmSync(dir, { recursive: true, force: true });
});

async function connect() {
  const session = await startSession(dir);
  sessions.push(session);
  const origin = new URL(session.url).origin;
  const response = await fetch(session.url, { redirect: 'manual' });
  expect(response.status).toBe(303);
  expect(response.headers.get('location')).toBe('/');
  const cookie = response.headers.get('set-cookie')!.split(';')[0]!;
  return { ...session, origin, cookie };
}

it('isolates sessions and records preferences only for the current revision', async () => {
  const first = await connect();
  const second = await connect();
  const published = publishScreen(dir, first.id, manifest);
  expect((await fetch(first.origin + '/screen')).status).toBe(401);
  expect(
    (await fetch(second.origin + '/screen', { headers: { cookie: first.cookie } })).status,
  ).toBe(401);
  const screen = await fetch(first.origin + '/screen', { headers: { cookie: first.cookie } });
  expect(await screen.json()).toMatchObject({ id: 'layout', revision: published.revision });
  const choose = (origin: string, revision: string) =>
    fetch(first.origin + '/selection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie: first.cookie, origin },
      body: JSON.stringify({ screenId: 'layout', revision, optionId: 'catalog' }),
    });
  expect((await choose(second.origin, published.revision)).status).toBe(403);
  expect((await choose(first.origin, published.revision)).status).toBe(204);
  const next = publishScreen(dir, first.id, manifest);
  expect((await choose(first.origin, published.revision)).status).toBe(409);
  expect((await choose(first.origin, next.revision)).status).toBe(204);
  const events = readFileSync(
    join(dir, '.inceptor/design-companion', first.id, 'events.jsonl'),
    'utf8',
  )
    .trim()
    .split('\n');
  expect(events.map((event) => JSON.parse(event).revision)).toEqual([
    published.revision,
    next.revision,
  ]);
});

it('rejects sketches that escape the sketch directory through a symlink', async () => {
  const session = await connect();
  const outside = join(dir, 'outside.html');
  writeFileSync(outside, '<p>Outside</p>');
  symlinkSync(outside, join(sketches, 'outside.html'));
  writeFileSync(
    manifest,
    JSON.stringify({
      id: 'layout',
      question: 'Which layout?',
      options: [{ id: 'outside', title: 'Outside', file: 'outside.html' }],
    }),
  );
  expect(() => publishScreen(dir, session.id, manifest)).toThrow(/under docs\/design\/sketches/);
});

it('closes an idle session even when a browser polls for its screen', async () => {
  const session = await startSession(dir, { idleMs: 500 });
  sessions.push(session);
  const token = await fetch(session.url, { redirect: 'manual' });
  const cookie = token.headers.get('set-cookie')!.split(';')[0]!;
  const url = new URL('/screen', session.url);
  expect((await fetch(url, { headers: { cookie } })).ok).toBe(true);
  await expect
    .poll(async () =>
      fetch(url, { headers: { cookie } }).then(
        () => true,
        () => false,
      ),
    )
    .toBe(false);
});
