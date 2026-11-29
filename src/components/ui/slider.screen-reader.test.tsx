// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Slider } from './slider';

/**
 * Issue #353: the accessibility-tree invariants found the gallery's "Volume"
 * slider with no accessible name. Base UI puts `aria-label` from Root on the
 * group, but the focusable control is the hidden <input> inside Thumb, which
 * only reads its own `aria-label` / `aria-labelledby` props. The wrapper must
 * forward them, or a screen reader announces "slider, 60" with no name.
 */
describe('Slider', () => {
  it('names the focusable slider with the aria-label given to it', () => {
    render(<Slider aria-label="Volume" defaultValue={60} />);
    expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument();
  });

  it('names it from aria-labelledby too', () => {
    render(
      <>
        <span id="brightness-label">Brightness</span>
        <Slider aria-labelledby="brightness-label" defaultValue={10} />
      </>,
    );
    expect(screen.getByRole('slider', { name: 'Brightness' })).toBeInTheDocument();
  });
});
