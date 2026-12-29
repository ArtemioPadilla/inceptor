#!/usr/bin/env node
/**
 * PostToolUse hook (.claude/settings.json) for Edit and Write: run design:slop
 * on the UI file just edited and hand its findings to the agent, so they are
 * fixed while the change is fresh. It only informs: it always exits 0, writes
 * nothing to disk and says nothing when there is nothing to say.
 */
import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';

/** What design:slop reads that a visitor ends up seeing. */
const UI = /\.(astro|tsx|jsx|html|vue|svelte|css|scss|md|mdx)$/;
const TEST = /(?:^|\/)(?:tests|__tests__)\/|\.(?:test|spec)\./;

function tell(text) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text },
    }),
  );
}

async function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const edited = input.tool_input?.file_path;
  if (typeof edited !== 'string') return;
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const path = resolve(root, edited);
  const file = relative(root, path).replaceAll('\\', '/');
  if (isAbsolute(file) || !file.startsWith('src/') || !UI.test(file) || TEST.test(file)) return;
  if (!existsSync(path)) return;

  const { scanSource, applyConfig, formatSlopReport } = await import(
    '../../scripts/lib/design-slop.mjs'
  );
  const { readConfig } = await import('../../scripts/design-slop.mjs');
  let findings;
  try {
    findings = applyConfig(
      scanSource(file, readFileSync(path, 'utf8')),
      readConfig(join(root, 'design/slop.json')),
    );
  } catch (err) {
    tell(`design:slop could not check ${file}: ${err.message}`);
    return;
  }
  if (findings.length) {
    tell(
      `design:slop on the file you just edited (information, nothing was blocked):\n${formatSlopReport(findings)}`,
    );
  }
}

// A hook that fails must not get in the way of the edit.
main().catch(() => {});
