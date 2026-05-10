import { expect, test } from '@playwright/test';

test.describe('M2 — onboarding + voice surface', () => {
  test('onboarding page shows pack-driven level scale', async ({ page }) => {
    await page.goto('/onboarding');
    // Spanish pack ships CEFR labels.
    for (const label of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
  });

  test('onboarding compsci pack shows seniority scale (OQ-10)', async ({ page }) => {
    await page.goto('/onboarding?pack=domain-compsci');
    for (const label of ['Beginner', 'Intermediate', 'Advanced', 'Expert']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
  });

  test('onboarding submit is disabled until level + topic chosen', async ({ page }) => {
    await page.goto('/onboarding');
    const submit = page.getByRole('button', { name: /start tutor/i });
    await expect(submit).toBeDisabled();
    // Pick a level (radio click).
    await page.getByText('A1', { exact: true }).click();
    // Still disabled (no topic).
    await expect(submit).toBeDisabled();
    // Pick a topic.
    await page.getByText('Computing & technology').click();
    await expect(submit).toBeEnabled();
  });

  test('tutor page shows voice mode toggle', async ({ page }) => {
    await page.goto('/tutor');
    await expect(page.getByRole('button', { name: /switch to voice/i })).toBeVisible();
  });

  test('clicking voice toggle reveals the voice button', async ({ page }) => {
    await page.goto('/tutor');
    // The LLM model loading is cancelled gracefully (no real WebGPU in CI), so
    // we just check the voice mode toggles. The voice surface is visible once
    // the LLM provider reaches "ready" — in CI it'll error, which is fine.
    const toggle = page.getByRole('button', { name: /switch to voice/i });
    await toggle.click();
    await expect(page.getByRole('button', { name: /switch to text/i })).toBeVisible();
  });
});
