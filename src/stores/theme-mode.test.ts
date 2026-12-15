// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { $theme, $themeMode, cycleThemeMode, nextThemeMode, setThemeMode } from './theme';

/**
 * Three-way appearance (#427, Apple HIG Dark Mode): follow the system by
 * default and live, or pin light or dark. No stored key means "system", so
 * the zero-flash script in BaseLayout reads the same storage as before.
 */
let systemDark = false;
const listeners = new Set<() => void>();

function flipSystem(dark: boolean) {
  systemDark = dark;
  for (const l of listeners) l();
}

// Nano Stores keeps a store mounted for a moment after its last listener
// leaves, so the system listener is registered once for the whole file.
vi.stubGlobal('matchMedia', (query: string) => ({
  get matches() {
    return query.includes('dark') && systemDark;
  },
  media: query,
  addEventListener: (_: string, fn: () => void) => listeners.add(fn),
  removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
}));

describe('theme mode', () => {
  let unsubscribe: () => void;
  beforeEach(() => {
    systemDark = false;
    document.documentElement.classList.remove('dark');
    localStorage.clear();
    // Subscribing to the mode mounts the theme (stored choice, system listener).
    unsubscribe = $themeMode.subscribe(() => {});
    setThemeMode('system');
  });
  afterEach(() => {
    unsubscribe();
  });

  it('starts in system mode when nothing is stored', () => {
    expect($themeMode.get()).toBe('system');
    expect(localStorage.getItem('theme')).toBeNull();
  });

  it('system mode follows the system appearance while the page is open', () => {
    setThemeMode('system');
    flipSystem(true);
    expect($theme.get()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    flipSystem(false);
    expect($theme.get()).toBe('light');
  });

  it('a pinned mode is stored and ignores the system', () => {
    setThemeMode('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    flipSystem(false);
    expect($theme.get()).toBe('dark');
    setThemeMode('light');
    flipSystem(true);
    expect($theme.get()).toBe('light');
  });

  it('going back to system clears the stored choice and takes the system theme', () => {
    setThemeMode('light');
    flipSystem(true);
    setThemeMode('system');
    expect(localStorage.getItem('theme')).toBeNull();
    expect($theme.get()).toBe('dark');
  });

  it('the switcher steps system → light → dark → system', () => {
    expect(nextThemeMode('system')).toBe('light');
    expect(nextThemeMode('light')).toBe('dark');
    expect(nextThemeMode('dark')).toBe('system');
    setThemeMode('system');
    cycleThemeMode();
    expect($themeMode.get()).toBe('light');
    cycleThemeMode();
    expect($themeMode.get()).toBe('dark');
    cycleThemeMode();
    expect($themeMode.get()).toBe('system');
  });
});
