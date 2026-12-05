import { expect, test } from '@playwright/test';

test('finds SliderField and restores the filters after returning from its example', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/gallery/');

  const search = page.getByRole('searchbox', { name: 'Search components' });
  const category = page.getByRole('combobox', { name: 'Category', exact: true });
  await search.focus();
  await page.keyboard.type('SliderField');
  await category.selectOption('forms');
  await expect(page.getByRole('status').filter({ hasText: /^1 result$/ })).toBeVisible();
  const example = page.getByRole('link', { name: 'Form controls', exact: true });
  await example.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/gallery\/form-controls\/?$/);
  await page.goBack();
  await expect(search).toHaveValue('SliderField');
  await expect(category).toHaveValue('forms');
  await expect(example).toBeVisible();

  await search.fill('no-match-123');
  await expect(page.getByText('No components match these filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(search).toBeFocused();
  await expect(search).toBeEmpty();
  await expect(category).toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('keeps the index and detail links available without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/gallery/');
    await expect(page.getByRole('link', { name: 'Form controls', exact: true })).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Search components' })).toHaveCount(0);
  } finally {
    await context.close();
  }
});
