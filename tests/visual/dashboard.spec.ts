import { test, expect } from '@playwright/test';
import { mockDashboardIssues } from '../helpers';

test('dashboard page screenshot', async ({ page }) => {
  await mockDashboardIssues(page);

  await page.goto('/demos/dashboard');
  await page.waitForLoadState('networkidle');

  // Wait for a visible dashboard element rather than a fixed timeout — the
  // first visible KPI card means TanStack Query has settled and the island is
  // interactive. This replaces the former waitForTimeout(500) (#175).
  await expect(page.locator('[data-testid="kpi-card"], .kpi-card, main h1, main h2').first()).toBeVisible();

  // Freeze animations/transitions to prevent chart anti-aliasing drift.
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
        caret-color: transparent !important;
      }
    `,
  });

  await expect(page).toHaveScreenshot('dashboard.png', {
    fullPage: true,
    // Charts have minor anti-aliasing variability between runs; 3% is enough
    // headroom without hiding genuine regressions.
    maxDiffPixelRatio: 0.03,
  });
});
