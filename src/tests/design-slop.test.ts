import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  applyConfig,
  formatSlopReport,
  RULES,
  scanSource,
  summarize,
} from '../../scripts/lib/design-slop.mjs';
import { listFiles, parseArgs, readConfig, scanPaths } from '../../scripts/design-slop.mjs';

/**
 * The source-level slop scanner: colours outside the tokens (a design DNA
 * cannot reach them) and the looks every generated site shares. Each rule is
 * pinned on a minimal snippet, plus the ignore comments and the guarantee
 * that what create-inceptor-app copies into a project starts clean.
 */
const rules = (file: string, text: string) =>
  scanSource(file, text).map((f) => `${f.severity}:${f.rule}`);

describe('design-slop rules', () => {
  it('colour literals in components are errors; tokens are fine', () => {
    expect(rules('a.tsx', '<div className="bg-[#0d1117] p-4" />')).toEqual(['error:raw-color']);
    expect(rules('a.tsx', '<div className="text-[oklch(0.7_0.1_20)]" />')).toEqual([
      'error:raw-color',
    ]);
    expect(rules('a.astro', '<p style="color: #333">x</p>')).toEqual(['error:raw-color']);
    expect(rules('a.tsx', "<p style={{ backgroundColor: 'rgb(0 0 0)' }} />")).toEqual([
      'error:raw-color',
    ]);
    expect(
      rules('a.tsx', '<div className="bg-primary text-primary-foreground border-border" />'),
    ).toEqual([]);
    // A ternary that ends in a hex default is not a style property.
    expect(rules('a.tsx', "value={ok ? color : '#000000'}")).toEqual([]);
    // Stylesheets are where tokens live.
    expect(rules('global.css', '--primary: #10b981;')).toEqual([]);
  });

  it("Tailwind's stock palette is a warning, with variants and opacity", () => {
    expect(rules('a.tsx', '<b className="dark:hover:bg-gray-700 text-emerald-600/80" />')).toEqual([
      'warn:palette-color',
      'warn:palette-color',
    ]);
    expect(rules('a.tsx', '<b className="bg-success/10 text-warning" />')).toEqual([]);
  });

  it('purple-to-pink gradients are flagged, in classes and in CSS', () => {
    expect(
      rules('a.tsx', '<div className="bg-gradient-to-r from-purple-500 to-pink-500" />'),
    ).toContain('warn:ai-gradient');
    expect(rules('a.css', 'background: linear-gradient(90deg, #8b5cf6, #ec4899);')).toEqual([
      'warn:ai-gradient',
    ]);
    expect(rules('a.tsx', '<div className="from-primary to-brand-2" />')).toEqual([]);
  });

  it('a default face as the first family is flagged; as a fallback it is not', () => {
    expect(rules('a.css', 'body { font-family: Inter, sans-serif; }')).toEqual([
      'warn:default-font',
    ]);
    expect(rules('a.tsx', '<p className="font-[\'Space_Grotesk\']" />')).toEqual([
      'warn:default-font',
    ]);
    expect(rules('Layout.astro', "import '@fontsource-variable/inter';")).toEqual([
      'warn:default-font',
    ]);
    expect(rules('a.css', "font-family: 'Fraunces Variable', Georgia, Arial, serif;")).toEqual([]);
    expect(rules('a.css', 'font-family: var(--font-sans);')).toEqual([]);
  });

  it('a Google Fonts request is an error (fonts are self-hosted)', () => {
    expect(
      rules(
        'a.astro',
        '<link href="https://fonts.googleapis.com/css2?family=Lora" rel="stylesheet">',
      ),
    ).toEqual(['error:remote-font']);
  });

  it('all-caps tracked labels: three per file are fine, the fourth is a tic', () => {
    const label = '<p class="text-xs uppercase tracking-widest">Label</p>';
    expect(rules('a.astro', Array(3).fill(label).join('\n'))).toEqual([]);
    expect(rules('a.astro', Array(4).fill(label).join('\n'))).toEqual(['warn:eyebrow-everywhere']);
  });

  it('translucent blurred surfaces under 70% and glass on many surfaces are flagged', () => {
    expect(rules('a.tsx', '<div className="bg-white/10 backdrop-blur-md" />')).toEqual([
      'warn:glass-contrast',
    ]);
    expect(
      rules('a.tsx', '<div className="bg-background/80 backdrop-blur-md hover:bg-accent/50" />'),
    ).toEqual([]);
    expect(rules('a.astro', '<header class="glass sticky top-0"></header>')).toEqual([]);
    const card = '<div class="bg-card backdrop-blur-sm">x</div>';
    expect(rules('a.astro', Array(2).fill(card).join('\n'))).toEqual([]);
    expect(rules('a.astro', Array(3).fill(card).join('\n'))).toEqual(['warn:glass-everywhere']);
  });

  it("Tailwind v4's outline-none is an error (forced colours lose the focus ring); outline-hidden is fine", () => {
    expect(
      rules('a.tsx', '<button className="focus-visible:outline-none focus-visible:ring-2" />'),
    ).toEqual(['error:outline-none']);
    expect(rules('a.tsx', '<div className="has-[:focus-visible]:outline-none" />')).toEqual([
      'error:outline-none',
    ]);
    expect(
      rules('a.tsx', '<button className="focus-visible:outline-hidden focus-visible:ring-2" />'),
    ).toEqual([]);
  });

  it('emoji used as icons are flagged outside comments', () => {
    expect(rules('a.tsx', '<span>🚀 Launch</span>')).toEqual(['warn:emoji-icon']);
    expect(rules('a.tsx', '// 🚀 a comment')).toEqual([]);
  });

  it('emoji inside a JSX or HTML comment is not an icon', () => {
    expect(rules('a.astro', '{/* the ✅/🔵 legend */}')).toEqual([]);
    expect(rules('a.astro', '<!-- ✅ done -->')).toEqual([]);
  });

  it('placeholder copy is an error; launch clichés are warnings, in English and Spanish', () => {
    expect(rules('a.md', 'Lorem ipsum dolor sit amet')).toEqual(['error:placeholder-copy']);
    expect(rules('a.astro', '<h1>Unlock the power of your data</h1>')).toEqual(['warn:slop-copy']);
    expect(rules('a.astro', '<h1>Lleva tu negocio al siguiente nivel</h1>')).toEqual([
      'warn:slop-copy',
    ]);
    expect(rules('a.astro', '<h1>Pay your team in 40 countries, on the same day</h1>')).toEqual([]);
  });

  it('ignore comments silence one rule on a line, or one rule in a file', () => {
    expect(
      rules(
        'a.astro',
        '<!-- design-slop-ignore raw-color: matches Shiki -->\n<div class="bg-[#0d1117]"></div>',
      ),
    ).toEqual([]);
    expect(
      rules(
        'a.astro',
        '<!-- design-slop-ignore palette-color: x -->\n<div class="bg-[#0d1117]"></div>',
      ),
    ).toEqual(['error:raw-color']);
    expect(
      rules(
        'a.tsx',
        '/* design-slop-ignore-file palette-color: status chips */\n<b className="bg-red-500" />',
      ),
    ).toEqual([]);
  });

  it('reports group by file and close with the fix of each rule', () => {
    const findings = scanSource('a.tsx', '<div className="bg-[#fff] text-red-600" />');
    expect(summarize(findings)).toMatchObject({ errors: 1, warnings: 1 });
    const report = formatSlopReport(findings);
    expect(report).toMatch(/^a\.tsx/);
    expect(report).toContain('1 error(s), 1 warning(s)');
    expect(report).toMatch(/raw-color: Use a token utility/);
    expect(formatSlopReport([])).toBe('design-slop: no findings.');
  });
});

