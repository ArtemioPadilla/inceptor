/**
 * Deterministic design lint (#design-review). Two halves:
 *
 * - `collectDesignSample` runs IN THE BROWSER (passed to Playwright's
 *   `page.evaluate`). It reads computed styles and boxes from the rendered
 *   page: the type, spacing, colours, radii, shadows, interactive targets and
 *   headings a visitor actually sees.
 * - `lintDesignSample` is a pure function over that sample. It turns the
 *   numbers into findings with a rule id, a severity and the evidence, so an
 *   agent (the `momo` critic) or a human can act on them.
 *
 * What a computer can check without taste: a page that uses fourteen font
 * sizes, spacing off any grid, eight radii, tap targets under 24 px, 110-
 * character lines or a horizontal scrollbar on a phone is not well designed,
 * whatever it looks like. What it cannot check (hierarchy, rhythm, whether the
 * page is specific to its product) is the critic's job, with the screenshots.
 *
 * Thresholds come from the sources in docs/design/ux-ui-playbook.md:
 * WCAG 2.2 2.5.8 (targets ≥ 24 px), Apple HIG / WCAG 2.5.5 (44 px on touch),
 * 45–75 characters per line (Bringhurst, Baymard), a type scale of six to
 * eight steps, a 4 px spacing grid. Each is overridable.
 *
 * Hover and focus need a pointer and a keyboard: `design-review.mjs` drives
 * them, `collectHoverTargets` and `neighbourBoxes` read the page, and
 * `shiftedNeighbours` and `lintHoverSample` judge what moved.
 */

/** Rule thresholds. `lintDesignSample(sample, { thresholds })` overrides any. */
export const DEFAULT_THRESHOLDS = {
  /** Distinct font sizes on one page: a modular scale has six to eight steps. */
  fontSizesWarn: 9,
  fontSizesError: 13,
  /** Display, text, mono. A fourth family is a decision nobody made. */
  fontFamiliesError: 4,
  fontWeightsWarn: 5,
  /** Share of spacing values (margin, padding, gap) off the 4 px grid. */
  offGridShareWarn: 0.15,
  gridUnitPx: 4,
  radiiWarn: 5,
  shadowsWarn: 5,
  /** Ink of each brand fill (on-primary, on-highlight, on-brand-2, on-brand-3) counts too: 9 was too tight for a landing with colour blocks. */
  textColorsWarn: 11,
  backgroundColorsWarn: 11,
  /** Characters per line of running text (a paragraph of 120+ chars). */
  lineLengthWarnCh: 85,
  /** WCAG 2.2 SC 2.5.8 Target Size (Minimum), AA. */
  targetMinPx: 24,
  /** Comfortable touch target at phone widths (WCAG 2.5.5 AAA, Apple HIG). */
  touchTargetPx: 44,
  phoneMaxWidth: 480,
  bodyTextMinPx: 14,
  /** Any visible text: Apple's HIG minimum is 11 pt on iOS (10 pt on macOS); smaller is unreadable for many. */
  textMinPx: 11,
  bodyLeadingMin: 1.3,
  /** Filled primary-colour actions visible in the first viewport. */
  primaryActionsWarn: 3,
  /** Concentric corners (playbook VIS-13): tolerance in px before a nested radius reads as off. */
  nestedRadiusTolerancePx: 2,
  /** Space between small touch targets at phone width (Material: 8 dp; Apple HIG: room around controls). */
  targetSpacingPx: 8,
  /** Boxes (bordered or shadowed surfaces) inside boxes: a card in a card in a card is a third level nobody reads. */
  boxDepthWarn: 3,
  /** Motion (playbook MOTION-2): only dialogs, drawers, sheets and toasts run longer. */
  motionMaxMs: 400,
  /** Different animations looping forever on one page before it feels restless (MOTION-3). */
  loopingAnimationsWarn: 3,
  /** Glass has a performance budget (GLASS-5): blurred surfaces on one screen, and the share of it they cover. */
  glassSurfacesMax: 3,
  glassShareMax: 0.25,
};

/**
 * The radius a corner nested at `gap` px inside a parent of radius `outer`
 * should have (playbook VIS-13): share the centre (outer − gap, the gap
 * counting the parent's border and padding), never below half the outer
 * radius, and past a gap of one outer radius the child is not nested any
 * more, so its own radius stands (null).
 */
export function concentricRadius(outer, gap) {
  if (!(outer > 0) || gap >= outer) return null;
  return Math.max(outer - gap, outer / 2);
}

/**
 * Runs in the page (serialised by Playwright): no closures over module scope,
 * no imports. Returns a plain JSON sample.
 */
