import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// BASE_URL, TEST_USERNAME and TEST_PASSWORD live in the gitignored env file, not in specs
dotenv.config({ path: '.env/.demo.env' });

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    // Raw results only; `npm run allure:generate` turns them into the report
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true, // keep the RequestHandler's test.step() per call in the Allure timeline
        suiteTitle: false,
        environmentInfo: {
          BASE_URL: process.env.BASE_URL ?? 'https://opensource-demo.orangehrmlive.com',
          TEST_ENV: process.env.TEST_ENV ?? 'qa',
          NODE_VERSION: process.version,
        },
      },
    ],
  ],
  // Measured: QA-101 runs 22–30s on the shared demo and timed out at 30s on chromium and webkit;
  // QA-202 (five candidate status changes plus three cleanups) runs 66–78s and timed out at 60s
  timeout: 120_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: process.env.BASE_URL ?? 'https://opensource-demo.orangehrmlive.com',
    browserName: 'chromium',
    // Headed locally so a run can be watched; CI runners have no display
    headless: !!process.env.CI,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    // API specs hit the shared demo through one signed-in session per worker; running a
    // file fully parallel would split it across workers and sign in once per worker
    { name: 'api', testMatch: /API\/.*\.spec\.ts/, fullyParallel: false },
    { name: 'chromium', testMatch: /UI\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    // { name: 'firefox', testMatch: /UI\/.*\.spec\.ts/, use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', testMatch: /UI\/.*\.spec\.ts/, use: { ...devices['Desktop Safari'] } },
  ],
});
