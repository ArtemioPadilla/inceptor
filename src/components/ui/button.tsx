import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2Icon } from 'lucide-react';

import { cn } from '@/lib/utils';

// Minimal Slot implementation: merges props onto a single React child element,
// replacing the Radix Slot to keep this component Radix-free.
// React 19 allows ref as a regular prop, so we accept it explicitly and pass
// it through cloneElement so the asChild path also forwards ref correctly.
function Slot({
  children,
  ref,
  ...slotProps
}: React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode; ref?: React.Ref<HTMLElement> }) {
  if (React.isValidElement(children)) {
    return React.cloneElement(children, {
      ...slotProps,
      // Child props win for event handlers; className is merged.
      // Cast required: children.props is typed as {} which TS won't spread directly (TS2698).
      ...(children.props as Record<string, unknown>),
      // Forward the ref so the parent's ref reaches the actual DOM element.
      ref,
      className: cn(
        (slotProps as { className?: string }).className,
        (children.props as { className?: string }).className,
      ),
    } as Record<string, unknown>);
  }
  return <>{children}</>;
}

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md pointer-coarse:min-h-11 text-sm font-medium ring-offset-background transition-[color,background-color,border-color,box-shadow,scale] duration-(--duration-press) ease-out active:not-disabled:scale-[0.97] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 state-layer disabled:pointer-events-none disabled:opacity-(--state-disabled) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        destructive:
          'bg-destructive text-destructive-foreground',
        outline:
          'border border-input bg-background text-foreground',
        secondary:
          'bg-secondary text-secondary-foreground',
        ghost: 'text-foreground',
        // A link has no fill: no state layer, an underline instead.
        link: 'text-primary underline-offset-4 hover:underline after:hidden',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10 pointer-coarse:min-w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /**
   * The action is running. Unlike `disabled`, the button keeps the focus (which a
   * failed action would otherwise have lost) and says it is busy; it cannot be
   * activated again. Change its label too: "Send" → "Sending…".
   */
  pending?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, pending, onClick, children, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot
          data-slot="button"
          ref={ref as React.Ref<HTMLElement>}
          className={cn(buttonVariants({ variant, size, className }))}
          {...(props as React.HTMLAttributes<HTMLElement>)}
          onClick={onClick as React.MouseEventHandler<HTMLElement> | undefined}
        >
          {children}
        </Slot>
      );
    }
    return (
      <button
        data-slot="button"
        className={cn(
          buttonVariants({ variant, size, className }),
          pending && 'cursor-progress opacity-(--state-disabled) active:not-disabled:scale-100',
        )}
        ref={ref}
        {...props}
        aria-disabled={pending || props['aria-disabled']}
        aria-busy={pending || props['aria-busy']}
        // preventDefault also stops the form: Enter in a field "clicks" its submit button.
        onClick={pending ? (e) => e.preventDefault() : onClick}
      >
        {pending && <Loader2Icon className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