export function collectDesignSample() {
  const MAX_ELEMENTS = 4000;
  const px = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  };
  const visible = (el, cs) => {
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    // Visually hidden helpers (sr-only) are not part of the design.
    if (r.width <= 1 && r.height <= 1) return false;
    if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') return false;
    return true;
  };
  const resolve = (prop, value) => {
    const probe = document.createElement('div');
    probe.style.setProperty(prop, value);
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    document.body.appendChild(probe);
    const out = getComputedStyle(probe).getPropertyValue(prop);
    probe.remove();
    return out;
  };
  const primaryBg = resolve('background-color', 'var(--primary)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const zeroWidth = (cs) => {
    if (!ctx) return parseFloat(cs.fontSize) * 0.55;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return ctx.measureText('0').width || parseFloat(cs.fontSize) * 0.55;
  };
  const firstFamily = (f) =>
    f
      .split(',')[0]
      .trim()
      .replace(/^['"]|['"]$/g, '');
  const ownText = (el) =>
    [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join('')
      .replace(/\s+/g, ' ')
      .trim();

  const text = [];
  const spacing = [];
  const radii = [];
  const nested = [];
  const shadows = [];
  const backgrounds = [];
  const targets = [];
  const headings = [];
  const primaryActions = [];
  const viewportH = window.innerHeight;
  const TARGET_SEL =
    'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=switch], [role=tab], [role=menuitem], [role=radio]';

  const boxEls = new Set();
  let maxBoxDepth = 0;
  let deepestBox = null;

  const all = [...document.body.querySelectorAll('*')].slice(0, MAX_ELEMENTS);
  // Text a visitor should read but that sits at opacity 0: an entrance that never ran (MOTION-4).
  const hiddenText = [];
  if (typeof Element.prototype.checkVisibility === 'function') {
    for (const el of all) {
      if (hiddenText.length >= 20 || el.closest('[aria-hidden="true"], [hidden], svg')) continue;
      // A control revealed on hover or focus (a copy button) is a deliberate pattern, not a stuck entrance.
      if (el.closest(TARGET_SEL)) continue;
      const own = ownText(el);
      if (own.length < 2) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      // Effective opacity, ancestors included: Motion 15 renders a mounting
      // `opacity: 0` as 0.001, which checkVisibility() counts as visible.
      let alpha = 1;
      for (let a = el; a && alpha >= 0.01; a = a.parentElement) {
        alpha *= parseFloat(getComputedStyle(a).opacity) || 0;
      }
      if (el.checkVisibility() && alpha < 0.01) {
        hiddenText.push({ tag: el.tagName.toLowerCase(), text: own.slice(0, 60) });
      }
    }
  }
  for (const el of all) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'BR'].includes(el.tagName)) continue;
    // A specimen (other directions' type and shapes shown on purpose, as on the
    // home's looks wall) is not the page's own scale or families.
    if (el.closest('[data-design-specimen]')) continue;
    const cs = getComputedStyle(el);
    if (!visible(el, cs)) continue;
    const r = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();

    const own = ownText(el);
    if (own.length > 0) {
      const size = px(cs.fontSize);
      const lh = cs.lineHeight === 'normal' ? size * 1.2 : px(cs.lineHeight);
      const entry = {
        tag,
        chars: own.length,
        fontSize: size,
        fontFamily: firstFamily(cs.fontFamily),
        fontWeight: Number(cs.fontWeight) || 400,
        leading: size ? Math.round((lh / size) * 100) / 100 : 0,
        color: cs.color,
      };
      if (
        ['p', 'li', 'dd', 'blockquote', 'figcaption'].includes(tag) &&
        el.textContent.trim().length > 120
      ) {
        const padX = px(cs.paddingLeft) + px(cs.paddingRight);
        entry.lineLengthCh = Math.round((r.width - padX) / zeroWidth(cs));
      }
      text.push(entry);
    }

    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const m = px(cs[`margin${side}`]);
      const p = px(cs[`padding${side}`]);
      if (m > 0) spacing.push(m);
      if (p > 0) spacing.push(p);
    }
    for (const g of [cs.rowGap, cs.columnGap]) {
      const v = px(g);
      if (v > 0) spacing.push(v);
    }
    const radius = px(cs.borderTopLeftRadius);
    if (radius > 0 && radius < 999) radii.push(radius);
    // A rounded box near the top-left corner of a rounded ancestor: concentric corners (VIS-13).
    if (radius > 0 && radius < 999 && nested.length < 200) {
      let parent = el.parentElement;
      while (parent && parent !== document.body) {
        const pr = px(getComputedStyle(parent).borderTopLeftRadius);
        if (pr > 0 && pr < 999) break;
        parent = parent.parentElement;
      }
      if (parent && parent !== document.body) {
        const outer = px(getComputedStyle(parent).borderTopLeftRadius);
        const a = el.getBoundingClientRect();
        const b = parent.getBoundingClientRect();
        const gap = Math.min(a.left - b.left, a.top - b.top);
        if (gap >= 1 && gap < outer && Math.abs(a.left - b.left - (a.top - b.top)) < outer) {
          nested.push({
            tag: el.tagName.toLowerCase(),
            outer,
            inner: radius,
            gap: Math.round(gap * 10) / 10,
          });
        }
      }
    }
    // A box: a surface with an edge (a border all round, or a shadow) and room inside.
    const edged =
      (['Top', 'Right', 'Bottom', 'Left'].every((side) => px(cs[`border${side}Width`]) > 0) ||
        (cs.boxShadow && cs.boxShadow !== 'none')) &&
      px(cs.paddingTop) + px(cs.paddingLeft) > 0 &&
      r.width > 48 &&
      r.height > 32;
    if (edged) {
      let depth = 1;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (boxEls.has(a)) depth++;
      }
      boxEls.add(el);
      if (depth > maxBoxDepth) {
        maxBoxDepth = depth;
        deepestBox = { tag, depth, text: (el.textContent || '').trim().slice(0, 60) };
      }
    }
    if (cs.boxShadow && cs.boxShadow !== 'none') shadows.push(cs.boxShadow);
    const bg = cs.backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') backgrounds.push(bg);

    if (el.matches(TARGET_SEL)) {
      const parentText = el.parentElement ? ownText(el.parentElement) : '';
      targets.push({
        tag,
        name: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60),
        width: Math.round(r.width),
        height: Math.round(r.height),
        x: Math.round(r.left),
        y: Math.round(r.top + window.scrollY),
        // WCAG 2.5.8 exempts targets inside a sentence (an inline link in a paragraph).
        inline: cs.display === 'inline' && parentText.length > 0,
      });
      if (bg === primaryBg && r.top < viewportH && r.bottom > 0) {
        primaryActions.push({ tag, name: (el.textContent || '').trim().slice(0, 60) });
      }
    }

    const level = /^h[1-6]$/.test(tag)
      ? Number(tag[1])
      : el.getAttribute('role') === 'heading'
        ? Number(el.getAttribute('aria-level') || 2)
        : 0;
    if (level) headings.push({ level, text: (el.textContent || '').trim().slice(0, 80) });
  }

  // What sticks out when the page scrolls sideways: the outermost elements
  // past the right edge, with a selector to find them (VIS-10).
  const overflowers = [];
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth - window.innerWidth > 1) {
    const describe = (el) => {
      const id = el.id ? `#${el.id}` : '';
      const cls =
        typeof el.className === 'string' && el.className.trim()
          ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
          : '';
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    };
    for (const el of all) {
      if (overflowers.length >= 5) break;
      const r = el.getBoundingClientRect();
      if (r.right <= vw + 1 || r.width < 1) continue;
      // Skip children of an element already reported, and content a scroller clips.
      if (overflowers.some((o) => o.el.contains(el))) continue;
      let scroller = el.parentElement;
      while (scroller && scroller !== document.body) {
        const ox = getComputedStyle(scroller).overflowX;
        if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') break;
        scroller = scroller.parentElement;
      }
      const cs = getComputedStyle(el);
      let clipped = Boolean(scroller && scroller !== document.body);
      if (clipped && (cs.position === 'absolute' || cs.position === 'fixed')) {
        // An absolute box escapes a scroller that is not its containing block
        // (an sr-only label in a table cell inside an unpositioned scroller).
        let cb = el.parentElement;
        while (cb && cb !== document.body && getComputedStyle(cb).position === 'static')
          cb = cb.parentElement;
        clipped = cs.position !== 'fixed' && Boolean(cb) && scroller.contains(cb);
      }
      if (clipped) continue;
      overflowers.push({
        el,
        selector: describe(el),
        width: Math.round(r.width),
        right: Math.round(r.right),
        ...(cs.position === 'absolute' ? { hint: 'absolute: give the scroller `relative`' } : {}),
      });
    }
  }

  // Glass (GLASS-5): every surface that blurs what is behind it, in page
  // coordinates; a fixed or stuck one stays on screen, so its box is the
  // screen's. Read over the whole page, not the first MAX_ELEMENTS.
  const everything = [...document.body.querySelectorAll('*')];
  const shown = (el) =>
    el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
  const selectorOf = (el) => {
    const id = el.id ? `#${el.id}` : '';
    const cls =
      typeof el.className === 'string' && el.className.trim()
        ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
        : '';
    return `${el.tagName.toLowerCase()}${id}${cls}`;
  };
  const glass = [];
  for (const el of everything) {
    const cs = getComputedStyle(el);
    const filter = cs.backdropFilter || cs.webkitBackdropFilter || '';
    if (!(parseFloat(/blur\(([\d.]+)px\)/.exec(filter)?.[1]) > 0) || !shown(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    let pinned = false;
    for (let a = el; a && a !== document.body && !pinned; a = a.parentElement) {
      const position = getComputedStyle(a).position;
      pinned = position === 'fixed' || (position === 'sticky' && r.top < window.innerHeight);
    }
    glass.push({
      selector: selectorOf(el),
      x: Math.round(r.left + window.scrollX),
      y: Math.round(r.top + (pinned ? 0 : window.scrollY)),
      width: Math.round(r.width),
      height: Math.round(r.height),
      pinned,
    });
  }

  // Text cut off (A11Y-7): glyphs outside a box that hides its overflow, with
  // no ellipsis, title, scrollbar or control to reach them.
  const clipped = [];
  const cutBoxes = new Set();
  const range = document.createRange();
  const NOT_READ =
    '[aria-hidden="true"], [inert], [hidden], svg, select, textarea, script, style, noscript, [data-design-specimen], [data-transient-notice], [aria-roledescription="carousel"]';
  for (const el of everything) {
    if (clipped.length >= 20) break;
    const words = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!words.length || el.closest(NOT_READ) || !shown(el)) continue;
    const rects = words
      .flatMap((n) => {
        range.selectNodeContents(n);
        return [...range.getClientRects()];
      })
      .filter((r) => r.width > 0.5 && r.height > 0.5);
    if (!rects.length) continue;
    const left = Math.min(...rects.map((r) => r.left));
    const right = Math.max(...rects.map((r) => r.right));
    const top = Math.min(...rects.map((r) => r.top));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    // The font's content box is taller than a tight line: a few px hide no ink.
    const slackY = Math.max(2, parseFloat(getComputedStyle(el).fontSize) * 0.25);
    const reachable = { x: false, y: false };
    let inline = true; // every box between the text and here is inline
    let moved = false; // a transform placed it: a slide, a reveal or a marquee
    let titled = false;
    for (let box = el; box && box !== document.body; ) {
      const cs = getComputedStyle(box);
      titled ||= box.hasAttribute('title');
      const flows = cs.display === 'inline' || cs.display === 'contents';
      if (!flows) {
        const scrolls = (v) => v === 'auto' || v === 'scroll';
        const hides = (v) => v === 'hidden' || v === 'clip';
        reachable.x ||= scrolls(cs.overflowX);
        reachable.y ||= scrolls(cs.overflowY);
        if (hides(cs.overflowX) || hides(cs.overflowY)) {
          const r = box.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) break; // collapsed or visually hidden
          const edge = (side) => parseFloat(cs[`border${side}Width`]) || 0;
          const x0 = r.left + edge('Left');
          const x1 = r.right - edge('Right');
          const y0 = r.top + edge('Top');
          const y1 = r.bottom - edge('Bottom');
          // All of it off one side is off-screen content (a slide), not cut text.
          const cutX =
            !reachable.x &&
            hides(cs.overflowX) &&
            left < x1 &&
            right > x0 &&
            !(cs.textOverflow !== 'clip' && inline)
              ? Math.max(right - x1, x0 - left)
              : 0;
          const cutY =
            !reachable.y && hides(cs.overflowY) && bottom > y0 && cs.webkitLineClamp === 'none'
              ? Math.max(bottom - y1, y0 - top)
              : 0;
          if (cutX > 2 || cutY > slackY) {
            const expands =
              box.id && document.querySelector(`[aria-controls~="${CSS.escape(box.id)}"]`);
            if (!moved && !titled && !expands && !box.closest('[title]') && !cutBoxes.has(box)) {
              cutBoxes.add(box);
              clipped.push({
                selector: selectorOf(box),
                text: (el.textContent || '').trim().slice(0, 60),
                axis: cutX > 2 ? 'x' : 'y',
                px: Math.round(cutX > 2 ? cutX : cutY),
              });
            }
            break;
          }
        }
      }
      inline &&= flows;
      moved ||= cs.transform !== 'none' || cs.translate !== 'none';
      if (cs.position === 'fixed') break;
      let parent = box.parentElement;
      // An absolute box escapes the clippers below its containing block.
      if (cs.position === 'absolute') {
        while (parent && parent !== document.body) {
          const p = getComputedStyle(parent);
          if (p.position !== 'static' || p.transform !== 'none') break;
          parent = parent.parentElement;
        }
      }
      box = parent;
    }
  }

  const rootCs = getComputedStyle(document.documentElement);
  const token = (name) => rootCs.getPropertyValue(name).trim();
  return {
    url: location.pathname,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    overflowers: overflowers.map(({ selector, width, right, hint }) => ({
      selector,
      width,
      right,
      ...(hint ? { hint } : {}),
    })),
    tokens: {
      primary: token('--primary'),
      radius: token('--radius'),
      fontDisplay: firstFamily(token('--font-display')),
      fontSans: firstFamily(token('--font-sans')),
      spacing: token('--spacing'),
    },
    text,
    spacing,
    radii,
    nested,
    shadows,
    backgrounds,
    targets,
    headings,
    primaryActions,
    boxDepth: maxBoxDepth,
    deepestBox,
    hiddenText,
    glass,
    clipped,
  };
}

