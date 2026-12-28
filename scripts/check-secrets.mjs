#!/usr/bin/env node
/**
 * Stops keys, certificates and tokens before they reach the history (#465).
 * Once a secret is pushed, deleting the line does not take it back: it has to
 * be revoked. No dependencies.
 *
 *   node scripts/check-secrets.mjs         what is staged (the pre-commit hook)
 *   node scripts/check-secrets.mjs --all   every tracked file (npm run check, CI)
 *
 * It knows files by name and the formats below, not every secret: a password
 * someone made up looks like any other word. It never prints what it found.
 *
 * A false positive goes in .secrets-allow.json, where a review sees it:
 *   [{ "path": "src/x.ts", "rule": "Google API key", "reason": "public by design" }]
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ALLOW_FILE = '.secrets-allow.json';
const KEY_FILE =
  /\.(pem|key|p8|p12|pfx|cer|crt|der|jks|keystore|ppk)$|^id_(rsa|dsa|ecdsa|ed25519)$|^kaggle\.json$/i;
const ENV_FILE = /^\.env(\.|$)/;
const ENV_SAMPLE = /\.(example|sample|template)$/;

const RULES = [
  ['private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  ['AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['GitHub token', /\bgh[opsur]_[A-Za-z0-9]{36,}/],
  ['GitHub fine-grained token', /\bgithub_pat_[A-Za-z0-9_]{50,}/],
  ['GitLab token', /\bglpat-[\w-]{20,}/],
  ['Anthropic key', /\bsk-ant-[\w-]{40,}/],
  ['OpenAI key', /\bsk-(?!ant-)(?:proj-|svcacct-)?[\w-]{40,}/],
  ['Google API key', /\bAIza[\w-]{35}/],
  ['Slack token', /\bxox[abeoprs]-[\w-]{20,}/],
  ['Slack webhook', /hooks\.slack\.com\/services\/T\w+\/B\w+\/\w{20,}/],
  ['Stripe live key', /\b[sr]k_live_[A-Za-z0-9]{20,}/],
  ['npm token', /\bnpm_[A-Za-z0-9]{36}/],
  ['Hugging Face token', /\bhf_[A-Za-z0-9]{34}/],
  ['Supabase service key', /\bsb_secret_[\w-]{20,}/],
  ['Kaggle key', /"key"\s*:\s*"[0-9a-f]{32}"/],
];
const JWT = /\beyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g;

/** `ghp_xxxxxxxx…` in a guide is a placeholder, not a token. */
const isPlaceholder = (match) => new Set(match.slice(-20)).size < 6;

/** A Supabase anon key is public by design; the service key bypasses every rule. */
function hasServiceRole(line) {
  return [...line.matchAll(JWT)].some(([, payload]) => {
    try {
      return JSON.parse(Buffer.from(payload, 'base64url').toString()).role === 'service_role';
    } catch {
      return false;
    }
  });
}

/** Everything suspicious in one file: `{ path, line, rule }`, never the value. */
export function scan(path, text) {
  const name = basename(path);
  if (KEY_FILE.test(name)) return [{ path, line: 1, rule: 'key or certificate file' }];
  if (ENV_FILE.test(name) && !ENV_SAMPLE.test(name)) return [{ path, line: 1, rule: '.env file' }];
  if (text.includes('\u0000')) return [];
  const found = [];
  text.split('\n').forEach((content, i) => {
    for (const [rule, re] of RULES) {
      const match = content.match(re)?.[0];
      if (match && (rule === 'private key' || !isPlaceholder(match)))
        found.push({ path, line: i + 1, rule });
    }
    if (hasServiceRole(content)) found.push({ path, line: i + 1, rule: 'Supabase service key' });
  });
  return found;
}

const git = (args, input) =>
  execFileSync('git', args, { input, maxBuffer: 2 ** 30, stdio: ['pipe', 'pipe', 'inherit'] });
const names = (buffer) => buffer.toString().split('\u0000').filter(Boolean);

/** `[path, text]` of files as the index holds them: what a commit would store. */
function* indexed(only) {
  const files = names(git(['ls-files', '-s', '-z']))
    .map((entry) => entry.match(/^(\d+) (\w+) \d\t([\s\S]+)$/))
    // Regular files only: a link or a submodule holds no text of its own.
    .filter((m) => m?.[1].startsWith('100') && (!only || only.has(m[3])));
  for (let i = 0; i < files.length; i += 200) {
    const batch = files.slice(i, i + 200);
    const out = git(['cat-file', '--batch'], batch.map((m) => m[2]).join('\n') + '\n');
    let at = 0;
    for (const [, , , path] of batch) {
      const eol = out.indexOf(10, at);
      const size = Number(out.toString('utf8', at, eol).split(' ')[2]);
      yield [path, out.toString('utf8', eol + 1, eol + 1 + size)];
      at = eol + 1 + size + 1;
    }
  }
}

function readAllowed() {
  if (!existsSync(ALLOW_FILE)) return [];
  const list = JSON.parse(readFileSync(ALLOW_FILE, 'utf8'));
  for (const e of list)
    if (!e.path || !e.rule || !e.reason?.trim())
      throw new Error(`${ALLOW_FILE}: each entry needs a path, a rule and a reason`);
  return list;
}

function main(all) {
  if (!existsSync('.git')) {
    console.log('Secrets: not a git repository, nothing to check');
    return 0;
  }
  const allowed = readAllowed();
  const used = new Set();
  const isAllowed = (hit) => {
    const entry = allowed.find((e) => e.path === hit.path && e.rule === hit.rule);
    if (entry) used.add(entry);
    return Boolean(entry);
  };
  const staged = ['diff', '--cached', '--name-only', '--no-renames', '--diff-filter=ACMT', '-z'];
  const only = all ? null : new Set(names(git(staged)));

  const hits = [];
  for (const [path, text] of indexed(only))
    hits.push(...scan(path, text).filter((hit) => !isAllowed(hit)));

  if (hits.length > 0) {
    console.error(
      `\nPossible secret${hits.length > 1 ? 's' : ''}${all ? '' : ': nothing was committed'}\n`,
    );
    for (const h of hits) console.error(`  ${h.path}:${h.line}  ${h.rule}`);
    console.error(`
  1. Take it out of the file and put it in .env, which git ignores.
  2. If it was ever pushed, revoke it: deleting the line does not take it back.
  3. If it is not a secret, add it to ${ALLOW_FILE} with its path, rule and reason.
`);
    return 1;
  }
  const stale = all ? allowed.filter((e) => !used.has(e)) : [];
  for (const e of stale)
    console.error(`${ALLOW_FILE}: nothing needs "${e.rule}" in ${e.path} any more, delete it`);
  if (stale.length > 0) return 1;
  if (all) console.log('Secrets: none found in tracked files');
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.includes('--all'));
  } catch (err) {
    // A check that breaks must not read as a pass.
    console.error(`Secrets: could not check. ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  }
}
