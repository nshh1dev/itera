import { defineConfig } from "@playwright/test";
import { browserConfig } from "./support/playwright";

export default defineConfig({
  ...browserConfig("docker"),
  testMatch: ["real/**/*.spec.ts", "docker/**/*.spec.ts", "e2e/account.spec.ts", "e2e/motion.spec.ts", "e2e/onboarding.spec.ts"],
});
