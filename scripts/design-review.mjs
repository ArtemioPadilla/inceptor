#!/usr/bin/env node
/**
 * Design review capture (#design-review): screenshots + deterministic lint
 * for the pages of a running site, at phone, tablet and desktop widths, in
 * light and dark. The `momo` sub-agent (the design critic) reads the report
 * and looks at the screenshots; humans can too.
 *
 *   npm run build && npm run preview          # in one terminal
 *   npm run design:review -- --pages /,/about/
 *
 * Options:
 *   --base <url>         site origin + base path (default http://localhost:4321);
 *                        a file:// folder reviews design sketches from disk:
 *                        --base file://$PWD/docs/design/sketches/landing --pages /a-mapa.html
 *   --pages <a,b>        paths to review (default /)
 *   --viewports <list>   WxH list (default 390x844,768x1024,1440x900)
 *   --themes <list>      light,dark (default both)
 *   --out <dir>          output folder (default design-review/, gitignored)
 *   --touch-target <px>  phone-width touch target warning threshold (default 44;
 *                        48 for projects that ship on Android)
 *   --states             also screenshot keyboard focus (Tab ×3) and the
 *                        first primary action on hover, at desktop width
 *   --scroll             also photograph the page at 0, 25, 50, 75 and 100 % of its
 *                        scroll, and each [data-scroll-scene] at five points of
 *                        its way through the screen; desktop and a phone held
 *                        sideways (844x390), motion allowed
 *   --no-hover           skip the hover and focus pass (desktop)
 *   --no-motion          skip the motion pass (reduced motion off, desktop)
 *   --no-runtime         skip the runtime pass (moving scenes, console, requests)
 *   --allow-hosts <list> third-party hosts the page may call (default api.github.com)
 *   --no-narrow          skip the 320 px pass (sideways scroll only)
 *   --strict             exit 1 when any `error` finding remains
 *
 * At each width and theme (reduced motion on) it takes a screenshot, lints
 * what the browser computed (cut text, too much glass, among others) and
 * measures text contrast (axe-core). Besides those, a hover pass puts the
 * pointer and then the keyboard focus on one control of each style and reports
 * those that move their neighbours (MOTION-9), a motion pass reads how every control transitions with motion allowed
 * (playbook MOTION-2, MOTION-5), and a 320 px pass checks only that nothing
 * scrolls sideways on the narrowest phones (VIS-10). A runtime pass scrolls
 * the page with motion allowed, in each theme: it photographs every WebGL
 * scene (`<page>-moving-<theme>.png`), checks that it drew something, and
 * reports console errors, failed requests, broken images and third-party
 * hosts. `stamp.json` records the commit the review looked at.
 *
 * Needs Playwright's Chromium (`npx playwright install chromium` once, or
 * CHROMIUM_PATH=/path/to/chrome for a browser already on the machine). It
 * never runs in CI by default: CI minutes are a budget (AGENTS.md).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  collectDesignSample,
  collectHoverTargets,
  collectMotionSample,
  formatDesignReport,
  hoverPoint,
  lintContrast,
  lintDesignSample,
  lintHoverSample,
  lintMotionSample,
  neighbourBoxes,
  shiftedNeighbours,
} from './lib/design-lint.mjs';
import {
  DEFAULT_ALLOWED_HOSTS,
  canvasStats,
  lintRuntime,
  lintScroll,
  readStamp,
} from './lib/design-runtime.mjs';

export function parseArgs(argv) {
  const flag = (name, fallback) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
  };
  const list = (v) =>
    v
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  const viewports = list(flag('viewports', '390x844,768x1024,1440x900')).map((v) => {
    const m = /^(\d+)x(\d+)$/.exec(v);
    if (!m) throw new Error(`design-review: bad viewport "${v}" (expected WxH, e.g. 390x844)`);
    return { width: Number(m[1]), height: Number(m[2]) };
  });
  const touchTarget = Number(flag('touch-target', '44'));
  if (!Number.isFinite(touchTarget) || touchTarget < 24 || touchTarget > 96) {
    throw new Error('design-review: --touch-target must be a number of px between 24 and 96');
  }
  const themes = list(flag('themes', 'light,dark'));
  for (const theme of themes) {
    if (!['light', 'dark'].includes(theme)) throw new Error(`design-review: bad theme "${theme}"`);
  }
  const pages = list(flag('pages', '/'));
  if (!pages.length || !viewports.length || !themes.length)
    throw new Error('design-review: pages, viewports and themes must be nonempty');
  return {
    base: flag('base', 'http://localhost:4321').replace(/\/+$/, ''),
    pages,
    viewports,
    themes,
    out: flag('out', 'design-review'),
    touchTarget,
    states: argv.includes('--states'),
    hover: !argv.includes('--no-hover'),
    motion: !argv.includes('--no-motion'),
    narrow: !argv.includes('--no-narrow'),
    runtime: !argv.includes('--no-runtime'),
    scroll: argv.includes('--scroll'),
    allowHosts: list(flag('allow-hosts', DEFAULT_ALLOWED_HOSTS.join(','))),
    strict: argv.includes('--strict'),
  };
}

/** `/` → `home`, `/docs/intro/` → `docs-intro`. */
export function slugForPath(path) {
  const s = path.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-');
  return s || 'home';
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  let chromium;
  let AxeBuilder;
  try {
    ({ chromium } = await import('@playwright/test'));
    ({ default: AxeBuilder } = await import('@axe-core/playwright'));
  } catch {
    console.error(
      '✗ design-review needs Playwright and axe: npm i -D @playwright/test @axe-core/playwright && npx playwright install chromium',
    );
    process.exit(2);
  }
  const out = resolve(opts.out);
  mkdirSync(out, { recursive: true });
  // CHROMIUM_PATH: use a preinstalled browser when Playwright's own is not downloaded.
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  );
  const stamp = readStamp();
  const results = [];
  const screenshots = new Set();
  try {
    for (const theme of opts.themes) {
      for (const viewport of opts.viewports) {
        // Phone widths are touch screens: emulate touch so `pointer: coarse`
        // rules (44 px targets) apply as they do on a real phone.
        const phone = viewport.width <= 480;
        const context = await browser.newContext({
          viewport,
          colorScheme: theme,
          reducedMotion: 'reduce',
          hasTouch: phone,
          isMobile: phone,
        });
        // The layout's no-flash script reads localStorage first: pin the theme.
        await context.addInitScript((t) => {
          try {
            localStorage.setItem('theme', t);
          } catch {
            /* storage blocked: colorScheme still applies */
          }
        }, theme);
        const page = await context.newPage();
        for (const path of opts.pages) {
          const url = `${opts.base}${path.startsWith('/') ? path : `/${path}`}`;
          let stage = 'navigation';
          try {
            const response = await page.goto(url, {
              waitUntil: 'load',
              timeout: 30_000,
            });
            if (!response?.ok() && !url.startsWith('file:'))
              throw new Error(response ? `HTTP ${response.status()}` : 'No HTTP response');
            stage = 'capture';
            await page.evaluate(() => document.fonts?.ready);
            await page.addStyleTag({ content: HIDE_TRANSIENT });
            const name = `${slugForPath(path)}-${viewport.width}-${theme}.png`;
            let shot = name;
            for (let index = 2; screenshots.has(shot); index++) shot = `${index}-${name}`;
            screenshots.add(shot);
            await page.screenshot({ path: join(out, shot), fullPage: true, timeout: 30_000 });
            stage = 'analysis';
            const sample = await page.evaluate(collectDesignSample);
            const { metrics, findings } = lintDesignSample(sample, {
              thresholds: { touchTargetPx: opts.touchTarget },
            });
            const axe = new AxeBuilder({ page }).withRules(['color-contrast']);
            findings.push(...lintContrast(await axe.analyze()));
            results.push({ url: path, viewport, theme, metrics, findings, screenshot: shot });
          } catch (err) {
            results.push({
              url: path,
              viewport,
              theme,
              failure: { stage, message: err.message.split('\n')[0] },
              findings: [],
            });
          }
        }
        await context.close();
      }
    }
    if (opts.hover) results.push(...(await hoverPass(browser, opts)));
    if (opts.motion) results.push(...(await motionPass(browser, opts)));
    if (opts.narrow) results.push(...(await narrowPass(browser, opts)));
    if (opts.runtime) results.push(...(await runtimePass(browser, opts, out)));
    if (opts.scroll) results.push(...(await scrollPass(browser, opts, out)));
    if (opts.states) await statesPass(browser, opts, out);
  } finally {
    await browser.close();
  }
  writeFileSync(join(out, 'stamp.json'), JSON.stringify(stamp, null, 2) + '\n');
  writeFileSync(join(out, 'report.json'), JSON.stringify(results, null, 2) + '\n');
  writeFileSync(join(out, 'report.md'), formatDesignReport(results) + '\n');
  console.log(
    `→ ${join(opts.out, 'report.md')} and ${results.flatMap((r) => r.screenshot ?? r.screenshots ?? []).length} screenshot(s) in ${opts.out}/`,
  );
  const errors = results.flatMap((r) => r.findings).filter((f) => f.severity === 'error').length;
  if (results.some((r) => r.failure) || (opts.strict && errors)) process.exitCode = 1;
}

