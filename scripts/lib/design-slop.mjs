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
 * Silence a finding where it is deliberate, with the reason:
 *   <!-- design-slop-ignore raw-color: GitHub's code theme -->   (this or the next line)
 *   /* design-slop-ignore-file palette-color: status colours *\/   (whole file)
 */

export const SEVERITY = { error: 'error', warn: 'warn' };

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
  'system-ui',
];
const FONT_SLUGS = DEFAULT_FONTS.map((f) => f.toLowerCase().replace(/\s+/g, '-')).join('|');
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
};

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

  lines.forEach((line, i) => {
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
      const emoji = line.match(EMOJI);
      if (emoji && !/^\s*(?:\/\/|\*|\/\*|\{\/\*|<!--)/.test(line)) add('emoji-icon', i, emoji[0]);
      for (const m of line.matchAll(FONT_ARBITRARY)) {
        if (isDefaultFont(m[1])) add('default-font', i, m[0]);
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
    .toLowerCase();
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
    byRule,
  };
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
      `  ${String(f.line).padStart(4)}  ${f.severity === 'error' ? 'error' : 'warn '}  ${f.rule.padEnd(18)} ${f.match}`,
    );
  }
  const { errors, warnings, byRule } = summarize(findings);
  out.push('', `design-slop: ${errors} error(s), ${warnings} warning(s).`);
  for (const rule of Object.keys(byRule)) out.push(`  ${rule}: ${RULES[rule].fix}`);
  return out.join('\n').trimStart();
}
