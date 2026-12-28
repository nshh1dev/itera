import { defineConfig } from "@playwright/test";
import { browserConfig } from "./support/playwright";

const docker = browserConfig("baseline");
export default defineConfig({
  ...docker,
  testMatch: [
    "e2e/dashboard-catalog.spec.ts", "e2e/onboarding.spec.ts",
    "e2e/workspace-optimization.spec.ts", "e2e/performance.spec.ts",
    "baseline.spec.ts", "piston-baseline.spec.ts",
  ],
  grep: /@aceptacion|el movimiento no multiplica|el arrastre confirma|@linea-base|@crecimiento|@piston-serie/,
  use: { ...docker.use, trace: "off", screenshot: "off" },
});
