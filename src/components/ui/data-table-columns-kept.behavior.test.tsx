// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import * as React from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableProps } from './data-table';

/**
 * Which columns a person hid is written by three: the person, the address of the page and
 * the default. Typing one letter in the filter brought the hidden columns back and wrote
 * that over what was saved (found with the test-design skill, #495).
 */
interface Row {
  id: string;
  name: string;
}
const columns: ColumnDef<Row, unknown>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Name' },
];
const KEY = 'cols';
let store: Map<string, string>;

const show = (props: Partial<DataTableProps<Row, unknown>> = {}) =>
  render(
    <DataTable
      columns={columns}
      data={[{ id: '1', name: 'Ada' }]}
      persistColumnVisibility={KEY}
      {...props}
    />,
  );
const headers = () => screen.getAllByRole('columnheader').map((h) => h.textContent);
const saved = () => JSON.parse(store.get(KEY) ?? 'null') as unknown;
const typeInFilter = async (text: string) => {
  await userEvent.type(screen.getByRole('textbox'), text);
  // The address is written 150 ms after the last key.
  await act(() => new Promise((r) => setTimeout(r, 200)));
};
const toggleName = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Columns' }));
  await userEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Name' }));
  await userEvent.keyboard('{Escape}');
};

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  store = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
  history.replaceState(null, '', '/');
});
afterEach(() => vi.unstubAllGlobals());

describe('something unrelated does not touch the columns', () => {
  it.each([false, true])('the filter, with the address in sync: %s', async (syncToUrl) => {
    store.set(KEY, '{"name":false}');
    show({ syncToUrl });
    await waitFor(() => expect(headers()).toEqual(['ID']));
    await typeInFilter('A');
    expect(headers()).toEqual(['ID']);
    expect(saved()).toEqual({ name: false });
  });

  it('the filter keeps a column that is hidden by default', async () => {
    show({ syncToUrl: true, initialColumnVisibility: { name: false } });
    expect(headers()).toEqual(['ID']);
    await typeInFilter('A');
    expect(headers()).toEqual(['ID']);
  });
});

describe('only a choice of the person is saved', () => {
  it('opening the table saves nothing, so a later default can still arrive', async () => {
    const { unmount } = show();
    await typeInFilter('A');
    expect(saved()).toBeNull();
    unmount();
    show({ initialColumnVisibility: { name: false } });
    expect(headers()).toEqual(['ID']);
  });

  it('goes all the way round: hide, come back, show, come back', async () => {
    let view = show({ syncToUrl: true });
    await toggleName();
    expect(saved()).toEqual({ name: false });
    view.unmount();
    history.replaceState(null, '', '/');
    view = show({ syncToUrl: true });
    await waitFor(() => expect(headers()).toEqual(['ID']));
    await toggleName();
    view.unmount();
    history.replaceState(null, '', '/');
    show({ syncToUrl: true });
    await waitFor(() => expect(headers()).toEqual(['ID', 'Name']));
  });

  it('a link that hides columns shows them hidden and does not change what was saved', async () => {
    store.set(KEY, '{"id":false}');
    history.replaceState(null, '', '/?hide=name');
    show({ syncToUrl: true });
    await typeInFilter('A');
    expect(headers()).toEqual(['ID']);
    expect(saved()).toEqual({ id: false });
  });

  it('survives a second mount, as in React strict mode', async () => {
    store.set(KEY, '{"name":false}');
    render(
      <React.StrictMode>
        <DataTable columns={columns} data={[]} persistColumnVisibility={KEY} />
      </React.StrictMode>,
    );
    await waitFor(() => expect(headers()).toEqual(['ID']));
    expect(saved()).toEqual({ name: false });
  });

  it('another key brings its own columns, and does not take these', async () => {
    store.set(KEY, '{"name":false}');
    const props = { columns, data: [{ id: '1', name: 'Ada' }] };
    const { rerender } = render(<DataTable {...props} persistColumnVisibility={KEY} />);
    await waitFor(() => expect(headers()).toEqual(['ID']));
    rerender(<DataTable {...props} persistColumnVisibility="other" />);
    await waitFor(() => expect(headers()).toEqual(['ID', 'Name']));
    expect(store.has('other')).toBe(false);
  });

  it.each(['{nope', 'null', '[]', '{"name":"no"}'])('ignores %s in storage', async (raw) => {
    store.set(KEY, raw);
    show({ initialColumnVisibility: { name: false } });
    await act(() => new Promise((r) => setTimeout(r, 0)));
    expect(headers()).toEqual(['ID']);
  });
});

describe('the address', () => {
  it('going back shows the columns of that address', async () => {
    show({ syncToUrl: true, persistColumnVisibility: undefined });
    history.replaceState(null, '', '/?hide=name&q=A');
    act(() => void window.dispatchEvent(new PopStateEvent('popstate')));
    expect(headers()).toEqual(['ID']);
    expect(screen.getByRole('textbox')).toHaveValue('A');
    history.replaceState(null, '', '/');
    act(() => void window.dispatchEvent(new PopStateEvent('popstate')));
    expect(headers()).toEqual(['ID', 'Name']);
  });

  it('keeps what others wrote in it: another table, a tab, the anchor', async () => {
    history.replaceState(null, '', '/?tab=2&b.q=x#rows');
    show({ syncToUrl: { key: 'a' } });
    await typeInFilter('Ada');
    expect(location.search).toBe('?tab=2&b.q=x&a.q=Ada');
    expect(location.hash).toBe('#rows');
    await userEvent.clear(screen.getByRole('textbox'));
    await act(() => new Promise((r) => setTimeout(r, 200)));
    expect(location.search).toBe('?tab=2&b.q=x');
  });

  it('a choice made on top of a link saves the choice, not what the link hid', async () => {
    store.set(KEY, '{"id":false}');
    window.history.replaceState({}, '', '/?hide=id');
    show({
      syncToUrl: true,
      columns: [...columns, { accessorKey: 'mail', header: 'Mail' } as ColumnDef<Row, unknown>],
    });
    store.set(KEY, '{"mail":false}');
    await waitFor(() => expect(headers()).toEqual(['Name', 'Mail']));
    await toggleName();
    expect(saved()).toEqual({ mail: false, name: false });
  });

  it('a click on an anchor changes no column', async () => {
    store.set(KEY, '{"name":false}');
    show({ syncToUrl: true, initialColumnVisibility: { id: true } });
    expect(headers()).toEqual(['ID']);
    act(() => void window.dispatchEvent(new PopStateEvent('popstate')));
    expect(headers()).toEqual(['ID']);
  });

  it('what was saved goes over the default, and does not replace it', () => {
    store.set(KEY, '{}');
    show({ initialColumnVisibility: { name: false } });
    expect(headers()).toEqual(['ID']);
  });

  it('keeps the state of the history entry, and writes nothing once it is gone', async () => {
    window.history.replaceState({ router: 1 }, '', '/');
    const { unmount } = show({ syncToUrl: true });
    await typeInFilter('A');
    expect(window.location.search).toBe('?q=A');
    expect(window.history.state).toEqual({ router: 1 });
    await userEvent.type(screen.getByRole('textbox'), 'd');
    unmount();
    window.history.replaceState({}, '', '/next');
    await new Promise((r) => setTimeout(r, 250));
    expect(window.location.href).toMatch(/\/next$/);
  });
});
