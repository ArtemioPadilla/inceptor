/**
 * InputGroup — one control with things inside its border: a prefix, a unit, an icon,
 * a button. Inside a `Field`, its control is named and described by the field.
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
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const CONTROL = '[data-slot=input-group-control]';

function InputGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        'flex h-10 w-full min-w-0 items-center rounded-md border border-input bg-background ring-offset-background pointer-coarse:h-auto pointer-coarse:min-h-11',
        'has-[>textarea]:h-auto has-[>[data-align^=block]]:h-auto has-[>[data-align^=block]]:flex-col',
        'has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-ring has-[[data-slot=input-group-control]:focus-visible]:ring-offset-2',
        'has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive',
        // The control fades by itself. Fading the group too would leave its text unreadable.
        'has-[[data-slot=input-group-control]:disabled]:bg-muted',
        className,
      )}
      {...props}
    />
  );
}

const addonVariants = cva(
  'flex cursor-text items-center gap-2 text-sm font-medium text-muted-foreground select-none [&>svg]:size-4 [&>svg]:shrink-0',
  {
    variants: {
      align: {
        'inline-start': 'order-first shrink-0 ps-3 has-[>button]:ps-1',
        'inline-end': 'order-last shrink-0 pe-3 has-[>button]:pe-1',
        'block-start': 'order-first w-full justify-start px-3 pt-2',
        'block-end': 'order-last w-full justify-start px-3 pb-2',
      },
    },
    defaultVariants: { align: 'inline-start' },
  },
);

/** What goes before, after, above or below the control. A press on it goes to the control. */
function InputGroupAddon({
  className,
  align = 'inline-start',
  onClick,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof addonVariants>) {
  return (
    // A shortcut for the pointer only: from the keyboard the control is reached with Tab.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(addonVariants({ align }), className)}
      onClick={(event) => {
        onClick?.(event);
        if ((event.target as HTMLElement).closest('button, a, input, select, textarea')) return;
        event.currentTarget.parentElement?.querySelector<HTMLElement>(CONTROL)?.focus();
      }}
      {...props}
    />
  );
}

const buttonSizes = cva('gap-1 text-sm', {
  variants: {
    size: {
      xs: 'h-7 rounded-sm px-2',
      sm: 'h-8 rounded-sm px-3',
      'icon-xs': 'size-7 rounded-sm p-0 pointer-coarse:min-w-11',
      'icon-sm': 'size-8 rounded-sm p-0 pointer-coarse:min-w-11',
    },
  },
  defaultVariants: { size: 'xs' },
});

/** `type="button"` unless said otherwise. An icon button needs an `aria-label`. */
function InputGroupButton({
  className,
  type = 'button',
  variant = 'ghost',
  size = 'xs',
  ...props
}: Omit<ButtonProps, 'size' | 'asChild'> & VariantProps<typeof buttonSizes>) {
  return (
    <Button
      data-slot="input-group-button"
      type={type}
      variant={variant}
      className={cn(buttonSizes({ size }), className)}
      {...props}
    />
  );
}

function InputGroupText({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        'flex items-center gap-2 text-sm text-muted-foreground [&>svg]:size-4',
        className,
      )}
      {...props}
    />
  );
}

// The group draws the border and the ring: the control draws none.
const controlClasses =
  'min-w-0 flex-1 border-0 bg-transparent ring-offset-0 focus-visible:ring-0 focus-visible:ring-offset-0';

// Field.Control around our own Input: inside a `Field` it takes its name, hint and
// error; outside one it is just the input.
function InputGroupInput({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <BaseField.Control
      render={<Input />}
      data-slot="input-group-control"
      className={cn(controlClasses, 'h-full', className)}
      {...(props as React.ComponentProps<typeof BaseField.Control>)}
    />
  );
}

function InputGroupTextarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <BaseField.Control
      render={<Textarea />}
      data-slot="input-group-control"
      className={cn(controlClasses, 'w-full flex-auto resize-none', className)}
      {...(props as React.ComponentProps<typeof BaseField.Control>)}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
};
