/**
 * CodeBlock — code to read and copy: a title, a copy button that says when it
 * failed, and lines that can be numbered or marked. No syntax highlighting.
 *
 * Parts, class names and `data-slot` names adapted from shadcn/ui
 * (https://github.com/shadcn-ui/ui), under its licence:
 *
 * MIT License. Copyright (c) 2023 shadcn
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in the
 * Software without restriction, including without limitation the rights to use,
 * copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the
 * Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN
 * AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
 * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import * as React from 'react';
import { CheckIcon, CopyIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/components/ui/button';

function CodeBlock({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block"
      className={cn(
        'relative flex w-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface-container-low text-sm text-foreground',
        // Actions with no header float over the code: keep the first line clear of them.
        '[&:has(>[data-slot=code-block-actions])>[data-slot=code-block-content]]:pe-14',
        className,
      )}
      {...props}
    />
  );
}

function CodeBlockHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-x-2 border-b border-border py-1 ps-4 pe-2 text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

function CodeBlockTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-title"
      className={cn('min-w-0 flex-1 truncate py-1 font-medium text-foreground', className)}
      {...props}
    />
  );
}

function CodeBlockActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn(
        'ms-auto flex shrink-0 items-center justify-end gap-2 [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10',
        // A failed copy takes a row of its own: the code to select by hand stays in sight.
        'has-[[data-slot=code-block-copy-error]]:basis-full [[data-slot=code-block]>&]:has-[[data-slot=code-block-copy-error]]:static [[data-slot=code-block]>&]:has-[[data-slot=code-block-copy-error]]:px-2 [[data-slot=code-block]>&]:has-[[data-slot=code-block-copy-error]]:pt-2',
        className,
      )}
      {...props}
    />
  );
}

export interface CodeBlockCopyButtonProps extends Omit<ButtonProps, 'value' | 'children'> {
  /** The text that is copied. */
  value: string;
  /** @default 'Copy code' */
  label?: string;
  /** @default 'Copied' */
  copiedLabel?: string;
  /** Shown and read when the browser would not copy. */
  failedLabel?: string;
}

const never = () => () => {};

/**
 * Copies `value`. "Copied" lasts two seconds; a failure stays until the next try,
 * because whoever pressed still has to copy by hand.
 */
function CodeBlockCopyButton({
  value,
  label = 'Copy code',
  copiedLabel = 'Copied',
  failedLabel = 'Could not copy. Select the code and copy it.',
  className,
  onClick,
  disabled,
  ...props
}: CodeBlockCopyButtonProps) {
  const [state, setState] = React.useState<'idle' | 'copied' | 'failed'>('idle');
  // The button is in the HTML before its script: off until a press can be answered.
  const ready = React.useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

  React.useEffect(() => {
    if (state !== 'copied') return undefined;
    const timeout = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timeout);
  }, [state]);

  async function copy() {
    // Empty first: the same words twice would not be read the second time.
    setState('idle');
    try {
      // Without https there is no `navigator.clipboard`, and this throws too.
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <>
      <span role="status" className="sr-only">
        {state === 'copied' ? copiedLabel : state === 'failed' ? failedLabel : ''}
      </span>
      {state === 'failed' && (
        <span
          data-slot="code-block-copy-error"
          aria-hidden="true"
          className="min-w-0 text-end text-xs text-destructive"
        >
          {failedLabel}
        </span>
      )}
      <Button
        data-slot="code-block-copy-button"
        type="button"
        variant="outline"
        size="icon"
        className={cn('size-8 shrink-0', className)}
        aria-label={state === 'copied' ? copiedLabel : label}
        disabled={disabled || !ready}
        onClick={(event) => {
          onClick?.(event);
          void copy();
        }}
        {...props}
      >
        {state === 'copied' ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
      </Button>
    </>
  );
}

export interface CodeBlockContentProps extends React.ComponentProps<'pre'> {
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Number the lines. A string is split into lines; else pass `CodeBlockLine`s. */
  lineNumbers?: boolean;
  /** The number of the first line. @default 1 */
  startLine?: number;
}

/** The code. It takes the keyboard, so that what scrolls can be reached. */
function CodeBlockContent({
  className,
  children,
  style,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  'aria-label': name = 'Code',
  ...props
}: CodeBlockContentProps) {
  return (
    <pre
      data-slot="code-block-content"
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
      dir="ltr"
      role="group"
      aria-label={name}
      // Code that scrolls must take the keyboard (axe: scrollable-region-focusable).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      className={cn(
        'min-w-0 overflow-auto p-4 text-start font-mono leading-relaxed focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-wrap:wrap-anywhere data-wrap:whitespace-pre-wrap',
        className,
      )}
      {...props}
    >
      <code data-slot="code-block-code" className="block w-max min-w-full in-data-wrap:w-auto">
        {lineNumbers && typeof children === 'string'
          ? children
              .replace(/\n$/, '')
              .split('\n')
              .map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
          : children}
      </code>
    </pre>
  );
}

const lineVariants = {
  default: '',
  highlighted: 'bg-muted',
  // A sign beside the line: colour alone would not say which is which.
  added: "bg-success/15 after:content-['+']",
  removed: "bg-destructive/10 after:content-['−']",
};

/** One line: numbered inside `lineNumbers`, or marked with `variant`. */
function CodeBlockLine({
  className,
  variant = 'default',
  children,
  ...props
}: React.ComponentProps<'span'> & { variant?: keyof typeof lineVariants }) {
  return (
    <span
      data-slot="code-block-line"
      data-variant={variant}
      className={cn(
        'relative -mx-4 flex px-4 after:absolute after:start-1.5 after:select-none',
        'in-data-numbered:gap-3 in-data-numbered:[counter-increment:line] in-data-numbered:before:min-w-6 in-data-numbered:before:shrink-0 in-data-numbered:before:text-end in-data-numbered:before:text-muted-foreground in-data-numbered:before:select-none in-data-numbered:before:content-[counter(line)]',
        lineVariants[variant],
        className,
      )}
      {...props}
    >
      {/* An empty line holds a line break, so that copying by hand keeps it. */}
      <span className="min-w-0">{children || '\n'}</span>
    </span>
  );
}

function CodeBlockFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        'flex min-w-0 items-center gap-2 border-t border-border px-4 py-2 text-xs text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

export {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
};
