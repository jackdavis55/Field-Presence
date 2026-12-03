import { defineConfig } from "@playwright/test";
const databaseUrl = process.env.SUPABASE_URL;
if (
  !databaseUrl ||
  !["127.0.0.1", "localhost", "[::1]"].includes(
    new URL(databaseUrl).hostname,
  ) ||
  !process.env.SUPABASE_SERVICE_ROLE_KEY
) {
  throw new Error(
    "Export a local SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running the write-enabled browser tests.",
  );
}
const baseURL = "http://127.0.0.1:3147";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL,
    viewport: { width: 1440, height: 1000 },
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    },
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3147",
    url: baseURL,
    timeout: 90000,
    reuseExistingServer: false,
    env: { FIELD_NEXT_DIST_DIR: ".next-playwright" },
  },
});
