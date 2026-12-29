import * as React from 'react';
import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';
import { withSlot } from '@/lib/with-slot';
import { BackCloses } from './back-closes';

type Side = 'top' | 'right' | 'bottom' | 'left';

/** A sheet leaves by the edge it came from: the swipe that closes it, per side. */
const SWIPE = { top: 'up', right: 'right', bottom: 'down', left: 'left' } as const;

/** Base UI's root needs the swipe direction; the side is a prop of the content. */
const SheetSideContext = React.createContext<(side: Side) => void>(() => {});

/**
 * Sheet — a panel from an edge of the screen, built on Base UI's Drawer: a
 * dialog (focus, Escape, scroll lock) that also follows the finger. It closes
 * when it is dragged past half its size or flicked, and springs back otherwise.
 * Useful for mobile navigation, filters and side panels.
 */
function Sheet(props: Omit<React.ComponentProps<typeof BaseDrawer.Root>, 'swipeDirection'>) {
  const [side, setSide] = React.useState<Side>('right');
  return (
    <SheetSideContext.Provider value={setSide}>
      <BaseDrawer.Root {...props} swipeDirection={SWIPE[side]} />
    </SheetSideContext.Provider>
  );
}
const SheetTrigger = withSlot(BaseDrawer.Trigger, 'sheet-trigger');
const SheetClose = withSlot(BaseDrawer.Close, 'sheet-close');

const sheetVariants = cva(
  // While a finger is down the sheet is the finger: no transition. Base UI moves it with an
  // inline `transform`, so everything here uses `transform`: `translate` would add to it.
  // On release it leaves at the speed of the gesture (--drawer-swipe-strength shortens the
  // exit of a flick). `after:` on the bottom sheet fills the gap when it is pulled up.
  'pointer-events-auto fixed z-50 flex flex-col gap-4 glass p-6 shadow-lg [transform:translate3d(var(--drawer-swipe-movement-x,0px),var(--drawer-swipe-movement-y,0px),0)] transition-[opacity,transform] duration-(--duration-dialog) ease-drawer data-[swiping]:transition-none data-[ending-style]:duration-[calc(var(--duration-exit)*var(--drawer-swipe-strength,1))] motion-reduce:transition-opacity motion-reduce:data-[starting-style]:[transform:none] motion-reduce:data-[starting-style]:opacity-0 motion-reduce:data-[ending-style]:[transform:none] motion-reduce:data-[ending-style]:opacity-0',
  {
    variants: {
      side: {
        right:
          'inset-y-0 right-0 h-full w-3/4 max-w-sm border-l pt-[max(1.5rem,env(safe-area-inset-top))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[starting-style]:[transform:translateX(100%)] data-[ending-style]:[transform:translateX(100%)]',
        left: 'inset-y-0 left-0 h-full w-3/4 max-w-sm border-r pt-[max(1.5rem,env(safe-area-inset-top))] pl-[max(1.5rem,env(safe-area-inset-left))] pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[starting-style]:[transform:translateX(-100%)] data-[ending-style]:[transform:translateX(-100%)]',
        top: 'inset-x-0 top-0 border-b pt-[max(1.5rem,env(safe-area-inset-top))] data-[starting-style]:[transform:translateY(-100%)] data-[ending-style]:[transform:translateY(-100%)]',
        bottom:
          'inset-x-0 bottom-0 max-h-[90dvh] border-t after:absolute after:inset-x-0 after:top-[calc(100%-2px)] after:h-16 after:bg-background pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[starting-style]:[transform:translateY(100%)] data-[ending-style]:[transform:translateY(100%)]',
      },
    },
    defaultVariants: { side: 'right' },
  },
);

/**
 * The grabber of a bottom sheet (Apple HIG, Sheets). The strip can be dragged
 * with a mouse too; the handle in its middle is the sheet's close button, so a
 * tap or Enter does what the drag does.
 */
function SheetGrabber({ label = 'Close' }: { label?: string }) {
  return (
    <div
      data-slot="sheet-grabber"
      className="-mt-4 mb-1 flex h-6 cursor-grab justify-center active:cursor-grabbing"
    >
      <BaseDrawer.Close
        aria-label={label}
        className="flex h-6 w-24 cursor-pointer items-center justify-center rounded-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden="true" className="h-1.5 w-9 rounded-full bg-muted-foreground/40" />
      </BaseDrawer.Close>
    </div>
  );
}

const SheetContent = React.forwardRef<
  React.ComponentRef<typeof BaseDrawer.Popup>,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Popup> &
    VariantProps<typeof sheetVariants> & {
      /** Accessible name of a bottom sheet's grabber (its close button). */
      grabberLabel?: string;
    }
>(({ className, side: sideProp, grabberLabel, children, ...props }, ref) => {
  const side = sideProp ?? 'right';
  const setSide = React.useContext(SheetSideContext);
  React.useLayoutEffect(() => setSide(side), [setSide, side]);
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop
        data-slot="sheet-overlay"
        className="fixed inset-0 z-50 bg-black/80 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity data-[swiping]:transition-none data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
      />
      {/* The viewport reads the gestures; the page behind keeps its own clicks. */}
      <BaseDrawer.Viewport className="pointer-events-none fixed inset-0 z-50">
        <BaseDrawer.Popup
          data-slot="sheet-content"
          ref={ref}
          className={cn(sheetVariants({ side }), className)}
          {...props}
        >
          {side === 'bottom' && <SheetGrabber label={grabberLabel} />}
          {/* Inside Content a mouse selects text; a finger still drags the sheet. */}
          {/* It scrolls when it is taller than the sheet; the negative margin leaves room for
              focus rings and puts the scrollbar at the edge. */}
          <BaseDrawer.Content
            data-slot="sheet-body"
            className="-mx-6 -my-1 flex min-h-0 flex-auto flex-col gap-[inherit] overflow-y-auto overscroll-contain px-6 py-1"
          >
            {children}
          </BaseDrawer.Content>
          <BackCloses Close={BaseDrawer.Close} />
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
});
SheetContent.displayName = 'SheetContent';

function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-slot="sheet-header" className={cn('flex flex-col gap-1.5', className)} {...props} />
  );
}

const SheetTitle = React.forwardRef<
  React.ComponentRef<typeof BaseDrawer.Title>,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Title>
>(({ className, ...props }, ref) => (
  <BaseDrawer.Title
    data-slot="sheet-title"
    ref={ref}
    className={cn('text-lg font-semibold', className)}
    {...props}
  />
));
SheetTitle.displayName = 'SheetTitle';

const SheetDescription = React.forwardRef<
  React.ComponentRef<typeof BaseDrawer.Description>,
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Description>
>(({ className, ...props }, ref) => (
  <BaseDrawer.Description
    data-slot="sheet-description"
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
SheetDescription.displayName = 'SheetDescription';

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetDescription };
