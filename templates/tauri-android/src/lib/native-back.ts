import { handleBack } from './back-stack';

let started = false;

/**
 * Takes over the Android back button/gesture (Tauri 2, @tauri-apps/api >= 2.12:
 * `onBackButtonPress` (2.9) and `exit` (2.12); unsupported platforms never call it). Call once from
 * the layout. Registering a handler replaces the default behaviour, so
 * `handleBack` decides: close the top layer, then history, then exit.
 * A no-op outside the Tauri shell (a browser, a PWA).
 */
export async function startNativeBack(): Promise<void> {
  if (started || typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) return;
  started = true;
  const { onBackButtonPress, exit } = await import('@tauri-apps/api/app');
  await onBackButtonPress(({ canGoBack }) => {
    try {
      handleBack(
        canGoBack,
        () => window.history.back(),
        () => void exit(0),
      );
    } catch {
      // A failing closer must not leave the back button dead.
    }
  });
}