/**
 * Runs in the page with motion allowed (reduced motion off): how every
 * interactive control transitions, and what animates on its own. A plain JSON
 * sample for `lintMotionSample`.
 */
export function collectMotionSample() {
  const SEL =
    'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=switch], [role=checkbox], [data-slot]';
  const ms = (v) =>
    v.split(',').map((t) => {
      const n = parseFloat(t);
      return Number.isFinite(n) ? (t.trim().endsWith('ms') ? n : n * 1000) : 0;
    });
  const transitions = [];
  const seen = new Set();
  for (const el of [...document.querySelectorAll(SEL)].slice(0, 600)) {
    const cs = getComputedStyle(el);
    const props = cs.transitionProperty.split(',').map((p) => p.trim());
    const durations = ms(cs.transitionDuration);
    const easings = cs.transitionTimingFunction.split(/,(?![^(]*\))/).map((e) => e.trim());
    const longest = Math.max(0, ...durations);
    if (longest <= 0) continue;
    const key = `${props.join()}|${cs.transitionDuration}|${cs.transitionTimingFunction}`;
    if (seen.has(key)) continue;
    seen.add(key);
    transitions.push({
      tag: el.tagName.toLowerCase(),
      name: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
      // A trigger (`dialog-trigger`, `sheet-trigger`) is a control of the page, not the surface.
      surface: Boolean(
        el.closest(
          '[role=dialog], [role=alertdialog], :is([data-slot*=sheet], [data-slot*=dialog], [data-slot*=toast]):not([data-slot$=-trigger])',
        ),
      ),
      properties: props,
      durationsMs: durations,
      easings,
    });
  }
  const animations = (document.getAnimations?.() ?? []).slice(0, 100).map((a) => {
    const timing = a.effect?.getComputedTiming?.() ?? {};
    const target = a.effect?.target;
    return {
      name: a.animationName ?? a.transitionProperty ?? a.constructor.name,
      iterations: timing.iterations === Infinity ? 'infinite' : (timing.iterations ?? 1),
      durationMs: typeof timing.duration === 'number' ? Math.round(timing.duration) : 0,
      target: target ? target.tagName.toLowerCase() : null,
    };
  });
  return { url: location.pathname, transitions, animations };
}

