// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ActionBar } from './action-bar';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog';
import { Button } from './button';
import { CommandPalette } from './command-palette';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from './dialog';
import { FileUpload } from './file-upload';
import { Flashbar, type FlashItem } from './flashbar';
import { PropertyFilter, type FilterToken } from './property-filter';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './sheet';
import { TagInput } from './tag-input';

// Focus, announcements and Back when something changes under your finger (#515).

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('a pending button', () => {
  it('keeps the focus, says it is busy and cannot be activated again', async () => {
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const click = vi.fn();
    const user = userEvent.setup();
    render(
      <form onSubmit={submit}>
        <input aria-label="Name" />
        <Button type="submit" pending onClick={click}>
          Sending…
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Sending…' });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
    button.focus();
    await user.keyboard('{Enter}');
    await user.click(button);
    await user.type(screen.getByRole('textbox'), '{Enter}');
    expect(click).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it('works like any button when it is not', async () => {
    const click = vi.fn();
    render(
      <Button pending={false} onClick={click}>
        Send
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(click).toHaveBeenCalledOnce();
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
  });
});

function Tags({ start }: { start: string[] }) {
  const [value, setValue] = React.useState(start);
  return <TagInput value={value} onValueChange={setValue} />;
}

describe('removing something does not drop the focus', () => {
  const press = async (name: string) => {
    screen.getByRole('button', { name }).focus();
    await userEvent.keyboard('{Enter}');
  };

  it.each([
    ['the first', 'a', 'Remove b'],
    ['one in the middle', 'b', 'Remove c'],
    ['the last', 'c', 'Remove b'],
  ])('tags: after %s, the neighbour has it', async (_, gone, next) => {
    render(<Tags start={['a', 'b', 'c']} />);
    await press(`Remove ${gone}`);
    expect(screen.getByRole('button', { name: next })).toHaveFocus();
    expect(await screen.findByText(`${gone} removed`)).toBeInTheDocument();
  });

  it('tags: after the only one, the field has it', async () => {
    render(<Tags start={['a']} />);
    await press('Remove a');
    expect(screen.getByRole('textbox', { name: 'Add item' })).toHaveFocus();
  });

  it('tags: an added one is announced', async () => {
    render(<Tags start={[]} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Add item' }), 'new{Enter}');
    expect(await screen.findByText('new added')).toBeInTheDocument();
  });

  it('files: the next one, then the drop zone', async () => {
    function Files() {
      const [files, setFiles] = React.useState([
        new File(['1'], 'a.txt'),
        new File(['2'], 'b.txt'),
      ]);
      return <FileUpload files={files} onChange={setFiles} multiple />;
    }
    render(<Files />);
    await press('Remove a.txt');
    expect(screen.getByRole('button', { name: 'Remove b.txt' })).toHaveFocus();
    expect(await screen.findByText('a.txt removed')).toBeInTheDocument();
    await press('Remove b.txt');
    expect(screen.getByRole('button', { name: /browse/ })).toHaveFocus();
  });

  it('filters: the next one, then the value field', async () => {
    function Filters() {
      const [tokens, setTokens] = React.useState<FilterToken[]>([
        { property: 'name', operator: '=', value: 'x' },
      ]);
      return (
        <PropertyFilter
          properties={[{ key: 'name', label: 'Name' }]}
          tokens={tokens}
          onChange={setTokens}
        />
      );
    }
    render(<Filters />);
    screen.getByRole('button', { name: /^Remove filter/ }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('textbox', { name: 'Filter value' })).toHaveFocus();
    expect(await screen.findByText(/filter removed/i)).toBeInTheDocument();
  });

  it('notifications: the next one, and its place when none is left', async () => {
    function Flashes() {
      const [items, setItems] = React.useState<FlashItem[]>([
        { id: '1', type: 'info', content: 'one' },
        { id: '2', type: 'info', content: 'two' },
      ]);
      return (
        <Flashbar items={items} onDismiss={(id) => setItems((i) => i.filter((x) => x.id !== id))} />
      );
    }
    render(<Flashes />);
    const dismiss = () => screen.getAllByRole('button', { name: 'Dismiss notification' });
    dismiss()[0]!.focus();
    await userEvent.keyboard('{Enter}');
    expect(dismiss()[0]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(document.activeElement).not.toBe(document.body);
  });

  it('action bar: clearing goes back to where the person was', async () => {
    function Selection() {
      const [count, setCount] = React.useState(1);
      return (
        <>
          <button>Row</button>
          <ActionBar selectedCount={count} onClearSelection={() => setCount(0)} />
        </>
      );
    }
    const user = userEvent.setup();
    render(<Selection />);
    screen.getByRole('button', { name: 'Row' }).focus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Clear selection' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Row' })).toHaveFocus();
  });
});

describe('a rejected file', () => {
  const big = new File(['x'.repeat(20)], 'big.txt', { type: 'text/plain' });
  const drop = (file: File) =>
    fireEvent.drop(screen.getByRole('button', { name: /browse/ }), {
      dataTransfer: { files: [file] },
    });

  it('says why when nobody else does', () => {
    const change = vi.fn();
    render(<FileUpload files={[]} onChange={change} maxSize={10} />);
    drop(big);
    expect(screen.getByRole('alert')).toHaveTextContent('big.txt');
    expect(change).not.toHaveBeenCalled();
  });

  it('leaves the message to whoever asked for it', () => {
    const error = vi.fn();
    render(<FileUpload files={[]} onChange={vi.fn()} maxSize={10} onError={error} />);
    drop(big);
    expect(error).toHaveBeenCalledOnce();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it.each([
    ['.png', 'a.PNG', 'image/png', true],
    ['image/*', 'a.png', 'image/png', true],
    ['application/pdf', 'a.pdf', 'application/pdf', true],
    ['.pdf, image/*', 'a.txt', 'text/plain', false],
    ['image/*', 'a.png.txt', 'text/plain', false],
  ])('dropped with accept="%s": %s', (accept, name, type, taken) => {
    const change = vi.fn();
    render(<FileUpload files={[]} onChange={change} accept={accept} />);
    drop(new File(['x'], name, { type }));
    expect(change).toHaveBeenCalledTimes(taken ? 1 : 0);
  });
});

describe('the system back gesture closes what is on top', () => {
  class Watcher {
    static live: Watcher[] = [];
    onclose: (() => void) | null = null;
    constructor() {
      Watcher.live.push(this);
    }
    destroy() {
      Watcher.live = Watcher.live.filter((w) => w !== this);
    }
  }
  const touch = (coarse: boolean) => {
    Watcher.live = [];
    vi.stubGlobal('CloseWatcher', Watcher);
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: coarse && query === '(pointer: coarse)',
      addEventListener() {},
      removeEventListener() {},
    }));
  };

  const overlays = {
    dialog: (
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Panel</DialogTitle>
        </DialogContent>
      </Dialog>
    ),
    'alert dialog': (
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Panel</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    ),
    sheet: (
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Panel</SheetTitle>
        </SheetContent>
      </Sheet>
    ),
    'command palette': (() => {
      const Palette = () => {
        const [open, setOpen] = React.useState(false);
        return (
          <>
            <button onClick={() => setOpen(true)}>Open</button>
            <CommandPalette items={[{ label: 'Home' }]} open={open} onOpenChange={setOpen} />
          </>
        );
      };
      return <Palette />;
    })(),
  };
  const shown = () => screen.queryByRole('dialog') ?? screen.queryByRole('alertdialog');

  it.each(Object.entries(overlays))('%s, on a touch screen', async (_, ui) => {
    touch(true);
    render(ui);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await waitFor(() => expect(shown()).not.toBeNull());
    expect(Watcher.live).toHaveLength(1);
    act(() => Watcher.live[0]!.onclose!());
    await waitFor(() => expect(shown()).toBeNull());
    expect(Watcher.live).toHaveLength(0);
  });

  it('is left alone with a mouse, where Escape already does it', async () => {
    touch(false);
    render(overlays.dialog);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await waitFor(() => expect(shown()).not.toBeNull());
    expect(Watcher.live).toHaveLength(0);
  });
});

describe('what centinela found', () => {
  const said = () =>
    screen
      .getAllByRole('status')
      .map((n) => n.textContent)
      .join('|');

  it('says it again when the same thing happens again', async () => {
    const user = userEvent.setup();
    function Filters() {
      const [tokens, setTokens] = React.useState<FilterToken[]>([]);
      return (
        <PropertyFilter
          properties={[{ key: 'name', label: 'Name' }]}
          tokens={tokens}
          onChange={setTokens}
        />
      );
    }
    render(<Filters />);
    const box = screen.getByRole('textbox', { name: 'Filter value' });
    await user.type(box, 'a{Enter}');
    const region = screen.getByText('Name filter added');
    let changes = 0;
    new MutationObserver(() => changes++).observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    // The same words twice must still be a change, or the screen reader stays quiet.
    await user.type(box, 'b{Enter}');
    await waitFor(() => expect(changes).toBe(1));
    await user.type(box, 'c{Enter}');
    await waitFor(() => expect(changes).toBe(2));
    expect(region.textContent!.trim()).toBe('Name filter added');
  });

  it('"Clear all filters" says so and leaves the focus in the value field', async () => {
    const user = userEvent.setup();
    function Filters() {
      const [tokens, setTokens] = React.useState<FilterToken[]>([
        { property: 'name', operator: '=', value: 'a' },
      ]);
      return (
        <PropertyFilter
          properties={[{ key: 'name', label: 'Name' }]}
          tokens={tokens}
          onChange={setTokens}
        />
      );
    }
    render(<Filters />);
    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Filter value' }));
    expect(said()).toMatch(/all filters removed/i);
  });
});

// The second time the same file was refused, the words did not change, so a screen
// reader heard nothing (#532).
describe('FileUpload refusing the same file again', () => {
  it('announces the explanation every time', () => {
    render(<FileUpload files={[]} onChange={vi.fn()} maxSize={10} />);
    const zone = screen.getByRole('button', { name: /drag/i });
    const big = new File(['x'.repeat(20)], 'big.txt', { type: 'text/plain' });
    const said = [1, 2, 3].map(() => {
      fireEvent.drop(zone, { dataTransfer: { files: [big] } });
      return screen.getByRole('alert').textContent;
    });
    // An alert is read when its words change: each drop differs from the one before.
    expect(said[1]).not.toBe(said[0]);
    expect(said[2]).not.toBe(said[1]);
    said.forEach((words) => expect(words?.trim()).toBe('"big.txt" exceeds the 10 B limit.'));
  });
});
