import * as React from 'react';

/**
 * Removing what has the focus drops it on <body>, and a keyboard user starts again
 * from the top of the page. Call the returned function before asking for the
 * removal: once the item is gone, the focus goes to the one that took its place (or
 * the one before), and with none left to `fallback`.
 *
 * `items` picks the remove buttons inside `root`, in order.
 */
export function useFocusAfterRemoval(
  root: React.RefObject<HTMLElement | null>,
  items: string,
  fallback: () => HTMLElement | null,
): (button: Element) => void {
  const pending = React.useRef<{ at: number; count: number } | null>(null);

  React.useEffect(() => {
    const was = pending.current;
    if (!was) return;
    const left = root.current?.querySelectorAll<HTMLElement>(items) ?? [];
    if (left.length >= was.count) return; // not removed (yet)
    pending.current = null;
    // Somebody who has moved on keeps the focus where they put it.
    const active = document.activeElement;
    if (active && active !== document.body && !root.current?.contains(active)) return;
    (left[Math.min(was.at, left.length - 1)] ?? fallback())?.focus();
  });

  return (button) => {
    const all = Array.from(root.current?.querySelectorAll(items) ?? []);
    pending.current = { at: all.indexOf(button), count: all.length };
  };
}
