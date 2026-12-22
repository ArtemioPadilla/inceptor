import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { expect, test } from '@playwright/test';

test('a missing page is an explicit failed review and makes the CLI exit nonzero', async () => {
  const server = createServer((request, response) => {
    response.writeHead(request.url === '/' ? 200 : 404, { 'Content-Type': 'text/html' });
    response.end(
      '<!doctype html><html lang="en"><title>Review target</title><h1>Review target</h1></html>',
    );
  });
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected a TCP address');
  const out = mkdtempSync(join(tmpdir(), 'inceptor-review-browser-'));
  try {
    await expect(
      promisify(execFile)('node', [
        'scripts/design-review.mjs',
        '--base',
        `http://127.0.0.1:${address.port}`,
        '--pages',
        '/,/missing/',
        '--themes',
        'light',
        '--viewports',
        '390x844',
        '--out',
        out,
      ]),
    ).rejects.toMatchObject({ code: 1 });
    const report: { url: string; pass?: string; failure?: unknown }[] = JSON.parse(
      readFileSync(join(out, 'report.json'), 'utf8'),
    );
    expect(report.filter((row) => !row.pass)).toEqual([
      expect.objectContaining({ url: '/', screenshot: expect.stringMatching(/\.png$/) }),
      expect.objectContaining({
        url: '/missing/',
        failure: { stage: 'navigation', message: 'HTTP 404' },
      }),
    ]);
    // The later passes say so too, instead of leaving the page out.
    for (const pass of ['motion', 'narrow', 'runtime']) {
      const rows = report.filter((row) => row.pass === pass);
      expect(rows.map((row) => [row.url, !!row.failure])).toEqual([
        ['/', false],
        ['/missing/', true],
      ]);
    }
  } finally {
    server.close();
    rmSync(out, { recursive: true, force: true });
  }
});

test('a scene that draws nothing, a script error and a broken image fail the runtime pass', async () => {
  const page = (scene: string) => `<!doctype html><html lang="en"><title>Scene</title><h1>Scene</h1>
    <section><div class="hm-webgl"><canvas width="800" height="400"></canvas></div></section>
    <script>${scene}</script></html>`;
  const server = createServer((request, response) => {
    const known = request.url === '/drawn/' || request.url === '/blank/';
    response.writeHead(known ? 200 : 404, { 'Content-Type': 'text/html' });
    response.end(
      request.url === '/drawn/'
        ? page(`const c = document.querySelector('canvas').getContext('2d');
            ['red', 'green', 'blue', 'orange'].forEach((f, i) => { c.fillStyle = f; c.fillRect(i * 150 + 50, 90, 100, 200); });`)
        : page(`document.body.append(Object.assign(new Image(), { src: '/gone.png' }));
            throw new Error('scene exploded');`),
    );
  });
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected a TCP address');
  const out = mkdtempSync(join(tmpdir(), 'inceptor-review-runtime-'));
  try {
    const run = promisify(execFile)('node', [
      'scripts/design-review.mjs',
      '--base',
      `http://127.0.0.1:${address.port}`,
      '--pages',
      '/drawn/,/blank/',
      '--themes',
      'light',
      '--viewports',
      '390x844',
      '--no-motion',
      '--no-narrow',
      '--strict',
      '--out',
      out,
    ]);
    await expect(run).rejects.toMatchObject({ code: 1 });
    const report: { url: string; pass?: string; findings: { rule: string }[] }[] = JSON.parse(
      readFileSync(join(out, 'report.json'), 'utf8'),
    );
    const rules = (url: string) =>
      report
        .find((row) => row.pass === 'runtime' && row.url === url)
        ?.findings.map((f) => f.rule)
        .sort();
    expect(rules('/drawn/')).toEqual([]);
    expect(rules('/blank/')).toEqual([
      'broken-image',
      'canvas-blank',
      'console-error',
      'request-failed',
    ]);
    expect(JSON.parse(readFileSync(join(out, 'stamp.json'), 'utf8'))).toHaveProperty('commit');
  } finally {
    server.close();
    rmSync(out, { recursive: true, force: true });
  }
});

test('--scroll photographs five moments and tells a moving scene from a stuck one', async () => {
  const scene = (
    range: string,
  ) => `<!doctype html><html lang="en"><title>Scroll</title><h1>Scroll</h1>
    <style>body{margin:0}.gap{height:120vh}@keyframes draw{from{scale:.1 1}to{scale:1 1}}
    .bar{height:200px;background:teal;animation:draw linear both;animation-timeline:view();animation-range:${range}}</style>
    <div class="gap"></div><section data-scroll-scene><div class="bar"></div></section><div class="gap"></div></html>`;
  const server = createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end(scene(request.url === '/moves/' ? 'cover' : 'cover 0% cover 1%'));
  });
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected a TCP address');
  const out = mkdtempSync(join(tmpdir(), 'inceptor-review-scroll-'));
  try {
    await promisify(execFile)('node', [
      'scripts/design-review.mjs',
      '--base',
      `http://127.0.0.1:${address.port}`,
      '--pages',
      '/moves/,/stuck/',
      '--themes',
      'light',
      '--viewports',
      '390x844',
      '--no-motion',
      '--no-narrow',
      '--no-runtime',
      '--scroll',
      '--out',
      out,
    ]);
    const report: {
      url: string;
      pass?: string;
      viewport: { width: number };
      findings: { rule: string }[];
      screenshots?: string[];
    }[] = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'));
    const rows = report.filter((row) => row.pass === 'scroll');
    expect(rows.map((r) => [r.url, r.viewport.width, r.findings.map((f) => f.rule)])).toEqual([
      ['/moves/', 1440, []],
      ['/stuck/', 1440, ['scroll-stuck']],
      ['/moves/', 844, []],
      ['/stuck/', 844, ['scroll-stuck']],
    ]);
    // Five stops of the page and five of the scene.
    expect(rows[0]?.screenshots).toHaveLength(10);
  } finally {
    server.close();
    rmSync(out, { recursive: true, force: true });
  }
});
