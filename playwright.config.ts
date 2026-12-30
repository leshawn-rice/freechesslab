import { defineConfig, devices } from '@playwright/test'

const port = 4180
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: { baseURL: `http://localhost:${port}`, channel: process.env.CI ? undefined : 'chrome' },
  projects: [{ name: 'computer', use: { viewport: { width: 1280, height: 800 } } }, { name: 'phone', use: devices['Pixel 7'] }],
  // Tests the built site, so run "npm run build" first.
  webServer: { command: `node node_modules/vite/bin/vite.js preview --port ${port} --strictPort`, url: `http://localhost:${port}`, reuseExistingServer: false }
})
