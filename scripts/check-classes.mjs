#!/usr/bin/env node
/**
 * check-classes: fail on a class name that produces no CSS. Run after the
 * build (`npm run check` does): it compares the classes written in src/ with
 * the selectors in dist/.
 *
 * A class that is meant to have no CSS (a hook for a script or a test) is
 * allowed in unresolved-classes.json, each with its reason:
 *   { "allow": { "my-hook": "read by the runtime pass of design:review" } }
 *
 * Exit 1: unresolved classes. Exit 2: no build, or a bad allow file.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { classTokens, cssClasses } from './lib/unresolved-classes.mjs';

const ALLOW_FILE = 'unresolved-classes.json';
const SOURCE = /\.(astro|tsx|jsx|ts|md|mdx)$/;
const SKIPPED = /(?:^|\/)(?:tests|__tests__)\/|\.(?:test|spec)\.[jt]sx?$|\.d\.ts$/;
/** Tailwind's markers: they only get a selector when a variant uses them. */
const MARKER = /^(?:group|peer)(?:\/[\w-]+)?$/;
/** The design DNA styles this hook only when its depth floats the header. */
const DNA_HOOKS = new Set(['glass-bar']);

function fail(message) {
  console.error(`✗ check:classes: ${message}`);
  process.exit(2);
}

const files = (dir, pattern) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile() && pattern.test(e.name))
        .map((e) => join(e.parentPath, e.name))
        .sort()
    : [];

function readAllowed() {
  if (!existsSync(ALLOW_FILE)) return {};
  let allow;
  try {
    ({ allow = {} } = JSON.parse(readFileSync(ALLOW_FILE, 'utf8')));
  } catch (err) {
    fail(`${ALLOW_FILE} is not valid JSON (${err.message})`);
  }
  for (const [name, reason] of Object.entries(allow)) {
    if (typeof reason !== 'string' || !reason.trim())
      fail(`${ALLOW_FILE}: "${name}" needs a reason`);
  }
  return allow;
}

/** Selectors of every stylesheet in the build, linked or inlined in the HTML. */
function builtClasses() {
  const css = files('dist', /\.css$/).map((f) => readFileSync(f, 'utf8'));
  for (const f of files('dist', /\.html$/)) {
    for (const m of readFileSync(f, 'utf8').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g))
      css.push(m[1]);
  }
  if (!css.length) fail('no CSS in dist/. Run npm run build first.');
  return cssClasses(css.join('\n'));
}

const allowed = readAllowed();
const built = builtClasses();
const used = new Set();
const unresolved = [];
for (const file of files('src', SOURCE)) {
  const rel = file.replaceAll('\\', '/');
  if (SKIPPED.test(rel)) continue;
  const text = readFileSync(file, 'utf8');
  // A component no page uses still ships its own <style> when one does.
  const own = cssClasses(
    [...text.matchAll(/^<style\b[^>]*>([\s\S]*?)<\/style>/gm)].map((m) => m[1]).join('\n'),
  );
  for (const { name, line } of classTokens(rel, text)) {
    if (built.has(name) || own.has(name) || MARKER.test(name) || DNA_HOOKS.has(name)) continue;
    if (Object.hasOwn(allowed, name)) used.add(name);
    else unresolved.push(`  ${rel}:${line}  ${name}`);
  }
}

for (const name of Object.keys(allowed)) {
  if (!used.has(name))
    console.log(`check:classes: "${name}" no longer needs its entry in ${ALLOW_FILE}`);
}
if (unresolved.length) {
  console.error(
    `✗ check:classes: ${unresolved.length} class name(s) produce no CSS:\n${unresolved.join('\n')}\n` +
      `Fix or remove the class, or allow it with a reason in ${ALLOW_FILE}.`,
  );
  process.exit(1);
}
console.log('✓ check:classes: every class written in src/ has CSS');
