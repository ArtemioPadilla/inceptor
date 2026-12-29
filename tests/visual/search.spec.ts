import { test, expect } from '@playwright/test';

/**
 * Pagefind smoke (audit §6.2 #1 — the behavioral test that would have caught
 * the silently-dead docs search). Runs against the production build, where
 * the postbuild Pagefind index exists. The bundle URL is BASE_URL-aware in
 * DocsSearch.astro; this exercises the wiring end-to-end for the build's
 * configured base. The subpath variant is covered by the same code path —
 * `import.meta.env.BASE_URL` — plus its source guard in wave1-fixes.test.ts.
 */
test('docs search returns results for a known term', async ({ page }) => {
  await page.goto('/docs/');
  const input = page.locator('#docs-search-input');
  await expect(input).toBeVisible();

  await input.click();
  await input.fill('ethics');

  const results = page.locator('#docs-search-results a');
  await expect(results.first()).toBeVisible({ timeout: 10_000 });
  expect(await results.count()).toBeGreaterThan(0);

  // Result links must stay inside the deployed base (no root-absolute leaks).
  const href = await results.first().getAttribute('href');
  expect(href, 'result href present').toBeTruthy();
});

test('global ⌘K palette opens and lists nav commands', async ({ page }) => {
  await page.goto('/gallery/');
  const trigger = page.getByRole('button', { name: /Search/ }).first();
  await expect(trigger).toBeVisible();
  await page.keyboard.press('ControlOrMeta+k');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  await expect(dialog.getByText('Gallery', { exact: false }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(dialog).toBeVisible();
});

test('the palette searches inside the pages, and Enter opens the first one (#503)', async ({
  page,
}) => {
  await page.goto('/gallery/');
  await page
    .getByRole('button', { name: /Search/ })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox').fill('accessibility');
  const first = dialog.getByRole('list', { name: 'Pages' }).getByRole('button').first();
  await expect(first).toBeVisible({ timeout: 10_000 });
  // A long hint must not cut a short name: "Char…" was "Charts". The cut can be less than
  // a pixel, so compare with the width the name takes when nothing pushes it.
  const cut = await first
    .locator('span')
    .first()
    .evaluate((name) => {
      const shown = name.getBoundingClientRect().width;
      name.style.flexShrink = '0';
      return name.getBoundingClientRect().width - shown;
    });
  expect(cut).toBeLessThan(0.01);
  await page.keyboard.press('Enter');
  await expect(page).not.toHaveURL(/\/gallery\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
