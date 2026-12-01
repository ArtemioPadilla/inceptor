// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { trackAnnouncements } from '@/tests/screen-reader';
import { Toaster, toast, toastManager } from './toast';

/**
 * Issue #375: what a screen reader hears from a toast, through the real
 * `toast()` and `<Toaster />`. An error must interrupt (assertive), once;
 * anything else is polite. Base UI announces a `priority: 'high'` toast through
 * its own visually hidden role="alert" and hides the visible copy from
 * assistive technology, so the error is not heard twice.
 */
let announcements: Awaited<ReturnType<typeof trackAnnouncements>>;
const opened: string[] = [];

beforeEach(async () => {
  announcements = await trackAnnouncements();
  render(<Toaster />);
  await announcements.settled();
});

afterEach(() => {
  announcements.stop();
  act(() => {
    for (const id of opened.splice(0)) toastManager.close(id);
  });
});

const fire = async (options: Parameters<typeof toast>[0]) => {
  act(() => {
    opened.push(toast(options));
  });
  await screen.findAllByText(String(options.title));
  return announcements.settled();
};

describe('toast() announcements', () => {
  it('announces a destructive toast once, assertively', async () => {
    const log = await fire({
      title: 'Could not save',
      description: 'Check your connection and try again.',
      data: { variant: 'destructive' },
    });
    const about = log.filter((e) => /Could not save/.test(e.text) && !e.hidden);
    expect(about.map((e) => e.politeness)).toEqual(['assertive']);
    expect(about[0]!.text).toContain('Check your connection and try again.');
    expect(announcements.problems()).toEqual([]);
  });

  it('announces a default toast once, politely', async () => {
    const log = await fire({ title: 'Saved', description: 'Your changes were saved.' });
    const about = log.filter((e) => /Saved/.test(e.text) && !e.hidden);
    expect(about.map((e) => e.politeness)).toEqual(['polite']);
    expect(announcements.problems()).toEqual([]);
  });

  it('lets an explicit priority win over the variant', async () => {
    const log = await fire({
      title: 'Draft discarded',
      priority: 'low',
      data: { variant: 'destructive' },
    });
    const about = log.filter((e) => /Draft discarded/.test(e.text) && !e.hidden);
    expect(about.map((e) => e.politeness)).toEqual(['polite']);
  });
});
