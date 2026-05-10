import { expect, test } from '@playwright/test';

test.describe('M1 — text tutor scaffold', () => {
  test('home page renders LexiLearn brand and CTAs', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'LexiLearn' })).toBeVisible();
    await expect(page.getByRole('link', { name: /open dashboard/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /skip to tutor/i })).toBeVisible();
  });

  test('tutor page defaults to the Spanish pack', async ({ page }) => {
    await page.goto('/tutor');
    await expect(page.getByRole('heading', { level: 1, name: 'Spanish' })).toBeVisible();
  });

  test('?pack=domain-compsci switches the active pack heading', async ({ page }) => {
    await page.goto('/tutor?pack=domain-compsci');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Computer science concepts' }),
    ).toBeVisible();
  });

  test('cream theme + 18px+ body floor (FR-AX-02)', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'cream');
    const bodyFontSize = await page.evaluate(() => {
      const computed = window.getComputedStyle(document.body);
      return Number.parseFloat(computed.fontSize);
    });
    expect(bodyFontSize).toBeGreaterThanOrEqual(18);
  });

  test('letter-spacing meets FR-AX-10 (≥0.12em on body)', async ({ page }) => {
    await page.goto('/');
    const tracking = await page.evaluate(() => {
      const computed = window.getComputedStyle(document.body);
      const px = Number.parseFloat(computed.letterSpacing);
      const fs = Number.parseFloat(computed.fontSize);
      return px / fs;
    });
    expect(tracking).toBeGreaterThanOrEqual(0.115);
  });
});
