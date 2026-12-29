import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  BLOCK_START,
  DESIGN_MD_SECTIONS,
  PAIRINGS,
  dnaDistance,
  dnaFontPackages,
  themeColors,
  type Dna,
} from '../../scripts/design-dna.mjs';
import { scanPaths } from '../../scripts/design-slop.mjs';

/**
 * Epic 30: `--direction` gives a generated project its own design DNA at
 * birth, writes the DESIGN.md contract every agent reads, and ships the
 * tooling (DNA engine, slop scanner, rendered-page review), the skills and
 * the critic so the design loop keeps working in the project.
 */
describe('create-inceptor-app --direction', () => {
  let dir: string;
  const out = (name: string) => join(dir, name);
  const gen = (name: string, extra: string[]) =>
    spawnSync('node', ['scripts/init.mjs', '--name', name, '--out', out(name), ...extra], {
      encoding: 'utf8',
    });
  const read = (name: string, rel: string) => readFileSync(join(out(name), rel), 'utf8');
  let registry: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'init-dna-'));
    registry = join(dir, 'registry', 'dna.jsonl');
    for (const [name, extra] of [
      ['civic', ['--direction', 'civic', '--set', 'shape=round', '--registry', registry]],
      ['civic-2', ['--direction', 'civic', '--seed', 'civic', '--registry', registry]],
      ['plain', []],
    ] as const) {
      const res = gen(name, [...extra]);
      if (res.status !== 0) throw new Error(res.stderr);
    }
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('writes design/dna.json from the direction, the seed and --set', () => {
    const dna = JSON.parse(read('civic', 'design/dna.json')) as Dna;
    expect(dna).toMatchObject({ direction: 'civic', seed: 'civic', hueSource: 'direction' });
    expect(dna.axes.shape).toBe('round');
  });

  it('writes design/tokens.json (DTCG) next to the DNA', () => {
    const tokens = JSON.parse(read('civic', 'design/tokens.json'));
    expect(tokens.color.light.primary.$type).toBe('color');
    expect(tokens.$description).toMatch(/civic/);
  });

  it('writes DESIGN.md in the DESIGN.md format, named after the project', () => {
    const md = read('civic', 'DESIGN.md');
    expect(md).toMatch(/^---\nversion: alpha\nname: "civic"/);
    expect([...md.matchAll(/^## (.+)$/gm)].map((m) => m[1])).toEqual(DESIGN_MD_SECTIONS);
  });

  it('applies the DNA to the tokens, the fonts and the brand colour', () => {
    const dna = JSON.parse(read('civic', 'design/dna.json')) as Dna;
    const css = read('civic', 'src/styles/global.css');
    expect(css).toContain(BLOCK_START);
    expect(css).not.toMatch(/oklch\([\d.]+ 0\.\d*[1-9]\d* 16[3-5]\)/); // no emerald left
    const layout = read('civic', 'src/layouts/BaseLayout.astro');
    const pkg = JSON.parse(read('civic', 'package.json'));
    for (const font of dnaFontPackages(dna)) {
      expect(layout).toContain(`import '${font}';`);
      expect(pkg.dependencies[font], font).toBeTruthy();
    }
    expect(layout).not.toContain('fraunces');
    const kit = JSON.parse(read('civic', 'brand-kit.config.json'));
    expect(kit.wordmark.font).toContain(PAIRINGS[dna.axes.pairing]!.display.file);
    // Every font file the kit and the fallbacks need ships with the template.
    expect(existsSync(kit.wordmark.font.replace(/^node_modules/, 'node_modules'))).toBe(true);
  });

  it('a second project with the registry moves away from the first', () => {
    const lines = readFileSync(registry, 'utf8').trim().split('\n');
    expect(lines).toHaveLength(2);
    const [first, second] = lines.map((l) => JSON.parse(l) as Dna & { name: string });
    expect(first!.name).toBe('civic');
    // Same direction and seed, but the registry made the second deal elsewhere.
    expect(dnaDistance(first!, second!)).toBeGreaterThan(0);
    expect(JSON.parse(read('civic-2', 'design/dna.json')).seed).toMatch(/^civic#\d+$/);
  });

  it('ships the design tooling, the skills, the critic and the docs, de-branded', () => {
    for (const name of ['civic', 'plain']) {
      for (const rel of [
        'scripts/design-dna.mjs',
        'scripts/lib/design-catalog.mjs',
        'scripts/design-slop.mjs',
        'scripts/lib/design-slop.mjs',
        'scripts/design-review.mjs',
        'scripts/design-companion.mjs',
        'scripts/design-companion-client.mjs',
        'scripts/design-companion.html',
        'docs/design/companion.md',
        'scripts/lib/design-lint.mjs',
        'scripts/lib/design-runtime.mjs',
        '.claude/agents/momo.md',
        '.claude/skills/design-direction/SKILL.md',
        '.claude/skills/frontend-craft/SKILL.md',
        '.claude/skills/frontend-craft/figures.md',
        '.claude/skills/ux-patterns/SKILL.md',
        '.claude/skills/design-review/SKILL.md',
        'docs/design/directions.md',
        'docs/design/ux-ui-playbook.md',
        'docs/design/references.md',
      ]) {
        expect(existsSync(join(out(name), rel)), `${name}: ${rel}`).toBe(true);
        expect(read(name, rel), rel).not.toMatch(/Inceptor/);
      }
      // The skill sends whoever draws a figure to the guide beside it (#536).
      expect(read(name, '.claude/skills/frontend-craft/SKILL.md')).toContain('(figures.md)');
      const pkg = JSON.parse(read(name, 'package.json'));
      for (const script of ['design:companion', 'design:dna', 'design:review', 'design:slop']) {
        expect(pkg.scripts[script], script).toBeTruthy();
      }
      expect(pkg.devDependencies['@playwright/test']).toBeTruthy();
      // Root-anchored: a bare `design-review/` would also ignore the skill folder.
      expect(read(name, '.gitignore').split('\n')).toContain('/design-review/');
      // Scaffold docs are copied as they are: their research link points at the
      // scaffold's repository, not at the new project's.
      expect(read(name, 'docs/design/ux-ui-playbook.md')).toContain(
        'github.com/ArtemioPadilla/inceptor/tree/main/docs/design/research',
      );
    }
  });

  it('the copied DNA engine runs in the project', () => {
    const outText = execFileSync('node', ['scripts/design-dna.mjs', '--list'], {
      cwd: out('plain'),
      encoding: 'utf8',
    });
    expect(outText).toMatch(/civic/);
  });

  it('theme-color is the page background per theme, and the layout script and theme store switch it', () => {
    const dna = JSON.parse(read('civic', 'design/dna.json')) as Dna;
    const { light, dark } = themeColors(dna);
    for (const name of ['civic', 'plain']) {
      const layout = read(name, 'src/layouts/BaseLayout.astro');
      const tag = layout.match(/<meta name="theme-color"[^>]*>/)?.[0] ?? '';
      expect(tag, name).toMatch(
        /content="#[0-9a-f]{6}" data-light="#[0-9a-f]{6}" data-dark="#[0-9a-f]{6}"/,
      );
      // The tag precedes the no-flash script, so the script can find it.
      expect(layout.indexOf(tag)).toBeLessThan(layout.indexOf('<script is:inline>'));
      expect(layout).toContain('m.dataset.dark : m.dataset.light');
    }
    expect(read('civic', 'src/layouts/BaseLayout.astro')).toContain(
      `data-light="${light}" data-dark="${dark}"`,
    );
    // Neutral greys: white and the template's near-black.
    expect(read('plain', 'src/layouts/BaseLayout.astro')).toContain(
      'data-light="#ffffff" data-dark="#0a0a0a"',
    );
    expect(read('civic', 'src/stores/theme.ts')).toContain('meta[name="theme-color"][data-dark]');
  });

  it('the generated header is .glass chrome: solid unless the DNA is glass', () => {
    const header = read('plain', 'src/components/common/SiteHeader.astro');
    expect(header).toMatch(/<header class="glass /);
    expect(header).not.toMatch(/bg-background\/\d+/);
    // Edge-to-edge (Android 15+, installed PWAs): the header clears the status bar.
    expect(header).toContain('pt-[env(safe-area-inset-top)]');
    expect(read('plain', 'src/layouts/BaseLayout.astro')).toContain('viewport-fit=cover');
  });

  it('the generated source has no slop: no literals, no stock palette, no generic tells', () => {
    expect(scanPaths([join(out('civic'), 'src')], out('civic'))).toEqual([]);
    expect(scanPaths([join(out('plain'), 'src')], out('plain'))).toEqual([]);
  });

  it('CLAUDE.md names the DNA, the contract and the design loop', () => {
    const md = read('civic', 'CLAUDE.md');
    expect(md).toMatch(/Design DNA: direction `civic`/);
    expect(md).toMatch(/## Design system — read `DESIGN\.md` before touching UI/);
    expect(md).toMatch(/momo \(critique\)/);
    expect(read('plain', 'CLAUDE.md')).toMatch(/created when a design DNA is applied/);
    expect(existsSync(join(out('plain'), 'DESIGN.md'))).toBe(false);
  });

  it('an unknown direction or axis value fails before writing anything', () => {
    const bad = gen('bad', ['--direction', 'vaporwave']);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toMatch(/unknown direction "vaporwave"/);
    expect(existsSync(out('bad'))).toBe(false);
    const badSet = gen('bad2', ['--direction', 'swiss', '--set', 'shape=blob']);
    expect(badSet.status).toBe(1);
    expect(badSet.stderr).toMatch(/shape=blob is not a value/);
  });
});
