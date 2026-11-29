// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Alert, AlertTitle, AlertDescription } from './alert';
import { trackAnnouncements } from '@/tests/screen-reader';

describe('AlertTitle', () => {
  // Regression: AlertTitle used to hardcode <h5>, which produced a
  // Lighthouse/axe heading-order violation on every page that renders an
  // Alert without an intervening <h4> (e.g. /gallery/, whose own hierarchy
  // only reaches <h3> before an Alert demo instance). CardTitle already
  // avoids this by rendering a plain, unlevelled <div> — AlertTitle now
  // matches that convention since its heading level is a consumer concern,
  // not something this reusable primitive should assert.
  it('renders as a non-heading element', () => {
    render(
      <Alert>
        <AlertTitle>Something went wrong</AlertTitle>
        <AlertDescription>Check your connection and try again.</AlertDescription>
      </Alert>,
    );
    const title = screen.getByText('Something went wrong');
    expect(title.tagName).toBe('DIV');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});

describe('Alert live-region role (#353)', () => {
  // role="alert" is assertive: it interrupts whatever a screen reader is
  // saying. Only an error may do that; an informational or success banner is
  // a polite status. The screen-reader smoke flagged "Heads up" and "Saved"
  // banners interrupting on /gallery/.
  it('is an assertive alert for the destructive variant', () => {
    render(<Alert variant="destructive">Could not save.</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save.');
  });

  it.each(['default', 'success'] as const)('is a polite status for the %s variant', (variant) => {
    render(<Alert variant={variant}>Your changes were saved.</Alert>);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Your changes were saved.');
  });

  it('lets a caller override the role', () => {
    render(
      <Alert variant="success" role="alert">
        Session expired.
      </Alert>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('announces a success banner politely, once', async () => {
    const announcements = await trackAnnouncements();
    try {
      render(<div id="host" />);
      await announcements.settled();
      render(<Alert variant="success">Saved. Your changes were saved successfully.</Alert>);
      const log = await announcements.settled();
      expect(log.map((e) => e.politeness)).toEqual(['polite']);
      expect(announcements.problems()).toEqual([]);
    } finally {
      announcements.stop();
    }
  });
});
