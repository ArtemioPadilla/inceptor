import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

/**
 * #570: a tested commit of main is also published at inceptor.cybere.co, on
 * Cloudflare, next to GitHub Pages. These run the workflow's own condition and
 * steps against the events GitHub sends and against made-up builds.
 */
const WORKFLOW = '.github/workflows/cloudflare.yml';
const ORIGIN = 'https://inceptor.cybere.co';
const read = () => readFileSync(WORKFLOW, 'utf8');

const condition = () =>
  read()
    .match(/\n {4}if: >-\s+\$\{\{([\s\S]*?)\}\}/)![1]!
    .replace(/\s+/g, ' ');
const runs = (github: unknown, account = 'abc') =>
  Boolean(
    new Function('github', 'vars', `return (${condition()})`)(github, {
      CLOUDFLARE_ACCOUNT_ID: account,
    }),
  );
const afterCi = (over: Record<string, unknown> = {}) => ({
  event_name: 'workflow_run',
  sha: 'tip',
  event: {
    workflow_run: {
      conclusion: 'success',
      event: 'push',
      run_attempt: 1,
      head_sha: 'a',
      ...over,
    },
  },
});
const byHand = { event_name: 'workflow_dispatch', sha: 'tip', event: { workflow_run: {} } };

/** The script of the step with this name, as the runner would get it. */
function step(name: string): string {
  const after = read().split(`- name: ${name}\n`)[1]!;
  const block = after.match(/^(?: {8}.*\n|\n)*? {8}run: \|\n((?: {10}.*\n|\n)+)/)![1]!;
  return block.replace(/^ {10}/gm, '');
}

const dirs: string[] = [];
const temp = () => {
  const dir = mkdtempSync(join(tmpdir(), 'cf-'));
  dirs.push(dir);
  return dir;
};
afterAll(() => dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

describe('when it publishes', () => {
  it('is skipped until the repository has the Cloudflare account', () => {
    expect(runs(afterCi(), '')).toBe(false);
    expect(runs(byHand, '')).toBe(false);
  });

  it('publishes after a green CI on a push, or by hand', () => {
    expect(runs(afterCi())).toBe(true);
    expect(runs(byHand)).toBe(true);
  });

  it.each([
    ['CI failed', { conclusion: 'failure' }],
    ['CI was cancelled', { conclusion: 'cancelled' }],
    ['a pull request from a branch called main', { event: 'pull_request' }],
    ['an old commit whose CI was run again', { run_attempt: 2 }],
  ])('does not publish when %s', (_, over) => {
    expect(runs(afterCi(over))).toBe(false);
  });
});

describe('what it publishes names the new address', () => {
  const check = (html: string) => {
    const dir = temp();
    mkdirSync(join(dir, 'dist/es'), { recursive: true });
    writeFileSync(join(dir, 'dist/es/index.html'), html);
    return spawnSync('bash', ['-eo', 'pipefail', '-c', step('The build names its own address')], {
      cwd: dir,
      env: { ...process.env, PUBLIC_SITE_ORIGIN: ORIGIN },
    }).status;
  };

  it('passes a page that names it, even with a link to the old one in its text', () => {
    expect(
      check(
        `<link rel="canonical" href="${ORIGIN}/es/"><a href="https://artemiop.com/inceptor/r/a.json">a</a>`,
      ),
    ).toBe(0);
  });

  it.each([
    ['canonical', '<link rel="canonical" href="https://artemiop.com/es/">'],
    ['language link', '<link rel="alternate" hreflang="en" href="https://artemiop.com/inceptor/">'],
    ['social image', '<meta property="og:image" content="https://artemiop.com/og-image.png">'],
    ['card image', '<meta name="twitter:image" content="https://artemiop.com/og-image.png">'],
  ])('refuses a page whose %s names the old address', (_, tag) => {
    expect(check(tag)).not.toBe(0);
  });

  it('refuses a build with no page at all', () => {
    const dir = temp();
    mkdirSync(join(dir, 'dist'));
    expect(
      spawnSync('bash', ['-eo', 'pipefail', '-c', step('The build names its own address')], {
        cwd: dir,
        env: { ...process.env, PUBLIC_SITE_ORIGIN: ORIGIN },
      }).status,
    ).not.toBe(0);
  });

  it('points robots.txt at the sitemap of the new address', () => {
    const dir = temp();
    mkdirSync(join(dir, 'dist'));
    execFileSync('bash', ['-eo', 'pipefail', '-c', step('robots.txt for this address')], {
      cwd: dir,
      env: { ...process.env, PUBLIC_SITE_ORIGIN: ORIGIN },
    });
    expect(readFileSync(join(dir, 'dist/robots.txt'), 'utf8')).toBe(
      `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap-index.xml\n`,
    );
  });
});

describe('the origin of a build', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });
  const origins = async () => {
    vi.resetModules();
    const config = (await import(/* @vite-ignore */ join(process.cwd(), 'site.config.mjs'))) as {
      SITE_ORIGIN: string;
    };
    const meta = await import('../lib/site-meta');
    return [config.SITE_ORIGIN, meta.SITE_ORIGIN];
  };

  it('is the one GitHub Pages has always had when nothing says otherwise', async () => {
    vi.stubEnv('PUBLIC_SITE_ORIGIN', '');
    expect(await origins()).toEqual(['https://artemiop.com', 'https://artemiop.com']);
  });

  it('is the one the build is given, in the config and in the pages alike', async () => {
    vi.stubEnv('PUBLIC_SITE_ORIGIN', ORIGIN);
    expect(await origins()).toEqual([ORIGIN, ORIGIN]);
  });
});

describe('a generated project', () => {
  let app = '';
  beforeAll(() => {
    app = join(temp(), 'app');
    execFileSync('node', ['scripts/init.mjs', '--name', 'cf-probe', '--out', app], {
      stdio: 'pipe',
    });
  });

  it('gets neither the workflow nor its configuration', () => {
    expect(existsSync(join(app, WORKFLOW))).toBe(false);
    expect(existsSync(join(app, 'wrangler.jsonc'))).toBe(false);
  });

  it('has no alarm for a workflow it does not have', () => {
    expect(readFileSync(join(app, '.github/workflows/ci-alert.yml'), 'utf8')).not.toContain(
      'Cloudflare',
    );
  });
});
