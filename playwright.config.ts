import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e/tests",
  use: { headless: true, trace: "on-first-retry" },
  timeout: 30_000,
  reporter: [["html", { outputFolder: "playwright-report", open: "never" }]],
});
