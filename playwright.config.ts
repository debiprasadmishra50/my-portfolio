import { defineConfig, devices } from "@playwright/test";

// Runs against the dev server the human already has running.
const baseURL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: { baseURL, trace: "retain-on-failure" },
  // channel "chromium" = full Chromium (new headless). The headless shell's GPU process crashes repeatedly
  // on macOS here and kills the browser mid-test.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel: "chromium" } }],
});
