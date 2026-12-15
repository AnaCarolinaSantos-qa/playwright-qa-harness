import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const chromiumLaunch = env.chromiumExecutable
  ? { launchOptions: { executablePath: env.chromiumExecutable } }
  : {};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 1 : 0,
  workers: env.isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_500 },
  // In CI each project runs in its own job and writes a blob report; the
  // dashboard workflow merges them into one HTML + JSON report.
  reporter: env.isCI
    ? [['list'], ['github'], ['blob', { outputDir: 'blob-report' }]]
    : [
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
        ['json', { outputFile: 'reports/results.json' }],
        ['junit', { outputFile: 'reports/junit.xml' }],
      ],
  use: {
    baseURL: env.baseURL,
    trace: 'retain-on-first-failure',
    screenshot: 'only-on-failure',
    video: env.recordVideo ? 'retain-on-failure' : 'off',
    testIdAttribute: 'data-test',
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'ui-chromium',
      testMatch: ['ui/**/*.spec.ts'],
      use: { ...devices['Desktop Chrome'], ...chromiumLaunch },
    },
    {
      name: 'a11y',
      testMatch: ['a11y/**/*.spec.ts'],
      use: { ...devices['Desktop Chrome'], ...chromiumLaunch },
    },
    {
      name: 'ui-firefox',
      testMatch: ['ui/**/*.spec.ts'],
      use: { ...devices['Desktop Firefox'] },
    },
  ],
});
