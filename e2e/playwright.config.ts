import { defineConfig, devices } from '@playwright/test';

const PROJECT = process.env.PLAYWRIGHT_PROJECT ?? 'chromium-mocked';

export default defineConfig({
  testDir: '.',
  testMatch: ['**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'bun run --cwd apps/web start',
        url: 'http://localhost:3000',
        timeout: 60_000,
        reuseExistingServer: !process.env.CI,
        cwd: '..',
      },
  projects: [
    {
      name: 'chromium-mocked',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium-real',
      use: { ...devices['Desktop Chrome'] },
      // Nightly only — exercises real WebGPU workers and downloads models.
      grep: /@real/,
    },
  ].filter((p) => !PROJECT || p.name === PROJECT),
});
