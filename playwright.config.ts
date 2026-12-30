import { defineConfig, devices } from '@playwright/test'

const port = 4180, sharing = 4181
const serve = (port: number, folder: string) => ({ command: `node node_modules/vite/bin/vite.js preview --port ${port} --strictPort --bypass-lock --outDir ${folder}`, url: `http://localhost:${port}`, reuseExistingServer: false })
const computer = { viewport: { width: 1280, height: 800 } }, phone = devices['Pixel 7']
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: { baseURL: `http://localhost:${port}`, channel: 'chrome' },
  projects: [
    { name: 'computer', testMatch: 'site.spec.ts', use: computer },
    { name: 'phone', testMatch: 'site.spec.ts', use: phone },
    // The site as it is when it sends games.
    { name: 'sharing', testMatch: 'sharing.spec.ts', use: { ...computer, baseURL: `http://localhost:${sharing}` } },
    { name: 'sharing-phone', testMatch: 'sharing.spec.ts', use: { ...phone, baseURL: `http://localhost:${sharing}` } }
  ],
  // Tests the built sites, so run "npm run build" and "npm run build:sharing" first.
  webServer: [serve(port, 'dist'), serve(sharing, 'dist-sharing')]
})
