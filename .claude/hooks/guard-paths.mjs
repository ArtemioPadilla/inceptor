#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook for the project's sub-agents: stops a write
 * outside the territory `.claude/ownership.json` gives the agent (#447).
 *
 *   node .claude/hooks/guard-paths.mjs              JSON of the call on stdin
 *   node .claude/hooks/guard-paths.mjs --self-test  used by `npm run doctor`
 *
 * Wired once in `.claude/settings.json`, not in each agent's frontmatter:
 * Claude Code skips frontmatter hooks in a folder nobody trusted by hand, and
 * cloud and `claude -p` sessions are such folders (seen in this repo: dedalo
 * wrote to src/ with a frontmatter guard in place). The call says which agent
 * makes it (`agent_type`). Without one it is the main session, which this
 * guard leaves alone, like every agent ownership.json does not list.
 *
 * Exit 0 lets the call run. Exit 2 blocks it, and the agent reads stderr. Any
 * other non-zero code would let the call run, so every error in checking an
 * agent ends in 2: unlike ci-push-guard.mjs, which only asks a human and fails
 * open, this one fails closed. `npm run doctor` proves that it still blocks.
 *
 * Limits, so nobody trusts it for more than it does: paths of Write and Edit
 * are checked exactly; Bash commands are matched against the usual ways to
 * write a file, which `node -e` or a script can get around. It is a net
 * against mistakes, not a sandbox.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isCostly } from './ci-push-guard.mjs';

/** Resolve links in the part of the path that exists: a link into src/ is src/. */
function real(path) {
  try {
    return realpathSync(path);
  } catch {
    const parent = dirname(path);
    return parent === path ? path : join(real(parent), basename(path));
  }
}

const inside = (path, dir) => {
  const rel = relative(dir, path);
  return rel !== '' && rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
};

