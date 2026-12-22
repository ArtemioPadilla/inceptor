import { expect, test } from '@playwright/test';

test('finds a specific live example through the public demo index', async ({ page }) => {
  await page.goto('/demos/');
  await page.getByText('Components', { exact: true }).click();
  await page.getByRole('link', { name: 'SliderField', exact: true }).click();
  await expect(page).toHaveURL(/\/gallery\/form-controls\/#slider-field$/);
  await expect(
    page.locator('#slider-field').getByRole('slider', { name: 'Budget slider' }),
  ).toBeVisible();
});

test('opens a specific block and switches from its preview to its source', async ({ page }) => {
  await page.goto('/demos/');
  await page.getByText('Page blocks and app patterns', { exact: true }).click();
  await page.getByRole('link', { name: 'Dual sidebar', exact: true }).click();
  await expect(page).toHaveURL(/\/blocks\/app-layout\/#block-demo-app-layout-dual$/);
  const block = page.locator('#block-demo-app-layout-dual');
  await expect(block.getByRole('tab', { name: 'Preview' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  const code = block.getByRole('tab', { name: 'Code' });
  await code.click();
  await expect(code).toHaveAttribute('aria-selected', 'true');
  await expect(block.locator('[data-view-panel="code"]')).toBeVisible();
});

test('updates the demo budget and resets it through a command', async ({ page }) => {
  await page.goto('/demos/budget/');
  const island = page.locator('astro-island').filter({
    has: page.getByRole('heading', { name: 'Monthly budget' }),
  });
  await expect(island).not.toHaveAttribute('ssr', '');
  const amount = page.getByRole('textbox', { name: 'Budget (USD)' });
  await amount.fill('420');
  await amount.press('Enter');
  await expect(page.getByText('Budget selected: 420 USD')).toBeVisible();
  await page.getByRole('button', { name: 'Open budget commands' }).click();
  await page.getByRole('button', { name: 'Reset budget' }).click();
  await expect(page.getByText('Budget selected: 300 USD')).toBeVisible();
});

test('shows the three empty states and lets the visitor recover', async ({ page }) => {
  await page.goto('/gallery/feedback/#empty-state');
  const example = page.locator('#empty-state');
  // The island is hydrated when it scrolls into view: a choice made before that is lost.
  await example.scrollIntoViewIfNeeded();
  await expect(example.locator('astro-island[ssr]')).toHaveCount(0);
  await example.getByRole('combobox').selectOption('no-results');
  await expect(example.getByText('No matches for “export”')).toBeVisible();
  await example.getByRole('button', { name: 'Clear search' }).click();
  await expect(
    example.getByText('Search cleared. The sample issues are visible again.'),
  ).toBeVisible();
  await example.getByRole('combobox').selectOption('cleared');
  await expect(example.getByText('All issues reviewed')).toBeVisible();
});

test('previews a feedback report locally and redacts the page query', async ({ page }) => {
  const outbound: string[] = [];
  page.on('popup', () => outbound.push('popup'));
  page.on('request', (request) => {
    if (/api\.github\.com\/search\/issues/.test(request.url())) outbound.push(request.url());
  });
  await page.goto('/demos/feedback/?sample=private-query-value');
  await page.getByRole('button', { name: 'Report an issue' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Title' }).fill('Sample budget report');
  await dialog.getByRole('button', { name: 'Preview report' }).click();
  const preview = dialog.getByRole('region', { name: 'Local report preview' });
  await expect(preview).toContainText('Sample budget report');
  await expect(preview).toContainText('buildSha');
  await expect(preview).not.toContainText('private-query-value');
  expect(outbound).toEqual([]);
});

test('simulates and resets the offline notice', async ({ page }) => {
  await page.goto('/gallery/pwa/#example');
  await page.getByRole('button', { name: 'Simulate offline' }).first().click();
  await expect(page.getByText("You're offline — using cached data.")).toBeVisible();
  await page.getByRole('button', { name: 'Reset simulation' }).first().click();
  await expect(page.getByText("You're offline — using cached data.")).toBeHidden();
});

test('shows both contact API responses with no live request', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') requests.push(request.url());
  });
  await page.goto('/demos/api/#contact-preview');
  const email = page.getByLabel('Sample email address');
  const check = page.getByRole('button', { name: 'Check sample request' });
  const output = page.locator('[data-contact-response]');
  await email.fill('invalid');
  await check.click();
  await expect(output).toContainText('422 Unprocessable Entity');
  await email.fill('alex@example.com');
  await check.click();
  await expect(output).toContainText('200 OK');
  expect(requests).toEqual([]);
});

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
  await expect(
    compare.getByRole('link', { name: 'Open Material 3 Expressive demo' }),
  ).toHaveAttribute('href', /\/looks\/expressive\/light\.html$/);
  const frames = compare.locator('iframe');
  await expect(frames).toHaveCount(2);
  const glass = page.frameLocator('iframe[src*="/glass/"]');
  const expressive = page.frameLocator('iframe[src*="/expressive/"]');
  await expressive.getByRole('checkbox', { name: 'Review pending' }).check();
  await expect(expressive.getByRole('checkbox', { name: 'Review complete' })).toBeChecked();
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
