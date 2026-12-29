/**
 * Form — compound-component shadcn pattern.
 *
 * Uses two intra-island React Contexts (FormFieldContext, FormItemContext)
 * to pass field name / item id down to FormControl, FormLabel,
 * FormDescription, FormMessage. These Contexts NEVER cross an Astro island
 * boundary — the entire <Form>...</Form> composition lives in one file and
 * is hydrated as a single island (per CLAUDE.md "compound-component gotcha").
 *
 * CLAUDE.md's prohibition on React.createContext is specifically about
 * sharing state ACROSS islands. Intra-island Context is the documented
 * pattern for compound components. See:
 *   https://ui.shadcn.com/docs/components/form (Radix original)
 *   CLAUDE.md → "shadcn/ui + Astro: the compound-component gotcha"
 */
import * as React from 'react';
import { Field } from '@base-ui/react/field';
import {
  type ControllerProps,
  type FieldPath,
  type FieldValues,
  FormProvider,
  useFormContext,
  Controller,
} from 'react-hook-form';

import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

// Form built around react-hook-form's FormProvider + Controller, with Base UI's
// Field primitive providing accessibility structure (label → control → error linking).
// Mirrors the shadcn/ui API so consumers don't need to relearn.

// Form is FormProvider re-exported with the same name for shadcn parity.
const Form = FormProvider;

// Context for passing the field name down to FormItem children
type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

// intra-island only — see file header
const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue,
);

// FormField wraps react-hook-form's Controller and provides the field name via context
function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ ...props }: ControllerProps<TFieldValues, TName>) {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
}

// Provides the per-FormItem id that FormLabel/FormControl/FormDescription/
// FormMessage all derive their ids from, so htmlFor/id/aria-describedby stay
// linked — the piece the file header always documented but never actually
// defined until a real axe-core "select-name" critical failure on
// ShowcaseFieldType's demo <select> exposed the gap (see form.test.ts).
type FormItemContextValue = { id: string };
const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue,
);

function useFormField() {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);

  // Guard BEFORE calling getFieldState — if fieldContext.name is undefined
  // (context was never provided), getFieldState would throw or produce garbage.
  if (!fieldContext.name) {
    throw new Error('useFormField must be used within <FormField>');
  }

  const { getFieldState, formState } = useFormContext();
  const fieldState = getFieldState(fieldContext.name, formState);
  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
}

// FormItem wraps Base UI's Field.Root — provides accessibility wiring
const FormItem = React.forwardRef<
  React.ComponentRef<typeof Field.Root>,
  React.ComponentPropsWithoutRef<typeof Field.Root>
>(({ className, ...props }, ref) => {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <Field.Root
        ref={ref}
        data-slot="form-item"
        className={cn('space-y-2', className)}
        {...props}
      />
    </FormItemContext.Provider>
  );
});
FormItem.displayName = 'FormItem';

// FormLabel uses our native Label + marks invalid fields, linked to its
// control via htmlFor/id (see useFormField's formItemId).
const FormLabel = React.forwardRef<
  React.ComponentRef<typeof Label>,
  React.ComponentPropsWithoutRef<typeof Label>
>(({ className, ...props }, ref) => {
  const { error, formItemId } = useFormField();

  return (
    <Label
      ref={ref}
      data-slot="form-label"
      htmlFor={formItemId}
      className={cn(error && 'text-destructive', className)}
      {...props}
    />
  );
});
FormLabel.displayName = 'FormLabel';

// FormControl uses React.cloneElement (the original shadcn pattern) to inject
// a11y props into the consumer-provided child element. We avoid Base UI's
// Field.Control here because it renders a self-closing <input> and cannot
// accept React children — which crashes at SSR when a custom <Input> is passed.
const FormControl = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { children: React.ReactElement }
>(({ children, ...props }, ref) => {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField();

  const childProps = {
    ref,
    id: formItemId,
    'aria-describedby': error
      ? `${formDescriptionId} ${formMessageId}`
      : formDescriptionId,
    'aria-invalid': !!error,
    ...props,
    ...(children.props as Record<string, unknown>),
  };

  return React.cloneElement(children, childProps);
});
FormControl.displayName = 'FormControl';

// FormDescription uses Base UI's Field.Description for a11y
const FormDescription = React.forwardRef<
  React.ComponentRef<typeof Field.Description>,
  React.ComponentPropsWithoutRef<typeof Field.Description>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField();

  return (
    <Field.Description
      ref={ref}
      data-slot="form-description"
      id={formDescriptionId}
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
});
FormDescription.displayName = 'FormDescription';

// FormMessage shows the validation error message from react-hook-form
const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? '') : children;

  if (!body) {
    return null;
  }

  return (
    <p
      ref={ref}
      data-slot="form-message"
      id={formMessageId}
      className={cn('text-sm font-medium text-destructive', className)}
      {...props}
    >
      {body}
    </p>
  );
});
FormMessage.displayName = 'FormMessage';

const never = () => () => {};

/**
 * The button that sends the form. An island's form is in the HTML before its script
 * runs, and sent then the browser would put what was written, a password too, in the
 * address of the page. So it stays off, which also stops Enter in a field, until the
 * script is ready. Give the form `method="post"` too: some browsers bring a button back
 * as it was before a reload.
 */
const FormSubmit = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, 'type' | 'asChild'>>(
  ({ disabled, ...props }, ref) => {
    const ready = React.useSyncExternalStore(
      never,
      () => true,
      () => false,
    );
    return (
      <>
        <noscript>
          <p className="text-sm text-muted-foreground">
            This form needs JavaScript. Turn it on and reload the page.
          </p>
        </noscript>
        {/* The script was blocked or never came, and nothing is left running that could
            say so: CSS shows this after four seconds in the form. */}
        {!ready && (
          <p className="invisible absolute z-10 translate-y-12 rounded-md border border-border bg-popover px-3 py-2 text-sm text-popover-foreground transition-[visibility] duration-0 noscript:hidden [form:focus-within_&]:visible [form:focus-within_&]:delay-[4s]">
            This form is not ready. If this stays here, reload the page.
          </p>
        )}
        <Button ref={ref} type="submit" disabled={disabled || !ready} {...props} />
      </>
    );
  },
);
FormSubmit.displayName = 'FormSubmit';

// Only when nothing has it: the person may be writing somewhere else by now.
const takeFocus = (node: HTMLElement | null) => {
  if (document.activeElement === document.body) node?.focus();
};

/**
 * What takes the place of a form once it was sent. The button that had the focus is
 * gone, so this takes it, and a screen reader reads it.
 */
function FormDone({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      ref={takeFocus}
      role="status"
      tabIndex={-1}
      className={cn('text-sm text-foreground', className)}
      {...props}
    />
  );
}

export {
  Form,
  FormControl,
  FormDescription,
  FormDone,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormSubmit,
  useFormField,
};
