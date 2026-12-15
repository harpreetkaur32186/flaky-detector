import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 2, // always on: the detector needs retries to spot flaky tests
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [['list'], ['blob']]
    : [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'reports/results.json' }]
  ],
  use: {
    trace: 'retain-on-failure',      // keep a trace for every failed attempt
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});