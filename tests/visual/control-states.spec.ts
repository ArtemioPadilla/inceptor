import { expect, test, type Locator, type Page } from '@playwright/test';

// #552: what only a browser can measure about four controls.

async function open(page: Page, path: string) {
  await page.goto(path);
  const notice = page.getByRole('button', { name: 'Got it' });
  if (await notice.isVisible()) await notice.click();
}

test('the row expander is at least 24 by 24 to hit', async ({ page }) => {
  await open(page, '/gallery/data-table/');
  const button = page.getByRole('button', { name: 'Expand row' }).first();
  await button.scrollIntoViewIfNeeded();
  const box = (await button.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(24);
  expect(box.height).toBeGreaterThanOrEqual(24);
});

/** Contrast of the text against the colours painted behind it, itself included. */
const contrast = (target: Locator) =>
  target.evaluate((el) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const paint = canvas.getContext('2d', { willReadFrequently: true })!;
    const layers = [getComputedStyle(document.documentElement).backgroundColor];
    const chain: string[] = [];
    for (let n: Element | null = el; n; n = n.parentElement)
      chain.push(getComputedStyle(n).backgroundColor);
    for (const colour of [...layers, ...chain.reverse()]) {
      paint.fillStyle = colour;
      paint.fillRect(0, 0, 1, 1);
    }
    const luminance = () =>
      [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3).reduce((sum, value, i) => {
        const v = value / 255;
        const linear = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        return sum + linear * [0.2126, 0.7152, 0.0722][i]!;
      }, 0);
    const behind = luminance();
    paint.fillStyle = getComputedStyle(el).color;
    paint.fillRect(0, 0, 1, 1);
    const text = luminance();
    return (Math.max(behind, text) + 0.05) / (Math.min(behind, text) + 0.05);
  });

for (const scheme of ['light', 'dark'] as const) {
  test(`the copy button of a snippet can be read in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, '/gallery/dialog/');
    const button = page.locator('.copy-snippet').first();
    await button.focus();
    await expect(button).toHaveCSS('opacity', '1');
    expect(await contrast(button)).toBeGreaterThanOrEqual(4.5);
  });
}

test('the whole slider thumb shows, at both ends of the track', async ({ page }) => {
  await open(page, '/gallery/form-controls/');
  const thumb = page.locator('[data-slot="slider-thumb"]').first();
  await thumb.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const input = thumb.locator('input');
  for (const key of ['Home', 'End']) {
    await input.press(key);
    const hidden = await thumb.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const points = [
        ['top', x, r.top + 2],
        ['bottom', x, r.bottom - 2],
        ['left', r.left + 2, y],
        ['right', r.right - 2, y],
      ] as const;
      return points
        .filter(([, px, py]) => !el.contains(document.elementFromPoint(px, py)))
        .map(([side]) => side);
    });
    expect(hidden, `cut off at ${key}`).toEqual([]);
  }
});

test('a disabled checkbox, radio and switch look disabled', async ({ page }) => {
  await open(page, '/gallery/form-controls/');
  for (const role of ['checkbox', 'radio', 'switch']) {
    const control = page.locator(`[role="${role}"][data-slot]`).first();
    await control.scrollIntoViewIfNeeded();
    // What Base UI sets on a disabled control; the gallery shows none.
    await control.evaluate((el) => el.setAttribute('data-disabled', ''));
    await expect(control, role).toHaveCSS('cursor', 'not-allowed');
    expect(Number(await control.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(1);
  }
});
