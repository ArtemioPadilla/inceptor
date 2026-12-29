import * as React from 'react';
import { useFocusAfterRemoval } from '@/components/ui/use-focus-after-removal';

/**
 * Retry without losing the place. A new request clears the error of a query that has no
 * data, which would swap the Retry button for a skeleton and drop the focus on <body>.
 * This keeps the failure on screen, with its button `pending`, until the answer comes;
 * if it worked, the focus goes to `root` (give it `tabIndex={-1}`).
 *
 * The Retry button carries `data-retry`.
 */
export function useRetry(error: Error | null, refetch: () => Promise<unknown>) {
  const root = React.useRef<HTMLDivElement>(null);
  const [held, setHeld] = React.useState<Error | null>(null);
  const removing = useFocusAfterRemoval(root, '[data-retry]', () => root.current);

  return {
    root,
    failed: error ?? held,
    pending: held !== null,
    retry(button: Element) {
      removing(button);
      setHeld(error);
      void refetch().finally(() => setHeld(null));
    },
  };
}
