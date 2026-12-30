import * as React from 'react';
import { Switch as BaseSwitch } from '@base-ui/react/switch';

import { cn } from '@/lib/utils';

// Switch built on Base UI's Switch primitive (NOT Radix). shadcn-compatible.
const Switch = React.forwardRef<
  React.ComponentRef<typeof BaseSwitch.Root>,
  React.ComponentPropsWithoutRef<typeof BaseSwitch.Root>
>(({ className, ...props }, ref) => (
  <BaseSwitch.Root
    data-slot="switch"
    ref={ref}
    className={cn(
      'peer inline-flex h-6 min-h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors',
      'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
      'data-disabled:cursor-not-allowed data-disabled:opacity-(--state-disabled)',
      'data-[checked]:bg-primary data-[unchecked]:bg-input',
      className,
    )}
    {...props}
  >
    <BaseSwitch.Thumb
      data-slot="switch-thumb"
      className={cn(
        'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
        'data-[checked]:translate-x-5 data-[unchecked]:translate-x-0',
      )}
    />
  </BaseSwitch.Root>
));
Switch.displayName = 'Switch';

export { Switch };
