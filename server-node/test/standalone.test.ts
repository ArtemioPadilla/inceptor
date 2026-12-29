/**
 * The server imports the frontend's schemas from outside its own directory
 * (#522). Here it runs as in the Docker image, or in a clone where only
 * server-node was installed: src/schemas beside server-node/, and no
 * node_modules or package.json above them.
 */

import { execFile, spawn } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('..', import.meta.url));
let root: string;
let server: string;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'server-node-'));
  server = join(root, 'server-node');
  cpSync(join(here, '../src/schemas'), join(root, 'src/schemas'), { recursive: true });
  for (const path of ['src', 'package.json', 'tsconfig.json']) {
    cpSync(join(here, path), join(server, path), { recursive: true });
  }
  symlinkSync(join(here, 'node_modules'), join(server, 'node_modules'), 'dir');
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('with only server-node installed', () => {
  it('starts and answers', async () => {
    // What `npm start` does (`tsx src/index.ts`), in one process that is easy to stop.
    const child = spawn(process.execPath, ['--import', 'tsx', 'src/index.ts'], {
      cwd: server,
      env: { ...process.env, PORT: '0' },
    });
    try {
      const port = await new Promise<string>((resolve, reject) => {
        let output = '';
        const read = (chunk: Buffer) => {
          output += chunk;
          const match = output.match(/listening on http:\/\/localhost:(\d+)/);
          if (match?.[1]) resolve(match[1]);
        };
        child.stdout.on('data', read);
        child.stderr.on('data', read);
        child.on('exit', () => reject(new Error(output)));
      });
      const res = await fetch(`http://127.0.0.1:${port}/api/health`);
      expect(res.status).toBe(200);
    } finally {
      child.kill();
    }
  }, 30_000);

  it('type-checks', async () => {
    const tsc = join(server, 'node_modules/typescript/bin/tsc');
    const run = promisify(execFile)(process.execPath, [tsc, '--noEmit'], { cwd: server });
    // tsc reports on stdout, which the rejection alone would not show.
    const errors = await run.then(
      () => '',
      (error: { stdout: string }) => error.stdout,
    );
    expect(errors).toBe('');
  }, 60_000);
});
