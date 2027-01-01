import { defineConfig, devices } from '@playwright/test';
import { env } from './config/environments';

const parseWorkers = (value: string | undefined) =>
  value === undefined || value.endsWith('%') ? value : Number(value);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: parseWorkers(env.workers) ?? (env.isCI ? '100%' : '50%'),
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },

  // CI jobs each write a blob; the pipeline merges them into one HTML report.
  reporter: env.isCI
    ? [['list'], ['github'], ['blob', { fileName: `${process.env.BLOB_NAME || 'report'}.zip` }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseURL,
    testIdAttribute: 'data-test',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: env.isCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // Phones run the critical paths only.
    { name: 'mobile-chrome', grep: /@smoke/, use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', grep: /@smoke/, use: { ...devices['iPhone 15'] } },
  ],
});
