/**
 * Design slop scanner: the source-level half of "does this look like every
 * other AI-generated site?". Pure functions over file text; the CLI is
 * scripts/design-slop.mjs.
 *
 * The rules come from the research behind the design DNA
 * (docs/design/research/ux-ui-diversity/ in the template repository): the looks AI output
 * converges on (Anthropic's frontend-design skill, 2025–2026: Inter/Roboto
 * and other default faces, purple gradients on white, all-caps labels above
 * every heading, emoji as icons, generic launch copy) and the one rule that
 * lets a design DNA reach every component: colours come from tokens, never
 * from literals or Tailwind's stock palette.
 *
 * Three levels. `error` and `warn` are measurable (tokens, contrast,
 * self-hosting, placeholder copy). `taste` is opinion: signs from shared
 * "AI slop" lists (December 2026) that a project may keep on purpose. Taste
 * findings are reported as suggestions and never fail a run, not even with
 * --strict; a project switches them off or raises them to warnings in
 * design/slop.json ({ "off": [rule…], "warn": [rule…] }).
 *
 * Silence a finding where it is deliberate, with the reason:
 *   <!-- design-slop-ignore raw-color: GitHub's code theme -->   (this or the next line)
 *   /* design-slop-ignore-file palette-color: status colours *\/   (whole file)
 */

export const SEVERITY = { error: 'error', warn: 'warn', taste: 'taste' };

const CODE = /\.(astro|tsx|jsx|html|vue|svelte)$/;
const STYLE = /\.(css|scss)$/;
const COPY = /\.(astro|tsx|jsx|html|md|mdx|vue|svelte)$/;

/** Tailwind's stock hue names: classes built on them bypass the project's tokens. */
const HUES =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const UTIL =
  'bg|text|border|border-[trblxy]|ring|ring-offset|outline|from|via|to|fill|stroke|decoration|divide|placeholder|caret|accent|shadow';
const PALETTE_CLASS = new RegExp(
  `(?<![\\w-])(?:[\\w-]+:)*(?:${UTIL})-(?:${HUES})-(?:50|[1-9]00|950)(?:/\\d+)?(?![\\w-])`,
  'g',
);

