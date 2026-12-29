/**
 * Single source of truth for the /gallery/* route.
 *
 * Each entry describes one component or group on the gallery. The dynamic
 * route at /gallery/[component] consumes this manifest. Visual regression
 * baselines key off the `slug`, so every entry here automatically gets a
 * snapshot at tests/__screenshots__/chromium-{light,dark}/gallery-<slug>.png.
 */

export interface GalleryEntry {
  /** URL slug — appears as /gallery/<slug>. */
  slug: string;
  /** Display name. */
  name: string;
  /**
   * What it is, then "Use for: …. Not for: …." (#534): people read it on the
   * component's page, agents in the registry and through the MCP server.
   * Cards show only the first part (`cardSummary`).
   */
  summary: string;
  /** Names of individual controls demonstrated on a grouped detail page. */
  searchTerms?: string[];
  /**
   * Path to the source file (used to display "Edit on GitHub" link).
   * Relative to the repo root.
   */
  source: string;
  /** Status tag shown as a small badge. */
  status: 'stable' | 'beta' | 'experimental';
  /**
   * Category bucket on the index page.
   */
  category: 'primitives' | 'forms' | 'advanced' | 'compound' | 'overlays' | 'disclosure' | 'feedback' | 'data' | 'charts' | 'motion' | 'pwa' | 'navmenu' | 'extras' | 'gen-ai' | 'inceptor';
  /**
   * Optional install command for shadcn-style components.
   * If omitted, the gallery omits the install section.
   */
  install?: string;
  /**
   * The Showcase* island that renders the rendered example.
   * Must be one of the keys in src/components/gallery/islands.ts.
   */
  island?: string;
  /**
   * Recommended hydration directive for real-world usage of this component
   * (ROADMAP Epic 16 — inline hydration badges on the gallery detail page).
   * Optional and backward-compatible: every entry below predates this field,
   * so `src/lib/gallery-badges.ts`'s `getHydrationDirective()` falls back to
   * `'client:visible'` — the directive every gallery demo island already
   * uses in `[component].astro` — when omitted. Set explicitly only when a
   * component's *documented* real-page usage differs from that default.
   */
  hydration?: 'client:load' | 'client:idle' | 'client:visible' | 'client:media' | 'client:only';
}

