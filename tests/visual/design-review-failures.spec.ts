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
    expect(JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'))).toEqual([
      expect.objectContaining({ url: '/', screenshot: expect.stringMatching(/\.png$/) }),
      expect.objectContaining({
        url: '/missing/',
        failure: { stage: 'navigation', message: 'HTTP 404' },
      }),
    ]);
  } finally {
    server.close();
    rmSync(out, { recursive: true, force: true });
  }
});
