# Component contribution guide

This guide is for contributors who are about to add their first component to this
template. It covers where things live, how to install components, when to use each
hydration directive, how theming works, and what is forbidden.

---

## 1. Quick reference — where things live

| Path | What lives there |
|---|---|
| `src/components/ui/` | shadcn primitive components — Button, Input, Dialog, etc. These are **owned source** you can edit freely. |
| `src/components/islands/` | React islands — one file per interactive composition, hydrated via a `client:*` directive from an `.astro` page. |
| `src/components/common/` | Shared Astro components that appear on every page (e.g. `FeedbackFAB.astro`, `ThemeToggle.astro`). No React; no hydration cost. |
| `src/layouts/` | Astro layout files (`BaseLayout.astro`). One per page type. |
| `src/lib/` | Pure utilities — `utils.ts` (exports `cn()`), `queryClient`, `disposer.ts`, `define-theme.ts`, etc. |
| `src/stores/` | Nano Stores for cross-island state. Not React Context. |
| `src/styles/global.css` | Tailwind v4 import, CSS variable tokens (light + dark), and `@theme inline` mappings. |
| `src/pages/` | Astro routes. Astro treats every file here as a page — **do not put test files in `src/pages/`**. |
| `src/tests/` | Tests that target page-level sources and configs (e.g. `gallery-page.test.ts`, `claude-md.test.ts`). |
| `components.json` | shadcn CLI configuration — `style: "base-vega"` (Base UI), alias `@/*`. |

---

## 2. Adding a shadcn component

There are two paths.

### Path A — CLI

Use this first: the component is owned source, ready to adapt.

```bash
npx shadcn@latest add <name>
```

`components.json` sets `style: "base-vega"`, so the CLI brings Base UI code,
for interactive components too. After running it:

1. **Answer No when it asks to overwrite a file.** `dialog` also brings
   `button.tsx`; the one here carries changes of its own.
2. **Point `cn` at this repo.** The items import it from shadcn's `cn` package:
   change that to `from "@/lib/utils"`, then `npm uninstall cn`.
3. **Fit the design rules.** `npm run design:slop` rejects `transition-all`, and
   `animate-in` / `zoom-in-95` classes do nothing here (`tw-animate-css` is not
   installed): use the motion tokens, as `dialog.tsx` does.
4. **Check for Radix.** Some items wrap another library: `command` uses `cmdk`,
   which depends on Radix (use `CommandPalette` instead).

```bash
grep -r '@radix-ui' src/components/ui/ package.json
npm ls @radix-ui/react-dialog   # must be empty
```

Then add a test alongside the component:

```bash
# src/components/ui/<name>.test.ts
```

Finally, add an entry to `src/content/gallery.ts` (it is rendered at `/gallery`) and run `npm run gen:catalog` to refresh `docs/component-catalog.md`. `/showcase` is only a redirect to `/gallery`.

### Path B — Hand-written with Base UI

Use this when the CLI item does not fit: it needs another library, or the API
has to match one already here.

**Why Base UI instead of Radix?** We chose Base UI (`@base-ui/react`)
as our primitive layer. Mixing Radix and Base UI primitives in a single component
is forbidden (see Section 8). Base UI exposes the same accessibility primitives
as Radix but with an actively maintained codebase.

**How to write a Base UI wrapper:**

1. Import the primitive from `@base-ui/react/<primitive>`.
2. Map the Base UI sub-components to the shadcn API names consumers expect.
3. Apply `cn()` with the same Tailwind classes that the shadcn registry would use.
4. Export named exports matching the shadcn API.

`src/components/ui/dialog.tsx` is the canonical example. It wraps
`@base-ui/react/dialog` and exports `Dialog`, `DialogTrigger`,
`DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`,
`DialogClose`, `DialogOverlay`, and `DialogPortal` — the same surface as the
shadcn/Radix version, so pages don't need to learn a new API.

Key differences from the Radix API:

- Base UI uses a `render` prop instead of `asChild`. To render a `DialogTrigger`
  as a `Button`, write:
  ```tsx
  <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
  ```
  not `<DialogTrigger asChild><Button /></DialogTrigger>`.

- Base UI uses `data-[starting-style]` / `data-[ending-style]` for CSS-driven
  enter/exit animations instead of the Radix `data-[state=open|closed]` pattern.

Once the component is written:

```bash
grep -r '@radix-ui' src/components/ui/
# Must return nothing — no Radix imports allowed
```

Add tests, add an entry to `src/content/gallery.ts` and run `npm run gen:catalog`.

---

## 3. Hydration directives

Astro ships zero JS by default. You must explicitly opt interactive islands into
client-side hydration. Pick the directive that reflects when the island actually
needs to be interactive.

