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
  return [node, setMessage];
}
