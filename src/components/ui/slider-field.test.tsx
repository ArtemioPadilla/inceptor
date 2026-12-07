// @vitest-environment jsdom
import * as React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SliderField } from './slider-field';

/** Playbook INPUT-1: a slider for approximate values always has a field for the exact one. */
function Harness({
  start = 40,
  ...props
}: { start?: number } & Partial<React.ComponentProps<typeof SliderField>>) {
  const [v, setV] = React.useState(start);
  return (
    <>
      <SliderField label="Budget" value={v} onValueChange={setV} unit="USD" {...props} />
      <output data-testid="value">{v}</output>
    </>
  );
}
const field = () => screen.getByRole('textbox', { name: 'Budget (USD)' }) as HTMLInputElement;

describe('SliderField', () => {
  it('shows the exact value in a labelled field, with a separately named slider', () => {
    render(<Harness />);
    expect(field().value).toBe('40');
    expect(field().getAttribute('inputmode')).toBe('numeric');
    expect(screen.getByRole('slider', { name: 'Budget slider' })).toBeTruthy();
  });

  it('typing commits on Enter or blur, not on every keystroke', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.clear(field());
    await user.type(field(), '75');
    expect(screen.getByTestId('value').textContent).toBe('40');
    await user.keyboard('{Enter}');
    expect(screen.getByTestId('value').textContent).toBe('75');
  });

  it('clamps to the range and snaps to the step', async () => {
    const user = userEvent.setup();
    render(<Harness min={0} max={100} step={5} />);
    await user.clear(field());
    await user.type(field(), '200');
    await user.tab();
    expect(screen.getByTestId('value').textContent).toBe('100');
    await user.clear(field());
    await user.type(field(), '42');
    await user.tab();
    expect(screen.getByTestId('value').textContent).toBe('40');
  });

  it('ignores text that is not a number, and Escape discards the draft', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.clear(field());
    await user.type(field(), 'abc');
    await user.tab();
    expect(screen.getByTestId('value').textContent).toBe('40');
    expect(field().value).toBe('40');
    await user.clear(field());
    await user.type(field(), '9{Escape}');
    expect(field().value).toBe('40');
  });

  it('accepts a decimal comma and uses a decimal keypad for fractional steps', async () => {
    const user = userEvent.setup();
    render(<Harness step={0.5} />);
    expect(field().getAttribute('inputmode')).toBe('decimal');
    await user.clear(field());
    await user.type(field(), '12,5');
    await user.tab();
    expect(screen.getByTestId('value').textContent).toBe('12.5');
  });
});
