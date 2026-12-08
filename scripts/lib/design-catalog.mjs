/**
 * The design catalogue behind scripts/design-dna.mjs: type pairings and
 * style directions. Data only.
 *
 * Sources (the UX/UI research behind the scaffold, 2026-12: docs/design/research/ux-ui-diversity/
 * in the template repository):
 * the direction taxonomy (22 directions, of which the 14 below can be built
 * from tokens alone: no WebGL, no CJK payloads, no kinetic type), the
 * pairing catalogue (every family verified on Fontsource, OFL-1.1), and the
 * list of looks AI output converges on (Anthropic's frontend-design skill,
 * 2025–2026: Inter/Roboto, purple gradients on white, cream + serif +
 * terracotta, near-black + acid green, identical rounded cards, all-caps
 * labels above every heading). A direction's hues and pairings steer away
 * from those defaults on purpose; `dont` says so in words.
 *
 * Every font here is a devDependency of the template, so init.mjs can pin
 * its version and compute its metric-matched fallback faces, and
 * src/tests/design-dna.test.ts can check that each file exists.
 */

/** A variable family from @fontsource-variable. */
const v = (id, family, kind) => ({
  pkg: `@fontsource-variable/${id}`,
  family,
  cssFamily: `${family} Variable`,
  file: `${id}-latin-wght-normal.woff2`,
  kind,
});
/** A static family from @fontsource (regular weight only unless imported otherwise). */
const s = (id, family, kind) => ({
  pkg: `@fontsource/${id}`,
  family,
  cssFamily: family,
  file: `${id}-latin-400-normal.woff2`,
  kind,
});

const FRAUNCES = v('fraunces', 'Fraunces', 'serif');
const HANKEN = v('hanken-grotesk', 'Hanken Grotesk', 'sans');
const JETBRAINS = v('jetbrains-mono', 'JetBrains Mono', 'mono');
const BRICOLAGE = v('bricolage-grotesque', 'Bricolage Grotesque', 'sans');
const PLEX_SANS = v('ibm-plex-sans', 'IBM Plex Sans', 'sans');
const PUBLIC_SANS = v('public-sans', 'Public Sans', 'sans');
const INSTRUMENT_SANS = v('instrument-sans', 'Instrument Sans', 'sans');
const ARCHIVO = v('archivo', 'Archivo', 'sans');

