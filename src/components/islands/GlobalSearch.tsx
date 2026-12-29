import * as React from 'react';
import type { CommandItem } from '@/components/ui/command-palette';
import ErrorBoundary from './ErrorBoundary';
import { en } from '@/i18n/en';
import { es } from '@/i18n/es';
import { shortcutLabel } from '@/lib/mod-key';
import { useClientPreference } from '@/lib/use-client-preference';

// The palette (dialog, filtering, recents) is only needed once someone opens it:
// loaded on first open so it stays out of every page's static JS budget.
const CommandPalette = React.lazy(() =>
  import('@/components/ui/command-palette').then((m) => ({ default: m.CommandPalette })),
);

// ─── Pagefind ────────────────────────────────────────────────────────────────
// The index is a postbuild artifact, loaded at runtime. We type the little we use,
// because the shape of the module is only known then.
interface SearchIndex {
  init?: () => Promise<void>;
  search: (query: string) => Promise<{
    results: {
      data: () => Promise<{
        url: string;
        excerpt: string;
        plain_excerpt?: string;
        meta?: { title?: string };
      }>;
    }[];
  } | null>;
}

const MOST_PAGES = 8;
const PAUSE_MS = 150;
const SHORTEST_QUERY = 2;

let attempts = 0;
async function loadPagefind(): Promise<SearchIndex> {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  // A browser may remember that a module failed, so a new attempt has a new address.
  const again = attempts++ > 0 ? `?attempt=${attempts}` : '';
  const url = [base, '/_pagefind', `/pagefind.js${again}`].join('');
  // new Function() bypasses Vite's static import analysis — intentional so
  // the bundler never sees the literal /_pagefind/pagefind.js path.
  const dyn = new Function('u', 'return import(u)');
  const index = (await dyn(url)) as SearchIndex;
  await index.init?.();
  return honest(index, () =>
    fetch([base, '/_pagefind', '/pagefind-entry.json'].join(''), { cache: 'no-store' }),
  );
}

/**
 * Pagefind says "nothing found" also when it could not load the part of the index it
 * needed. So nothing found counts only if the index can still be reached.
 */
export const honest = (index: SearchIndex, reach: () => Promise<Response>): SearchIndex => ({
  search: async (query) => {
    const found = await index.search(query);
    if (!found?.results.length && !(await reach()).ok) throw new Error('index out of reach');
    return found;
  },
});

const goTo = (url: string) => window.location.assign(url);

/** What the index said about one query. Any other query is still being looked for. */
interface Answer {
  query: string;
  pages: CommandItem[];
  total: number;
  failed: boolean;
}

// ─── Static nav commands (always visible, filtered by query) ─────────────────
type Words = typeof en.search;

/** The words of the page the search was opened on. */
const wordsOf = (): Words =>
  typeof document !== 'undefined' && document.documentElement.lang === 'es' ? es.search : en.search;

function navCommands(words: Words, go: (url: string) => void): CommandItem[] {
  const base = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');
  const to = (path: string) => () => go(base + path);
  // Where the header goes too: the home, the gallery and the docs have a Spanish page.
  const local = words === es.search ? '/es' : '';
  return [
    { label: words.home, hint: words.homeHint, onSelect: to(`${local}/`) },
    { label: words.gallery, hint: words.galleryHint, onSelect: to(`${local}/gallery/`) },
    { label: words.demos, hint: words.demosHint, onSelect: to('/demos/') },
    { label: words.docs, hint: words.docsHint, onSelect: to(`${local}/docs/`) },
    { label: words.blog, hint: words.blogHint, onSelect: to('/blog/') },
  ];
}

// ─── Inner implementation ─────────────────────────────────────────────────────

interface Props {
  launcher?: HTMLElement;
}

