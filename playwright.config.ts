import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";
process.env.SHODIM_USER_PASSWORD = "shodim-user-fixture";
process.env.SHODIM_ADMIN_PASSWORD = "shodim-admin-fixture";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:3100", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"],
    launchOptions: { executablePath: process.env.SHODIM_TEST_CHROMIUM },
  } }],
  webServer: {
    command: "node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      SHODIM_DB_PATH: join(mkdtempSync(join(tmpdir(), "shodim-e2e-")), "test.sqlite"),
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
