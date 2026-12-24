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
  const trigger = page.getByRole('button', { name: 'Open from below' }).first();
  await trigger.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[ssr]').filter({ has: trigger })).toHaveCount(0);
  await trigger.click();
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

/**
 * Moves one finger from `y` by `dy` in `ms`; `hold` leaves it on the screen.
 * The events carry their own times: the speed of a flick must not depend on
 * how fast this machine sends them.
 */
async function drag(page: Page, y: number, dy: number, ms: number, hold = false) {
  const steps = 24;
  const start = Date.now() / 1000;
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', step: number, at?: number) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      timestamp: start + (ms * step) / steps / 1000,
      touchPoints: at === undefined ? [] : [{ x: 60, y: at }],
    });
  await touch('touchStart', 0, y);
  for (let i = 1; i <= steps; i++) {
    await touch('touchMove', i, y + (dy * i) / steps);
  }
  if (!hold) await touch('touchEnd', steps);
  return () => touch('touchEnd', steps);
}

test('a long, slow drag closes the sheet', async ({ page }) => {
  const box = await open(page);
  await drag(page, box.y + 12, box.height * 0.7, 900);
  await expect(sheet(page)).toHaveCount(0);
});

test('a quick flick closes it, however short', async ({ page }) => {
  const box = await open(page);
  await drag(page, box.y + 12, 100, 80);
  await expect(sheet(page)).toHaveCount(0);
});

test('a short, slow drag springs back', async ({ page }) => {
  const box = await open(page);
  await drag(page, box.y + 12, 100, 900);
  await expect.poll(async () => (await sheet(page).boundingBox())?.y).toBe(box.y);
});

test('the sheet follows the finger and the backdrop fades with it; upwards it resists', async ({
  page,
}) => {
  const box = await open(page);
  const backdrop = page.locator('[data-slot="sheet-backdrop"]');
  await expect(backdrop).toHaveCSS('opacity', '1');
  const down = await drag(page, box.y + 12, 120, 600, true);
  const lowered = ((await sheet(page).boundingBox())?.y ?? 0) - box.y;
  expect(lowered).toBeGreaterThan(90);
  expect(lowered).toBeLessThanOrEqual(120);
  const opacity = Number(await backdrop.evaluate((el) => getComputedStyle(el).opacity));
  expect(opacity).toBeGreaterThan(0.2);
  expect(opacity).toBeLessThan(0.9);
  await down();

  const again = await open(page);
  const up = await drag(page, again.y + 12, -120, 600, true);
  const raised = again.y - ((await sheet(page).boundingBox())?.y ?? 0);
  expect(raised).toBeLessThan(60);
  await up();
});

test('a tap on the handle closes it', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Close filters' }).tap();
  await expect(sheet(page)).toHaveCount(0);
});

test('with reduced motion the sheet fades in place instead of sliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const box = await open(page);
  await sheet(page).evaluate((el) => {
    const seen: number[] = [];
    (window as Window & { seen?: number[] }).seen = seen;
    const look = () => {
      if (!el.isConnected) return;
      seen.push(el.getBoundingClientRect().y);
      requestAnimationFrame(look);
    };
    look();
  });
  await page.getByRole('button', { name: 'Close filters' }).tap();
  await expect(sheet(page)).toHaveCount(0);
  const seen = await page.evaluate(() => (window as Window & { seen?: number[] }).seen ?? []);
  expect(new Set(seen)).toEqual(new Set([box.y]));
});

test('a sheet taller than the screen scrolls to its end, and still drags from the top', async ({
  page,
}) => {
  await open(page);
  await sheet(page)
    .locator('p.min-h-48')
    .evaluate((el) => {
      el.style.minHeight = '1500px';
      el.insertAdjacentHTML('afterend', '<button type="button">Last</button>');
    });
  const last = sheet(page).getByRole('button', { name: 'Last' });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  // The handle does not scroll away with the content.
  await expect(page.getByRole('button', { name: 'Close filters' })).toBeInViewport();
  // Scrolled down, a finger moving down scrolls back; it does not close the sheet.
  await drag(page, 500, 150, 300);
  await expect(sheet(page)).toBeVisible();
  await sheet(page)
    .locator('[data-slot="sheet-body"]')
    .evaluate((el) => {
      el.scrollTop = 0;
    });
  await drag(page, 400, 200, 80);
  await expect(sheet(page)).toHaveCount(0);
});
