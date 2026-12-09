#!/usr/bin/env node
/**
 * add-tauri-android — layers Android support onto a project that has
 * ALREADY run scripts/add-tauri.mjs (Epic 29a). Mobile targets share the
 * same src-tauri/ Cargo project desktop uses — this does not create a new
 * project, it patches tauri.conf.json's bundle.android block and adds
 * tauri:android:* npm scripts. See
 * docs/superpowers/specs/2026-08-20-tauri-mobile-android-design.md.
 *
 *   node scripts/add-tauri-android.mjs
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIN_SDK_VERSION = 24;

export function readTauriConfig(cwd) {
  const confPath = join(cwd, 'src-tauri/tauri.conf.json');
  if (!existsSync(confPath)) {
    const err = new Error(`No src-tauri/tauri.conf.json found in ${cwd}`);
    err.code = 'ENOTAURI';
    throw err;
  }
  return JSON.parse(readFileSync(confPath, 'utf8'));
}

export function patchAndroidConfig(config, minSdkVersion) {
  const next = JSON.parse(JSON.stringify(config));
  next.bundle = next.bundle || {};
  const current = next.bundle.android?.minSdkVersion;
  if (current !== undefined && current !== minSdkVersion) {
    return {
      config: next,
      warning: `bundle.android.minSdkVersion already set to ${current}, leaving as-is (wanted ${minSdkVersion})`,
    };
  }
  next.bundle.android = { ...next.bundle.android, minSdkVersion };
  return { config: next, warning: null };
}

/** The only runtime dependency of native-back.ts: `exit` (app module) exists from 2.12.0; `onBackButtonPress` from 2.9.0. */
export const BACK_API_VERSION = '^2.12.0';

/** Copies the back-button helpers into the project and adds @tauri-apps/api. */
export function addBackHandling(cwd, pkg) {
  for (const file of ['back-stack.ts', 'native-back.ts']) {
    const dest = join(cwd, 'src/lib', file);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(ROOT, 'templates/tauri-android/src/lib', file), dest);
  }
  pkg.dependencies = pkg.dependencies || {};
  const current = pkg.dependencies['@tauri-apps/api'];
  // An existing range below the minimum would resolve to a package without `exit`.
  const [maj = 0, min = 0] = (current?.match(/\d+/g) ?? []).map(Number);
  if (!current || maj < 2 || (maj === 2 && min < 12)) {
    pkg.dependencies['@tauri-apps/api'] = BACK_API_VERSION;
  }
  return pkg;
}

export function main(argv = process.argv.slice(2)) {
  const cwd = process.cwd();

  let existingConfig;
  try {
    existingConfig = readTauriConfig(cwd);
  } catch (err) {
    if (err.code === 'ENOTAURI') {
      console.error('✗ Run "npm run add-tauri" first — no src-tauri/ project found.');
      process.exit(1);
    }
    throw err;
  }

  // Preflight: package.json must exist and be valid JSON BEFORE we write
  // anything to disk — mirrors add-tauri.mjs's own preflight (see its
  // comment around the existsSync(pkgPath) check). Without this, a missing
  // or unparseable package.json would throw only after tauri.conf.json had
  // already been patched, leaving the project half-mutated.
  const pkgPath = join(cwd, 'package.json');
  if (!existsSync(pkgPath)) {
    console.error(
      `✗ No se encontró ${pkgPath}. Ejecuta este script desde la raíz de un proyecto Node.`,
    );
    process.exit(1);
  }
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  } catch (err) {
    console.error(`✗ ${pkgPath} no es JSON válido: ${err.message}`);
    process.exit(1);
  }

  const { config, warning } = patchAndroidConfig(existingConfig, MIN_SDK_VERSION);
  if (warning) console.warn(`⚠ ${warning}`);
  writeFileSync(join(cwd, 'src-tauri/tauri.conf.json'), JSON.stringify(config, null, 2) + '\n');

  pkg.scripts = pkg.scripts || {};
  const wantedScripts = {
    'tauri:android:init': 'tauri android init',
    'tauri:android:dev': 'tauri android dev',
    'tauri:android:build': 'tauri android build --aab',
    // APK path (installable without Google Play). The release APK comes
    // out UNSIGNED (app-universal-release-unsigned.apk) and must be
    // apksigner-signed before a device will install it; the debug APK is
    // signed with the Android debug key, so it is directly installable
    // for testing. See docs/runbooks/tauri-android.md → "Installable APK
    // without Google Play".
    'tauri:android:apk': 'tauri android build --apk',
    'tauri:android:apk:debug': 'tauri android build --apk --debug',
  };
  for (const [key, value] of Object.entries(wantedScripts)) {
    if (Object.hasOwn(pkg.scripts, key) && pkg.scripts[key] !== value) {
      console.warn(
        `⚠ script "${key}" already set to "${pkg.scripts[key]}", leaving as-is (wanted "${value}")`,
      );
    } else {
      pkg.scripts[key] = value;
    }
  }
  addBackHandling(cwd, pkg);
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

  const runbookSrc = join(ROOT, 'docs/runbooks/tauri-android.md');
  const runbookDestDir = join(cwd, 'docs/runbooks');
  mkdirSync(runbookDestDir, { recursive: true });
  writeFileSync(join(runbookDestDir, 'tauri-android.md'), readFileSync(runbookSrc, 'utf8'));

  console.log(
    '✓ Android support added. Next: npm install, then see docs/runbooks/tauri-android.md.',
  );
  console.log(
    '  Back gesture: call startNativeBack() from src/lib/native-back.ts in your layout, and registerBackCloser() in each sheet or dialog.',
  );
  console.log(`  App identifier (locked in at first Play Console upload): ${config.identifier}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
