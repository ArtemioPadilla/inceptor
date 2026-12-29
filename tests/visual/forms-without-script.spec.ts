import { test, expect } from '@playwright/test';

/** Sent before its script runs, a form put what was written in the address (#505). */
test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of ['/contact/', '/login/', '/blocks/login/']) {
    test(`${path} says why and sends nothing`, async ({ page }) => {
      await page.goto(path);
      const form = page.locator('main form').first();
      await expect(form.locator('[type="submit"]')).toBeDisabled();
      // Not getByText: Playwright does not look for text inside a noscript.
      await expect(form.locator('noscript p')).toBeVisible();
      await form.locator('input[type="email"]').fill('ada@example.com');
      await form.locator('input[type="email"]').press('Enter');
      expect(new URL(page.url()).search).toBe('');
    });
  }
});

test('when the script never comes, the form says so to whoever is in it', async ({ page }) => {
  await page.route(/LoginForm[^/]*\.js/, (route) => route.abort());
  await page.goto('/login/');
  const note = page.getByText('This form is not ready');
  await expect(note).toBeHidden();
  await page.getByLabel('Email').focus();
  await expect(note).toBeVisible({ timeout: 8_000 });
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeDisabled();
});