/**
 * First-visit notices (a privacy note, an install prompt) are fixed over the
 * content: a screenshot would show them on top of whatever they cover. Mark
 * them `data-transient-notice` and the review leaves them out.
 */
const HIDE_TRANSIENT = '[data-transient-notice]{display:none!important}';

const urlOf = (opts, path) => `${opts.base}${path.startsWith('/') ? path : `/${path}`}`;
const DESKTOP = { width: 1440, height: 900 };

/** Control styles tried per page: past this a page is a catalogue, and the report says so. */
const HOVER_LIMIT = 60;

/**
 * Desktop, light: hover and then focus one control of each style, and read
 * whether what surrounds it moved (MOTION-9). Transitions are off, so the end
 * state is there at the next frame.
 */
async function hoverPass(browser, opts) {
  const context = await browser.newContext({
    viewport: DESKTOP,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const rows = [];
  const settle = () =>
    page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 30))),
    );
  const away = () => page.mouse.move(DESKTOP.width - 1, DESKTOP.height - 1);
  for (const path of opts.pages) {
    const row = { url: path, viewport: DESKTOP, theme: 'light', pass: 'hover' };
    try {
      const url = urlOf(opts, path);
      const response = await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
      if (!response?.ok() && !url.startsWith('file:'))
        throw new Error(response ? `HTTP ${response.status()}` : 'No HTTP response');
      await page.evaluate(() => document.fonts?.ready);
      await page.addStyleTag({
        content: `${HIDE_TRANSIENT}*,*::before,*::after{transition:none!important}`,
      });
      await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
      const { targets, skipped } = await page.evaluate(collectHoverTargets, HOVER_LIMIT);
      // A key press first: focus() then matches :focus-visible, as Tab would.
      await page.keyboard.press('Shift');
      const shifts = [];
      const unmeasured = [];
      for (const { id, name, pointer } of targets) {
        const control = page.locator(`[data-design-probe="${id}"]`);
        const boxes = (fresh) => page.evaluate(neighbourBoxes, { target: id, fresh });
        try {
          await away();
          const point = await page.evaluate(hoverPoint, id);
          if (pointer && !point) unmeasured.push(name);
          const hover = () => page.mouse.move(point.x, point.y);
          for (const [state, enter, leave] of [
            ...(pointer && point ? [['hover', hover, away]] : []),
            ['focus', () => control.focus({ timeout: 1_000 }), () => control.blur()],
          ]) {
            await settle();
            const before = await boxes(true);
            await enter();
            await settle();
            const during = await boxes(false);
            await leave();
            await settle();
            const moved = shiftedNeighbours(before, during, await boxes(false));
            if (moved.length) shifts.push({ target: name, state, moved });
          }
          await page.keyboard.press('Escape'); // close what a hover or focus opened
        } catch {
          if (!unmeasured.includes(name)) unmeasured.push(name); // gone or not focusable
        }
      }
      rows.push({
        ...row,
        ...lintHoverSample({ url: path, tried: targets.length, shifts, unmeasured, skipped }),
      });
    } catch (err) {
      rows.push({
        ...row,
        failure: { stage: 'hover', message: err.message.split('\n')[0] },
        findings: [],
      });
    }
  }
  await context.close();
  return rows;
}

