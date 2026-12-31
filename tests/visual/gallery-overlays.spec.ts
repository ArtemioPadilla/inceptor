import { expect, test } from '@playwright/test';
import { galleryManifest } from '../../src/content/gallery';

/**
 * Every demo that says it opens something is opened once, and the page must not
 * throw. A context menu whose label crashed on opening sat on the gallery because
 * nothing ever opened it (#511).
 */
for (const { slug } of galleryManifest) {
  test(`${slug}: everything that opens, opens without errors`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(`/gallery/${slug}/`);

    // Demos wake when they are seen.
    for (const island of await page.locator('astro-island').all()) {
      await island.evaluate((el) => (el.firstElementChild ?? el).scrollIntoView());
    }
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);

    // The page's own header and footer are not demos.
    const demos = page.locator('main');
    for (const trigger of await demos.locator('[aria-haspopup]').all()) {
      if (!(await trigger.isVisible()) || !(await trigger.isEnabled())) continue;
      // Its own limit, so a popup that stays open is named instead of the whole test.
      await trigger.click({ timeout: 15_000 });
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape'); // a popup over a popup
    }
    for (const area of await demos.getByText(/right[- ]click/i).all()) {
      if (!(await area.isVisible())) continue;
      await area.click({ button: 'right' });
      await page.keyboard.press('Escape');
    }

    expect(errors).toEqual([]);
  });
}
