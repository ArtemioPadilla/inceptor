import * as React from 'react';
import { cn } from '@/lib/utils';

// Hand-written label using a native <label> element to avoid the Radix UI label package.
// Matches shadcn's public API and styling conventions.
const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    data-slot="label"
    ref={ref}
    className={cn(
      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-(--state-disabled) peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-(--state-disabled)',
      className,
    )}
    {...props}
  />
));
Label.displayName = 'Label';

export { Label };
