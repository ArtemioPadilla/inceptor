import { atom, onMount } from 'nanostores';

export type Theme = 'light' | 'dark';
/** What the person chose: follow the system (the default), or pin light or dark. */
export type ThemeMode = 'system' | Theme;
export const THEME_MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

/**
 * Cross-island theme store. The inline <script is:inline> in BaseLayout.astro
 * is what applies the .dark class before first paint (zero-flash); this store
 * is the post-hydration source of truth that any island can read or write.
 *
 * Lifecycle:
 *   1. Page loads → inline script reads localStorage.theme (or system pref) and
 *      adds .dark to <html> before paint.
 *   2. Islands hydrate → onMount initializes $theme from the actual <html>
 *      class state (which the inline script already set).
 *   3. Subsequent reads/writes go through this store; it keeps <html> class
 *      and localStorage in sync automatically.
 *   4. With no stored choice the page follows the system appearance, live
 *      (Apple HIG, Dark Mode: people switch Auto while the app runs). Picking
 *      the theme the system already shows returns to following it, so a click
 *      never pins the page against the system for good.
 */
export const $theme = atom<Theme>('light');

/** The chosen mode (Apple HIG, Dark Mode: follow the system unless asked not to). */
export const $themeMode = atom<ThemeMode>('system');

/** The stored choice, or `system` when there is none (or storage is blocked). */
function storedMode(): ThemeMode {
  try {
    const v = localStorage.getItem('theme');
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch (_) {
    return 'system';
  }
}

/** The system appearance, or light where it cannot be read (tests, old browsers). */
function systemTheme(): Theme {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/** True while no explicit choice is stored: the page follows the system. */
let followSystem = true;

if (typeof document !== 'undefined') {
  onMount($theme, () => {
    // Initialize from the .dark class the inline head script already applied,
    // so the store's initial value matches what the user actually sees.
    $theme.set(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    $themeMode.set(storedMode());
    followSystem = $themeMode.get() === 'system';

    // The browser toolbar (theme-color with data-light / data-dark) follows
    // the theme. The server renders the light colour, so set it now too: a
    // page that opens in dark would otherwise keep a light toolbar until the
    // theme changed (#388).
    const paintBar = (t: Theme) => {
      const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"][data-dark]');
      if (bar) bar.content = bar.dataset[t] ?? bar.content;
    };
    paintBar($theme.get());

    // Keep <html> class and localStorage in sync whenever the store changes.
    const unsub = $theme.listen((next) => {
      const root = document.documentElement;
      if (next === 'dark') root.classList.add('dark');
      else root.classList.remove('dark');
      paintBar(next);
      try {
        if (followSystem) localStorage.removeItem('theme');
        else localStorage.setItem('theme', next);
      } catch (_) {
        // localStorage unavailable (Safari private mode, etc.) — still toggle
        // the class so the UI responds; persistence just won't survive reload.
      }
    });

    // Cross-tab sync: if the user toggles theme in another tab, mirror it here.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'theme') return;
      if (e.newValue === 'dark' || e.newValue === 'light') {
        followSystem = false;
        $themeMode.set(e.newValue);
        $theme.set(e.newValue);
      } else if (e.newValue === null) {
        followSystem = true;
        $themeMode.set('system');
        $theme.set(systemTheme());
      }
    };
    window.addEventListener('storage', onStorage);

    // Follow the system appearance live while no explicit choice is stored.
    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
    const onSystem = () => {
      if (followSystem) $theme.set(systemTheme());
    };
    mq?.addEventListener('change', onSystem);

    return () => {
      unsub();
      window.removeEventListener('storage', onStorage);
      mq?.removeEventListener('change', onSystem);
    };
  });
}

// Reading the mode needs the theme's initialisation (stored choice, system
// listener): subscribing to the mode mounts the theme.
if (typeof document !== 'undefined') {
  onMount($themeMode, () => $theme.subscribe(() => {}));
}

/**
 * Choose a mode: `system` follows the system appearance live; `light` and
 * `dark` pin it. Stored as before (no key means system), so the zero-flash
 * script in BaseLayout reads it unchanged.
 */
export function setThemeMode(mode: ThemeMode): void {
  followSystem = mode === 'system';
  $themeMode.set(mode);
  try {
    if (followSystem) localStorage.removeItem('theme');
    else localStorage.setItem('theme', mode);
  } catch (_) {
    // Storage blocked: the choice holds for this page only.
  }
  $theme.set(mode === 'system' ? systemTheme() : mode);
}

/** The next mode in the switcher's order: system → light → dark → system. */
export function nextThemeMode(mode: ThemeMode): ThemeMode {
  return THEME_MODES[(THEME_MODES.indexOf(mode) + 1) % THEME_MODES.length]!;
}

/** Step the switcher to its next mode. */
export function cycleThemeMode(): void {
  setThemeMode(nextThemeMode($themeMode.get()));
}

/**
 * Flip the current theme. Safe to call from any island or Astro script.
 * Landing on the system's own appearance goes back to following the system.
 */
export function toggleTheme(): void {
  const next: Theme = $theme.get() === 'dark' ? 'light' : 'dark';
  setThemeMode(next === systemTheme() ? 'system' : next);
}
