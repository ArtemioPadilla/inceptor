#!/usr/bin/env node
/**
 * Design DNA (#design-dna): a project's visual identity as a handful of named
 * decisions instead of one accent colour.
 *
 * The scaffold used to vary two things per project, the brand hue and the
 * display face, so every project read as a sibling of the template. A DNA
 * varies ten independent axes — type pairing, type contrast, shape, depth,
 * density, motion, neutrals, texture, colour harmony and the landing hero — and a *direction*
 * (scripts/lib/design-catalog.mjs) is a coherent region of that space with a
 * reason to exist: "editorial", "swiss", "civic", "brutalist"…
 *
 * Diversity is structural, not left to taste: inside a direction a seed (the
 * project name by default) picks among the allowed values of each axis and
 * among the direction's hues, deterministically. Two projects with the same
 * direction differ; one project regenerates the same.
 *
 * Accessibility is not an axis. Every value only moves what cannot break
 * contrast (hue, a little chroma, radius, shadows, spacing, durations), and
 * `dnaContrastReport()` re-checks the text/fill pairs of every DNA the
 * catalog can produce (src/tests/design-dna.test.ts).
 *
 *   node scripts/design-dna.mjs --list
 *   node scripts/design-dna.mjs --direction swiss --seed "My App"          # print the DNA
 *   node scripts/design-dna.mjs --direction swiss --seed "My App" --write  # apply it
 *   node scripts/design-dna.mjs --from-current --write                      # regenerate saved DNA
 *   node scripts/design-dna.mjs --direction swiss --set shape=round --write
 *   node scripts/design-dna.mjs --compare editorial,swiss,civic            # distance table
 *   node scripts/design-dna.mjs --options 3 --directions editorial,quiet,archival \
 *        --seed "My App" --specimen docs/design/sketches/home/dna.html     # deal a design round
 *   node scripts/design-dna.mjs --direction swiss --avoid ../other/design/dna.json   # differ from it
 *   node scripts/design-dna.mjs --docs > docs/design/directions.md
 *
 * `--write` (in a generated project) rewrites the managed block at the end of
 * src/styles/global.css, design/dna.json and DESIGN.md, and the font imports
 * of src/layouts/BaseLayout.astro. It prints the `npm i` needed for new fonts.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CLONES, CLONE_NOTES, DIRECTIONS, PAIRINGS } from './lib/design-catalog.mjs';
import { oklchStringToHex } from './accent.mjs';
import { fallbackFaces } from './font-fallbacks.mjs';

export { CLONES, DIRECTIONS, PAIRINGS };

// ---------------------------------------------------------------------------
// Axes: every value a DNA can take, and what it does.
// ---------------------------------------------------------------------------

/** Tailwind's default sizes (px) for the steps a type-contrast value rescales. */
/**
 * Reading sizes (px at phone, px at 1280px and up) per scale. Display steps
 * grow with the scale; without this the text stayed at 16px under an 80px
 * headline and read as tiny and out of proportion. The phone sizes stay at
 * Tailwind's (16px body, 14px small), so nothing shrinks on a phone.
 */
const TEXT_STEPS = {
  tight: { xs: [12, 12.5], sm: [14, 14.5], base: [16, 16.5], lg: [18, 19], xl: [20, 21] },
  balanced: { xs: [12, 13], sm: [14, 15], base: [16, 17], lg: [18, 20], xl: [20, 22] },
  editorial: { xs: [12, 13], sm: [14, 15.5], base: [16, 18], lg: [18, 21], xl: [20, 23] },
  poster: { xs: [12, 13], sm: [14, 15.5], base: [16, 18], lg: [18, 21], xl: [20, 24] },
};

const DISPLAY_STEPS = {
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  '6xl': 60,
  '7xl': 72,
  '8xl': 96,
  '9xl': 128,
};

/**
 * A damped spring as a CSS `linear()` easing: the step response of a mass on
 * a spring (mass 1), sampled until it settles within 0.5 %. Returns the
 * duration (ms) and the easing. Material 3 Expressive specifies its motion as
 * springs (stiffness, damping ratio); `linear()` lets plain CSS transitions
 * follow one, overshoot included.
 */
