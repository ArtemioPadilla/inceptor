import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { scan } from '../../scripts/check-secrets.mjs';

/**
 * #465: nothing stopped a key from being committed. These tests make real
 * commits in throwaway repositories. The fake secrets are glued together at
 * run time, so this file holds nothing that looks like one.
 */
const random = (n: number) => 'aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xYz'.repeat(4).slice(0, n);
const jwt = (role: string) =>
  [{ alg: 'HS256' }, { role, ref: 'abc' }]
    .map((o) => Buffer.from(JSON.stringify(o)).toString('base64url'))
    .concat(random(43))
    .join('.');
const FAKE: Record<string, string> = {
  'private key': ['-----BEGIN RSA', 'PRIVATE KEY-----'].join(' '),
  'AWS access key': 'AK' + 'IA' + 'Q3EGRT7YHU2JKLM9',
  'GitHub token': 'gh' + 'p_' + random(36),
  'GitHub fine-grained token': 'github' + '_pat_' + random(60),
  'Anthropic key': 'sk-' + 'ant-api03-' + random(60),
  'OpenAI key': 'sk-' + 'proj-' + random(60),
  'Google API key': 'AI' + 'za' + random(35),
  'Slack token': 'xo' + 'xb-' + '1234567890-' + random(24),
  'Stripe live key': 'sk' + '_live_' + random(24),
  'npm token': 'np' + 'm_' + random(36),
  'Supabase service key': jwt('service_role'),
  'Kaggle key': `{"username":"ada","${'key'}":"${'0123456789abcdef'.repeat(2)}"}`,
};

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const git = (cwd: string, ...args: string[]) =>
  spawnSync(
    'git',
    ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args],
    { cwd, encoding: 'utf8', env },
  );
const put = (root: string, file: string, text: string) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
};
const node = (cwd: string, ...args: string[]) =>
  spawnSync('node', args, { cwd, encoding: 'utf8', env });

describe('scan', () => {
  it.each(Object.entries(FAKE))('finds a %s, with its line and without its value', (_, secret) => {
    const found = scan('src/config.ts', `const a = 1;\nconst b = '${secret}';\n`);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ path: 'src/config.ts', line: 2 });
    expect(JSON.stringify(found)).not.toContain(secret);
  });

  it.each([
    'certs/site.pem',
    'signing.KEY',
    'signing.cer',
    'a/release.keystore',
    '.env',
    '.env.production',
    'home/id_rsa',
  ])('refuses the file %s by its name, whatever it holds', (path) => {
    expect(scan(path, '\u0000binary')).toHaveLength(1);
  });

  it.each([
    ['.env.example', 'GITHUB_TOKEN=\n'],
    ['src/keyboard.ts', "export const key = 'Enter';\n"],
    ['docs/setup.md', `Use a token like ghp_${'x'.repeat(36)}.\n`],
    ['src/supabase.ts', `const anon = '${jwt('anon')}';\n`],
    ['README.md', 'Put your AKIA… key in .env\n'],
  ])('leaves %s alone', (path, text) => {
    expect(scan(path, text)).toEqual([]);
  });
});

const roots: string[] = [];
const temp = (name: string) => {
  const d = mkdtempSync(join(tmpdir(), name));
  roots.push(d);
  return d;
};
afterAll(() => roots.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A repository with this repo's scripts and the hook installed the way `npm install` does. */
function repo(): string {
  const root = temp('secrets-');
  git(root, 'init', '-q');
  for (const f of ['check-secrets.mjs', 'install-hooks.mjs'])
    cpSync(`scripts/${f}`, join(root, 'scripts', f));
  expect(node(root, 'scripts/install-hooks.mjs').status).toBe(0);
  return root;
}

describe('a commit', () => {
  let root: string;
  beforeEach(() => {
    root = repo();
  });
  const commit = (...extra: string[]) => {
    git(root, 'add', '-A');
    return git(root, 'commit', '-qm', 'x', ...extra);
  };

  it('goes through when it is clean', () => {
    put(root, 'a.txt', 'hello\n');
    expect(commit().status).toBe(0);
  });

  it('stops on a key, says where and what to do, and never prints it', () => {
    put(root, 'config.ts', `export const k = '${FAKE['AWS access key']}';\n`);
    const res = commit();
    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('config.ts:1');
    expect(res.stderr).toMatch(/AWS access key/);
    expect(res.stderr).toMatch(/\.env/);
    expect(res.stdout + res.stderr).not.toContain(FAKE['AWS access key']);
    expect(git(root, 'log', '--oneline').status).not.toBe(0);
  });

  it('checks what is staged, not what the folder holds now', () => {
    put(root, 'config.ts', FAKE['GitHub token'] ?? '');
    git(root, 'add', '-A');
    put(root, 'config.ts', 'clean now\n');
    expect(git(root, 'commit', '-qm', 'x').status).not.toBe(0);
  });

  it('a false positive goes through once it is allowed by name, with a reason', () => {
    put(root, 'fixture.ts', FAKE['Google API key'] ?? '');
    const allow = (entry: object) => put(root, '.secrets-allow.json', JSON.stringify([entry]));
    allow({ path: 'fixture.ts', rule: 'Google API key' });
    expect(commit().stderr).toMatch(/reason/);
    allow({ path: 'other.ts', rule: 'Google API key', reason: 'public by design' });
    expect(commit().status).not.toBe(0);
    allow({ path: 'fixture.ts', rule: 'Google API key', reason: 'public by design' });
    expect(commit().status).toBe(0);
  });

  it('skipping the hook does not skip the check: --all reads every tracked file', () => {
    put(root, 'config.ts', FAKE['npm token'] ?? '');
    expect(commit('--no-verify').status).toBe(0);
    const res = node(root, 'scripts/check-secrets.mjs', '--all');
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('config.ts:1');
  });

  it('--all asks to delete an exception nothing needs any more', () => {
    put(
      root,
      '.secrets-allow.json',
      JSON.stringify([{ path: 'gone.ts', rule: 'npm token', reason: 'r' }]),
    );
    expect(commit().status).toBe(0);
    const res = node(root, 'scripts/check-secrets.mjs', '--all');
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/gone\.ts/);
  });
});