| Directive | When to use | Example in this repo |
|---|---|---|
| `client:load` | Above-the-fold interactivity required on first paint. Reserved for rare critical islands; today it is used only on the composed layout pages (`/showcase/app-layout`, `/showcase/wizard`, `/showcase/resource-details`, `/blocks/app-layout`), where the island is the page. | `ShowcaseWizardLinear` on `/showcase/wizard` |
| `client:idle` | Secondary interactivity that should be ready shortly after load, but is not blocking. | `GlobalSearch` in `SiteHeader.astro`, `OfflineBanner` in `BaseLayout.astro` |
| `client:visible` | Below-the-fold components — hydrate when they scroll into view. Best default for gallery demos and on-demand widgets. | Every demo island in `/gallery`, `DashboardIsland` on `/demos/dashboard` |
| `client:media="(max-width: 768px)"` | Viewport-conditional — only hydrate on matching media. Good for mobile-only menus. | (Not in use yet) |
| `client:only="react"` | SSR cannot render this component (e.g. it reads `window` at import time). Last resort — it sends no HTML to the browser at all. | (Not in use yet) |

`FeedbackFAB` is not an island at all: it is a plain Astro component
(`src/components/common/FeedbackFAB.astro`) driven by an inline script, so it
has no `client:*` directive.

Usage in an `.astro` file:

```astro
---
import ShowcaseDialog from '../components/islands/ShowcaseDialog';
---
<ShowcaseDialog client:visible />
```

Note: import island files **without** the `.tsx` extension so Astro uses its
own resolution; the `.astro` extension IS required for Astro components.

---

## 4. The compound-component gotcha

This is the most common mistake when adding interactive components to an Astro
project. Read it once and remember it.

**The rule:** Components that share state internally — `Dialog`, `DropdownMenu`,
`Tabs`, `Toast`, controlled accordion, etc. — **must be wrapped in a single
React file and hydrated as one island.** You cannot spread the parts across
multiple islands or multiple `client:*` usages in the same `.astro` file.

**Why:** Astro's partial hydration creates a separate React root for each
`client:*` directive. State stored inside one React root is invisible to another.
A `Dialog.Root` in island A cannot communicate its open state to `Dialog.Content`
in island B — they are different React trees, even on the same page.

### The wrong pattern

```astro
---
// BAD: do not do this
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';
---
<!-- These are in separate React roots — state is broken -->
<Dialog client:visible>
  <DialogTrigger client:visible>Open</DialogTrigger>
  <DialogContent client:visible>...</DialogContent>
</Dialog>
```

### The correct pattern

Create one React file that owns the entire composition:

```tsx
// src/components/islands/ShowcaseDialog.tsx
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent,
         DialogHeader, DialogTitle, DialogDescription,
         DialogFooter, DialogClose } from '@/components/ui/dialog';

// All Dialog sub-components live in one React tree — one island, one root.
export default function ShowcaseDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Open dialog
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Example dialog</DialogTitle>
          <DialogDescription>Content goes here.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Confirm</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

Then hydrate the whole file as a single island from your `.astro` page:

```astro
---
import ShowcaseDialog from '../components/islands/ShowcaseDialog';
---
<ShowcaseDialog client:visible />
```

**Applies to:** `Dialog`, `DropdownMenu`, `Tabs`, `Toast`, `Form` (when it
includes a controlled field), and any other compound component where children of
a `<Root>` need to share state.

**Does not apply to:** Stateless presentational components like `Button`, `Card`,
`Badge`, `Input` in isolation — these can be used directly in `.astro` files
without hydration if they need no interactivity.

---

## 5. Theming via CSS vars

This repo uses a two-layer theming model.

### Layer 1 — design tokens in `global.css`

All color and radius tokens live in `src/styles/global.css` under
`@layer base`. As of Epic 25 (Generative theming), each token is declared
**once** via the native `light-dark(<light>, <dark>)` CSS function — not as
two hand-duplicated `:root`/`.dark` blocks:

```css
@layer base {
  :root,
  .light {
    color-scheme: light;
  }

  .dark {
    color-scheme: dark;
  }

  :root {
    --background: light-dark(oklch(1 0 0), oklch(0.145 0 0));
    --foreground: light-dark(oklch(0.145 0 0), oklch(0.985 0 0));
    --primary: light-dark(oklch(0.205 0 0), oklch(0.78 0.155 164));
    --primary-foreground: light-dark(oklch(0.985 0 0), oklch(0.2 0.03 165));
    --border: light-dark(oklch(0.922 0 0), oklch(1 0 0 / 12%));
    /* ... full list in global.css ... */
    --radius: 0.625rem;
  }
}
```

`light-dark()` resolves its first argument when the *used* `color-scheme` is
`light` and its second when `dark`. Since `color-scheme` is an inherited CSS
property and `:root`/`.light` set it to `light` while `.dark` sets it to
`dark`, every token below correctly flips wherever the DOM tree crosses a
`.light`/`.dark` boundary — this is the same class-based toggle
`ThemeToggle.astro` and the zero-flash head script already drive (see §6),
just resolved by the CSS engine instead of two copy-pasted blocks. No build
step, no JS at runtime, and every CSS variable name + resolved value is
unchanged from before Epic 25.

Tokens use `oklch()` color space for perceptual uniformity. Do not use hex or
rgb values for semantic tokens.

### Generating a whole palette from one accent color

`src/lib/define-theme.ts` exports `defineTheme(accentColor)` — a pure
function that derives a full light+dark palette (background, foreground,
primary/primary-foreground, accent/accent-foreground, border) from a single
`#hex` or `oklch(L C H)` accent color, reusing the exact lightness/chroma
magnitudes already vetted for WCAG AA in the shipped emerald palette and
only rotating hue to the caller's accent:

