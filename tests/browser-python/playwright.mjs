import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "@playwright/test";

export const engines = [chromium, firefox, webkit];
export const greeting = "¡Hola, Inés!\nPeña del Águila\n";

export async function start(page, name) {
  await page.selectOption("#sample", name);
  await page.click("#run");
}

export async function finish(page, expected) {
  await page.waitForFunction(() => !document.querySelector("#sample").disabled, null, { timeout: 65000 });
  const result = await page.evaluate(async () => (await import("/app.mjs")).last);
  assert.equal(result?.state, expected, await page.textContent("#status"));
  assert.equal(result.verdict.counts, false);
  return result;
}

export async function execute(page, name, expected = "done") {
  await start(page, name);
  return finish(page, expected);
}