/** A colour literal inside a Tailwind arbitrary value: `bg-[#0d1117]`, `text-[rgb(…)]`. */
const ARBITRARY_COLOR =
  /(?<![\w-])(?:[\w-]+:)*[a-z-]+-\[(?:#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?|oklch|oklab|lab|lch)\()[^\]]*\]/g;
/** A colour literal on a colour property, in a style attribute, a <style> block or a JSX style object. */
const STYLE_COLOR =
  /(?:^|[\s{;"'`])(?<!\?\s?)(?:color|background(?:-color)?|backgroundColor|border(?:-[a-z]+)?-color|border(?:Top|Right|Bottom|Left)?Color|fill|stroke|outline-color|outlineColor|box-shadow|boxShadow)\s*:\s*['"`]?[^;'"`}\n]*?(?:#[0-9a-fA-F]{3,8}\b|(?:rgba?|hsla?)\()/g;

/** Purple-to-pink/blue hero gradients: the most recognisable AI default. */
const AI_GRADIENT_FROM = /(?<![\w-])(?:[\w-]+:)*from-(?:purple|violet|indigo|fuchsia)-\d{2,3}/;
const AI_GRADIENT_TO =
  /(?<![\w-])(?:[\w-]+:)*(?:via|to)-(?:pink|fuchsia|purple|violet|blue|indigo|cyan)-\d{2,3}/;
const AI_GRADIENT_CSS =
  /gradient\([^)]*#(?:8b5cf6|7c3aed|6d28d9|a855f7|9333ea|6366f1|4f46e5|d946ef|c026d3)/i;

/** Text clipped out of its background: the way to fill letters with a gradient. */
const TEXT_CLIP =
  /(?<![\w-])(?:[\w-]+:)*bg-clip-text(?![\w-])|(?:-webkit-)?background-clip\s*:\s*text\b|(?:Webkit)?[Bb]ackgroundClip\s*:\s*['"`]text/;
const GRADIENT =
  /gradient\(|(?<![\w-])(?:[\w-]+:)*(?:bg-(?:gradient-to|linear|radial|conic)\b|from-\[?[\w(])/;
/** The gradient and the clip are often a few lines apart in one rule. */
const GRADIENT_REACH = 4;

/** Faces every model reaches for. Fine as a fallback; not as the first family. */
export const DEFAULT_FONTS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Arial',
  'Helvetica',
  'Poppins',
  'Montserrat',
  'Space Grotesk',
  'Playfair Display',
  'Geist',
  'Plus Jakarta Sans',
  'system-ui',
];
const FONT_SLUGS = [
  ...DEFAULT_FONTS.map((f) => f.toLowerCase().replace(/\s+/g, '-')),
  'geist-sans', // Geist's static Fontsource package
].join('|');
const FONT_IMPORT = new RegExp(`@fontsource(?:-variable)?/(${FONT_SLUGS})['"/]`);
const FONT_DECL = /(?:font-family|fontFamily)\s*:\s*['"`]?\s*([^,;'"`}\n]+|'[^']+'|"[^"]+")/g;
const FONT_ARBITRARY = /font-\[['"]?([^\],'"]+)/g;
const GOOGLE_FONTS = /fonts\.(?:googleapis|gstatic)\.com/;

/** An all-caps, letter-spaced label: fine once; a tic when it sits above every heading. */
const EYEBROW =
  /(?<![\w-])uppercase(?![\w-])[^"'`\n]*(?<![\w-])tracking-|(?<![\w-])tracking-[^"'`\s]+[^"'`\n]*(?<![\w-])uppercase(?![\w-])/;

/** Pictographs used as icons (lucide-react is in the stack). */
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F2FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

/** Placeholder copy that must never ship. */
const PLACEHOLDER_COPY =
  /\blorem ipsum\b|\byour (?:tagline|headline|company name) here\b|\bfeature (?:one|two|three|[123])\b/i;

/** Launch-copy clichés, English and Spanish. Say what the product does instead. */
export const SLOP_PHRASES = [
  'unlock the power',
  'harness the power',
  'supercharge',
  'revolutioniz',
  'game-chang',
  'next level',
  'next-level',
  'cutting-edge',
  'seamless',
  'effortless',
  'elevate your',
  'empower',
  'streamline your',
  'in today’s fast-paced',
  "in today's fast-paced",
  'look no further',
  'al siguiente nivel',
  'revoluciona',
  'desbloquea el poder',
  'potencia tu',
  'sin esfuerzo',
  'de manera sencilla y rápida',
];
const SLOP_COPY = new RegExp(
  SLOP_PHRASES.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'),
  'i',
);

export const RULES = {
  'raw-color': {
    severity: 'error',
    why: 'A colour literal in a component bypasses the tokens: the design DNA cannot reach it and dark mode breaks.',
    fix: 'Use a token utility (bg-primary, text-muted-foreground, border-border…) or add a token to global.css.',
  },
  'palette-color': {
    severity: 'warn',
    why: "Tailwind's stock palette (bg-blue-500, text-slate-600…) is the same in every project and ignores the DNA.",
    fix: 'Use a token utility; status colours have tokens too (success, warning, destructive).',
  },
  'ai-gradient': {
    severity: 'warn',
    why: 'Purple-to-pink/blue gradients are the single most recognisable AI default.',
    fix: "Use the project's own colours (DESIGN.md), or no gradient: flat fills read as more deliberate.",
  },
  'gradient-text': {
    severity: 'warn',
    why: 'Gradient-filled headings are a generated-site tell, and no single contrast ratio holds across the letters.',
    fix: 'Colour the text with one token (text-foreground, text-primary); let size and weight carry the emphasis.',
  },
  'default-font': {
    severity: 'warn',
    why: 'Inter, Roboto, Arial, Poppins, Space Grotesk… as the main face is what every generated site looks like.',
    fix: 'Use the font-display / font-sans tokens; change the pairing with npm run design:dna.',
  },
  'remote-font': {
    severity: 'error',
    why: 'Fonts load self-hosted (Fontsource): a Google Fonts request leaks every visitor and slows first paint.',
    fix: 'npm i @fontsource-variable/<family> and import it in the layout.',
  },
  'eyebrow-everywhere': {
    severity: 'warn',
    why: 'An all-caps tracked label above every heading is a template tic, not hierarchy.',
    fix: 'Keep at most one or two per page; let size, weight and space make the hierarchy.',
  },
  'glass-contrast': {
    severity: 'warn',
    why: 'A blurred surface under about 70% opacity cannot keep text at 4.5:1 over whatever scrolls behind it (bg-white/10 measures 1:1 over white).',
    fix: 'Use the .glass class (opacity computed by the design DNA, solid fallbacks), or a solid surface.',
  },
  'glass-everywhere': {
    severity: 'warn',
    why: 'Glass belongs to the chrome layer (header, menus, dialogs); blur on content cards is a generated-site tell and costs GPU on every scroll.',
    fix: 'Keep one or two .glass surfaces per screen, on chrome; content sits on solid surfaces.',
  },
  'emoji-icon': {
    severity: 'warn',
    why: 'Emoji as icons render differently on every OS and read as a placeholder.',
    fix: 'Use lucide-react icons (aria-hidden when decorative), or drop the icon.',
  },
  'placeholder-copy': {
    severity: 'error',
    why: 'Placeholder text must never ship.',
    fix: "Write the real copy; DESIGN.md's Voice section says how the product talks.",
  },
  'slop-copy': {
    severity: 'warn',
    why: 'Launch-copy clichés ("unlock the power", "seamless", "al siguiente nivel") say nothing about the product.',
    fix: 'Say what it does, for whom, with a concrete noun and a number where there is one.',
  },
  'outline-none': {
    severity: 'error',
    why: "Tailwind v4's outline-none removes the outline outright; in forced-colours mode (Windows High Contrast) the box-shadow focus ring disappears with it.",
    fix: 'Use outline-hidden: it hides the outline but keeps a transparent one that forced colours paint.',
  },
  'transition-all': {
    severity: 'error',
    why: '`transition: all` animates every property that changes, layout included: janky, and it animates things nobody meant to move (MOTION-5).',
    fix: 'Name the properties: transition-colors, transition-opacity, transition-transform, or transition-[transform,opacity].',
  },
  'ease-in': {
    severity: 'warn',
    why: 'ease-in starts slow, so UI feels late to respond; entering and exiting UI eases out (MOTION-2).',
    fix: 'Use ease-out to enter or leave, ease-in-out to move on screen, linear only for constant motion.',
  },
  'scale-from-zero': {
    severity: 'warn',
    why: 'Nothing real appears from nothing: growing from scale(0) reads as a pop (MOTION-7).',
    fix: 'Start at scale(0.95) with opacity 0, from the trigger (Base UI sets --transform-origin).',
  },
  'long-transition': {
    severity: 'warn',
    why: 'Interface transitions over 400ms make the product feel slow; only dialogs, drawers, sheets and toasts get longer (MOTION-2).',
    fix: "Use the DNA's role tokens (--duration-press, --duration-menu, --duration-dialog) or 100-300ms.",
  },
  'layout-transition': {
    severity: 'warn',
    why: 'Animating width, height, top, left, margin or padding re-lays out the page every frame (MOTION-5).',
    fix: 'Animate transform and opacity instead; keep size animations to components that cannot avoid them, with a reason.',
  },
  'raw-duration': {
    severity: 'warn',
    why: "A number of milliseconds escapes the design DNA: the motion axis cannot reach it, and it drifts from the project's roles (MOTION-2).",
    fix: 'Use a role token: duration-(--duration-press), -(--duration-menu), -(--duration-dialog), -(--duration-exit), or the M3 names -(--duration-short|medium|long).',
  },
  'raw-easing': {
    severity: 'warn',
    why: "A hand-written curve escapes the design DNA's easing roles (MOTION-2).",
    fix: 'Use ease-out, ease-in-out, ease-drawer or ease-(--ease-enter); define a new curve once, as a custom property.',
  },
  'transform-transition': {
    severity: 'warn',
    why: "Tailwind v4's scale-*, translate-* and rotate-* set the scale, translate and rotate properties, not transform, so transition-[transform] leaves them unanimated.",
    fix: 'List the property the class sets: transition-[opacity,scale], transition-[translate], or transition-transform (it covers all four).',
  },
  'ungated-hover-motion': {
    severity: 'warn',
    why: 'A touch screen fires :hover on tap and leaves it stuck, so a hover that moves things jumps on phones (MOTION-9).',
    fix: 'Wrap the rule in @media (hover: hover) and (pointer: fine), or use Tailwind hover: (v4 gates it already).',
  },
  'arrow-buttons': {
    severity: 'taste',
    why: 'An arrow on every button and link is a template tic (shared AI-slop lists, 2026).',
    fix: 'Keep arrows where they mean "goes somewhere else"; let the label carry the action.',
  },
  'dot-separators': {
    severity: 'taste',
    why: 'Strings of words joined by middle dots ("Fast · Private · Open") read as filler.',
    fix: 'Write one sentence, or use a real list.',
  },
  'sparkle-icon': {
    severity: 'taste',
    why: 'The sparkle icon has become the generic badge for "AI".',
    fix: 'Name what the feature does; use an icon from its own world, or none.',
  },
  'taste-words': {
    severity: 'taste',
    why: '"Real" and "quiet" in page copy are words generated copy leans on (shared AI-slop lists, 2026).',
    fix: 'Say the concrete thing: real what, quiet how.',
  },
  'numbered-sections': {
    severity: 'taste',
    why: '"01", "02", "03" labels on sections are chrome, not content.',
    fix: 'Number only what is a sequence the reader follows.',
  },
  'pulse-dot': {
    severity: 'taste',
    why: 'A small pulsing dot ("live", "online") is a stock status ornament.',
    fix: 'Show status in text; animate only a state that changes.',
  },
  'accent-border': {
    severity: 'taste',
    why: 'A coloured left border on cards is a generated-site tell.',
    fix: 'Group with space or a heading; keep a rule for quotations and alerts.',
  },
  'made-up-stats': {
    severity: 'taste',
    why: 'Round numbers like "10x", "99.9%" or "10,000+" in copy read as invented unless sourced.',
    fix: 'Use a measured number with its source, or no number.',
  },
  'scroll-reveal': {
    severity: 'taste',
    why: 'Sections that fade in on scroll delay content and repeat on every page.',
    fix: 'Show content at once; keep one orchestrated moment (MOTION-3).',
  },
};

/** Tailwind v4 `outline-none` (with any variant): no outline left for forced colours. */
const OUTLINE_NONE = /(?<![\w-])(?:[\w-]+:|[\w-]+-\[[^\]]*\]:)*outline-none(?![\w-])/;

/** Motion (MOTION-2, MOTION-5, MOTION-7). */
const TRANSITION_ALL = /(?<![\w-])(?:[\w-]+:)*transition-all(?![\w-])|transition(?:-property)?\s*:\s*all\b/;
const EASE_IN = /(?<![\w-])(?:[\w-]+:)*ease-in(?![\w-])|(?:transition|animation)(?:-timing-function)?\s*:[^;]*\bease-in\b(?!-)|cubic-bezier\(\s*0?\.42?\s*,\s*0\s*,\s*1\s*,\s*1\s*\)/;
const SCALE_ZERO = /(?<![\w-])(?:[\w-]+:)*scale-0(?![\w.-])|scale\(\s*0\s*\)/;
const TW_DURATION = /(?<![\w-])(?:[\w-]+:)*duration-(\d{3,4})(?![\w-])/g;
const CSS_TRANSITION_TIME = /transition(?:-duration)?\s*:[^;]*?(\d*\.?\d+)(ms|s)\b/g;
const LAYOUT_TRANSITION =
  /transition-\[[^\]]*(?:width|height|top|left|right|bottom|margin|padding|inset)[^\]]*\]|transition(?:-property)?\s*:[^;]*\b(?:width|height|top|left|right|bottom|margin|padding|inset)\b/;
/** Long motion belongs to these surfaces only. */
const LONG_OK = /(?:dialog|drawer|sheet|toast|alert)/i;
const LONG_MS = 400;
const RAW_DURATION = /(?<![\w-])(?:[\w-]+:)*duration-\d{2,4}(?![\w-])/;
// A curve written in place, not where a custom property is defined.
const RAW_EASING = /ease-\[cubic-bezier|(?<!--[\w-]+:\s*)cubic-bezier\(/;
const TRANSFORM_LIST = /transition-\[([^\]]*\btransform\b[^\]]*)\]/;
const V4_TRANSFORM = /(?<![\w-])(?:[\w-]+:)*-?(?:scale|translate|rotate)-(?:[xyz]-)?[\w./[\]-]+/;

/** Opinion rules: counted per file where one use is fine and a habit is the tell. */
const TASTE_LIMIT = 3;
/** An arrow that ends a label (`Open →</a>`), an arrow icon, or an arrow alone on a line; flow notation in prose ("a → b") is not a button. */
const ARROW = /(?:→|&rarr;)\s*<\/(?:a|button|span)>|<Arrow(?:Right|UpRight)\b|^\s*(?:→|&rarr;)\s*$/;
const DOT_SEPARATOR = /\s·\s/;
const SPARKLE = /<Sparkles?\b|\bSparkles?Icon\b/;
/** Visible text between tags: `>…<` on one line, not a comparison (`=>`, `x > 1 && y < 2`). */
const TEXT_NODE = /(?<![=\-\s])>([^<>{}=;()&|]*[A-Za-zÁÉÍÓÚáéíóúñÑ][^<>{}=;()&|]*)</g;
/** A line of copy on its own between tags (how Prettier wraps long text). */
const BARE_TEXT = /^\s*([A-Za-zÁÉÍÓÚáéíóúñÑ¿¡][^<>{}=;()`]*)$/;
const TASTE_WORDS = /\b(?:real|quiet|silencios[oa]s?|de verdad)\b(?!-)/i;
const NUMBER_LABEL = /(?<!<(?:option|td|th)[^>]*)>\s*0[1-9]\s*</;
const PULSE_DOT =
  /(?<![\w-])animate-(?:ping|pulse)(?![\w-])[^"'`]*(?<![\w-])rounded-full|(?<![\w-])rounded-full[^"'`]*(?<![\w-])animate-(?:ping|pulse)(?![\w-])/;
const SMALL = /(?<![\w-])(?:size|h|w)-(?:1|1\.5|2|2\.5|3)(?![\w.-])/;
/** A thick start border in a brand colour (status colours are for alerts, which keep theirs). */
const ACCENT_WIDTH = /(?<![\w-])border-[ls]-(?:2|4|8|\[\d+px\])(?![\w-])/;
const ACCENT_COLOR =
  /(?<![\w-])border-(?:[ls]-)?(?:primary|brand(?:-\d)?|accent|highlight)(?![\w-])/;
const QUOTE_OR_ALERT = /<blockquote\b|role=["']alert["']|(?<![\w-])alert(?![\w-])/;
/** Marketing-shaped round numbers: "10x faster", "99.9% uptime", "10,000+ teams". */
const MADE_UP_STAT =
  /\b\d{1,3}(?:\.\d+)?x\s+(?:faster|better|more|cheaper|quicker|easier|productiv\w*|más)\b|\b99(?:\.\d+)?%\s+(?:uptime|accura\w+|satisf\w+|of\b)|\b\d{1,3}(?:,\d{3})+\+\s+(?:users|teams|customers|developers|companies|businesses|clientes|equipos|usuarios|empresas)\b|\b\d+k\+\s+(?:users|teams|customers|developers|companies|clientes|equipos|usuarios)\b/i;
const SCROLL_REVEAL = /\bwhileInView\b|\bdata-aos\b|\banimate-on-scroll\b|\breveal-on-scroll\b/;

const EYEBROW_LIMIT = 3;
/** Backdrop blur, as a Tailwind class or a declaration. */
const BLUR =
  /(?<![\w-])(?:[\w-]+:)*backdrop-blur(?:-[\w[\].]+)?(?![\w-])|backdrop-filter\s*:\s*[^;]*blur/;
/** A background with an opacity modifier: `bg-white/10`, `bg-background/[0.4]`. */
const TRANSLUCENT_BG =
  /(?<![\w-])(?:[\w-]+:)*bg-[\w-]+\/(?:\[(0?\.\d+|\d+%)\]|(\d{1,3}))(?![\w-])/g;
/** Below this opacity a blurred surface cannot hold text at 4.5:1 over any backdrop (glass research, 2026-12). */
const GLASS_MIN_OPACITY = 70;
const GLASS_LIMIT = 2;

function ignored(lines, i, rule) {
  const here = (line) =>
    line && new RegExp(`design-slop-ignore(?!-file)\\s+(?:[\\w-]+,\\s*)*${rule}\\b`).test(line);
  return here(lines[i]) || here(lines[i - 1]);
}

/** Findings for one file: `{ file, line, rule, severity, message, match }`. */
export function scanSource(file, text) {
  const findings = [];
  const lines = text.split('\n');
  const fileIgnores = new Set(
    [...text.matchAll(/design-slop-ignore-file\s+([\w-]+(?:\s*,\s*[\w-]+)*)/g)].flatMap((m) =>
      m[1].split(/\s*,\s*/),
    ),
  );
  const add = (rule, i, match) => {
    if (fileIgnores.has(rule) || ignored(lines, i, rule)) return;
    findings.push({
      file,
      line: i + 1,
      rule,
      severity: RULES[rule].severity,
      message: RULES[rule].why,
      match: match.trim().slice(0, 80),
    });
  };
  const isCode = CODE.test(file);
  const isStyle = STYLE.test(file);
  const isCopy = COPY.test(file);
  const eyebrows = [];
  const blurs = [];
  const counts = { 'arrow-buttons': [], 'dot-separators': [], 'numbered-sections': [] };
  const isComment = (line) => /^\s*(?:\/\/|\*|\/\*|\{\/\*|<!--)/.test(line);
  // Lines that are not markup a visitor sees: an .astro frontmatter, and the
  // inside of block comments (the per-line check above misses their middle).
  const hidden = new Array(lines.length).fill(false);
  let inFront = /\.astro$/.test(file) && lines[0]?.trim() === '---';
  let inBlock = null;
  lines.forEach((line, i) => {
    if (inFront) {
      hidden[i] = true;
      if (i > 0 && line.trim() === '---') inFront = false;
      return;
    }
    if (inBlock) {
      hidden[i] = true;
      if (line.includes(inBlock)) inBlock = null;
      return;
    }
    const open = line.match(/<!--|\/\*/);
    if (open) {
      const close = open[0] === '<!--' ? '-->' : '*/';
      if (!line.slice(open.index + open[0].length).includes(close)) inBlock = close;
    }
  });
  const isMarkup = /\.(astro|tsx|jsx|html|vue|svelte)$/.test(file);

  let clipped = -Infinity;
  lines.forEach((line, i) => {
    if ((isCode || isStyle) && !isComment(line) && !hidden[i]) {
      const clip = line.match(TEXT_CLIP);
      if (clip) {
        const near = lines.slice(Math.max(0, i - GRADIENT_REACH), i + GRADIENT_REACH + 1);
        // One finding for a prefixed and an unprefixed declaration side by side.
        if (i - clipped > 1 && GRADIENT.test(near.join('\n'))) add('gradient-text', i, clip[0]);
        clipped = i;
      }
      const all = line.match(TRANSITION_ALL);
      if (all) add('transition-all', i, all[0]);
      const easeIn = line.match(EASE_IN);
      if (easeIn) add('ease-in', i, easeIn[0]);
      const zero = line.match(SCALE_ZERO);
      if (zero) add('scale-from-zero', i, zero[0]);
      if (!LONG_OK.test(file)) {
        for (const m of line.matchAll(TW_DURATION))
          if (Number(m[1]) > LONG_MS) add('long-transition', i, m[0]);
        for (const m of line.matchAll(CSS_TRANSITION_TIME)) {
          const ms = Number(m[1]) * (m[2] === 's' ? 1000 : 1);
          if (ms > LONG_MS) add('long-transition', i, m[0]);
        }
      }
      const rawDuration = line.match(RAW_DURATION);
      if (rawDuration) add('raw-duration', i, rawDuration[0]);
      if (RAW_EASING.test(line) && !/^\s*--[\w-]+\s*:/.test(line)) add('raw-easing', i, line.trim());
      const list = line.match(TRANSFORM_LIST);
      if (list && isCode && !/\b(?:scale|translate|rotate)\b/.test(list[1])) {
        const near = lines.slice(Math.max(0, i - 3), i + 4).join(' ');
        if (V4_TRANSFORM.test(near)) add('transform-transition', i, list[0]);
      }
      const layout = line.match(LAYOUT_TRANSITION);
      if (layout) add('layout-transition', i, layout[0]);
    }
    if (isCode) {
      for (const m of line.matchAll(ARBITRARY_COLOR)) add('raw-color', i, m[0]);
      for (const m of line.matchAll(STYLE_COLOR)) add('raw-color', i, m[0]);
      for (const m of line.matchAll(PALETTE_CLASS)) add('palette-color', i, m[0]);
      if (AI_GRADIENT_FROM.test(line) && AI_GRADIENT_TO.test(line)) add('ai-gradient', i, line);
      if (EYEBROW.test(line)) eyebrows.push(i);
      if (BLUR.test(line)) {
        blurs.push(i);
        // The class list may wrap: look at the neighbouring lines too.
        const near = [lines[i - 1], line, lines[i + 1]].filter(Boolean).join(' ');
        for (const m of near.matchAll(TRANSLUCENT_BG)) {
          // The resting surface carries the text; hover and focus tints are transient.
          if (/(?:^|:)(?:hover|focus|focus-visible|active|group-hover):/.test(m[0])) continue;
          const pct =
            m[2] !== undefined ? Number(m[2]) : parseFloat(m[1]) * (m[1].endsWith('%') ? 1 : 100);
          if (pct < GLASS_MIN_OPACITY) add('glass-contrast', i, m[0]);
        }
      }
      const outline = line.match(OUTLINE_NONE);
      if (outline && !isComment(line)) add('outline-none', i, outline[0]);
      const emoji = line.match(EMOJI);
      if (emoji && !/^\s*(?:\/\/|\*|\/\*|\{\/\*|<!--)/.test(line)) add('emoji-icon', i, emoji[0]);
      for (const m of line.matchAll(FONT_ARBITRARY)) {
        if (isDefaultFont(m[1])) add('default-font', i, m[0]);
      }
      if (!isComment(line) && !hidden[i]) {
        if (ARROW.test(line)) counts['arrow-buttons'].push(i);
        if (NUMBER_LABEL.test(line)) counts['numbered-sections'].push(i);
        const sparkle = line.match(SPARKLE);
        if (sparkle) add('sparkle-icon', i, sparkle[0]);
        // Skeleton placeholders pulse too: they sit on the muted fill.
        if (
          PULSE_DOT.test(line) &&
          SMALL.test(line) &&
          !/(?<![\w-])bg-muted(?![\w-])|skeleton/i.test(line)
        )
          add('pulse-dot', i, line);
        if (ACCENT_WIDTH.test(line) && ACCENT_COLOR.test(line) && !QUOTE_OR_ALERT.test(line))
          add('accent-border', i, line);
        const reveal = line.match(SCROLL_REVEAL);
        if (reveal) add('scroll-reveal', i, reveal[0]);
        const texts = [...line.matchAll(TEXT_NODE)].map((m) => m[1]);
        // Copy Prettier moved onto its own line, between an opening tag and a closing one.
        const prev = lines
          .slice(0, i)
          .reverse()
          .find((l) => l.trim());
        const bare = isMarkup && line.match(BARE_TEXT);
        if (bare && prev && /<[a-zA-Z][^>]*>\s*$/.test(prev) && /\s/.test(bare[1].trim()))
          texts.push(bare[1]);
        let dots = false;
        for (const text of texts) {
          if (DOT_SEPARATOR.test(text)) dots = true;
          const word = text.match(TASTE_WORDS);
          if (word) add('taste-words', i, word[0]);
          const stat = text.match(MADE_UP_STAT);
          if (stat) add('made-up-stats', i, stat[0]);
        }
        if (dots) counts['dot-separators'].push(i);
      }
    }
    if (isCode || isStyle) {
      if (AI_GRADIENT_CSS.test(line)) add('ai-gradient', i, line);
      for (const m of line.matchAll(FONT_DECL)) {
        if (isDefaultFont(m[1])) add('default-font', i, m[0]);
      }
      if (GOOGLE_FONTS.test(line)) add('remote-font', i, line);
    }
    if (FONT_IMPORT.test(line) && /\.(astro|tsx|jsx|ts|js|mjs|css)$/.test(file))
      add('default-font', i, line);
    if (isCopy) {
      const placeholder = line.match(PLACEHOLDER_COPY);
      if (placeholder) add('placeholder-copy', i, placeholder[0]);
      const slop = line.match(SLOP_COPY);
      if (slop) add('slop-copy', i, slop[0]);
    }
  });

  // Raw CSS :hover rules that move things, outside an @media (hover: hover) block.
  if (isStyle || /\.astro$/.test(file)) {
    const stack = [];
    let rule = null;
    lines.forEach((line, i) => {
      if (isComment(line)) return;
      for (const ch of line.matchAll(/[{}]/g)) {
        if (ch[0] === '{') {
          const head = line.slice(0, ch.index);
          stack.push(/@media[^{]*hover\s*:\s*hover/.test(head) ? 'hover' : 'block');
          if (/:hover\b/.test(head) && !stack.includes('hover')) rule = i;
        } else {
          stack.pop();
          if (rule !== null && !stack.length) rule = null;
        }
      }
      if (rule !== null && /\b(?:transform|translate|scale|rotate)\s*:/.test(line))
        add('ungated-hover-motion', i, line.trim());
      if (rule !== null && /}/.test(line)) rule = null;
    });
  }

  const glassy = blurs.filter((i) => !ignored(lines, i, 'glass-everywhere'));
  if (glassy.length > GLASS_LIMIT && !fileIgnores.has('glass-everywhere')) {
    findings.push({
      file,
      line: glassy[0] + 1,
      rule: 'glass-everywhere',
      severity: RULES['glass-everywhere'].severity,
      message: `${glassy.length} blurred surfaces in one file (lines ${glassy.map((i) => i + 1).join(', ')}). ${RULES['glass-everywhere'].why}`,
      match: lines[glassy[0]].trim().slice(0, 80),
    });
  }

  for (const [rule, at] of Object.entries(counts)) {
    const hits = [...new Set(at)].filter((i) => !ignored(lines, i, rule));
    if (hits.length >= TASTE_LIMIT && !fileIgnores.has(rule)) {
      findings.push({
        file,
        line: hits[0] + 1,
        rule,
        severity: RULES[rule].severity,
        message: `${hits.length} in one file (lines ${hits.map((i) => i + 1).join(', ')}). ${RULES[rule].why}`,
        match: lines[hits[0]].trim().slice(0, 80),
      });
    }
  }

  const counted = eyebrows.filter((i) => !ignored(lines, i, 'eyebrow-everywhere'));
  if (counted.length > EYEBROW_LIMIT && !fileIgnores.has('eyebrow-everywhere')) {
    findings.push({
      file,
      line: counted[0] + 1,
      rule: 'eyebrow-everywhere',
      severity: RULES['eyebrow-everywhere'].severity,
      message: `${counted.length} all-caps tracked labels in one file (lines ${counted.map((i) => i + 1).join(', ')}). ${RULES['eyebrow-everywhere'].why}`,
      match: lines[counted[0]].trim().slice(0, 80),
    });
  }
  return findings;
}

/** True when the first family of a font declaration is a default face. */
function isDefaultFont(decl) {
  const first = decl
    .split(',')[0]
    .replace(/^[\s'"`]+|[\s'"`]+$/g, '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/ variable$/, ''); // Fontsource names a variable face "Geist Variable"
  if (!first || first.startsWith('var(') || first.startsWith('theme(')) return false;
  return DEFAULT_FONTS.some((f) => f.toLowerCase() === first);
}

/** Totals by rule and severity. */
export function summarize(findings) {
  const byRule = {};
  for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  return {
    errors: findings.filter((f) => f.severity === 'error').length,
    warnings: findings.filter((f) => f.severity === 'warn').length,
    taste: findings.filter((f) => f.severity === 'taste').length,
    byRule,
  };
}

/** design/slop.json must be { off?: string[], warn?: string[] } and nothing else. */
export function validateConfig(config) {
  if (config === null || typeof config !== 'object' || Array.isArray(config))
    throw new Error('design-slop: the config must be an object like { "off": [], "warn": [] }');
  for (const key of Object.keys(config)) {
    if (key !== 'off' && key !== 'warn')
      throw new Error(`design-slop: unknown key "${key}" in the config (use "off" and "warn")`);
    const list = config[key];
    if (!Array.isArray(list) || list.some((r) => typeof r !== 'string'))
      throw new Error(`design-slop: "${key}" must be an array of rule names`);
  }
}

/**
 * A project's own view of the taste rules (design/slop.json): `off` drops a
 * rule's findings, `warn` raises a taste rule to a warning. Only taste rules
 * can be changed: measurable rules keep their level.
 */
export function applyConfig(findings, config = {}) {
  validateConfig(config);
  const off = new Set(config.off ?? []);
  const warn = new Set(config.warn ?? []);
  for (const rule of [...off, ...warn]) {
    if (!RULES[rule]) throw new Error(`design-slop: unknown rule "${rule}" in the config`);
    if (RULES[rule].severity !== 'taste')
      throw new Error(`design-slop: "${rule}" is measurable; only taste rules can be changed`);
    if (off.has(rule) && warn.has(rule))
      throw new Error(`design-slop: "${rule}" is both off and warn in the config`);
  }
  return findings
    .filter((f) => !off.has(f.rule))
    .map((f) => (warn.has(f.rule) ? { ...f, severity: 'warn' } : f));
}

/** A terminal report: one line per finding, grouped by file, then the fix per rule. */
export function formatSlopReport(findings) {
  if (!findings.length) return 'design-slop: no findings.';
  const out = [];
  let file = null;
  for (const f of [...findings].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)) {
    if (f.file !== file) {
      file = f.file;
      out.push('', file);
    }
    out.push(
      `  ${String(f.line).padStart(4)}  ${f.severity.padEnd(5)}  ${f.rule.padEnd(18)} ${f.match}`,
    );
  }
  const { errors, warnings, taste, byRule } = summarize(findings);
  out.push(
    '',
    `design-slop: ${errors} error(s), ${warnings} warning(s)${taste ? `, ${taste} taste suggestion(s) (opinion; never fail the run)` : ''}.`,
  );
  for (const rule of Object.keys(byRule)) out.push(`  ${rule}: ${RULES[rule].fix}`);
  return out.join('\n').trimStart();
}
