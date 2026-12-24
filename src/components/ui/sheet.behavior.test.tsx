// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './sheet';

/**
 * #427: a bottom sheet has a grabber (Apple HIG, Sheets). Tapping it, or Enter
 * on it, closes, so dragging is never the only way. The drag itself is Base
 * UI's Drawer; `tests/visual/sheet-gestures.spec.ts` tests it with real touch.
 * An earlier version closed on the click after a drag, which these tests sent
 * by hand and no phone sends: do not simulate a drag here.
 */
function BottomSheet() {
  return (
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent side="bottom" grabberLabel="Close filters">
        <SheetTitle>Filters</SheetTitle>
      </SheetContent>
    </Sheet>
  );
}

async function open() {
  render(<BottomSheet />);
  fireEvent.click(screen.getByText('Open'));
  return screen.findByRole('button', { name: 'Close filters' });
}

describe('bottom sheet grabber', () => {
  it('is the close button: a tap closes the sheet', async () => {
    const grabber = await open();
    fireEvent.click(grabber);
    await waitFor(() => expect(screen.queryByText('Filters')).toBeNull());
  });

  it.each([
    ['bottom', 'down'],
    ['top', 'up'],
    ['left', 'left'],
    ['right', 'right'],
  ] as const)('a %s sheet leaves by the edge it came from (%s)', async (side, direction) => {
    render(
      <Sheet>
        <SheetTrigger>Show</SheetTrigger>
        <SheetContent side={side}>
          <SheetTitle>Panel</SheetTitle>
        </SheetContent>
      </Sheet>,
    );
    fireEvent.click(screen.getByText('Show'));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.getAttribute('data-swipe-direction')).toBe(direction);
  });

  it('only bottom sheets get a grabber', async () => {
    render(
      <Sheet>
        <SheetTrigger>Side</SheetTrigger>
        <SheetContent side="right">
          <SheetTitle>Panel</SheetTitle>
        </SheetContent>
      </Sheet>,
    );
    fireEvent.click(screen.getByText('Side'));
    await screen.findByText('Panel');
    expect(document.querySelector('[data-slot="sheet-grabber"]')).toBeNull();
  });
});
