// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ColumnDef } from '@tanstack/react-table';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './data-table';

// A column could only be resized by dragging or with the keyboard (WCAG 2.5.7), and a
// handle without the focus announced a width that was not the one on screen (#532).

interface Row {
  name: string;
}
const columns: ColumnDef<Row, unknown>[] = [{ accessorKey: 'name', header: 'Name' }];
/** What the browser drew: 102 until somebody sets a width, which fixes the layout. */
const DRAWN = 102;

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const set = this.closest('table')?.style.tableLayout === 'fixed';
    const width = this.tagName === 'TH' ? (set ? parseFloat(this.style.width) : DRAWN) : 0;
    return { width, height: 0, top: 0, left: 0, right: width, bottom: 0, x: 0, y: 0 } as DOMRect;
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const handle = () => screen.getByRole('separator', { name: 'Resize Name column' });
const width = () => handle().getAttribute('aria-valuenow');
const open = () => render(<DataTable columns={columns} data={[{ name: 'Ada' }]} />);
const button = (name: string) => screen.queryByRole('button', { name });

describe('column width', () => {
  it('is the drawn one before the handle has ever had the focus', () => {
    open();
    expect(width()).toBe('102');
    expect(handle()).toHaveAttribute('aria-valuetext', '102 pixels');
  });

  it('can be changed with single clicks, down to the minimum', async () => {
    const user = userEvent.setup();
    open();
    expect(button('Wider')).toBeNull();
    await user.click(handle());
    await user.click(await screen.findByRole('button', { name: 'Wider' }));
    expect(width()).toBe('118');
    await user.click(button('Narrower')!);
    await user.click(button('Narrower')!);
    expect(width()).toBe('86');
    for (let i = 0; i < 4; i++) await user.click(button('Narrower')!);
    expect(width()).toBe('40');
    expect(button('Narrower')).toHaveAttribute('aria-disabled', 'true');
    // At the limit the button stays where it is, with the focus.
    expect(button('Narrower')).toHaveFocus();
  });

  it.each([
    ['a click that shakes by 3 px', 3, true],
    ['a drag of 4 px', 4, false],
  ])('%s', async (_name, distance, steps) => {
    open();
    const at = { button: 0, pointerId: 1 };
    fireEvent.pointerDown(handle(), { ...at, clientX: 100 });
    fireEvent.pointerMove(handle(), { ...at, clientX: 100 + distance });
    fireEvent.lostPointerCapture(handle(), at);
    fireEvent.click(handle());
    if (steps) {
      expect(await screen.findByRole('button', { name: 'Wider' })).toBeInTheDocument();
      expect(width()).toBe('102');
    } else {
      expect(width()).toBe('106');
      expect(button('Wider')).toBeNull();
    }
  });
});
