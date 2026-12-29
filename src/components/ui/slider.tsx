import * as React from 'react';
import { Slider as BaseSlider } from '@base-ui/react/slider';

import { cn } from '@/lib/utils';

// Slider built on Base UI's Slider primitive (NOT Radix). shadcn-compatible.
const Slider = React.forwardRef<
  React.ComponentRef<typeof BaseSlider.Root>,
  React.ComponentPropsWithoutRef<typeof BaseSlider.Root>
>(({ className, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, ...props }, ref) => (
  <BaseSlider.Root
    data-slot="slider"
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby}
    ref={ref}
    className={cn('relative flex w-full touch-none select-none items-center', className)}
    {...props}
  >
    <BaseSlider.Control className="flex w-full items-center py-3">
      <BaseSlider.Track
        data-slot="slider-track"
        className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary"
      >
        <BaseSlider.Indicator
          data-slot="slider-range"
          className="absolute h-full rounded-full bg-primary"
        />
        {/* The focusable control is the hidden <input> inside Thumb, which reads
            only its own aria-label / aria-labelledby: forward them, or the
            slider has no accessible name (#353). */}
        <BaseSlider.Thumb
          data-slot="slider-thumb"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          className={cn(
            'block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors',
            // Base UI's Thumb hosts a hidden native <input> that receives the
            // actual keyboard focus — :focus-visible never fires on the thumb
            // itself, so the ring must key off the focused descendant.
            'has-[:focus-visible]:outline-hidden has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2',
            'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            'disabled:pointer-events-none disabled:opacity-(--state-disabled)',
          )}
        />
      </BaseSlider.Track>
    </BaseSlider.Control>
  </BaseSlider.Root>
));
Slider.displayName = 'Slider';

export { Slider };
