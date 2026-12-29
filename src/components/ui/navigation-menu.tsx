import * as React from 'react';
import { NavigationMenu as BaseNavigationMenu } from '@base-ui/react/navigation-menu';
import { ChevronDownIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { withSlot } from '@/lib/with-slot';

// Navigation menu built on Base UI's NavigationMenu primitive (NOT Radix).
// Top nav with flyout panels.
const NavigationMenu = React.forwardRef<
  React.ComponentRef<typeof BaseNavigationMenu.Root>,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Root>
>(({ className, children, ...props }, ref) => (
  <BaseNavigationMenu.Root
    data-slot="navigation-menu"
    ref={ref}
    className={cn('relative', className)}
    {...props}
  >
    {children}
    <BaseNavigationMenu.Portal>
      <BaseNavigationMenu.Positioner sideOffset={8} className="z-50">
        <BaseNavigationMenu.Popup className="origin-[var(--transform-origin)] rounded-md border border-[var(--glass-rim,var(--border))] glass [--glass-base:var(--popover)] text-popover-foreground shadow-md transition-[opacity,scale] duration-(--duration-menu) ease-out data-[ending-style]:duration-(--duration-exit) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-[opacity]">
          {/* design-slop-ignore layout-transition: the viewport resizes between panels of different sizes. */}
          <BaseNavigationMenu.Viewport className="relative h-[var(--popup-height)] w-[var(--popup-width)] overflow-hidden transition-[width,height] duration-(--duration-menu) motion-reduce:transition-none" />
        </BaseNavigationMenu.Popup>
      </BaseNavigationMenu.Positioner>
    </BaseNavigationMenu.Portal>
  </BaseNavigationMenu.Root>
));
NavigationMenu.displayName = 'NavigationMenu';

const NavigationMenuList = React.forwardRef<
  React.ComponentRef<typeof BaseNavigationMenu.List>,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.List>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.List
    data-slot="navigation-menu-list"
    ref={ref}
    className={cn('flex items-center gap-1', className)}
    {...props}
  />
));
NavigationMenuList.displayName = 'NavigationMenuList';

const NavigationMenuItem = withSlot(BaseNavigationMenu.Item, 'navigation-menu-item');

const NavigationMenuTrigger = React.forwardRef<
  React.ComponentRef<typeof BaseNavigationMenu.Trigger>,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Trigger>
>(({ className, children, ...props }, ref) => (
  <BaseNavigationMenu.Trigger
    data-slot="navigation-menu-trigger"
    ref={ref}
    className={cn(
      'inline-flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium outline-hidden transition-colors',
      'focus-visible:ring-2 focus-visible:ring-ring',
      'hover:bg-accent hover:text-accent-foreground data-[popup-open]:bg-accent',
      className,
    )}
    {...props}
  >
    {children}
    <ChevronDownIcon className="h-3.5 w-3.5 transition-transform data-[popup-open]:rotate-180 motion-reduce:transition-none" />
  </BaseNavigationMenu.Trigger>
));
NavigationMenuTrigger.displayName = 'NavigationMenuTrigger';

const NavigationMenuContent = React.forwardRef<
  React.ComponentRef<typeof BaseNavigationMenu.Content>,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Content>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.Content
    data-slot="navigation-menu-content"
    ref={ref}
    className={cn('w-64 p-3', className)}
    {...props}
  />
));
NavigationMenuContent.displayName = 'NavigationMenuContent';

const NavigationMenuLink = React.forwardRef<
  React.ComponentRef<typeof BaseNavigationMenu.Link>,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Link>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.Link
    data-slot="navigation-menu-link"
    ref={ref}
    className={cn(
      'block rounded-md px-3 py-2 text-sm outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring',
      className,
    )}
    {...props}
  />
));
NavigationMenuLink.displayName = 'NavigationMenuLink';

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
};