export function GlobalSearchInner({
  launcher,
  loadIndex = loadPagefind,
  go = goTo,
}: Props & { loadIndex?: () => Promise<SearchIndex>; go?: (url: string) => void }) {
  // ⌘K on Apple platforms, Ctrl K elsewhere (HIG Keyboards); the server renders ⌘K.
  const shortcut = useClientPreference(() => shortcutLabel('K'), '⌘K');
  const [open, setOpen] = React.useState(Boolean(launcher));
  const [query, setQuery] = React.useState('');
  const [answer, setAnswer] = React.useState<Answer | null>(null);

  // Loaded on first open, so it stays out of the page load. After any failure the
  // next search asks for a new one: a loaded index can be a broken one.
  const indexRef = React.useRef<Promise<SearchIndex> | null>(null);
  const getIndex = React.useCallback(() => {
    indexRef.current ??= loadIndex();
    return indexRef.current;
  }, [loadIndex]);

  // Open on ⌘K / Ctrl+K, but only when DocsSearch is NOT on the page.
  // DocsSearch binds ⌘K to focus its sidebar input; yielding to it avoids
  // a confusing double-intercept on /docs/ pages.
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      // If the docs sidebar search input exists, let DocsSearch handle it.
      if (document.getElementById('docs-search-input')) return;
      e.preventDefault();
      setOpen((o) => !o);
    }
    if (launcher) {
      const activate = () => setOpen(true);
      const toggle = () => setOpen((current) => !current);
      launcher.addEventListener('inceptor:search-open', activate);
      launcher.addEventListener('inceptor:search-toggle', toggle);
      return () => {
        launcher.removeEventListener('inceptor:search-open', activate);
        launcher.removeEventListener('inceptor:search-toggle', toggle);
      };
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [launcher]);

  // Ask for the index as soon as the dialog opens. If it fails here, the search says so.
  React.useEffect(() => {
    if (open)
      getIndex().catch(() => {
        indexRef.current = null;
      });
  }, [open, getIndex]);

  const word = query.trim();
  React.useEffect(() => {
    if (!open || word.length < SHORTEST_QUERY) return;
    // An answer that comes after the question changed is dropped.
    let current = true;
    const timer = setTimeout(async () => {
      let next: Answer = { query: word, pages: [], total: 0, failed: true };
      try {
        const index = await getIndex();
        const results = (await index.search(word))?.results ?? [];
        const pages = await Promise.all(
          results.slice(0, MOST_PAGES).map(async (result) => {
            const { url, excerpt, plain_excerpt, meta } = await result.data();
            return {
              id: url,
              label: meta?.title ?? url,
              hint: plain_excerpt ?? excerpt.replace(/<[^>]*>/g, ''),
              onSelect: () => go(url),
            };
          }),
        );
        next = { query: word, pages, total: results.length, failed: false };
      } catch {
        // Offline, or no index: `failed` says so.
        indexRef.current = null;
      }
      if (current) setAnswer(next);
    }, PAUSE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [open, word, getIndex, go]);

  const words = wordsOf();
  const known = answer?.query === word ? answer : null;
  const note = (() => {
    if (word.length < SHORTEST_QUERY) return words.short;
    if (!known) return words.busy;
    if (known.failed) return import.meta.env.DEV ? words.dev : words.failed;
    if (known.total === 0) return undefined;
    if (known.total === 1) return words.onePage;
    const many = known.total > MOST_PAGES ? words.firstPages : words.somePages;
    return many.replace('{shown}', String(MOST_PAGES)).replace('{total}', String(known.total));
  })();

  // The index of /es/ has the Spanish pages only, and there are few: say where the
  // rest is when nothing was found there (not when nobody could look).
  const elsewhere =
    words === es.search && known && !known.failed && known.total === 0
      ? {
          label: words.otherPages,
          onSelect: () => go(`${(import.meta.env.BASE_URL ?? '/').replace(/\/$/, '')}/docs/`),
        }
      : undefined;

  // Once opened, the palette stays mounted (closing it keeps its state clean).
  const [opened, setOpened] = React.useState(false);
  if (open && !opened) setOpened(true); // derived state: set during render, not in an effect

  return (
    <>
      {/* Trigger button rendered in the header via a portal isn't possible from
          an island; instead the header imports this island and renders it as a
          button via the `triggerRef` pattern. GlobalSearch manages its own open
          state and exposes a trigger button for the header to use. */}
      {!launcher && (
        <button
          type="button"
          id="global-search-trigger"
          // Named by its visible text ("Search ⌘K"), never an aria-label that
          // differs from it: voice-control users say what they see (WCAG 2.5.3,
          // axe label-content-name-mismatch, #368). The shortcut is declared here.
          aria-keyshortcuts="Meta+K Control+K"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs sm:min-h-9 sm:min-w-0 text-muted-foreground transition-colors hover:text-primary font-mono"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          {/* One label: screen-reader-only below sm (icon-only button), visible from sm up. */}
          <span className="sr-only sm:not-sr-only">
            {words === es.search ? es.chrome.search : en.chrome.search}
          </span>{' '}
          <kbd className="hidden sm:inline-flex h-4 select-none items-center gap-0.5 rounded border border-border bg-muted px-1 text-[0.6875rem] font-mono text-muted-foreground">
            {shortcut}
          </kbd>
        </button>
      )}

      {/* The whole dialog composition lives in this one island — compound-
          component rule: all Base UI Dialog parts must share a single React
          root. CommandPalette handles the dialog internally. */}
      {opened && (
        <React.Suspense fallback={null}>
          <CommandPalette
            items={navCommands(words, go)}
            labels={words}
            onQueryChange={setQuery}
            results={known?.pages ?? []}
            note={note}
            noResultsAction={elsewhere}
            placeholder={words.placeholder}
            // We manage open state here so we can control the ⌘K binding. Disable
            // the built-in ⌘K inside CommandPalette to avoid double-registration.
            shortcut={false}
            open={open}
            onOpenChange={setOpen}
            finalFocus={launcher ? () => launcher : undefined}
          />
        </React.Suspense>
      )}
    </>
  );
}

/**
 * GlobalSearch island — site-wide ⌘K search palette.
 *
 * Searches the entire Pagefind index (all pages: docs, gallery, demos, blog)
 * plus 5 static nav commands. Mounted in BaseLayout with `client:idle` so
 * every page gets it without blocking first paint.
 *
 * Conflict avoidance: on /docs/ pages, DocsSearch.astro registers its own ⌘K
 * listener to focus the sidebar input. GlobalSearch yields to it by checking
 * for the `docs-search-input` element before intercepting the keystroke.
 */
export default function GlobalSearch({ launcher }: Props) {
  return (
    <ErrorBoundary name="GlobalSearch">
      <GlobalSearchInner launcher={launcher} />
    </ErrorBoundary>
  );
}
