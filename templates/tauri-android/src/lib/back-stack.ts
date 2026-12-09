/**
 * The Android back gesture, decided in one place: close the top-most open
 * thing first (a sheet, a dialog, a menu), then go back in history, and only
 * at the root leave the app (playbook PLAT-4). Pure, so it is unit-tested;
 * src/lib/native-back.ts connects it to Tauri.
 */
export type BackCloser = () => boolean;

const closers: BackCloser[] = [];

/** Register something that can be closed by "back"; return false from it when it is not open. Returns an unregister. */
export function registerBackCloser(close: BackCloser): () => void {
  closers.push(close);
  return () => {
    const at = closers.indexOf(close);
    if (at >= 0) closers.splice(at, 1);
  };
}

export type BackAction = 'closed' | 'history' | 'exit';

/** What a back press does now. `go` and `leave` are the side effects, passed in so tests can observe them. */
export function handleBack(canGoBack: boolean, go: () => void, leave: () => void): BackAction {
  // The most recently registered closer is the top-most layer.
  for (let i = closers.length - 1; i >= 0; i--) {
    if (closers[i]?.()) return 'closed';
  }
  if (canGoBack) {
    go();
    return 'history';
  }
  leave();
  return 'exit';
}
