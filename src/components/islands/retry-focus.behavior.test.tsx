// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/data-table';
import IssuesList from './IssuesList';
import DashboardIsland from './DashboardIsland';
import SettingsDemo from './SettingsDemo';

// Retrying a failed list and deleting the account removed what had the focus, and it
// fell to <body> (#532).

vi.mock('idb-keyval', () => ({ get: vi.fn(), set: vi.fn(), del: vi.fn() }));

const issue = {
  id: 1,
  number: 1,
  title: 'First issue',
  html_url: 'https://example.test/1',
  state: 'open',
  user: { login: 'ada', avatar_url: '' },
  labels: [],
  created_at: '2026-01-01',
};
const answers = { ok: false };

beforeEach(() => {
  answers.ok = false;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      answers.ok ? new Response(JSON.stringify([issue])) : new Response('', { status: 500 }),
    ),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const retryButton = () => screen.findByRole('button', { name: 'Retry' }, { timeout: 4000 });

describe.each([
  ['issues list', IssuesList, () => screen.queryByRole('link', { name: /First issue/ })],
  ['dashboard', DashboardIsland, () => screen.queryByRole('region', { name: 'Key metrics' })],
])('retrying the %s', (_name, Island, loaded) => {
  it('keeps the focus on the button while it fails, and inside the list once it works', async () => {
    const user = userEvent.setup();
    render(<Island />);
    (await retryButton()).focus();
    await user.keyboard('{Enter}');
    // Still failing: what was on screen stays, with the focus where it was.
    await waitFor(async () => expect(await retryButton()).not.toHaveAttribute('aria-busy'), {
      timeout: 4000,
    });
    expect(await retryButton()).toHaveFocus();

    answers.ok = true;
    await user.keyboard('{Enter}');
    await waitFor(() => expect(loaded()).not.toBeNull(), { timeout: 4000 });
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull());
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
    expect(document.activeElement?.contains(loaded())).toBe(true);
  }, 20000);
});

describe('retrying a server-driven table', () => {
  const columns: ColumnDef<{ name: string }, unknown>[] = [{ accessorKey: 'name', header: 'Name' }];

  it('does not drop the focus', async () => {
    let ok = false;
    const request = vi.fn(async () => {
      if (!ok) throw new Error('down');
      return { data: [{ name: 'Alice' }], total: 1 };
    });
    const user = userEvent.setup();
    render(<DataTable columns={columns} request={request} requestDebounceMs={20} />);
    (await retryButton()).focus();
    await user.keyboard('{Enter}');
    expect(await retryButton()).toHaveFocus();
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    await waitFor(async () => expect(await retryButton()).not.toHaveAttribute('aria-busy'));
    expect(await retryButton()).toHaveFocus();

    ok = true;
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull());
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
  });
});

describe('deleting the account in the settings demo', () => {
  const open = async () => {
    const user = userEvent.setup();
    render(<SettingsDemo />);
    await user.click(screen.getByRole('tab', { name: /danger zone/i }));
    screen.getByRole('button', { name: 'Delete account' }).focus();
    await user.keyboard('{Enter}');
    return user;
  };

  it('puts the focus on what says it was done', async () => {
    const user = await open();
    screen.getByRole('button', { name: /^yes, delete/i }).focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByText(/scheduled for deletion/i)).toHaveFocus());
  });

  it('gives it back to the trigger on cancel', async () => {
    const user = await open();
    screen.getByRole('button', { name: 'Cancel' }).focus();
    await user.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Delete account' })).toHaveFocus(),
    );
  });
});
