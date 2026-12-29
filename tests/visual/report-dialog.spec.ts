import { test, expect } from '@playwright/test';

/**
 * A `<form method="dialog">` with one text field and no submit button closes on Enter in
 * a real browser, which jsdom does not do (#504).
 */
test('Enter in the title of a report sends it instead of closing the dialog', async ({ page }) => {
  await page.addInitScript(() => {
    window.open = (url) => {
      document.documentElement.dataset.opened = String(url);
      return null;
    };
  });
  await page.route('https://api.github.com/**', (route) => route.abort());
  await page.goto('/gallery/');
  await page.getByRole('button', { name: 'Report an issue' }).click();
  const dialog = page.getByRole('dialog', { includeHidden: false });
  const title = dialog.getByRole('textbox', { name: 'Title' });

  await title.press('Enter');
  await expect(title).toBeFocused();

  await title.fill('Menu overlaps');
  await title.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-opened', /title=Menu\+overlaps/);
});