describe('installing the hook', () => {
  it('never replaces a hook that is already there', () => {
    const root = temp('hooks-');
    git(root, 'init', '-q');
    cpSync('scripts/install-hooks.mjs', join(root, 'scripts/install-hooks.mjs'));
    put(root, '.git/hooks/pre-commit', '#!/bin/sh\necho mine\n');
    const res = node(root, 'scripts/install-hooks.mjs');
    expect(res.status).toBe(0);
    expect(res.stdout).toMatch(/already/);
    expect(
      execFileSync('cat', [join(root, '.git/hooks/pre-commit')], { encoding: 'utf8' }),
    ).toContain('mine');
  });

  it('never writes into a shared hooks folder', () => {
    const root = temp('hooks-');
    const shared = temp('shared-');
    git(root, 'init', '-q');
    git(root, 'config', 'core.hooksPath', shared);
    cpSync('scripts/install-hooks.mjs', join(root, 'scripts/install-hooks.mjs'));
    expect(node(root, 'scripts/install-hooks.mjs').status).toBe(0);
    expect(existsSync(join(shared, 'pre-commit'))).toBe(false);
  });

  it('outside a repository it does nothing, so npm install never fails', () => {
    const root = temp('no-git-');
    cpSync('scripts/install-hooks.mjs', join(root, 'scripts/install-hooks.mjs'));
    expect(node(root, 'scripts/install-hooks.mjs').status).toBe(0);
  });
});

describe('a generated project', () => {
  let app: string;
  beforeAll(() => {
    app = join(temp('gen-'), 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'probe', '--out', app], {
      stdio: 'pipe',
      env,
    });
    git(app, 'init', '-q');
  });
  const pkg = () =>
    JSON.parse(execFileSync('cat', [join(app, 'package.json')], { encoding: 'utf8' })) as {
      scripts: Record<string, string>;
    };

  it('installs the hook with npm install and checks in npm run check', () => {
    expect(pkg().scripts.prepare).toContain('install-hooks.mjs');
    expect(pkg().scripts.check).toContain('check:secrets');
    expect(pkg().scripts['check:secrets']).toContain('--all');
  });

  it('npm install does not break where only package.json was copied, as in a Dockerfile', () => {
    const bare = temp('docker-');
    const run = (cwd: string) =>
      spawnSync('sh', ['-c', pkg().scripts.prepare ?? 'false'], { cwd, encoding: 'utf8', env });
    expect(run(bare).status).toBe(0);
    expect(run(app).stdout).toMatch(/runs before every commit/);
  });

  it('starts clean, and refuses a key from its first commit', () => {
    git(app, 'add', '-A');
    const all = node(app, 'scripts/check-secrets.mjs', '--all');
    expect(all.stderr).toBe('');
    expect(all.status).toBe(0);
    put(app, 'src/config.ts', `export const k = '${FAKE['Anthropic key']}';\n`);
    git(app, 'add', '-A');
    const res = git(app, 'commit', '-qm', 'x');
    expect(res.status).not.toBe(0);
    expect(res.stderr).toContain('src/config.ts:1');
  });

  it.each(['this repo', 'the generated project'])('%s ignores key files and .env', (which) => {
    const root = which === 'this repo' ? process.cwd() : app;
    for (const f of [
      'a.pem',
      'b/signing.key',
      'signing.cer',
      'x.p12',
      'x.keystore',
      'kaggle.json',
      '.env.local',
    ])
      expect(git(root, 'check-ignore', '--no-index', '-q', f).status, f).toBe(0);
    expect(git(root, 'check-ignore', '--no-index', '-q', '.env.example').status).toBe(1);
  });
});

it('this repo holds no secret in any tracked file', () => {
  const res = node(process.cwd(), 'scripts/check-secrets.mjs', '--all');
  expect(res.stderr).toBe('');
  expect(res.status).toBe(0);
});
