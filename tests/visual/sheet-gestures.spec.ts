import { expect, test, type Page } from '@playwright/test';

/**
 * Dragging a sheet with a finger. Real touch events, because the bug this
 * guards against was invisible with simulated ones: a browser sends no click
 * after a touch drag, and the sheet waited for that click to close.
 */
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const sheet = (page: Page) => page.getByRole('dialog', { name: 'Filters' });

async function open(page: Page) {
  await page.goto('/gallery/advanced/');
  // The gallery renders the demo twice (light and dark preview).
  await page.getByRole('button', { name: 'Open from below' }).first().click();
  await expect(sheet(page)).toBeVisible();
  // Wait for the entrance: the sheet rests on the bottom edge.
  await expect
    .poll(async () => {
      const box = await sheet(page).boundingBox();
      return box ? Math.round(box.y + box.height) : 0;
    })
    .toBe(844);
  const box = await sheet(page).boundingBox();
  if (!box) throw new Error('No sheet');
  return box;
}

/** Moves one finger from `y` by `dy` in `steps`; `hold` leaves it on the screen. */
async function drag(page: Page, y: number, dy: number, steps: number, pause: number, hold = false) {
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: number) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: at === undefined ? [] : [{ x: 60, y: at }],
    });
  await touch('touchStart', y);
  for (let i = 1; i <= steps; i++) {
    await touch('touchMove', y + (dy * i) / steps);
    if (pause) await page.waitForTimeout(pause);
  }
  if (!hold) await touch('touchEnd');
  return () => touch('touchEnd');
}

test('a long, slow drag closes the sheet', async ({ page }) => {
  const box = await open(page);
  await drag(page, box.y + 12, box.height * 0.7, 20, 30);
  await expect(sheet(page)).toHaveCount(0);
});

test('a quick flick closes it, however short', async ({ page }) => {
  const box = await open(page);
  await drag(page, box.y + 12, 80, 4, 0);
  await expect(sheet(page)).toHaveCount(0);
});

test('a short, slow drag springs back', async ({ page }) => {
  const box = await open(page);
  await drag(page, box.y + 12, 50, 10, 40);
  await expect.poll(async () => (await sheet(page).boundingBox())?.y).toBe(box.y);
});

test('the sheet follows the finger and the backdrop fades with it; upwards it resists', async ({
  page,
}) => {
  const box = await open(page);
  const backdrop = page.locator('[data-slot="sheet-backdrop"]');
  await expect(backdrop).toHaveCSS('opacity', '1');
  const down = await drag(page, box.y + 12, 120, 12, 0, true);
  const lowered = ((await sheet(page).boundingBox())?.y ?? 0) - box.y;
  expect(lowered).toBeGreaterThan(90);
  expect(lowered).toBeLessThanOrEqual(120);
  const opacity = Number(await backdrop.evaluate((el) => getComputedStyle(el).opacity));
  expect(opacity).toBeGreaterThan(0.2);
  expect(opacity).toBeLessThan(0.9);
  await down();

  const again = await open(page);
  const up = await drag(page, again.y + 12, -120, 12, 0, true);
  const raised = again.y - ((await sheet(page).boundingBox())?.y ?? 0);
  expect(raised).toBeLessThan(60);
  await up();
});

test('a tap on the handle closes it', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Close filters' }).tap();
  await expect(sheet(page)).toHaveCount(0);
});
