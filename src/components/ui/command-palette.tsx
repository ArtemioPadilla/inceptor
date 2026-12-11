import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui-components/react/dialog';
import { SearchIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Kbd } from '@/components/ui/kbd';

// Command palette (⌘K) — a searchable action launcher built on Base UI Dialog
// with a manually-filtered list. Opens on ⌘K / Ctrl+K, or control externally.
//
// Useful before the first keystroke (playbook SRCH-1): with an empty query it
// shows Recent (what this person ran last; persisted when `recentKey` is set)
// and Suggested (`suggested`: labels the product wants to surface), then the
// rest. Arrow keys move through the results; a query with no match says how to
// recover instead of ending in a dead end.
export interface CommandItem {
  label: string;
  hint?: string;
  onSelect?: () => void;
}

interface CommandPaletteProps {
  items: CommandItem[];
  placeholder?: string;
  /** Labels of items to surface before the user types (popular or recommended). */
  suggested?: string[];
  /** localStorage key that remembers the last items run; omit to keep recents for this visit only. */
  recentKey?: string;
  /** Register the global ⌘K / Ctrl+K shortcut. Default true. */
  shortcut?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  finalFocus?: () => HTMLElement;
}

function CommandPalette({
  items,
  placeholder = 'Type a command or search…',
  suggested = [],
  recentKey,
  shortcut = true,
  open: controlledOpen,
  onOpenChange,
  finalFocus,
}: CommandPaletteProps) {
  const [uncontrolled, setUncontrolled] = React.useState(false);
  const open = controlledOpen ?? uncontrolled;
  const setOpen = onOpenChange ?? setUncontrolled;
  const [query, setQuery] = React.useState('');
  const [recent, setRecent] = React.useState<string[]>([]);

  // Storage can be blocked or corrupt: recents then last for this visit only.
  const storage = (fn: () => void) => {
    try {
      fn();
    } catch {
      /* storage blocked */
    }
  };

  // Read persisted recents after mount (never during render: SSR-safe).
  React.useEffect(() => {
    if (recentKey)
      storage(() => {
        const saved = JSON.parse(localStorage.getItem(recentKey) ?? '[]');
        if (Array.isArray(saved)) setRecent(saved);
      });
  }, [recentKey]);

  const remember = (label: string) => {
    const next = [label, ...recent.filter((l) => l !== label)].slice(0, 10);
    setRecent(next);
    if (recentKey) storage(() => localStorage.setItem(recentKey, JSON.stringify(next)));
  };

  // One handler for the whole popup: arrows cycle through the box and the results.
  const moveFocus = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const els = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('input, button[data-command]'),
    );
    const at = els.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    els[(at + (e.key === 'ArrowDown' ? 1 : -1) + els.length) % els.length]?.focus();
  };

  React.useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, shortcut, setOpen]);

  const filtered = query
    ? items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()))
    : items;
  // Before typing: recents first, then suggestions, then everything else.
  const byLabel = new Map(items.map((i) => [i.label, i]));
  const recents = query ? [] : recent.flatMap((l) => byLabel.get(l) ?? []).slice(0, 5);
  const shown = new Set(recents.map((i) => i.label));
  const suggestions = query
    ? []
    : suggested.flatMap((l) => (shown.has(l) ? [] : (byLabel.get(l) ?? [])));
  suggestions.forEach((i) => shown.add(i.label));
  const rest = query ? filtered : items.filter((i) => !shown.has(i.label));

  const renderItem = (item: CommandItem) => (
    <li key={item.label}>
      <button
        type="button"
        data-command
        className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent"
        onClick={() => {
          remember(item.label);
          item.onSelect?.();
          setOpen(false);
          setQuery('');
        }}
      >
        {item.label}
        {item.hint && <span className="font-mono text-xs text-muted-foreground">{item.hint}</span>}
      </button>
    </li>
  );
  const group = (label: string, list: CommandItem[], heading = label) =>
    list.length > 0 && (
      <ul aria-label={label} className="p-1">
        {heading && (
          <li
            role="presentation"
            className="px-3 pb-1 pt-2 text-xs font-medium text-muted-foreground"
          >
            {heading}
          </li>
        )}
        {list.map(renderItem)}
      </ul>
    );

  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-black/60 transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <BaseDialog.Popup
          finalFocus={finalFocus}
          onKeyDown={moveFocus}
          className={cn(
            'fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-[var(--glass-rim,var(--border))] glass [--glass-base:var(--popover)] text-popover-foreground shadow-2xl',
            'transition-[opacity,scale] duration-(--duration-dialog) ease-out data-[ending-style]:duration-(--duration-exit) data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95',
          )}
        >
          <div className="flex items-center gap-2 border-b border-border px-3">
            <SearchIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
            <input
              autoFocus
              aria-label="Search commands"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="h-12 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-md"
            />
            <Kbd>esc</Kbd>
          </div>
          <div className="max-h-80 overflow-y-auto pb-1">
            {group('Recent', recents)}
            {group('Suggested', suggestions)}
            {group('Commands', rest, recents.length + suggestions.length ? 'All commands' : '')}
            {query && filtered.length === 0 && (
              <div role="status" className="px-3 py-6 text-center text-sm text-muted-foreground">
                No results for “{query}”.{' '}
                <button
                  type="button"
                  className="rounded-md font-medium text-foreground underline outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setQuery('')}
                >
                  Clear the search
                </button>
              </div>
            )}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export { CommandPalette };
