import { expect, test } from '@playwright/test';

// #530: posts asked for classes that no plugin defines, so lists, headings and
// quotes looked like plain text. What counts is what the browser computes.
const EVERY_KIND = `
  <h2>Two</h2><h3>Three</h3><p id="p">Text with <a href="#x">a link</a> and <code>code</code>.</p>
  <ul><li>one</li></ul><ol><li>one</li></ol><blockquote>quoted</blockquote>
  <pre><code>${'x'.repeat(200)}</code></pre><p>${'w'.repeat(120)}</p>`;

test('a blog post styles headings, lists, links, quotes and code', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/blog/welcome/');
  // Every kind of element, whatever this post happens to have.
  await page.locator('.post-content').evaluate((el, html) => (el.innerHTML = html), EVERY_KIND);

  const style = (selector: string, property: string) =>
    page
      .locator(`.post-content ${selector}`)
      .first()
      .evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property);
  const size = async (selector: string) => parseFloat(await style(selector, 'font-size'));

  expect(await size('h2')).toBeGreaterThan(await size('h3'));
  expect(await size('h3')).toBeGreaterThan(await size('#p'));
  expect(await style('ul', 'list-style-type')).toBe('disc');
  expect(await style('ol', 'list-style-type')).toBe('decimal');
  expect(await style('a', 'text-decoration-line')).toBe('underline');
  expect(parseFloat(await style('blockquote', 'border-left-width'))).toBeGreaterThan(0);
  expect(await style('p code', 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