```ts
import { defineTheme } from '@/lib/define-theme';

const theme = defineTheme('#2563eb'); // a blue brand color
theme.light.primary; // oklch(0.5 0.123 262.88)
theme.dark.primary; // oklch(0.78 0.155 262.88)
```

It is wired into the setup flow: `npm run init -- --accent <color>`
(`scripts/init.mjs`, using the dependency-free port in `scripts/accent.mjs`)
calls it once with a project's brand color instead of a human hand-tuning ~20
CSS variables, per the "re-brand when instantiating" workflow this file
documents elsewhere.

### Layer 2 — Tailwind utility mapping via `@theme inline`

The tokens become Tailwind utilities through the `@theme inline` block:

```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-border: var(--border);
  /* ... */
}
```

This is what makes `bg-background`, `text-foreground`, `border-border`,
`text-primary`, etc. work as Tailwind classes. The mapping is explicit — only
tokens that appear in `@theme inline` become utilities.

### How to use tokens in components

Prefer semantic tokens over literal palette classes:

```tsx
// Good — adapts to dark mode automatically
<div className="bg-background text-foreground border border-border">
  <span className="text-muted-foreground">subtitle</span>
</div>

// Avoid — locked to a specific color, dark mode won't flip it
<div className="bg-gray-50 text-gray-900 border border-gray-200">
```

Use literal palette classes only when you genuinely mean "always this specific
color regardless of theme" — rare in UI shell code, sometimes needed in data
visualization.

### Legacy accent tokens

The `@theme` block (without `inline`) preserves four legacy tokens from Phase 0:

```css
@theme {
  --color-primary-400: #34d399;
  --color-primary-500: #10b981;
  --color-primary-600: #059669;
  --color-primary-700: #047857;
}
```

These are callable as `bg-primary-500`, `text-primary-600`, etc. They predate
the shadcn token set and are used for the FeedbackFAB's emerald accent. Keep
them for existing usages; new components should prefer `--primary` and
`--primary-foreground`.

### Adding a new token

1. Add `--token: light-dark(<light-value>, <dark-value>);` under the single
   `:root { }` token block in `global.css` (see above — one declaration,
   both branches, no separate `.dark { }` override to keep in sync).
2. Map it in `@theme inline { }` so Tailwind generates the utility.
3. Use the utility class in components.

---

## 6. Dark-mode tokens

### How dark mode works

Dark mode is **class-based**, not media-query-based. The selector in `global.css`
is:

```css
@variant dark (&:where(.dark, .dark *));
```

This means: apply dark styles to any element that is a descendant of a `.dark`
element (including the element itself). Adding `class="dark"` to `<html>` makes
the whole page dark. Adding it to any inner `<div>` makes that subtree dark — as
used in the gallery's "Dark" preview column.

### Zero-flash initialization

`BaseLayout.astro` includes an inline script in `<head>` that runs synchronously
before the browser renders any content:

```html
<script is:inline>
  (function () {
    try {
      const stored = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = stored === 'dark' || (stored === null && prefersDark);
      if (isDark) document.documentElement.classList.add('dark');
    } catch (_) {
      // localStorage / matchMedia unavailable — leave default (light)
    }
  })();
</script>
```

`is:inline` prevents Astro from hoisting this to a module script, which would
defer its execution. The script must run synchronously so the `.dark` class is
present before the first paint. Without it, users with dark preference would see
a white flash on every page load.

### Persisting the toggle

`ThemeToggle.astro` writes to `localStorage.theme` on click:

```js
btn.addEventListener('click', () => {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});
```

The value `'dark'` or `'light'` is read back by the inline head script on the
next page load.

### Forcing dark on a subtree

To preview a component in dark mode independently of the page theme — for
example, in a side-by-side gallery preview — wrap it in a `<div class="dark">`:

```astro
<div class="dark rounded-lg border border-border bg-background p-6">
  <ShowcaseDialog client:visible />
</div>
```

Because the `@variant dark` selector matches `.dark *`, all descendant tokens
resolve to their dark values. The page-level theme is not affected.

---

## 7. Tests

Every new component file ships with a `*.test.{ts,tsx}` next to it. The minimum
is a **usage test**: render it, do what a person would do, and check what they
get. A test that only reads the source proves something is written, not that it
works.

### Pattern

