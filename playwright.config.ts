import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

/**
 * Browser selection policy:
 *  - PLAYWRIGHT_BROWSER_CHANNEL env var wins (e.g. `msedge`, `chrome`);
 *  - otherwise, outside CI, a system Microsoft Edge is used when present so a
 *    fresh checkout can run `npm run e2e` without downloading a browser;
 *  - otherwise (and always in CI) the Playwright-managed Chromium is used;
 *    install it with `npx playwright install chromium`.
 */
function resolveBrowserChannel(): string | undefined {
  const explicit = process.env.PLAYWRIGHT_BROWSER_CHANNEL;
  if (explicit) return explicit;
  if (process.env.CI) return undefined;

  const edgePaths = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/opt/microsoft/msedge/msedge',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ];
  if (edgePaths.some((p) => existsSync(p))) return 'msedge';
  return undefined;
}

const channel = resolveBrowserChannel();

// E2E_PORT lets a run move off a colliding local port.
const e2ePort = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: process.env.CI ? 90_000 : 60_000,
  projects: [
    {
      name: 'default',
      use: {
        ...(channel ? { channel } : {}),
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        baseURL: `http://127.0.0.1:${e2ePort}`
      }
    },
    {
      name: 'firefox',
      testIgnore: /vertical-slice-matrix\.spec\.ts/,
      workers: 1,
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 800 },
        baseURL: `http://127.0.0.1:${e2ePort}`,
        // Enable software WebGL2 (Mesa llvmpipe) on GPU-less Linux CI runners
        // where headless Firefox otherwise disables WebGL2 by default.
        launchOptions: {
          firefoxUserPrefs: {
            'webgl.force-enabled': true,
            'webgl.disabled': false
          }
        }
      }
    },
    {
      name: 'webkit',
      testIgnore: /vertical-slice-matrix\.spec\.ts/,
      workers: 1,
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 800 },
        baseURL: `http://127.0.0.1:${e2ePort}`
      }
    }
  ],
  webServer: {
    // Build the E2E bundle (`VITE_ATLAS_TEST_HOOKS=1`) so `__ATLAS_APP__` is
    // available for the Playwright suite while `npm run build` ships zero hooks.
    command: `npm run build:e2e && npm run preview -- --host 127.0.0.1 --port ${e2ePort} --strictPort`,
    url: `http://127.0.0.1:${e2ePort}`,
    reuseExistingServer: false,
    timeout: 120_000
  }
});