describe('motion rules (MOTION-2, MOTION-5, MOTION-7, MOTION-9)', () => {
  it('transition-all and `transition: all` are errors; named properties are fine', () => {
    expect(rules('a.tsx', '<a className="transition-all hover:bg-muted" />')).toEqual([
      'error:transition-all',
    ]);
    expect(rules('a.css', '.a { transition: all 200ms ease-out; }')).toEqual([
      'error:transition-all',
    ]);
    expect(rules('a.tsx', '<a className="transition-colors hover:bg-muted" />')).toEqual([]);
    expect(rules('a.tsx', '<a className="transition-[transform,opacity]" />')).toEqual([]);
  });

  it('ease-in is a warning; ease-in-out and ease-out are fine', () => {
    expect(rules('a.tsx', '<a className="transition-opacity ease-in" />')).toEqual([
      'warn:ease-in',
    ]);
    expect(rules('a.css', '.a { transition: opacity 150ms ease-in; }')).toEqual(['warn:ease-in']);
    expect(rules('a.tsx', '<a className="transition-opacity ease-in-out" />')).toEqual([]);
    expect(rules('a.css', '.a { transition: opacity 150ms ease-out; }')).toEqual([]);
  });

  it('growing from scale(0) is a warning; scale-95 is the start', () => {
    expect(rules('a.tsx', '<a className="data-[starting-style]:scale-0" />')).toEqual([
      'warn:scale-from-zero',
    ]);
    expect(rules('a.css', '@keyframes pop { from { transform: scale(0); } }')).toEqual([
      'warn:scale-from-zero',
    ]);
    expect(rules('a.tsx', '<a className="data-[starting-style]:scale-95" />')).toEqual([]);
    expect(rules('a.tsx', '<a className="scale-0.5 scale-x-0" />')).toEqual([]);
  });

  it('transitions over 400ms are a warning, except on dialogs, drawers, sheets and toasts', () => {
    expect(rules('a.tsx', '<a className="transition-opacity duration-500" />')).toEqual([
      'warn:long-transition',
      'warn:raw-duration',
    ]);
    expect(rules('a.css', '.a { transition: opacity 0.6s ease-out; }')).toEqual([
      'warn:long-transition',
    ]);
    expect(rules('a.tsx', '<a className="transition-opacity duration-(--duration-long)" />')).toEqual(
      [],
    );
    expect(rules('ui/sheet.tsx', '<a className="transition-transform duration-500" />')).toEqual([
      'warn:raw-duration',
    ]);
    // Keyframe loops are not transitions.
    expect(rules('a.css', '.a { animation: spin 6s linear infinite; }')).toEqual([]);
  });

  it('layout-property transitions are a warning, unless waived with a reason', () => {
    expect(rules('a.tsx', '<a className="transition-[height] duration-(--duration-menu)" />')).toEqual(
      ['warn:layout-transition'],
    );
    expect(rules('a.css', '.a { transition: width 200ms ease-out; }')).toEqual([
      'warn:layout-transition',
    ]);
    expect(
      rules(
        'a.tsx',
        '// design-slop-ignore layout-transition: Base UI measures the panel\n<a className="transition-[height]" />',
      ),
    ).toEqual([]);
  });

  it('numeric durations and hand-written curves are warnings; tokens and definitions are fine', () => {
    expect(rules('a.tsx', '<a className="transition-opacity duration-200" />')).toEqual([
      'warn:raw-duration',
    ]);
    expect(rules('a.tsx', '<a className="transition-opacity duration-(--duration-menu)" />')).toEqual(
      [],
    );
    expect(rules('a.tsx', '<a className="motion-duration-300" />')).toEqual([]);
    expect(rules('a.css', '.a { transition: opacity 150ms cubic-bezier(0.2, 0, 0, 1); }')).toEqual([
      'warn:raw-easing',
    ]);
    expect(rules('a.tsx', '<a className="ease-[cubic-bezier(0.2,0,0,1)]" />')).toEqual([
      'warn:raw-easing',
    ]);
    expect(rules('a.css', '  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);')).toEqual([]);
  });

  it("transition-[transform] does not animate Tailwind v4's scale and translate classes", () => {
    expect(
      rules('a.tsx', '<a className="transition-[transform,opacity] data-[starting-style]:scale-95" />'),
    ).toEqual(['warn:transform-transition']);
    expect(
      rules('a.tsx', '<a className="transition-[opacity,scale] data-[starting-style]:scale-95" />'),
    ).toEqual([]);
    expect(rules('a.tsx', '<a className="transition-transform hover:-translate-y-0.5" />')).toEqual(
      [],
    );
    // A transform set from script is still a transform.
    expect(rules('a.tsx', '<span className="transition-[transform,opacity]" />')).toEqual([]);
  });

  it('a raw CSS :hover that moves things is gated by (hover: hover)', () => {
    expect(rules('a.css', '.card:hover {\n  transform: translateY(-2px);\n}')).toEqual([
      'warn:ungated-hover-motion',
    ]);
    expect(
      rules(
        'a.css',
        '@media (hover: hover) and (pointer: fine) {\n  .card:hover {\n    transform: translateY(-2px);\n  }\n}',
      ),
    ).toEqual([]);
    expect(rules('a.css', '.card:hover {\n  color: var(--primary);\n}')).toEqual([]);
  });
});

