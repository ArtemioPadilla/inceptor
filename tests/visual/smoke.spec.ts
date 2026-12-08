/**
 * Console-error smoke — blocks PRs on hydration mismatches, broken scripts,
 * and failed module loads. No baselines required; runs fast.
 *
 * Uses the console-guard fixture which automatically fails a test if any
 * browser console.error or uncaught pageerror is emitted during the page
 * load. See tests/fixtures/console-guard.ts for the allowlist.
 *
 * Route coverage: representative cross-section of the app — home, gallery
 * index, dashboard demo, docs, and one i18n route.
 */

import { test, expect } from '../fixtures/console-guard';
import { mockDashboardIssues } from '../helpers';

const ROUTES = ['/', '/gallery/', '/demos/dashboard/', '/docs/', '/es/'] as const;

for (const route of ROUTES) {
  test(`smoke — ${route} — no console errors`, async ({ page }) => {
    // Live badge services can leave lazy image requests pending on either home page.
    if (route === '/' || route === '/es/') {
      await page.route(
        (url) =>
          url.hostname === 'img.shields.io' ||
          (url.hostname === 'github.com' && url.pathname.endsWith('/badge.svg')),
        (request) =>
          request.fulfill({
            contentType: 'image/svg+xml',
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="20"/>',
          }),
      );
    }

    if (route === '/demos/dashboard/') {
      await mockDashboardIssues(page);
    }

    const response = await page.goto(route);
    expect(response?.ok(), `Expected ${route} to load`).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    if (route === '/demos/dashboard/') {
      await page.getByRole('region', { name: 'Key metrics' }).scrollIntoViewIfNeeded();
      // The issue from the mock appears only after the visible island hydrates.
      await expect(page.getByText('Sample open issue', { exact: true })).toBeVisible({
        timeout: 15_000,
      });
    }
  });
}