export const PAIRINGS = {
  'fraunces-hanken': {
    summary:
      'soft optical serif over a warm grotesque (the scaffold default: pick it on purpose, not by inertia)',
    display: FRAUNCES,
    text: HANKEN,
    mono: JETBRAINS,
    note: "Fraunces' SOFT and WONK axes (`font-variation-settings`) make it this product's own.",
  },
  'bricolage-hanken': {
    summary: 'loud, wide-to-condensed grotesque display over a quiet text face',
    display: BRICOLAGE,
    text: HANKEN,
    mono: JETBRAINS,
    note: 'Set display at 700–800 and let the opsz axis tighten the large sizes.',
  },
  'newsreader-instrument': {
    summary: 'newsroom serif with an optical-size axis over a crisp sans',
    display: v('newsreader', 'Newsreader', 'serif'),
    text: INSTRUMENT_SANS,
    mono: JETBRAINS,
    note: "Newsreader's opsz axis runs from headline to caption: one family for both.",
  },
  'source-superfamily': {
    summary: 'Source Serif 4, Source Sans 3 and Source Code Pro: shared metrics, lowest risk',
    display: v('source-serif-4', 'Source Serif 4', 'serif'),
    text: v('source-sans-3', 'Source Sans 3', 'sans'),
    mono: v('source-code-pro', 'Source Code Pro', 'mono'),
    note: 'A superfamily: contrast comes from size and weight, not from clashing shapes.',
  },
  plex: {
    summary: 'IBM Plex Sans throughout, Plex Mono for numbers and code: engineered, neutral',
    display: PLEX_SANS,
    text: PLEX_SANS,
    mono: s('ibm-plex-mono', 'IBM Plex Mono', 'mono'),
    note: 'Plex Mono is static: it ships one weight (400); use tabular figures for data.',
  },
  'bodoni-albert': {
    summary: 'high-contrast Didone display over a clean geometric sans: couture',
    display: v('bodoni-moda', 'Bodoni Moda', 'serif'),
    text: v('albert-sans', 'Albert Sans', 'sans'),
    mono: JETBRAINS,
    note: 'Keep Bodoni at 32 px and up; its hairlines vanish at text sizes.',
  },
  'archivo-grid': {
    summary: 'one grotesque family from condensed headlines to body: Swiss rigour',
    display: ARCHIVO,
    text: ARCHIVO,
    mono: JETBRAINS,
    note: "Archivo's width axis (wdth 62–125) gives condensed headlines without a second family.",
  },
  'instrument-quiet': {
    summary: 'delicate same-foundry serif and sans: restraint as the premium signal',
    display: s('instrument-serif', 'Instrument Serif', 'serif'),
    text: INSTRUMENT_SANS,
    mono: JETBRAINS,
    note: 'Instrument Serif is static and has one weight: hierarchy comes from size and italics.',
  },
  'public-atkinson': {
    summary: 'civic sans over a typeface designed for low-vision legibility',
    display: PUBLIC_SANS,
    text: v('atkinson-hyperlegible-next', 'Atkinson Hyperlegible Next', 'sans'),
    mono: JETBRAINS,
    note: 'Set body text at 18–19 px (the GOV.UK precedent) and keep two weights.',
  },
  funnel: {
    summary: 'friendly product grotesque in display and text cuts: warm product UI without Inter',
    display: v('funnel-display', 'Funnel Display', 'sans'),
    text: v('funnel-sans', 'Funnel Sans', 'sans'),
    mono: JETBRAINS,
  },
  terminal: {
    summary: 'wide monospace display over a readable sans, mono for data',
    display: v('martian-mono', 'Martian Mono', 'mono'),
    text: PLEX_SANS,
    mono: JETBRAINS,
    note: 'Mono for headings and data only: running text stays in the sans.',
  },
  'fredoka-nunito': {
    summary: 'rounded display over a rounded text face: friendly, young',
    display: v('fredoka', 'Fredoka', 'sans'),
    text: v('nunito', 'Nunito', 'sans'),
    mono: JETBRAINS,
  },
  'young-rethink': {
    summary: 'soft craft serif over a humane sans: natural, made by hand',
    display: s('young-serif', 'Young Serif', 'serif'),
    text: v('rethink-sans', 'Rethink Sans', 'sans'),
    mono: JETBRAINS,
    note: 'Young Serif is static and has one weight: use it large, never bold-faked.',
  },
};

/**
 * Directions: coherent regions of the DNA space. Each axis lists the values
 * the direction allows, canonical first (the seed picks among them). `hues`
 * are brand hues that suit it (OKLCH degrees), also canonical first. `look`
 * is the starting landing (scripts/looks.mjs) when no `--look` is given.
 */