describe('taste rules (opinion, never fail the run)', () => {
  const three = (line: string) => Array(3).fill(line).join('\n');

  it('every taste rule is a taste rule, with a why and a fix', () => {
    const taste = Object.entries(RULES).filter(([, r]) => r.severity === 'taste');
    expect(taste.map(([k]) => k).sort()).toEqual([
      'accent-border',
      'arrow-buttons',
      'dot-separators',
      'made-up-stats',
      'numbered-sections',
      'pulse-dot',
      'scroll-reveal',
      'sparkle-icon',
      'taste-words',
    ]);
    for (const [, r] of taste) expect(r.why && r.fix).toBeTruthy();
  });

  it('arrows, dot separators and number labels count only as a habit (3 per file)', () => {
    const arrow = '<a href="/x">Open <ArrowRight /></a>';
    expect(rules('a.tsx', Array(2).fill(arrow).join('\n'))).toEqual([]);
    expect(rules('a.tsx', three(arrow))).toEqual(['taste:arrow-buttons']);
    expect(rules('a.astro', three('<p>Fast · Private · Open</p>'))).toEqual([
      'taste:dot-separators',
    ]);
    expect(rules('a.astro', three('<span class="font-mono">01</span>'))).toEqual([
      'taste:numbered-sections',
    ]);
  });

  it('sparkles, small pulsing dots and coloured left borders are flagged; skeletons and quotes are not', () => {
    expect(rules('a.tsx', '<Sparkles className="size-4" />')).toEqual(['taste:sparkle-icon']);
    expect(
      rules('a.tsx', '<span className="h-2 w-2 rounded-full bg-primary animate-ping" />'),
    ).toEqual(['taste:pulse-dot']);
    expect(
      rules('a.tsx', '<div className="h-24 w-full rounded-md animate-pulse bg-muted" />'),
    ).toEqual([]);
    expect(rules('a.tsx', '<div className="border-l-4 border-primary p-4">x</div>')).toEqual([
      'taste:accent-border',
    ]);
    expect(
      rules('a.tsx', '<blockquote className="border-l-2 border-border pl-4">x</blockquote>'),
    ).toEqual([]);
  });

  it('taste words and made-up stats are read in visible text only, in English and Spanish', () => {
    expect(rules('a.astro', '<p>Built for real teams</p>')).toEqual(['taste:taste-words']);
    expect(rules('a.astro', '<p>Una herramienta silenciosa</p>')).toEqual(['taste:taste-words']);
    expect(rules('a.astro', '<p>Ship 10x faster with 99.9% uptime</p>')).toContain(
      'taste:made-up-stats',
    );
    expect(rules('a.astro', '<p>Trusted by 10,000+ teams</p>')).toEqual(['taste:made-up-stats']);
    expect(rules('a.tsx', 'const realValue = quietMode ? 1 : 2;')).toEqual([]);
    expect(rules('a.astro', '<p>Pay your team in 40 countries</p>')).toEqual([]);
  });

  it('regressions from the adversarial review stay fixed', () => {
    // Flow notation in prose, attributes, frontmatter and comment blocks is not a button arrow.
    const flow = '<p>issue → prometeo → forja</p>';
    expect(rules('a.astro', three(flow))).toEqual([]);
    expect(
      rules(
        'a.astro',
        '---\nconst a = "red→green";\nconst b = "a→b";\nconst c = "x→y";\n---\n<p>x</p>',
      ),
    ).toEqual([]);
    expect(rules('a.astro', '<!--\na → b\n<a>x →</a>\n<a>y →</a>\n<a>z →</a>\n-->')).toEqual([]);
    // Comparisons in code are not text nodes; hyphenated "real-time" is not the word.
    expect(rules('a.tsx', 'items.filter((x) => x.real < limit);')).toEqual([]);
    expect(rules('a.tsx', 'if (count > 1 && real < 2) go();')).toEqual([]);
    expect(rules('a.astro', '<p>Real-time sync</p>')).toEqual([]);
    // Copy that Prettier moved onto its own line is read.
    expect(rules('a.astro', '<a href="/x">\n  See a real run\n</a>')).toEqual([
      'taste:taste-words',
    ]);
    // Alerts and quotes keep their start border; status colours are theirs.
    expect(
      rules('a.tsx', '<div role="alert" className="border-l-4 border-primary">x</div>'),
    ).toEqual([]);
    expect(rules('a.tsx', '<div className="border-l-4 border-destructive">x</div>')).toEqual([]);
    expect(rules('a.tsx', '<div className="border-s-4 border-primary">x</div>')).toEqual([
      'taste:accent-border',
    ]);
    // Date pickers number their options; technical multipliers are not marketing.
    expect(rules('a.astro', three('<option>01</option>'))).toEqual([]);
    expect(rules('a.astro', '<p>2x retina images, 1.5x zoom, 4k+ video</p>')).toEqual([]);
    // Skeleton circles pulse on the muted fill.
    expect(
      rules('a.tsx', '<div className="h-3 w-3 rounded-full bg-muted animate-pulse" />'),
    ).toEqual([]);
  });

  it('scroll reveals are flagged', () => {
    expect(rules('a.tsx', '<motion.section whileInView={{ opacity: 1 }} />')).toEqual([
      'taste:scroll-reveal',
    ]);
  });

  it('taste findings are counted apart and never fail, not even under --strict', () => {
    const findings = scanSource('a.tsx', '<Sparkles />');
    expect(summarize(findings)).toMatchObject({ errors: 0, warnings: 0, taste: 1 });
    expect(formatSlopReport(findings)).toMatch(
      /1 taste suggestion\(s\) \(opinion; never fail the run\)/,
    );
  });

  it('design/slop.json switches taste rules off or raises them to warnings, and nothing else', () => {
    const findings = scanSource('a.tsx', '<Sparkles />\n<div className="bg-[#fff]" />');
    expect(applyConfig(findings, { off: ['sparkle-icon'] }).map((f) => f.rule)).toEqual([
      'raw-color',
    ]);
    expect(applyConfig(findings, { warn: ['sparkle-icon'] })[0]).toMatchObject({
      severity: 'warn',
    });
    expect(() => applyConfig(findings, { off: ['raw-color'] })).toThrow(/measurable/);
    expect(() => applyConfig(findings, { off: ['nope'] })).toThrow(/unknown rule/);
    expect(() => applyConfig(findings, { off: 'sparkle-icon' } as never)).toThrow(/array/);
    expect(() => applyConfig(findings, null as never)).toThrow(/object/);
    expect(() => applyConfig(findings, { of: [] } as never)).toThrow(/unknown key "of"/);
    expect(() => applyConfig(findings, { off: ['sparkle-icon'], warn: ['sparkle-icon'] })).toThrow(
      /both off and warn/,
    );
    expect(readConfig('does/not/exist.json')).toEqual({});
    expect(() => readConfig('does/not/exist.json', { required: true })).toThrow(/not found/);
    expect(() => parseArgs(['--config', '--strict'])).toThrow(/needs a path/);
    expect(() => parseArgs(['--config'])).toThrow(/needs a path/);
  });
});

