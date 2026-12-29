// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Editing a UI file in a Claude Code session runs design:slop on that file
 * and tells the agent what it found. It informs; it never blocks.
 */
const HOOK = '.claude/hooks/design-slop-on-edit.mjs';

let root: string;
const put = (rel: string, text: string) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
  return join(root, rel);
};
const run = (stdin: string) =>
  spawnSync(process.execPath, [resolve(HOOK)], {
    input: stdin,
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
  });
const edit = (file: string) =>
  run(JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: file } }));

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'slop-hook-'));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('the edit hook', () => {
  it('shows the findings of the edited file to the agent, and exits 0', () => {
    const res = edit(put('src/components/Card.tsx', '<div className="bg-[#0d1117]" />'));
    expect(res.status).toBe(0);
    const out = JSON.parse(res.stdout) as {
      decision?: string;
      hookSpecificOutput: { hookEventName: string; additionalContext: string };
    };
    expect(out.decision).toBeUndefined();
    expect(out.hookSpecificOutput.hookEventName).toBe('PostToolUse');
    expect(out.hookSpecificOutput.additionalContext).toContain('src/components/Card.tsx');
    expect(out.hookSpecificOutput.additionalContext).toContain('raw-color');
  });

  it('says nothing for a clean file, a file that is not UI, a test or a file outside src/', () => {
    const raw = '<div className="bg-[#0d1117]" />';
    for (const file of [
      put('src/components/Clean.tsx', '<div className="bg-card" />'),
      put('src/lib/colour.ts', "export const c = 'bg-[#0d1117]';"),
      put('src/components/Card.test.tsx', raw),
      put('docs/design/sketches/a.html', raw),
      join(root, 'src/components/Deleted.tsx'),
    ]) {
      const res = edit(file);
      expect([res.status, res.stdout], file).toEqual([0, '']);
    }
  });

  it('never blocks: bad input and a bad design/slop.json still exit 0', () => {
    expect(run('not json').status).toBe(0);
    put('design/slop.json', '{ broken');
    const res = edit(put('src/components/Other.tsx', '<div />'));
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('slop.json');
  });

  it('is wired after Edit and Write, and travels to generated projects', () => {
    const settings = JSON.parse(readFileSync('.claude/settings.json', 'utf8')) as {
      hooks: { PostToolUse?: { matcher: string; hooks: { command: string }[] }[] };
    };
    const entry = settings.hooks.PostToolUse?.find((h) =>
      h.hooks.some((c) => c.command.includes('design-slop-on-edit.mjs')),
    );
    expect(entry?.matcher.split('|').sort()).toEqual(['Edit', 'Write']);
    expect(readFileSync('scripts/init.mjs', 'utf8')).toContain(`'${HOOK}'`);
  });
});
