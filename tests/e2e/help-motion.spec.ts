import { conceptsTitle, functionSlug, functionUrl } from "../support/workspace";
import "dotenv/config";
import { mkdir } from "node:fs/promises";
import { test, expect, type BrowserContext } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { postAuth } from "./auth-request";
import { openSimpleEditor } from "../support/workspace";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const email = `help-motion-${Date.now()}@example.test`;
let cookies: Awaited<ReturnType<BrowserContext["cookies"]>> = [];
test.beforeAll(async ({ request }) => {
  const response = await postAuth(request, "/api/auth/sign-up/email", { name: "Prueba de pistas", email, password: "Itera-help-motion-12345" });
  expect(response.ok(), await response.text()).toBeTruthy();
  cookies = (await request.storageState()).cookies;
  const user = await db.user.findUniqueOrThrow({ where: { email } });
  const variant = await db.exerciseVariant.findFirstOrThrow({ where: { language: "python", version: { published: true, exercise: { slug: functionSlug } } }, orderBy: { version: { number: "desc" } } });
  await db.submission.create({ data: { userId: user.id, variantId: variant.id, mode: "examples", status: "FAILED", code: "# intento de prueba", idempotencyKey: email, passedCount: 0, totalCount: 2 } });
});
test.afterAll(async () => { await db.user.deleteMany({ where: { email } }); await db.$disconnect(); });