describe('design-slop CLI', () => {
  it('defaults to src/ and parses flags', () => {
    expect(parseArgs([])).toMatchObject({
      paths: ['src'],
      strict: false,
      json: false,
      config: 'design/slop.json',
    });
    expect(parseArgs(['--config', 'x.json'])).toMatchObject({ config: 'x.json' });
    expect(parseArgs(['src/pages', '--strict', '--json'])).toMatchObject({
      paths: ['src/pages'],
      strict: true,
      json: true,
    });
    expect(() => parseArgs(['--fix'])).toThrow(/unknown flag/);
  });

  it('skips tests and declaration files', () => {
    const files = listFiles(['src/components/ui']);
    expect(files.length).toBeGreaterThan(10);
    expect(files.some((f) => /\.test\./.test(f))).toBe(false);
  });

  it('the template itself has no slop errors', () => {
    expect(scanPaths(['src']).filter((f) => f.severity === 'error')).toEqual([]);
  });
});

describe('what create-inceptor-app copies starts clean', () => {
  // init.mjs copies these into every generated project, where the design DNA
  // must reach them: no literals, no stock palette, no slop.
  const init = readFileSync('scripts/init.mjs', 'utf8');
  const coreUi = JSON.parse(
    `[${init
      .match(/const CORE_UI = \[([\s\S]*?)\];/)![1]!
      .replace(/'/g, '"')
      .replace(/,\s*$/, '')}]`,
  ) as string[];
  const files = [
    ...coreUi.map((c) => `src/components/ui/${c}.tsx`),
    'src/components/common/FeedbackFAB.astro',
    'src/components/common/ThemeToggle.astro',
    'src/components/islands/ErrorBoundary.tsx',
  ];

  it.each(files)('%s', (file) => {
    expect(scanSource(file, readFileSync(file, 'utf8'))).toEqual([]);
  });
});

