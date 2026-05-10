import { expect, test } from '@playwright/test';

test.describe('M4 — practice modes + dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
    await page.evaluate(() => window.localStorage.clear());
  });

  test('dashboard shows zero state when no items', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 2 })).toContainText(/get started/i);
  });

  test('dashboard shows due count CTA after items added', async ({ page }) => {
    await page.goto('/items');
    await page.getByLabel('Term').fill('hola');
    await page.getByLabel('Definition').fill('hello');
    await page.getByRole('button', { name: /add to list/i }).click();
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 2 })).toContainText(/1 item due today/i);
    await expect(page.getByRole('link', { name: /start daily review/i })).toBeVisible();
  });

  test('practice landing shows two modes (SRS + Grind)', async ({ page }) => {
    await page.goto('/practice');
    await expect(page.getByRole('heading', { name: 'Daily review' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Grind Mode' })).toBeVisible();
  });

  test('SRS practice flips card and reveals rating buttons', async ({ page }) => {
    // Seed an item with no syllable text overlap (using a single-syllable term).
    await page.goto('/items');
    await page.getByLabel('Term').fill('hi');
    await page.getByLabel('Definition').fill('hello');
    await page.getByRole('button', { name: /add to list/i }).click();
    // Go to SRS practice.
    await page.goto('/practice/srs');
    await expect(page.getByRole('button', { name: /flashcard/i })).toBeVisible();
    // Reveal.
    await page.getByRole('button', { name: /reveal/i }).click();
    await expect(page.getByRole('button', { name: 'Rate as Easy (voice: "easy")' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Rate as Got it/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Rate as Hard/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Rate as Missed/i })).toBeVisible();
  });

  test('rating "Easy" advances and ends single-card session', async ({ page }) => {
    await page.goto('/items');
    await page.getByLabel('Term').fill('hi');
    await page.getByLabel('Definition').fill('hello');
    await page.getByRole('button', { name: /add to list/i }).click();
    await page.goto('/practice/srs');
    await page.getByRole('button', { name: /reveal/i }).click();
    await page.getByRole('button', { name: 'Rate as Easy (voice: "easy")' }).click();
    await expect(page.getByText(/done\./i)).toBeVisible();
  });

  test('Grind Mode requires items and starts on click', async ({ page }) => {
    await page.goto('/items');
    await page.getByLabel('Term').fill('hi');
    await page.getByLabel('Definition').fill('hello');
    await page.getByRole('button', { name: /add to list/i }).click();
    await page.goto('/practice/grind');
    await page.getByRole('button', { name: /start grind/i }).click();
    await expect(page.getByRole('button', { name: /flashcard/i })).toBeVisible();
    await expect(page.getByText('Streak', { exact: true })).toBeVisible();
  });

  test('compsci pack hides syllable display (FR-CP-07)', async ({ page }) => {
    await page.goto('/items?pack=domain-compsci');
    await page.getByLabel('Term').fill('hash table');
    await page.getByLabel('Definition').fill('Key→value lookup structure');
    await page.getByRole('button', { name: /add to list/i }).click();
    await page.goto('/practice/srs?pack=domain-compsci');
    await expect(page.getByText('hash table')).toBeVisible();
    // No syllable buttons rendered for the compsci pack term (it has no
    // phonics rules, so the SyllableDisplay receives empty and renders null).
    await expect(page.getByRole('group', { name: /syllable breakdown/i })).toHaveCount(0);
  });
});
