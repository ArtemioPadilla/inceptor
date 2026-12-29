#!/usr/bin/env node
/**
 * Print one rule of the UX playbook by its ID, so nobody has to read the
 * whole file for it:
 *
 *   npm run design:rule -- SLOP-2 [A11Y-2 …]
 *
 * Exit 1: unknown ID. Exit 2: no ID, or no playbook.
 */
import { readFileSync } from 'node:fs';

const PLAYBOOK = 'docs/design/ux-ui-playbook.md';

const ids = process.argv.slice(2).map((id) => id.toUpperCase());
if (!ids.length) {
  console.error('Usage: npm run design:rule -- <ID> [ID…], e.g. SLOP-2');
  process.exit(2);
}
let text;
try {
  text = readFileSync(PLAYBOOK, 'utf8');
} catch (err) {
  console.error(`✗ design:rule: cannot read ${PLAYBOOK} (${err.code})`);
  process.exit(2);
}

// A rule runs from its heading to the next heading of any level.
const rules = new Map(
  text
    .split(/^(?=#{1,3} )/m)
    .map((block) => [/^### ([A-Z0-9]+-\d+) · /.exec(block)?.[1], block.trimEnd()])
    .filter(([id]) => id),
);

for (const id of ids) {
  const rule = rules.get(id);
  if (rule) console.log(`${rule}\n`);
  else {
    const family = id.replace(/-?\d*$/, '');
    const near = [...rules.keys()].filter((key) => key.startsWith(`${family}-`));
    const families = [...new Set([...rules.keys()].map((key) => key.replace(/-\d+$/, '')))];
    console.error(
      `✗ design:rule: no rule ${id}. ${near.length ? `In ${family}: ${near.join(', ')}` : `Families: ${families.join(', ')}`}.`,
    );
    process.exitCode = 1;
  }
}
