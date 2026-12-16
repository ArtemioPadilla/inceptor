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
 *   --no-motion          skip the motion pass (reduced motion off, desktop)
 *   --no-narrow          skip the 320 px pass (sideways scroll only)
 *   --strict             exit 1 when any `error` finding remains
 *
 * Besides the screenshots at each width and theme (reduced motion on), a
 * motion pass reads how every control transitions with motion allowed
 * (playbook MOTION-2, MOTION-5), and a 320 px pass checks only that nothing
 * scrolls sideways on the narrowest phones (VIS-10).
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
  collectMotionSample,
  formatDesignReport,
  lintDesignSample,
  lintMotionSample,
} from './lib/design-lint.mjs';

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
    motion: !argv.includes('--no-motion'),
    narrow: !argv.includes('--no-narrow'),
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
  try {
    ({ chromium } = await import('@playwright/test'));
  } catch {
    console.error(
      '✗ design-review needs Playwright: npm i -D @playwright/test && npx playwright install chromium',
    );
    process.exit(2);
  }
  const out = resolve(opts.out);
  mkdirSync(out, { recursive: true });
  // CHROMIUM_PATH: use a preinstalled browser when Playwright's own is not downloaded.
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  );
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
    if (opts.motion) results.push(...(await motionPass(browser, opts)));
    if (opts.narrow) results.push(...(await narrowPass(browser, opts)));
    if (opts.states) await statesPass(browser, opts, out);
  } finally {
    await browser.close();
  }
  writeFileSync(join(out, 'report.json'), JSON.stringify(results, null, 2) + '\n');
  writeFileSync(join(out, 'report.md'), formatDesignReport(results) + '\n');
  console.log(
    `→ ${join(opts.out, 'report.md')} and ${results.filter((r) => r.screenshot).length} screenshot(s) in ${opts.out}/`,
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

/** Keyboard focus and hover, screenshotted for the critic (every state designed). */
async function statesPass(browser, opts, out) {
  const context = await browser.newContext({ viewport: DESKTOP, colorScheme: 'light' });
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
