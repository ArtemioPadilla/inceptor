import { expect, test } from '@playwright/test';

test('the header, footer and notices of /es/ are in Spanish and keep you there', async ({
  page,
}) => {
  await page.goto('/es/');
  const header = page.getByRole('navigation', { name: 'Principal' });
  await expect(header.getByRole('link', { name: 'Galería' })).toHaveAttribute(
    'href',
    /\/es\/gallery\/$/,
  );
  await expect(header.getByRole('button', { name: /^Buscar/ })).toBeVisible();
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByText('Explorar')).toBeVisible();
  await expect(footer.getByRole('link', { name: 'ES', exact: true })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await expect(page.locator('#site-privacy')).toContainText('Entendido');
});
