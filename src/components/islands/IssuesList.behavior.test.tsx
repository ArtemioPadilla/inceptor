// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { onlineManager } from '@tanstack/react-query';
import { get } from 'idb-keyval';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import IssuesList from './IssuesList';

// GitHub that never answers left the skeleton there for ever, and a failure took away
// the list that was already on screen (#532).

vi.mock('idb-keyval', () => ({ get: vi.fn(), set: vi.fn(), del: vi.fn() }));

const issue = (title: string) => ({
  id: 1,
  number: 1,
  title,
  html_url: 'https://example.test/1',
  state: 'open',
  user: { login: 'ada', avatar_url: '' },
  labels: [],
  created_at: '2026-01-01',
});

/** Each request waits here until the test answers it, or its time limit aborts it. */
let requests: { resolve: (r: Response) => void; reject: (e: unknown) => void }[] = [];
let limits: { ms: number; expire: () => void }[] = [];

beforeEach(() => {
  requests = [];
  limits = [];
  vi.mocked(get).mockResolvedValue(undefined);
  vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => {
    const controller = new AbortController();
    limits.push({
      ms,
      expire: () => controller.abort(new DOMException('signal timed out', 'TimeoutError')),
    });
    return controller.signal;
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((resolve, reject) => {
          requests.push({ resolve, reject });
          init?.signal?.addEventListener('abort', () => reject(init.signal!.reason));
        }),
    ),
  );
});

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const retry = () => screen.queryByRole('button', { name: 'Retry' });

describe('the issues list', () => {
  it('gives up after 15 seconds, says so and offers to try again', async () => {
    const user = userEvent.setup();
    render(<IssuesList />);
    await waitFor(() => expect(requests).toHaveLength(1));
    expect(retry()).toBeNull();
    act(() => limits[0]?.expire());
    await waitFor(() => expect(retry()).not.toBeNull());
    expect(limits[0]?.ms).toBe(15_000);
    expect(screen.getByRole('alert')).toHaveTextContent('GitHub did not answer in time');
    // A limit that was reached is the answer: no silent second wait.
    expect(requests).toHaveLength(1);

    await user.click(retry()!);
    await waitFor(() => expect(requests).toHaveLength(2));
    requests[1]!.resolve(new Response(JSON.stringify([issue('Back again')])));
    expect(await screen.findByRole('link', { name: /Back again/ })).toBeInTheDocument();
    expect(retry()).toBeNull();
  });

  it('keeps the list on screen when the request for a new one fails', async () => {
    let restore: (value: unknown) => void = () => {};
    vi.mocked(get).mockReturnValue(new Promise((resolve) => (restore = resolve)));
    render(<IssuesList />);
    await waitFor(() => expect(requests).toHaveLength(1));
    const queryKey = ['issues', 'ArtemioPadilla/inceptor', 'open'];
    await act(async () =>
      restore({
        timestamp: Date.now(),
        buster: '',
        clientState: {
          mutations: [],
          queries: [
            {
              queryKey,
              queryHash: JSON.stringify(queryKey),
              state: { data: [issue('Kept from before')], dataUpdatedAt: 1, status: 'success' },
            },
          ],
        },
      }),
    );
    expect(await screen.findByRole('link', { name: /Kept from before/ })).toBeInTheDocument();
    act(() => limits[0]?.expire());
    await waitFor(() => expect(retry()).not.toBeNull());
    expect(screen.getByRole('link', { name: /Kept from before/ })).toBeInTheDocument();
  });

  it('does not say there are no issues when nobody could ask', async () => {
    onlineManager.setOnline(false);
    vi.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'));
    render(<IssuesList />);
    await waitFor(() => expect(retry()).not.toBeNull(), { timeout: 4000 });
    expect(screen.queryByText('No open issues.')).toBeNull();
  });
});
