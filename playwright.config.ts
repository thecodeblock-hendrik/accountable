import { defineConfig } from "@playwright/test"

const API_PORT = 8100
const WEB_PORT = 5273
export const TODAY = "2026-12-17"

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${WEB_PORT}`, channel: "chrome" },
  webServer: [
    {
      command: `npx cross-env ACCOUNTABLE_DB=data/e2e.db ACCOUNTABLE_TODAY=${TODAY} uv run uvicorn app.main:app --app-dir backend --port ${API_PORT}`,
      url: `http://127.0.0.1:${API_PORT}/api/health`,
      reuseExistingServer: false,
    },
    {
      command: `npx cross-env ACCOUNTABLE_API=http://127.0.0.1:${API_PORT} npm run dev -w frontend -- --port ${WEB_PORT} --strictPort --bypass-lock`,
      url: `http://127.0.0.1:${WEB_PORT}`,
      reuseExistingServer: false,
    },
  ],
})