/** Motion allowed, desktop, light: how controls transition and what loops (MOTION-2, -3, -5). */
async function motionPass(browser, opts) {
  const context = await browser.newContext({
    viewport: DESKTOP,
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  });
  const page = await context.newPage();
  const rows = [];
  for (const path of opts.pages) {
    try {
      const url = urlOf(opts, path);
      const response = await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
      if (!response?.ok() && !url.startsWith('file:')) throw new Error(response ? `HTTP ${response.status()}` : 'No HTTP response');
      const { metrics, findings } = lintMotionSample(await page.evaluate(collectMotionSample));
      rows.push({ url: path, viewport: DESKTOP, theme: 'light', pass: 'motion', metrics, findings });
    } catch (err) {
      rows.push({
        url: path,
        viewport: DESKTOP,
        theme: 'light',
        pass: 'motion',
        failure: { stage: 'motion', message: err.message.split('\n')[0] },
        findings: [],
      });
    }
  }
  await context.close();
  return rows;
}

/** The narrowest phones (320 px): sideways scroll only (VIS-10). */
async function narrowPass(browser, opts) {
  const viewport = { width: 320, height: 640 };
  const context = await browser.newContext({ viewport, colorScheme: 'light', reducedMotion: 'reduce' });
  const page = await context.newPage();
  const rows = [];
  for (const path of opts.pages) {
    try {
      const url = urlOf(opts, path);
      const response = await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
      if (!response?.ok() && !url.startsWith('file:')) throw new Error(response ? `HTTP ${response.status()}` : 'No HTTP response');
      await page.evaluate(() => document.fonts?.ready);
      const { metrics, findings } = lintDesignSample(await page.evaluate(collectDesignSample));
      rows.push({
        url: path,
        viewport,
        theme: 'light',
        pass: 'narrow',
        metrics,
        findings: findings.filter((f) => f.rule === 'overflow-x'),
      });
    } catch (err) {
      rows.push({
        url: path,
        viewport,
        theme: 'light',
        pass: 'narrow',
        failure: { stage: 'narrow', message: err.message.split('\n')[0] },
        findings: [],
      });
    }
  }
  await context.close();
  return rows;
}

