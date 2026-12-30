import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  timeout: 90000,
  workers: 1,
  use: {
    baseURL: process.env.TEST_URL || 'http://localhost:3000',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
    viewport: { width: 1340, height: 830 },
  },
})
