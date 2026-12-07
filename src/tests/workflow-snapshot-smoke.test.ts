// @vitest-environment node
import { execFile, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { promisify } from 'node:util';
import { expect, it } from 'vitest';

const exec = promisify(execFile);
const snapshot = resolve('examples/scripts/fetch-snapshot.mjs');
const action = readFileSync('.github/actions/commit-with-retry/action.yml', 'utf8');

function actionStep(id: string) {
  const block = action
    .split(`    id: ${id}\n`)[1]
    ?.split('\n    - name:')[0]
    ?.split('      run: |\n')[1];
  if (!block) throw new Error(`Missing composite action step: ${id}`);
  return block
    .replaceAll('${{ inputs.message }}', 'chore: update local fixture')
    .replaceAll('${{ inputs.attempts }}', '1')
    .replace(/^ {8}/gm, '');
}

it('blocks invalid snapshots, skips identical revisions, and surfaces failed pushes', async () => {
  const scratch = mkdtempSync(join(tmpdir(), 'snapshot-smoke-'));
  const remote = join(scratch, 'remote.git');
  const work = join(scratch, 'work');
  const peer = join(scratch, 'peer');
  const output = join(scratch, 'output');
  const run = (cwd: string, file: string, args: string[]) =>
    execFileSync(file, args, {
      cwd,
      env: { ...process.env, GITHUB_OUTPUT: output },
      encoding: 'utf8',
      stdio: 'pipe',
    }).trim();
  const git = (...args: string[]) => run(work, 'git', args);
  const actionRun = (id: string) => run(work, 'bash', ['-ec', actionStep(id)]);
  let payload = [1, 2];
  const server = createServer((_req, res) => {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(payload));
  });
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Missing fixture port');
    const fetchSnapshot = () =>
      exec(
        process.execPath,
        [
          snapshot,
          '--url',
          `http://127.0.0.1:${address.port}/`,
          '--out',
          'snapshot.json',
          '--attempts',
          '1',
          '--fail-on-error',
        ],
        { cwd: work, env: { ...process.env, GITHUB_OUTPUT: output } },
      );

    run(scratch, 'git', ['init', '--bare', '--initial-branch=main', remote]);
    run(scratch, 'git', ['clone', remote, work]);
    git('config', 'user.name', 'Fixture');
    git('config', 'user.email', 'fixture@example.test');
    await fetchSnapshot();
    git('add', 'snapshot.json');
    actionRun('commit');
    actionRun('push');
    const revision = git('rev-parse', 'origin/main');

    await fetchSnapshot();
    git('add', 'snapshot.json');
    actionRun('commit');
    expect(readFileSync(output, 'utf8')).toContain('committed=false');
    expect(git('rev-parse', 'HEAD')).toBe(revision);

    payload = [];
    await expect(fetchSnapshot()).rejects.toMatchObject({ code: 1 });
    expect(git('status', '--porcelain')).toBe('');
    expect(git('rev-parse', 'origin/main')).toBe(revision);

    run(scratch, 'git', ['clone', remote, peer]);
    writeFileSync(join(peer, 'peer.txt'), 'independent change\n');
    run(peer, 'git', ['add', 'peer.txt']);
    run(peer, 'git', [
      '-c',
      'user.name=Fixture',
      '-c',
      'user.email=fixture@example.test',
      'commit',
      '-m',
      'peer',
    ]);
    run(peer, 'git', ['push', 'origin', 'main']);

    payload = [3, 4];
    await fetchSnapshot();
    git('add', 'snapshot.json');
    actionRun('commit');
    actionRun('push');
    expect(readFileSync(join(work, 'peer.txt'), 'utf8')).toBe('independent change\n');
    expect(JSON.parse(git('show', 'origin/main:snapshot.json'))).toEqual(payload);

    writeFileSync(join(remote, 'hooks/pre-receive'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
    payload = [5, 6];
    await fetchSnapshot();
    git('add', 'snapshot.json');
    actionRun('commit');
    expect(() => actionRun('push')).toThrow(/exit|failed|rejected/i);
    expect(JSON.parse(git('show', 'origin/main:snapshot.json'))).toEqual([3, 4]);
    expect(JSON.parse(git('show', 'HEAD:snapshot.json'))).toEqual(payload);
  } finally {
    if (server.listening) {
      server.close();
      await once(server, 'close');
    }
    rmSync(scratch, { recursive: true, force: true });
  }
}, 20_000);
