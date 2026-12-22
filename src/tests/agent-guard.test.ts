import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { check } from '../../.claude/hooks/guard-paths.mjs';

/**
 * The write guard of the sub-agents: `.claude/hooks/guard-paths.mjs`, wired in
 * `.claude/settings.json`, reads `.claude/ownership.json`. `run` starts it as
 * Claude Code does (a process, JSON on stdin, exit 2 blocks), because the exit
 * code is the contract: any other non-zero code lets the action through. The
 * long lists of paths and commands ask the same decision in this process:
 * a process for each took over 5 s on a CI machine and timed out.
 */
const HOOK = '.claude/hooks/guard-paths.mjs';
const run = (agent: string | null, input: unknown, env: Record<string, string> = {}) => {
  const call = typeof input === 'string' ? input : { ...(input as object), agent_type: agent };
  const res = spawnSync('node', [HOOK], {
    input: typeof call === 'string' ? call : JSON.stringify(call),
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: process.cwd(), ...env },
  });
  return { code: res.status, message: res.stderr };
};
/** The exit code the process would give: 2 with a reason to block, else 0. */
const decide = (agent: string, tool_name: string, tool_input: object) =>
  check({ tool_name, tool_input, agent_type: agent, cwd: process.cwd() }, process.cwd()) ? 2 : 0;
const write = (agent: string, file_path: string) => decide(agent, 'Write', { file_path });
const bash = (agent: string, command: string) => decide(agent, 'Bash', { command });

const ownership = JSON.parse(readFileSync('.claude/ownership.json', 'utf8')) as {
  agents: Record<string, { write: string[] }>;
};
const guarded = Object.keys(ownership.agents);

describe('who is guarded', () => {
  it('every agent but forja, whose job is to write code', () => {
    const names = readdirSync('.claude/agents').map((f) => f.replace(/\.md$/, ''));
    expect(guarded.sort()).toEqual(names.filter((n) => n !== 'forja').sort());
  });

  it('project settings run the guard before Write, Edit and Bash', () => {
    const settings = JSON.parse(readFileSync('.claude/settings.json', 'utf8')) as {
      hooks: { PreToolUse: { matcher: string; hooks: { command: string }[] }[] };
    };
    const entry = settings.hooks.PreToolUse.find((h) =>
      h.hooks.some((c) => c.command.includes('guard-paths.mjs')),
    );
    expect(entry?.matcher.split('|')).toEqual(
      expect.arrayContaining(['Write', 'Edit', 'NotebookEdit', 'Bash']),
    );
  });

  it('leaves the main session, forja and other agents alone', () => {
    const call = { tool_name: 'Write', tool_input: { file_path: 'src/a.ts' } };
    for (const agent of [null, 'forja', 'Explore']) expect(run(agent, call).code).toBe(0);
    // Even with no rules at all, the main session is never wedged.
    expect(run(null, call, { CLAUDE_PROJECT_DIR: tmpdir() }).code).toBe(0);
  });
});

