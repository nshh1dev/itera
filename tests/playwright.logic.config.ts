import { defineConfig } from "@playwright/test";
import { browserConfig } from "./support/playwright";

export default defineConfig({
  ...browserConfig("logic"), testMatch: "logic-edition.spec.ts", timeout: 180000,
});
