import { defineConfig } from "@playwright/test";
import docker from "./playwright.docker.config";

// Contra la app de Compose ya iniciada, sin arrancar otro Next ni un doble HTTP.
export default defineConfig({
  ...docker,
  testMatch: [
    "e2e/dashboard-catalog.spec.ts", "e2e/onboarding.spec.ts",
    "e2e/workspace-optimization.spec.ts", "e2e/performance.spec.ts",
    "baseline.spec.ts",
  ],
  grep: /@aceptacion|el movimiento no multiplica|el arrastre confirma|@linea-base/,
  use: { ...docker.use, trace: "off", screenshot: "off" },
});
