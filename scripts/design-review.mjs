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
 *   --base <url>         site origin + base path (default http://localhost:4321)
 *   --pages <a,b>        paths to review (default /)
 *   --viewports <list>   WxH list (default 390x844,768x1024,1440x900)
 *   --themes <list>      light,dark (default both)
 *   --out <dir>          output folder (default design-review/, gitignored)
 *   --touch-target <px>  phone-width touch target warning threshold (default 44;
 *                        48 for projects that ship on Android)
 *   --strict             exit 1 when any `error` finding remains
 *
 * Needs Playwright's Chromium (`npx playwright install chromium` once, or
 * CHROMIUM_PATH=/path/to/chrome for a browser already on the machine). It
 * never runs in CI by default: CI minutes are a budget (AGENTS.md).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { collectDesignSample, formatDesignReport, lintDesignSample } from './lib/design-lint.mjs';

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
        const context = await browser.newContext({
          viewport,
          colorScheme: theme,
          reducedMotion: 'reduce',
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
            if (!response?.ok())
              throw new Error(response ? `HTTP ${response.status()}` : 'No HTTP response');
            stage = 'capture';
            await page.evaluate(() => document.fonts?.ready);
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

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
