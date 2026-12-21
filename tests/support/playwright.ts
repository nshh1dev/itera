import { defineConfig, devices } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { pistonFor, type suites } from "../../scripts/browser-suites.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const origin = "http://127.0.0.1:3000";

export function browserConfig(suite: keyof typeof suites) {
  const simulated = suite === "simulated";
  const mode = process.env.ITERA_E2E_PRODUCTION === "1" ? "start" : "dev";
  return defineConfig({
    testDir: simulated ? "./e2e" : suite === "real" ? "./real" : ".",
    // Las trazas intermedias escriben miles de archivos; mantenerlas en Linux.
    outputDir: "../test-results",
    fullyParallel: false, workers: 1, timeout: simulated ? 60000 : 120000,
    expect: { timeout: simulated ? 15000 : 20000 }, reporter: "list",
    use: { baseURL: origin, trace: "retain-on-failure", screenshot: "only-on-failure" },
    projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1000 } } }],
    webServer: {
      command: `node --import ./tests/support/verify-browser.mjs node_modules/next/dist/bin/next ${mode} --hostname 127.0.0.1`,
      cwd: root, url: origin, reuseExistingServer: false, timeout: 120000,
      env: { PISTON_URL: pistonFor(suite), NEXT_TELEMETRY_DISABLED: "1" },
    },
  });
}
