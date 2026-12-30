import { expect, test } from '@playwright/test';

// #552: the filter row could not wrap, so a phone scrolled sideways.
test('the property filter fits a 320 px screen, with each property and a long value', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/gallery/data-table/');
  const width = () => page.evaluate(() => document.documentElement.scrollWidth);
  const property = page.getByRole('combobox', { name: 'Filter property' }).first();
  const filter = page.getByRole('group', { name: 'Property filter' }).first();
  await property.scrollIntoViewIfNeeded();
  // The island hydrates when it comes into view: before that, Enter adds nothing.
  const island = page.locator('astro-island').filter({ has: filter }).first();
  await expect(island).not.toHaveAttribute('ssr');

  for (const name of await property.locator('option').allTextContents()) {
    await property.selectOption({ label: name });
    expect(await width(), `choosing ${name}`).toBeLessThanOrEqual(320);
  }

  await property.selectOption({ index: 0 });
  const value = filter.getByLabel('Filter value');
  await value.fill('w'.repeat(60));
  await value.press('Enter');
  await expect(filter.getByRole('button', { name: /^Remove filter/ })).toBeVisible();
  expect(await width(), 'with a long value').toBeLessThanOrEqual(320);
});
