import { expect, test, type Locator } from '@playwright/test';

// #552: the filter row scrolled a phone sideways. It happens or not by a few pixels
// of a chip's width, so this tries every property with values from short to very long.
const LENGTHS = [1, 2, 3, 5, 8, 11, 14, 20, 40, 60];

/** The values to try in whatever control this property shows. */
async function values(control: Locator) {
  const { tag, type } = await control.evaluate((el) => ({
    tag: el.tagName,
    type: (el as HTMLInputElement).type,
  }));
  if (tag === 'SELECT')
    return (await control.locator('option').all()).length
      ? Promise.all((await control.locator('option').all()).map((o) => o.getAttribute('value')))
      : [];
  if (type === 'date') return ['2026-12-30'];
  return LENGTHS.map((n) => (type === 'number' ? '9' : 'w').repeat(n));
}

for (const path of ['/gallery/data-table/', '/gallery/field-type/'])
  for (const width of [320, 390])
    test(`the property filter never scrolls ${path} sideways at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(path);
      const filter = page.getByRole('group', { name: 'Property filter' }).first();
      await filter.scrollIntoViewIfNeeded();
      // The island hydrates when it comes into view: before that, nothing is added.
      const island = page.locator('astro-island').filter({ has: filter }).first();
      await expect(island).not.toHaveAttribute('ssr');

      const property = filter.getByRole('combobox', { name: 'Filter property' });
      const tooWide: string[] = [];
      const measure = async (when: string) => {
        const wide = await page.evaluate(() => document.documentElement.scrollWidth);
        if (wide > width) tooWide.push(`${when}: ${wide}`);
      };

      for (const name of await property.locator('option').allTextContents()) {
        await property.selectOption({ label: name });
        await measure(`choosing ${name}`);
        const control = filter.locator(
          '[aria-label="Filter value"], [data-value] :is(select, input)',
        );
        for (const value of await values(control.first())) {
          if (!value) continue;
          await property.selectOption({ label: name });
          const tag = await control.first().evaluate((el) => el.tagName);
          if (tag === 'SELECT') await control.first().selectOption(value);
          else await control.first().fill(value);
          await filter.getByRole('button', { name: 'Add filter' }).click();
          await expect(filter.getByRole('button', { name: /^Remove filter/ })).toHaveCount(1);
          await measure(`${name} with ${value.length} characters`);
          await filter.getByRole('button', { name: /^Remove filter/ }).click();
        }
      }
      expect(tooWide).toEqual([]);
    });

// The controls of the builder, not only its buttons, take a finger (VIS-9).
test('the property filter has no control under 24 px on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/gallery/data-table/');
  const filter = page.getByRole('group', { name: 'Property filter' }).first();
  await filter.scrollIntoViewIfNeeded();
  const controls = filter.locator('input, select');
  await expect(controls).toHaveCount(3);
  for (const box of await Promise.all((await controls.all()).map((c) => c.boundingBox())))
    expect(box!.height).toBeGreaterThanOrEqual(24);
});