```tsx
// src/components/ui/my-toggle.test.tsx
// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { expect, it, vi } from 'vitest';
import { MyToggle } from './my-toggle';

it('tells its owner when it is switched on', async () => {
  const onChange = vi.fn();
  render(<MyToggle label="Alerts" onChange={onChange} />);
  await userEvent.click(screen.getByRole('switch', { name: 'Alerts' }));
  expect(onChange).toHaveBeenCalledWith(true);
});

it('does nothing while disabled', async () => {
  const onChange = vi.fn();
  render(<MyToggle label="Alerts" disabled onChange={onChange} />);
  await userEvent.click(screen.getByRole('switch', { name: 'Alerts' }));
  expect(onChange).not.toHaveBeenCalled();
});
```

Include one case where it fails or refuses. For an invalid input, start from a
complete valid one, change a single thing, and check which field failed:
`src/schemas/contact.test.ts` is the model.

A `?raw` source check is still fine **on top** for what a render cannot see,
like a banned import. It does not replace the usage test.

### Where to put tests

- Component tests: next to the component file (`src/components/ui/foo.test.ts`).
- Island tests: next to the island file (`src/components/islands/FooIsland.test.ts`).
- Page-level tests: in `src/tests/` — **not** in `src/pages/` (Astro treats
  every file in `src/pages/` as a route).

The vitest config (`vitest.config.ts`) includes `src/**/*.test.{ts,tsx}`, so all
locations above are picked up automatically.

### RTL / behavior-test setup — the `vitest.setup.ts` polyfill recipe

The usage tests above render and interact through `@testing-library/react`
(RTL). They run in jsdom (`// @vitest-environment jsdom` at the top of the
file — see `src/components/ui/button.test.tsx` for the canonical example),
and jsdom has no layout engine: several browser APIs components legitimately
call either don't exist there at all, or exist but throw. Every test file
that renders a component through RTL implicitly depends on the polyfill set
in `vitest.setup.ts` (loaded once for the whole suite via `vitest.config.ts`'s
`setupFiles`) — this is that recipe, documented once instead of
rediscovered per-PR (closes the "still open" line in ROADMAP Epic 18's
"Component documentation depth" section).

**What's already polyfilled today** (`vitest.setup.ts`, in file order):

| API | Why a component needs it | Polyfill shape |
|---|---|---|
| `window.matchMedia` | Any component that reads a media query on mount (dark-mode/reduced-motion checks, responsive islands). | A no-op object matching the `MediaQueryList` shape — `matches: false`, inert `add/removeEventListener` and legacy `add/removeListener`. |
| `Element.prototype.scrollIntoView` | Chat-style auto-scroll effects that call it on every render (e.g. `ChatThread` in `src/components/ui/ai/chat-message.tsx`). jsdom never implements it — no layout engine, so "scroll into view" is meaningless there. | A no-op function. |
| `window.ResizeObserver` | Anything that observes an element for size changes — e.g. `@zag-js/splitter`'s `trackRootResize` effect (Splitter), `DataTable`'s virtualizer re-measure effect. Without this, jsdom throws `ResizeObserver is not a constructor`. | A no-op class: `observe`/`unobserve`/`disconnect` do nothing. Tests that need real dimensions stub `getBoundingClientRect` explicitly instead of relying on this polyfill to report anything. |
| `window.IntersectionObserver` | Visibility-triggered effects (lazy-mount patterns, scroll-fade utilities). Same rationale as `ResizeObserver` — jsdom has no layout engine to compute intersection. | A no-op class implementing the full interface shape (`root`, `rootMargin`, `thresholds`, `observe`/`unobserve`/`disconnect`/`takeRecords`). |
| `@testing-library/jest-dom/vitest` | Custom matchers (`toBeInTheDocument`, `toHaveClass`, etc.) used across every RTL test. | Real import, not a hand-rolled stub — this one's just wiring up the library's global matchers once. |

This list mirrors (and was directly inspired by) Chakra UI's own Testing
docs, which document the same category of jsdom-gap polyfills
(`ResizeObserver`, `matchMedia`, `IntersectionObserver`, `scrollIntoView`,
`requestAnimationFrame`, clipboard) as a named, one-stop recipe rather than
leaving each contributor to rediscover the gap component-by-component.

**Adding a new polyfill.** If a new component throws a "X is not a
constructor" / "X is not a function" error only inside RTL tests (never in
`npm run dev`, since real browsers implement the API), the missing piece is
almost always a jsdom gap, not a bug in the component. Add it to
`vitest.setup.ts` following the existing pattern:

```ts
// Polyfill `SomeBrowserApi` for jsdom — <one-line reason this component needs it>.
if (typeof window !== 'undefined' && typeof window.SomeBrowserApi === 'undefined') {
  class SomeBrowserApiPolyfill {
    /* smallest no-op shape that satisfies the component's usage */
  }
  (window as any).SomeBrowserApi = SomeBrowserApiPolyfill;
  (globalThis as any).SomeBrowserApi = SomeBrowserApiPolyfill;
}
```

