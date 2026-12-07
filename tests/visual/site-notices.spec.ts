import { expect, test } from '@playwright/test';

test('layout responds to offline, privacy and install state without hydration', async ({
  page,
  context,
}) => {
  await page.goto('/');
  const offline = page.getByText("You're offline — using cached data.");
  await expect(offline).toBeHidden();
  await context.setOffline(true);
  await expect(offline).toBeVisible();
  await context.setOffline(false);
  await expect(offline).toBeHidden();

  const install = page.getByRole('button', { name: 'Install app' });
  await context.setOffline(true);
  await expect(offline).toBeVisible();
  await page.evaluate(() => {
    const prompt = new Event('beforeinstallprompt', { cancelable: true });
    Object.assign(prompt, {
      prompt: () => Promise.resolve(),
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });
    window.dispatchEvent(prompt);
  });
  await expect(install).toBeVisible();
  await install.click();
  await expect(install).toBeHidden();
  await context.setOffline(false);

  const notice = page.getByRole('button', { name: 'Got it' });
  if (await notice.isVisible()) {
    await notice.click();
    await page.reload();
    await expect(notice).toBeHidden();
  }
});

test('the update control activates the waiting version', async ({ page }) => {
  await page.goto('/gallery/pwa/');
  await page.getByRole('button', { name: 'Simulate SW update' }).first().click();
  const reload = page.getByRole('button', { name: 'Reload', exact: true });
  await expect(reload).toBeVisible();
  await reload.click();
  await expect(reload).toBeHidden();
});
