// @vitest-environment jsdom
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CommandPalette } from './command-palette';

/** Playbook SRCH-1: the palette is useful before the first keystroke. */
const items = [
  'Go to dashboard',
  'New project',
  'Invite teammate',
  'Open settings',
  'Sign out',
].map((label) => ({
  label,
  onSelect: vi.fn(),
}));
const setup = (props = {}) =>
  render(<CommandPalette items={items} open onOpenChange={() => {}} shortcut={false} {...props} />);

afterEach(() => {
  localStorage.clear();
  for (const item of items) item.onSelect.mockClear();
});

describe('CommandPalette before typing', () => {
  it('shows suggested items first, then the rest', () => {
    setup({ suggested: ['New project', 'Open settings'] });
    const suggested = screen.getByRole('list', { name: 'Suggested' });
    expect(
      within(suggested)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['New project', 'Open settings']);
    const rest = screen.getByRole('list', { name: 'Commands' });
    expect(within(rest).queryByText('New project')).toBeNull();
    expect(within(rest).getByText('Sign out')).toBeTruthy();
  });

  it('remembers what was run and shows it as Recent next time (persisted with recentKey)', async () => {
    const user = userEvent.setup();
    const { unmount } = setup({ recentKey: 'cmd-test' });
    await user.click(screen.getByRole('button', { name: 'Invite teammate' }));
    expect(JSON.parse(localStorage.getItem('cmd-test')!)).toEqual(['Invite teammate']);
    unmount();
    setup({ recentKey: 'cmd-test', suggested: ['Invite teammate', 'Sign out'] });
    const recent = await screen.findByRole('list', { name: 'Recent' });
    expect(within(recent).getByText('Invite teammate')).toBeTruthy();
    // A recent is not repeated under Suggested.
    expect(
      within(screen.getByRole('list', { name: 'Suggested' })).queryByText('Invite teammate'),
    ).toBeNull();
  });

  it('ignores corrupt storage', () => {
    localStorage.setItem('cmd-test', '{not json');
    setup({ recentKey: 'cmd-test' });
    expect(screen.queryByRole('list', { name: 'Recent' })).toBeNull();
  });
});

describe('CommandPalette while typing', () => {
  it('filters, and with no match says how to recover', async () => {
    const user = userEvent.setup();
    setup();
    const box = screen.getByRole('textbox', { name: 'Search commands' });
    await user.type(box, 'zzz');
    expect(screen.getByRole('status').textContent).toMatch(/No results for “zzz”/);
    await user.click(screen.getByRole('button', { name: /clear the search/i }));
    expect((box as HTMLInputElement).value).toBe('');
    expect(screen.getByText('Sign out')).toBeTruthy();
  });

  it('arrow keys move between the box and the results', async () => {
    const user = userEvent.setup();
    setup();
    const box = screen.getByRole('textbox', { name: 'Search commands' });
    await waitFor(() => expect(document.activeElement).toBe(box));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Go to dashboard');
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('New project');
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(document.activeElement).toBe(box);
  });
});

describe('CommandPalette with results found elsewhere', () => {
  const box = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Search commands' });
  const page = (label: string) => ({ label, onSelect: vi.fn() });

  it('says what is typed, and shows the results as they come, without filtering them', async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    setup({ onQueryChange, results: [page('Contrast and focus')] });
    await user.type(box(), 'a11y');
    expect(onQueryChange).toHaveBeenLastCalledWith('a11y');
    const pages = screen.getByRole('list', { name: 'Pages' });
    expect(within(pages).getByText('Contrast and focus')).toBeTruthy();
    expect(screen.queryByText(/No results/)).toBeNull();
  });

  it('shows two pages with the same title', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    setup({
      results: [
        { ...page('Table'), id: '/gallery/table/' },
        { ...page('Table'), id: '/docs/table/' },
      ],
    });
    await user.type(box(), 'tab');
    expect(screen.getAllByRole('button', { name: 'Table' })).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it('a note takes the place of "No results": the search has not ended, or failed', async () => {
    const user = userEvent.setup();
    setup({ results: [], note: 'Searching the pages…' });
    await user.type(box(), 'zzz');
    expect(screen.getByRole('status').textContent).toBe('Searching the pages…');
  });

  it('Enter opens the first result, and nothing when the box is empty', async () => {
    const user = userEvent.setup();
    const result = page('Contrast and focus');
    setup({ results: [result] });
    box().focus();
    await user.keyboard('{Enter}');
    for (const item of items) expect(item.onSelect).not.toHaveBeenCalled();
    await user.type(box(), 'zzz{Enter}');
    expect(result.onSelect).toHaveBeenCalledTimes(1);
  });

  it('Enter prefers a command that matches', async () => {
    const user = userEvent.setup();
    const result = page('Settings guide');
    setup({ results: [result] });
    await user.type(box(), 'settings{Enter}');
    expect(items[3]!.onSelect).toHaveBeenCalledTimes(1);
    expect(result.onSelect).not.toHaveBeenCalled();
  });

  it('clearing the search keeps the focus in the box', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(box(), 'zzz');
    await user.click(screen.getByRole('button', { name: /clear the search/i }));
    expect(document.activeElement).toBe(box());
  });

  it('opens empty after it was closed with something written', async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    const props = { items, shortcut: false, onOpenChange: () => {}, onQueryChange };
    const { rerender } = render(<CommandPalette {...props} open />);
    await user.type(box(), 'zzz');
    rerender(<CommandPalette {...props} open={false} />);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    rerender(<CommandPalette {...props} open />);
    expect(box().value).toBe('');
    expect(onQueryChange).toHaveBeenLastCalledWith('');
  });
});
