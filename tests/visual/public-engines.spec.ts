import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 527, height: 1015 }, reducedMotion: 'reduce' });

test('Glass changes from translucent to solid on a narrow screen', async ({ page }) => {
  await page.goto('/looks/glass/light.html');
  const toolbar = page.locator('.glassbar');
  const styles = () =>
    toolbar.evaluate((element) => {
      const css = getComputedStyle(element);
      return {
        filter:
          css.getPropertyValue('backdrop-filter') ||
          css.getPropertyValue('-webkit-backdrop-filter'),
        fill: css.backgroundColor,
      };
    });
  await expect.poll(async () => (await styles()).filter).toMatch(/blur\(20px\)/);
  const translucent = (await styles()).fill;
  await page.getByRole('checkbox', { name: 'Solid toolbar' }).check();
  await expect.poll(async () => (await styles()).filter).toBe('none');
  await expect.poll(async () => (await styles()).fill).not.toBe(translucent);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(527);
});

test('the Hero keeps its CSS fallback under reduced motion', async ({ page }) => {
  await page.goto('/blocks/hero-media/#hero-scene3d');
  const hero = page.locator('[data-kind="scene3d"]');
  await expect(hero.locator('.hm-plate').first()).toBeVisible();
  await expect(hero.locator('astro-island')).not.toHaveAttribute('ssr', '');
  await expect(hero.locator('canvas')).toHaveCount(0);
});

test.describe('with motion allowed', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });

  test('the Hero shows one picture: the CSS view leaves when WebGL has drawn', async ({ page }) => {
    await page.goto('/blocks/hero-media/');
    const hero = page.locator('.hm[data-kind="scene3d"]');
    await expect(hero.locator('.hm-scene')).toBeVisible();
    await hero.scrollIntoViewIfNeeded();
    // A browser without WebGL keeps the CSS view; that path is not under test here.
    const webgl = await page.evaluate(
      () => !!document.createElement('canvas').getContext('webgl2'),
    );
    test.skip(!webgl, 'no WebGL in this browser');
    await expect(hero.locator('canvas')).toHaveCount(1, { timeout: 15_000 });
    await expect(hero).toHaveAttribute('data-webgl', 'on', { timeout: 15_000 });
    await expect(hero.locator('.hm-scene')).toBeHidden();
  });
});
