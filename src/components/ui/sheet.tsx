import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui-components/react/dialog';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

// Sheet — a side-anchored dialog (drawer) built on Base UI's Dialog primitive.
// Useful for mobile navigation and side panels.
const Sheet = BaseDialog.Root;
const SheetTrigger = BaseDialog.Trigger;
const SheetClose = BaseDialog.Close;

const sheetVariants = cva(
  'fixed z-50 flex flex-col gap-4 glass p-6 shadow-lg transition-[opacity,translate] duration-(--duration-dialog) ease-drawer data-[ending-style]:duration-(--duration-exit) motion-reduce:transition-opacity motion-reduce:data-[starting-style]:opacity-0 motion-reduce:data-[ending-style]:opacity-0',
  {
    variants: {
      side: {
        right:
          'inset-y-0 right-0 h-full w-3/4 max-w-sm border-l pt-[max(1.5rem,env(safe-area-inset-top))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full',
        left: 'inset-y-0 left-0 h-full w-3/4 max-w-sm border-r pt-[max(1.5rem,env(safe-area-inset-top))] pl-[max(1.5rem,env(safe-area-inset-left))] pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full',
        top: 'inset-x-0 top-0 border-b pt-[max(1.5rem,env(safe-area-inset-top))] data-[starting-style]:-translate-y-full data-[ending-style]:-translate-y-full',
        bottom:
          'inset-x-0 bottom-0 max-h-[90dvh] border-t pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full',
      },
    },
    defaultVariants: { side: 'right' },
  },
);

/** How far down (share of the sheet's height, at least 80 px) a drag must go to close it. */
const DISMISS_SHARE = 0.25;
const DISMISS_MIN_PX = 80;

/** True when a drag of `dy` px on a sheet `height` px tall should close it. */
export function shouldDismiss(dy: number, height: number): boolean {
  return dy >= Math.max(DISMISS_MIN_PX, height * DISMISS_SHARE);
}

/** Moves the sheet with the finger (no transition), or hands it back to its CSS (`null`). */
function followDrag(el: HTMLElement | null, dy: number | null): void {
  if (!el) return;
  el.style.transition = dy === null ? '' : 'none';
  el.style.translate = dy === null ? '' : `0 ${Math.max(0, dy)}px`;
}

/**
 * The grabber of a bottom sheet (Apple HIG, Sheets): drag it down to close
 * the sheet, or tap it, or focus it and press Enter: it is the sheet's close
 * button, so dragging is never the only way. A short drag springs back.
 */
function SheetGrabber({
  popup,
  label = 'Close',
}: {
  popup: React.RefObject<HTMLElement | null>;
  label?: string;
}) {
  const drag = React.useRef<{ y: number; dy: number; id: number } | null>(null);
  const suppress = React.useRef(false);
  const move = (dy: number | null) => followDrag(popup.current, dy);
  return (
    <BaseDialog.Close
      aria-label={label}
      data-slot="sheet-grabber"
      className="-mt-4 mb-1 flex h-6 w-full touch-none cursor-grab items-center justify-center rounded-sm active:cursor-grabbing focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      onPointerDown={(e) => {
        suppress.current = false;
        drag.current = { y: e.clientY, dy: 0, id: e.pointerId };
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current || drag.current.id !== e.pointerId) return;
        drag.current.dy = e.clientY - drag.current.y;
        if (drag.current.dy > 4) move(drag.current.dy);
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (!d || d.id !== e.pointerId) return;
        const height = popup.current?.getBoundingClientRect().height ?? 0;
        // A drag that falls short springs back and must not close by its click.
        if (d.dy > 4 && !shouldDismiss(d.dy, height)) suppress.current = true;
        move(null);
      }}
      onPointerCancel={() => {
        drag.current = null;
        move(null);
      }}
      onClickCapture={(e) => {
        if (!suppress.current) return;
        suppress.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <span aria-hidden="true" className="h-1.5 w-9 rounded-full bg-muted-foreground/40" />
    </BaseDialog.Close>
  );
}

const SheetContent = React.forwardRef<
  React.ComponentRef<typeof BaseDialog.Popup>,
  React.ComponentPropsWithoutRef<typeof BaseDialog.Popup> &
    VariantProps<typeof sheetVariants> & {
      /** Accessible name of a bottom sheet's grabber (its close button). */
      grabberLabel?: string;
    }
>(({ className, side = 'right', grabberLabel, children, ...props }, ref) => {
  const popup = React.useRef<HTMLDivElement | null>(null);
  const setRef = (node: HTMLDivElement | null) => {
    popup.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-black/80 transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
      <BaseDialog.Popup ref={setRef} className={cn(sheetVariants({ side }), className)} {...props}>
        {side === 'bottom' && <SheetGrabber popup={popup} label={grabberLabel} />}
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
});
SheetContent.displayName = 'SheetContent';

function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5', className)} {...props} />;
}

const SheetTitle = React.forwardRef<
  React.ComponentRef<typeof BaseDialog.Title>,
  React.ComponentPropsWithoutRef<typeof BaseDialog.Title>
>(({ className, ...props }, ref) => (
  <BaseDialog.Title ref={ref} className={cn('text-lg font-semibold', className)} {...props} />
));
SheetTitle.displayName = 'SheetTitle';

const SheetDescription = React.forwardRef<
  React.ComponentRef<typeof BaseDialog.Description>,
  React.ComponentPropsWithoutRef<typeof BaseDialog.Description>
>(({ className, ...props }, ref) => (
  <BaseDialog.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
SheetDescription.displayName = 'SheetDescription';

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetDescription };
