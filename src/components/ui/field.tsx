/**
 * Field — a label, a control, a hint and an error that belong together, on Base UI
 * Field and Fieldset. Base UI ties them (`for`, `aria-describedby`, `aria-invalid`).
 * For a form on react-hook-form, `form.tsx` does the same with its own parts.
 *
 * Parts, class names and `data-slot` names adapted from shadcn/ui
 * (https://github.com/shadcn-ui/ui), under its licence:
 *
 * MIT License. Copyright (c) 2023 shadcn
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in the
 * Software without restriction, including without limitation the rights to use,
 * copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the
 * Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN
 * AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
 * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import * as React from 'react';
import { Field as BaseField } from '@base-ui/react/field';
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

function FieldSet({ className, ...props }: React.ComponentProps<typeof BaseFieldset.Root>) {
  return (
    <BaseFieldset.Root
      data-slot="field-set"
      className={cn('flex min-w-0 flex-col gap-4', className)}
      {...props}
    />
  );
}

/** The name of a `FieldSet`. */
function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: React.ComponentProps<typeof BaseFieldset.Legend> & { variant?: 'legend' | 'label' }) {
  return (
    <BaseFieldset.Legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn('font-medium text-foreground', variant === 'label' && 'text-sm', className)}
      {...props}
    />
  );
}

/** Stacks fields. It is the container that `orientation="responsive"` measures. */
function FieldGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        '@container/field-group flex w-full flex-col gap-6 *:data-[slot=field-group]:gap-4',
        className,
      )}
      {...props}
    />
  );
}

const fieldVariants = cva('group/field flex w-full gap-2', {
  variants: {
    orientation: {
      vertical: 'flex-col',
      horizontal:
        'flex-row flex-wrap items-center gap-3 has-[>[data-slot=field-content]]:items-start',
      responsive:
        'flex-col @md/field-group:flex-row @md/field-group:flex-wrap @md/field-group:items-center @md/field-group:gap-3 @md/field-group:has-[>[data-slot=field-content]]:items-start',
    },
  },
  defaultVariants: { orientation: 'vertical' },
});

// Intra-island only: the parts of one field live in one React tree.
const FieldMessageContext = React.createContext<(() => () => void) | undefined>(undefined);

type FieldProps = Omit<React.ComponentProps<typeof BaseField.Root>, 'className'> &
  VariantProps<typeof fieldVariants> & { className?: string };

/**
 * A message handed to `FieldError` marks the field invalid, so that the control says
 * so too. Pass `invalid` to decide it yourself.
 */
function Field({ className, orientation = 'vertical', invalid, ...props }: FieldProps) {
  const [messages, setMessages] = React.useState(0);
  const report = React.useCallback(() => {
    setMessages((n) => n + 1);
    return () => setMessages((n) => n - 1);
  }, []);

  return (
    <FieldMessageContext.Provider value={report}>
      <BaseField.Root
        data-slot="field"
        data-orientation={orientation}
        invalid={invalid ?? messages > 0}
        className={cn(fieldVariants({ orientation }), className)}
        {...props}
      />
    </FieldMessageContext.Provider>
  );
}

/** Holds the label and the hint beside a control, in a horizontal field. */
function FieldContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-content"
      className={cn('flex min-w-0 flex-1 flex-col gap-1 leading-snug', className)}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof BaseField.Label>) {
  return (
    <BaseField.Label
      data-slot="field-label"
      className={cn(
        'flex w-fit items-center gap-2 text-sm font-medium leading-snug data-disabled:opacity-(--state-disabled) data-invalid:text-destructive',
        className,
      )}
      {...props}
    />
  );
}

/** The look of a label, for text that labels no control. */
function FieldTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-label"
      className={cn('flex w-fit items-center gap-2 text-sm font-medium leading-snug', className)}
      {...props}
    />
  );
}

/**
 * The control of the field: an `Input` unless `render` gives another one, as in
 * `render={<Textarea />}`. Base UI's Checkbox, Switch and Select need no wrapper.
 */
function FieldControl({
  className,
  render = <Input />,
  ...props
}: React.ComponentProps<typeof BaseField.Control>) {
  return (
    <BaseField.Control
      render={render}
      className={cn('aria-invalid:border-destructive', className as string | undefined)}
      {...props}
    />
  );
}

function FieldDescription({
  className,
  ...props
}: React.ComponentProps<typeof BaseField.Description>) {
  return (
    <BaseField.Description
      data-slot="field-description"
      className={cn(
        'text-sm text-muted-foreground [&>a]:underline [&>a]:underline-offset-4',
        className,
      )}
      {...props}
    />
  );
}

type FieldErrorProps = React.ComponentProps<typeof BaseField.Error> & {
  /** The errors of a form library. A repeated message is shown once. */
  errors?: Array<{ message?: string } | undefined>;
};

/**
 * What is wrong. With `children` or `errors` it shows them whenever there is one.
 * With neither, or with `match`, it waits for what the browser or `validate` finds.
 */
function FieldError({ className, children, errors, match, ...props }: FieldErrorProps) {
  let content: React.ReactNode = children;
  if (!content && errors) {
    const messages = [...new Set(errors.flatMap((error) => error?.message || []))];
    content =
      messages.length > 1 ? (
        <ul className="ms-4 list-disc">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : (
        messages[0]
      );
  }

  // With `match`, the message is for something the browser finds, not one handed in.
  const handedIn = match === undefined && Boolean(content);
  const report = React.useContext(FieldMessageContext);
  React.useEffect(() => (handedIn ? report?.() : undefined), [handedIn, report]);

  // A list of errors with none in it shows nothing.
  if (!content && errors) return null;

  return (
    <BaseField.Error
      data-slot="field-error"
      className={cn('w-full text-sm font-medium text-destructive', className as string | undefined)}
      match={handedIn ? true : match}
      {...props}
      // `children: undefined` would hide the browser's own message: leave the key out.
      {...(content ? { children: content } : {})}
    />
  );
}

function FieldSeparator({ className, children, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-separator"
      data-content={Boolean(children)}
      className={cn('flex w-full items-center gap-2 text-sm', className)}
      {...props}
    >
      <Separator className="flex-1" />
      {children && (
        <>
          <span data-slot="field-separator-content" className="text-muted-foreground">
            {children}
          </span>
          <Separator className="flex-1" />
        </>
      )}
    </div>
  );
}

export {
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
};
