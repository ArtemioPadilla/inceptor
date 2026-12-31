import { expect, test, type Page } from '@playwright/test';

/**
 * A first visit tests nothing here: the service worker takes over afterwards. It
 * answered any address it had not stored with the home page, among them every
 * one with a query and the demos under `/looks/`.
 */
async function comeBack(page: Page) {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 20_000 })
    .toBe(true);
}

test('a returning visitor gets the page they asked for', async ({ page }) => {
  await comeBack(page);
  for (const [path, heading] of [
    ['/gallery/data-table/?page=2', 'DataTable'],
    ['/demos/feedback/?sample=x', 'Feedback'],
    ['/looks/glass/light.html', 'Glass'],
  ]) {
    await page.goto(path!);
    await expect(page).toHaveTitle(new RegExp(heading!, 'i'));
  }
  const text = await page.goto('/llms.txt');
  expect(await text!.text()).toMatch(/^# /);
});

test('a returning visitor reads a stored page without a network, query and all', async ({
  page,
  context,
}) => {
  await comeBack(page);
  await context.setOffline(true);
  await page.goto('/gallery/data-table/?page=2');
  await expect(page).toHaveTitle(/DataTable/);
});
