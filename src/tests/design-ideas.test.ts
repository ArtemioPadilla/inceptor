import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { pastIdeas, resolveDna } from '../../scripts/design-dna.mjs';

/**
 * The registry kept projects from sharing a typeface or a hue, but two of them
 * could still tell the same story ("a map as the hero"). `--idea` records each
 * project's own idea next to its DNA, and a new round is shown the last ones.
 */
let dir: string;
let registry: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'ideas-'));
  registry = join(dir, 'registry.jsonl');
  mkdirSync(join(dir, 'app/src/styles'), { recursive: true });
  cpSync('src/styles/global.css', join(dir, 'app/src/styles/global.css'));
  writeFileSync(join(dir, 'app/package.json'), '{"name":"huerta"}');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const dna = (...args: string[]) =>
  spawnSync('node', ['scripts/design-dna.mjs', ...args], {
    encoding: 'utf8',
    env: { ...process.env, DESIGN_DNA_REGISTRY: '' },
  });
const write = (...args: string[]) =>
  dna('--direction', 'civic', '--seed', 'huerta', '--write', '--root', join(dir, 'app'), ...args);

describe('design:dna --idea', () => {
  it('is saved in the registry with the DNA', () => {
    const res = write('--registry', registry, '--idea', 'A plan of the plots as the hero');
    expect(res.status, res.stderr).toBe(0);
    const row = JSON.parse(readFileSync(registry, 'utf8').trim());
    expect(row).toMatchObject({ name: 'huerta', idea: 'A plan of the plots as the hero' });
  });

  it('a row without an idea has no empty field', () => {
    write('--registry', registry);
    expect(JSON.parse(readFileSync(registry, 'utf8').trim())).not.toHaveProperty('idea');
  });

  it('says so when there is nowhere to record it, and writes nothing outside the project', () => {
    const res = write('--idea', 'A plan of the plots');
    expect(res.status).toBe(0);
    expect(res.stderr).toMatch(/idea was not recorded/);
  });

  it('needs --write: an idea of a DNA nobody applied is not a decision', () => {
    const res = dna('--direction', 'civic', '--idea', 'x', '--registry', registry);
    expect(res.status).toBe(1);
    expect(res.stderr).toMatch(/--idea.*--write/);
  });

  it('dealing options shows the ideas of earlier projects, old rows included', () => {
    const old = { ...resolveDna({ direction: 'swiss' }), name: 'before', date: '2026-01-01' };
    writeFileSync(registry, `${JSON.stringify(old)}\n`);
    write('--registry', registry, '--idea', 'A plan of the plots');
    const deal = ['--options', '2', '--directions', 'organic,editorial'];
    const res = dna(...deal, '--registry', registry);
    expect(res.status, res.stderr).toBe(0);
    expect(res.stdout).toContain('huerta: A plan of the plots');
    expect(res.stdout).not.toContain('before:');
    expect(dna(...deal).stdout).not.toMatch(/earlier projects/);
  });
});

describe('pastIdeas', () => {
  it('gives the most recent first, without repeats, and at most the limit', () => {
    const rows = ['a', 'b', 'a', 'c', 'd'].map((idea, i) => ({ idea, name: `p${i}` }));
    expect(pastIdeas(rows, 3).map((r) => r.idea)).toEqual(['d', 'c', 'a']);
  });
});

describe('the round uses it', () => {
  it('dedalo names the obvious idea first; the skill passes --idea when it applies', () => {
    expect(readFileSync('.claude/agents/dedalo.md', 'utf8')).toMatch(/The obvious idea here is/);
    expect(readFileSync('.claude/skills/design-direction/SKILL.md', 'utf8')).toContain('--idea');
    expect(readFileSync('docs/design/TEMPLATE.md', 'utf8')).toContain('--idea');
  });

  it('the playbook covers the default app shell, not only the default landing', () => {
    const md = readFileSync('docs/design/ux-ui-playbook.md', 'utf8');
    const rule = md.slice(md.indexOf('### SLOP-16'));
    expect(rule).toMatch(/app shell/i);
    expect(rule).toMatch(/\*\*Check\.\*\* `momo`/);
  });
});
