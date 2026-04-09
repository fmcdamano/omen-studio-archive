import { defineConfig, devices } from "@playwright/test";

/** Dedicated port so Playwright does not attach to an unrelated app on :3000. */
const E2E_PORT = process.env.PLAYWRIGHT_PORT ?? "3100";
const defaultBaseURL = `http://localhost:${E2E_PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false, // sequential — single-user app with shared DB state
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { outputFolder: "test-report", open: "never" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? defaultBaseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
  ],
  webServer: {
    command: `pnpm exec next dev -p ${E2E_PORT}`,
    url: defaultBaseURL,
    reuseExistingServer: process.env.PLAYWRIGHT_FORCE_WEBSERVER !== "true",
    timeout: 120_000,
  },
});
