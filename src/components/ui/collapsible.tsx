import * as React from 'react';
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';

import { cn } from '@/lib/utils';
import { withSlot } from '@/lib/with-slot';

// Collapsible built on Base UI's Collapsible primitive (NOT Radix).
const Collapsible = withSlot(BaseCollapsible.Root, 'collapsible');
const CollapsibleTrigger = withSlot(BaseCollapsible.Trigger, 'collapsible-trigger');

const CollapsibleContent = React.forwardRef<
  React.ComponentRef<typeof BaseCollapsible.Panel>,
  React.ComponentPropsWithoutRef<typeof BaseCollapsible.Panel>
>(({ className, ...props }, ref) => (
  <BaseCollapsible.Panel
    data-slot="collapsible-content"
    ref={ref}
    className={cn(
      'overflow-hidden',
      // design-slop-ignore layout-transition: Base UI measures the panel; height is the only way to open it without a jump.
      'h-[var(--collapsible-panel-height)] transition-[height] duration-(--duration-menu) ease-out',
      'data-[starting-style]:h-0 data-[ending-style]:h-0',
      className,
    )}
    {...props}
  />
));
CollapsibleContent.displayName = 'CollapsibleContent';

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
