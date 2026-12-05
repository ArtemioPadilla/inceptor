import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { publishScreen, startSession } from '../../scripts/design-companion.mjs';

test('compares a published revision and records a keyboard preference', async ({ page }) => {
  const root = mkdtempSync(join(tmpdir(), 'inceptor-companion-browser-'));
  const path = join(root, 'docs/design/sketches');
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, 'a.html'), '<h1>Live demos sketch</h1>');
  writeFileSync(join(path, 'b.html'), '<h1>Search-first sketch</h1>');
  const manifest = join(path, 'screen.json');
  const session = await startSession(root);
  try {
    await page.goto(session.url);
    await expect(
      page.getByRole('heading', { name: 'Waiting for a design comparison' }),
    ).toBeVisible();
    writeFileSync(
      manifest,
      JSON.stringify({
        id: 'gallery',
        question: 'Compare gallery compositions',
        options: [
          { id: 'demo-first', title: 'Live demos', file: 'a.html' },
          { id: 'catalog', title: 'Search first', file: 'b.html' },
        ],
      }),
    );
    publishScreen(root, session.id, manifest);
    await expect(page.getByRole('heading', { name: 'Compare gallery compositions' })).toBeVisible();
    await expect(page.frameLocator('iframe[title="Search first"]').getByRole('heading')).toHaveText(
      'Search-first sketch',
    );
    await page.getByRole('radio', { name: 'Mobile' }).check();
    const choose = page.getByRole('button', { name: 'Prefer Search first' });
    await choose.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Preference recorded: Search first.');
    await expect(choose).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'View only Search first' }).click();
    await expect(page.locator('iframe[title="Live demos"]')).toBeHidden();
    writeFileSync(
      manifest,
      JSON.stringify({ id: 'done', question: 'Comparison complete', options: [] }),
    );
    publishScreen(root, session.id, manifest);
    await expect(page.getByRole('heading', { name: 'Comparison complete' })).toBeVisible();
    await expect(choose).toHaveCount(0);
  } finally {
    session.close();
    rmSync(root, { recursive: true, force: true });
  }
});
