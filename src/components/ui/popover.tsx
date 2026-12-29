import * as React from 'react';
import { Popover as BasePopover } from '@base-ui/react/popover';

import { cn } from '@/lib/utils';
import { withSlot } from '@/lib/with-slot';

// Popover built on Base UI's Popover primitive (NOT Radix).
const Popover = BasePopover.Root;
const PopoverTrigger = withSlot(BasePopover.Trigger, 'popover-trigger');
const PopoverClose = BasePopover.Close;

const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof BasePopover.Popup>,
  React.ComponentPropsWithoutRef<typeof BasePopover.Popup> & {
    sideOffset?: number;
    align?: 'start' | 'center' | 'end';
    /** What to place it by, when it is not opened by a `PopoverTrigger`. */
    anchor?: React.ComponentPropsWithoutRef<typeof BasePopover.Positioner>['anchor'];
    /** Stay where it opened, also when the anchor moves. */
    disableAnchorTracking?: boolean;
  }
>(({ className, sideOffset = 8, align = 'center', anchor, disableAnchorTracking, children, ...props }, ref) => (
  <BasePopover.Portal>
    <BasePopover.Positioner
      sideOffset={sideOffset}
      align={align}
      anchor={anchor}
      disableAnchorTracking={disableAnchorTracking}
      className="z-50"
    >
      <BasePopover.Popup
        data-slot="popover-content"
        ref={ref}
        className={cn(
          'w-72 rounded-md border border-[var(--glass-rim,var(--border))] glass [--glass-base:var(--popover)] p-4 text-popover-foreground shadow-md outline-hidden',
          'origin-[var(--transform-origin)] transition-[opacity,scale] duration-(--duration-menu) ease-out data-[ending-style]:duration-(--duration-exit) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[starting-style]:scale-95',
          className,
        )}
        {...props}
      >
        {children}
      </BasePopover.Popup>
    </BasePopover.Positioner>
  </BasePopover.Portal>
));
PopoverContent.displayName = 'PopoverContent';

const PopoverTitle = React.forwardRef<
  React.ComponentRef<typeof BasePopover.Title>,
  React.ComponentPropsWithoutRef<typeof BasePopover.Title>
>(({ className, ...props }, ref) => (
  <BasePopover.Title data-slot="popover-title" ref={ref} className={cn('text-sm font-semibold', className)} {...props} />
));
PopoverTitle.displayName = 'PopoverTitle';

const PopoverDescription = React.forwardRef<
  React.ComponentRef<typeof BasePopover.Description>,
  React.ComponentPropsWithoutRef<typeof BasePopover.Description>
>(({ className, ...props }, ref) => (
  <BasePopover.Description
    data-slot="popover-description"
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
PopoverDescription.displayName = 'PopoverDescription';

export {
  Popover,
  PopoverTrigger,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverDescription,
};
