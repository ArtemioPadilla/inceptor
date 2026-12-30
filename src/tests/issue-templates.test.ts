import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * One issue format, written once in docs/templates/issue.md. The script prints
 * it, the web forms ask for the same sections, and generated projects get it.
 */
const TEMPLATE = 'docs/templates/issue.md';
const FORMS = '.github/ISSUE_TEMPLATE';
const read = (f: string) => readFileSync(f, 'utf8');
const headings = (md: string) => [...md.matchAll(/^### (.+)$/gm)].map((m) => m[1] ?? '');
const labels = (yml: string) => [...yml.matchAll(/^ {6}label: (.+)$/gm)].map((m) => m[1] ?? '');

const print = (args: string[], cwd = process.cwd()) =>
  spawnSync('bash', ['scripts/new-issue.sh', ...args], { cwd, encoding: 'utf8' });

describe('the template', () => {
  it('small asks for three things', () => {
    expect(headings(print(['small']).stdout)).toEqual([
      'Problem',
      'Expected result',
      'How to check it',
    ]);
  });

  it('normal says who, what happens on failure, how much it is worth and what is out', () => {
    const { stdout, status } = print(['normal']);
    expect(status).toBe(0);
    expect(headings(stdout)).toEqual([
      'Who needs it',
      'Problem',
      'Expected result',
      'Criteria',
      'When it fails',
      'Out of scope',
      'Appetite',
      'Depends on',
    ]);
    expect(stdout).toMatch(/^1\. \(must\)/m);
    expect(stdout).toMatch(/^\d\. \(if it fits\)/m);
    expect(stdout).toMatch(/role/);
  });

  it('full is normal plus what a bigger bet needs, data on screen included', () => {
    const normal = print(['normal']).stdout;
    const full = print(['full']).stdout;
    expect(full.startsWith(normal.trimEnd())).toBe(true);
    expect(headings(full).slice(headings(normal).length)).toEqual([
      'Rough idea',
      'Data on screen',
      'What could go wrong',
      'Open questions',
    ]);
  });
});

describe('scripts/new-issue.sh', () => {
  it('prints and files nothing when no person is at the terminal: that is how agents use it', () => {
    const { stdout, stderr, status } = print([]);
    expect(status).toBe(0);
    expect(stdout).toBe(print(['normal']).stdout);
    expect(stdout).not.toMatch(/```/);
    expect(stderr).toMatch(/gh issue create/);
  });

  it('names the sizes when it gets another word', () => {
    const { stdout, stderr, status } = print(['huge']);
    expect(status).toBe(2);
    expect(stdout).toBe('');
    expect(stderr).toMatch(/small.*normal.*full/);
  });

  // `script` gives the command a terminal, so this is the path a person takes.
  describe.skipIf(process.platform !== 'linux')('with a person at the terminal', () => {
    let dir = '';
    beforeAll(() => {
      dir = mkdtempSync(join(tmpdir(), 'new-issue-'));
    });
    afterAll(() => rmSync(dir, { recursive: true, force: true }));

    function run(opts: { edit: boolean; create: number; branch: string }) {
      const bin = mkdtempSync(join(dir, 'bin-'));
      const exe = (name: string, body: string) => {
        writeFileSync(join(bin, name), `#!/usr/bin/env bash\n${body}\n`);
        chmodSync(join(bin, name), 0o755);
      };
      exe('git', `echo ${opts.branch}`);
      exe('ed-stub', opts.edit ? 'echo "it breaks" >> "$1"' : 'true');
      exe(
        'gh',
        `if [ "$1" = label ]; then printf 'type:feat\\nbug\\n'; exit 0; fi
printf '%s\\n' "$@" > "${bin}/args"
while [ $# -gt 0 ]; do [ "$1" = --body-file ] && cp "$2" "${bin}/body"; shift; done
exit ${opts.create}`,
      );
      const r = spawnSync('script', ['-qec', 'bash scripts/new-issue.sh small', '/dev/null'], {
        encoding: 'utf8',
        env: {
          ...process.env,
          PATH: `${bin}:${process.env.PATH}`,
          EDITOR: 'ed-stub',
          VISUAL: '',
          TMPDIR: bin,
        },
      });
      const file = (n: string) => (existsSync(join(bin, n)) ? read(join(bin, n)) : '');
      const drafts = () => readdirSync(bin).filter((f) => f.startsWith('issue.'));
      return { out: r.stdout, status: r.status, args: file('args'), body: file('body'), drafts };
    }

    it('files what was written, with the label of the branch', () => {
      const r = run({ edit: true, create: 0, branch: 'feat/dark-mode' });
      expect(r.status).toBe(0);
      expect(r.args).toMatch(/--label\ntype:feat\n/);
      expect(r.body).toMatch(/### Problem[\s\S]*it breaks/);
      expect(r.drafts()).toEqual([]);
    });

    it('leaves out a label GitHub does not have, and says so', () => {
      const r = run({ edit: true, create: 0, branch: 'fix/typo' });
      expect(r.status).toBe(0);
      expect(r.args).not.toMatch(/--label/);
      expect(r.out).toMatch(/type:fix/);
    });

    it('files nothing when nothing was written', () => {
      const r = run({ edit: false, create: 0, branch: 'main' });
      expect(r.args).toBe('');
      expect(r.out).toMatch(/[Nn]othing/);
    });

    it('keeps the text when GitHub does not take it', () => {
      const r = run({ edit: true, create: 1, branch: 'main' });
      expect(r.status).not.toBe(0);
      expect(r.drafts()).toHaveLength(1);
      expect(r.out).toContain(r.drafts()[0]);
    });
  });
});

describe('the web forms', () => {
  it('are only the ones somebody needs', () => {
    expect(readdirSync(FORMS).sort()).toEqual([
      'audit.yml',
      'bug_report.yml',
      'config.yml',
      'feature_request.yml',
      'question.yml',
    ]);
  });

  it('the request form is the normal size, section by section', () => {
    expect(labels(read(`${FORMS}/feature_request.yml`))).toEqual(
      headings(print(['normal']).stdout),
    );
  });

  it('the bug form is the small size, two questions about the bug and diagnostics', () => {
    expect(labels(read(`${FORMS}/bug_report.yml`))).toEqual([
      ...headings(print(['small']).stdout),
      'Does it always happen?',
      'How bad is it?',
      'Diagnostics (optional)',
    ]);
  });
});

describe('where people and agents find it', () => {
  it.each(['AGENTS.md', '.claude/agents/prometeo.md', 'docs/PRINCIPLES.md'])(
    '%s points to it',
    (f) => {
      expect(read(f)).toContain(TEMPLATE);
    },
  );

  it('a generated project gets the template, the script and the same forms', () => {
    const dir = mkdtempSync(join(tmpdir(), 'issue-init-'));
    try {
      const app = join(dir, 'app');
      execFileSync('node', ['scripts/init.mjs', '--name', 'probe', '--out', app], {
        stdio: 'pipe',
      });
      expect(print(['full'], app).stdout).toBe(print(['full']).stdout);
      expect(JSON.parse(read(join(app, 'package.json'))).scripts['new-issue']).toBe(
        'bash scripts/new-issue.sh',
      );
      expect(readdirSync(join(app, FORMS)).sort()).toEqual([
        'bug_report.yml',
        'config.yml',
        'feature_request.yml',
        'question.yml',
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
