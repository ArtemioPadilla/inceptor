import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * What Astro 7 changes without an error (#461): spaces between inline elements
 * disappear, and CSS loses the prefixes Safari 17 needs. The template and the
 * projects it generates opt out of both.
 */
describe('Astro 7', () => {
  let dir = '';
  const read = (root: string, file: string) => readFileSync(join(root, file), 'utf8');
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'astro-7-'));
    execFileSync('node', ['scripts/init.mjs', '--name', 'probe', '--out', join(dir, 'app')], {
      stdio: 'pipe',
    });
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it.each([
    ['the template', () => '.'],
    ['a generated project', () => join(dir, 'app')],
  ])('%s keeps the spaces, the prefixes and the Node it needs', (_, root) => {
    const config = read(root(), 'astro.config.mjs');
    expect(config).toMatch(/^ {2}compressHTML: true,$/m);
    expect(config).toMatch(/cssTarget: \[[^\]]*'safari16\.4'/);
    const pkg = JSON.parse(read(root(), 'package.json'));
    const astro = JSON.parse(read('.', 'node_modules/astro/package.json'));
    expect(pkg.dependencies.astro).toMatch(/^\^7\./);
    expect(pkg.engines.node).toBe(astro.engines.node);
  });

  it('the service worker code loads on demand, so it does not weigh on every page', () => {
    const layout = read('.', 'src/layouts/BaseLayout.astro');
    expect(layout).toContain("import('@/lib/pwa-register')");
    expect(layout).not.toMatch(/import \{[^}]*\} from '@\/lib\/pwa-register'/);
  });
});
