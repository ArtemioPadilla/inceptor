import * as React from 'react';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import { SearchIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Kbd } from '@/components/ui/kbd';
import { BackCloses } from '@/components/ui/back-closes';

// Command palette (⌘K) — a searchable action launcher built on Base UI Dialog
// with a manually-filtered list. Opens on ⌘K / Ctrl+K, or control externally.
//
// Useful before the first keystroke (playbook SRCH-1): with an empty query it
// shows Recent (what this person ran last; persisted when `recentKey` is set)
// and Suggested (`suggested`: labels the product wants to surface), then the
// rest. Arrow keys move through the results; a query with no match says how to
// recover instead of ending in a dead end.
export interface CommandItem {
  /** Tells apart two items with the same label. */
  id?: string;
  label: string;
  hint?: string;
  onSelect?: () => void;
}

/** The palette's own words. Pass the ones to change, or all of them in another language. */
const LABELS = {
  field: 'Search commands',
  recent: 'Recent',
  suggested: 'Suggested',
  commands: 'Commands',
  allCommands: 'All commands',
  pages: 'Pages',
  noResults: 'No results for “{query}”.',
  clear: 'Clear the search',
};

const isShortcut = (e: { metaKey: boolean; ctrlKey: boolean; key: string }) =>
  (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';

interface CommandPaletteProps {
  labels?: Partial<typeof LABELS>;
  items: CommandItem[];
  placeholder?: string;
  /** What the person has typed, also when it goes back to empty. */
  onQueryChange?: (query: string) => void;
  /**
   * Results found somewhere else for what is typed (a search index, a server), shown
   * as they come: they are not filtered by their label.
   */
  results?: CommandItem[];
  /** A way onward, offered when nothing matches (another language, the docs). */
  noResultsAction?: CommandItem;
  /** Where that search stands ("Searching…", "Could not search"). Replaces "No results". */
  note?: string;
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
  onQueryChange,
  results = [],
  note,
  noResultsAction,
  finalFocus,
  labels,
}: CommandPaletteProps) {
  const text = { ...LABELS, ...labels };
  const [uncontrolled, setUncontrolled] = React.useState(false);
  const open = controlledOpen ?? uncontrolled;
  const setOpen = onOpenChange ?? setUncontrolled;
  const [query, setQueryState] = React.useState('');
  const box = React.useRef<HTMLInputElement>(null);
  // Enter was pressed before the results came: the first one runs when it does.
  const waiting = React.useRef(false);
  const setQuery = (next: string) => {
    waiting.current = false;
    setQueryState(next);
    onQueryChange?.(next);
  };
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

  // One handler for the whole popup: ⌘K / Ctrl+K closes it, and arrows cycle through
  // the box and the results.
  const moveFocus = (e: React.KeyboardEvent<HTMLElement>) => {
    if (isShortcut(e)) {
      // Not to the page's shortcuts: a second search would open on top of this one.
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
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
      // `defaultPrevented`: another palette or search on the page took it.
      if (isShortcut(e) && !e.defaultPrevented) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, shortcut, setOpen]);

  const word = query.trim().toLowerCase();
  const filtered = query ? items.filter((i) => i.label.toLowerCase().includes(word)) : items;
  // Before typing: recents first, then suggestions, then everything else.
  const byLabel = new Map(items.map((i) => [i.label, i]));
  const recents = query ? [] : recent.flatMap((l) => byLabel.get(l) ?? []).slice(0, 5);
  const shown = new Set(recents.map((i) => i.label));
  const suggestions = query
    ? []
    : suggested.flatMap((l) => (shown.has(l) ? [] : (byLabel.get(l) ?? [])));
  suggestions.forEach((i) => shown.add(i.label));
  const rest = query ? filtered : items.filter((i) => !shown.has(i.label));
  const elsewhere = query ? results : [];

  const run = (item: CommandItem) => {
    // Only a command can be offered again: a result belongs to what was typed.
    if (byLabel.has(item.label)) remember(item.label);
    item.onSelect?.();
    setOpen(false);
    setQuery('');
  };

  React.useEffect(() => {
    if (!waiting.current || !elsewhere[0]) return;
    waiting.current = false;
    run(elsewhere[0]);
  });

  const renderItem = (item: CommandItem) => (
    <li key={item.id ?? item.label}>
      <button
        data-slot="command-item"
        type="button"
        data-command
        className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent"
        onClick={() => run(item)}
      >
        {/* The name comes first: a long hint gives way, a short name is never cut. */}
        <span className="max-w-3/4 shrink-0 truncate">{item.label}</span>
        {item.hint && (
          <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
            {item.hint}
          </span>
        )}
      </button>
    </li>
  );
  const group = (label: string, list: CommandItem[], heading = label) =>
    list.length > 0 && (
      <ul data-slot="command-group" aria-label={label} className="p-1">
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
    <BaseDialog.Root
      open={open}
      onOpenChange={setOpen}
      // Once it is out of sight, so the list does not change while it closes.
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setQuery('');
      }}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-black/60 transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <BaseDialog.Popup
          data-slot="command"
          // Not `autoFocus`: the input would take the focus before the dialog
          // had noted where it was, and closing would leave it on the page.
          initialFocus={box}
          finalFocus={finalFocus}
          onKeyDown={moveFocus}
          className={cn(
            'fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-[var(--glass-rim,var(--border))] glass [--glass-base:var(--popover)] text-popover-foreground shadow-2xl',
            'transition-[opacity,scale] duration-(--duration-dialog) ease-out data-[ending-style]:duration-(--duration-exit) data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95',
          )}
        >
          <div
            data-slot="command-input-wrapper"
            className="flex items-center gap-2 border-b border-border px-3"
          >
            <SearchIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              data-slot="command-input"
              ref={box}
              aria-label={text.field}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                // While composing (Japanese, dead keys) Enter picks the text.
                if (e.key !== 'Enter' || !query || e.nativeEvent.isComposing) return;
                const first = filtered[0] ?? elsewhere[0];
                if (first) run(first);
                else waiting.current = true;
              }}
              placeholder={placeholder}
              className="h-12 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset rounded-md"
            />
            <Kbd>esc</Kbd>
          </div>
          <div data-slot="command-list" className="max-h-80 overflow-y-auto pb-1">
            {group(text.recent, recents)}
            {group(text.suggested, suggestions)}
            {group(
              text.commands,
              rest,
              recents.length + suggestions.length ? text.allCommands : '',
            )}
            {group(text.pages, elsewhere)}
            {query && note && (
              <div role="status" className="px-4 py-3 text-sm text-muted-foreground">
                {note}
              </div>
            )}
            {query && !note && filtered.length + elsewhere.length === 0 && (
              <div
                data-slot="command-empty"
                role="status"
                className="px-3 py-6 text-center text-sm text-muted-foreground"
              >
                {text.noResults.replace('{query}', () => query)}{' '}
                <button
                  type="button"
                  className="rounded-md font-medium text-foreground underline outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => {
                    setQuery('');
                    box.current?.focus();
                  }}
                >
                  {text.clear}
                </button>
                {noResultsAction && (
                  <button
                    type="button"
                    data-command
                    className="mx-auto mt-2 flex min-h-8 items-center rounded-md px-2 font-medium text-foreground underline outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => run(noResultsAction)}
                  >
                    {noResultsAction.label}
                  </button>
                )}
              </div>
            )}
          </div>
          <BackCloses Close={BaseDialog.Close} />
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export { CommandPalette };
