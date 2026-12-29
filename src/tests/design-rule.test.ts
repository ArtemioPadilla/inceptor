// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Reading one playbook rule must not cost the whole playbook. */
const run = (args: string[], cwd = process.cwd()) =>
  spawnSync(process.execPath, [resolve('scripts/design-rule.mjs'), ...args], {
    cwd,
    encoding: 'utf8',
  });

describe('npm run design:rule', () => {
  it('prints one rule by its ID, whatever the case, and nothing of the next', () => {
    const res = run(['slop-2']);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('### SLOP-2 · ');
    expect(res.stdout).toContain('**Check.**');
    expect(res.stdout).not.toContain('SLOP-3 · ');
    expect(res.stdout.length).toBeLessThan(2000);
  });

  it('stops at the end of a section', () => {
    const last = run(['VIS-13']);
    expect(last.stdout).not.toMatch(/^## /m);
  });

  it('fails on an unknown ID, listing that family, and with no ID', () => {
    const res = run(['SLOP-99']);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('SLOP-2');
    expect(res.stderr).not.toContain('VIS-1');
    expect(run([]).status).toBe(2);
  });

  it('says so when there is no playbook', () => {
    const empty = mkdtempSync(join(tmpdir(), 'rule-'));
    const res = run(['SLOP-2'], empty);
    rmSync(empty, { recursive: true });
    expect(res.status).toBe(2);
    expect(res.stderr).toContain('ux-ui-playbook.md');
  });

  it('is an npm script here and in generated projects', () => {
    const { scripts } = JSON.parse(readFileSync('package.json', 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(scripts['design:rule']).toBe('node scripts/design-rule.mjs');
    expect(readFileSync('scripts/init.mjs', 'utf8')).toContain("'scripts/design-rule.mjs'");
  });
});

describe('paragraphs', () => {
  it('avoid a lone last word', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(css).toMatch(/\n\s*p\s*\{\s*text-wrap:\s*pretty;\s*\}/);
  });
});
