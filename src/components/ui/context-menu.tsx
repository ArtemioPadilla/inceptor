import * as React from 'react';
import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu';

import { cn } from '@/lib/utils';
import { withSlot } from '@/lib/with-slot';

// Context menu built on Base UI's ContextMenu primitive (NOT Radix). Opens on
// right-click / long-press.
const ContextMenu = BaseContextMenu.Root;
const ContextMenuTrigger = withSlot(BaseContextMenu.Trigger, 'context-menu-trigger');
// Base UI's group label throws outside a group, so a label only becomes one inside.
const InGroup = React.createContext(false);

function ContextMenuGroup(props: React.ComponentProps<typeof BaseContextMenu.Group>) {
  return (
    <InGroup.Provider value={true}>
      <BaseContextMenu.Group data-slot="context-menu-group" {...props} />
    </InGroup.Provider>
  );
}

const ContextMenuContent = React.forwardRef<
  React.ComponentRef<typeof BaseContextMenu.Popup>,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.Popup>
>(({ className, children, ...props }, ref) => (
  <BaseContextMenu.Portal>
    <BaseContextMenu.Positioner className="z-50">
      <BaseContextMenu.Popup
        data-slot="context-menu-content"
        ref={ref}
        className={cn(
          'min-w-[10rem] rounded-md border border-[var(--glass-rim,var(--border))] glass [--glass-base:var(--popover)] p-1 text-popover-foreground shadow-md outline-hidden',
          'origin-[var(--transform-origin)] transition-[opacity,scale] duration-(--duration-menu) ease-out data-[ending-style]:duration-(--duration-exit) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
          className,
        )}
        {...props}
      >
        {children}
      </BaseContextMenu.Popup>
    </BaseContextMenu.Positioner>
  </BaseContextMenu.Portal>
));
ContextMenuContent.displayName = 'ContextMenuContent';

const ContextMenuItem = React.forwardRef<
  React.ComponentRef<typeof BaseContextMenu.Item>,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.Item> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <BaseContextMenu.Item
    data-slot="context-menu-item"
    ref={ref}
    className={cn(
      'state-layer relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden',
      'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-(--state-disabled)',
      inset && 'pl-8',
      className,
    )}
    {...props}
  />
));
ContextMenuItem.displayName = 'ContextMenuItem';

const ContextMenuLabel = React.forwardRef<
  React.ComponentRef<typeof BaseContextMenu.GroupLabel>,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.GroupLabel>
>(({ className, ...props }, ref) => {
  const classes = cn('px-2 py-1.5 text-xs font-semibold text-muted-foreground', className);
  return React.useContext(InGroup) ? (
    <BaseContextMenu.GroupLabel
      data-slot="context-menu-label"
      ref={ref}
      className={classes}
      {...props}
    />
  ) : (
    <div
      data-slot="context-menu-label"
      ref={ref}
      className={classes as string}
      {...(props as React.ComponentProps<'div'>)}
    />
  );
});
ContextMenuLabel.displayName = 'ContextMenuLabel';

function ContextMenuSeparator({ className }: { className?: string }) {
  return (
    <div
      data-slot="context-menu-separator"
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      role="separator"
    />
  );
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuGroup,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
};