/** May this agent write this path? `~` and variables cannot be resolved here: no. */
export function mayWrite(target, { rules, root, cwd = root }) {
  if (!target || /[$`~*?]/.test(target)) return false;
  const path = real(resolve(cwd, target));
  // Checked first: a project under the temporary folder still has rules.
  if (inside(path, real(root))) {
    return rules.write.some((glob) =>
      glob.endsWith('/**')
        ? inside(path, join(real(root), glob.slice(0, -3)))
        : path === join(real(root), glob),
    );
  }
  return inside(path, real(tmpdir())) || inside(path, real('/tmp'));
}

const PREFIX =
  /^(?:(?:env|time|sudo|command)\s+|[A-Za-z_][A-Za-z0-9_]*=\S*\s+|(?:then|do|else)\s+|[{!]\s+)+/;
const GIT_OPTIONS = '(?:(?:-C|-c)\\s+\\S+\\s+|--\\S+\\s+)*';
/** Commands that change the repository, GitHub or the dependencies, whatever their arguments. */
const NEVER = [
  new RegExp(
    `^git\\s+${GIT_OPTIONS}(?:add|am|apply|checkout|cherry-pick|clean|commit|merge|mv|pull|push|rebase|reset|restore|revert|rm|stash|switch|tag|worktree)\\b`,
  ),
  /^gh\s+(?:issue|pr|release|repo|label|secret|variable|workflow|run)\s+(?!(?:list|view|status|diff|checks|watch|download)\b)\S+/,
  /^gh\s+api\b(?=.*\s(?:-X|--method)[\s=]*(?:POST|PUT|PATCH|DELETE)\b)/i,
  /^gh\s+api\b(?!.*\s(?:-X|--method)[\s=]*GET\b)(?=.*\s(?:-f|-F|--field|--raw-field|--input)\b)/i,
  /^npm\s+(?:i|install|add|uninstall|remove|rm|update|publish|version|link|pkg\s+set)\b/,
  /^npm\s+run\s+(?:format|init|ship|new-issue|add-tauri\S*|refresh-baselines|test:visual:update|hooks:install|gen:\S+)(?=\s|$)(?!.*--check)/,
  /^npx\s+(?:\S+\s+)*?(?:shadcn\S*|astro)\s+(?:add|init)\b/,
  /^(?:npx\s+)?(?:prettier|eslint)\b.*\s(?:--write|--fix|-w)(?=\s|$)/,
];

/** Quotes hide spaces, `>` and `;`: keep what they hold only when it is a plain word or path. */
const unquote = (command) =>
  command.replace(/"((?:\\.|[^"\\])*)"|'([^']*)'/g, (_, double, single) => {
    const text = double ?? single ?? '';
    return /^[\w@%+=:,./^~${}-]*$/.test(text) ? text : '_quoted_';
  });
/** A here-document's body is data, not commands. */
const dropHeredocs = (command) =>
  command.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, '$3');

/** The files one simple command writes. */
function targetsOf(segment) {
  const targets = [];
  const rest = segment.replace(/(?:\d|&)?>{1,2}\|?\s*(&?[^\s<>]+)/g, (_, to) => {
    if (!/^&\d$|^\/dev\/(?:null|stdout|stderr|tty)$/.test(to)) targets.push(to);
    return ' ';
  });
  const [command, ...args] = rest.trim().split(/\s+/);
  const files = args.filter((a) => !a.startsWith('-'));
  switch (basename(command ?? '')) {
    case 'rm':
    case 'rmdir':
    case 'mv': // the source disappears
    case 'touch':
    case 'mkdir':
    case 'tee':
    case 'truncate':
      targets.push(...files);
      break;
    case 'chmod':
    case 'chown':
      targets.push(...files.slice(1));
      break;
    case 'cp':
    case 'ln':
    case 'install':
    case 'rsync':
      targets.push(files.at(-1) ?? '');
      break;
    case 'sed':
    case 'perl':
      if (args.some((a) => /^-[a-zA-Z]*i/.test(a) || a.startsWith('--in-place')))
        targets.push(...files.slice(1));
      break;
    case 'dd':
      targets.push(...args.filter((a) => a.startsWith('of=')).map((a) => a.slice(3)));
      break;
  }
  // The DNA engine writes into src/ of its --root (this project by default).
  if (/\bdesign[:-]dna\b/.test(rest) && /\s--write\b/.test(rest)) {
    const root = rest.match(/\s--root[\s=]+(\S+)/)?.[1];
    targets.push(root ? join(root, 'src') : 'src/styles/global.css');
  }
  return targets;
}

/** Why this command is not allowed, or null. */
export function whyNotRun(command, context) {
  const { rules } = context;
  const segments = unquote(dropHeredocs(command))
    .split(/&&|\|\||\$\(|(?<!>)[;|\n]|(?<!>)&(?![\d>])|[()]/)
    .map((s) => s.trim().replace(PREFIX, '').trim())
    .filter(Boolean);
  for (const segment of segments) {
    if (rules.deny.some((r) => new RegExp(r).test(segment))) return `"${segment}"`;
    if (rules.allow.some((r) => new RegExp(r).test(segment))) continue;
    if (NEVER.some((r) => r.test(segment)) || isCostly(segment)) return `"${segment}"`;
    const bad = targetsOf(segment).find((t) => !mayWrite(t, context));
    if (bad !== undefined) return `writing ${bad || 'an unknown path'} ("${segment}")`;
  }
  return null;
}

/** Decide one call. Returns the reason to block it, or null. */
export function check(input, root) {
  const agent = input.agent_type;
  if (!agent) return null; // the main session
  const { agents } = JSON.parse(readFileSync(join(root, '.claude/ownership.json'), 'utf8'));
  if (!Object.hasOwn(agents, agent)) return null;
  const rules = agents[agent];
  const context = { rules, root, cwd: input.cwd || root };
  const { tool_name: tool, tool_input: args } = input;
  let what = null;
  if (tool === 'Bash') {
    if (typeof args?.command !== 'string') return 'The call has no command.';
    what = whyNotRun(args.command, context);
  } else {
    const path = args?.file_path ?? args?.notebook_path;
    if (typeof path !== 'string') return 'The call has no path.';
    if (!mayWrite(path, context)) what = `writing ${path}`;
  }
  if (!what) return null;
  const may = rules.write.length ? rules.write.join(', ') : 'no project file';
  return (
    `${agent} may not do this: ${what}. It may write ${may}, and the temporary folder. ` +
    'If the task needs it, say so in your report: the orchestrator decides.'
  );
}

/** Fire one forbidden and one harmless call per agent, the way Claude Code does. */
function selfTest() {
  const file = fileURLToPath(import.meta.url);
  const root = resolve(dirname(file), '../..');
  const names = Object.keys(
    JSON.parse(readFileSync(join(root, '.claude/ownership.json'), 'utf8')).agents,
  );
  const fire = (name, input) =>
    spawnSync(process.execPath, [file], {
      input: JSON.stringify({ ...input, agent_type: name }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    }).status;
  let wired = false;
  try {
    const { hooks } = JSON.parse(readFileSync(join(root, '.claude/settings.json'), 'utf8'));
    wired = JSON.stringify(hooks.PreToolUse).includes('guard-paths.mjs');
  } catch {
    /* no settings: not wired */
  }
  const problems = names.flatMap((name) => [
    ...(fire(name, { tool_name: 'Write', tool_input: { file_path: 'src/guard-probe.ts' } }) === 2
      ? []
      : [`${name} could write src/`]),
    ...(fire(name, { tool_name: 'Bash', tool_input: { command: 'git status' } }) === 0
      ? []
      : [`${name} could not run git status`]),
  ]);
  if (!wired) problems.push('.claude/settings.json does not run it');
  if (problems.length) {
    console.error(`agent guard: ${problems.join('; ')}`);
    return 1;
  }
  console.log(`agent guard blocks writes outside their territory (${names.length} agents)`);
  return 0;
}

async function main() {
  if (process.argv[2] === '--self-test') return selfTest();
  try {
    let raw = '';
    for await (const chunk of process.stdin) raw += chunk;
    const reason = check(JSON.parse(raw), process.env.CLAUDE_PROJECT_DIR || process.cwd());
    if (!reason) return 0;
    console.error(reason);
  } catch (err) {
    console.error(`agent guard could not check this call, so it is blocked: ${err.message}`);
  }
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  process.exitCode = await main();
}
