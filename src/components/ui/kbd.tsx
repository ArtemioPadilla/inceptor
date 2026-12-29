import * as React from 'react';

import { isApplePlatform } from '@/lib/mod-key';
import { useClientPreference } from '@/lib/use-client-preference';
import { cn } from '@/lib/utils';

/** Modifier names `keys` understands, with their Apple and other labels (Apple HIG, Keyboards). */
const MODIFIERS: Record<string, [apple: string, other: string]> = {
  mod: ['⌘', 'Ctrl'],
  shift: ['⇧', 'Shift'],
  alt: ['⌥', 'Alt'],
  ctrl: ['⌃', 'Ctrl'],
};

/**
 * The label of each key for this platform: `mod` is ⌘ on Apple platforms
 * and Ctrl elsewhere; other names pass through.
 */
export function kbdLabels(keys: readonly string[], apple: boolean): string[] {
  return keys.map((k) => {
    const m = MODIFIERS[k.toLowerCase()];
    return m ? m[apple ? 0 : 1] : k;
  });
}

type KbdProps = React.ComponentProps<'kbd'> & {
  /**
   * A shortcut as key names, e.g. `['mod', 'K']`. Renders one key per name,
   * with `mod`, `shift`, `alt` and `ctrl` labelled for the platform (⌘ on a
   * Mac, Ctrl on Windows and Linux). Without it, renders its children.
   */
  keys?: readonly string[];
};

// Kbd — renders a keyboard key hint, or a whole shortcut with `keys`.
function Kbd({ className, keys, children, ...props }: KbdProps) {
  // The server renders Apple labels (most hints in the docs were written
  // with ⌘), then the real platform's after hydration, without a mismatch.
  const apple = useClientPreference(() => isApplePlatform(), true);
  const keyClass =
    'inline-flex h-5 min-w-5 select-none items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-[0.7rem] font-medium text-muted-foreground';
  if (!keys)
    return (
      <kbd data-slot="kbd" className={cn(keyClass, className)} {...props}>
        {children}
      </kbd>
    );
  const labels = kbdLabels(keys, apple);
  return (
    <kbd
      data-slot="kbd-group"
      className={cn('inline-flex items-center gap-0.5', className)}
      {...props}
    >
      {labels.map((label, i) => (
        <kbd data-slot="kbd" key={`${keys[i]}-${i}`} className={keyClass}>
          {label}
        </kbd>
      ))}
    </kbd>
  );
}

export { Kbd };