export const galleryManifest: GalleryEntry[] = [
  // Primitives — single-element components from src/components/ui/
  {
    slug: 'primitives',
    name: 'Primitives',
    summary:
      'Button, Input, Label, Card, Table, Badge — every primitive in one place, every variant on screen. Use for: actions, typed input with its label, grouping in cards, plain tables and short status badges. Not for: going to another page (use a link), or a table people sort and filter (use DataTable).',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'primitives',
    install: 'npx shadcn@latest add button input label card table badge --yes',
    island: 'ShowcaseSimples',
  },
  // Form controls — Base UI input primitives
  {
    slug: 'form-controls',
    name: 'Form controls',
    summary:
      'Select, Checkbox, Radio group, Switch, Slider, Textarea — every input on Base UI primitives. Use for: picking a value: Radio group for a few visible options, Select for a short closed list, Checkbox for a yes or no sent on submit, Switch for a setting applied at once, Slider for a rough amount. Not for: a long list to search (use Combobox), or an exact number typed on its own (use Number field).',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'forms',
    install: 'npx shadcn@latest add select checkbox radio-group switch slider textarea --yes',
    island: 'ShowcaseFormControls',
    searchTerms: ['SliderField'],
  },
  // Advanced inputs — Base UI + composed controls
  {
    slug: 'advanced',
    name: 'Advanced inputs',
    summary:
      'Toggle, Toggle group, Number field, Toolbar, Sheet, Rating, Tag input, Input OTP. Use for: on and off buttons, exact numbers, a row of editor actions, a side panel, a star score, a list of short values and one-time codes. Not for: a saved setting (use Switch), a question that must be answered (use Alert dialog), or a password (use Password input).',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'advanced',
    island: 'ShowcaseAdvanced',
  },
  // Universal input & utility primitives (ROADMAP Epic 21)
  {
    slug: 'input-primitives',
    name: 'Input & utility primitives',
    summary:
      'Date picker, Date range picker, Time picker, Color picker, Editable, Password input, Clipboard, Toggle group (segmented). Use for: dates and times, colours, editing a value in place, passwords, copying a value and switching between a few views. Not for: a date far from today, such as a birth date (use three fields), or a block of code to copy (use Code block).',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'advanced',
    install: 'npm install react-day-picker @zag-js/editable @zag-js/react',
    island: 'ShowcaseInputPrimitives',
  },
  // Compound components — shared internal state, single-island only
  {
    slug: 'dialog',
    name: 'Dialog',
    summary: 'Modal dialog on Base UI primitive — accessible, dismissible by ESC + backdrop. Use for: a short task or a detail that needs attention without leaving the page. Not for: confirming a destructive action (use Alert dialog), a long flow (use a page), or a hint (use Tooltip).',
    source: 'src/components/ui/dialog.tsx',
    status: 'stable',
    category: 'compound',
    island: 'ShowcaseDialog',
  },
  {
    slug: 'dropdown-menu',
    name: 'Dropdown menu',
    summary: 'Anchored menu on Base UI Menu primitive with align/side props. Use for: a list of actions or options behind one button. Not for: the value of a form field (use Select), or site navigation (use Navigation menu).',
    source: 'src/components/ui/dropdown-menu.tsx',
    status: 'stable',
    category: 'compound',
    island: 'ShowcaseDropdown',
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    summary: 'Tabbed panels on Base UI Tabs primitive. Use for: a few views of one thing, shown one at a time on the same page. Not for: steps in order (use Stepper), moving between pages (use links), or content people compare side by side.',
    source: 'src/components/ui/tabs.tsx',
    status: 'stable',
    category: 'compound',
    island: 'ShowcaseTabs',
  },
  {
    slug: 'toast',
    name: 'Toast',
    summary: 'Transient notification using Base UI Toast primitive + createToastManager. Use for: a brief confirmation or failure that needs no action now, or an optional one such as Undo. Not for: an error of one field (use Field), or a message that must stay until it is solved (use Alert or Flashbar).',
    source: 'src/components/ui/toast.tsx',
    status: 'stable',
    category: 'compound',
    island: 'ShowcaseToast',
  },
  {
    slug: 'form',
    name: 'Form',
    summary:
      'Compound form on Base UI Field + react-hook-form + Zod. Single island because compound state. Use for: a form validated against a Zod schema, on react-hook-form. Not for: a single control (use Field), or a form that must work without its script.',
    source: 'src/components/ui/form.tsx',
    status: 'stable',
    category: 'compound',
    island: 'ShowcaseForm',
  },
  // Form and code pieces (#534)
  {
    slug: 'field',
    name: 'Field',
    summary:
      'Label, control, hint and error tied together, on Base UI Field. Use for: a control that needs a name, help or a message. Not for: a form already built with the react-hook-form parts of Form.',
    searchTerms: ['FieldSet', 'FieldGroup', 'FieldError'],
    source: 'src/components/ui/field.tsx',
    status: 'stable',
    category: 'forms',
    island: 'ShowcaseField',
  },
  {
    slug: 'input-group',
    name: 'Input group',
    summary:
      'A prefix, unit, icon or button inside the border of an input or textarea. Use for: https://, a currency, a search icon, clear or copy. Not for: two values that people type, or a prefix they must change.',
    searchTerms: ['InputGroupAddon', 'InputGroupButton'],
    source: 'src/components/ui/input-group.tsx',
    status: 'stable',
    category: 'forms',
    island: 'ShowcaseInputGroup',
  },
  {
    slug: 'code-block',
    name: 'Code block',
    summary:
      'Code to read and copy, with a title and numbered or marked lines. Use for: commands, snippets and short changes. Not for: a word inside a sentence, editing code, or syntax highlighting.',
    searchTerms: ['CodeBlockCopyButton', 'Snippet'],
    source: 'src/components/ui/code-block.tsx',
    status: 'stable',
    category: 'extras',
    island: 'ShowcaseCodeBlock',
  },
  // Navigation & menus — combobox/command/nav-menu/menubar/stepper
  {
    slug: 'navigation',
    name: 'Navigation & menus',
    summary: 'Combobox, Command palette (⌘K), Navigation menu, Menubar, Stepper. Use for: picking from a long list by typing (Combobox), running commands (Command palette), site links with panels (Navigation menu), application menus (Menubar) and steps in order (Stepper). Not for: a few options that fit on screen (use Radio group), or a menubar as the navigation of an ordinary website.',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'navmenu',
    island: 'ShowcaseNav',
  },
  // Overlays — anchored/portal popups on Base UI
  {
    slug: 'overlays',
    name: 'Overlays',
    summary:
      'Tooltip, Popover, Alert dialog, Hover card, Context menu — all on Base UI portals. Use for: a short label (Tooltip), controls beside what opened them (Popover), confirming a destructive action (Alert dialog), a preview of a link (Hover card) and actions on an item (Context menu). Not for: information people must have in a Tooltip, Hover card or Context menu, which are easy to miss and hard to reach on touch screens.',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'overlays',
    install: 'npx shadcn@latest add tooltip popover alert-dialog hover-card context-menu --yes',
    island: 'ShowcaseOverlays',
  },
  // Disclosure & layout — accordion/collapsible/avatar/skeleton/scroll/ratio
  {
    slug: 'disclosure',
    name: 'Disclosure & layout',
    summary:
      'Accordion, Collapsible, Avatar, Skeleton, Separator, Scroll area, Aspect ratio. Use for: detail shown when asked (Accordion, Collapsible), a picture of a person (Avatar), a loading shape (Skeleton), dividing (Separator), scrolling in a box (Scroll area) and fixed proportions (Aspect ratio). Not for: hiding what most people need, or a wait with no known shape (use Spinner).',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'disclosure',
    install:
      'npx shadcn@latest add accordion collapsible avatar skeleton separator scroll-area aspect-ratio --yes',
    island: 'ShowcaseDisclosure',
  },
  // Navigation & feedback — breadcrumb/pagination/alert/spinner/meter/empty/error…
  {
    slug: 'feedback',
    name: 'Navigation & feedback',
    summary:
      'Breadcrumb, Pagination, Alert, Spinner, Meter, Kbd, Description list, Empty state, Error state. Use for: where you are and moving through pages, a message in the page, a wait, a measured level, key hints, name and value pairs, and an empty or failed list. Not for: the progress of a task (use ProgressBar), or a passing confirmation (use Toast).',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'feedback',
    island: 'ShowcaseFeedback',
  },
  // Unified fieldType abstraction (ROADMAP Epic 24)
  {
    slug: 'field-type',
    name: 'fieldType',
    summary:
      'One field definition (money, status, date, select…) drives DataTable cell rendering, PropertyFilter widgets, Form fields, and description-list rows — instead of wiring each surface by hand. Use for: one data field that appears as a table cell, a filter, a form input and a detail row. Not for: a value shown or edited in one place only (use the component itself).',
    source: 'src/lib/field-type.ts',
    status: 'stable',
    category: 'data',
    island: 'ShowcaseFieldType',
  },
  // Data — TanStack Table / Virtual
  {
    slug: 'data-table',
    name: 'DataTable',
    summary:
      'Generic <DataTable> on TanStack Table + Virtual. Sort, filter, column visibility/pinning, resizing, virtualization, URL state sync, row selection + ActionBar, per-column filters, expandable rows, summary row, localStorage-persisted visibility, and a server-driven `request` contract wired through useListing. Use for: many rows that people sort, filter, select or page through. Not for: a short static table (use Table), or the values of one record (use Description list).',
    source: 'src/components/ui/data-table.tsx',
    status: 'stable',
    category: 'data',
    island: 'ShowcaseDataTable',
  },
  // Charts — Recharts + KPIs
  {
    slug: 'kpis',
    name: 'KPI primitives',
    summary:
      'Tremor-Raw-style: KpiCard, Metric, ProgressBar, Tracker, Callout, Divider. CSS-var-themed, dark-mode-flip. Use for: a headline number with its change, progress, a status history, a note and a labelled divider. Not for: a trend over many points (use Charts), or numbers nobody acts on.',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'charts',
    island: 'ShowcaseKpis',
  },
  {
    slug: 'charts',
    name: 'Charts',
    summary:
      'Themed Recharts wrappers (Line, Bar, Area, Donut). Colors come from --chart-1..5 CSS vars. Use for: a trend (line, area), a comparison (bar) or the parts of a whole in a few slices (donut). Not for: a handful of exact values (use Table), or a tiny trend beside a number (use Sparkline).',
    source: 'src/components/ui/charts/',
    status: 'stable',
    category: 'charts',
    island: 'ShowcaseCharts',
  },
  // Motion
  {
    slug: 'motion',
    name: 'Motion (lazy)',
    summary:
      'LazyMotion + domAnimation pattern with strict mode. Motion code is in a separate lazy chunk. Use for: React animation that CSS transitions cannot do, loaded when needed. Not for: hover, focus or entrance effects that CSS already does.',
    source: 'src/components/islands/MotionDemo.tsx',
    status: 'stable',
    category: 'motion',
    island: 'MotionDemo',
  },
  // PWA
  {
    slug: 'pwa',
    name: 'PWA prompts',
    summary:
      'InstallButton + UpdateToast — driven by virtual:pwa-register events through Nano Stores. Use for: offering to install the app and saying that a new version is ready. Not for: a site that is not installable, or asking to install before the person has used it.',
    source: 'src/components/islands/',
    status: 'stable',
    category: 'pwa',
    island: 'ShowcasePWA',
  },
  // Extras & data-viz — tree/timeline/bar-list/sparkline/gauge
  {
    slug: 'extras',
    name: 'Extras & data-viz',
    summary: 'Tree view, Timeline, Bar list, Sparkline, Gauge. Use for: a hierarchy (Tree view), events in order (Timeline), ranked values (Bar list), a trend beside a number (Sparkline) and one value on a scale (Gauge). Not for: a flat list, or values people must read exactly (use Table).',
    source: 'src/components/ui/',
    status: 'stable',
    category: 'extras',
    island: 'ShowcaseExtras',
  },
  // Generative AI — agent-native UI primitives (#204)
  {
    slug: 'gen-ai',
    name: 'Generative AI',
    summary:
      'Chat thread (stick-to-bottom scroll), prompt input, streaming + thinking states, AI output label (disclosure), citations, and response feedback. Use for: a chat with an AI model, with streamed text, the notice that it is AI, sources and feedback. Not for: messages between people, or a form that calls a model once.',
    source: 'src/components/ui/ai/',
    status: 'stable',
    category: 'gen-ai',
    island: 'ShowcaseAI',
  },
  // Inceptor
  {
    slug: 'error-boundary',
    name: 'ErrorBoundary',
    summary:
      'Throw an error inside an island — get a pre-filled GitHub issue with stack trace, component path, URL, and UA. Use for: keeping a crash inside one island and letting the person report it. Not for: errors of event handlers or requests, which it does not catch (use Error state or Toast).',
    source: 'src/components/islands/ErrorBoundary.tsx',
    status: 'stable',
    category: 'inceptor',
    island: 'ShowcaseErrorBoundary',
  },
  // Resizable layout & bulk actions (ROADMAP Epic 22)
  {
    slug: 'splitter',
    name: 'Splitter',
    summary:
      'Resizable master-detail panes on @zag-js/splitter (ADR 0009 — Base UI ships no equivalent). Drag or arrow-key resize, per-panel min/max size. Use for: panes that people resize, such as a list beside its detail. Not for: a fixed page layout, or panes side by side on a phone.',
    source: 'src/components/ui/splitter.tsx',
    status: 'stable',
    category: 'disclosure',
    install: 'npm install @zag-js/splitter @zag-js/react',
    island: 'ShowcaseSplitter',
  },
  {
    slug: 'action-bar',
    name: 'Action Bar',
    summary:
      'Bottom-anchored, dismissible bulk-action toolbar — the "N items selected" pattern. Data-source agnostic: plugs into DataTable row selection or any other list. Use for: actions on the items selected right now. Not for: the main actions of a page, or a message (use Toast or Alert).',
    source: 'src/components/ui/action-bar.tsx',
    status: 'stable',
    category: 'feedback',
    island: 'ShowcaseActionBar',
  },
  // DataTable power features (ROADMAP Epic 23)
  {
    slug: 'download-trigger',
    name: 'Download Trigger',
    summary:
      'Icon/label button with a loading state while an async export function runs, then downloads the resolved Blob. Standalone — pairs with DataTable\'s `onExport` prop but composes into any export flow. Use for: a file built when asked for, with a wait and a failure to show. Not for: a file that already has a URL (use a link with download).',
    source: 'src/components/ui/download-trigger.tsx',
    status: 'stable',
    category: 'data',
    island: 'ShowcaseDownloadTrigger',
  },
];

/** The summary without "Use for / Not for", for cards and meta descriptions. */
export const cardSummary = ({ summary }: Pick<GalleryEntry, 'summary'>) =>
  summary.split(' Use for: ')[0];

export function getByCategory(category: GalleryEntry['category']): GalleryEntry[] {
  return galleryManifest.filter((e) => e.category === category);
}

export const categoryLabels: Record<GalleryEntry['category'], string> = {
  primitives: 'Primitives',
  forms: 'Form controls',
  advanced: 'Advanced inputs',
  navmenu: 'Navigation & menus',
  compound: 'Compound components',
  overlays: 'Overlays',
  disclosure: 'Disclosure & layout',
  feedback: 'Feedback & status',
  data: 'Data',
  charts: 'KPIs & charts',
  motion: 'Motion',
  pwa: 'PWA',
  extras: 'Extras & data-viz',
  'gen-ai': 'Generative AI',
  inceptor: 'Inceptor reporting',
};

export const categoryOrder: GalleryEntry['category'][] = [
  'primitives',
  'forms',
  'advanced',
  'navmenu',
  'compound',
  'overlays',
  'disclosure',
  'feedback',
  'data',
  'charts',
  'motion',
  'pwa',
  'extras',
  'inceptor',
];
