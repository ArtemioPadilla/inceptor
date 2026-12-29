import * as React from 'react';

import { cn } from '@/lib/utils';

// EmptyState — a zero-data / no-results placeholder. Dependency-free.
//
// What an empty screen should do depends on why it is empty (playbook STAGE-1):
//  - `first-run`: nothing exists yet. Teach by doing: one obvious first action,
//    optionally a few `steps` that say what happens next.
//  - `no-results`: a search or filter matched nothing. Never a dead end: say
//    what was searched and offer a way out (`action`, `suggestions`).
//  - `cleared`: everything was done or removed. Confirm, and point onward.
//  - `default`: the plain placeholder.
type EmptyStateKind = 'default' | 'first-run' | 'no-results' | 'cleared';

interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  kind?: EmptyStateKind;
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  /** first-run: what happens next, in order. */
  steps?: React.ReactNode[];
  /** no-results: other things to try (broader terms, related items). */
  suggestions?: React.ReactNode[];
}

function EmptyState({
  kind = 'default',
  icon,
  title,
  description,
  action,
  steps,
  suggestions,
  className,
  ...props
}: EmptyStateProps) {
  // first-run teaches with ordered steps; no-results offers unordered things to try.
  const list = kind === 'first-run' ? steps : kind === 'no-results' ? suggestions : undefined;
  const List = kind === 'first-run' ? 'ol' : 'ul';
  return (
    <div
      data-slot="empty"
      // A result of the person's own query is announced; a resting screen is not.
      role={kind === 'no-results' ? 'status' : undefined}
      data-kind={kind}
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-12 text-center',
        className,
      )}
      {...props}
    >
      {icon && (
        <div
          data-slot="empty-icon"
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground [&>svg]:size-6"
        >
          {icon}
        </div>
      )}
      <p
        data-slot="empty-title"
        className={cn('font-medium text-foreground', kind === 'first-run' && 'text-lg')}
      >
        {title}
      </p>
      {description && (
        <p data-slot="empty-description" className="mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {list && list.length > 0 && (
        <List
          className={cn(
            'mt-4 max-w-sm space-y-1 pl-5 text-left text-sm text-muted-foreground',
            kind === 'first-run' ? 'list-decimal' : 'list-disc',
          )}
        >
          {list.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </List>
      )}
      {action && (
        <div data-slot="empty-content" className="mt-4">
          {action}
        </div>
      )}
    </div>
  );
}

export { EmptyState };
export type { EmptyStateKind };
