import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  OVERLAY_PERMISSION,
  addCapabilityPermission,
  main as addTauri,
  patchWindowChrome,
} from '../../scripts/add-tauri.mjs';
import { BACK_API_VERSION, addBackHandling } from '../../scripts/add-tauri-android.mjs';
import { handleBack, registerBackCloser } from '../../templates/tauri-android/src/lib/back-stack';

/**
 * Playbook PLAT-4 and PLAT-8: the Android back gesture closes the top layer
 * before it navigates, and a packaged desktop window can draw its own title
 * bar on macOS. Option names were checked against Tauri's own config.schema.json
 * and @tauri-apps/api 2.13 (not against the research notes).
 */
const base = {
  productName: 'X',
  app: { windows: [{ title: 'X', width: 1024, height: 768 }] },
};

describe('desktop window chrome', () => {
  it('native leaves the config untouched', () => {
    expect(patchWindowChrome(base, 'native')).toEqual(base);
  });

  it('overlay draws the title bar on macOS: Overlay style, hidden title, traffic lights placed', () => {
    const win = patchWindowChrome(base, 'overlay').app.windows[0];
    expect(win).toMatchObject({
      titleBarStyle: 'Overlay',
      hiddenTitle: true,
      trafficLightPosition: { x: 16, y: 18 },
      title: 'X',
    });
    expect(base.app.windows[0]).not.toHaveProperty('titleBarStyle'); // input not mutated
  });

  it('the drag region needs its own permission, added once', () => {
    const cap = { permissions: ['core:default'] };
    const once = addCapabilityPermission(cap, OVERLAY_PERMISSION);
    expect(once.permissions).toEqual(['core:default', 'core:window:allow-start-dragging']);
    expect(addCapabilityPermission(once, OVERLAY_PERMISSION).permissions).toHaveLength(2);
  });

  describe('add-tauri --chrome', () => {
    let dir: string;
    const cwd = process.cwd();
    afterEach(() => {
      process.chdir(cwd);
      if (dir) rmSync(dir, { recursive: true, force: true });
      vi.restoreAllMocks();
    });
    const run = (extra: string[]) => {
      dir = mkdtempSync(join(tmpdir(), 'tauri-chrome-'));
      writeFileSync(join(dir, 'package.json'), '{"name":"p"}');
      process.chdir(dir);
      vi.spyOn(console, 'log').mockImplementation(() => {});
      addTauri(['--name', 'My App', '--identifier', 'com.example.myapp', ...extra]);
      return (rel: string) => JSON.parse(readFileSync(join(dir, rel), 'utf8'));
    };

    it('overlay patches the window and the capability on disk', () => {
      const read = run(['--chrome', 'overlay']);
      expect(read('src-tauri/tauri.conf.json').app.windows[0].titleBarStyle).toBe('Overlay');
      expect(read('src-tauri/capabilities/default.json').permissions).toContain(OVERLAY_PERMISSION);
    });

    it('the default stays the system title bar', () => {
      const read = run([]);
      expect(read('src-tauri/tauri.conf.json').app.windows[0]).not.toHaveProperty('titleBarStyle');
      expect(read('src-tauri/capabilities/default.json').permissions).toEqual(['core:default']);
    });
  });
});

describe('Android back gesture', () => {
  const noop = () => {};
  const unregister: (() => void)[] = [];
  afterEach(() => unregister.splice(0).forEach((u) => u()));

  it('closes the top-most layer first, one press at a time', () => {
    const closed: string[] = [];
    let sheet = true;
    let menu = true;
    unregister.push(
      registerBackCloser(() => (sheet ? ((sheet = false), closed.push('sheet'), true) : false)),
      registerBackCloser(() => (menu ? ((menu = false), closed.push('menu'), true) : false)),
    );
    const go = vi.fn();
    const leave = vi.fn();
    expect(handleBack(true, go, leave)).toBe('closed'); // the later one (menu) first
    expect(handleBack(true, go, leave)).toBe('closed');
    expect(closed).toEqual(['menu', 'sheet']);
    expect(go).not.toHaveBeenCalled();
    expect(leave).not.toHaveBeenCalled();
  });

  it('then goes back in history, and only at the root leaves the app', () => {
    const go = vi.fn();
    const leave = vi.fn();
    expect(handleBack(true, go, leave)).toBe('history');
    expect(go).toHaveBeenCalledOnce();
    expect(handleBack(false, go, leave)).toBe('exit');
    expect(leave).toHaveBeenCalledOnce();
  });

  it('an unregistered closer is no longer asked', () => {
    const ask = vi.fn(() => true);
    const off = registerBackCloser(ask);
    off();
    expect(handleBack(false, noop, noop)).toBe('exit');
    expect(ask).not.toHaveBeenCalled();
  });

  it('add-tauri-android copies the helpers and adds @tauri-apps/api >= 2.12 once', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tauri-back-'));
    try {
      const pkg = addBackHandling(dir, { name: 'p' });
      expect(pkg.dependencies['@tauri-apps/api']).toBe(BACK_API_VERSION);
      expect(BACK_API_VERSION).toBe('^2.12.0');
      for (const f of ['back-stack.ts', 'native-back.ts']) {
        expect(existsSync(join(dir, 'src/lib', f)), f).toBe(true);
      }
      const keep = addBackHandling(dir, { dependencies: { '@tauri-apps/api': '^2.13.0' } });
      expect(keep.dependencies['@tauri-apps/api']).toBe('^2.13.0');
      const native = readFileSync(join(dir, 'src/lib/native-back.ts'), 'utf8');
      expect(native).toMatch(/onBackButtonPress/);
      expect(native).toMatch(/'__TAURI_INTERNALS__' in window/); // a no-op in a browser or PWA
      // A range below 2.12 has no `exit`: it is raised, not kept.
      const low = addBackHandling(dir, { dependencies: { '@tauri-apps/api': '^2.9.0' } });
      expect(low.dependencies['@tauri-apps/api']).toBe(BACK_API_VERSION);
      expect(native).toMatch(/try \{/); // a failing closer must not kill the back button
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
