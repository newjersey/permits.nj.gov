import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  grepInvert: process.env.VISUAL ? undefined : /@visual/,
  use: {
    baseURL: "http://127.0.0.1:4322",
    trace: "on-first-retry",
  },
  webServer: {
    command: "pnpm preview --host 127.0.0.1 --port 4322",
    env: {
      // Keep Astro's agent detection from starting Playwright's process in the background.
      ASTRO_PREVIEW_BACKGROUND: "0",
    },
    url: "http://127.0.0.1:4322",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "tablet",
      use: { ...devices["Desktop Chrome"], viewport: { width: 800, height: 1024 } },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "mobile-320",
      use: { ...devices["Pixel 5"], viewport: { width: 320, height: 568 } },
    },
  ],
});
