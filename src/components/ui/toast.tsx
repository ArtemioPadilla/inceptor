import * as React from 'react';
import { Toast as BaseToast } from '@base-ui/react/toast';
import { cva, type VariantProps } from 'class-variance-authority';
import { XIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { withSlot } from '@/lib/with-slot';

// Toast built on Base UI's Toast primitive instead of the Radix UI toast package.
// createToastManager enables imperative usage outside React components.

export const toastManager = BaseToast.createToastManager();

const toastVariants = cva(
  'group pointer-events-auto flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-4 pr-8 shadow-lg',
  {
    variants: {
      variant: {
        default: 'glass border border-[var(--glass-rim,var(--border))] text-foreground',
        destructive: 'border-destructive bg-destructive text-destructive-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type ToastVariant = VariantProps<typeof toastVariants>['variant'];

export interface ToastData {
  variant?: ToastVariant;
}

// The parts, named as shadcn/ui names them; also the re-exports for its API.
export const ToastProvider = BaseToast.Provider;
export const ToastViewport = withSlot(BaseToast.Viewport, 'toast-viewport');
export const ToastRoot = withSlot(BaseToast.Root, 'toast');
export const ToastTitle = withSlot(BaseToast.Title, 'toast-title');
export const ToastDescription = withSlot(BaseToast.Description, 'toast-description');
export const ToastClose = withSlot(BaseToast.Close, 'toast-close');
export const ToastAction = withSlot(BaseToast.Action, 'toast-action');

// Inner component that calls useToastManager (must be inside Provider)
function ToastList() {
  const { toasts } = BaseToast.useToastManager();

  return (
    <>
      {toasts.map((toast) => {
        const typedToast = toast as BaseToast.Root.ToastObject<ToastData>;
        return (
          // Root goes directly inside the Viewport (Base UI's canonical toast
          // pattern). `.bui-toast` (global.css) handles absolute placement +
          // index/offset stacking + enter/exit; no Toast.Positioner (that is
          // for anchored popovers and pushed the toast off-screen here).
          <ToastRoot
            key={toast.id}
            toast={toast}
            className={cn(
              'bui-toast',
              // Base UI stores custom data under .data, not at the top level (TS2339).
              toastVariants({ variant: typedToast.data?.variant }),
            )}
          >
            <div data-slot="toast-content" className="grid gap-1">
              {toast.title && (
                <ToastTitle className="text-sm font-semibold">{toast.title}</ToastTitle>
              )}
              {toast.description && (
                <ToastDescription className="text-sm opacity-90">
                  {toast.description}
                </ToastDescription>
              )}
              {toast.actionProps && (
                <ToastAction className="mt-1 inline-flex min-h-6 w-fit items-center rounded-md border border-current px-2 text-sm font-medium outline-hidden focus-visible:ring-2 focus-visible:ring-ring" />
              )}
            </div>
            <ToastClose
              aria-label="Close notification"
              className="absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-hidden focus:ring-2 group-hover:opacity-100 pointer-coarse:opacity-100"
            >
              <XIcon className="h-4 w-4" />
            </ToastClose>
          </ToastRoot>
        );
      })}
    </>
  );
}

interface ToasterProps {
  className?: string;
}

// Toaster mounts the Provider+Viewport pair. Place once in your layout.
export function Toaster({ className }: ToasterProps) {
  return (
    <BaseToast.Provider toastManager={toastManager}>
      <ToastViewport
        className={cn(
          // Fixed bottom-right container; toasts stack absolutely inside it.
          'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[100] w-[calc(100%-2rem)] sm:w-[380px]',
          className,
        )}
      >
        <ToastList />
      </ToastViewport>
    </BaseToast.Provider>
  );
}

// Convenience function to add a toast imperatively from anywhere in the app.
//
// An error must interrupt: a destructive toast gets Base UI's `priority: 'high'`
// unless the caller chose a priority. Base UI then announces it once through a
// visually hidden role="alert" and hides the visible copy from assistive
// technology, so it is heard once, assertively; every other toast stays in the
// polite viewport (#375).
export function toast(options: Parameters<typeof toastManager.add>[0]) {
  const data = options.data as ToastData | undefined;
  const priority = options.priority ?? (data?.variant === 'destructive' ? 'high' : undefined);
  return toastManager.add(priority ? { ...options, priority } : options);
}