/** The WebGL scenes of a page: HeroMedia's `scene3d` marks its container with `.hm-webgl`. */
const SCENE = '.hm-webgl';
/** Three.js is loaded on demand and a software GPU is slow: give a scene this long to draw. */
const SCENE_TIMEOUT_MS = 15_000;

/** Is anything drawn? The canvas alone, over the page background, reduced to 160×100. */
async function measureCanvas(page, canvas) {
  const style = await page.addStyleTag({
    content: `*{visibility:hidden!important}${SCENE} canvas{visibility:visible!important}`,
  });
  const png = (await canvas.screenshot({ timeout: 30_000 })).toString('base64');
  await style.evaluate((el) => el.remove());
  // The browser decodes its own screenshot: generated projects need no image library.
  const data = await page.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const ctx = new OffscreenCanvas(160, 100).getContext('2d');
    ctx.drawImage(bitmap, 0, 0, 160, 100);
    return Array.from(ctx.getImageData(0, 0, 160, 100).data);
  }, png);
  return canvasStats(data);
}

/** Motion allowed, desktop, each theme: what moves, and what breaks while it does. */
async function runtimePass(browser, opts, out) {
  const rows = [];
  for (const theme of opts.themes) {
    const context = await browser.newContext({
      viewport: DESKTOP,
      colorScheme: theme,
      reducedMotion: 'no-preference',
    });
    await context.addInitScript((t) => {
      // Hero3D keeps its CSS view on a software GPU, which is what most review
      // machines have: draw the scene here anyway, or nobody reviews it.
      window.__forceWebgl = true;
      try {
        localStorage.setItem('theme', t);
      } catch {
        /* storage blocked: colorScheme still applies */
      }
    }, theme);
    for (const path of opts.pages) {
      const row = { url: path, viewport: DESKTOP, theme, pass: 'runtime' };
      const page = await context.newPage();
      const sample = { consoleErrors: [], requests: [], brokenImages: [], scenes: [] };
      page.on('console', (m) => m.type() === 'error' && sample.consoleErrors.push(m.text()));
      page.on('pageerror', (e) => sample.consoleErrors.push(String(e)));
      page.on('response', (r) => sample.requests.push({ url: r.url(), status: r.status() }));
      page.on('requestfailed', (r) =>
        sample.requests.push({ url: r.url(), failure: r.failure()?.errorText ?? 'failed' }),
      );
      try {
        const url = urlOf(opts, path);
        const response = await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
        if (!response?.ok() && !url.startsWith('file:'))
          throw new Error(response ? `HTTP ${response.status()}` : 'No HTTP response');
        await page.addStyleTag({ content: HIDE_TRANSIENT });
        // One screen at a time, so `client:visible` islands and lazy images load.
        await page.evaluate(async () => {
          for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
            scrollTo({ top: y, behavior: 'instant' });
            await new Promise((done) => setTimeout(done, 120));
          }
        });
        await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
        sample.origin = new URL(url).origin;
        sample.webgl = await page.evaluate(
          () => !!document.createElement('canvas').getContext('webgl2'),
        );
        const screenshots = [];
        for (const scene of await page.locator(SCENE).all()) {
          await scene.scrollIntoViewIfNeeded();
          const canvas = scene.locator('canvas').first();
          const found = await canvas
            .waitFor({ state: 'visible', timeout: sample.webgl ? SCENE_TIMEOUT_MS : 1 })
            .then(() => true)
            .catch(() => false);
          if (found) await page.waitForTimeout(500); // past the first frames
          // The whole section, as people see it: an overlap shows here.
          const n = sample.scenes.length + 1;
          const shot = `${slugForPath(path)}-moving${n > 1 ? `-${n}` : ''}-${theme}.png`;
          const section = page.locator('section').filter({ has: scene }).last();
          await ((await section.count()) ? section : scene).screenshot({ path: join(out, shot) });
          screenshots.push(shot);
          sample.scenes.push(
            found ? { found, ...(await measureCanvas(page, canvas)) } : { found: false },
          );
        }
        sample.brokenImages = await page.evaluate(() =>
          [...document.images]
            .filter((i) => i.currentSrc && i.complete && i.naturalWidth === 0)
            .map((i) => i.currentSrc.slice(0, 200)),
        );
        rows.push({ ...row, ...lintRuntime(sample, opts), screenshots });
      } catch (err) {
        rows.push({
          ...row,
          failure: { stage: 'runtime', message: err.message.split('\n')[0] },
          findings: [],
        });
      }
      await page.close();
    }
    await context.close();
  }
  return rows;
}