/**
 * Runs in the page: one control of each style to hover and focus, marked
 * `data-design-probe="<id>"`. `skipped` counts the styles past `limit`.
 */
export function collectHoverTargets(limit) {
  const SEL =
    'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=switch], [role=checkbox], [role=radio]';
  const seen = new Set();
  const targets = [];
  let skipped = 0;
  for (const el of document.querySelectorAll(SEL)) {
    if (el.disabled || el.closest('[aria-hidden="true"], [inert], [data-transient-notice]'))
      continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue;
    if (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false)
      continue;
    const style = `${el.tagName}|${el.getAttribute('class')}|${el.parentElement?.getAttribute('class')}`;
    if (seen.has(style)) continue;
    seen.add(style);
    if (targets.length >= limit) {
      skipped++;
      continue;
    }
    const label = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40);
    el.setAttribute('data-design-probe', String(targets.length));
    // A native input hidden behind a custom control takes focus, never the pointer.
    const cs = getComputedStyle(el);
    targets.push({
      id: targets.length,
      name: `${el.tagName.toLowerCase()}${label ? ` "${label}"` : ''}`,
      pointer: cs.clipPath !== 'inset(50%)' && cs.clip !== 'rect(0px, 0px, 0px, 0px)',
    });
  }
  return { targets, skipped };
}

/**
 * Runs in the page: scrolls a marked control to the middle of the screen and
 * returns the point to put the pointer on, or null when something covers it.
 * The pointer is moved there once, without retries: a hover that pushes its own
 * control away is the fault, not a reason to give up.
 */
export function hoverPoint(target) {
  const el = document.querySelector(`[data-design-probe="${target}"]`);
  el?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const r = el?.getClientRects()[0];
  if (!r) return null;
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const hit = document.elementFromPoint(x, y);
  return hit && (el.contains(hit) || hit.closest('label')?.control === el) ? { x, y } : null;
}