export const DIRECTIONS = {
  swiss: {
    name: 'Swiss / grid-objective',
    research: 'D1',
    summary: 'Typography and the grid are the whole system: the structure is the image.',
    suits:
      'architecture, studios, cultural institutions, infrastructure, B2B and devtools that want to read as rigorous',
    avoidFor: "children's products, warm community brands, emotional consumer goods",
    look: 'product',
    hues: [264, 150, 230, 25],
    axes: {
      pairing: ['archivo-grid', 'plex'],
      scale: ['poster', 'balanced'],
      shape: ['sharp'],
      depth: ['flat'],
      density: ['regular', 'compact'],
      motion: ['still'],
      neutral: ['pure', 'cool'],
      texture: ['none', 'grid'],
      harmony: ['monochrome', 'complementary'],
      hero: ['type', 'horizon'],
      composition: ['editorial', 'stack'],
    },
    do: [
      'Flush-left, ragged-right text on a visible 12-column grid; place things asymmetrically',
      'Rules (1 px lines) for structure instead of cards; large index numerals',
      'One signal colour for actions and emphasis, flat fills only',
    ],
    dont: [
      'Gradients, shadows or rounded cards',
      'Red as the signal colour by default (the Swiss cliché)',
      'Tiny all-caps metadata, or grey hairlines as the only separator',
    ],
  },
  editorial: {
    name: 'Editorial / magazine',
    research: 'D2',
    summary:
      'Reading comes first: a serif display, a clear headline hierarchy, captions, pull quotes.',
    suits: 'publications, research, nonprofits, essays, changelogs, documentation hubs',
    avoidFor: 'transactional apps and dashboards',
    look: 'editorial',
    hues: [255, 15, 150, 300],
    axes: {
      pairing: ['newsreader-instrument', 'source-superfamily', 'fraunces-hanken'],
      scale: ['editorial'],
      shape: ['sharp', 'crisp'],
      depth: ['flat'],
      density: ['airy', 'regular'],
      motion: ['still', 'calm'],
      neutral: ['warm', 'pure'],
      texture: ['none', 'grain'],
      harmony: ['analogous', 'monochrome'],
      hero: ['type', 'mesh'],
      composition: ['editorial', 'timeline'],
    },
    do: [
      'Body text at 18–21 px with a 60–75 character measure',
      'Thick top rules and hairlines for structure; bylines, captions and credits',
      'Old-style figures and italics for emphasis',
    ],
    dont: [
      'Cream + serif + terracotta: the look AI output now converges on — pick ink, oxblood, forest or plum',
      'Light-grey captions, or justified text without hyphenation',
      'Cards with shadows around articles',
    ],
  },
  quiet: {
    name: 'Quiet minimal',
    research: 'D3',
    summary:
      'Restraint as the premium signal: large whitespace, a muted palette, few elements, slow pacing.',
    suits: 'premium consumer, hospitality, furniture, architecture, wellness',
    avoidFor: 'data-heavy products, discount retail, urgent tasks',
    look: 'editorial',
    hues: [200, 140, 250, 330],
    axes: {
      pairing: ['instrument-quiet', 'source-superfamily'],
      scale: ['balanced', 'editorial'],
      shape: ['sharp', 'crisp'],
      depth: ['flat'],
      density: ['airy'],
      motion: ['calm'],
      neutral: ['warm', 'cool'],
      texture: ['none'],
      harmony: ['monochrome', 'analogous'],
      hero: ['mesh', 'type'],
      composition: ['stack', 'editorial'],
    },
    do: [
      'Tonal steps between surfaces instead of borders',
      'Wide margins, few columns, full-bleed images with natural light',
      'Slow crossfades at most',
    ],
    dont: [
      'Grey-on-oat body text or weights of 300 and lighter at text size',
      'Links without an underline',
      'Filling the whitespace because it looks empty',
    ],
  },
  luxury: {
    name: 'Dark luxury / cinematic',
    research: 'D5',
    summary:
      'Monumental high-contrast serif, near-black canvases, one restrained accent, slow reveals.',
    suits: 'luxury goods, spirits, hotels, film and entertainment, premium events',
    avoidFor: 'public services, children, long reading, utilities',
    look: 'editorial',
    hues: [15, 300, 200, 75],
    axes: {
      pairing: ['bodoni-albert'],
      scale: ['poster'],
      shape: ['sharp'],
      depth: ['flat'],
      density: ['airy'],
      motion: ['calm'],
      neutral: ['warm', 'pure'],
      texture: ['grain', 'none'],
      harmony: ['monochrome'],
      hero: ['type', 'terrain'],
      composition: ['scroller', 'editorial'],
    },
    do: [
      'Design dark first: the dark theme is the hero, light is the faithful sibling',
      'Display type huge, italics for emphasis, hairline borders at 10–15% of the ink',
      'Every scroll reveal has a reduced-motion path',
    ],
    dont: [
      'Near-black + acid green, or fake metallic gradients',
      'Thin serifs reversed on black at small sizes',
      'Autoplaying video without controls',
    ],
  },
  product: {
    name: 'Product clarity',
    research: 'D6',
    summary:
      'Calm, legible product UI where the product itself is the hero; bento grids live here.',
    suits: 'SaaS, tools, consumer apps, marketplaces',
    avoidFor: 'brands that need to feel expressive or editorial',
    look: 'product',
    hues: [175, 25, 140, 300],
    axes: {
      pairing: ['funnel', 'plex', 'source-superfamily'],
      scale: ['balanced', 'tight'],
      shape: ['soft', 'round'],
      depth: ['layered', 'soft'],
      density: ['regular'],
      motion: ['calm'],
      neutral: ['tinted', 'cool'],
      texture: ['none'],
      harmony: ['complementary', 'analogous'],
      hero: ['device', 'exploded'],
      composition: ['bento', 'stack'],
    },
    do: [
      'Show the real product (screens, data, states) instead of abstract illustration',
      'One primary action per screen; secondary actions as outlines or links',
      'Bento cells that differ in size because their content differs',
    ],
    dont: [
      'Inter on white with a purple-to-blue gradient hero',
      'Centred hero → three identical feature cards → testimonials → pricing, by reflex',
      'Emoji as icons',
    ],
  },
  instrument: {
    name: 'Data-dense instrument panel',
    research: 'D7',
    summary: 'Utilitarian density for experts: many numbers, tight rhythm, nothing decorative.',
    suits: 'dashboards, trading, operations, analytics, admin tools',
    avoidFor: 'marketing pages and first-time consumer audiences',
    look: 'product',
    hues: [230, 160, 45],
    axes: {
      pairing: ['plex', 'source-superfamily'],
      scale: ['tight'],
      shape: ['crisp'],
      depth: ['flat'],
      density: ['compact'],
      motion: ['still'],
      neutral: ['cool', 'pure'],
      texture: ['none'],
      harmony: ['analogous', 'complementary'],
      hero: ['exploded', 'orbits', 'scene3d'],
      composition: ['bento', 'stack'],
    },
    do: [
      'Tabular figures, right-aligned numbers, units in the column header',
      'Two weights at most; hierarchy from position and size',
      'Keyboard shortcuts and saved views for the power user',
    ],
    dont: [
      'Charts as decoration; a number that cannot be compared to anything',
      'Colour as the only carrier of status',
      'Hiding density behind "show more" for experts',
    ],
  },
  terminal: {
    name: 'Terminal / developer',
    research: 'D8',
    summary: 'The command line as an aesthetic: monospace display, prompts, plain structure.',
    suits: 'devtools, CLIs, APIs, infrastructure, hacker communities',
    avoidFor: 'non-technical audiences',
    look: 'product',
    hues: [70, 200, 330, 145],
    axes: {
      pairing: ['terminal'],
      scale: ['tight', 'balanced'],
      shape: ['sharp'],
      depth: ['flat', 'hard'],
      density: ['compact', 'regular'],
      motion: ['still'],
      neutral: ['cool', 'pure'],
      texture: ['grid', 'dots', 'none'],
      harmony: ['monochrome', 'complementary'],
      hero: ['horizon', 'orbits'],
      composition: ['timeline', 'stack'],
    },
    do: [
      'Real commands and real output as the hero, copyable',
      'Monospace for headings and data; a readable sans for prose',
      'Amber, cyan or magenta as the signal colour',
    ],
    dont: [
      'Near-black + acid green (the AI-default "hacker" look)',
      'Running text set in monospace',
      'Fake typing animations that delay the content',
    ],
  },
  brutalist: {
    name: 'Neo-brutalism',
    research: 'D10',
    summary:
      'Thick outlines, hard offset shadows, flat loud fills, visible structure, a sense of humour.',
    suits: 'indie products, creative tools, startups that want to be remembered, communities',
    avoidFor: 'high-trust finance, health, government',
    look: 'bold',
    hues: [285, 25, 330, 230],
    axes: {
      pairing: ['archivo-grid', 'bricolage-hanken'],
      scale: ['poster', 'balanced'],
      shape: ['sharp', 'crisp'],
      depth: ['hard'],
      density: ['regular'],
      motion: ['lively', 'still'],
      neutral: ['pure', 'warm'],
      texture: ['none', 'dots'],
      harmony: ['complementary'],
      hero: ['lines', 'type'],
      composition: ['bento', 'timeline'],
    },
    do: [
      '2 px ink borders on cards and controls, offset shadows that move on press',
      'Flat saturated fills from the supporting colours behind blocks of content',
      'Heavy display weights (800–900)',
    ],
    dont: [
      'Mixing soft blurred shadows with the hard ones',
      'Colour fills under body text that drop below 4.5:1',
      'Rotated elements that break the reading order',
    ],
  },
  poster: {
    name: 'Loud graphic / poster',
    research: 'D11',
    summary: 'Display type as the main graphic: huge headlines, blocks of colour, a graphic hero.',
    suits: 'launches, events, campaigns, portfolios, consumer brands with energy',
    avoidFor: 'dense tools and long reading',
    look: 'bold',
    hues: [330, 25, 264, 163],
    axes: {
      pairing: ['bricolage-hanken', 'archivo-grid'],
      scale: ['poster'],
      shape: ['soft', 'sharp'],
      depth: ['flat', 'hard'],
      density: ['regular'],
      motion: ['lively', 'calm'],
      neutral: ['pure'],
      texture: ['none', 'grain'],
      harmony: ['complementary'],
      hero: ['type', 'lines'],
      composition: ['scroller', 'bento'],
    },
    do: [
      'Spend the boldness in one place: the hero headline, not every section',
      'Weight extremes (300 against 800) instead of many mid weights',
      'Colour blocks that carry their own ink colour',
    ],
    dont: [
      'Every section shouting at the same volume',
      'Headlines that overflow at 320 px',
      'An all-caps eyebrow over every heading',
    ],
  },
  playful: {
    name: 'Playful illustrative',
    research: 'D14',
    summary: 'Rounded type, friendly shapes, bouncy motion and a character of its own.',
    suits: 'education, family, consumer apps, games, community',
    avoidFor: 'legal, finance, enterprise procurement',
    look: 'bold',
    hues: [285, 200, 330, 25],
    axes: {
      pairing: ['fredoka-nunito'],
      scale: ['balanced', 'poster'],
      shape: ['round'],
      depth: ['hard', 'layered'],
      density: ['regular', 'airy'],
      motion: ['lively'],
      neutral: ['tinted', 'warm'],
      texture: ['dots', 'none'],
      harmony: ['complementary', 'analogous'],
      hero: ['mesh', 'lines'],
      composition: ['scroller', 'bento'],
    },
    do: [
      'Illustration or a mascot drawn from the product, not stock 3D blobs',
      'Generous radii and targets, springy hover and press states',
      'Copy that sounds like a person',
    ],
    dont: [
      'Motion that loops forever or ignores reduced motion',
      'Baby-talk copy for adults',
      'Pastels so light that text on them fails contrast',
    ],
  },
  organic: {
    name: 'Organic / craft',
    research: 'D19',
    summary: 'Natural materials, soft serif type, warm paper and grain: made by hand.',
    suits: 'food, farming, wellness, craft, local businesses, sustainability',
    avoidFor: 'devtools and dense data',
    look: 'editorial',
    hues: [140, 95, 200, 330],
    axes: {
      pairing: ['young-rethink', 'fraunces-hanken'],
      scale: ['balanced', 'editorial'],
      shape: ['round', 'soft'],
      depth: ['layered', 'flat'],
      density: ['airy', 'regular'],
      motion: ['calm'],
      neutral: ['warm', 'tinted'],
      texture: ['grain', 'none'],
      harmony: ['analogous'],
      hero: ['mesh', 'terrain'],
      composition: ['timeline', 'scroller'],
    },
    do: [
      'Photography of real places, people and materials; hand-drawn marks from the product',
      'Moss, olive, sea and berry tones from the product world',
      'Soft, layered shadows tinted with the brand hue',
    ],
    dont: [
      'Cream + terracotta + serif by default: the current AI cliché',
      'Grain under body text without an opaque surface',
      'Stock leaves and generic "eco" icons',
    ],
  },
  civic: {
    name: 'Civic plain',
    research: 'D20',
    summary: 'Plain, accessible, trustworthy: one thing per page, obvious actions, no decoration.',
    suits: 'government, public services, health, utilities, NGOs, anything with forms that matter',
    avoidFor: 'brands that must feel aspirational',
    look: 'product',
    hues: [250, 150, 200],
    axes: {
      pairing: ['public-atkinson', 'source-superfamily'],
      scale: ['tight', 'balanced'],
      shape: ['sharp', 'crisp'],
      depth: ['flat'],
      density: ['regular'],
      motion: ['still'],
      neutral: ['pure'],
      texture: ['none'],
      harmony: ['complementary'],
      hero: ['device', 'type'],
      composition: ['stack', 'editorial'],
    },
    do: [
      'One question per page in forms; a "check your answers" page before submit',
      'Underlined links, large targets, visible focus, error summaries at the top',
      'Plain-language headings that say what the page does',
    ],
    dont: [
      'Hidden navigation, carousels or decorative motion',
      'Placeholder text as labels',
      'Colour as the only signal of an error',
    ],
  },
  archival: {
    name: 'Documentary / archival',
    research: 'D21',
    summary: 'The page as a record: catalogue numbers, captions, sources and dates are the design.',
    suits: 'archives, journalism, museums, research, histories, open data',
    avoidFor: 'playful consumer products',
    look: 'editorial',
    hues: [30, 250, 160, 0],
    axes: {
      pairing: ['source-superfamily', 'newsreader-instrument', 'plex'],
      scale: ['balanced', 'editorial'],
      shape: ['sharp'],
      depth: ['flat'],
      density: ['regular', 'compact'],
      motion: ['still'],
      neutral: ['warm', 'pure'],
      texture: ['none', 'grain'],
      harmony: ['monochrome', 'analogous'],
      hero: ['terrain', 'type'],
      composition: ['editorial', 'timeline'],
    },
    do: [
      'Metadata in mono: IDs, dates, sources, licences',
      'Captions and credits under every image',
      'Tables and indexes that can be cited',
    ],
    dont: [
      'Sepia filters and fake paper stains',
      'Truncating the source or the date',
      'Hiding the data behind a narrative-only scroll',
    ],
  },
  riso: {
    name: 'Risograph / print artifact',
    research: 'D22',
    summary: 'Two or three spot inks, overprint, grain and misregistration: the charm of print.',
    suits: 'zines, festivals, bookshops, small publishers, art collectives',
    avoidFor: 'high-trust transactional products',
    look: 'bold',
    hues: [345, 230, 50],
    axes: {
      pairing: ['bricolage-hanken', 'archivo-grid'],
      scale: ['poster', 'balanced'],
      shape: ['sharp', 'crisp'],
      depth: ['flat', 'hard'],
      density: ['regular'],
      motion: ['calm', 'still'],
      neutral: ['warm'],
      texture: ['grain'],
      harmony: ['complementary'],
      hero: ['lines', 'mesh'],
      composition: ['bento', 'scroller'],
    },
    do: [
      'Two spot colours plus ink; supporting fills as flat "inks"',
      'Grain on surfaces, never under body text without an opaque layer',
      'Mix-blend overprint only on decoration',
    ],
    dont: [
      'Blend modes on text',
      'More than three inks on a page',
      'Simulated misregistration on interactive elements',
    ],
  },
  glass: {
    name: 'Glass / luminous',
    research: 'D16 (glass research 2026-12: Apple Liquid Glass, Fluent Acrylic, NN/g)',
    summary:
      'Light through frosted chrome over soft colour fields: depth from translucency, content kept solid and calm.',
    suits:
      'media and music apps, consumer app shells, creative tools, launches and event sites, dashboards read at a glance',
    avoidFor:
      'data-dense tools, long forms, text-heavy reading, public services, audiences on low-end devices',
    look: 'bold',
    hues: [205, 165, 25, 250],
    axes: {
      pairing: ['funnel', 'young-rethink', 'bricolage-hanken'],
      scale: ['balanced', 'editorial'],
      shape: ['round', 'soft'],
      depth: ['glass'],
      density: ['regular', 'airy'],
      motion: ['calm', 'spring'],
      neutral: ['cool', 'tinted'],
      texture: ['aurora', 'none'],
      harmony: ['analogous', 'complementary'],
      hero: ['mesh', 'device', 'scene3d'],
      composition: ['bento', 'scroller'],
    },
    do: [
      'Glass only on chrome (header, menus, dialogs, a player bar): one or two `.glass` surfaces per screen',
      'Give the glass something to bend: the aurora fields or real media behind it, not a flat white page',
      'Full-ink text on glass; colour on the background of the primary action',
      'Offer a "solid surfaces" switch in settings (`data-glass="off"`): Safari has no reduced-transparency query',
    ],
    dont: [
      'Glass cards for content, tables or forms',
      'Purple-to-pink colour fields (the AI default): the fields come from the brand hue and its harmony',
      'Thin grey text, links or icons on glass',
      'Glass stacked on glass',
    ],
  },
  expressive: {
    name: 'Tonal expressive',
    research: 'Material 3 Expressive (Google, 2025): research-backed, not a copy',
    summary:
      'Bold, rounded and springy: tonal surfaces, emphasized type and shape carry the hierarchy.',
    suits:
      'consumer and lifestyle apps, mobile-first products, Android companions, community, fitness and learning apps',
    avoidFor:
      'regulated or institutional services, dense professional tools, luxury and literary brands',
    look: 'bold',
    hues: [25, 145, 210, 55],
    axes: {
      pairing: ['bricolage-hanken', 'young-rethink', 'funnel'],
      scale: ['poster', 'editorial'],
      shape: ['round'],
      depth: ['flat', 'soft'],
      density: ['regular'],
      motion: ['spring'],
      neutral: ['tinted'],
      texture: ['none', 'dots'],
      harmony: ['analogous', 'complementary'],
      hero: ['mesh', 'device'],
      composition: ['bento', 'scroller'],
    },
    do: [
      'Emphasis by size and weight: one heavy display line per screen, the rest calm',
      'Tonal surfaces (tinted neutrals, a coloured container for the primary group) instead of shadows',
      'Springs on position and scale (the `spring` motion); colour and opacity change without bounce',
      "Keep text labels on navigation and the familiar list pattern: Google's own studies found removing them hurt usability",
    ],
    dont: [
      'Material wholesale (Roboto or Google Sans, baseline purple, pills everywhere): it reads as a Google app',
      'Containers inside containers: Expressive itself was criticised for over-containerising',
      'Bounce or shape morphing on every element: keep it for the one interaction that matters',
    ],
  },
  workspace: {
    name: 'Calm layered workspace',
    research: 'Fluent 2 (Microsoft): principles and geometry, not its font or azure',
    summary:
      'Quiet surfaces in layers: two-tier corners, key and ambient shadows, nothing competing with the work.',
    suits:
      'productivity and collaboration tools, documents, inboxes, admin areas used all day, desktop apps packaged with Tauri',
    avoidFor: 'launches, campaigns, entertainment and anything that must shout',
    look: 'product',
    hues: [180, 155, 20, 275],
    axes: {
      pairing: ['source-superfamily', 'instrument-quiet', 'funnel'],
      scale: ['tight', 'balanced'],
      shape: ['crisp', 'soft'],
      depth: ['layered', 'glass'],
      density: ['regular'],
      motion: ['calm'],
      neutral: ['cool', 'tinted'],
      texture: ['none'],
      harmony: ['analogous', 'monochrome'],
      hero: ['device', 'exploded', 'scene3d'],
      composition: ['bento', 'stack'],
    },
    do: [
      'Two radii by role: controls small (`rounded-sm`), overlays and panels larger (`rounded-lg`); none on edges that touch',
      'Elevation by role: cards low, menus higher, dialogs highest; shadows are a sharp key plus a soft ambient layer',
      'Frosted `.glass` only on transient surfaces (menus, popovers), if at all',
      'Decelerate in (150–250 ms), accelerate out; nothing moves while people read',
    ],
    dont: [
      'An azure primary around #0078d4 with a Segoe-like humanist sans: that is Windows, not this product',
      'Mica-like tinted backdrops on content areas',
      'More than three elevation levels on one screen',
    ],
  },
  friendly: {
    name: 'Friendly rounded',
    research:
      'Adobe Spectrum 2 and Salesforce SLDS 2 (Cosmos): rounder, warmer UI, not their fonts or blues',
    summary:
      'UI-first warmth: generous radii that grow with the control, pill buttons, high-contrast greys, a calm bounce.',
    suits:
      'consumer software, education, creative tools, onboarding-heavy products, customer portals',
    avoidFor: 'dense expert tools, luxury, editorial and anything that must read as austere',
    look: 'product',
    hues: [160, 20, 195, 60],
    axes: {
      pairing: ['public-atkinson', 'funnel', 'young-rethink'],
      scale: ['balanced'],
      shape: ['round'],
      depth: ['soft'],
      density: ['regular', 'airy'],
      motion: ['lively', 'calm'],
      neutral: ['tinted'],
      texture: ['none'],
      harmony: ['analogous', 'complementary'],
      hero: ['device', 'mesh'],
      composition: ['scroller', 'bento'],
    },
    do: [
      'Radius grows with the control: small chips and inputs less, buttons fully round (pills), sheets the most',
      'Controls about 25% larger on phones; labels in sentence case',
      'Greys with real contrast: borders and secondary text never fade into the page',
      'A focus ring of 2 px with a 2 px gap, visible on every surface',
    ],
    dont: [
      'A blue around 225–235° on white pills (Spectrum and Cosmos)',
      'Illustration doing the work the UI should do (that is the `playful` direction)',
      'Rounding everything to the same radius: hierarchy comes from the difference',
    ],
  },
  bevel: {
    name: 'Tactile bevel',
    research:
      'Shopify Polaris idea (lit edges on controls), original values; its font, greys and near-black are not used',
    summary:
      'Controls that read as physical keys: a lit top edge, a darker lower edge, a tight shadow. Warm, tactile, calm.',
    suits:
      'commerce back offices, dashboards and tools people operate all day, hardware-adjacent products, settings-heavy apps',
    avoidFor:
      'editorial and literary brands, flat poster looks, anything that must feel weightless',
    look: 'product',
    hues: [35, 175, 330, 120],
    axes: {
      pairing: ['funnel', 'source-superfamily', 'public-atkinson'],
      scale: ['balanced', 'tight'],
      shape: ['soft', 'crisp'],
      depth: ['bevel'],
      density: ['regular', 'compact'],
      motion: ['calm', 'still'],
      neutral: ['warm', 'tinted'],
      texture: ['none'],
      hero: ['device', 'exploded'],
      composition: ['bento', 'scroller'],
      harmony: ['monochrome', 'analogous'],
    },
    do: [
      'A non-neutral primary, deep enough for the lit edge to show: the bevel needs a colour to lift',
      'The bevel on controls and key surfaces only (buttons, toggles, segmented controls); panels stay flat or low',
      'Press states that invert the rim (the highlight moves to the bottom edge) and drop the shadow',
      'Warm or tinted neutrals: the highlight reads as light on a material',
    ],
    dont: [
      "Inter + #303030 buttons + a #f1f1f1 canvas: that is Polaris's own look, whose licence asks stand-alone apps to differ",
      'Bevels on text, cards full of text, or every surface: it turns into skeuomorphic noise',
      'Heavy inner shadows: the rim is 1 px; depth comes from the drop shadow',
    ],
  },
};

