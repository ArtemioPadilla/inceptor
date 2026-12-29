// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CommandPalette } from './command-palette';

// With a demo palette open in the gallery, Ctrl+K opened the site search on top of it
// (#532): two search boxes.

afterEach(cleanup);

const items = [{ label: 'Reset' }];
// By attribute: two modal dialogs hide each other from queries by role.
const boxes = () =>
  Array.from(document.querySelectorAll<HTMLInputElement>('input[aria-label="Search commands"]'));

describe('Ctrl+K', () => {
  it('closes the open palette and reaches no other shortcut on the page', async () => {
    // The site's own search listens on the document.
    const site = vi.fn();
    document.addEventListener('keydown', site);
    const change = vi.fn();
    const user = userEvent.setup();
    render(<CommandPalette items={items} shortcut={false} open onOpenChange={change} />);
    await waitFor(() => expect(boxes()[0]).toHaveFocus());
    site.mockClear();
    await user.keyboard('{Control>}k{/Control}');
    document.removeEventListener('keydown', site);
    expect(change).toHaveBeenCalledWith(false);
    expect(site.mock.calls.filter(([e]) => (e as KeyboardEvent).key === 'k')).toHaveLength(0);
  });

  it('opens one palette when two on the page have the shortcut', async () => {
    const user = userEvent.setup();
    render(
      <>
        <CommandPalette items={items} />
        <CommandPalette items={items} />
      </>,
    );
    await user.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(boxes().length).toBeGreaterThan(0));
    expect(boxes()).toHaveLength(1);
    await user.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(boxes()).toHaveLength(0));
  });

  it('stays with whoever took it first', async () => {
    const taken = (e: KeyboardEvent) => e.preventDefault();
    document.addEventListener('keydown', taken);
    const user = userEvent.setup();
    render(<CommandPalette items={items} />);
    await user.keyboard('{Control>}k{/Control}');
    document.removeEventListener('keydown', taken);
    expect(boxes()).toHaveLength(0);
  });
});
