import { defineConfig, devices } from '@playwright/test'

// The tests run against a production build on port 3100 with a fresh test database.
// Run `npm run build` first, then `npm test`.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'tests/report' }]],
  outputDir: 'tests/results',
  use: { baseURL: 'http://localhost:3100', trace: 'retain-on-failure', ...devices['Desktop Chrome'] },
  webServer: {
    command: 'node tests/support/start.mjs',
    url: 'http://localhost:3100/robots.txt',
    ignoreHTTPSErrors: true,
    reuseExistingServer: false,
    timeout: 300_000,
    stdout: 'pipe',
    stderr: 'pipe',
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
