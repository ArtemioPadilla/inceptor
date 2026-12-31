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

// #388: Safari exposes no prefers-reduced-transparency, so glass must also turn
// solid with Increase Contrast and with the site's own switch.
const glassbar = (page: import('@playwright/test').Page) =>
  page.locator('.glassbar').evaluate((element) => {
    const css = getComputedStyle(element);
    return (
      css.getPropertyValue('backdrop-filter') || css.getPropertyValue('-webkit-backdrop-filter')
    );
  });

test('Glass turns solid with data-glass="off" (the switch Safari needs)', async ({ page }) => {
  await page.goto('/looks/glass/light.html');
  await expect.poll(() => glassbar(page)).toMatch(/blur/);
  await page.evaluate(() => document.documentElement.setAttribute('data-glass', 'off'));
  await expect.poll(() => glassbar(page)).toBe('none');
});

test('Glass turns solid with Increase Contrast', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await page.goto('/looks/glass/light.html');
  await expect.poll(() => glassbar(page)).toBe('none');
});

test('the browser toolbar colour follows the theme', async ({ page }) => {
  await page.goto('/');
  const bar = () => page.locator('meta[name="theme-color"]').first().getAttribute('content');
  const light = await page.locator('meta[name="theme-color"]').first().getAttribute('data-light');
  const dark = await page.locator('meta[name="theme-color"]').first().getAttribute('data-dark');
  expect(light && dark && light !== dark).toBeTruthy();
  // The switcher steps system → light → dark.
  const toggle = page.locator('#theme-toggle');
  for (
    let i = 0;
    i < 3 && (await page.evaluate(() => !document.documentElement.classList.contains('dark')));
    i++
  ) {
    await toggle.click();
  }
  await expect.poll(bar).toBe(dark);
  for (
    let i = 0;
    i < 3 && (await page.evaluate(() => document.documentElement.classList.contains('dark')));
    i++
  ) {
    await toggle.click();
  }
  await expect.poll(bar).toBe(light);
});

test('the timeline draws its line with the scroll, and is whole with reduced motion', async ({
  page,
}) => {
  const line = page.locator('[data-scroll-scene] .thread-line').first();
  const drawn = () =>
    line.evaluate(
      (el) =>
        new DOMMatrix(
          getComputedStyle(el).scale === 'none'
            ? getComputedStyle(el).transform
            : `scaleY(${getComputedStyle(el).scale.split(' ')[1]})`,
        ).d,
    );
  const place = (at: number) =>
    page
      .locator('[data-scroll-scene]')
      .evaluate(
        (el, y) =>
          scrollBy({ top: el.getBoundingClientRect().top - innerHeight * y, behavior: 'instant' }),
        at,
      );

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/blocks/composition/');
  await place(0.98);
  expect(await drawn()).toBe(1);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(drawn).toBe(0);
  await place(0.1);
  await expect.poll(drawn).toBe(1);
});

test('the Hero keeps its CSS fallback under reduced motion', async ({ page }) => {
  await page.goto('/blocks/hero-media/#hero-scene3d');
  const hero = page.locator('[data-kind="scene3d"]');
  await expect(hero.locator('.hm-plate').first()).toBeVisible();
  await expect(hero.locator('astro-island')).not.toHaveAttribute('ssr', '');
  await expect(hero.locator('canvas')).toHaveCount(0);
});

// #388: the report keeps a picture of each one, to be looked at engine by engine.
test('every hero picture and the glass header draw', async ({ page }, testInfo) => {
  // A screenshot of each takes WebKit longer than the default 30 s.
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  const keep = async (name: string, target: import('@playwright/test').Locator) =>
    testInfo.attach(name, { body: await target.screenshot(), contentType: 'image/png' });
  await page.goto('/blocks/hero-media/');
  const heroes = page.locator('.hm[data-kind]');
  await expect(heroes.first()).toBeVisible();
  for (const hero of await heroes.all()) {
    await hero.scrollIntoViewIfNeeded();
    expect((await hero.boundingBox())!.height).toBeGreaterThan(100);
    await keep(`hero-${await hero.getAttribute('data-kind')}`, hero);
  }
  await page.goto('/looks/glass/light.html');
  await keep('glass-header', page.locator('.glassbar'));
});

// #388: Firefox drew them as hairlines. 18 px of every 40 are bar.
test('the bars of the type poster are bars, not hairlines', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/blocks/hero-media/');
  const bars = page.locator('.hm-shape-bars').first();
  await bars.scrollIntoViewIfNeeded();
  const shot = (await bars.screenshot()).toString('base64');
  // A column by the right edge, above the letter.
  const painted = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), {
      width: image.width,
      height: image.height,
    });
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const height = Math.floor(image.height * 0.4);
    const column = context.getImageData(Math.floor(image.width * 0.95), 0, 1, height).data;
    let count = 0;
    for (let i = 0; i < column.length; i += 4) if (column[i + 2]! < 235) count++;
    return count / height;
  }, shot);
  expect(painted).toBeGreaterThan(0.3);
});

test.describe('with motion allowed', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });

  test('a software GPU keeps the CSS view and never downloads three.js', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()));
    await page.goto('/blocks/hero-media/');
    const renderer = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      return gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    });
    test.skip(!/swiftshader|llvmpipe|software/i.test(renderer), `drawn by ${renderer}`);
    const hero = page.locator('.hm[data-kind="scene3d"]');
    await hero.scrollIntoViewIfNeeded();
    await expect(hero.locator('astro-island[ssr]')).toHaveCount(0);
    await page.waitForLoadState('networkidle');
    await expect(hero.locator('canvas')).toHaveCount(0);
    await expect(hero.locator('.hm-scene')).toBeVisible();
    expect(scripts.filter((url) => /three/.test(url))).toEqual([]);
  });

  test('the Hero shows one picture: the CSS view leaves when WebGL has drawn', async ({ page }) => {
    // CI has no GPU: draw the scene anyway.
    await page.addInitScript(() => {
      (window as Window & { __forceWebgl?: boolean }).__forceWebgl = true;
    });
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
