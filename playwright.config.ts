import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173/neo-boat-profile/';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  outputDir: './test-results',
  reporter: 'list',
  workers: process.env.CI ? 1 : undefined,
  use: {
    baseURL,
    browserName: 'chromium',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'bun run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
