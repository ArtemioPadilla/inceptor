import * as React from 'react';
import { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import { ChevronDownIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { withSlot } from '@/lib/with-slot';

// Accordion built on Base UI's Accordion primitive (NOT Radix).
const Accordion = withSlot(BaseAccordion.Root, 'accordion');

const AccordionItem = React.forwardRef<
  React.ComponentRef<typeof BaseAccordion.Item>,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Item>
>(({ className, ...props }, ref) => (
  <BaseAccordion.Item
    data-slot="accordion-item"
    ref={ref}
    className={cn('border-b border-border', className)}
    {...props}
  />
));
AccordionItem.displayName = 'AccordionItem';

const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof BaseAccordion.Trigger>,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Trigger>
>(({ className, children, ...props }, ref) => (
  <BaseAccordion.Header className="flex">
    <BaseAccordion.Trigger
      data-slot="accordion-trigger"
      ref={ref}
      className={cn(
        'group flex flex-1 items-center justify-between py-4 text-sm font-medium transition-colors',
        'hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
      {...props}
    >
      {children}
      {/* data-panel-open is set on the Trigger by Base UI; group-data-[panel-open] reads it */}
      <ChevronDownIcon
        data-slot="accordion-trigger-icon"
        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-menu) group-data-[panel-open]:rotate-180 motion-reduce:transition-none"
      />
    </BaseAccordion.Trigger>
  </BaseAccordion.Header>
));
AccordionTrigger.displayName = 'AccordionTrigger';

const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof BaseAccordion.Panel>,
  React.ComponentPropsWithoutRef<typeof BaseAccordion.Panel>
>(({ className, children, ...props }, ref) => (
  <BaseAccordion.Panel
    data-slot="accordion-content"
    ref={ref}
    className={cn(
      'overflow-hidden text-sm text-muted-foreground',
      // design-slop-ignore layout-transition: Base UI measures the panel; height is the only way to open it without a jump.
      'h-[var(--accordion-panel-height)] transition-[height] duration-(--duration-menu) ease-out',
      'data-[starting-style]:h-0 data-[ending-style]:h-0 motion-reduce:transition-none',
      className,
    )}
    {...props}
  >
    <div className="pb-4">{children}</div>
  </BaseAccordion.Panel>
));
AccordionContent.displayName = 'AccordionContent';

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
