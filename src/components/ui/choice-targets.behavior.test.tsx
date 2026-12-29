// @vitest-environment jsdom
/**
 * Choice controls are at least 24 px to hit (playbook VIS-9), at every density.
 * `size-6`, `min-h-6` and `min-w-6` are fixed at 1.5rem in global.css; `h-4` and
 * `h-6` follow `--spacing` and shrink to 14.4 and 21.6 px on a compact project.
 * jsdom draws nothing, so this reads which of the two kinds each target uses.
 */
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Checkbox } from './checkbox';
import { RadioGroup, RadioGroupItem } from './radio-group';
import { Rating } from './rating';
import { Switch } from './switch';

describe('choice controls are 24 px to hit', () => {
  it.each([
    ['checkbox', <Checkbox key="c" />],
    [
      'radio',
      <RadioGroup key="r">
        <RadioGroupItem value="a" />
      </RadioGroup>,
    ],
  ])('%s: a 24 px target around a smaller box', (role, element) => {
    render(element);
    const target = screen.getByRole(role);
    expect(target).toHaveClass('size-6');
    expect(target.firstElementChild).toHaveClass('size-4');
  });

  it('switch: its track never goes under 24 px', () => {
    render(<Switch />);
    expect(screen.getByRole('switch')).toHaveClass('min-h-6');
  });

  it('rating: every star', () => {
    render(<Rating value={2} onValueChange={() => {}} />);
    for (const star of screen.getAllByRole('radio')) expect(star).toHaveClass('min-h-6', 'min-w-6');
  });
});

// The keyboard spec reads the ring of the focused element: drawn on the box
// inside it, the control counts as having none.
describe('the focus ring of a choice control', () => {
  it.each([
    ['checkbox', <Checkbox key="c" />],
    [
      'radio',
      <RadioGroup key="r">
        <RadioGroupItem value="a" />
      </RadioGroup>,
    ],
  ])('%s: on the element that takes the focus', (role, element) => {
    render(element);
    expect(screen.getByRole(role)).toHaveClass('focus-visible:outline-2');
  });
});
