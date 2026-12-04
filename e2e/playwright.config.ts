import { execSync } from "node:child_process";
import path from "node:path";

import { defineConfig } from "@playwright/test";
import { config as loadEnv } from "dotenv";

const root = path.resolve(import.meta.dirname, "..");
loadEnv({ path: path.join(root, ".env.e2e") });

const backendPort = process.env.BACKEND_PORT ?? "1200";
const frontendPort = "5273";
const apiUrl = `http://localhost:${backendPort}/api`;
const frontendUrl = `http://localhost:${frontendPort}`;

function assertPortFree(port: string, name: string) {
  try {
    const out = execSync(`ss -ltnp 'sport = :${port}'`, { encoding: "utf8" });
    if (out.includes(`:${port}`)) {
      throw new Error(
        `${name} e2e port :${port} is already in use. Stop the stale server before running e2e.\n${out.trim()}`,
      );
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("already in use")) {
      throw error;
    }
  }
}

assertPortFree(backendPort, "Backend");
assertPortFree(frontendPort, "Frontend");

export default defineConfig({
  testDir: "./tests",
  outputDir: "test-results",
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: frontendUrl,
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: "pnpm --filter backend server:e2e",
      url: apiUrl,
      reuseExistingServer: false,
    },
    {
      command: "pnpm --filter frontend server:e2e",
      url: frontendUrl,
      reuseExistingServer: false,
    },
  ],
});