/**
 * Runs in the page: the layout boxes of what surrounds a marked control (its
 * siblings and those of every ancestor). `fresh` picks them; later calls read
 * the same ones again. Offsets ignore transforms, so a lift, a scale or an
 * arrow that slides moves nothing here; out-of-flow elements are left out.
 */
export function neighbourBoxes({ target, fresh }) {
  if (fresh) {
    const list = [];
    let node = document.querySelector(`[data-design-probe="${target}"]`);
    for (; node && node !== document.body; node = node.parentElement) {
      for (const el of node.parentElement.children) {
        if (el === node || !(el instanceof HTMLElement)) continue;
        const position = getComputedStyle(el).position;
        if (position === 'absolute' || position === 'fixed') continue;
        if (el.offsetWidth && el.offsetHeight) list.push(el);
      }
    }
    window.__designNeighbours = list.slice(0, 200);
  }
  return window.__designNeighbours.map((el) => {
    let x = 0;
    let y = 0;
    for (let at = el; at; ) {
      x += at.offsetLeft;
      y += at.offsetTop;
      at = at.offsetParent;
      if (at) {
        x += at.clientLeft;
        y += at.clientTop;
      }
    }
    const label = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    return {
      name: `${el.tagName.toLowerCase()}${label ? ` "${label}"` : ''}`,
      box: [x, y, el.offsetWidth, el.offsetHeight],
    };
  });
}

/**
 * Pure: the neighbours that moved or resized with the hover or focus and went
 * back without it. What stays where it went moved for its own reasons.
 */
export function shiftedNeighbours(before, during, after) {
  const far = (a, b) => Math.max(...a.box.map((v, i) => Math.abs(v - b.box[i])));
  return during.flatMap((now, i) => {
    const px = Math.min(far(now, before[i]), far(now, after[i]));
    return px >= 1 ? [{ name: now.name, px }] : [];
  });
}

/** Findings from the hover and focus pass (MOTION-9). */
export function lintHoverSample(sample) {
  const findings = [];
  const add = (rule, severity, message, evidence) =>
    findings.push({ rule, severity, message, evidence });
  const { shifts, unmeasured, skipped } = sample;
  if (shifts.length) {
    const one = (s) =>
      `${s.target} (${s.state}) moves ${s.moved
        .slice(0, 2)
        .map((m) => `${m.name} ${m.px}px`)
        .join(', ')}`;
    add(
      'hover-shift',
      'warn',
      `${shifts.length} hover or focus state(s) move their neighbours: ${shifts.slice(0, 5).map(one).join('; ')}.`,
      shifts.slice(0, 20),
    );
  }
  if (unmeasured.length || skipped) {
    const parts = [
      ...(unmeasured.length
        ? [`${unmeasured.length} could not be tried (${unmeasured.slice(0, 5).join(', ')})`]
        : []),
      ...(skipped ? [`${skipped} more style(s) were past the limit`] : []),
    ];
    add(
      'hover-unmeasured',
      'warn',
      `Hover and focus not checked on every control: ${parts.join('; ')}.`,
      unmeasured,
    );
  }
  return { metrics: { targets: sample.tried, unmeasured: unmeasured.length }, findings };
}

/**
 * Findings from axe-core's `color-contrast` rule on the rendered page (WCAG
 * 1.4.3, playbook A11Y-2). Text axe cannot judge, over an image or a gradient,
 * is listed so somebody looks at the screenshot; it never fails a run.
 */
export function lintContrast({ violations = [], incomplete = [] }) {
  const findings = [];
  const add = (rule, severity, message, evidence) =>
    findings.push({ rule, severity, message, evidence });
  const nodes = (results) =>
    results.filter((r) => r.id === 'color-contrast').flatMap((r) => r.nodes);
  const describe = ({ target, any }) => {
    const d = any?.[0]?.data ?? {};
    const measured = d.contrastRatio
      ? ` ${d.contrastRatio}:1 (needs ${d.expectedContrastRatio}, ${d.fgColor} on ${d.bgColor})`
      : '';
    return `${target.join(' ')}${measured}`;
  };
  const list = (found) =>
    `${found.slice(0, 5).map(describe).join('; ')}${found.length > 5 ? `; and ${found.length - 5} more` : ''}`;
  const low = nodes(violations);
  if (low.length) {
    add(
      'contrast',
      'error',
      `${low.length} text element(s) below WCAG AA contrast: ${list(low)}.`,
      low.map(describe),
    );
  }
  const unknown = nodes(incomplete);
  if (unknown.length) {
    add(
      'contrast-unmeasured',
      'taste',
      `${unknown.length} text element(s) whose contrast could not be measured (image, gradient or overlap), check the screenshot: ${list(unknown)}.`,
      unknown.map(describe),
    );
  }
  return findings;
}

const LAYOUT_PROPS = /^(?:width|height|top|left|right|bottom|inset|margin|padding|min-|max-)/;
const EASE_IN = /^(?:ease-in|cubic-bezier\(0\.42, 0, 1, 1\))$/;

