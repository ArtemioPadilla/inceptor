import { expect, test } from '@playwright/test';

test('compares directions, exposes the glass fallback and restores selections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 527, height: 1015 });
  await page.emulateMedia({ contrast: 'no-preference' });
  await page.goto('/looks/');
  const compare = page.getByRole('region', { name: 'Compare design directions' });
  await expect(compare.getByRole('link', { name: 'Open Glass UI demo' })).toHaveAttribute(
    'href',
    /\/looks\/glass\/light\.html$/,
  );
  await expect(compare.getByRole('link', { name: 'Open Material 3 Expressive demo' })).toHaveAttribute(
    'href',
    /\/looks\/expressive\/light\.html$/,
  );
  const frames = compare.locator('iframe');
  await expect(frames).toHaveCount(2);
  const glass = page.frameLocator('iframe[src*="/glass/"]');
  const toolbar = glass.locator('.glassbar');
  await expect(toolbar).toHaveCSS('backdrop-filter', /blur\(20px\)/);
  await glass.getByLabel('Solid toolbar').check();
  await expect(toolbar).toHaveCSS('backdrop-filter', 'none');
  await glass.getByLabel('Solid toolbar').uncheck();
  await page.emulateMedia({ contrast: 'more' });
  await expect(toolbar).toHaveCSS('backdrop-filter', 'none');
  await compare.getByLabel('Second direction').selectOption('workspace');
  await compare.getByLabel('Preview theme').selectOption('dark');
  await expect(frames.nth(1)).toHaveAttribute('src', /workspace\/dark\.html$/);
  await page.reload();
  await expect(compare.getByLabel('Second direction')).toHaveValue('workspace');
  await expect(compare.getByLabel('Preview theme')).toHaveValue('dark');
});

for (const route of [
  'looks/',
  'gallery/form-controls/',
  'gallery/pwa/',
  'gallery/toast/',
  'docs/how-we-work/design-system/',
]) {
  test(`${route} fits a 320 px viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 850 });
    await page.goto('/' + route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('App Layout navigation works when the other page opts out of transitions', async ({
  page,
}) => {
  const uncaught: string[] = [];
  page.on('pageerror', (error) => uncaught.push(error.message));
  await page.route('**/transition-optout.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Plain destination</title><h1>Plain destination</h1>',
    }),
  );
  await page.goto('/blocks/');
  await page.getByRole('link', { name: 'App Layout sidebar variants' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /App Layout/ })).toBeVisible();
  await page.evaluate(() => {
    const link = Object.assign(document.createElement('a'), {
      href: new URL('../../transition-optout.html', location.href).href,
      textContent: 'Plain destination',
    });
    document.querySelector('main')!.prepend(link);
  });
  await page.getByRole('link', { name: 'Plain destination' }).click();
  await expect(page.getByRole('heading', { name: 'Plain destination' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: /App Layout/ })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Plain destination' })).toBeVisible();
  expect(uncaught).toEqual([]);
});
