import { test, expect } from "@playwright/test";
import { learningPaths } from "../../src/lib/learning-paths";
import { modulesForPath } from "../../src/lib/learning-modules";
import { logicModules } from "../../content/python/curriculum/python-logic-curriculum";
import { legacyWorkspace, openLearningHelp } from "../support/workspace";

for (const path of learningPaths) {
  test(`${path.title} presenta módulos y permite continuar sin bloqueos`, async ({ page }) => {
    await page.goto(`/rutas/${path.slug}?lenguaje=python`);
    const modules = legacyWorkspace ? modulesForPath(path.slug, "python") : logicModules.filter(unit => unit.path === path.slug);
    await expect(page.locator(".route-module")).toHaveCount(modules.length);
    for (const [index, unit] of modules.entries()) {
      await expect(page.locator(".route-module").nth(index).getByRole("button", { name: unit.title.replace(/^\d+\.\s*/, "") })).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: "Pon en práctica lo aprendido", exact: true })).toBeVisible();
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Abrir primer integrador", exact: true })).toBeVisible();
    const next = learningPaths.find(entry => entry.order > path.order);
    const prefix = !legacyWorkspace && next?.slug === "un-paso-mas" ? "Profundización opcional:" : "Continuar con";
    if (next) await expect(page.getByRole("link", { name: `${prefix} ${next.title}`, exact: true })).toHaveAttribute("href", `/rutas/${next.slug}?lenguaje=python`);
  });
}

test("Python presenta una actividad inicial y conserva su espacio en móvil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  const slug = legacyWorkspace ? "logica-guarda-cantidad" : "python-logica-a01-1";
  await page.goto(`/ejercicios/${slug}?lenguaje=python&ruta=desde-cero`);
  await expect(page.getByRole("heading", { name: legacyWorkspace ? "Guarda una cantidad" : "Señales en el muelle", exact: true })).toBeVisible();
  await openLearningHelp(page);
  await expect(page.getByRole("region", { name: "Teoría y ejemplo" })).toBeVisible();
  await page.getByRole("button", { name: "Código", exact: true }).click();
  await expect(page.getByText("Lenguaje del ejercicio: Python", { exact: true })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Lenguaje del ejercicio", exact: true })).toHaveCount(0);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await page.getByRole("button", { name: "Editor sencillo", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Editor sencillo de Python", exact: true })).toHaveValue(legacyWorkspace ? /puntos = 8/ : 'print("listo")\nprint("volver")');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