export function springEasing({ stiffness, dampingRatio, mass = 1 }) {
  const w0 = Math.sqrt(stiffness / mass);
  const z = dampingRatio;
  const x = (t) => {
    if (z >= 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
  };
  let settle = 0.02;
  for (let t = 0; t < 3; t += 0.005) if (Math.abs(1 - x(t)) > 0.005) settle = t + 0.005;
  const steps = 24;
  const points = Array.from({ length: steps + 1 }, (_, i) =>
    i === steps ? 1 : Math.round(x((settle * i) / steps) * 1000) / 1000,
  );
  return { duration: Math.round(settle * 1000), ease: `linear(${points.join(', ')})` };
}

export const AXES = {
  /** How far headings stand above body text. `[phone, desktop]` exponents on the size/16 ratio. */
  scale: {
    tight: {
      summary: 'headings close to the text: dashboards, tools, dense product UI',
      exp: [0.86, 0.92],
    },
    balanced: {
      summary: 'the default hierarchy: most product and marketing pages',
      exp: [0.94, 1],
    },
    editorial: {
      summary: 'large headings over a calm text column: reading, stories',
      exp: [0.98, 1.1],
    },
    poster: {
      summary: 'display type as the main graphic: launches, portfolios, events',
      exp: [1.02, 1.22],
    },
  },
  /** Corner radius scale (rem). `rounded-full` (pills, avatars) is never touched. */
  shape: {
    sharp: {
      summary: 'square corners: print, Swiss, brutalist, civic',
      radius: 0,
      scale: [0, 0, 0, 0, 0, 0, 0, 0],
    },
    crisp: {
      summary: 'barely rounded: precise, technical, editorial',
      radius: 0.25,
      scale: [0.0625, 0.125, 0.1875, 0.25, 0.375, 0.5, 0.625, 0.75],
    },
    soft: {
      // 0.5rem, not shadcn's 0.625rem: that value is the default look of generated apps.
      summary: 'the familiar product radius (8 px), off the 10 px every shadcn app ships',
      radius: 0.5,
      scale: [0.125, 0.25, 0.375, 0.5, 0.75, 1, 1.25, 1.75],
    },
    round: {
      summary: 'generous curves: friendly, consumer, playful',
      radius: 1,
      scale: [0.25, 0.625, 0.75, 1, 1.25, 1.5, 2, 2.5],
    },
  },
  /** How surfaces separate: borders only, soft shadows, tinted layered shadows, or offset ink. */
  depth: {
    flat: { summary: 'no shadows: surfaces separate by borders, fills and space' },
    soft: { summary: 'neutral diffuse shadows (Tailwind defaults)' },
    layered: { summary: 'stacked shadows tinted with the brand hue: depth without grey smudges' },
    hard: { summary: 'solid offset shadows in the ink colour: graphic, neo-brutalist' },
    bevel: {
      summary:
        'a lit edge: a 1 px inner highlight on top, a darker inner line below and a tight drop shadow, so controls read as physical keys',
    },
    glass: {
      summary:
        'translucent chrome (header, menus, dialogs) frosted over solid content; opacity computed so text clears 4.5:1 over black or white, solid wherever transparency is reduced, unsupported or switched off',
    },
  },
  /** Base spacing unit (`--spacing`): every padding, gap and size scales with it. */
  density: {
    compact: { summary: 'more on screen: data, tools, power users', spacing: 0.225 },
    regular: { summary: 'the default rhythm', spacing: 0.25 },
    airy: { summary: 'room to breathe: editorial, luxury, calm marketing', spacing: 0.275 },
  },
  /** Transition timing. `prefers-reduced-motion` always wins. */
  motion: {
    still: {
      summary: 'state changes only, almost instant; no entrance animation',
      duration: 90,
      ease: 'cubic-bezier(0.2, 0, 0, 1)',
    },
    calm: {
      summary: 'short ease-out fades and moves',
      duration: 160,
      ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
    lively: {
      summary: 'springy overshoot on hover and enter',
      duration: 240,
      ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
    spring: {
      summary:
        "a damped physical spring with a gentle settle (Material 3 Expressive's default spatial spring: stiffness 380, damping ratio 0.8), drawn with CSS linear()",
      ...springEasing({ stiffness: 380, dampingRatio: 0.8 }),
      spring: { stiffness: 380, dampingRatio: 0.8 },
    },
  },
  /** Neutrals (background, text, borders): grey, or a whisper of a hue. Lightness never changes. */
  neutral: {
    pure: { summary: 'true greys' },
    tinted: { summary: 'greys leaning toward the brand hue' },
    warm: { summary: 'paper and ink: warm off-white, brown-black' },
    cool: { summary: 'cool slate greys' },
  },
  /** A page-wide surface treatment, painted once on the body. */
  texture: {
    none: { summary: 'flat colour' },
    grain: { summary: 'a faint film grain over everything' },
    grid: { summary: 'a faint engineering grid behind the page' },
    dots: { summary: 'a faint dot matrix behind the page' },
    aurora: {
      summary: 'soft fields of the brand colours behind the page: light for glass to bend',
    },
  },
  /**
   * The picture of the landing hero (components/blocks/HeroMedia.astro): drawn
   * in code from the tokens, no photo. Composition, not colour: it changes the
   * skeleton of the page, which tokens alone never did.
   */
  hero: {
    lines: { summary: 'heavy display type over a graphic of lines and accents' },
    exploded: { summary: 'a product pulled apart in layers, in 3D (CSS)' },
    horizon: { summary: 'a wireframe floor running to a glowing sun' },
    orbits: { summary: 'rings and data points around a core (SVG)' },
    mesh: { summary: 'soft colour fields and a glass card' },
    terrain: { summary: 'lit relief with annotation pins (SVG lighting)' },
    device: { summary: 'a screen with floating chips' },
    type: { summary: 'a poster: the first letter of the name, huge, in the display face' },
    scene3d: {
      summary:
        'the exploded view in WebGL (three.js, loaded on demand; CSS exploded view as fallback)',
    },
  },
  /**
   * How the landing's sections below the hero are arranged
   * (components/blocks/SectionComposition.astro): structure only, never colour.
   */
  composition: {
    stack: { summary: 'a single column of full-width bands (the scaffold default)' },
    bento: { summary: 'tiles of unequal size: one anchor and supporting facts' },
    scroller: { summary: 'cards in a snap-scrolling row, a labelled region' },
    editorial: { summary: 'a label column beside a reading column, ruled like a magazine' },
    timeline: { summary: 'ordered stops on a line that is drawn as the page scrolls' },
  },
  /** Hues of the highlight and the two supporting fills, relative to the brand hue. */
  harmony: {
    complementary: { summary: 'supporting fills across the wheel (the scaffold default)' },
    analogous: { summary: 'supporting fills next to the brand hue: calm, cohesive' },
    monochrome: { summary: 'one hue at several lightnesses: restrained, luxurious' },
  },
};

export const AXIS_NAMES = ['pairing', ...Object.keys(AXES)];

// ---------------------------------------------------------------------------
// Seeded choice
// ---------------------------------------------------------------------------

/** FNV-1a, 32 bit: a stable hash of the seed, the same in every Node. */
export function hash(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
const pick = (list, seed, salt) => list[hash(`${seed}\u0000${salt}`) % list.length];

/**
 * The DNA of a project: the direction's canonical values, or (with a seed) a
 * seeded choice among its allowed values; `set` overrides any axis. The hue
 * comes from `accentHue`, else from the direction's hues by seed.
 */
export function resolveDna({ direction, seed = null, set = {}, accentHue = null }) {
  const dir = DIRECTIONS[direction];
  if (!dir) {
    throw new Error(
      `design-dna: unknown direction "${direction}" (use ${Object.keys(DIRECTIONS).join(' | ')})`,
    );
  }
  const axes = {};
  for (const axis of AXIS_NAMES) {
    const allowed = dir.axes[axis];
    axes[axis] = seed === null ? allowed[0] : pick(allowed, seed, axis);
  }
  for (const [axis, value] of Object.entries(set)) {
    if (!AXIS_NAMES.includes(axis))
      throw new Error(`design-dna: unknown axis "${axis}" (use ${AXIS_NAMES.join(' | ')})`);
    const valid = axis === 'pairing' ? Object.keys(PAIRINGS) : Object.keys(AXES[axis]);
    if (!valid.includes(value))
      throw new Error(`design-dna: ${axis}=${value} is not a value (use ${valid.join(' | ')})`);
    axes[axis] = value;
  }
  // Glass needs room and a clean backdrop: blur over grain is noise, and a
  // compact layout leaves the frosted chrome on top of dense content.
  if (axes.depth === 'glass' && (axes.texture === 'grain' || axes.density === 'compact')) {
    throw new Error(
      `design-dna: depth=glass does not combine with ${axes.texture === 'grain' ? 'texture=grain' : 'density=compact'}`,
    );
  }
  // A seeded brand hue keeps clear of the destructive red, so the primary
  // button never reads as Delete (HIG: one colour, one meaning; owner's
  // decision, #424). A red brand stays available: pass it as the accent.
  const seeded = seed === null ? dir.hues : dir.hues.filter((h) => !nearDestructive(h));
  const hues = seeded.length ? seeded : dir.hues;
  let hue = accentHue !== null ? accentHue : seed === null ? hues[0] : pick(hues, seed, 'hue');
  // A direction's own hue never lands on a design system's fingerprint: try
  // its other hues in order. An accent the caller chose is kept as given.
  if (accentHue === null && cloneOf({ axes, hue })) {
    const start = hues.indexOf(hue);
    const rotated = [...hues.slice(start + 1), ...hues.slice(0, start)];
    hue = rotated.find((h) => !cloneOf({ axes, hue: h })) ?? hue;
  }
  return {
    version: 1,
    direction,
    seed,
    hue: Math.round(hue * 10) / 10,
    hueSource: accentHue !== null ? 'accent' : 'direction',
    look: dir.look,
    axes,
  };
}

/** The destructive token's hue (global.css, about 22-27 in oklch) and the gap a brand hue keeps from it. */
export const DESTRUCTIVE_HUE = 25;
export const DESTRUCTIVE_GAP = 20;
/** True when a brand hue would read as the destructive red. */
export function nearDestructive(hue) {
  const d = Math.abs((((hue - DESTRUCTIVE_HUE) % 360) + 360) % 360);
  return Math.min(d, 360 - d) <= DESTRUCTIVE_GAP;
}

/** The design system a DNA would read as a copy of (CLONES), or null. */
export function cloneOf(dna) {
  const clone = CLONES.find(
    (c) =>
      c.pairing.includes(dna.axes.pairing) &&
      c.shape.includes(dna.axes.shape) &&
      dna.hue >= c.hue[0] &&
      dna.hue <= c.hue[1],
  );
  return clone ? clone.system : null;
}

/** Angle between two DNAs' brand hues, 0–180°. */
const hueGap = (a, b) => Math.min(Math.abs(a.hue - b.hue), 360 - Math.abs(a.hue - b.hue));

/**
 * 0 (same) … 1 (nothing shared): the share of axes that differ, with the hue
 * counted as one more axis that differs in proportion to the angle.
 */
export function dnaDistance(a, b) {
  let d = 0;
  for (const axis of AXIS_NAMES) d += a.axes[axis] === b.axes[axis] ? 0 : 1;
  d += Math.min(1, hueGap(a, b) / 90);
  return Math.round((d / (AXIS_NAMES.length + 1)) * 1000) / 1000;
}

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

const wrap = (h) => Math.round((((h % 360) + 360) % 360) * 100) / 100;
const oklch = (l, c, h) => `oklch(${l} ${c} ${wrap(h)})`;
const INK = 'oklch(0.165 0.004 286)';
const PAPER = 'oklch(0.99 0 0)';

/** OKLCH string → WCAG 2 relative luminance (channels clipped to sRGB). */
/** sRGB channels (0–1, gamma-encoded) of an `oklch()` colour, clipped to the gamut. */
function srgb(value) {
  const m = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (!m) throw new Error(`design-dna: not an oklch() colour: ${value}`);
  const [L, C, H] = [Number(m[1]), Number(m[2]), (Number(m[3]) * Math.PI) / 180];
  const a = Math.cos(H) * C;
  const b = Math.sin(H) * C;
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const enc = (v) => {
    const c = Math.min(1, Math.max(0, v));
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  };
  return [
    enc(4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s),
    enc(-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s),
    enc(-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s),
  ];
}
const srgbLuminance = (rgb) => {
  const lin = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
};
const ratio = (y1, y2) => {
  const [hi, lo] = [y1, y2].sort((p, q) => q - p);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
};

/**
 * Contrast of `fg` on `surface` painted at `alpha` over a backdrop (black or
 * white): browsers composite in gamma-encoded sRGB. A backdrop blur keeps the
 * pixels behind between black and white, so these two are the worst cases.
 */
export function contrastOver(fg, surface, alpha, backdrop) {
  const k = backdrop === 'black' ? 0 : 1;
  const mixed = srgb(surface).map((c) => alpha * c + (1 - alpha) * k);
  return ratio(srgbLuminance(srgb(fg)), srgbLuminance(mixed));
}

export function luminance(value) {
  const m = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (!m) throw new Error(`design-dna: not an oklch() colour: ${value}`);
  const [L, C, H] = [Number(m[1]), Number(m[2]), (Number(m[3]) * Math.PI) / 180];
  const a = Math.cos(H) * C;
  const b = Math.sin(H) * C;
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clip = (v) => Math.min(1, Math.max(0, v));
  const r = clip(4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s);
  const g = clip(-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s);
  const bl = clip(-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}
export function contrast(x, y) {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/** The scaffold's neutral lightnesses, `[light, dark]` per token (src/styles/global.css). */
const NEUTRAL_L = {
  background: [1, 0.145],
  foreground: [0.145, 0.985],
  card: [1, 0.205],
  'card-foreground': [0.145, 0.985],
  // Menus, popovers and dialogs sit on the high tier in dark, so they separate from a card.
  popover: [1, 0.25],
  'popover-foreground': [0.145, 0.985],
  secondary: [0.97, 0.269],
  'secondary-foreground': [0.205, 0.985],
  muted: [0.97, 0.269],
  'muted-foreground': [0.49, 0.715],
  border: [0.922, 0.32],
  // A control's only edge (text field, select, switch track): M3's `outline`, not the
  // decorative `outline-variant` (--border). WCAG 1.4.11 asks 3:1 against what it sits on.
  input: [0.6, 0.58],
  // Surface tiers (M3 surface containers; HIG base and elevated backgrounds): each step
  // sits a little further forward. Cards are the low tier, menus and dialogs the high one.
  'surface-container-lowest': [1, 0.12],
  'surface-container-low': [0.985, 0.205],
  'surface-container': [0.97, 0.225],
  'surface-container-high': [0.955, 0.25],
  'surface-container-highest': [0.94, 0.275],
};
/** The surface tiers, lowest to highest. */
export const SURFACE_TIERS = [
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
];
const NEUTRAL_TINT = {
  // [hue offset or absolute hue, chroma on surfaces, chroma on text]
  tinted: (h) => ({ hue: h, surface: 0.007, text: 0.018 }),
  warm: () => ({ hue: 75, surface: 0.012, text: 0.02, paper: 0.985 }),
  cool: () => ({ hue: 250, surface: 0.008, text: 0.02 }),
};
const isText = (token) => token.endsWith('foreground');

/** `{ token: { light, dark } }` for the neutrals of a DNA, or `{}` for pure greys. */
export function neutralTokens(mode, hue) {
  if (mode === 'pure') return {};
  const tint = NEUTRAL_TINT[mode](hue);
  const out = {};
  for (const [token, [l, d]] of Object.entries(NEUTRAL_L)) {
    const c = isText(token) ? tint.text : tint.surface;
    // A warm page is paper, not white: the lightest surface steps down a touch.
    const light = tint.paper && l === 1 ? tint.paper : l;
    out[token] = {
      light: oklch(light, light >= 0.97 ? c : c * 1.4, tint.hue),
      dark: oklch(d, d <= 0.3 ? c * 1.6 : c, tint.hue),
    };
  }
  return out;
}

/** Hues of the highlight and the two supporting fills for a harmony (same L/C as accent.mjs). */
export function harmonyTokens(mode, hue) {
  const near = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
  const same = (value) => ({ light: value, dark: value });
  const hues = {
    complementary: {
      highlight: near(hue, 90) >= 40 ? 90 : hue + 180,
      brand2: hue + 210,
      brand3: hue - 30,
    },
    // The highlighter yellow is the complementary device; analogous and
    // monochrome keep the highlight in the brand's family, so not every
    // project wears the same yellow marker.
    analogous: { highlight: hue + 40, brand2: hue + 40, brand3: hue - 40 },
    monochrome: { highlight: hue, brand2: hue, brand3: hue },
  }[mode];
  const highlightC = { complementary: 0.16, analogous: 0.12, monochrome: 0.09 }[mode];
  return {
    highlight: same(oklch(0.86, highlightC, hues.highlight)),
    'highlight-foreground': same(INK),
    'brand-2': same(oklch(0.72, 0.1, hues.brand2)),
    'brand-2-foreground': same(INK),
    'brand-3': { light: oklch(0.38, 0.13, hues.brand3), dark: oklch(0.43, 0.14, hues.brand3) },
    'brand-3-foreground': same(PAPER),
  };
}

/** The brand primary for a hue, as accent.mjs rotates it (same L/C as the template). */
export function primaryTokens(hue) {
  return {
    primary: { light: oklch(0.5, 0.123, hue), dark: oklch(0.78, 0.155, hue) },
    'primary-foreground': { light: PAPER, dark: oklch(0.2, 0.03, hue) },
    accent: { light: oklch(0.96, 0.02, hue), dark: oklch(0.28, 0.04, hue) },
    'accent-foreground': { light: oklch(0.3, 0.06, hue), dark: oklch(0.92, 0.05, hue) },
    ring: { light: oklch(0.6, 0.13, hue), dark: oklch(0.78, 0.155, hue) },
    'chart-1': { light: oklch(0.6, 0.14, hue), dark: oklch(0.78, 0.16, hue) },
  };
}

const PAIRS = [
  ['foreground', 'background'],
  ['card-foreground', 'card'],
  ['popover-foreground', 'popover'],
  ['secondary-foreground', 'secondary'],
  ['muted-foreground', 'muted'],
  ['muted-foreground', 'background'],
  ['primary-foreground', 'primary'],
  ['accent-foreground', 'accent'],
  ['highlight-foreground', 'highlight'],
  ['brand-2-foreground', 'brand-2'],
  ['brand-3-foreground', 'brand-3'],
  ...SURFACE_TIERS.flatMap((tier) => [
    ['foreground', tier],
    ['muted-foreground', tier],
  ]),
];
const TEMPLATE_NEUTRALS = Object.fromEntries(
  Object.entries(NEUTRAL_L).map(([t, [l, d]]) => [
    t,
    { light: oklch(l, 0, 0), dark: oklch(d, 0, 0) },
  ]),
);

/** Every text/fill pair of a DNA with its contrast in both themes; `ok` is ≥ 4.5:1. */
const dnaColours = (dna) => ({
  ...TEMPLATE_NEUTRALS,
  ...neutralTokens(dna.axes.neutral, dna.hue),
  ...primaryTokens(dna.hue),
  ...harmonyTokens(dna.axes.harmony, dna.hue),
});

/**
 * The page background of a DNA as `#rrggbb` per theme: what the browser's
 * toolbar (`theme-color`) should be, so it joins the header instead of
 * clashing with it.
 */
export function themeColors(dna) {
  const { background } = dnaColours(dna);
  return { light: oklchStringToHex(background.light), dark: oklchStringToHex(background.dark) };
}

/** The `theme-color` tag: light by default, the layout's script and the theme store switch it. */
export function themeColorMeta(dna) {
  const { light, dark } = themeColors(dna);
  return `<meta name="theme-color" content="${light}" data-light="${light}" data-dark="${dark}" />`;
}

/**
 * Never more transparent than this. Owner's decision (#341, option C): glass
 * shows what passes behind it, so the floor sits just above the WCAG minimum
 * the engine computes, not at Acrylic's 0.85.
 */
const GLASS_FLOOR = 0.45;
/** Headroom above the computed minimum: blur and saturate never reach pure black or white. */
const GLASS_MARGIN = 0.04;
/** Clear glass (over the brand's own art) never goes below this. */
const CLEAR_FLOOR = 0.2;

/** Contrast of `fg` on `surface` at `alpha` over any backdrop colour (sRGB compositing). */
export function contrastOverColor(fg, surface, alpha, backdrop) {
  const k = srgb(backdrop);
  const mixed = srgb(surface).map((c, i) => alpha * c + (1 - alpha) * k[i]);
  return ratio(srgbLuminance(srgb(fg)), srgbLuminance(mixed));
}

/** Lowest alpha (0.01 steps) at which `ok(alpha)` holds, or 1. */
const lowestAlpha = (ok, from = 0.1) => {
  for (let a = from; a <= 1.0001; a += 0.01) if (ok(a)) return Math.round(a * 100) / 100;
  return 1;
};
const clamp = (a, floor) =>
  Math.min(0.95, Math.max(floor, Math.round((a + GLASS_MARGIN) * 100) / 100));

/**
 * Opacity of the `.glass` surface per theme: the lowest at which foreground
 * text clears 4.5:1 on the glass base (page background, or the popover
 * surface menus use) over a black and over a white backdrop, plus a margin.
 * `{ light: 1, dark: 1 }` (solid) when depth is not glass.
 */
export function glassAlpha(dna) {
  if (dna.axes.depth !== 'glass') return { light: 1, dark: 1 };
  const c = dnaColours(dna);
  const out = {};
  for (const t of ['light', 'dark']) {
    const need = lowestAlpha((a) =>
      ['background', 'popover'].every((base) =>
        ['black', 'white'].every((k) => contrastOver(c.foreground[t], c[base][t], a, k) >= 4.5),
      ),
    );
    out[t] = clamp(need, GLASS_FLOOR);
  }
  return out;
}

/** The more opaque of the two themes' glass alphas (one number for docs and tokens). */
export function glassOpacity(dna) {
  const { light, dark } = glassAlpha(dna);
  return Math.max(light, dark);
}

/** The colours a DNA's own hero art is painted with: clear glass only ever sits over these. */
// muted-foreground stands in for the device hero's grey shades (foreground mixed 25-45 % into the page): darker, so stricter.
const ART_FILLS = ['background', 'primary', 'brand-2', 'brand-3', 'highlight', 'muted-foreground'];

/**
 * Clear glass (Apple's "clear" variant) per theme: for small surfaces placed
 * over the brand's own hero art. The art's colours are known, so the alpha is
 * computed against them (and the page background they fade into) instead of
 * against black or white: much more transparent, still 4.5:1 for foreground
 * text. `{ light: 1, dark: 1 }` when depth is not glass.
 */
export function clearGlassAlpha(dna) {
  if (dna.axes.depth !== 'glass') return { light: 1, dark: 1 };
  const c = dnaColours(dna);
  const out = {};
  for (const t of ['light', 'dark']) {
    const need = lowestAlpha(
      (a) =>
        ART_FILLS.every(
          (fill) => contrastOverColor(c.foreground[t], c.background[t], a, c[fill][t]) >= 4.5,
        ),
      0.05,
    );
    out[t] = clamp(need, CLEAR_FLOOR);
  }
  return out;
}

/** Share of the brand colours in the aurora fields (light, dark). */
const AURORA = { primary: 0.14, 'brand-2': 0.16 };

/** Non-text pairs (WCAG 1.4.11): a control's edge and the focus ring need 3:1 against what they sit on. */
const UI_PAIRS = [
  ['input', 'background'],
  ['input', 'card'],
  ['input', 'muted'],
  ['ring', 'background'],
  ['ring', 'card'],
  ['ring', 'muted'],
];

/** Every text/fill pair of a DNA with its contrast in both themes; `ok` is ≥ 4.5:1 (3:1 for UI pairs). */
export function dnaContrastReport(dna) {
  const tokens = dnaColours(dna);
  const rows = PAIRS.flatMap(([fg, bg]) =>
    ['light', 'dark'].map((theme) => {
      const ratio = contrast(tokens[fg][theme], tokens[bg][theme]);
      return { pair: `${fg} on ${bg}`, theme, ratio, ok: ratio >= 4.5 };
    }),
  );
  for (const [fg, bg] of UI_PAIRS) {
    for (const theme of ['light', 'dark']) {
      const ratio = contrast(tokens[fg][theme], tokens[bg][theme]);
      rows.push({ pair: `${fg} on ${bg} (non-text)`, theme, ratio, ok: ratio >= 3 });
    }
  }
  for (const theme of ['light', 'dark']) {
    if (dna.axes.depth === 'glass') {
      const a = glassAlpha(dna)[theme];
      for (const base of ['background', 'popover']) {
        for (const k of ['black', 'white']) {
          const r = contrastOver(tokens.foreground[theme], tokens[base][theme], a, k);
          rows.push({
            pair: `foreground on glass ${base} (${a}) over ${k}`,
            theme,
            ratio: r,
            ok: r >= 4.5,
          });
        }
      }
      const clear = clearGlassAlpha(dna)[theme];
      for (const fill of ART_FILLS) {
        const r = contrastOverColor(
          tokens.foreground[theme],
          tokens.background[theme],
          clear,
          tokens[fill][theme],
        );
        rows.push({
          pair: `foreground on clear glass (${clear}) over the ${fill} art`,
          theme,
          ratio: r,
          ok: r >= 4.5,
        });
      }
    }
    if (dna.axes.texture === 'aurora') {
      // A field is the brand colour painted at a low alpha over the page.
      for (const [field, share] of Object.entries(AURORA)) {
        for (const fg of ['foreground', 'muted-foreground']) {
          const k = srgb(tokens.background[theme]);
          const fill = srgb(tokens[field][theme]).map((c, i) => share * c + (1 - share) * k[i]);
          const r = ratio(srgbLuminance(srgb(tokens[fg][theme])), srgbLuminance(fill));
          rows.push({ pair: `${fg} on the ${field} aurora field`, theme, ratio: r, ok: r >= 4.5 });
        }
      }
    }
  }
  return rows;
}

// ---------------------------------------------------------------------------
// CSS
// ---------------------------------------------------------------------------

export const BLOCK_START =
  '/* >>> design-dna: generated by scripts/design-dna.mjs — rerun it, do not edit by hand */';
export const BLOCK_END = '/* <<< design-dna */';

const rem = (n) => `${Math.round(n * 10000) / 10000}rem`;
const SHADOW_STEPS = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'];

function shadowScale(depth, hue) {
  if (depth === 'soft') return null;
  if (depth === 'flat') return Object.fromEntries(SHADOW_STEPS.map((s) => [s, '0 0 #0000']));
  if (depth === 'bevel') {
    // Inner highlight and lowlight are white and black at low alpha: they
    // lift or press whatever fill is under them, in both themes, and never
    // touch text contrast. The drop shadow tightens as the step grows.
    const rim = 'inset 0 1px 0 0 oklch(1 0 0 / 0.32), inset 0 -1px 0 0 oklch(0 0 0 / 0.22)';
    const drop = [
      '0 1px 1px oklch(0 0 0 / 0.18)',
      '0 1px 2px oklch(0 0 0 / 0.2)',
      '0 2px 3px oklch(0 0 0 / 0.2)',
      '0 2px 4px oklch(0 0 0 / 0.22), 0 1px 1px oklch(0 0 0 / 0.14)',
      '0 4px 8px oklch(0 0 0 / 0.22), 0 1px 2px oklch(0 0 0 / 0.16)',
      '0 8px 16px oklch(0 0 0 / 0.22), 0 2px 4px oklch(0 0 0 / 0.16)',
      '0 16px 32px oklch(0 0 0 / 0.24), 0 4px 8px oklch(0 0 0 / 0.16)',
    ];
    return Object.fromEntries(SHADOW_STEPS.map((s, i) => [s, `${rim}, ${drop[i]}`]));
  }
  if (depth === 'hard') {
    const off = [1, 2, 3, 4, 6, 8, 12];
    return Object.fromEntries(
      SHADOW_STEPS.map((s, i) => [s, `${off[i]}px ${off[i]}px 0 0 var(--foreground)`]),
    );
  }
  // layered: n stacked shadows doubling in offset, tinted with the brand hue.
  const c = (a) => `oklch(0.3 0.05 ${wrap(hue)} / ${a})`;
  const stack = (n, a) =>
    Array.from({ length: n }, (_, i) => `0 ${2 ** i}px ${2 ** i}px ${c(a)}`).join(', ');
  return {
    '2xs': stack(1, 0.06),
    xs: stack(2, 0.06),
    sm: stack(3, 0.05),
    md: stack(4, 0.05),
    lg: stack(5, 0.05),
    xl: stack(6, 0.045),
    '2xl': `${stack(4, 0.05)}, 0 48px 64px -16px ${c(0.22)}`,
  };
}

/** `clamp()` between the phone (360 px) and desktop (1280 px) sizes of a step. */
function fluid(minPx, maxPx) {
  if (Math.abs(maxPx - minPx) < 0.5) return rem(maxPx / 16);
  const slope = (maxPx - minPx) / (1280 - 360);
  const intercept = minPx - slope * 360;
  return `clamp(${rem(minPx / 16)}, ${rem(intercept / 16)} + ${Math.round(slope * 10000) / 100}vw, ${rem(maxPx / 16)})`;
}

/** The `--text-*` steps of a type-contrast value. */
export function typeSteps(scale) {
  const [phone, desktop] = AXES.scale[scale].exp;
  const size = (px, e) => 16 * (px / 16) ** e;
  const text = TEXT_STEPS[scale] ?? TEXT_STEPS.balanced;
  return {
    ...Object.fromEntries(Object.entries(text).map(([step, [a, b]]) => [step, fluid(a, b)])),
    ...Object.fromEntries(
      Object.entries(DISPLAY_STEPS).map(([step, px]) => [
        step,
        fluid(size(px, phone), size(px, desktop)),
      ]),
    ),
  };
}

/** Steps of the type scale each role reads, with its leading and tracking. */
const ROLE_STEPS = {
  display: { step: '5xl', family: 'display', leading: 1.05, tracking: '-0.02em' },
  headline: { step: '3xl', family: 'display', leading: 1.15, tracking: '-0.01em' },
  title: { step: 'xl', family: 'sans', leading: 1.3, tracking: '0em' },
  body: { step: 'base', family: 'sans', leading: 1.6, tracking: '0em' },
  label: { step: 'sm', family: 'sans', leading: 1.4, tracking: '0.01em' },
};

/**
 * Type roles (M3's type scale; Apple's text styles): display, headline,
 * title, body and label, each a size from the DNA's scale with its own
 * leading, tracking and weight. A display face drawn in one weight stays
 * at 400; others carry the hierarchy with weight.
 */
export function typeRoles(dna) {
  const p = PAIRINGS[dna.axes.pairing];
  const steps = typeSteps(dna.axes.scale);
  const single = p.display.cssFamily === p.display.family;
  const weight = {
    display: single ? 400 : 700,
    headline: single ? 400 : 600,
    title: 600,
    body: 400,
    label: 600,
  };
  return Object.fromEntries(
    Object.entries(ROLE_STEPS).map(([role, r]) => [
      role,
      {
        fontFamily: (r.family === 'display' ? p.display : p.text).family,
        fontSize: steps[r.step],
        step: r.step,
        lineHeight: r.leading,
        letterSpacing: r.tracking,
        fontWeight: weight[role],
      },
    ]),
  );
}

const STACK_TAIL = {
  sans: 'ui-sans-serif, system-ui, sans-serif',
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'SFMono-Regular', monospace",
};
const FALLBACK_SUFFIXES = { sans: ['', ' Roboto', ' Liberation'], serif: ['', ' Noto', ' DejaVu'] };

/** CSS font stack: the webfont, its metric-matched fallbacks, then the generic tail. */
export function fontStack(font) {
  const fallbacks =
    font.kind === 'mono'
      ? []
      : FALLBACK_SUFFIXES[font.kind].map((s) => `'${font.family} Fallback${s}'`);
  return [
    `'${font.cssFamily ?? `${font.family} Variable`}'`,
    ...fallbacks,
    STACK_TAIL[font.kind],
  ].join(', ');
}

/** Font packages a DNA's layout imports: display, text and mono, without repeats. */
export function dnaFontPackages(dna) {
  const p = PAIRINGS[dna.axes.pairing];
  return [...new Set([p.display.pkg, p.text.pkg, p.mono.pkg])];
}

/**
 * The managed CSS block for a DNA. `faces` is the metric-matched fallback
 * `@font-face` CSS for the pairing's display and text fonts (init.mjs reads
 * the font files and passes it in; without it the stacks fall back to the
 * generic families, which shifts layout a little on swap).
 */
/**
 * Lightness and chroma of the template's `--color-primary-400…700` scale
 * (Tailwind's emerald, which FeedbackFAB and the looks use): rotated to the
 * DNA's hue so no emerald survives a re-brand.
 */
const PRIMARY_SCALE = {
  400: [0.765, 0.177],
  500: [0.696, 0.17],
  600: [0.596, 0.145],
  700: [0.508, 0.118],
};

/**
 * Motion by role (playbook MOTION-2; durations after Emil Kowalski's
 * animation guidance, MIT): a press is felt (100-160 ms), a tooltip shows
 * (125-200), a menu opens (150-250), a dialog or drawer is followed
 * (200-500). Exits run at about three quarters of the menu's entrance. The
 * motion axis moves every role together; `still` stays at the bottom of each
 * range.
 */
export const MOTION_ROLES = {
  still: { press: 80, tooltip: 100, menu: 120, dialog: 160 },
  calm: { press: 120, tooltip: 150, menu: 180, dialog: 240 },
  lively: { press: 140, tooltip: 175, menu: 220, dialog: 300 },
  spring: { press: 140, tooltip: 175, menu: 220, dialog: 320 },
};
/** Curves by role: overshoot belongs to hover and entrances, never to menus or dialogs. */
export const MOTION_EASE = {
  out: 'cubic-bezier(0.23, 1, 0.32, 1)',
  inOut: 'cubic-bezier(0.77, 0, 0.175, 1)',
  drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
};

/** State-layer opacities (the same values as global.css). */
export const STATE_LAYERS = {
  hover: 0.08,
  focus: 0.1,
  pressed: 0.1,
  dragged: 0.16,
  disabled: 0.5,
  'disabled-content': 0.38,
  'disabled-container': 0.12,
};

/** The role durations and curves of a motion axis. */
export function motionRoles(key) {
  const roles = MOTION_ROLES[key];
  const motion = AXES.motion[key];
  const overshoots =
    Boolean(motion.spring) ||
    (motion.ease.match(/-?\d*\.?\d+/g) ?? []).map(Number).some((n) => n > 1);
  return {
    ...roles,
    exit: Math.round(roles.menu * 0.75),
    ease: {
      enter: motion.ease,
      out: overshoots ? MOTION_EASE.out : motion.ease,
      inOut: MOTION_EASE.inOut,
      drawer: MOTION_EASE.drawer,
    },
  };
}

export function dnaBlock(dna, { faces = '' } = {}) {
  const { axes, hue } = dna;
  const p = PAIRINGS[axes.pairing];
  const shape = AXES.shape[axes.shape];
  const motion = AXES.motion[axes.motion];
  const roles = motionRoles(axes.motion);
  const theme = [
    `  --font-display: ${fontStack(p.display)};`,
    `  --font-sans: ${fontStack(p.text)};`,
    `  --font-mono: ${fontStack(p.mono)};`,
    `  --spacing: ${rem(AXES.density[axes.density].spacing)};`,
    ...['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'].map(
      (s, i) => `  --radius-${s}: ${rem(shape.scale[i])};`,
    ),
    ...Object.entries(typeSteps(axes.scale)).map(([s, v]) => `  --text-${s}: ${v};`),
    `  --default-transition-duration: ${motion.duration}ms;`,
    `  --default-transition-timing-function: ${motion.ease};`,
    `  --ease-out: ${roles.ease.out};`,
    `  --ease-enter: ${roles.ease.enter};`,
    `  --ease-in-out: ${roles.ease.inOut};`,
    `  --ease-drawer: ${roles.ease.drawer};`,
    ...Object.entries(PRIMARY_SCALE).map(
      ([step, [l, c]]) => `  --color-primary-${step}: ${oklch(l, c, hue)};`,
    ),
  ];
  const shadows = shadowScale(axes.depth, hue);
  if (shadows) theme.push(...SHADOW_STEPS.map((s) => `  --shadow-${s}: ${shadows[s]};`));

  const type = typeRoles(dna);
  const root = [
    `    --radius: ${rem(shape.radius)};`,
    `    --type-display-weight: ${type.display.fontWeight};`,
    `    --type-headline-weight: ${type.headline.fontWeight};`,
    ...['press', 'tooltip', 'menu', 'dialog', 'exit'].map(
      (r) => `    --duration-${r}: ${roles[r]}ms;`,
    ),
  ];
  const colour = {
    ...primaryTokens(hue),
    ...neutralTokens(axes.neutral, hue),
    ...harmonyTokens(axes.harmony, hue),
  };
  for (const [token, { light, dark }] of Object.entries(colour)) {
    root.push(`    --${token}: light-dark(${light}, ${dark});`);
  }
  // The .glass surface (global.css): translucent only for depth glass, at an
  // opacity computed for contrast; every other depth keeps chrome solid.
  const glass = axes.depth === 'glass';
  const ga = glassAlpha(dna);
  const ca = clearGlassAlpha(dna);
  const pct = (a) => `${Math.round(a * 100)}%`;
  root.push(
    `    --glass-opacity: ${pct(glassOpacity(dna))};`,
    `    --glass-opacity-light: ${pct(ga.light)};`,
    `    --glass-opacity-dark: ${pct(ga.dark)};`,
    `    --glass-clear-light: ${pct(ca.light)};`,
    `    --glass-clear-dark: ${pct(ca.dark)};`,
    // Light blur: what passes behind stays recognisable (contrast does not depend on it).
    `    --glass-blur: ${glass ? 6 : 0}px;`,
    `    --glass-saturate: ${glass ? 1.9 : 1};`,
    // Liquid glass: a lit rim (highlight on top, a shade below) and a soft lift.
    `    --glass-shadow: ${
      glass
        ? 'inset 0 1px 0 light-dark(oklch(1 0 0 / 0.75), oklch(1 0 0 / 0.28)), inset 0 -1px 0 light-dark(oklch(0 0 0 / 0.08), oklch(0 0 0 / 0.35)), 0 10px 30px -10px light-dark(oklch(0 0 0 / 0.28), oklch(0 0 0 / 0.7))'
        : 'none'
    };`,
    `    --glass-rim: ${glass ? 'light-dark(oklch(1 0 0 / 0.5), oklch(1 0 0 / 0.2))' : 'var(--border)'};`,
    // Muted text cannot clear 4.5:1 over an unknown backdrop: full ink on glass, only where glass is translucent.
    `    --glass-muted: ${glass ? 'var(--foreground)' : 'var(--muted-foreground)'};`,
  );

  const texture = {
    none: '',
    grain: `  body::before {
    content: '';
    position: fixed;
    inset: 0;
    z-index: 60;
    pointer-events: none;
    opacity: 0.05;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }`,
    grid: `  body {
    background-image:
      linear-gradient(to right, color-mix(in oklch, var(--foreground) 5%, transparent) 1px, transparent 1px),
      linear-gradient(to bottom, color-mix(in oklch, var(--foreground) 5%, transparent) 1px, transparent 1px);
    background-size: 48px 48px;
  }`,
    dots: `  body {
    background-image: radial-gradient(color-mix(in oklch, var(--foreground) 12%, transparent) 1px, transparent 1px);
    background-size: 20px 20px;
  }`,
    // Shares match AURORA, which dnaContrastReport checks text against.
    aurora: `  body {
    background-image:
      radial-gradient(60% 50% at 10% 0%, color-mix(in oklch, var(--primary) ${AURORA.primary * 100}%, transparent), transparent 70%),
      radial-gradient(50% 45% at 90% 12%, color-mix(in oklch, var(--brand-2) ${AURORA['brand-2'] * 100}%, transparent), transparent 70%);
    background-attachment: fixed;
  }`,
  }[axes.texture];

  const header = [
    BLOCK_START,
    `/* direction: ${dna.direction} · seed: ${dna.seed ?? '(canonical)'} · hue: ${dna.hue} (${dna.hueSource})`,
    ...AXIS_NAMES.map((a) => `   ${a}: ${axes[a]}`),
    '   Change it with: node scripts/design-dna.mjs --direction <name> [--seed <s>] [--set axis=value] --write */',
  ];
  return [
    ...header,
    faces.trim(),
    '@theme {',
    ...theme,
    '}',
    '@layer base {',
    '  :root {',
    ...root,
    '  }',
    texture,
    '  @media (prefers-reduced-motion: reduce) {',
    '    :root {',
    '      --default-transition-duration: 0.01ms;',
    '      --duration-press: 0.01ms;',
    '    }',
    '  }',
    axes.motion === 'still'
      ? '  :root {\n    --scroll-moment: none;\n    --hero-motion: none;\n  }\n  .rise,\n  .float-slow,\n  .spin-slow {\n    animation: none;\n  }'
      : '',
    '}',
    // Liquid glass floats above the content (Apple HIG): the header becomes an
    // inset capsule with a lit rim. Unlayered, so it wins over the header's utilities.
    axes.depth === 'glass'
      ? [
          ":root:not([data-glass='off']) .glass-bar {",
          '  top: 10px;',
          // As wide as the content it holds (max-w-6xl plus its padding), so the bar lines up with the page.
          '  width: min(calc(100% - 2 * max(12px, env(safe-area-inset-left, 0px))), 74.5rem);',
          '  margin: 10px auto 0;',
          '  border: 1px solid var(--glass-rim);',
          '  border-radius: 9999px;',
          '  margin-bottom: -76px;',
          '}',
          // The first section runs under the floating bar, so there is something to see through it at rest.
          ":root:not([data-glass='off']) .glass-bar ~ main > :first-child {",
          '  position: relative;',
          '  isolation: isolate;',
          '  padding-top: 76px;',
          '}',
          // A band of the brand's colours behind the bar only: something to see through the glass at
          // rest. It fades out by 104px, above the first line of text (76px + the hero's own padding).
          ":root:not([data-glass='off']) .glass-bar ~ main > :first-child::before {",
          "  content: '';",
          '  position: absolute;',
          '  inset: 0 0 auto;',
          '  height: 104px;',
          '  z-index: -1;',
          '  pointer-events: none;',
          '  background: linear-gradient(90deg, var(--primary), var(--brand-2), var(--highlight));',
          '  -webkit-mask-image: linear-gradient(180deg, #000 20px, transparent 104px);',
          '  mask-image: linear-gradient(180deg, #000 20px, transparent 104px);',
          '}',
        ].join('\n')
      : '',
    BLOCK_END,
  ]
    .filter((line) => line !== '')
    .join('\n');
}

/** Replaces the managed block in a stylesheet, or appends it. */
export function applyDnaBlock(css, block) {
  const start = css.indexOf(BLOCK_START);
  const end = css.indexOf(BLOCK_END);
  if (start >= 0 && end > start) {
    return `${css.slice(0, start)}${block}${css.slice(end + BLOCK_END.length)}`;
  }
  return `${css.replace(/\s*$/, '')}\n\n${block}\n`;
}

/** Fallback faces for the pairing's display and text fonts, from files under `nodeModules`. */
export function pairingFaces(dna, nodeModules) {
  const p = PAIRINGS[dna.axes.pairing];
  const seen = new Set();
  const out = [];
  for (const font of [p.display, p.text]) {
    if (font.kind === 'mono' || seen.has(font.family)) continue;
    seen.add(font.family);
    const file = join(nodeModules, font.pkg, 'files', font.file);
    if (!existsSync(file)) return { faces: '', missing: true };
    out.push(fallbackFaces(readFileSync(file), { family: font.family, kind: font.kind }));
  }
  return { faces: out.join('\n'), missing: false };
}

/**
 * The few tokens a specimen tile needs to wear a DNA without its stylesheet:
 * light-dark() colours, the radius, the `md` shadow and the font stacks. Used
 * by the Inceptor home's looks wall (#340), drawn at build time, no JS.
 */
export function tileTokens(dna) {
  const c = dnaColours(dna);
  const ld = (token) => `light-dark(${c[token].light}, ${c[token].dark})`;
  const p = PAIRINGS[dna.axes.pairing];
  const shadows = shadowScale(dna.axes.depth, dna.hue);
  return {
    background: ld('background'),
    foreground: ld('foreground'),
    muted: ld('muted-foreground'),
    border: ld('border'),
    primary: ld('primary'),
    primaryForeground: ld('primary-foreground'),
    radius: rem(AXES.shape[dna.axes.shape].radius),
    shadow: shadows ? shadows.md : '0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08)',
    display: fontStack(p.display),
    text: fontStack(p.text),
    displayPackage: p.display.pkg,
  };
}

// ---------------------------------------------------------------------------
// Dealing: diversity across projects and across the options of a design round
// ---------------------------------------------------------------------------

/**
 * Like `resolveDna`, but when `avoid` holds DNAs of earlier projects, tries
 * `candidates` seeded variants (`seed`, `seed#1`, …) and keeps the one
 * farthest from all of them, so a new project does not repeat an old one's
 * combination. The returned `seed` reproduces the choice.
 */
export function dealDna({
  direction,
  seed = null,
  set = {},
  accentHue = null,
  avoid = [],
  candidates = 16,
}) {
  if (!avoid.length) return resolveDna({ direction, seed, set, accentHue });
  const base = seed ?? direction;
  let best = null;
  for (let i = 0; i < candidates; i++) {
    const dna = resolveDna({ direction, seed: i === 0 ? base : `${base}#${i}`, set, accentHue });
    const score = Math.min(...avoid.map((other) => dnaDistance(dna, other)));
    if (!best || score > best.score) best = { dna, score };
  }
  return best.dna;
}

/**
 * The options of a design round: `count` DNAs from `directions` (in order of
 * fit, best first), each as far as possible from the ones already dealt and
 * from `avoid`. The first is the safe option, the last the hottest.
 */
export function dealOptions({
  directions,
  seed = 'round',
  count = 3,
  avoid = [],
  candidates = 8,
  accentHue = null,
  set = {},
}) {
  // An accent (`--accent`) or pinned axes (`--set`) hold for every option: the
  // round then varies only what is left open.
  const pool = directions.flatMap((direction) =>
    Array.from({ length: candidates }, (_, i) =>
      resolveDna({ direction, seed: i === 0 ? seed : `${seed}#${i}`, accentHue, set }),
    ),
  );
  const dealt = [pool[0]];
  while (dealt.length < Math.min(count, pool.length)) {
    let best = null;
    for (const dna of pool) {
      if (dealt.includes(dna)) continue;
      // A human compares options by colour first: hue counts extra here, and
      // a direction not dealt yet wins over a variant of one already shown.
      const fresh = dealt.some((d) => d.direction === dna.direction) ? 0 : 1;
      const apart = (other) => dnaDistance(dna, other) + hueGap(dna, other) / 360;
      const score = Math.min(...[...dealt, ...avoid].map(apart)) + fresh;
      if (!best || score > best.score) best = { dna, score };
    }
    dealt.push(best.dna);
  }
  return dealt;
}

// ---------------------------------------------------------------------------
// DESIGN.md — the design contract every agent in the project reads.
// Format: Google's open DESIGN.md spec (google-labs-code/design.md, Apache-2.0,
// version "alpha"): YAML tokens in the front matter, then ten prose sections
// in a fixed order. `npx @google/design.md lint DESIGN.md` can check it.
// ---------------------------------------------------------------------------

export const DESIGN_MD_SECTIONS = [
  'Overview',
  'Colors',
  'Typography',
  'Layout',
  'Elevation & Depth',
  'Shapes',
  'Motion & Micro-interaction',
  'Voice & Content Strategy',
  'Components',
  "Do's and Don'ts",
];
const OWN_IDEA = "### The product's own idea";
const VOICE = '## Voice & Content Strategy';

function yaml(value, indent = 0) {
  const pad = ' '.repeat(indent);
  return Object.entries(value)
    .map(([k, v]) =>
      v !== null && typeof v === 'object'
        ? `${pad}${k}:\n${yaml(v, indent + 2)}`
        : `${pad}${k}: ${typeof v === 'number' ? v : JSON.stringify(String(v))}`,
    )
    .join('\n');
}

/** The DESIGN.md front-matter tokens of a DNA (light values; `-dark` keys for the dark theme). */
export function designTokens(dna) {
  const { axes, hue } = dna;
  const p = PAIRINGS[axes.pairing];
  const colour = {
    ...TEMPLATE_NEUTRALS,
    ...neutralTokens(axes.neutral, hue),
    ...primaryTokens(hue),
    ...harmonyTokens(axes.harmony, hue),
  };
  const colors = {};
  for (const [token, name] of [
    ['primary', 'primary'],
    ['primary-foreground', 'on-primary'],
    ['background', 'background'],
    ['foreground', 'on-background'],
    ['card', 'surface'],
    ['muted', 'surface-muted'],
    ['muted-foreground', 'on-surface-muted'],
    ['border', 'outline'],
    ['highlight', 'highlight'],
    ['highlight-foreground', 'on-highlight'],
    ['brand-2', 'secondary'],
    ['brand-2-foreground', 'on-secondary'],
    ['brand-3', 'tertiary'],
    ['brand-3-foreground', 'on-tertiary'],
    ...SURFACE_TIERS.map((tier) => [tier, tier]),
  ]) {
    colors[name] = colour[token].light;
    colors[`${name}-dark`] = colour[token].dark;
  }
  const shape = AXES.shape[axes.shape];
  const motion = AXES.motion[axes.motion];
  const unit = AXES.density[axes.density].spacing;
  return {
    colors,
    typography: {
      ...Object.fromEntries(
        Object.entries(typeRoles(dna)).map(([role, r]) => [
          role,
          {
            fontFamily: r.fontFamily,
            fontSize: r.fontSize,
            fontWeight: r.fontWeight,
            lineHeight: r.lineHeight,
            letterSpacing: r.letterSpacing,
          },
        ]),
      ),
      code: { fontFamily: p.mono.family, fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.5 },
    },
    rounded: {
      none: '0rem',
      sm: rem(shape.scale[1]),
      md: rem(shape.scale[2]),
      lg: rem(shape.scale[3]),
      xl: rem(shape.scale[4]),
      full: '9999px',
    },
    spacing: {
      unit: rem(unit),
      xs: rem(unit * 2),
      sm: rem(unit * 3),
      md: rem(unit * 4),
      lg: rem(unit * 6),
      xl: rem(unit * 10),
      section: rem(unit * 24),
    },
    motion: {
      standard: { duration: `${motion.duration}ms`, timingFunction: motion.ease },
      ...Object.fromEntries(
        ['press', 'tooltip', 'menu', 'dialog', 'exit'].map((r) => [
          r,
          {
            duration: `${motionRoles(axes.motion)[r]}ms`,
            timingFunction:
              r === 'dialog'
                ? motionRoles(axes.motion).ease.drawer
                : motionRoles(axes.motion).ease.out,
          },
        ]),
      ),
    },
    components: {
      'button-primary': {
        backgroundColor: '{colors.primary}',
        textColor: '{colors.on-primary}',
        typography: '{typography.label}',
        rounded: '{rounded.md}',
        height: rem(unit * 11),
      },
      'button-secondary': {
        backgroundColor: '{colors.background}',
        textColor: '{colors.on-background}',
        typography: '{typography.label}',
        rounded: '{rounded.md}',
        height: rem(unit * 11),
      },
      card: {
        backgroundColor: '{colors.surface}',
        textColor: '{colors.on-background}',
        rounded: '{rounded.lg}',
        padding: rem(unit * 6),
      },
      highlight: { backgroundColor: '{colors.highlight}', textColor: '{colors.on-highlight}' },
    },
  };
}

/**
 * The DNA as W3C Design Tokens (DTCG format 2025.10): a `$type` / `$value`
 * tree that Figma plugins, Style Dictionary and other tools read. Colours are
 * OKLCH objects, one group per theme; dimensions are rem; durations ms. The
 * CSS custom properties stay the runtime source of truth: this file is a
 * readable record of the same decisions, regenerated with the DNA.
 */
export function dtcgTokens(dna) {
  const { axes } = dna;
  const p = PAIRINGS[axes.pairing];
  const colour = dnaColours(dna);
  const oklchValue = (value) => {
    const m = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value);
    return { colorSpace: 'oklch', components: [Number(m[1]), Number(m[2]), Number(m[3])] };
  };
  const theme = (mode) =>
    Object.fromEntries(
      Object.entries(colour).map(([token, v]) => [
        token,
        { $type: 'color', $value: oklchValue(v[mode]) },
      ]),
    );
  const shape = AXES.shape[axes.shape];
  const motion = AXES.motion[axes.motion];
  const steps = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'];
  const dim = (n) => ({
    $type: 'dimension',
    $value: { value: Math.round(n * 10000) / 10000, unit: 'rem' },
  });
  return {
    $description: `Design DNA: ${dna.direction}, seed ${dna.seed ?? '(canonical)'}. Generated by scripts/design-dna.mjs.`,
    color: { light: theme('light'), dark: theme('dark') },
    font: {
      display: { $type: 'fontFamily', $value: [p.display.cssFamily] },
      text: { $type: 'fontFamily', $value: [p.text.cssFamily] },
      mono: { $type: 'fontFamily', $value: [p.mono.cssFamily] },
    },
    radius: Object.fromEntries(steps.map((s, i) => [s, dim(shape.scale[i])])),
    spacing: { base: dim(AXES.density[axes.density].spacing) },
    // Type roles: DTCG wants a fixed size, so it carries the desktop size; the
    // fluid clamp() the CSS uses is in the description.
    typography: Object.fromEntries(
      Object.entries(typeRoles(dna)).map(([role, r]) => {
        const max = Number(/(-?[\d.]+)rem\)$/.exec(r.fontSize)?.[1] ?? 1);
        return [
          role,
          {
            $type: 'typography',
            $value: {
              fontFamily: [r.fontFamily],
              fontSize: { value: max, unit: 'rem' },
              fontWeight: r.fontWeight,
              letterSpacing: { value: parseFloat(r.letterSpacing), unit: 'em' },
              lineHeight: r.lineHeight,
            },
            $description: `${r.fontSize} (the --text-${r.step} step)`,
          },
        ];
      }),
    ),
    motion: {
      duration: { $type: 'duration', $value: { value: motion.duration, unit: 'ms' } },
      easing: motion.spring
        ? {
            $type: 'cubicBezier',
            $value: [0.2, 0, 0, 1],
            $description: `Approximates a spring (${motion.spring.stiffness}/${motion.spring.dampingRatio}); the CSS uses linear().`,
          }
        : { $type: 'cubicBezier', $value: motion.ease.match(/-?\d*\.?\d+/g).map(Number) },
      role: Object.fromEntries(
        ['press', 'tooltip', 'menu', 'dialog', 'exit'].map((r) => [
          r,
          { $type: 'duration', $value: { value: motionRoles(axes.motion)[r], unit: 'ms' } },
        ]),
      ),
      curve: Object.fromEntries(
        Object.entries(MOTION_EASE).map(([k, v]) => [
          k,
          { $type: 'cubicBezier', $value: v.match(/-?\d*\.?\d+/g).map(Number) },
        ]),
      ),
      // M3's names for the same values.
      short: { $type: 'duration', $value: '{motion.role.press}' },
      medium: { $type: 'duration', $value: '{motion.role.menu}' },
      long: { $type: 'duration', $value: '{motion.role.dialog}' },
    },
    // State layers (M3 Compose state tokens; playbook PLAT-12).
    state: Object.fromEntries(
      Object.entries(STATE_LAYERS).map(([k, v]) => [k, { $type: 'number', $value: v }]),
    ),
    ...(axes.depth === 'glass'
      ? {
          glass: {
            opacity: { $type: 'number', $value: glassOpacity(dna) },
            'opacity-light': { $type: 'number', $value: glassAlpha(dna).light },
            'opacity-dark': { $type: 'number', $value: glassAlpha(dna).dark },
            'clear-light': { $type: 'number', $value: clearGlassAlpha(dna).light },
            'clear-dark': { $type: 'number', $value: clearGlassAlpha(dna).dark },
          },
        }
      : {}),
  };
}

export function designMd(dna, { name }) {
  const dir = DIRECTIONS[dna.direction];
  const p = PAIRINGS[dna.axes.pairing];
  const { axes } = dna;
  const t = designTokens(dna);
  const summary = (axis) => (axis === 'pairing' ? p.summary : AXES[axis][axes[axis]].summary);
  const alternatives = (axis) =>
    dir.axes[axis]
      .filter((v) => v !== axes[axis])
      .map((v) => `\`${v}\``)
      .join(', ') || 'none';
  const regen = 'npm run design:dna -- --from-current --write';
  const front = [
    '---',
    'version: alpha',
    `name: ${JSON.stringify(name)}`,
    `description: ${JSON.stringify(`${dir.name}. ${dir.summary}`)}`,
    `# design-dna: direction=${dna.direction} seed=${dna.seed ?? '(canonical)'} hue=${dna.hue} (${dna.hueSource})`,
    `# ${AXIS_NAMES.map((a) => `${a}=${axes[a]}`).join(' ')}`,
    yaml(t),
    '---',
  ].join('\n');
  return `${front}

<!-- Generated by scripts/design-dna.mjs from design/dna.json. The tokens above and the
     sections below are regenerated by: ${regen}
     Two parts are yours and survive regeneration: "${OWN_IDEA.slice(4)}" and "${VOICE.slice(3)}".
     Format: Google's DESIGN.md spec (alpha). Tokens are normative; prose says how to apply them. -->

## Overview

**${name}** follows the **${dir.name}** direction: ${dir.summary}

- Suits: ${dir.suits}.
- Not for: ${dir.avoidFor}.
- Brand hue: **${dna.hue}°** (${dna.hueSource === 'accent' ? 'from the brand colour' : 'dealt from the direction by seed: confirm it with a human, or regenerate with `--accent <colour>`'}).

Every agent and every person who touches the UI reads this file first. Tokens live in the
\`design-dna\` block at the end of \`src/styles/global.css\`; components use them through
Tailwind classes (\`bg-primary\`, \`rounded-lg\`, \`shadow-md\`, \`font-display\`), never raw values.

| Axis | Value | What it means | This direction also allows |
| ---- | ----- | ------------- | -------------------------- |
${AXIS_NAMES.map((a) => `| ${a} | \`${axes[a]}\` | ${summary(a)} | ${alternatives(a)} |`).join('\n')}

${OWN_IDEA}

<!-- The one thing only this product has (its data, its place, an object from its world) and how
     the UI draws it. The design round (/design, the dedalo sub-agent) finds it. Until it is
     written, this project looks like its direction, not like itself. -->

TODO(agent): run the design round and record the idea here.

## Colors

- \`primary\` is the one action colour: one primary action per screen. It carries \`on-primary\`.
- \`highlight\`, \`secondary\` and \`tertiary\` are fills (the block behind a phrase, a band, a card),
  each with its own ink (\`on-…\`). Never body text on the page background, never a hairline.
- Neutrals are \`${axes.neutral}\`: ${AXES.neutral[axes.neutral].summary}. Harmony is \`${axes.harmony}\`:
  ${AXES.harmony[axes.harmony].summary}.
- Every text/fill pair clears 4.5:1 in light and dark (checked when the DNA is generated).
  Colour never carries a meaning alone: a state also reads in words or an icon.

## Typography

- **${p.display.family}** for display and headlines, **${p.text.family}** for text and UI,
  **${p.mono.family}** for code, IDs and tabular data. ${p.note ?? ''}
- Type contrast \`${axes.scale}\`: ${AXES.scale[axes.scale].summary}. Headline sizes are fluid
  (\`clamp()\`) between phone and desktop; use the Tailwind steps (\`text-2xl\` … \`text-7xl\`), never pixels.
- Running text: 16 px minimum, line-height 1.5–1.7, 45–75 characters per line (\`max-w-prose\`).
- Two or three weights carry the hierarchy; size and space do the rest.
- Type roles set face, size, leading, tracking and weight in one class: \`type-display\`,
  \`type-headline\`, \`type-title\`, \`type-body\`, \`type-label\` (the \`typography\` tokens above).
  Prefer a role to a hand-picked size and weight.

## Layout

- Density \`${axes.density}\` (\`--spacing: ${rem(AXES.density[axes.density].spacing)}\`): ${AXES.density[axes.density].summary}.
  Every padding, gap and control height scales with it, so use the spacing scale, not arbitrary values.
- Design at 320 px first; nothing scrolls sideways. Targets are at least 24 × 24 px, 44 px on
  touch-first screens.
- Window size classes for layout that follows the device (bottom bar → rail → sidebar):
  \`medium:\` (600 px), \`expanded:\` (840), \`large:\` (1200), \`extra-large:\` (1600). Tailwind's
  \`sm:\` … \`2xl:\` keep their values.
- Texture \`${axes.texture}\`: ${AXES.texture[axes.texture].summary}.
- The starting landing composition is the \`${dna.look}\` look (scripts/looks.mjs): a starting point to
  rewrite around the product's own idea, not a template to fill.

## Elevation & Depth

Depth \`${axes.depth}\`: ${AXES.depth[axes.depth].summary}. Shadows come from the \`shadow-*\` scale only.
A shadow is never the only cue that something is interactive.

Surfaces step forward in tiers: \`bg-surface-container-lowest\`, \`-low\`, \`bg-surface-container\`,
\`-high\`, \`-highest\`. Cards sit on the low tier, menus, popovers and dialogs on the high one, so
a menu over a card still separates in dark. Text and muted text clear 4.5:1 on every tier.
${
  axes.depth === 'glass'
    ? `
Glass (\`.glass\`, opacity ${Math.round(glassAlpha(dna).light * 100)} % light / ${Math.round(glassAlpha(dna).dark * 100)} % dark, blur 6 px; clear glass ${Math.round(clearGlassAlpha(dna).light * 100)} % / ${Math.round(clearGlassAlpha(dna).dark * 100)} % over the hero art only) is for the chrome layer only: the header,
menus, popovers, dialogs, toolbars over media. Never on content: cards, tables, forms and
running text sit on solid surfaces. One or two glass surfaces per screen. On glass, text is full
ink (muted text is promoted automatically) and colour goes on the background of the primary
action, not on links or labels. It turns solid with Increase Contrast, Reduce Transparency, forced
colours, or \`<html data-glass="off">\` (Safari exposes no reduced-transparency preference: offer
the switch in settings).
`
    : `
\`.glass\` (for the header, menus, dialogs) stays solid in this DNA.
`
}
## Shapes

Shape \`${axes.shape}\`: ${AXES.shape[axes.shape].summary}. Use \`rounded-sm\` … \`rounded-4xl\` (all
derived from the DNA) and \`rounded-full\` for pills and avatars. Focus rings follow the shape.

## Motion & Micro-interaction

Motion \`${axes.motion}\`: ${AXES.motion[axes.motion].summary} (${AXES.motion[axes.motion].duration} ms by
default). Motion explains a change (where something came from, what it became); it never decorates
silence. \`prefers-reduced-motion\` removes movement (presses, scale, slides) and keeps fades and colour.

Durations by role, as CSS variables: press \`--duration-press\` (${motionRoles(axes.motion).press} ms), tooltip
\`--duration-tooltip\` (${motionRoles(axes.motion).tooltip} ms), menu and popover \`--duration-menu\` (${motionRoles(axes.motion).menu} ms), dialog and
sheet \`--duration-dialog\` (${motionRoles(axes.motion).dialog} ms), exits \`--duration-exit\` (${motionRoles(axes.motion).exit} ms). Write them as
\`duration-(--duration-menu)\`. Curves: \`ease-out\` to enter and leave, \`ease-in-out\` to move on screen,
\`ease-drawer\` for sheets, \`ease-(--ease-enter)\` (the axis's own curve${
    motionRoles(axes.motion).ease.enter !== motionRoles(axes.motion).ease.out
      ? ', with overshoot'
      : ''
  }) only for hover and first entrances, never for menus or dialogs. Never \`ease-in\` or \`transition-all\`;
popups grow from their trigger (\`origin-[var(--transform-origin)]\`) from \`scale-95\`, never from 0; a
pressed button scales to 0.97. Do not animate keyboard actions or what people do a hundred times a day.${
    AXES.motion[axes.motion].spring
      ? `
In React islands (\`motion/react\`) use the same family of springs: \`{ type: 'spring', stiffness: ${AXES.motion[axes.motion].spring.stiffness}, damping: ${
          Math.round(
            2 *
              AXES.motion[axes.motion].spring.dampingRatio *
              Math.sqrt(AXES.motion[axes.motion].spring.stiffness) *
              10,
          ) / 10
        } }\` by default, stiffness 800 / damping 33.9 for small elements, 200 / 22.6 for large surfaces.
Springs move position and scale; colour and opacity use a spring without bounce (stiffness 1600,
damping 80) or a plain transition.`
      : ''
  }

${VOICE}

<!-- Yours: three adjectives for the voice; words to use and to avoid; buttons are verbs in sentence
     case ("Save changes", not "Submit"); errors say what happened and what to do next. -->

TODO(agent): write the voice.

## Components

- Base UI primitives through \`src/components/ui/\` (shadcn style). Restyle with tokens and \`cva\`
  variants; do not fork a primitive to change its colour.
- Every screen designs its empty, loading, error and success states, not only the happy path
  (docs/design/ux-ui-playbook.md, rules FLOW-*).
- Forms: labels above fields, validation on blur, errors next to the field and summarised at the top
  (INPUT-*). Search: suggestions on focus start with the user's recent searches (SRCH-*).

## Do's and Don'ts

${dir.do.map((x) => `- Do: ${x}.`).join('\n')}
${dir.dont.map((x) => `- Don't: ${x}.`).join('\n')}
- Don't: hex colours, pixel radii or font names in components: the DNA cannot reach them.
- Don't: emoji as icons; all-caps labels above every heading; three identical cards because a
  landing "has three cards".
- Check a page: \`npm run build && npm run preview\`, then \`npm run design:review -- --pages /\`;
  the \`momo\` sub-agent critiques the screenshots against this file.
`;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

/** Reads DNAs to avoid from `design/dna.json` files and `.jsonl` registries. */
export function readDnas(paths) {
  const out = [];
  for (const path of paths) {
    if (!existsSync(path)) continue;
    const text = readFileSync(path, 'utf8');
    const docs = path.endsWith('.jsonl') ? text.split('\n').filter((l) => l.trim()) : [text];
    for (const doc of docs) {
      const dna = JSON.parse(doc);
      if (dna?.axes && DIRECTIONS[dna.direction]) out.push(dna);
    }
  }
  return out;
}

/**
 * The own ideas of earlier projects (registry rows with an `idea`), newest
 * first and without repeats. A DNA keeps two projects from looking alike; this
 * keeps them from telling the same story.
 */
export function pastIdeas(rows, limit = 8) {
  const seen = new Set();
  return rows
    .filter((r) => typeof r.idea === 'string' && r.idea)
    .reverse()
    .filter((r) => !seen.has(r.idea) && seen.add(r.idea))
    .slice(0, limit);
}

/**
 * Applies a DNA to a generated project: the managed block of
 * src/styles/global.css, design/dna.json, DESIGN.md (keeping the parts the
 * project owns) and the font imports of the layout. Returns the font
 * packages the project still has to install.
 */
export function writeDna({ root, dna, name, nodeModules = join(root, 'node_modules') }) {
  const cssPath = join(root, 'src/styles/global.css');
  if (!existsSync(cssPath))
    throw new Error(
      `${cssPath} not found: run it from the project root (the folder with src/styles/global.css)`,
    );
  const { faces, missing } = pairingFaces(dna, nodeModules);
  writeFileSync(cssPath, applyDnaBlock(readFileSync(cssPath, 'utf8'), dnaBlock(dna, { faces })));
  mkdirSync(join(root, 'design'), { recursive: true });
  writeFileSync(join(root, 'design/dna.json'), JSON.stringify(dna, null, 2) + '\n');
  writeFileSync(join(root, 'design/tokens.json'), JSON.stringify(dtcgTokens(dna), null, 2) + '\n');
  const designMdPath = join(root, 'DESIGN.md');
  const keep = existsSync(designMdPath) ? readFileSync(designMdPath, 'utf8') : '';
  let md = designMd(dna, { name });
  for (const heading of [OWN_IDEA, VOICE]) {
    const own = sectionOf(keep, heading);
    if (own && !own.includes('TODO(agent)')) md = md.replace(sectionOf(md, heading), own);
  }
  writeFileSync(designMdPath, md);
  const pkgs = dnaFontPackages(dna);
  const layout = join(root, 'src/layouts/BaseLayout.astro');
  if (existsSync(layout)) {
    const lines = readFileSync(layout, 'utf8')
      .split('\n')
      .filter((l) => !/^import '@fontsource(-variable)?\/[^']+';$/.test(l));
    const at = lines.findIndex((l) => /^import '(\.\.\/styles|@\/styles)\/global\.css';$/.test(l));
    lines.splice(at < 0 ? 1 : at, 0, ...pkgs.map((pkg) => `import '${pkg}';`));
    writeFileSync(
      layout,
      lines.join('\n').replace(/<meta name="theme-color"[^>]*>/, themeColorMeta(dna)),
    );
  }
  const pkgJsonPath = join(root, 'package.json');
  const deps = existsSync(pkgJsonPath)
    ? (({ dependencies = {}, devDependencies = {} }) => ({ ...devDependencies, ...dependencies }))(
        JSON.parse(readFileSync(pkgJsonPath, 'utf8')),
      )
    : {};
  return { fonts: pkgs, toInstall: pkgs.filter((pkg) => !deps[pkg]), missingFaces: missing };
}

/** docs/design/directions.md: the catalogue as a page (src/tests/design-dna.test.ts keeps it in step). */
export function directionsDoc() {
  const lines = [
    '# Design directions and type pairings',
    '',
    '<!-- GENERATED by `node scripts/design-dna.mjs --docs > docs/design/directions.md` from',
    '     scripts/lib/design-catalog.mjs. Edit the catalogue, not this page. -->',
    '',
    'A **direction** is a coherent region of the design-DNA space (`scripts/design-dna.mjs`). Each',
    'axis lists the values the direction allows, canonical first; a seed picks among them, so two',
    'projects in the same direction still differ. `dedalo` deals options from these during the',
    'design round (`.claude/skills/design-direction/`).',
    '',
    '## Axes',
    '',
    '| Axis | Values |',
    '| ---- | ------ |',
    `| pairing | ${Object.keys(PAIRINGS)
      .map((k) => `\`${k}\``)
      .join(', ')} |`,
    ...Object.entries(AXES).map(
      ([axis, values]) =>
        `| ${axis} | ${Object.entries(values)
          .map(([k, v]) => `\`${k}\` (${v.summary})`)
          .join('; ')} |`,
    ),
    '',
    '## Directions',
    '',
  ];
  for (const [id, d] of Object.entries(DIRECTIONS)) {
    lines.push(
      `### \`${id}\` — ${d.name}`,
      '',
      d.summary,
      '',
      `- **Suits:** ${d.suits}.`,
      `- **Not for:** ${d.avoidFor}.`,
    );
    lines.push(
      `- **Starting look:** \`${d.look}\` · **Hues:** ${d.hues.map((h) => `${h}°`).join(', ')}`,
    );
    lines.push(
      `- **Axes:** ${AXIS_NAMES.map((a) => `${a} ${d.axes[a].map((v) => `\`${v}\``).join('/')}`).join(' · ')}`,
    );
    lines.push(
      '- **Do:**',
      ...d.do.map((x) => `  - ${x}`),
      "- **Don't:**",
      ...d.dont.map((x) => `  - ${x}`),
      '',
    );
  }
  lines.push(
    '## Clone fingerprints',
    '',
    "A product reads as a copy of a design system when it combines that system's font, signature hue",
    'and signature shape; any one alone is fine. The engine moves a seeded hue off the fingerprints it',
    'can produce; the rest are for people and the `momo` critic to catch.',
    '',
    '| System | Fingerprint | Checked |',
    '| ------ | ----------- | ------- |',
    ...CLONES.map((c) => `| ${c.system} | ${c.fingerprint} | yes |`),
    ...CLONE_NOTES.map(([system, fingerprint]) => `| ${system} | ${fingerprint} | no |`),
    '',
  );
  lines.push(
    '## Type pairings',
    '',
    'Every family is OFL-1.1, self-hosted from Fontsource (no request to Google Fonts).',
    '',
  );
  lines.push(
    '| Pairing | Display | Text | Mono | Character |',
    '| ------- | ------- | ---- | ---- | --------- |',
  );
  for (const [id, p] of Object.entries(PAIRINGS)) {
    lines.push(
      `| \`${id}\` | ${p.display.family} | ${p.text.family} | ${p.mono.family} | ${p.summary} |`,
    );
  }
  lines.push(
    '',
    'Avoid as a primary face without a stated reason: Inter, Roboto, Open Sans, Lato, Arial, Space',
    'Grotesk, Poppins, Montserrat, Playfair Display, Geist, Plus Jakarta Sans (the faces AI output',
    'converges on, 2025–2026).',
    '',
  );
  return lines.join('\n');
}

