import { AXES, DIRECTIONS } from '../../scripts/design-dna.mjs';
import { LOOKS } from '../../scripts/looks.mjs';
import { galleryManifest } from './gallery';

export const appDemos = [
  {
    href: '/demos/dashboard/',
    name: 'Dashboard',
    summary:
      'KPIs + charts + DataTable composed on a single page, fetching live GitHub data via TanStack Query.',
    hint: 'Watch the skeletons resolve into live data; sort the Recent issues table.',
  },
  {
    href: '/demos/ai-chat/',
    name: 'AI chat',
    summary:
      'Agent-native UI kit composed: streaming chat thread, thinking state, prompt input, AI output disclosure, and response feedback wired to the issue loop.',
    hint: 'Send a sample prompt and stop the simulated stream while it runs.',
  },
  {
    href: '/demos/data/',
    name: 'Data island',
    summary:
      'GitHub issues fetcher with loading, error, and empty states. Cache persisted to IndexedDB.',
    hint: 'Reload the page — the cache hydrates instantly from IndexedDB before the refetch lands.',
  },
  {
    href: '/demos/data/large/',
    name: '50,000-row table',
    summary:
      'DataTable scaled to 50k deterministic rows via TanStack Virtual. Sort, filter, URL state sync.',
    hint: 'Filter a row, sort a column, and reload to see the selection persist in the URL.',
  },
  {
    href: '/demos/settings/',
    name: 'Settings page',
    summary:
      'Tabbed settings UI composing Select, Switch rows, RadioGroup, Slider, Textarea, Avatar and a Save button with local state.',
    hint: 'Flip controls and hit Save; state is local and the toast self-dismisses.',
  },
  {
    href: '/demos/api/',
    name: 'Backend API',
    summary:
      'The opt-in self-hosted backend contract (Node/Hono + Flask/Pydantic): contact/newsletter handlers, a token-backed GitHub proxy, feedback→issue, and OpenAPI/Swagger.',
    hint: 'Compare static and self-hosted modes, then try the contact form with sample data.',
  },
  {
    href: '/demos/feedback/',
    name: 'Feedback and diagnostics',
    summary: 'Preview the issue report and the diagnostics that would accompany it.',
    hint: 'Enter a sample title, inspect the diagnostics, and preview the report locally.',
  },
  {
    href: '/demos/budget/',
    name: 'Budget workspace',
    summary: 'SliderField and CommandPalette in the collapsible App Layout.',
    hint: 'Set an exact amount and reset it from the command palette.',
  },
];

export const blockDemos = [
  {
    href: '/blocks/hero-media/',
    name: 'Hero media',
    summary: 'Nine graphics driven by design tokens, including an optional WebGL scene.',
  },
  {
    href: '/blocks/composition/',
    name: 'Section composition',
    summary:
      'Five arrangements of the sections below the hero: stack, bento, scroller, editorial, timeline.',
  },
  {
    href: '/blocks/marketing/',
    name: 'Marketing blocks',
    summary:
      'Six landing blocks in plain Astro with zero JS: hero with a theme-aware graphic, highlight headline, paired cards, level ladder, principles panel and CTA band.',
  },
  {
    href: '/blocks/login/',
    name: 'Login block',
    summary:
      'A branded, centered login form: email/password (PasswordInput), a "Forgot password?" link, and an optional "Sign up" link.',
  },
  {
    href: '/blocks/settings/',
    name: 'Settings block',
    summary:
      'Sectioned Tabs — Profile, Notifications, Appearance, and a destructive Danger zone gated by an AlertDialog confirmation.',
  },
  {
    href: '/blocks/app-layout/',
    name: 'App Layout sidebar variants',
    summary:
      'AppLayoutIsland with an icon-collapse rail and a dual (primary + contextual) sidebar — opt-in, backward compatible.',
  },
];

const blockExamples = {
  marketing: {
    hero: 'Theme-aware landing hero',
    headline: 'Highlight headline',
    cards: 'Paired cards',
    ladder: 'Level ladder',
    principles: 'Principles panel',
    cta: 'Call-to-action band',
  },
  login: { login: 'Login form example' },
  settings: { settings: 'Tabbed settings example' },
  'app-layout': {
    'app-layout-icon-collapse': 'Icon-collapse sidebar',
    'app-layout-dual': 'Dual sidebar',
  },
};

interface DemoLink {
  name: string;
  href: string;
  darkHref?: string;
}

export const demoTopics: { name: string; links: DemoLink[] }[] = [
  {
    name: 'Components',
    links: [
      ...galleryManifest.map(({ name, slug }) => ({ name, href: `/gallery/${slug}/#example` })),
      { name: 'SliderField', href: '/gallery/form-controls/#slider-field' },
      { name: 'CommandPalette', href: '/gallery/navigation/#command-palette' },
      { name: 'EmptyState', href: '/gallery/feedback/#empty-state' },
    ],
  },
  {
    name: 'Page blocks and app patterns',
    links: [
      ...blockDemos,
      ...Object.entries(blockExamples).flatMap(([page, examples]) =>
        Object.entries(examples).map(([id, name]) => ({
          name,
          href: `/blocks/${page}/#block-demo-${id}`,
        })),
      ),
      { name: 'App Layout keyboard controls', href: '/showcase/app-layout/#keyboard-heading' },
      { name: 'Mobile App Layout', href: '/showcase/app-layout/#mobile-heading' },
      {
        name: 'Resource details and empty states',
        href: '/showcase/resource-details/#states-heading',
      },
      { name: 'Linear and conditional wizards', href: '/showcase/wizard/#conditional-heading' },
    ],
  },
  {
    name: 'Design directions and starting landings',
    links: [
      { name: 'Compare directions', href: '/looks/#directions' },
      { name: 'Try an accent', href: '/looks/#accent-title' },
      ...Object.keys(LOOKS).map((key) => ({
        name: `${key.charAt(0).toUpperCase()}${key.slice(1)} landing`,
        href: `/looks/#look-${key}`,
      })),
      ...Object.entries(DIRECTIONS).map(([key, direction]) => ({
        name: direction.name,
        href: `/looks/${key}/light.html`,
        darkHref: `/looks/${key}/dark.html`,
      })),
    ],
  },
  {
    name: 'Hero media variants',
    links: Object.keys(AXES.hero).map((kind) => ({
      name: kind,
      href: `/blocks/hero-media/#hero-${kind}`,
    })),
  },
  {
    name: 'Section composition variants',
    links: Object.keys(AXES.composition).map((kind) => ({
      name: kind,
      href: `/blocks/composition/#composition-${kind}`,
    })),
  },
  {
    name: 'Offline, tooling and native apps',
    links: [
      { name: 'PWA install, offline and update', href: '/gallery/pwa/#example' },
      { name: 'Design a generated project', href: '/docs/building/demo-project/' },
      {
        name: 'Test Tauri on desktop and Android',
        href: '/docs/building/demo-project/#native-apps',
      },
    ],
  },
];
