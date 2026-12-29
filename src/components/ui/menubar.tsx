import * as React from 'react';
import { Menubar as BaseMenubar } from '@base-ui/react/menubar';
import { Menu } from '@base-ui/react/menu';

import { cn } from '@/lib/utils';

// Menubar built on Base UI's Menubar + Menu primitives (NOT Radix). Desktop-app
// style menu bar; each top-level menu is a Menu.Root inside the Menubar.
const Menubar = React.forwardRef<
  React.ComponentRef<typeof BaseMenubar>,
  React.ComponentPropsWithoutRef<typeof BaseMenubar>
>(({ className, ...props }, ref) => (
  <BaseMenubar
    data-slot="menubar"
    ref={ref}
    className={cn('flex items-center gap-0.5 rounded-md border border-border bg-card p-1', className)}
    {...props}
  />
));
Menubar.displayName = 'Menubar';

const MenubarMenu = Menu.Root;

const MenubarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof Menu.Trigger>
>(({ className, ...props }, ref) => (
  <Menu.Trigger
    data-slot="menubar-trigger"
    ref={ref}
    className={cn(
      'inline-flex h-8 cursor-pointer select-none items-center rounded px-3 text-sm font-medium outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
      'hover:bg-accent hover:text-accent-foreground data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground',
      className,
    )}
    {...props}
  />
));
MenubarTrigger.displayName = 'MenubarTrigger';

const MenubarContent = React.forwardRef<
  React.ComponentRef<typeof Menu.Popup>,
  React.ComponentPropsWithoutRef<typeof Menu.Popup>
>(({ className, children, ...props }, ref) => (
  <Menu.Portal>
    <Menu.Positioner sideOffset={6} className="z-50">
      <Menu.Popup
        data-slot="menubar-content"
        ref={ref}
        className={cn(
          'min-w-[12rem] rounded-md border border-[var(--glass-rim,var(--border))] glass [--glass-base:var(--popover)] p-1 text-popover-foreground shadow-md outline-hidden',
          'origin-[var(--transform-origin)] transition-[opacity,scale] duration-(--duration-menu) ease-out data-[ending-style]:duration-(--duration-exit) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
          className,
        )}
        {...props}
      >
        {children}
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
));
MenubarContent.displayName = 'MenubarContent';

const MenubarItem = React.forwardRef<
  React.ComponentRef<typeof Menu.Item>,
  React.ComponentPropsWithoutRef<typeof Menu.Item>
>(({ className, ...props }, ref) => (
  <Menu.Item
    data-slot="menubar-item"
    ref={ref}
    className={cn(
      'state-layer relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden',
      'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-(--state-disabled)',
      className,
    )}
    {...props}
  />
));
MenubarItem.displayName = 'MenubarItem';

function MenubarSeparator({ className }: { className?: string }) {
  return <div data-slot="menubar-separator" role="separator" className={cn('-mx-1 my-1 h-px bg-border', className)} />;
}

export { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator };
