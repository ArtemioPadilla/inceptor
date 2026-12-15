// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Sheet, SheetContent, SheetTitle, SheetTrigger, shouldDismiss } from './sheet';

/**
 * #427: a bottom sheet has a grabber (Apple HIG, Sheets). Dragging it far
 * enough down closes the sheet; a short drag springs back; tapping it, or
 * Enter on it, closes too, so dragging is never the only way.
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

const pointer = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', el: Element, y: number) =>
  fireEvent[type](el, { pointerId: 1, clientY: y, buttons: 1 });

describe('bottom sheet grabber', () => {
  it('closes when dragged past a quarter of the height (at least 80 px)', () => {
    expect(shouldDismiss(79, 200)).toBe(false);
    expect(shouldDismiss(80, 200)).toBe(true);
    expect(shouldDismiss(150, 800)).toBe(false);
    expect(shouldDismiss(200, 800)).toBe(true);
  });

  it('is the close button: a tap closes the sheet', async () => {
    const grabber = await open();
    fireEvent.click(grabber);
    await waitFor(() => expect(screen.queryByText('Filters')).toBeNull());
  });

  it('a short drag springs back and does not close', async () => {
    const grabber = await open();
    pointer('pointerDown', grabber, 100);
    pointer('pointerMove', grabber, 130);
    pointer('pointerUp', grabber, 130);
    fireEvent.click(grabber);
    expect(screen.getByText('Filters')).toBeTruthy();
  });

  it('a long drag closes', async () => {
    const grabber = await open();
    pointer('pointerDown', grabber, 100);
    pointer('pointerMove', grabber, 400);
    pointer('pointerUp', grabber, 400);
    fireEvent.click(grabber);
    await waitFor(() => expect(screen.queryByText('Filters')).toBeNull());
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