Guard every addition with a `typeof window !== 'undefined' && typeof
window.X === 'undefined'` check (as the existing four all do) so the file
stays a no-op for Node-environment tests and never clobbers a real browser
implementation if this setup file is ever loaded outside Vitest. Keep the
polyfill the smallest shape that satisfies the component under test — these
are jsdom-gap patches, not full spec implementations; a test that needs real
measured dimensions or actual intersection data should stub the specific
method it needs (e.g. `getBoundingClientRect`) rather than expecting the
global polyfill to compute anything.

---

## 8. Data tables

`src/components/ui/data-table.tsx` exports a generic `<DataTable<TData, TValue>>`
component that composes **TanStack Table v8** (sorting, filtering, column
visibility, column resizing) on top of **TanStack Virtual** (row virtualization)
and the shadcn `<Table>` primitives.

### Power features (ROADMAP Epic 23)

All of these are **opt-in** — the defaults preserve DataTable's original
behavior, so no existing consumer needs to change.

| Prop | What it adds |
|---|---|
| `enableSelection` | A "select all" header checkbox + per-row checkbox (TanStack's row-selection state). When on and 1+ rows are selected, renders Epic 22's `<ActionBar>`; `renderBulkActions(selectedRows)` injects bulk-action buttons. |
| `enableColumnPinning` | A pin/unpin icon button per header cell; pinned-left columns get `position: sticky` in both header and body. |
| `enableColumnFilters` | A filter row below the header — a text `<input>` per filterable column, or a `<select>` when the column def sets `meta.filterOptions`. Independent of, and composable with, the existing global filter. |
| `renderSubRow` | An expand/collapse chevron column; clicking reveals a full-width detail row rendered by this callback. The detail row is folded into the same virtualized item list as data rows (not appended unmeasured) so scroll offsets stay accurate. |
| `summaryRow` | An optional `<tfoot>` row (e.g. computed totals), keyed by column id. |
| `stickyHeaderOffset` | Extra `top` offset (px) for the already-sticky header row — useful under a fixed page header. |
| `persistColumnVisibility` | A `localStorage` key; restores hidden columns on mount (post-mount effect only — no SSR/hydration mismatch) and persists every change. |
| `request` | Server-paginated/sorted/filtered data source: `(params) => Promise<{ data, total }>`. Switches TanStack Table to manual sorting/filtering and routes loading/error/empty states through `useListing` (§13) — `data` becomes optional and is ignored. See the `DataTableRequestFn` doc comment in the source for the full contract. |
| `onExport` / `exportFilename` | Renders a `<DownloadTrigger>` (below) in the toolbar. |

### Props surface

```tsx
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];   // TanStack column definitions
  data: TData[];                          // Row data
  initialColumnVisibility?: VisibilityState; // Column id → visible
  initialGlobalFilter?: string;           // Pre-fill the filter input
  height?: string | number;              // Scroll container height (default '500px')
  estimateRowSize?: number;              // px per row for virtualizer (default 40)
}
```

### Generic column type-safety

Pass your data type as the first generic parameter and the accessor's value type
as the second:

```tsx
import { type ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/data-table';

interface Issue {
  id: number;
  title: string;
  state: 'open' | 'closed';
  createdAt: string;
}

const columns: ColumnDef<Issue, string>[] = [
  { accessorKey: 'id',        header: 'ID',      size: 60  },
  { accessorKey: 'title',     header: 'Title',   size: 300 },
  { accessorKey: 'state',     header: 'State',   size: 100 },
  { accessorKey: 'createdAt', header: 'Created', size: 140 },
];

export default function IssuesTable({ data }: { data: Issue[] }) {
  return <DataTable columns={columns} data={data} height="600px" />;
}
```

TypeScript will enforce that `accessorKey` is a key of `Issue` and that
cell value accessors return the correct type.

### Virtualization defaults and tuning

TanStack Virtual renders only the rows visible in the scroll container (plus
10 rows of overscan on each side). The rest are replaced by invisible spacer
`<tr>` elements that maintain the correct scroll height.

| Prop | Default | When to change |
|---|---|---|
| `height` | `'500px'` | Match the viewport area you have available |
| `estimateRowSize` | `40` | Set to your actual row height — reduces layout jitter on first scroll |

For 50,000+ rows, set `estimateRowSize` to a value close to the real rendered
height. The virtualizer will self-correct via `measureElement`, but a good
initial estimate prevents scroll position jumps.

### Island wrapping requirement

`DataTable` is a stateful compound component — it owns sort, filter, and
visibility state internally. When using it in an Astro page, wrap it in a
single React file under `src/components/islands/` and hydrate that file
as one island. Do **not** spread the filter input and the table across
separate `client:*` usages.

```tsx
// src/components/islands/IssuesDataTable.tsx
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import type { Issue } from '@/lib/types';

// This entire composition is one island — one React root, one hydration boundary.
export default function IssuesDataTable({ data }: { data: Issue[] }) {
  return <DataTable columns={columns} data={data} />;
}
```

```astro
---
// src/pages/issues.astro
import IssuesDataTable from '../components/islands/IssuesDataTable';
---
<IssuesDataTable data={issues} client:visible />
```

### Features at a glance

| Feature | How it works |
|---|---|
| **Sort** | Click any column header. Cycles: none → asc → desc. Sort direction shown with caret icon. |
| **Global filter** | Text input above the table. Filters all columns simultaneously via `getFilteredRowModel`. |
| **Column visibility** | "Columns" dropdown in the top-right. Uses `DropdownMenuCheckboxItem`. |
| **Column resizing** | Drag the handle at the right edge of any header. `enableColumnResizing: true` + `columnResizeMode: 'onChange'`. |
| **Row virtualization** | `useVirtualizer` renders only in-viewport rows + 10 overscan rows. Handles millions of rows without DOM overhead. |

### DownloadTrigger

`src/components/ui/download-trigger.tsx` exports a standalone `<DownloadTrigger
onExport={() => Promise<Blob>} filename="report.csv" />` — an icon/label button
that shows a loading spinner (`aria-busy`, disabled) while `onExport` runs, then
downloads the resolved `Blob` via the standard object-URL + anchor-click trick.
It isn't DataTable-specific; `<DataTable onExport={...} />` just renders one in
its toolbar for the common "export the current table" case.

---

## 9. Animation (LazyMotion)

This repo uses the `motion` package (the December 2024 merge of Framer Motion
and Motion One). **Never import from `framer-motion`** — see CLAUDE.md rule #6.

### The LazyMotion pattern

Wrap interactive islands that need physics-based or sequenced animation in a
`<LazyMotion features={domAnimation}>` boundary. `domAnimation` is a ~15 kb
gzip feature bundle covering the most common use cases: enter/exit transitions,
`AnimatePresence`, layout animations, and spring physics.

```tsx
// src/components/islands/MyIsland.tsx
import { LazyMotion, domAnimation, m, AnimatePresence } from 'motion/react';

export default function MyIsland() {
  return (
    <LazyMotion features={domAnimation} strict>
      {/* Use m.* — NOT motion.* — inside LazyMotion */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        Content
      </m.div>
    </LazyMotion>
  );
}
```

### Key rules

| Rule | Why |
|---|---|
| Use `m.*` not `motion.*` inside `<LazyMotion>` | `motion.*` loads the full feature set eagerly, negating the lazy-bundle split. The `strict` prop on `<LazyMotion>` throws at dev-time if you accidentally use `motion.*`. |
| Import only from `motion/react` | `framer-motion` is the pre-merge package and is no longer maintained. |
| Only inside React islands | Marketing/blog `.astro` surfaces must stay zero-JS. Motion has no Astro-native renderer; keep it inside `src/components/islands/`. |
| Hydrate with `client:visible`, not `client:load` | Motion islands are typically below the fold. Defer hydration until scroll. |

### When NOT to use LazyMotion

For simple CSS-class-based animations (fade-in on scroll, hover scale, etc.)
prefer `tailwindcss-motion` utilities — zero JS runtime. Reserve `motion/react`
for interactions that genuinely require JavaScript: spring physics,
`AnimatePresence` exit animations, or gesture tracking (`useDragControls`, etc.).

---

## 10. Forbidden imports

These are hard rules. The CI forbidden-import scan (`src/tests/forbidden-imports.test.ts`) and code review
will reject any PR that violates them.

| Import | Why forbidden | Correct alternative |
|---|---|---|
| `@radix-ui/*` | We are on Base UI. Mixing Radix and Base UI in a single component breaks accessibility and state management. Never @radix-ui imports anywhere in `src/`. | `@base-ui/react/<primitive>` |
| `framer-motion` | Framer Motion merged with Motion One into the `motion` package in December 2024. The old package is no longer maintained. | `motion/react` — see Section 9 for the LazyMotion pattern. |
| `@tremor/react` | Tremor Raw is copy-paste only — you own the source in `src/components/ui/`. The `@tremor/react` npm package is a bundled distribution you cannot customize or tree-shake properly. | Copy-paste from [raw.tremor.so](https://raw.tremor.so) into `src/components/ui/` |
| `@astrojs/tailwind` | This integration is deprecated for Tailwind v4. It does not exist. | `@tailwindcss/vite` registered as a Vite plugin in `astro.config.mjs` |
| `React.createContext` for **cross-island** state | Astro's partial hydration creates a separate React root per island. Context does not cross island boundaries. | Nano Stores (`nanostores` + `@nanostores/react`). |

**Note on React Context:** Context inside a single island file (i.e., a
compound component under `src/components/islands/`) is fine and expected — for
example, a Form island can use Context internally to pass validation state between
its fields. The prohibition is specifically on Context used to share state
*between* separately hydrated islands.

---

## 11. Data-fetching states: the dashboard exemplar

`src/components/islands/DashboardIsland.tsx` is the canonical reference for how
to handle all three non-happy-path states in a data-fetching island.

### The three states

| State | Condition | What to render |
|---|---|---|
| **Loading** | `isLoading === true` | `<Skeleton>` placeholders — `<KpiSkeleton>`, `<ChartSkeleton>`, `<TableSkeleton>` — that match the layout of the real content so there is no layout shift on hydration. |
| **Error** | `error !== null` | A structured error card with a **Retry** button. For GitHub rate-limit errors (HTTP 403 / 429) render a dedicated `<RateLimitErrorCard>` that explains the 60 req/h unauthenticated cap, shows "resets in ~N min" when the `X-RateLimit-Reset` header was captured, and links to the backend proxy option (`PUBLIC_API_BASE`, docs/building/backend). |
| **Empty** | Successful load, zero items | A positive / celebratory message — never the same copy as the loading placeholder. For the open-issues KPI when count is 0: a "🎉 inbox zero" sublabel rendered in emerald. For charts with no data: "No issues yet — all clear!" |

### Structured errors

To propagate HTTP metadata (status code, rate-limit reset epoch) from the
`queryFn` to the error display component, the island throws a typed error class
instead of a bare `Error`:

```ts
class GitHubApiError extends Error {
  readonly status: number;
  readonly rateLimitReset: number | undefined; // Unix epoch seconds

  constructor(status: number, rateLimitReset: number | undefined) {
    super(`GitHub API ${status}`);
    this.status = status;
    this.rateLimitReset = rateLimitReset;
  }
}
```

The `queryFn` parses `X-RateLimit-Reset` from the response headers and attaches
it to the error before throwing. The error UI then computes "resets in ~N min"
at **render time** (not at throw time) so the countdown reflects elapsed time.

```ts
// Inside queryFn:
const resetHeader = res.headers.get('X-RateLimit-Reset');
const rateLimitReset = resetHeader ? parseInt(resetHeader, 10) : undefined;
throw new GitHubApiError(res.status, rateLimitReset);

// In the UI component:
const minsUntilReset = error.rateLimitReset !== undefined
  ? Math.max(1, Math.ceil((error.rateLimitReset * 1000 - Date.now()) / 60_000))
  : null;
```

### File pointers

- Island: `src/components/islands/DashboardIsland.tsx`
- Page: `src/pages/demos/dashboard.astro`
- Tests: `src/tests/wave4-dashboard-states.test.ts`

### Applying the pattern elsewhere

Any island that fetches remote data should follow the same three-state model:

1. **Loading** — skeleton that mirrors the final layout.
2. **Error** — structured card with a retry action. Distinguish error subtypes
   (rate-limit, auth, network, server) so the user receives actionable guidance.
3. **Empty** — celebratory or neutral copy that is clearly distinct from loading.
   Never show the loading placeholder copy in the empty state.

---

## 12. Island lifecycle discipline

Every React island that registers side-effects in `useEffect` must clean them up
in the cleanup function. Stale listeners are the most common memory leak and are
especially dangerous if Astro's `<ClientRouter />` is ever adopted (see the
next subsection: today's cross-document transitions do not keep islands alive).

### Cross-document View Transitions

An inline `@view-transition { navigation: auto; }` rule in `BaseLayout.astro`
enables cross-document transitions before external stylesheets load.
Navigation still loads a new document and islands unmount normally.
When the browser aborts a transition (a second navigation
before the first settles, a fast back/forward), the transition's promises
reject. An inline guard in `BaseLayout.astro`'s `<head>` handles them on
`pageswap` and `pagereveal`, so aborts no longer show up as
`Uncaught (in promise)` console errors or trip console guards and error
reporting (#355). Keep it if you replace the layout; it is covered by
`src/tests/view-transition-guard.test.ts`.

### createDisposer

Use `createDisposer()` from `src/lib/disposer.ts` to group all teardowns.

```tsx
import React from 'react';
import { createDisposer } from '@/lib/disposer';

export default function MyIsland() {
  React.useEffect(() => {
    const d = createDisposer();

    // addEventListener wrapper — removeEventListener is queued automatically
    d.on(window, 'resize', handleResize);

    // setInterval wrapper — clearInterval is queued automatically
    d.interval(5000, () => poll());

    // Arbitrary teardown (e.g. for APIs with their own cleanup methods)
    const observer = new IntersectionObserver(cb);
    observer.observe(el);
    d.add(() => observer.disconnect());

    return d.dispose; // single cleanup
  }, []);

  return <div>...</div>;
}
```

The canonical exemplar is `src/components/islands/HydrationCanary.tsx`.

### Hydration-safe client preferences

Browser-only values — theme, locale, `prefers-reduced-motion` — cannot be read
during SSR. Reading them on first render causes a hydration mismatch. Use
`useClientPreference` from `src/lib/use-client-preference.ts`.

```tsx
import { useClientPreference, staticSubscribe } from '@/lib/use-client-preference';

// Stable across SSR + first paint; updates post-hydration without mismatch.
const theme = useClientPreference(
  () => (localStorage.getItem('theme') ?? 'light') as Theme,
  'light',         // server default — renders on server AND first client paint
  (onChange) => {
    window.addEventListener('storage', onChange);
    return () => window.removeEventListener('storage', onChange);
  },
);
```

Use `staticSubscribe` (re-exported from the module) when the value only changes
on page reload and no event listener is needed.

---

## 13. List state normalization with useListing

Every island that fetches a list of items goes through the same five states.
Use `useListing` from `src/lib/use-listing.ts` to make the transition explicit
and testable.

### The five states

| Status | Condition | What to render |
|---|---|---|
| `loading` | `isLoading === true` | `<Skeleton>` placeholders |
| `error` | fetch failed | `<ErrorState>` with retry action |
| `empty-zero` | fetch succeeded, zero items in the source | `<EmptyState>` — celebratory / "all clear" |
| `empty-filtered` | items exist, active filter matches nothing | `<EmptyState>` — actionable / "try a different search" |
| `ready` | filtered items to display | render the list |

### Why two empty states?

`empty-zero` and `empty-filtered` require different copy and actions:
- Zero-data: "No issues yet — be the first to file one." (Positive; primary CTA)
- Filtered: "No results for 'authentication'. Try clearing the filter." (Actionable; secondary CTA)

Conflating them with a single state leads to confusing copy like "No issues yet"
when the user has just typed a search term.

### Usage

```tsx
import { useListing } from '@/lib/use-listing';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';

const listing = useListing({
  isLoading: query.isLoading,
  error: query.error ?? null,
  allItems: query.data ?? [],
  filteredItems: (query.data ?? []).filter(applySearch),
});

if (listing.status === 'loading') return <Skeleton />;
if (listing.status === 'error')
  return (
    <ErrorState
      title="Failed to load"
      hint={listing.error.message}
      action={<Button onClick={refetch}>Retry</Button>}
    />
  );
if (listing.status === 'empty-zero')
  return <EmptyState title="No items yet" description="Items you add will appear here." />;
if (listing.status === 'empty-filtered')
  return <EmptyState title="No results" description="Try a different search term." />;
return <List items={listing.items} />;
```

### EmptyState vs ErrorState

| Component | When to use | Semantic root |
|---|---|---|
| `EmptyState` | Zero data or filtered-to-empty | `<div>` (no alert semantics — it's not an error) |
| `ErrorState` | Fetch failure or unexpected error | `<div role="alert">` (announced to screen readers immediately) |

Both live in `src/components/ui/` and accept `icon`, `title`, a hint/description
slot, and an `action` slot.

---

## 14. FeedbackFAB and the AI triage trust gate

The FeedbackFAB files GitHub issues from anonymous visitors, and those
issues feed the Claude triage workflow. The two surfaces are deliberately
decoupled by a **human-in-the-loop gate** (ADR 0007): the triage workflow
only auto-runs for issues opened by OWNER/MEMBER/COLLABORATOR authors —
anonymous FAB-filed issues wait until a maintainer applies the
`ai-approved` label. Issue content is always treated as untrusted data by
the triage prompt; never weaken either layer when touching
`.github/workflows/claude.yml` or the FAB.

## 15. Does the guideline doc alone actually work? — the vibe-test harness

`docs/component-guidelines/` (ROADMAP Epic 26) is written for a coding agent
to build correct usage code from the doc **without** reading the
component's real source. That's a testable claim, not just an aspiration —
`npm run vibe-test` (`scripts/vibe-test.ts`) spawns a fresh model session,
gives it ONLY one component's guideline section, and type-checks whatever
it builds against the real component. Run it after writing or editing a
guideline doc to sanity-check it actually teaches what you think it does.
Requires `ANTHROPIC_API_KEY` in the environment (same var name
`.github/workflows/claude.yml` uses) — see **`docs/vibe-test.md`** for the
full write-up, including how the scoring works and the (currently
unactivated, human-opt-in-only) path to a nightly scheduled run.

## Checklist for new components

Use this before opening a PR:

- [ ] Component lives in `src/components/ui/` (primitive) or `src/components/islands/` (interactive composition).
- [ ] No `@radix-ui/*` imports anywhere in the file.
- [ ] No `framer-motion`, `@tremor/react`, or `@astrojs/tailwind` imports.
- [ ] Compound components are wrapped in one island file, not spread across an `.astro` page.
- [ ] CSS classes use semantic tokens (`bg-background`, `text-foreground`) not literal palette values (`bg-gray-950`).
- [ ] A `*.test.ts` file ships alongside the component, covering at minimum: export exists, no forbidden imports.
- [ ] Component has an entry in `src/content/gallery.ts` (rendered at `/gallery`), and `npm run gen:catalog` was run so `docs/component-catalog.md` is current.
- [ ] `npm run check` passes: it already runs Astro check, type-check, the tests, ESLint, the TS-pragma check, the build and the per-page JS budgets (`check:budgets`).