/** Motion findings from a `collectMotionSample` (playbook MOTION-2, MOTION-3, MOTION-5). */
export function lintMotionSample(sample, { thresholds = {} } = {}) {
  const t = { ...DEFAULT_THRESHOLDS, ...thresholds };
  const findings = [];
  const add = (rule, severity, message, evidence) =>
    findings.push({ rule, severity, message, ...(evidence === undefined ? {} : { evidence }) });
  const name = (x) => `${x.tag}${x.name ? ` "${x.name}"` : ''}`;
  const all = sample.transitions.filter((x) => x.properties.includes('all'));
  if (all.length) {
    add(
      'motion-all',
      'warn',
      `${all.length} control style(s) transition every property (\`transition: all\`, or a duration with no property).`,
      all.slice(0, 8).map(name),
    );
  }
  const long = sample.transitions.filter(
    (x) => !x.surface && Math.max(...x.durationsMs) > t.motionMaxMs,
  );
  if (long.length) {
    add(
      'motion-duration',
      'warn',
      `${long.length} control transition(s) longer than ${t.motionMaxMs} ms outside dialogs, sheets and toasts.`,
      long.slice(0, 8).map((x) => `${name(x)} ${Math.max(...x.durationsMs)}ms`),
    );
  }
  const easeIn = sample.transitions.filter((x) => x.easings.some((e) => EASE_IN.test(e)));
  if (easeIn.length) {
    add(
      'motion-ease-in',
      'warn',
      `${easeIn.length} control transition(s) ease in: the interface will feel late. Ease out.`,
      easeIn.slice(0, 8).map(name),
    );
  }
  const layout = sample.transitions.filter((x) =>
    x.properties.some((p, i) => LAYOUT_PROPS.test(p) && (x.durationsMs[i] ?? x.durationsMs[0]) > 0),
  );
  if (layout.length) {
    add(
      'motion-layout',
      'taste',
      `${layout.length} control(s) animate a layout property (size, position or spacing); transform and opacity are cheaper.`,
      layout.slice(0, 8).map((x) => `${name(x)}: ${x.properties.join(', ')}`),
    );
  }
  // Distinct loops: twenty skeleton rows pulsing together are one loading state, not twenty moments.
  const loops = [
    ...new Map(
      sample.animations.filter((a) => a.iterations === 'infinite').map((a) => [a.name, a]),
    ).values(),
  ];
  if (loops.length >= t.loopingAnimationsWarn) {
    add(
      'motion-loops',
      'taste',
      `${loops.length} different animations loop forever on this page: one authored moment reads better than many (MOTION-3).`,
      loops.slice(0, 8).map((a) => `${a.name} on ${a.target}`),
    );
  }
  return {
    metrics: { transitions: sample.transitions.length, animations: sample.animations.length },
    findings,
  };
}

const distinct = (values) => [...new Set(values)];
const share = (part, whole) => (whole === 0 ? 0 : part / whole);

/** The scaffold's own defaults: a page that keeps most of them looks like the template. */
export const TEMPLATE_FINGERPRINT = {
  primaryHue: 163,
  radius: '0.625rem',
  fontDisplay: 'Fraunces Variable',
  fontSans: 'Hanken Grotesk Variable',
};

/** `0.25rem` → 4, `3.6px` → 3.6; null when the token is absent or unparseable. */
export function spacingUnitPx(value) {
  const m = /^([\d.]+)(rem|px)$/.exec(String(value ?? '').trim());
  if (!m) return null;
  const n = Number(m[1]) * (m[2] === 'rem' ? 16 : 1);
  return n > 0 ? n : null;
}

