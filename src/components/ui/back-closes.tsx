import * as React from 'react';

type Watcher = { onclose: (() => void) | null; destroy: () => void };

/**
 * On a phone, "back" means "close what is on top" (playbook PLAT-4). `CloseWatcher`
 * is the browser's way to hear that gesture without writing to the history; where it
 * is missing (Safari, Firefox) nothing changes. Only on touch screens: with a mouse,
 * Escape already closes, one layer at a time.
 *
 * Put it inside the popup, so it lives exactly as long as the popup does, and pass
 * the Close part of the same dialog.
 */
export function BackCloses({
  Close,
}: {
  Close: React.ElementType<
    React.ButtonHTMLAttributes<HTMLButtonElement> & { ref?: React.Ref<HTMLButtonElement> }
  >;
}) {
  const close = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const CloseWatcher = (globalThis as { CloseWatcher?: new () => Watcher }).CloseWatcher;
    if (!CloseWatcher || !window.matchMedia?.('(pointer: coarse)').matches) return;
    const watcher = new CloseWatcher();
    watcher.onclose = () => close.current?.click();
    return () => watcher.destroy();
  }, []);

  return <Close ref={close} hidden tabIndex={-1} aria-hidden="true" />;
}
