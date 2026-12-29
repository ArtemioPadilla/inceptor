import * as React from 'react';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { CheckIcon, MinusIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

// Checkbox built on Base UI's Checkbox primitive (NOT Radix). shadcn-compatible.
// Base UI sets data-[indeterminate] on the Root when indeterminate=true, and
// data-[checked] when checked. We render different icons per state via the
// Indicator's render prop which receives { checked, indeterminate }.
const Checkbox = React.forwardRef<
  React.ComponentRef<typeof BaseCheckbox.Root>,
  React.ComponentPropsWithoutRef<typeof BaseCheckbox.Root>
>(({ className, ...props }, ref) => (
  <BaseCheckbox.Root
    data-slot="checkbox"
    ref={ref}
    className={cn(
      // The target is 24 px at every density (VIS-9) and the box drawn in it is
      // smaller. The negative margin leaves the box about where it would sit alone.
      'group/checkbox peer -m-1 inline-flex size-6 shrink-0 items-center justify-center rounded-sm',
      'focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-(--state-disabled)',
      className,
    )}
    {...props}
  >
    <span
      aria-hidden="true"
      className={cn(
        'flex size-4 items-center justify-center rounded-sm border border-primary ring-offset-background',
        'group-focus-visible/checkbox:ring-2 group-focus-visible/checkbox:ring-ring group-focus-visible/checkbox:ring-offset-2',
        'group-has-[:focus-visible]/checkbox:ring-2 group-has-[:focus-visible]/checkbox:ring-ring group-has-[:focus-visible]/checkbox:ring-offset-2',
        'group-data-[checked]/checkbox:bg-primary group-data-[checked]/checkbox:text-primary-foreground',
        'group-data-[indeterminate]/checkbox:bg-primary group-data-[indeterminate]/checkbox:text-primary-foreground',
      )}
    >
      <BaseCheckbox.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {/* Show Minus for indeterminate, Check for checked */}
            {state.indeterminate ? (
              <MinusIcon className="h-3.5 w-3.5" />
            ) : (
              <CheckIcon className="h-3.5 w-3.5" />
            )}
          </span>
        )}
      />
    </span>
  </BaseCheckbox.Root>
));
Checkbox.displayName = 'Checkbox';

export { Checkbox };