describe('Write', () => {
  it('dedalo writes design documents, sketches and temporary files', () => {
    expect(write('dedalo', 'docs/design/2026-12-22-landing.md')).toBe(0);
    expect(write('dedalo', join(process.cwd(), 'docs/design/sketches/x/a.html'))).toBe(0);
    expect(write('dedalo', join(tmpdir(), 'copy/index.html'))).toBe(0);
  });

  it('dedalo writes nothing else, however the path is spelled', () => {
    for (const p of [
      'src/pages/index.astro',
      'docs/design/../../src/pages/index.astro',
      'docs/designs/x.md',
      'docs/design',
      '/etc/hosts',
      '.claude/ownership.json',
    ]) {
      expect(write('dedalo', p), p).toBe(2);
    }
  });

  it('follows links: a folder that points at src/ is src/', () => {
    const dir = mkdtempSync(join(tmpdir(), 'guard-'));
    try {
      symlinkSync(join(process.cwd(), 'src'), join(dir, 'link'));
      expect(write('dedalo', join(dir, 'link/pages/index.astro'))).toBe(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('blocks with exit code 2 and says what the agent may write', () => {
    const { code, message } = run('dedalo', {
      tool_name: 'Write',
      tool_input: { file_path: 'src/a.ts' },
    });
    expect(code).toBe(2);
    expect(message).toContain('src/a.ts');
    expect(message).toContain('docs/design/**');
  });
});

describe('Bash', () => {
  it('lets every agent run the commands its own instructions name', () => {
    for (const cmd of [
      'git log --oneline -10',
      'git diff --stat "$BASE"...HEAD',
      `BASE=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null | sed 's#^origin/##')`,
      `BASE=\${BASE:-$(git rev-parse --verify --quiet main >/dev/null && echo main || echo master)}`,
      'npm run check',
      'npm run build && npm run design:slop -- --json',
      `grep -rE "from ['\\"]@radix-ui/" src/ && echo "FAIL: Radix banned (use Base UI)" || true`,
      `git log --oneline "$BASE"..HEAD --grep='^test('`,
      'git hash-object docs/design/x.md',
      'npm run format',
      'git checkout 0a1b2c3 -- src tests && npm test -- --run',
      'git checkout HEAD -- src tests',
      'grep -n "=> rm -rf" src/lib/utils.ts',
    ]) {
      expect(bash('centinela', cmd), cmd).toBe(0);
    }
    expect(bash('prometeo', 'gh issue list --search "in:title \\"x\\"" --state all')).toBe(0);
    for (const cmd of [
      'mkdir -p docs/design/sketches/landing',
      'npm run design:dna -- --options 3 --specimen docs/design/sketches/a/dna.html',
      `npm run design:dna -- --direction civic --seed x --write --root ${tmpdir()}/copy`,
      `cp -r design ${tmpdir()}/copy`,
      "cat > docs/design/notes.md <<'EOF'\nrm -rf src\nEOF",
    ]) {
      expect(bash('dedalo', cmd), cmd).toBe(0);
    }
  });

  it('blocks writes outside the agent territory', () => {
    for (const cmd of [
      'echo x > src/a.ts',
      'echo x >> README.md',
      "sed -i 's/a/b/' src/a.ts",
      'rm -rf src/components',
      'cp docs/design/a.html src/pages/a.html',
      'mv src/a.ts docs/design/a.ts',
      'echo x | tee src/a.ts',
      'npm run build && touch src/a.ts',
      'echo x > "$TARGET"',
      'npm run design:dna -- --direction civic --write',
      'npx prettier --write src',
      'npm install left-pad',
      'npx shadcn@latest add button',
    ]) {
      expect(bash('dedalo', cmd), cmd).toBe(2);
      expect(bash('momo', cmd), cmd).toBe(2);
    }
    expect(bash('momo', 'npm run format')).toBe(2);
    expect(bash('momo', 'echo x > docs/design/a.md')).toBe(2);
    expect(bash('prometeo', 'npm run build')).toBe(2);
  });

  it('nobody guarded commits, pushes, or writes to GitHub', () => {
    for (const agent of guarded) {
      for (const cmd of [
        'git commit -am x',
        'git -C . push origin main',
        'git reset --hard HEAD~1',
        'git stash',
        'gh pr create --fill',
        'gh pr merge 1',
        'gh issue comment 1 -b hi',
        'gh api -X POST repos/o/r/issues -f title=x',
      ]) {
        expect(bash(agent, cmd), `${agent}: ${cmd}`).toBe(2);
      }
    }
    // Only centinela's own TDD check may move files between commits.
    expect(bash('centinela', 'git checkout main')).toBe(2);
    expect(bash('momo', 'git checkout 0a1b2c3 -- src tests')).toBe(2);
  });
});

describe('when something is wrong, the answer is no', () => {
  it('broken input, missing rules', () => {
    const ok = { tool_name: 'Bash', tool_input: { command: 'ls' } };
    expect(run('dedalo', ok).code).toBe(0);
    expect(run('dedalo', '{not json').code).toBe(2);
    expect(run('dedalo', { tool_name: 'Write', tool_input: {} }).code).toBe(2);
    expect(run('dedalo', ok, { CLAUDE_PROJECT_DIR: tmpdir() }).code).toBe(2);
  });

  it('the self-test that doctor runs passes, and doctor runs it', () => {
    const res = spawnSync('node', [HOOK, '--self-test'], { encoding: 'utf8' });
    expect(res.stdout + res.stderr).toMatch(/4 agents/);
    expect(res.status).toBe(0);
    expect(readFileSync('scripts/doctor.sh', 'utf8')).toContain(`${HOOK} --self-test`);
  });
});

describe('generated projects', () => {
  it('get the guard with the agents it protects', () => {
    const init = readFileSync('scripts/init.mjs', 'utf8');
    expect(init).toContain("'.claude/hooks/guard-paths.mjs'");
    expect(init).toContain("'.claude/ownership.json'");
    expect(init).toContain("'.claude/settings.json'");
  });
});
