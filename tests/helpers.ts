/**
 * Playwright test helpers shared across visual specs.
 *
 * CONVENTION (from issue #175 / mexico-weather lesson):
 *   E2E specs MUST NOT assert against repo-committed data snapshots. Their
 *   content can change via cron, not PR, so any spec that reads a live data
 *   file will break on the next refresh without any code change.
 *
 *   Use `mockDataRoutes` to replace same-origin data routes with deterministic
 *   fixture payloads before the first `page.goto()` call. Example:
 *
 *   ```ts
 *   import { mockDataRoutes } from '../helpers';
 *
 *   test('my spec', async ({ page }) => {
 *     await mockDataRoutes(page, {
 *       '/data/cities.json': [{ name: 'Guadalajara' }],
 *     });
 *     await page.goto('/search');
 *     // ...
 *   });
 *   ```
 */

import type { Page } from '@playwright/test';

type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue };

/**
 * Registers `page.route` intercepts that fulfill same-origin JSON requests
 * under `data/` with deterministic fixture payloads.
 *
 * @param page     The Playwright `Page` object.
 * @param overrides Map of URL glob → JSON payload. Keys are matched via
 *                  Playwright's route glob (e.g. `/data/cities.json`).
 */
export async function mockDataRoutes(
  page: Page,
  overrides: Record<string, JsonValue>,
): Promise<void> {
  for (const [urlPattern, payload] of Object.entries(overrides)) {
    await page.route(urlPattern, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(payload),
      }),
    );
  }
}

/** Use the same GitHub issues in dashboard screenshots and accessibility checks. */
export async function mockDashboardIssues(page: Page): Promise<void> {
  await page.route('https://api.github.com/repos/**/issues**', async (route) => {
    const url = new URL(route.request().url());
    const state = url.searchParams.get('state');

    const payload =
      state === 'open'
        ? [
            {
              id: 1,
              number: 1,
              title: 'Sample open issue',
              html_url: '#',
              state: 'open',
              user: { login: 'alice' },
              labels: [],
              created_at: '2026-01-01T00:00:00Z',
            },
            {
              id: 2,
              number: 2,
              title: 'Another open issue',
              html_url: '#',
              state: 'open',
              user: { login: 'bob' },
              labels: [{ id: 1, name: 'bug', color: 'd73a4a' }],
              created_at: '2026-01-02T00:00:00Z',
            },
          ]
        : [
            {
              id: 3,
              number: 3,
              title: 'Sample closed issue',
              html_url: '#',
              state: 'closed',
              user: { login: 'alice' },
              labels: [],
              created_at: '2025-12-15T00:00:00Z',
            },
          ];

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(payload),
    });
  });
}