describe('design-slop: gradient text and newer default faces (#533)', () => {
  it('flags text filled with a gradient, as classes or as CSS', () => {
    const tw =
      '<h1 className="bg-linear-to-r from-primary to-accent bg-clip-text text-transparent" />';
    expect(rules('a.tsx', tw)).toEqual(['warn:gradient-text']);
    const css =
      'h1 {\n  background: linear-gradient(90deg, var(--a), var(--b));\n  -webkit-background-clip: text;\n  background-clip: text;\n}';
    expect(rules('a.css', css)).toEqual(['warn:gradient-text']);
    expect(
      rules('a.tsx', "<h1 style={{ backgroundImage: g('gradient('), WebkitBackgroundClip: 'text' }} />"),
    ).toEqual(['warn:gradient-text']);
  });

  it('leaves a gradient on a surface, and a clip with no gradient, alone', () => {
    expect(rules('a.tsx', '<div className="bg-linear-to-r from-primary to-accent" />')).toEqual([]);
    expect(rules('a.css', 'h1 { background: url(t.png); background-clip: text; }')).toEqual([]);
  });

  it('counts Geist and Plus Jakarta Sans as default faces, variable or not', () => {
    for (const line of [
      "font-family: 'Geist', sans-serif;",
      "font-family: 'Geist Variable', sans-serif;",
      "font-family: 'Plus Jakarta Sans Variable';",
      "@import '@fontsource-variable/geist';",
      "@import '@fontsource/geist-sans/400.css';",
      "@import '@fontsource-variable/plus-jakarta-sans';",
    ]) {
      expect(rules('a.css', line), line).toEqual(['warn:default-font']);
    }
    expect(rules('a.css', "font-family: 'Geist Mono', monospace;")).toEqual([]);
    expect(rules('a.css', "font-family: 'Fraunces Variable', serif;")).toEqual([]);
  });
});
