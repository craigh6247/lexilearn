import { expect, test } from '@playwright/test';

const ROUTES = [
  '/',
  '/dashboard',
  '/onboarding',
  '/items',
  '/practice',
  '/practice/grind',
  '/tutor',
  '/settings',
] as const;

test.describe('M5 — accessibility + design audit', () => {
  for (const path of ROUTES) {
    test(`${path}: body text ≥ 18px (FR-AX-02)`, async ({ page }) => {
      await page.goto(path);
      const fontSize = await page.evaluate(() => {
        const body = window.getComputedStyle(document.body);
        return Number.parseFloat(body.fontSize);
      });
      expect(fontSize, `body fontSize on ${path}`).toBeGreaterThanOrEqual(18);
    });

    test(`${path}: cream theme + dyslexia tracking (FR-AX-03/10)`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'cream');
      const tracking = await page.evaluate(() => {
        const body = window.getComputedStyle(document.body);
        const px = Number.parseFloat(body.letterSpacing);
        const fs = Number.parseFloat(body.fontSize);
        return px / fs;
      });
      expect(tracking, `letter-spacing/em on ${path}`).toBeGreaterThanOrEqual(0.115);
    });
  }

  test('settings page renders all sections', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.getByRole('heading', { name: 'Appearance' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Active pack' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cloud LLM' })).toBeVisible();
  });

  test('settings dark theme switch updates html data-theme', async ({ page }) => {
    await page.goto('/settings');
    // Click the visible label wrapper instead of the visually-hidden radio.
    await page.getByText('Dark', { exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('settings extra-large size theme updates html data-size', async ({ page }) => {
    await page.goto('/settings');
    await page.getByText('Extra-large (26px)').click();
    await expect(page.locator('html')).toHaveAttribute('data-size', 'extra-large');
    const fs = await page.evaluate(() =>
      Number.parseFloat(window.getComputedStyle(document.body).fontSize),
    );
    expect(fs).toBeGreaterThanOrEqual(24);
  });

  test('cloud LLM API refuses without opt-in cookie (NFR-12)', async ({ request }) => {
    const r = await request.post('/api/cloud-llm/openai', { data: {} });
    expect(r.status()).toBe(403);
  });

  test('app nav surfaces Dashboard, Tutor, Items, Practice, Settings', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    for (const label of ['Dashboard', 'Tutor', 'Items', 'Practice', 'Settings']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
    }
  });
});
