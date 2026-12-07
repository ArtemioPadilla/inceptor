/**
 * Drift guard for the generated stack table (issue #377).
 *
 * The "Stack" table in CLAUDE.md and src/content/docs/stack/overview.md is
 * generated from package.json by scripts/sync-stack-versions.mjs. This test
 * fails when the two copies and package.json disagree on WHICH packages are
 * installed, which of them are devDependencies, or when a package has no role
 * description. It deliberately does NOT fail on version-only differences:
 * Dependabot bumps package.json but cannot run `npm run gen:stack`, so a
 * failure on every bump would force a human commit (and one more CI run, which
 * also counts against the daily breaker) on every dependency PR. Version drift
 * is surfaced as a console warning instead.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ROLES,
  TARGETS,
  extractBlock,
  maskVersions,
  missingRoles,
  renderStackBlock,
  versionDrift,
} from '../../scripts/sync-stack-versions.mjs';

const repoRoot = join(fileURLToPath(new URL('.', import.meta.url)), '../..');
const read = (rel: string) => readFileSync(join(repoRoot, rel), 'utf-8');
const pkg = JSON.parse(read('package.json')) as {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
  engines: { node: string };
};

const RECOVERY = 'Run:  npm run gen:stack\nThen commit the updated files.';

describe('stack table drift (issue #377)', () => {
  it('every package in package.json has a role description', () => {
    expect(
      missingRoles(pkg),
      `Packages without a role in ROLES (scripts/sync-stack-versions.mjs).\n` +
        `Add a one-line role for each, then run npm run gen:stack.`,
    ).toEqual([]);
    expect(Object.keys(ROLES).length).toBeGreaterThan(0);
  });

  for (const target of TARGETS) {
    it(`${target} carries the generated block with the current package set`, () => {
      const block = extractBlock(read(target));
      expect(
        block,
        `${target} has no <!-- stack:start --> / <!-- stack:end --> markers.`,
      ).not.toBeNull();
      expect(
        maskVersions(block ?? ''),
        `${target} is out of date with package.json (package set, devDep flags or roles).\n${RECOVERY}`,
      ).toBe(maskVersions(renderStackBlock(pkg)));
    });
  }

  it('shows version-only drift as a warning, never as a failure', () => {
    const stale = TARGETS.flatMap((t) => versionDrift(pkg, extractBlock(read(t)) ?? ''));
    if (stale.length > 0) {
      console.warn(
        `[stack-table] ${stale.length} version(s) differ from package.json (non-fatal):\n` +
          stale.map((s) => `  ${s}`).join('\n') +
          `\nRun npm run gen:stack to refresh.`,
      );
    }
    expect(Array.isArray(stale)).toBe(true);
  });

  it('treats a bumped major as version drift only', () => {
    // Synthetic base so the assertion does not depend on the real astro version.
    const base = { ...pkg, dependencies: { ...pkg.dependencies, astro: '^1.0.0' } };
    const bumped = { ...pkg, dependencies: { ...pkg.dependencies, astro: '^99.0.0' } };
    const block = renderStackBlock(base);
    expect(maskVersions(renderStackBlock(bumped))).toBe(maskVersions(block));
    expect(versionDrift(bumped, block)).toEqual([expect.stringContaining('astro')]);
  });

  it('a dependency without a role is reported, so a Dependabot add cannot slip through', () => {
    const withNew = { ...pkg, dependencies: { ...pkg.dependencies, 'brand-new-pkg': '^1.0.0' } };
    expect(missingRoles(withNew)).toEqual(['brand-new-pkg']);
    expect(() => renderStackBlock(withNew)).toThrow(/brand-new-pkg/);
  });

  it('lists the direct dependencies the old hand-written table missed, and not the transitive one', () => {
    const block = renderStackBlock(pkg);
    for (const name of ['@zag-js/react', 'react-day-picker', 'sucrase', '@astrojs/mdx']) {
      expect(block).toContain(`\`${name}\``);
    }
    expect(block).not.toContain('workbox-window');
    expect(block).toMatch(/`vitest` \(dev\)/);
  });

  it('every `npm run X` cited in CLAUDE.md exists in package.json', () => {
    const cited = [...read('CLAUDE.md').matchAll(/npm run ([a-z0-9:-]+)/g)].map((m) => m[1]);
    const unknown = [...new Set(cited)].filter((name) => !(String(name) in pkg.scripts));
    expect(unknown, `CLAUDE.md cites npm scripts that do not exist: ${unknown.join(', ')}`).toEqual(
      [],
    );
  });
});
