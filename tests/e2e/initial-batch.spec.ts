import "dotenv/config";
import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { openLearningHelp, openSimpleEditor } from "../support/workspace";
import { postAuth } from "./auth-request";

const batch = logicSources.slice(0, 12);
const example = batch[1];
const url = (slug: string) => `/ejercicios/${slug}?lenguaje=python`;

test("las doce primeras actividades presentan guía, ejemplos y plantilla de Python", async ({ page }) => {
  test.setTimeout(120000);
  for (const { slug, content } of batch) {
    const [variant] = content.variants;
    await page.goto(url(slug));
    await openLearningHelp(page);
    const guide = page.getByRole("region", { name: "Guía de aprendizaje" });
    for (const goal of content.practiceGoals) await expect(guide.getByText(goal, { exact: true })).toBeVisible();
    await expect(guide.getByText(/todavía no tiene|no especifica/)).toHaveCount(0);
    const previous = guide.getByRole("navigation", { name: "Ejercicios previos recomendados" });
    await expect(previous.getByRole("link")).toHaveCount(content.prerequisiteSlugs.length);
    for (const id of content.prerequisiteSlugs) await expect(previous.locator(`a[href^="/ejercicios/${id}?"]`)).toBeVisible();
    await expect(page.locator(".example-panel")).toHaveCount(variant.tests.filter(item => item.visible).length);
    await openSimpleEditor(page);
    await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue(variant.starter);
    const response = await page.request.get(url(slug));
    expect(response.ok()).toBeTruthy();
    expect(await response.text()).not.toContain(variant.explanation);
  }
});

for (const theme of ["light", "dark"] as const) {
  for (const width of [320, 1440]) {
    test(`la guía conserva lectura, foco y anchura a ${width}px en ${theme}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(value => localStorage.setItem("theme", value), theme);
      await page.goto(url(example.slug));
      await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /light/);
      if (width >= 1200) await expect(page.locator(".monaco-editor")).toBeVisible();
      else await expect(page.locator(".monaco-editor")).toBeAttached();
      await openLearningHelp(page);
      const guide = page.getByRole("region", { name: "Guía de aprendizaje" });
      await expect(guide.getByRole("heading", { name: "Qué vas a practicar", exact: true })).toBeVisible();
      const link = guide.getByRole("link").first();
      await page.keyboard.press("Tab");
      await link.focus();
      await expect(link).toBeFocused();
      expect(await link.evaluate(element => getComputedStyle(element).outlineStyle)).not.toBe("none");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      const statement = page.getByRole("region", { name: "Enunciado", exact: true });
      expect(await statement.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    });
  }
}

test("consultar la solución explicada no concede progreso", async ({ page }) => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const email = `primeros-${randomUUID()}@example.test`;
  try {
    const signup = await postAuth(page.request, "/api/auth/sign-up/email", { name: "Prueba", email, password: randomUUID() });
    expect(signup.ok()).toBe(true);
    await page.goto(url(example.slug));
    await page.getByRole("button", { name: "Ver solución explicada", exact: true }).click();
    const panel = page.getByRole("region", { name: "Ver solución explicada", exact: true });
    await expect(panel.getByText(/Leerla no marca el ejercicio como resuelto\./)).toBeVisible();
    await expect(panel.locator("pre")).toHaveText(example.content.variants[0].solution);
    expect(await db.progress.count({ where: { user: { email } } })).toBe(0);
    expect(await db.submission.count({ where: { user: { email } } })).toBe(0);
  } finally {
    await db.user.deleteMany({ where: { email } });
    await db.$disconnect();
  }
});
