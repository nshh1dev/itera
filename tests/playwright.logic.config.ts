import { defineConfig } from "@playwright/test";
import real from "./playwright.real.config";

// Esta suite publica dos ediciones completas. Exige una base efímera dedicada.
const url = new URL(process.env.DATABASE_URL ?? "");
if (url.hostname !== "127.0.0.1" || url.port !== "55434" || !/^\/itera_l7_[a-z0-9]+$/.test(url.pathname)) {
  throw new Error("Usa una base temporal itera_l7_* en 127.0.0.1:55434.");
}
export default defineConfig({ ...real, testDir: ".", testMatch: "logic-edition.spec.ts", timeout: 180000 });
