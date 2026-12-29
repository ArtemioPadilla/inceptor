import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * What a gallery demo offers, it does (#511). These need a real browser: layout,
 * hydration and computed styles.
 */

/** Scrolls to an element of a demo and waits for its island to wake. */
async function ready(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[ssr]').filter({ has: target })).toHaveCount(0);
}

test('dragging a column edge changes its width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/gallery/data-table/');
  const handle = page.getByRole('separator', { name: 'Resize Name column' }).first();
  await ready(page, handle);
  const header = handle.locator('xpath=ancestor::th');
  const before = (await header.boundingBox())!.width;
  const grip = (await handle.boundingBox())!;
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2 + 120, grip.y + grip.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => (await header.boundingBox())!.width).toBeCloseTo(before + 120, -1);
});

test('the feedback demos fit a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/gallery/feedback/');
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);
});

test('an address with search and sort hydrates without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/demos/data/large/?large.q=ali&large.sort=name:asc');
  const filter = page.getByRole('textbox', { name: 'Global filter' });
  await ready(page, filter);
  await expect(filter).toHaveValue('ali');
  expect(errors.filter((e) => e.includes('#418') || /hydrat/i.test(e))).toEqual([]);
});

test('with reduced motion a toast does not slide', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/gallery/toast/');
  const trigger = page.getByRole('button', { name: /toast/i }).first();
  await ready(page, trigger);
  await trigger.click();
  await expect(page.locator('.bui-toast').first()).toHaveCSS('transition-property', 'opacity');
});

test('removing a tag leaves the focus on the next one', async ({ page }) => {
  await page.goto('/gallery/advanced/');
  const remove = page.getByRole('button', { name: /^Remove (?!filter)/ }).first();
  await ready(page, remove);
  const tags = remove.locator('xpath=../..').getByRole('button', { name: /^Remove/ });
  const count = await tags.count();
  await remove.focus();
  await page.keyboard.press('Enter');
  await expect(tags).toHaveCount(count - 1);
  await expect(page.locator(':focus')).toHaveCount(1);
  await expect(page.locator('body:focus')).toHaveCount(0);
});

test('on a phone, the system close gesture closes the sheet', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  // Stands in for the gesture, which a test cannot make: Escape would close the sheet
  // without any of our code.
  await page.addInitScript(() => {
    const open: { onclose: (() => void) | null }[] = [];
    Object.assign(window, {
      CloseWatcher: class {
        onclose: (() => void) | null = null;
        constructor() {
          open.push(this);
        }
        destroy() {}
      },
      gestureBack: () => open.at(-1)?.onclose?.(),
    });
  });
  await page.goto('/gallery/advanced/');
  const trigger = page.getByRole('button', { name: 'Open from below' }).first();
  await ready(page, trigger);
  await trigger.click();
  const sheet = page.getByRole('dialog', { name: 'Filters' });
  await expect(sheet).toBeVisible();
  await page.evaluate(() => (window as unknown as { gestureBack: () => void }).gestureBack());
  await expect(sheet).toBeHidden();
  await context.close();
});
