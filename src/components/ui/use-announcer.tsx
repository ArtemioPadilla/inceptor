import * as React from 'react';

/**
 * Says what just changed to a screen reader. Put the node in the component's own
 * tree: it is on the page before it has anything to say (which is what gets it
 * read), and it stays readable inside a dialog.
 */
export function useAnnouncer(): [React.ReactNode, (message: string) => void] {
  const [message, setMessage] = React.useState('');
  const node = (
    <span role="status" className="sr-only">
      {message}
    </span>
  );
  // A region that is given the words it already has does not change, and nothing is
  // read: the second "filter added" would be silent. A trailing space, on and off.
  const announce = React.useCallback(
    (next: string) => setMessage((last) => (last === next ? `${next}\u00a0` : next)),
    [],
  );
  return [node, announce];
}
