// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from './field';

/** An error handed in from outside: a schema, or the answer of a server. */
function Email({ error, invalid }: { error?: string; invalid?: boolean }) {
  return (
    <Field invalid={invalid}>
      <FieldLabel>Email</FieldLabel>
      <FieldControl type="email" />
      <FieldDescription>For the receipt.</FieldDescription>
      <FieldError>{error}</FieldError>
    </Field>
  );
}

const input = () => screen.getByRole('textbox', { name: 'Email' });

describe('Field: the error is next to the control and tied to it', () => {
  it('names the control and describes it with the hint, with no error', async () => {
    render(<Email />);
    await waitFor(() => expect(input()).toHaveAccessibleDescription('For the receipt.'));
    expect(input()).not.toHaveAttribute('aria-invalid');
    expect(document.querySelector('[data-slot="field-error"]')).toBeNull();
  });

  // Decision table: an outside message, and what `invalid` says.
  it.each([
    ['a message and nothing else', 'Write your email.', undefined, true, true],
    ['a message and invalid', 'Write your email.', true, true, true],
    ['a message and invalid={false}', 'Just a note.', false, true, false],
    ['no message and invalid', undefined, true, false, true],
    ['an empty message', '', undefined, false, false],
  ])('%s', async (_case, error, invalid, shown, marked) => {
    render(<Email error={error} invalid={invalid} />);
    await waitFor(() =>
      expect(input()).toHaveAccessibleDescription(
        shown ? `For the receipt. ${error}` : 'For the receipt.',
      ),
    );
    expect(input().getAttribute('aria-invalid') === 'true').toBe(marked);
    expect(document.querySelector('[data-slot="field-error"]') !== null).toBe(shown);
  });

  it('comes and goes with the message', async () => {
    const { rerender } = render(<Email />);
    rerender(<Email error="Write your email." />);
    await waitFor(() => expect(input()).toHaveAttribute('aria-invalid', 'true'));
    expect(input()).toHaveAccessibleDescription('For the receipt. Write your email.');

    rerender(<Email />);
    await waitFor(() => expect(input()).not.toHaveAttribute('aria-invalid'));
    expect(input()).toHaveAccessibleDescription('For the receipt.');
    expect(screen.queryByText('Write your email.')).toBeNull();
  });

  it('takes a list of errors from a form library, each message once', async () => {
    const same = { message: 'Too short.' };
    const { rerender } = render(
      <Field>
        <FieldLabel>Name</FieldLabel>
        <FieldControl />
        <FieldError errors={[same, same, undefined]} />
      </Field>,
    );
    await waitFor(() =>
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Too short.'),
    );
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);

    rerender(
      <Field>
        <FieldLabel>Name</FieldLabel>
        <FieldControl />
        <FieldError errors={[same, { message: 'No digits.' }]} />
      </Field>,
    );
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Too short.',
      'No digits.',
    ]);

    rerender(
      <Field>
        <FieldLabel>Name</FieldLabel>
        <FieldControl />
        <FieldError errors={[undefined]} />
      </Field>,
    );
    await waitFor(() => expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid'));
    expect(document.querySelector('[data-slot="field-error"]')).toBeNull();
  });

  it('shows what the browser finds when nothing is handed in', async () => {
    const user = userEvent.setup();
    render(
      <Field validationMode="onBlur">
        <FieldLabel>Code</FieldLabel>
        <FieldControl required />
        <FieldError match="valueMissing">Write the code.</FieldError>
      </Field>,
    );
    expect(screen.queryByText('Write the code.')).toBeNull();
    await user.click(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), 'a');
    await user.clear(screen.getByRole('textbox'));
    await user.tab();
    expect(await screen.findByText('Write the code.')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Write the code.');
  });

  it('works with another control, a textarea', () => {
    render(
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <FieldControl render={<textarea rows={3} />} />
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'Notes' }).tagName).toBe('TEXTAREA');
  });
});

describe('Field: the data-slot names shadcn selects', () => {
  it('each part carries its own', () => {
    render(
      <FieldSet>
        <FieldLegend>Delivery</FieldLegend>
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>Title</FieldTitle>
              <FieldLabel>Street</FieldLabel>
              <FieldDescription>Hint</FieldDescription>
            </FieldContent>
            <FieldControl />
            <FieldError>Missing.</FieldError>
          </Field>
          <FieldSeparator>or</FieldSeparator>
        </FieldGroup>
      </FieldSet>,
    );
    const slots = [...document.querySelectorAll('[data-slot]')].map((el) =>
      el.getAttribute('data-slot'),
    );
    for (const slot of [
      'field-set',
      'field-legend',
      'field-group',
      'field',
      'field-content',
      'field-label',
      'field-description',
      'field-error',
      'field-separator',
      'field-separator-content',
    ]) {
      expect(slots, slot).toContain(slot);
    }
    expect(document.querySelector('[data-slot="field"]')).toHaveAttribute(
      'data-orientation',
      'horizontal',
    );
    expect(screen.getByRole('group', { name: 'Delivery' }).tagName).toBe('FIELDSET');
  });
});
