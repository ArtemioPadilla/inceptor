// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Field, FieldError, FieldLabel } from './field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from './input-group';

describe('InputGroup', () => {
  it('carries the data-slot names shadcn selects', () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Site" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.com</InputGroupText>
          <InputGroupButton>Check</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    expect(document.querySelector('[data-slot="input-group"]')).toHaveAttribute('role', 'group');
    expect(screen.getByRole('textbox')).toHaveAttribute('data-slot', 'input-group-control');
    expect(document.querySelector('[data-slot="input-group-addon"]')).toHaveAttribute(
      'data-align',
      'inline-end',
    );
    expect(document.querySelector('[data-slot="input-group-text"]')).toHaveTextContent('.com');
    expect(screen.getByRole('button', { name: 'Check' })).toHaveAttribute(
      'data-slot',
      'input-group-button',
    );
  });

  it('a button in it does not send the form unless asked to', () => {
    render(
      <>
        <InputGroupButton>One</InputGroupButton>
        <InputGroupButton type="submit">Two</InputGroupButton>
      </>,
    );
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('type', 'submit');
  });

  it.each([
    ['an input', <InputGroupInput key="c" aria-label="Value" />],
    ['a textarea', <InputGroupTextarea key="c" aria-label="Value" />],
  ])('a press on the addon goes to %s', async (_case, control) => {
    const user = userEvent.setup();
    render(
      <InputGroup>
        {control}
        <InputGroupAddon>https://</InputGroupAddon>
      </InputGroup>,
    );
    await user.click(screen.getByText('https://'));
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('a press on a button in the addon stays there', async () => {
    const user = userEvent.setup();
    const press = vi.fn();
    render(
      <InputGroup>
        <InputGroupInput aria-label="Value" />
        <InputGroupAddon>
          <InputGroupButton onClick={press}>Clear</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(press).toHaveBeenCalledOnce();
    expect(screen.getByRole('textbox')).not.toHaveFocus();
  });

  it.each([
    ['input', <InputGroupInput key="c" />],
    ['textarea', <InputGroupTextarea key="c" />],
  ])(
    'inside a Field the %s is named and described by it, with nothing to wire',
    async (tag, control) => {
      render(
        <Field>
          <FieldLabel>Website</FieldLabel>
          <InputGroup>{control}</InputGroup>
          <FieldError>Write an address.</FieldError>
        </Field>,
      );
      const box = screen.getByRole('textbox', { name: 'Website' });
      expect(box.tagName.toLowerCase()).toBe(tag);
      await waitFor(() => expect(box).toHaveAccessibleDescription('Write an address.'));
      expect(box).toHaveAttribute('aria-invalid', 'true');
      expect(box).toHaveAttribute('data-slot', 'input-group-control');
    },
  );

  it('outside a Field, the input keeps what it is given', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
      <>
        <label htmlFor="q">Search</label>
        <InputGroupInput id="q" name="q" defaultValue="a" onChange={change} />
      </>,
    );
    const box = screen.getByRole('textbox', { name: 'Search' });
    await user.type(box, 'b');
    expect(box).toHaveValue('ab');
    expect(box).toHaveAttribute('name', 'q');
    expect(change).toHaveBeenCalled();
  });
});
