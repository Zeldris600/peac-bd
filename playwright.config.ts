import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  timeout: 60_000,
  use: { baseURL: "http://127.0.0.1:3456" },
  webServer: [
    {
      command: "pnpm dev",
      url: "http://127.0.0.1:3456",
      env: { PORT: "3456" },
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: "pnpm exec next start -p 3458",
      url: "http://127.0.0.1:3458",
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
  projects: [
    { name: "390", use: { viewport: { width: 390, height: 844 } } },
    { name: "360", use: { viewport: { width: 360, height: 740 } } },
  ],
});