function hueOf(color) {
  const m = /oklch\(\s*[\d.]+%?\s+[\d.]+\s+([\d.]+)/i.exec(color ?? '');
  return m ? Number(m[1]) : null;
}

/**
 * The most glass one screenful shows, at any scroll position: how many blurred
 * surfaces, and the share of the screen they cover (overlaps count twice, as
 * the GPU pays twice).
 */
function worstGlass(surfaces, { width, height }) {
  const tops = surfaces.flatMap((s) =>
    s.pinned ? [0] : [s.y, s.y + s.height, s.y - height + 1, s.y + s.height - height],
  );
  let count = 0;
  let share = 0;
  for (const top of new Set(tops.map((y) => Math.max(0, y)))) {
    let seen = 0;
    let area = 0;
    for (const s of surfaces) {
      const y = s.pinned ? s.y : s.y - top;
      const w = Math.min(width, s.x + s.width) - Math.max(0, s.x);
      const h = Math.min(height, y + s.height) - Math.max(0, y);
      if (w <= 0 || h <= 0) continue;
      seen++;
      area += w * h;
    }
    count = Math.max(count, seen);
    share = Math.max(share, area / (width * height));
  }
  return { count, share };
}

/**
 * Pure: findings and metrics for one sample. Severity `error` is a defect a
 * user will hit (overflow, tiny targets); `warn` is a design smell to weigh.
 */
export function lintDesignSample(sample, { thresholds = {} } = {}) {
  const t = { ...DEFAULT_THRESHOLDS, ...thresholds };
  const findings = [];
  const add = (rule, severity, message, evidence) =>
    findings.push({ rule, severity, message, ...(evidence === undefined ? {} : { evidence }) });

  // The grid is the project's own `--spacing` (a design DNA can make it 3.6 or
  // 4.4 px), unless a threshold pins it.
  const unit = thresholds.gridUnitPx ?? spacingUnitPx(sample.tokens?.spacing) ?? t.gridUnitPx;
  const sizes = distinct(sample.text.map((x) => x.fontSize)).sort((a, b) => a - b);
  const families = distinct(sample.text.map((x) => x.fontFamily));
  const weights = distinct(sample.text.map((x) => x.fontWeight)).sort((a, b) => a - b);
  const offGrid = sample.spacing.filter(
    (v) => v > 2 && Math.abs(v / unit - Math.round(v / unit)) > 0.05,
  );
  const gridCandidates = sample.spacing.filter((v) => v > 2);
  const radii = distinct(sample.radii).sort((a, b) => a - b);
  const shadows = distinct(sample.shadows);
  const textColors = distinct(sample.text.map((x) => x.color));
  const backgrounds = distinct(sample.backgrounds);
  const phone = sample.viewport.width <= t.phoneMaxWidth;

  const metrics = {
    fontSizes: sizes.length,
    fontFamilies: families.length,
    fontWeights: weights.length,
    offGridShare: Math.round(share(offGrid.length, gridCandidates.length) * 100) / 100,
    radii: radii.length,
    shadows: shadows.length,
    textColors: textColors.length,
    backgroundColors: backgrounds.length,
    targets: sample.targets.length,
    headings: sample.headings.length,
  };

  if (sizes.length >= t.fontSizesError) {
    add(
      'type-scale',
      'error',
      `${sizes.length} distinct font sizes: no type scale is being followed.`,
      sizes,
    );
  } else if (sizes.length >= t.fontSizesWarn) {
    add(
      'type-scale',
      'warn',
      `${sizes.length} distinct font sizes; a modular scale has six to eight steps.`,
      sizes,
    );
  }
  if (families.length >= t.fontFamiliesError) {
    add(
      'type-families',
      'error',
      `${families.length} font families; keep to display, text and mono.`,
      families,
    );
  }
  if (weights.length >= t.fontWeightsWarn) {
    add(
      'type-weights',
      'warn',
      `${weights.length} font weights; two or three carry a hierarchy.`,
      weights,
    );
  }
  if (metrics.offGridShare > t.offGridShareWarn) {
    add(
      'spacing-grid',
      'warn',
      `${Math.round(metrics.offGridShare * 100)}% of spacing values are off the ${Math.round(unit * 100) / 100} px grid.`,
      distinct(offGrid).slice(0, 12),
    );
  }
  if (radii.length >= t.radiiWarn) {
    add(
      'radius-scale',
      'warn',
      `${radii.length} corner radii; a shape scale needs three or four.`,
      radii,
    );
  }
  const offCorners = (sample.nested ?? []).filter((n) => {
    const want = concentricRadius(n.outer, n.gap);
    return want !== null && Math.abs(n.inner - want) > t.nestedRadiusTolerancePx;
  });
  if (offCorners.length) {
    add(
      'nested-radius',
      'taste',
      `${offCorners.length} nested corner(s) not concentric with their parent (inner = outer − border − padding, never below half the outer).`,
      offCorners.slice(0, 8).map((n) => ({
        ...n,
        expected: Math.round(concentricRadius(n.outer, n.gap) * 10) / 10,
      })),
    );
  }
  if (shadows.length >= t.shadowsWarn) {
    add(
      'elevation-scale',
      'warn',
      `${shadows.length} distinct shadows; an elevation scale needs three or four.`,
      shadows.length,
    );
  }
  if (textColors.length >= t.textColorsWarn) {
    add(
      'color-count',
      'warn',
      `${textColors.length} text colours; tokens should give foreground, muted, primary and a few states.`,
      textColors,
    );
  }
  if (backgrounds.length >= t.backgroundColorsWarn) {
    add(
      'color-count',
      'warn',
      `${backgrounds.length} background colours on one page.`,
      backgrounds.length,
    );
  }

  const longLines = sample.text.filter((x) => (x.lineLengthCh ?? 0) > t.lineLengthWarnCh);
  if (longLines.length) {
    add(
      'line-length',
      'warn',
      `${longLines.length} block(s) of running text exceed ${t.lineLengthWarnCh} characters per line (aim for 45–75).`,
      longLines.map((x) => x.lineLengthCh),
    );
  }
  const tiny = sample.text.filter((x) => x.chars > 0 && x.fontSize > 0 && x.fontSize < t.textMinPx);
  if (tiny.length) {
    add(
      'min-text-size',
      'error',
      `${tiny.length} text element(s) under ${t.textMinPx} px (Apple HIG minimum).`,
      distinct(tiny.map((x) => `${x.tag} ${x.fontSize}px`)).slice(0, 8),
    );
  }
  const smallBody = sample.text.filter((x) => x.chars > 80 && x.fontSize < t.bodyTextMinPx);
  if (smallBody.length) {
    add(
      'body-size',
      'warn',
      `${smallBody.length} paragraph(s) of running text under ${t.bodyTextMinPx} px.`,
      distinct(smallBody.map((x) => x.fontSize)),
    );
  }
  const tightBody = sample.text.filter(
    (x) => x.chars > 80 && x.leading > 0 && x.leading < t.bodyLeadingMin,
  );
  if (tightBody.length) {
    add(
      'body-leading',
      'warn',
      `${tightBody.length} paragraph(s) with line-height under ${t.bodyLeadingMin}.`,
      distinct(tightBody.map((x) => x.leading)),
    );
  }

  const tooSmall = sample.targets.filter(
    (x) => !x.inline && (x.width < t.targetMinPx || x.height < t.targetMinPx),
  );
  if (tooSmall.length) {
    add(
      'target-size',
      'error',
      `${tooSmall.length} interactive target(s) under ${t.targetMinPx}×${t.targetMinPx} px (WCAG 2.2 SC 2.5.8).`,
      tooSmall.slice(0, 10),
    );
  }
  if (phone) {
    const cramped = sample.targets.filter(
      (x) =>
        !x.inline &&
        (x.width < t.touchTargetPx || x.height < t.touchTargetPx) &&
        !(x.width < t.targetMinPx || x.height < t.targetMinPx),
    );
    if (cramped.length) {
      add(
        'touch-target',
        'warn',
        `${cramped.length} target(s) under ${t.touchTargetPx} px at phone width.`,
        cramped.slice(0, 10),
      );
    }
  }
  if (phone) {
    const small = sample.targets.filter(
      (x) =>
        !x.inline && x.x !== undefined && (x.width < t.touchTargetPx || x.height < t.touchTargetPx),
    );
    const close = [];
    for (const a of small) {
      for (const b of sample.targets) {
        if (a === b || b.inline || b.x === undefined) continue;
        const dx = Math.max(0, b.x - (a.x + a.width), a.x - (b.x + b.width));
        const dy = Math.max(0, b.y - (a.y + a.height), a.y - (b.y + b.height));
        // Overlapping or nested targets (a link around a button) are one target.
        if (dx === 0 && dy === 0) continue;
        if (Math.max(dx, dy) < t.targetSpacingPx) {
          close.push(`${a.name || a.tag} ↔ ${b.name || b.tag} (${Math.round(Math.max(dx, dy))}px)`);
          break;
        }
      }
    }
    if (close.length) {
      add(
        'target-spacing',
        'warn',
        `${close.length} small target(s) closer than ${t.targetSpacingPx} px to the next at phone width: a thumb hits both.`,
        close.slice(0, 10),
      );
    }
  }
  if ((sample.boxDepth ?? 0) >= t.boxDepthWarn) {
    add(
      'box-nesting',
      'taste',
      `Boxes nest ${sample.boxDepth} deep (a card in a card in a card): flatten with space or a divider.`,
      sample.deepestBox,
    );
  }
  if (sample.hiddenText?.length) {
    add(
      'motion-hidden',
      'warn',
      `${sample.hiddenText.length} text element(s) sit at opacity 0 with reduced motion on: an entrance that never runs must not hide content.`,
      sample.hiddenText.slice(0, 8),
    );
  }
  const glass = worstGlass(sample.glass ?? [], sample.viewport);
  if (glass.count > t.glassSurfacesMax || glass.share > t.glassShareMax) {
    add(
      'glass-budget',
      'warn',
      `Too much glass for one screen: ${glass.count} blurred surfaces covering ${Math.round(glass.share * 100)}% of it (GLASS-5 allows ${t.glassSurfacesMax} and ${t.glassShareMax * 100}%).`,
      sample.glass.slice(0, 10),
    );
  }
  if (sample.clipped?.length) {
    add(
      'text-clipped',
      'warn',
      `${sample.clipped.length} text block(s) cut off with no ellipsis or way to read the rest: ${sample.clipped
        .slice(0, 5)
        .map((c) => `${c.selector} "${c.text}" (${c.px}px)`)
        .join('; ')}.`,
      sample.clipped,
    );
  }
  if (sample.overflowX > 1) {
    add(
      'overflow-x',
      'error',
      `The page scrolls sideways by ${sample.overflowX} px at ${sample.viewport.width} px wide.`,
      sample.overflowers?.length ? sample.overflowers : undefined,
    );
  }

  const h1s = sample.headings.filter((h) => h.level === 1).length;
  if (h1s !== 1) add('heading-h1', 'warn', `${h1s} h1 elements; a page has exactly one.`);
  for (let i = 1; i < sample.headings.length; i++) {
    const prev = sample.headings[i - 1].level;
    const cur = sample.headings[i].level;
    if (cur > prev + 1) {
      add(
        'heading-order',
        'warn',
        `Heading level jumps from h${prev} to h${cur}.`,
        sample.headings[i].text,
      );
      break;
    }
  }
  if (sample.primaryActions.length >= t.primaryActionsWarn) {
    add(
      'primary-actions',
      'warn',
      `${sample.primaryActions.length} filled primary actions in the first screen: if everything is the primary, nothing is.`,
      sample.primaryActions.map((a) => a.name),
    );
  }

  const tk = sample.tokens ?? {};
  const same = [
    hueOf(tk.primary) !== null && Math.abs(hueOf(tk.primary) - TEMPLATE_FINGERPRINT.primaryHue) < 4,
    tk.radius === TEMPLATE_FINGERPRINT.radius,
    tk.fontDisplay === TEMPLATE_FINGERPRINT.fontDisplay,
    tk.fontSans === TEMPLATE_FINGERPRINT.fontSans,
  ].filter(Boolean).length;
  metrics.templateLikeness = same / 4;
  if (same >= 3) {
    add(
      'template-look',
      'warn',
      `${same} of 4 identity tokens (brand hue, radius, display face, text face) are still the scaffold's: the page will read as the template.`,
      tk,
    );
  }

  return { metrics, findings };
}

/** Pure: a Markdown summary of many linted samples (one row per page × viewport × theme). */
export function formatDesignReport(results) {
  const lines = [
    '# Design review — deterministic lint',
    '',
    '| Page | Viewport | Theme | Sizes | Families | Off-grid | Radii | Errors | Warnings |',
    '| ---- | -------- | ----- | ----- | -------- | -------- | ----- | ------ | -------- |',
  ];
  for (const r of results) {
    const errors = r.findings.filter((f) => f.severity === 'error').length;
    if (r.failure) {
      lines.push(
        `| ${r.url} | ${r.viewport.width}×${r.viewport.height} | ${r.theme} | — | — | — | — | 1 | 0 |`,
      );
      continue;
    }
    if (r.pass) {
      const w = r.findings.filter((f) => f.severity === 'warn').length;
      lines.push(
        `| ${r.url} (${r.pass}) | ${r.viewport.width}×${r.viewport.height} | ${r.theme} | — | — | — | — | ${errors} | ${w} |`,
      );
      continue;
    }
    const warns = r.findings.filter((f) => f.severity === 'warn').length; // taste findings are listed, not counted
    lines.push(
      `| ${r.url} | ${r.viewport.width}×${r.viewport.height} | ${r.theme} | ${r.metrics.fontSizes} | ${r.metrics.fontFamilies} | ${Math.round(r.metrics.offGridShare * 100)}% | ${r.metrics.radii} | ${errors} | ${warns} |`,
    );
  }
  lines.push('');
  for (const r of results) {
    // A moving scene is worth looking at even when nothing measurable is wrong.
    if (!r.findings.length && !r.screenshots?.length) continue;
    lines.push(
      `## ${r.url} · ${r.viewport.width}px · ${r.theme}${r.pass ? ` · ${r.pass} pass` : ''}`,
      '',
    );
    for (const f of r.findings) {
      lines.push(`- **${f.severity}** \`${f.rule}\` — ${f.message}`);
    }
    if (r.screenshot) lines.push('', `Screenshot: \`${r.screenshot}\``);
    if (r.screenshots?.length)
      lines.push('', `${r.pass === 'scroll' ? 'Scroll' : 'Moving'}: ${r.screenshots.map((s) => `\`${s}\``).join(', ')}`);
    lines.push('');
  }
  for (const r of results.filter((row) => row.failure)) {
    lines.push(
      '',
      `- ${r.url} (${r.viewport.width}×${r.viewport.height}, ${r.theme}): ${r.failure.stage}: ${r.failure.message}`,
    );
  }
  return lines.join('\n');
}
