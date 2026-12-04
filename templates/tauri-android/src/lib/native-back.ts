import { handleBack } from './back-stack';

let started = false;

/**
 * Takes over the Android back button/gesture (Tauri 2, @tauri-apps/api >= 2.9:
 * `onBackButtonPress`; unsupported platforms never call it). Call once from
 * the layout. Registering a handler replaces the default behaviour, so
 * `handleBack` decides: close the top layer, then history, then exit.
 * A no-op outside the Tauri shell (a browser, a PWA).
 */
export async function startNativeBack(): Promise<void> {
  if (started || typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) return;
  started = true;
  const { onBackButtonPress, exit } = await import('@tauri-apps/api/app');
  await onBackButtonPress(({ canGoBack }) => {
    handleBack(
      canGoBack,
      () => window.history.back(),
      () => void exit(0),
    );
  });
}
