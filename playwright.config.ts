import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30 * 1000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5176',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'Tablet Landscape Chromium',
      use: {
        browserName: 'chromium',
        viewport: { width: 1194, height: 834 }, // iPad Pro 11 landscape dimensions
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'Mobile Phone Landscape Chromium',
      use: {
        browserName: 'chromium',
        viewport: { width: 844, height: 390 }, // iPhone 14 landscape dimensions
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: 'npm run dev -- --port 5176',
    port: 5176,
    reuseExistingServer: !process.env.CI,
  },
});