/** A self-contained HTML specimen of DNAs side by side, light and dark, for the design round. */
export function specimenHtml(
  dnas,
  { title = 'Design DNA specimen', nodeModules = 'node_modules', theme = null } = {},
) {
  const fontFaces = new Map();
  for (const dna of dnas) {
    const p = PAIRINGS[dna.axes.pairing];
    for (const f of [p.display, p.text, p.mono]) {
      if (fontFaces.has(f.cssFamily)) continue;
      const file = join(nodeModules, f.pkg, 'files', f.file);
      const src = existsSync(file)
        ? `url(data:font/woff2;base64,${readFileSync(file).toString('base64')}) format('woff2')`
        : `local('${f.family}')`;
      fontFaces.set(
        f.cssFamily,
        `@font-face{font-family:'${f.cssFamily}';src:${src};font-weight:100 900;font-display:swap}`,
      );
    }
  }
  const esc = (x) =>
    String(x).replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );
  const panel = (dna, i) => {
    const p = PAIRINGS[dna.axes.pairing];
    const shape = AXES.shape[dna.axes.shape];
    const unit = AXES.density[dna.axes.density].spacing;
    const shadows = shadowScale(dna.axes.depth, dna.hue);
    const colour = {
      ...TEMPLATE_NEUTRALS,
      ...neutralTokens(dna.axes.neutral, dna.hue),
      ...primaryTokens(dna.hue),
      ...harmonyTokens(dna.axes.harmony, dna.hue),
    };
    const vars = (theme) =>
      Object.entries(colour)
        .map(([k, v]) => `--${k}:${v[theme]}`)
        .join(';') +
      `;--fd:${fontStack(p.display)};--ft:${fontStack(p.text)};--fm:${fontStack(p.mono)};--r:${rem(shape.scale[3])};--r2:${rem(shape.scale[6])};--u:${rem(unit)};--sh:${shadows ? shadows.md : '0 4px 6px -1px rgb(0 0 0 / .1), 0 2px 4px -2px rgb(0 0 0 / .1)'}`;
    const steps = typeSteps(dna.axes.scale);
    if (theme) {
      const glass = dna.axes.depth === 'glass';
      return `<main data-pagefind-ignore class="public-specimen t${glass ? ' specimen-glass' : ''}" style="color-scheme:${theme};${vars(theme)};--go:${Math.round(glassOpacity(dna) * 100)}%;--display-size:${steps['5xl']};--motion:${AXES.motion[dna.axes.motion].duration}ms ${AXES.motion[dna.axes.motion].ease}">
<header class="specimen-toolbar${glass ? ' glassbar' : ''}"><strong>Projects</strong>${glass ? '<label class="solid-option"><input type="checkbox" id="solid-toolbar"> Solid toolbar</label>' : ''}</header>
<div class="specimen-body">
<p class="eyebrow">Design review</p><h1 style="font-size:var(--display-size)">River atlas</h1><p>Review the layout and release notes before publishing.</p>
<details><summary class="btn primary">View review notes</summary><p>Check the narrow-screen layout. Review is ready for feedback.</p></details>
<div class="specimen-status"><p>Preview ready</p><label class="review-status"><input id="review-complete" type="checkbox"><span>Review pending</span><span>Review complete</span></label></div>
<details><summary>Design settings</summary><dl class="specimen-axes">${AXIS_NAMES.map((axis) => `<dt>${axis}</dt><dd>${esc(dna.axes[axis])}</dd>`).join('')}</dl></details>
</div></main>`;
    }
    // Glass DNAs show their chrome as a frosted bar over the page (and its aurora).
    const glassBar =
      dna.axes.depth === 'glass'
        ? `<div class="glassbar" style="--go:${Math.round(glassOpacity(dna) * 100)}%"><b>Glass header</b><span>Menu</span></div>`
        : '';
    const aurora =
      dna.axes.texture === 'aurora'
        ? `background-image:radial-gradient(60% 50% at 10% 0%,color-mix(in oklch,var(--primary) ${AURORA.primary * 100}%,transparent),transparent 70%),radial-gradient(50% 45% at 90% 12%,color-mix(in oklch,var(--brand-2) ${AURORA['brand-2'] * 100}%,transparent),transparent 70%);`
        : '';
    const body = `${glassBar}<p class="eyebrow">${esc(DIRECTIONS[dna.direction].name)} · ${esc(dna.axes.pairing)}</p>
<h2 style="font-size:${steps['5xl']}">The product, in one line</h2>
<p class="lead" style="font-size:${steps['2xl']}">A second line that says who it is for.</p>
<p>Running text sits at 16 px or more, 45 to 75 characters per line, with enough leading to read without effort. <mark>Highlight</mark> marks the one phrase that matters.</p>
<div class="row"><a class="btn primary" href="#">Start now</a><a class="btn" href="#">How it works</a></div>
<div class="cards"><div class="card"><h3>Card</h3><p>Surface, border and depth.</p></div><div class="card fill2"><h3>Secondary</h3><p>A fill with its own ink.</p></div><div class="card fill3"><h3>Tertiary</h3><p>Deep fill, light ink.</p></div></div>
<label>Email<input placeholder="name@example.com"></label>
<pre><code>npm run design:review</code></pre>`;
    return `<section class="option"><h1>Option ${String.fromCharCode(65 + i)} — ${esc(dna.direction)} <small>seed ${esc(dna.seed ?? 'canonical')} · hue ${dna.hue}°</small></h1>
<p class="axes">${AXIS_NAMES.map((a) => `${a}: <b>${esc(dna.axes[a])}</b>`).join(' · ')}</p>
<div class="themes"><div class="t" style="color-scheme:light;${aurora}${vars('light')}">${body}</div><div class="t" style="color-scheme:dark;${aurora}${vars('dark')}">${body}</div></div></section>`;
  };
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>
${[...fontFaces.values()].join('\n')}
body{margin:0;font:16px/1.5 system-ui,sans-serif;background:#eee;color:#111}
.option{padding:24px}.option>h1{font-size:20px;margin:0 0 4px}.option small{font-weight:400;color:#555}.axes{font-size:12px;color:#444;margin:0 0 12px}
.themes{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px}
.t{background-color:var(--background);color:var(--foreground);font-family:var(--ft);padding:calc(var(--u)*8);border:1px solid var(--border);position:relative}
.glassbar{position:sticky;top:0;display:flex;justify-content:space-between;margin:calc(var(--u)*-8) calc(var(--u)*-8) calc(var(--u)*6);padding:calc(var(--u)*3) calc(var(--u)*8);background:color-mix(in oklch,var(--background) var(--go),transparent);-webkit-backdrop-filter:blur(20px) saturate(1.5);backdrop-filter:blur(20px) saturate(1.5);border-bottom:1px solid var(--border)}
.t h2,.t h3{font-family:var(--fd);line-height:1.05;margin:0 0 calc(var(--u)*3)}.t .lead{font-family:var(--fd);color:var(--muted-foreground);margin:0 0 calc(var(--u)*4);line-height:1.2}
.t p{max-width:65ch}.eyebrow{font-family:var(--fm);font-size:13px;color:var(--primary)}
mark{background:var(--highlight);color:var(--highlight-foreground);padding:0 .2em}
.row{display:flex;gap:calc(var(--u)*3);flex-wrap:wrap;margin:calc(var(--u)*6) 0}
.btn{display:inline-flex;align-items:center;min-height:calc(var(--u)*11);padding:0 calc(var(--u)*5);border-radius:var(--r);border:1px solid var(--input);color:var(--foreground);text-decoration:none;font-weight:600;box-shadow:var(--sh)}
.btn.primary{background:var(--primary);color:var(--primary-foreground);border-color:var(--primary)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:calc(var(--u)*4);margin:calc(var(--u)*6) 0}
.card{background:var(--card);color:var(--card-foreground);border:1px solid var(--border);border-radius:var(--r2);padding:calc(var(--u)*5);box-shadow:var(--sh)}
.card p{margin:0;font-size:14px}.fill2{background:var(--brand-2);color:var(--brand-2-foreground)}.fill3{background:var(--brand-3);color:var(--brand-3-foreground)}
label{display:grid;gap:calc(var(--u)*2);font-weight:600;font-size:14px;max-width:24rem}
input{font:inherit;font-weight:400;padding:calc(var(--u)*2.5) calc(var(--u)*3);border:1px solid var(--input);border-radius:var(--r);background:var(--background);color:var(--foreground)}
pre{font-family:var(--fm);background:var(--muted);color:var(--foreground);padding:calc(var(--u)*3);border-radius:var(--r);margin-top:calc(var(--u)*6)}
body:has(.public-specimen){background:transparent}
.public-specimen{box-sizing:border-box;min-height:100vh;padding:0;border:0;isolation:isolate}
.specimen-body{padding:clamp(16px,calc(var(--u)*7),32px)}
.specimen-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:12px clamp(16px,calc(var(--u)*7),32px);color:var(--brand-2-foreground);background:var(--brand-2)}
.public-specimen h1{font-family:var(--fd);line-height:1;overflow-wrap:anywhere;margin:.35em 0}
.public-specimen .btn{cursor:pointer;width:fit-content;min-height:44px;transition:border-radius var(--motion)}
.public-specimen details[open] .btn{border-radius:var(--r2)}
.public-specimen :focus-visible{outline:2px solid var(--foreground);outline-offset:3px}
.public-specimen .eyebrow{color:var(--foreground)}
.specimen-status{display:flex;gap:8px;flex-wrap:wrap;margin:1rem 0}
.specimen-status p{margin:0;padding:4px 10px;background:var(--brand-2);color:var(--brand-2-foreground);border-radius:var(--r)}
.review-status{display:flex;align-items:center;gap:8px;padding:4px 10px;background:var(--brand-3);color:var(--brand-3-foreground);border-radius:var(--r);min-height:36px;cursor:pointer}
.review-status span:last-child,.review-status input:checked+span{display:none}
.review-status input:checked~span:last-child{display:inline}
.specimen-glass::before{content:'';position:absolute;inset:0 0 auto;height:11rem;z-index:-1;background:repeating-linear-gradient(126deg,transparent 0 42px,var(--brand-2) 42px 78px,transparent 78px 132px),linear-gradient(108deg,var(--primary) 0 29%,var(--brand-3) 29% 65%,var(--brand-2) 65%)}
.specimen-glass .glassbar{box-sizing:border-box;position:relative;margin:0;min-height:3rem;color:var(--foreground);background:var(--background);border-bottom-color:var(--border)}
@supports (backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)){.specimen-glass .glassbar{background:color-mix(in oklch,var(--background) var(--go),transparent);-webkit-backdrop-filter:blur(20px) saturate(1.5);backdrop-filter:blur(20px) saturate(1.5)}}
.specimen-glass .specimen-body{position:relative;margin-top:3rem;background:var(--background);border-radius:var(--r2) var(--r2) 0 0}
.solid-option{display:flex;align-items:center;gap:8px;min-height:44px;font:inherit}
:root[data-glass=off] .specimen-glass .glassbar,.specimen-glass:has(#solid-toolbar:checked) .glassbar{background:var(--background);-webkit-backdrop-filter:none;backdrop-filter:none}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active){.specimen-glass .glassbar{background:var(--background);-webkit-backdrop-filter:none;backdrop-filter:none}}
@media(prefers-reduced-motion:reduce){.public-specimen .btn{transition:none}}
</style></head><body>
${dnas.map(panel).join('\n')}
${theme ? '<script>document.getElementById("solid-toolbar")?.addEventListener("change", function () { if (this.checked) document.documentElement.dataset.glass = "off"; else delete document.documentElement.dataset.glass; });</script>' : ''}
</body></html>
`;
}

function parseCli(argv) {
  const flag = (n) => {
    const i = argv.indexOf(`--${n}`);
    return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null;
  };
  const set = {};
  argv.forEach((a, i) => {
    if (a === '--set' && argv[i + 1]) {
      const [axis, value] = argv[i + 1].split('=');
      set[axis] = value;
    }
  });
  const list = (v) =>
    v
      ? v
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
      : [];
  return {
    list: argv.includes('--list'),
    help: argv.includes('--help') || argv.includes('-h'),
    docs: argv.includes('--docs'),
    write: argv.includes('--write'),
    fromCurrent: argv.includes('--from-current'),
    direction: flag('direction'),
    directions: list(flag('directions')),
    options: flag('options') === null ? null : Number(flag('options')),
    seed: flag('seed'),
    accent: flag('accent'),
    compare: flag('compare'),
    avoid: list(flag('avoid')),
    registry: flag('registry') || process.env.DESIGN_DNA_REGISTRY || null,
    idea: flag('idea')?.replace(/\s+/g, ' ').trim().slice(0, 200) || null,
    specimen: flag('specimen'),
    root: flag('root') ?? process.cwd(),
    set,
  };
}

const HELP = `design-dna: deal, preview and apply a project's design DNA.

  --options N --directions a,b,c   deal N options for a design round (best fit first)
  --direction <id>                 resolve one DNA (see --list)
  --seed <text>                    vary the DNA reproducibly (any text)
  --accent <colour>                pin the brand hue (#hex, oklch(), or a CSS name);
                                   holds for every option with --options too
  --set axis=value[,axis=value]    pin axes; values per axis are listed in
                                   docs/design/directions.md ("Axes") and by --list
  --avoid a.json,b.json            deal away from earlier DNAs
  --registry <file.jsonl>          avoid every DNA in a registry (DESIGN_DNA_REGISTRY)
  --idea "<one line>"              with --write: record the product's own idea in the
                                   registry, so later rounds see it and pick another
  --specimen <file.html>           write a self-contained specimen of the DNA(s)
  --write                          apply: global.css block, design/dna.json,
                                   tokens.json, DESIGN.md, font imports
  --from-current                   rewrite the files from the saved design/dna.json
  --root <dir>                     project root (default: the current directory)
  --list                           list the directions
  --docs                           print docs/design/directions.md
  --help                           this help

Without --write it prints the DNA as JSON: a dry run.`;

function currentDna(root) {
  const dna = JSON.parse(readFileSync(join(root, 'design/dna.json'), 'utf8'));
  // Projects generated before an axis existed fall back to its neutral value.
  if (dna?.axes && !Object.hasOwn(dna.axes, 'composition')) dna.axes.composition = 'stack';
  if (
    dna?.version !== 1 ||
    !Object.hasOwn(DIRECTIONS, dna.direction) ||
    !(dna.seed === null || typeof dna.seed === 'string') ||
    !Number.isFinite(dna.hue) ||
    dna.hue < 0 ||
    dna.hue > 360 ||
    !['accent', 'direction'].includes(dna.hueSource) ||
    !dna.axes ||
    AXIS_NAMES.some((axis) => !Object.hasOwn(dna.axes, axis))
  )
    throw new Error('design-dna: invalid design/dna.json');
  const resolved = resolveDna({
    direction: dna.direction,
    seed: dna.seed,
    set: dna.axes,
    accentHue: dna.hue,
  });
  return { ...resolved, hueSource: dna.hueSource };
}

async function main() {
  const opts = parseCli(process.argv.slice(2));
  const nodeModules = join(opts.root, 'node_modules');
  if (opts.docs) {
    process.stdout.write(directionsDoc());
    return;
  }
  if (opts.compare) {
    const ids = opts.compare.split(',');
    const dnas = ids.map((id) => resolveDna({ direction: id }));
    console.log(['', ...ids].map((x) => x.padEnd(12)).join(''));
    for (const [i, a] of dnas.entries()) {
      console.log(
        [ids[i], ...dnas.map((b) => dnaDistance(a, b).toFixed(2))]
          .map((x) => String(x).padEnd(12))
          .join(''),
      );
    }
    return;
  }
  const avoid = readDnas([...opts.avoid, ...(opts.registry ? [opts.registry] : [])]);
  if (opts.help) {
    console.log(HELP);
    return;
  }
  if (opts.options !== null) {
    if (!opts.directions.length)
      throw new Error('--options needs --directions a,b,c (best fit first)');
    let optionsAccent = null;
    if (opts.accent) {
      const { parseAccent } = await import('./accent.mjs');
      optionsAccent = parseAccent(opts.accent).h;
    }
    const dealt = dealOptions({
      directions: opts.directions,
      seed: opts.seed ?? 'round',
      count: opts.options,
      avoid,
      accentHue: optionsAccent,
      set: opts.set,
    });
    dealt.forEach((dna, i) =>
      console.log(`${String.fromCharCode(65 + i)}  ${JSON.stringify(dna)}`),
    );
    const ideas = pastIdeas(avoid);
    if (ideas.length) {
      console.log('\nIdeas of earlier projects (find another):');
      for (const { name, idea } of ideas) console.log(`  ${name ?? 'project'}: ${idea}`);
    }
    if (opts.specimen) {
      mkdirSync(dirname(opts.specimen), { recursive: true });
      writeFileSync(opts.specimen, specimenHtml(dealt, { nodeModules }));
      console.log(`→ ${opts.specimen}`);
    }
    return;
  }
  if (opts.list || (!opts.direction && !opts.fromCurrent)) {
    console.log('Directions (node scripts/design-dna.mjs --direction <name>):\n');
    for (const [id, d] of Object.entries(DIRECTIONS)) {
      console.log(`  ${id.padEnd(12)} ${d.summary}`);
      console.log(`  ${''.padEnd(12)} suits: ${d.suits}\n`);
    }
    console.log(`Axes: ${AXIS_NAMES.join(', ')} (override with --set axis=value)`);
    return;
  }
  let accentHue = null;
  if (opts.accent) {
    const { parseAccent } = await import('./accent.mjs');
    accentHue = parseAccent(opts.accent).h;
  }
  if (
    opts.fromCurrent &&
    (opts.direction || opts.seed !== null || opts.accent || Object.keys(opts.set).length)
  ) {
    throw new Error('design-dna: --from-current uses the saved direction, seed, accent and axes');
  }
  if (opts.idea && !opts.write)
    throw new Error('--idea records the idea of an applied DNA: use it with --write');
  const dna = opts.fromCurrent
    ? currentDna(opts.root)
    : dealDna({
        direction: opts.direction,
        seed: opts.seed,
        set: opts.set,
        accentHue,
        avoid,
      });
  const clone = cloneOf(dna);
  if (clone)
    console.warn(`⚠ this DNA reads as a copy of ${clone}: change the accent, pairing or shape`);
  const failing = dnaContrastReport(dna).filter((r) => !r.ok);
  if (failing.length) throw new Error(`contrast below 4.5:1: ${JSON.stringify(failing)}`);
  if (opts.specimen) {
    mkdirSync(dirname(opts.specimen), { recursive: true });
    writeFileSync(opts.specimen, specimenHtml([dna], { nodeModules }));
    console.log(`→ ${opts.specimen}`);
  }
  if (!opts.write) {
    console.log(JSON.stringify(dna, null, 2));
    return;
  }
  const pkgPath = join(opts.root, 'package.json');
  const docPath = join(opts.root, 'DESIGN.md');
  const savedName =
    opts.fromCurrent && existsSync(docPath)
      ? /^---\r?\nversion: alpha\r?\nname: ("[^\n]*")\r?$/m.exec(readFileSync(docPath, 'utf8'))?.[1]
      : null;
  const name = savedName
    ? JSON.parse(savedName)
    : existsSync(pkgPath)
      ? JSON.parse(readFileSync(pkgPath, 'utf8')).name
      : 'project';
  const { toInstall, missingFaces } = writeDna({ root: opts.root, dna, name, nodeModules });
  if (opts.registry && !opts.fromCurrent) {
    mkdirSync(dirname(opts.registry), { recursive: true });
    writeFileSync(
      opts.registry,
      `${JSON.stringify({ ...dna, name, date: new Date().toISOString().slice(0, 10), ...(opts.idea ? { idea: opts.idea } : {}) })}\n`,
      { flag: 'a' },
    );
  } else if (opts.idea) {
    console.warn(
      '⚠ the idea was not recorded: pass --registry <file.jsonl> or set DESIGN_DNA_REGISTRY',
    );
  }
  console.log(
    `✓ ${dna.direction} DNA written: src/styles/global.css, design/dna.json, design/tokens.json, DESIGN.md, layout font imports`,
  );
  if (toInstall.length || missingFaces) {
    console.log(
      '  Install the fonts, then run the same command again for metric-matched fallbacks:',
    );
    console.log(`  npm i ${toInstall.join(' ')}`);
  }
}

/** A section of a Markdown file, from its heading to the next heading of the same or a higher level. */
export function sectionOf(md, heading) {
  const start = md.indexOf(`${heading}\n`);
  if (start < 0) return null;
  const level = heading.match(/^#+/)[0].length;
  const re = new RegExp(`\\n#{1,${level}} `, 'g');
  re.lastIndex = start + heading.length;
  const next = re.exec(md);
  return md.slice(start, next ? next.index + 1 : undefined);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((err) => {
    console.error(`✗ ${err.message}`);
    process.exit(1);
  });
}