for (const { width, height, theme } of [
  { width: 390, height: 900, theme: "dark" },
  { width: 1440, height: 900, theme: "light" },
  { width: 390, height: 480, theme: "light" },
  { width: 1440, height: 480, theme: "dark" },
] as const) {
  test(`ayuda progresiva conserva pistas, solución y editor: ${width}x${height}, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: theme });
    await page.context().addCookies(cookies);
    await page.goto(functionUrl);
    const editor = page.locator(".monaco-editor");
    await expect(editor).toBeAttached();
    await editor.evaluate(node => node.setAttribute("data-preserved", "true"));
    const solution = page.getByRole("button", { name: "Ver solución explicada", exact: true });
    const help = page.locator(".workspace-reference");
    const guide = help.getByRole("region", { name: "Guía de aprendizaje" });
    await expect(guide.locator(".arc-disclosure-trigger")).toHaveCount(2);
    const theory = help.getByRole("button", { name: "Teoría y objetivos", exact: true });
    await expect(theory).toHaveAttribute("aria-expanded", "false");
    await expect(help.getByRole("region", { name: "Teoría y ejemplo" })).not.toBeVisible();
    await theory.focus();
    await theory.press("Enter");
    await expect(help.getByRole("region", { name: "Teoría y ejemplo" })).toBeVisible();
    await theory.press("Enter");
    await expect(theory).toHaveAttribute("aria-expanded", "false");
    await expect(theory).toBeFocused();
    await expect(help.getByRole("heading", { name: conceptsTitle, exact: true })).toBeVisible();
    await expect(solution).toHaveAttribute("aria-expanded", "false");
    const panel = page.getByRole("region", { name: "Pistas", exact: true });
    await panel.getByRole("button", { name: "Mostrar una pista" }).click();
    const firstHint = panel.getByRole("heading", { name: "Pista 1", exact: true });
    await expect(firstHint).toBeVisible();
    await firstHint.evaluate(node => node.setAttribute("data-preserved-hint", "true"));
    const toggleHints = panel.getByRole("button", { name: "Pistas", exact: true });
    await toggleHints.click();
    await expect(firstHint).toBeHidden();
    await toggleHints.click();
    await expect(firstHint).toHaveAttribute("data-preserved-hint", "true");
    await expect(panel.getByRole("heading", { name: "Pista 2", exact: true })).toHaveCount(0);
    await panel.getByRole("button", { name: "Mostrar otra pista", exact: true }).click();
    await expect(panel.getByRole("heading", { name: "Pista 2", exact: true })).toBeVisible();
    const review = panel.getByRole("button", { name: "Revisar errores comunes", exact: true });
    if (await review.count()) {
      await expect(panel.getByRole("heading", { name: "Errores comunes", exact: true })).toHaveCount(0);
      await review.click();
      await expect(panel.getByRole("heading", { name: "Errores comunes", exact: true })).toBeVisible();
      await review.click();
      await expect(review).toHaveAttribute("aria-expanded", "false");
    }
    await solution.click();
    const solutionPanel = page.locator("#workspace-statement").getByRole("region", { name: "Ver solución explicada", exact: true });
    await expect(solutionPanel.locator("pre")).toBeVisible();
    await expect(solutionPanel.getByText(/Leerla no marca el ejercicio como resuelto\./)).toBeVisible();
    await expect(solutionPanel.getByText("Leer una solución no marca el ejercicio como resuelto.", { exact: true })).toHaveCount(0);
    await solution.click();
    await expect(solutionPanel).toBeHidden();
    await expect(solution).toBeFocused();
    await page.getByRole("tab", { name: "Herramientas" }).click();
    await expect(firstHint).toBeHidden();
    await page.getByRole("tab", { name: "Apuntes" }).click();
    await expect(page.getByLabel("Mi apunte de este ejercicio")).toBeVisible();
    await page.getByRole("tab", { name: "Ayudas" }).click();
    await expect(firstHint).toBeVisible();
    await expect(firstHint).toHaveAttribute("data-preserved-hint", "true");
    await theory.click();
    await expect(help.getByRole("region", { name: "Teoría y ejemplo" })).toBeVisible();
    await theory.click();
    await expect(firstHint).toHaveAttribute("data-preserved-hint", "true");
    await expect(editor).toHaveAttribute("data-preserved", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await mkdir(".local/screenshots", { recursive: true });
    await page.screenshot({ path: `.local/screenshots/help-inline-${width}-${height}-${theme}.png` });
    await expect(page.locator("#workspace-statement #workspace-history")).toHaveCount(0);
    if (width < 1200) await page.getByRole("button", { name: "Resultados", exact: true }).click();
    const results = page.getByRole("region", { name: "Resultados de ejecución", exact: true });
    await expect(results.getByText("Aquí verás el resultado de tu código.", { exact: true })).toBeVisible();
    await expect(results.getByRole("button", { name: "Tus intentos en este ejercicio", exact: true })).toHaveCount(0);
    if (width < 1200) await page.getByRole("button", { name: "Código", exact: true }).click();
    await page.getByRole("button", { name: "Historial", exact: true }).click();
    const history = page.getByRole("dialog", { name: "Historial de este ejercicio", exact: true });
    await expect(history).toContainText("0/2 pruebas");
    await history.getByRole("button", { name: "Cerrar", exact: true }).click();
    await expect(editor).toHaveAttribute("data-preserved", "true");
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    expect(await db.progress.count({ where: { userId: user.id } })).toBe(0);
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`las ayudas Python se pueden abrir y cerrar con entrada táctil: ${theme}`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: "http://127.0.0.1:3000", viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: theme, reducedMotion: "reduce" });
    try {
      await context.addCookies(cookies);
      await context.addInitScript(value => localStorage.setItem("theme", value), theme);
      const page = await context.newPage();
      await page.goto(functionUrl);
      await page.getByRole("button", { name: "Código", exact: true }).tap();
      await openSimpleEditor(page);
      const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
      const code = "# Conservado al consultar ayudas por tacto\ndef solve(data):\n    return 0\n";
      await editor.fill(code);
      await page.getByRole("button", { name: "Enunciado", exact: true }).tap();
      const theory = page.getByRole("button", { name: "Teoría y objetivos", exact: true });
      await expect(theory).toHaveAttribute("aria-expanded", "false");
      await theory.tap();
      await expect(page.getByRole("region", { name: "Teoría y ejemplo", exact: true })).toBeVisible();
      await theory.tap();
      await expect(theory).toHaveAttribute("aria-expanded", "false");
      const hint = page.getByRole("button", { name: "Mostrar una pista", exact: true });
      await hint.tap();
      await expect(page.getByRole("heading", { name: "Pista 1", exact: true })).toBeVisible();
      const solution = page.getByRole("button", { name: "Ver solución explicada", exact: true });
      for (const control of [theory, solution]) {
        const bounds = (await control.boundingBox())!;
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
      }
      await solution.tap();
      const solutionPanel = page.getByRole("region", { name: "Ver solución explicada", exact: true });
      await expect(solutionPanel.locator("pre")).toBeVisible();
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await mkdir(".local/screenshots", { recursive: true });
      await page.screenshot({ path: `.local/screenshots/python-touch-${theme}.png` });
      await solution.tap();
      await expect(solutionPanel).toBeHidden();
      await expect(solution).toBeFocused();
      await page.getByRole("button", { name: "Código", exact: true }).tap();
      await expect(editor).toHaveValue(code);
    } finally { await context.close(); }
  });
}
