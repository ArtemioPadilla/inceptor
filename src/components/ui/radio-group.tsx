import * as React from 'react';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Radio as BaseRadio } from '@base-ui/react/radio';

import { cn } from '@/lib/utils';

// Radio group built on Base UI's RadioGroup + Radio primitives (NOT Radix).
const RadioGroup = React.forwardRef<
  React.ComponentRef<typeof BaseRadioGroup>,
  React.ComponentPropsWithoutRef<typeof BaseRadioGroup>
>(({ className, ...props }, ref) => (
  <BaseRadioGroup
    data-slot="radio-group"
    ref={ref}
    className={cn('grid gap-2', className)}
    {...props}
  />
));
RadioGroup.displayName = 'RadioGroup';

const RadioGroupItem = React.forwardRef<
  React.ComponentRef<typeof BaseRadio.Root>,
  React.ComponentPropsWithoutRef<typeof BaseRadio.Root>
>(({ className, ...props }, ref) => (
  <BaseRadio.Root
    data-slot="radio-group-item"
    ref={ref}
    className={cn(
      // A 24 px target (VIS-9) around a smaller circle, as in checkbox.tsx.
      'group/radio peer -m-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full',
      'focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-(--state-disabled)',
      className,
    )}
    {...props}
  >
    <span
      aria-hidden="true"
      className={cn(
        'flex size-4 items-center justify-center rounded-full border border-primary ring-offset-background',
        'group-focus-visible/radio:ring-2 group-focus-visible/radio:ring-ring group-focus-visible/radio:ring-offset-2',
        'group-has-[:focus-visible]/radio:ring-2 group-has-[:focus-visible]/radio:ring-ring group-has-[:focus-visible]/radio:ring-offset-2',
        'group-data-[checked]/radio:bg-primary',
      )}
    >
      <BaseRadio.Indicator
        data-slot="radio-group-indicator"
        className="flex items-center justify-center"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
      </BaseRadio.Indicator>
    </span>
  </BaseRadio.Root>
));
RadioGroupItem.displayName = 'RadioGroupItem';

export { RadioGroup, RadioGroupItem };
