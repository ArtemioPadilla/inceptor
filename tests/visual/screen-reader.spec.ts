import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import { mockDashboardIssues } from '../helpers';
import { checkAriaInvariants, readFocusFacts } from '../../scripts/lib/aria-invariants.mjs';
import {
  announcementsMatching,
  classifyAnnouncements,
  installLiveRegionObserver,
  type Announcement,
} from '../../scripts/lib/live-announcements.mjs';

/**
 * Screen-reader smoke (#353), beside the axe gate in a11y.spec.ts and over the
 * same routes. axe checks attributes element by element; this checks what a
 * screen-reader user meets at page level:
 *
 *  - layer 3, the accessibility tree (`page.ariaSnapshotJSON()`) through the
 *    invariants of scripts/lib/aria-invariants.mjs: one main, one h1, named
 *    controls and dialogs, distinct navigation labels, nothing focused inside
 *    aria-hidden or inert;
 *  - layer 2, what the page ANNOUNCES on its own (scripts/lib/live-announcements.mjs):
 *    no sentence twice, no assertive interruption that is not an error.
 *
 * Layer 1 (the virtual screen reader for component tests) lives in
 * src/tests/screen-reader.ts and runs in `npm run test`.
 *
 * Runs wherever the visual/a11y smoke runs (visual.yml: dispatch + weekly), so
 * it adds no per-PR CI cost. Locally: `npm run build && npm run a11y:sr`.
 */

const routes = [
  '/',
  '/gallery/',
  '/demos/dashboard/',
  '/docs/',
  '/login/',
  '/contact/',
  '/gallery/toast/',
];

// Known upstream issue, NOT ours, mirroring the allowlist in a11y.spec.ts:
// @base-ui-components/react 1.0.0-rc.0's NumberField generates its own input id,
// so <FormLabel htmlFor> inside <FormControl> (the money field of the
// /gallery/ field-type demo) names nothing. Remove when Base UI leaves rc.
const isUpstreamBaseUi = (route: string, line: string) =>
  route === '/gallery/' &&
  /^\[named-controls\] textbox has no accessible name \(main > article > group > textbox\)$/.test(
    line,
  );

/** Every announcement of every document in the context, tagged with its URL. */
async function watchAnnouncements(context: BrowserContext) {
  const entries: (Announcement & { url: string })[] = [];
  await context.exposeBinding('__liveAnnounce', ({ frame }, entry: Announcement) => {
    entries.push({ ...entry, url: frame.url() });
  });
  await context.addInitScript(installLiveRegionObserver);
  return entries;
}

async function ariaTreeViolations(page: Page) {
  const tree = await page.ariaSnapshotJSON();
  const focus = await page.evaluate(readFocusFacts);
  return checkAriaInvariants(tree, { focus }).map((v) => `[${v.invariant}] ${v.message}`);
}

async function settle(page: Page, route: string) {
  await page.goto(route);
  await page.waitForLoadState('networkidle');
  // Islands hydrate on idle/visible; give late live regions (toasts, banners) a beat.
  await page.waitForTimeout(500);
}

for (const route of routes) {
  test(`screen reader — ${route}`, async ({ context, page }) => {
    const entries = await watchAnnouncements(context);
    if (route === '/demos/dashboard/') await mockDashboardIssues(page);
    await settle(page, route);

    const tree = (await ariaTreeViolations(page)).filter((line) => !isUpstreamBaseUi(route, line));
    expect(tree, `${route}: accessibility-tree invariants`).toEqual([]);

    const announced = classifyAnnouncements(entries).map((v) => v.message);
    expect(announced, `${route}: live-region announcements`).toEqual([]);
  });
}

test('screen reader — a dashboard rate limit is announced politely', async ({ context, page }) => {
  const entries = await watchAnnouncements(context);
  await page.route('https://api.github.com/repos/**/issues**', (route) =>
    route.fulfill({ status: 429, json: { message: 'Rate limit exceeded' } }),
  );
  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.status() === 429 && new URL(response.url()).searchParams.get('state') === 'open',
    ),
    page.goto('/demos/dashboard/'),
  ]);

  const message = /GitHub rate limit reached/;
  await expect(page.getByRole('status').filter({ hasText: message })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  await expect
    .poll(() => announcementsMatching(entries, message, { politeness: 'polite' }))
    .toHaveLength(1);
  expect(announcementsMatching(entries, message, { politeness: 'assertive' })).toHaveLength(0);
  expect(classifyAnnouncements(entries).map((violation) => violation.message)).toEqual([]);
});

test('screen reader — a toast is announced once, politely; an error toast once, assertively', async ({
  context,
  page,
}) => {
  const entries = await watchAnnouncements(context);
  await settle(page, '/gallery/toast/');

  // The page renders the demo twice (each island has its own Toaster): drive the first.
  await page.getByRole('button', { name: 'Fire toast', exact: true }).first().click();
  await expect(page.getByText('Toast fired!')).toBeVisible();
  await page.getByRole('button', { name: 'Fire error toast', exact: true }).first().click();
  await expect(page.getByText('Something went wrong').first()).toBeVisible();
  await page.waitForTimeout(500);

  expect(announcementsMatching(entries, /Toast fired!/)).toHaveLength(1);
  expect(announcementsMatching(entries, /Toast fired!/, { politeness: 'polite' })).toHaveLength(1);
  // #375: toast() maps the destructive variant to Base UI's priority 'high'.
  expect(announcementsMatching(entries, /Something went wrong/)).toHaveLength(1);
  expect(
    announcementsMatching(entries, /Something went wrong/, { politeness: 'assertive' }),
  ).toHaveLength(1);
  expect(classifyAnnouncements(entries).map((v) => v.message)).toEqual([]);

  // Focus never lands somewhere a screen reader cannot follow.
  expect(await ariaTreeViolations(page)).toEqual([]);
});