const STOPS = [0, 0.25, 0.5, 0.75, 1];
/** A phone held sideways: the short screen is where a pinned scene breaks. */
const SCROLL_VIEWPORTS = [DESKTOP, { width: 844, height: 390 }];

/** What scrolling tells: five moments of the page and of each scroll-driven scene. */
async function scrollPass(browser, opts, out) {
  const rows = [];
  for (const viewport of SCROLL_VIEWPORTS) {
    const phone = viewport.height <= 480;
    const context = await browser.newContext({
      viewport,
      colorScheme: 'light',
      reducedMotion: 'no-preference',
      hasTouch: phone,
      isMobile: phone,
    });
    for (const path of opts.pages) {
      const row = { url: path, viewport, theme: 'light', pass: 'scroll' };
      const page = await context.newPage();
      try {
        const url = urlOf(opts, path);
        const response = await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
        if (!response?.ok() && !url.startsWith('file:'))
          throw new Error(response ? `HTTP ${response.status()}` : 'No HTTP response');
        await page.evaluate(() => document.fonts?.ready);
        await page.addStyleTag({ content: HIDE_TRANSIENT });
        const screenshots = [];
        const shoot = async (y, name) => {
          await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
          await page.waitForTimeout(100); // the scroll timeline updates on the next frame
          await page.screenshot({ path: join(out, name) });
          screenshots.push(name);
        };
        const base = `${slugForPath(path)}-scroll-${viewport.width}`;
        const height = await page.evaluate(
          () => document.documentElement.scrollHeight - innerHeight,
        );
        // A page that fits the screen has one moment, not five.
        for (const at of height < 10 ? [0] : STOPS)
          await shoot(height * at, `${base}-${at * 100}.png`);
        const scenes = [];
        const found = await page.locator('[data-scroll-scene]').all();
        for (const [i, scene] of found.entries()) {
          // From its first pixel on screen to its last, within the page.
          const [from, to] = await scene.evaluate((el) => {
            const box = el.getBoundingClientRect();
            const max = document.documentElement.scrollHeight - innerHeight;
            const clamp = (y) => Math.min(max, Math.max(0, y + scrollY));
            return [clamp(box.top - innerHeight), clamp(box.bottom)];
          });
          const stops = [];
          for (const at of STOPS) {
            await shoot(from + (to - from) * at, `${base}-scene-${i + 1}-${at * 100}.png`);
            stops.push(
              await scene.evaluate((el) =>
                el
                  .getAnimations({ subtree: true })
                  .filter((a) => a.timeline && a.timeline !== document.timeline)
                  .map((a) => a.effect?.getComputedTiming().progress ?? 0),
              ),
            );
          }
          const still = await scene.evaluate(
            (el) => getComputedStyle(el).getPropertyValue('--scroll-moment').trim() === 'none',
          );
          scenes.push({ stops, still });
        }
        const sample = await page.evaluate(() => ({
          supported: CSS.supports('animation-timeline: view()'),
          overflowX: Math.max(
            0,
            document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        }));
        rows.push({ ...row, ...lintScroll({ ...sample, scenes }), screenshots });
      } catch (err) {
        rows.push({
          ...row,
          failure: { stage: 'scroll', message: err.message.split('\n')[0] },
          findings: [],
        });
      }
      await page.close();
    }
    await context.close();
  }
  return rows;
}

/** Keyboard focus and hover, screenshotted for the critic (every state designed). */
async function statesPass(browser, opts, out) {
  const context = await browser.newContext({
    viewport: DESKTOP,
    colorScheme: 'light',
    reducedMotion: 'reduce', // a moving hero would make these shots differ from run to run
  });
  const page = await context.newPage();
  for (const path of opts.pages) {
    try {
      await page.goto(urlOf(opts, path), { waitUntil: 'load', timeout: 30_000 });
      for (let i = 1; i <= 3; i++) {
        await page.keyboard.press('Tab');
        await page.screenshot({ path: join(out, `${slugForPath(path)}-focus-${i}.png`) });
      }
      const primary = await page.evaluateHandle(() => {
        const bg = getComputedStyle(document.documentElement).getPropertyValue('--primary');
        const probe = document.createElement('i');
        probe.style.backgroundColor = bg;
        document.body.append(probe);
        const want = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return [...document.querySelectorAll('a[href], button')].find((el) => {
          const r = el.getBoundingClientRect();
          return (
            getComputedStyle(el).backgroundColor === want &&
            r.width > 0 &&
            r.top >= 0 &&
            r.bottom <= window.innerHeight &&
            el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false
          );
        });
      });
      const el = primary.asElement();
      if (el) {
        await el.hover({ timeout: 5_000 });
        await page.screenshot({ path: join(out, `${slugForPath(path)}-hover.png`) });
      }
    } catch (err) {
      console.warn(`design-review: states for ${path}: ${err.message.split('\n')[0]}`);
    }
  }
  await context.close();
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
