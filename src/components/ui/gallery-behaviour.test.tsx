// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ColumnDef } from '@tanstack/react-table';
import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommandPalette } from './command-palette';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuTrigger,
} from './context-menu';
import { DataTable, type DataTableRequestFn } from './data-table';
import { toast, Toaster, toastManager } from './toast';
import { useDataTableUrlState } from './use-data-table-url-state';

// What a gallery demo offers, it does (#511): each case failed on the built site.

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  for (const size of ['offsetHeight', 'offsetWidth', 'clientHeight', 'clientWidth'] as const) {
    vi.spyOn(HTMLElement.prototype, size, 'get').mockReturnValue(500);
  }
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

describe('context menu', () => {
  it('opens with a label that sits in no group', async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Right-click me</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuLabel>Actions</ContextMenuLabel>
          <ContextMenuItem>Edit</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText('Right-click me'));
    expect(await screen.findByRole('menuitem', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });
});

describe('toast', () => {
  it('draws the action it was given, and names its close button', async () => {
    const undo = vi.fn();
    render(<Toaster />);
    act(() => {
      toast({ title: 'File deleted', actionProps: { children: 'Undo', onClick: undo } });
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledOnce();
    expect(document.querySelector('[aria-label="Close notification"]')).not.toBeNull();
    act(() => toastManager.close());
  });
});

describe('command palette', () => {
  it('gives the focus back to where it was', async () => {
    const Demo = () => {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open palette</button>
          <CommandPalette items={[{ label: 'Home' }]} open={open} onOpenChange={setOpen} />
        </>
      );
    };
    const user = userEvent.setup();
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Open palette' });
    trigger.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('textbox')).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});

interface Row {
  id: string;
  name: string;
}

const columns: ColumnDef<Row, unknown>[] = [
  { accessorKey: 'id', header: 'ID', size: 60 },
  { accessorKey: 'name', header: 'Name', size: 200 },
];
const rows = [{ id: '1', name: 'Alice' }];

describe('a server-driven table that asks again', () => {
  it('keeps its header and the focus while it waits', async () => {
    const answers: Array<() => void> = [];
    const request: DataTableRequestFn<Row> = () =>
      new Promise((resolve) => answers.push(() => resolve({ data: rows, total: 1 })));
    const user = userEvent.setup();
    render(<DataTable columns={columns} request={request} requestDebounceMs={0} />);
    await waitFor(() => expect(answers).toHaveLength(1));
    act(() => answers[0]!());
    const sort = await screen.findByRole('button', { name: /^Name/ });
    await user.click(sort);
    await waitFor(() => expect(answers).toHaveLength(2));
    expect(sort).toBeInTheDocument();
    expect(sort).toHaveFocus();
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    act(() => answers[1]!());
    await waitFor(() => expect(screen.getByRole('table')).not.toHaveAttribute('aria-busy'));
  });

  it('keeps the column filters when nothing matches them', async () => {
    const request: DataTableRequestFn<Row> = ({ columnFilters }) =>
      Promise.resolve(columnFilters.length ? { data: [], total: 0 } : { data: rows, total: 1 });
    render(
      <DataTable columns={columns} request={request} requestDebounceMs={0} enableColumnFilters />,
    );
    const filter = (await screen.findAllByRole('textbox', { name: /name/i }))[0]!;
    fireEvent.change(filter, { target: { value: 'zzz' } });
    expect(await screen.findByText('No results.')).toBeInTheDocument();
    expect(filter).toBeInTheDocument();
  });
});

describe('column width', () => {
  it('changes from the keyboard, and the table obeys it', async () => {
    render(<DataTable columns={columns} data={rows} />);
    const handle = screen.getByRole('separator', { name: 'Resize Name column' });
    handle.focus();
    const before = Number(handle.getAttribute('aria-valuenow'));
    await userEvent.keyboard('{ArrowRight}');
    expect(Number(handle.getAttribute('aria-valuenow'))).toBe(before + 16);
    // Auto layout treats a width as a hint: only a fixed table keeps it.
    expect(screen.getByRole('table').style.tableLayout).toBe('fixed');
  });
});

describe('column width, as a screen reader hears it', () => {
  it('has a range, a floor it never goes under, and the width on screen', async () => {
    const onScreen = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ width: 126 } as DOMRect);
    render(<DataTable columns={columns} data={rows} />);
    const handle = screen.getByRole('separator', { name: 'Resize Name column' });
    act(() => handle.focus());
    expect(handle).toHaveAttribute('aria-valuenow', '126');
    expect(handle).toHaveAttribute('aria-valuetext', '126 pixels');
    expect(handle).toHaveAttribute('aria-valuemin', '40');
    expect(handle).toHaveAttribute('aria-valuemax', '1000');
    for (let i = 0; i < 8; i++) await userEvent.keyboard('{ArrowLeft}');
    expect(handle).toHaveAttribute('aria-valuenow', '40');
    await userEvent.keyboard('{ArrowRight}');
    expect(handle).toHaveAttribute('aria-valuenow', '56');
    onScreen.mockRestore();
  });
});

describe('table state from the address', () => {
  it('matches the server on the first render, then applies the address', async () => {
    window.history.replaceState({}, '', '/?q=ali&sort=name:asc');
    const seen: string[] = [];
    const { result } = renderHook(() => {
      const state = useDataTableUrlState(true, undefined);
      seen.push(state[0].globalFilter);
      return state;
    });
    expect(seen[0]).toBe('');
    await waitFor(() => expect(result.current[0].globalFilter).toBe('ali'));
    expect(result.current[0].sorting).toEqual([{ id: 'name', desc: false }]);
  });
});
