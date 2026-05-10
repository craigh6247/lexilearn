import { expect, test } from '@playwright/test';

test.describe('M3 — items list (local store fallback)', () => {
  test.beforeEach(async ({ page }) => {
    // Each test starts with a fresh local store.
    // Visit page first, then clear, then reload so subsequent reloads don't wipe data.
    await page.goto('/items');
    await page.evaluate(() => window.localStorage.clear());
  });

  test('items page renders empty state when no items exist', async ({ page }) => {
    await page.goto('/items');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/vocabulary|concepts/i);
    await expect(page.getByText(/no items yet/i)).toBeVisible();
  });

  test('shows "Convex not configured" banner in dev', async ({ page }) => {
    await page.goto('/items');
    await expect(page.getByText(/convex is not configured/i)).toBeVisible();
  });

  test('manual add appends a row', async ({ page }) => {
    await page.goto('/items');
    await page.getByLabel('Term').fill('hola');
    await page.getByLabel('Definition').fill('hello');
    await page.getByRole('button', { name: /add to list/i }).click();
    await expect(page.getByText('hola')).toBeVisible();
    await expect(page.getByText('hello', { exact: false })).toBeVisible();
  });

  test('items persist across reload (localStorage fallback)', async ({ page }) => {
    await page.goto('/items');
    await page.getByLabel('Term').fill('gracias');
    await page.getByLabel('Definition').fill('thank you');
    await page.getByRole('button', { name: /add to list/i }).click();
    await page.reload();
    await expect(page.getByText('gracias')).toBeVisible();
  });

  test('pack switch shows pack-scoped items only (FR-CP-04)', async ({ page }) => {
    // Add item under Spanish pack.
    await page.goto('/items');
    await page.getByLabel('Term').fill('hola');
    await page.getByLabel('Definition').fill('hello');
    await page.getByRole('button', { name: /add to list/i }).click();
    await expect(page.getByText('hola')).toBeVisible();
    // Switch to compsci — Spanish item should not appear.
    await page.goto('/items?pack=domain-compsci');
    await expect(page.getByText('hola')).not.toBeVisible();
    await expect(page.getByText(/no items yet/i)).toBeVisible();
  });

  test('topic filter narrows results', async ({ page }) => {
    await page.goto('/items');
    // Add an item in the family topic.
    await page.getByLabel('Term').fill('hola');
    await page.getByLabel('Definition').fill('hello');
    await page.getByLabel('New item topic').selectOption('family');
    await page.getByRole('button', { name: /add to list/i }).click();
    // Add an item in computing topic.
    await page.getByLabel('Term').fill('código');
    await page.getByLabel('Definition').fill('code');
    await page.getByLabel('New item topic').selectOption('computing');
    await page.getByRole('button', { name: /add to list/i }).click();
    // Both visible by default.
    await expect(page.getByText('hola')).toBeVisible();
    await expect(page.getByText('código')).toBeVisible();
    // Filter to computing — only código should remain.
    await page.getByLabel('Filter by topic').selectOption('computing');
    await expect(page.getByText('código')).toBeVisible();
    await expect(page.getByText('hola')).not.toBeVisible();
  });
});
