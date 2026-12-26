#!/usr/bin/env node
/**
 * The labels this repo's agents, workflows and issue forms rely on, and a check
 * that GitHub has them. A missing label fails quietly: `gh issue create --label`
 * errors out, an issue form drops it, and a rule like "strict tier needs a red
 * test" has nothing to read. src/tests/rules-enforced.test.ts keeps this list
 * complete.
 *
 *   node scripts/check-labels.mjs    exit 0: all there; 1: some missing (prints
 *                                    the commands to create them, runs none);
 *                                    2: could not ask GitHub
 */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LABELS = [
  { name: 'bug', color: 'd73a4a', description: "Something isn't working" },
  { name: 'enhancement', color: 'a2eeef', description: 'New feature or request' },
  { name: 'question', color: 'd876e3', description: 'Further information is requested' },
  { name: 'type:feat', color: 'A2EEEF', description: 'New feature' },
  { name: 'type:fix', color: 'D73A4A', description: 'Bug fix' },
  { name: 'type:chore', color: 'FBCA04', description: 'Maintenance, deps, build, or tooling' },
  { name: 'type:docs', color: '0075CA', description: 'Documentation only' },
  { name: 'phase-1', color: '1D76DB', description: 'Component foundation' },
  { name: 'phase-3', color: 'E99695', description: 'Data grids' },
  { name: 'phase-4', color: 'C2E0C6', description: 'Dashboards & charts' },
  { name: 'tdd-tier:strict', color: '0E8A16', description: 'Needs a failing test first' },
  {
    name: 'tdd-tier:smoke',
    color: 'C2E0C6',
    description: 'A source-text or render test is enough',
  },
  { name: 'tdd-tier:exempt', color: 'EDEDED', description: 'No new test required' },
  { name: 'risk:high', color: 'B60205', description: 'Needs a Stakeholder Analysis ADR' },
  { name: 'audit', color: '5319E7', description: 'Finding from an audit' },
  { name: 'deploy-failure', color: 'B60205', description: 'Opened by the deploy alert' },
  {
    name: 'ai-approved',
    color: '1D76DB',
    description: 'A maintainer lets Claude triage this issue',
  },
  {
    name: 'ci:override',
    color: 'E99695',
    description: 'Humans only: bypass the CI budget breaker',
  },
];

/** GitHub label names are case-insensitive. */
export function missingLabels(existing) {
  const have = new Set(existing.map((n) => n.toLowerCase()));
  return LABELS.filter((l) => !have.has(l.name.toLowerCase()));
}

function main() {
  let existing;
  try {
    existing = execFileSync(
      'gh',
      ['api', 'repos/{owner}/{repo}/labels?per_page=100', '--paginate', '--jq', '.[].name'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15_000 },
    )
      .split('\n')
      .filter(Boolean);
  } catch {
    console.log('GitHub labels: could not check (gh missing, signed out or offline)');
    return 2;
  }
  const missing = missingLabels(existing);
  if (missing.length === 0) {
    console.log(`GitHub labels: all ${LABELS.length} present`);
    return 0;
  }
  console.log(`GitHub labels: ${missing.length} missing. To create them:`);
  for (const l of missing) {
    console.log(`gh label create "${l.name}" --color ${l.color} --description "${l.description}"`);
  }
  return 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
