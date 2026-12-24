import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { defineConfig } from '@playwright/test';

if (existsSync('.env')) loadEnvFile('.env');

const browser = process.env.BROWSER ?? 'chromium';
if (browser !== 'chromium' && browser !== 'firefox' && browser !== 'webkit') {
  throw new Error('BROWSER phải là chromium, firefox hoặc webkit.');
}

export default defineConfig({
  testDir: './tests',
  timeout: Number(process.env.TEST_TIMEOUT_MS ?? 60000),
  expect: { timeout: Number(process.env.EXPECT_TIMEOUT_MS ?? 18000) },
  workers: Number(process.env.WORKERS ?? 1),
  reporter: [
    ['list'],
    ['./reporters/steps.ts'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://demo5.cybersoft.edu.vn',
    browserName: browser,
    headless: process.env.HEADLESS !== 'false',
    viewport: { width: 1440, height: 900 },
    screenshot: process.env.CAPTURE_ALL === 'true' ? 'on' : 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: process.env.BROWSER_EXECUTABLE_PATH || undefined,
      proxy: process.env.PLAYWRIGHT_PROXY
        ? { server: process.env.PLAYWRIGHT_PROXY }
        : undefined,
    },
  },
});
