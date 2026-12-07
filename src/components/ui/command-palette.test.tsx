// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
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

afterEach(() => localStorage.clear());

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
    box.focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Go to dashboard');
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('New project');
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(document.activeElement).toBe(box);
  });
});
