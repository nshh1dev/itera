import { test, expect } from "@playwright/test";
import { learningPaths } from "../../src/lib/learning-paths";
import { modulesForPath } from "../../src/lib/learning-modules";
import { logicModules } from "../../content/python/curriculum/python-logic-curriculum";
import { legacyWorkspace, openLearningHelp, openSimpleEditor } from "../support/workspace";

test("el mapa y el índice abren las mismas rutas y señalan el siguiente paso", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/rutas");
  const map = page.locator(".atlas-stops a");
  const index = page.locator(".path-index-entry");
  await expect(map).toHaveCount(4);
  await expect(index).toHaveCount(4);
  for (const [i, path] of learningPaths.entries()) {
    const href = `/rutas/${path.slug}?lenguaje=python`;
    await expect(map.nth(i)).toHaveAttribute("href", href);
    await expect(map.nth(i)).toBeInViewport({ ratio: 1 });
    await expect(index.nth(i)).toHaveAttribute("href", href);
  }
  const next = page.locator(".path-index [data-suggested] .trail-action");
  await expect(next).toBeInViewport({ ratio: 1 });
  const href = await next.getAttribute("href");
  await page.screenshot({ path: ".local/screenshots/rutas-1280.png" });
  await map.first().click();
  const current = page.locator('.trail-step[aria-current="step"]');
  await expect(current).toHaveAttribute("href", href!);
  await expect(current).toBeInViewport({ ratio: 1 });
  if (!legacyWorkspace) {
    await expect(current).toContainText("Localizar la instrucción que produce un mensaje equivocado");
    await expect(current).not.toContainText("Si solo cambias la primera instrucción");
  }
  await page.screenshot({ path: ".local/screenshots/etapas-1280.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  const action = current.locator(".trail-action");
  await expect(action).toBeInViewport({ ratio: 1 });
  const bounds = (await action.boundingBox())!;
  const bottom = page.getByRole("navigation", { name: "Navegación principal" });
  expect(bounds.y + bounds.height).toBeLessThan((await bottom.boundingBox())!.y);
  await page.screenshot({ path: ".local/screenshots/etapas-390.png" });
});

test("el índice abre una etapa plegada y Atrás devuelve el foco al paso explorado", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/rutas/desde-cero?lenguaje=python");
  const stage = page.locator(".route-module").last();
  const toggle = stage.getByRole("button");
  await expect(toggle).toBeEnabled();
  await toggle.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const index = page.locator(".trail-index");
  await index.locator("summary").press("Enter");
  const jump = index.getByRole("link").last();
  await jump.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toBeInViewport();
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Tab");
  const step = stage.getByRole("link").first();
  await expect(step).toBeFocused();
  await step.press("Enter");
  await page.getByRole("button", { name: "Código", exact: true }).click();
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  await editor.fill("# seguir aquí");
  await page.goBack();
  await expect(step).toBeFocused();
  await expect(step).toBeInViewport({ ratio: 1 });
  await step.press("Enter");
  await page.getByRole("button", { name: "Código", exact: true }).click();
  await expect(editor).toHaveValue("# seguir aquí");
});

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
