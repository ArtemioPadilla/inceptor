// @vitest-environment jsdom
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalSearchInner, honest } from './GlobalSearch';

/**
 * The palette never told the search what was typed, so it only ever filtered its
 * five commands and "accessibility" found nothing on the published site (#503).
 */
const found = (title: string, url = `/docs/${title}/`) => ({
  data: async () => ({ url, excerpt: `about <mark>${title}</mark>`, meta: { title } }),
});
type Found = ReturnType<typeof found>;

const search = vi.fn<(q: string) => Promise<{ results: Found[] } | null>>();
const load = vi.fn<() => Promise<{ search: typeof search }>>();
const go = vi.fn();

const open = async () => {
  const user = userEvent.setup();
  render(<GlobalSearchInner loadIndex={load} go={go} />);
  await user.click(screen.getByRole('button', { name: /^search/i }));
  const box = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Search commands' });
  return { user, box };
};
const pages = async () =>
  within(await screen.findByRole('list', { name: 'Pages' }))
    .getAllByRole('button')
    .map((b) => b.firstChild?.textContent);

beforeEach(() => {
  vi.stubEnv('DEV', false);
  load.mockReset().mockResolvedValue({ search });
  search.mockReset().mockImplementation(async (q) => ({ results: [found(`${q} guide`)] }));
  go.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('the site search', () => {
  it('finds pages by their content, whatever their title', async () => {
    search.mockResolvedValue({ results: [found('Contrast'), found('Focus')] });
    const { user, box } = await open();
    await user.type(box, 'accessibility');
    expect(await pages()).toEqual(['Contrast', 'Focus']);
    expect(search).toHaveBeenLastCalledWith('accessibility');
  });

  it('Enter opens the first page', async () => {
    const { user, box } = await open();
    await user.type(box, 'ethics');
    await pages();
    await user.keyboard('{Enter}');
    expect(go).toHaveBeenCalledWith('/docs/ethics guide/');
  });

  it('Enter pressed before the pages come opens the first one when it does', async () => {
    const { user, box } = await open();
    await user.type(box, 'ethics{Enter}');
    expect(go).not.toHaveBeenCalled();
    await waitFor(() => expect(go).toHaveBeenCalledWith('/docs/ethics guide/'));
  });

  it('that Enter is forgotten when the person goes on typing', async () => {
    const { user, box } = await open();
    await user.type(box, 'ethic{Enter}s');
    await pages();
    expect(go).not.toHaveBeenCalled();
  });

  it('a late answer to an older word is not shown', async () => {
    const answers: Record<string, (r: { results: Found[] }) => void> = {};
    search.mockImplementation((q) => new Promise((resolve) => (answers[q] = resolve)));
    const { user, box } = await open();
    await user.type(box, 'one');
    await waitFor(() => expect(answers.one).toBeDefined());
    await user.clear(box);
    await user.type(box, 'two');
    await waitFor(() => expect(answers.two).toBeDefined());
    answers.two!({ results: [found('Two')] });
    expect(await pages()).toEqual(['Two']);
    answers.one!({ results: [found('One')] });
    await new Promise((r) => setTimeout(r, 20));
    expect(await pages()).toEqual(['Two']);
  });

  it('says that it is searching, and never "No results" before it knows', async () => {
    let answer: (r: { results: Found[] }) => void = () => {};
    search.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    const { user, box } = await open();
    await user.type(box, 'zzz');
    expect(screen.getByRole('status').textContent).toMatch(/searching/i);
    await waitFor(() => expect(search).toHaveBeenCalled());
    answer({ results: [] });
    expect(await screen.findByText(/No results for “zzz”/)).toBeTruthy();
  });

  it('says when it could not search, and tries again on the next key', async () => {
    load.mockRejectedValue(new Error('offline'));
    const { user, box } = await open();
    await user.type(box, 'et');
    expect(await screen.findByText(/could not search the pages/i)).toBeTruthy();
    expect(screen.queryByText(/production/i)).toBeNull();
    load.mockResolvedValue({ search });
    await user.type(box, 'h');
    expect(await pages()).toEqual(['eth guide']);
    expect(screen.queryByText(/could not search/i)).toBeNull();
  });

  it('asks for a new index after a search fails, because the loaded one may be broken', async () => {
    const broken = vi.fn().mockRejectedValue(new Error('no wasm'));
    load.mockResolvedValueOnce({ search: broken });
    const { user, box } = await open();
    await user.type(box, 'et');
    expect(await screen.findByText(/could not search the pages/i)).toBeTruthy();
    await user.type(box, 'h');
    expect(await pages()).toEqual(['eth guide']);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('believes "nothing found" only while the index can be reached', async () => {
    const none = { search: async () => ({ results: [] }) };
    const reached = async () => new Response('{}');
    expect(await honest(none, reached).search('zzz')).toEqual({ results: [] });
    const lost = () => Promise.reject(new TypeError('Failed to fetch'));
    await expect(honest(none, lost).search('zzz')).rejects.toThrow();
    const gone = async () => new Response('', { status: 503 });
    await expect(honest(none, gone).search('zzz')).rejects.toThrow();
    // Something found needs no second look.
    const some = { search: async () => ({ results: [found('A')] }) };
    expect((await honest(some, lost).search('a'))?.results).toHaveLength(1);
  });

  it('a page whose text does not arrive is a failure, not a missing answer', async () => {
    search.mockResolvedValue({
      results: [{ data: () => Promise.reject(new Error('offline')) } as unknown as Found],
    });
    const { user, box } = await open();
    await user.type(box, 'eth');
    expect(await screen.findByText(/could not search the pages/i)).toBeTruthy();
  });

  it('opens empty the second time', async () => {
    const { user, box } = await open();
    await user.type(box, 'ethics');
    await pages();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: /^search/i }));
    const again = await screen.findByRole<HTMLInputElement>('textbox');
    expect(again.value).toBe('');
    expect(screen.queryByRole('list', { name: 'Pages' })).toBeNull();
  });
});