/**
 * Looks that read as a copy of a major design system. A product looks like a
 * clone when it combines a system's font, signature hue and signature shape;
 * any one alone is fine (design systems research, 2026-12). Only fingerprints
 * this catalogue could produce are machine-checked; the others are listed for
 * people and the critic in docs/design/directions.md.
 */
export const CLONES = [
  {
    system: 'IBM Carbon',
    fingerprint: 'IBM Plex + Carbon blue #0f62fe (hue ≈ 262°) + square corners',
    pairing: ['plex'],
    hue: [252, 272],
    shape: ['sharp', 'crisp'],
  },
];

/** Fingerprints of systems whose fonts the catalogue does not ship: guidance, not checks. */
export const CLONE_NOTES = [
  ['Microsoft Fluent 2', 'Segoe UI + azure #0078d4 + 4/8 px radii + Mica/Acrylic backdrops'],
  [
    'Google Material 3',
    'Roboto / Google Sans + baseline purple #6750A4 + pills and tonal containers everywhere',
  ],
  [
    'Apple (iOS/macOS 26)',
    'SF Pro + Liquid Glass on content + system blue; SF fonts may not be served on the web',
  ],
  [
    'Shopify Polaris',
    'Inter + #303030 bevelled buttons + #f1f1f1 canvas (its licence requires stand-alone apps to look different)',
  ],
  ['Atlassian', 'Atlassian Sans at weight 653 + #1868DB'],
  ['Salesforce SLDS 2', 'system font at 13 px + #066afe + circular buttons'],
  ['Adobe Spectrum 2', 'Adobe Clean + pill buttons + #3b63fb'],
  [
    'GOV.UK',
    'GDS Transport + #ffdd00 focus + black/blue header + 19 px body (the font is only for service.gov.uk)',
  ],
  ['Ant Design', '#1677ff (fails 4.5:1 on white) + 6 px radius + 14 px system font'],
  [
    'shadcn/ui',
    '0.625rem radius + zinc/neutral greys + Inter or Geist + Lucide: the default look of generated apps',
  ],
];
