import { test, expect } from "@playwright/test";
import { functionCode, functionSlug, functionTitle, functionUrl, openSimpleEditor } from "../support/workspace";

test("la cabecera de Atlas mantiene la navegación accesible", async ({ page }) => {
  await page.goto("/inicio");
  const sections = page.getByRole("navigation", { name: "Secciones", exact: true });
  await expect(sections).toBeVisible();
  await expect(page.getByRole("button", { name: "Contraer navegación", exact: true })).toHaveCount(0);
  const paths = page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: "Rutas", exact: true });
  await paths.focus();
  await paths.click();
  await expect(page).toHaveURL(/\/rutas$/);
  await page.reload();
  await expect(sections).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: "Rutas", exact: true })).toHaveAttribute("aria-current", "page");
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(sections).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(sections).toBeVisible();
});

test("la navegación móvil inferior navega sin cajón ni desbordamiento", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/inicio");
  const bottomnav = page.getByRole("navigation", { name: "Navegación principal" });
  await expect(bottomnav).toBeVisible();
  await bottomnav.getByRole("link", { name: "Ejercicios", exact: true }).click();
  await expect(page).toHaveURL(/\/ejercicios$/);
  await expect(bottomnav.getByRole("link", { name: "Ejercicios", exact: true })).toHaveAttribute("aria-current", "page");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.goBack();
  await expect(page).toHaveURL(/\/inicio$/);
});

test("los filtros móviles muestran la selección y se pueden quitar sin cambiar de lenguaje", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ejercicios?lenguaje=javascript");
  await expect(page.getByLabel("Nivel", { exact: true })).not.toBeVisible();
  await page.getByRole("button", { name: "Filtros", exact: true }).click();
  await expect(page.getByLabel("Lenguaje", { exact: true })).toHaveCount(0);
  await page.getByLabel("Nivel", { exact: true }).selectOption("ADVANCED");
  await expect(page).toHaveURL(/nivel=ADVANCED/);
  await expect(page.getByRole("link", { name: "Quitar filtro: Avanzado", exact: true })).toBeVisible();
  await expect(page.getByLabel("Lenguaje", { exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Quitar filtro: Avanzado", exact: true }).click();
  await expect(page.getByRole("link", { name: "Quitar filtro: Avanzado", exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Lenguaje", { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test("el IDE permite ajustar paneles por teclado y colapsar los resultados", async ({ page }) => {
  await page.goto(functionUrl);
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await expect(page.locator(".monaco-editor-background").first()).toHaveCSS("background-color", "rgb(255, 253, 247)");
  const width = page.getByRole("separator", { name: "Ajustar ancho de los paneles" });
  await width.focus();
  await page.keyboard.press("ArrowRight");
  await expect(width).toHaveAttribute("aria-valuenow", "36");
  const editorBefore = await page.locator(".editor-region").boundingBox();
  await page.getByRole("button", { name: "Ocultar enunciado" }).click();
  await expect(page.locator("#workspace-statement")).toBeHidden();
  await expect.poll(async () => (await page.locator(".editor-region").boundingBox())!.width).toBeGreaterThan(editorBefore!.width);
  await page.getByRole("button", { name: "Ver enunciado" }).click();
  await expect(width).toHaveAttribute("aria-valuenow", "36");
  await expect(width).toHaveAttribute("aria-controls", "workspace-statement");
  await width.press("End");
  await expect(width).toHaveAttribute("aria-valuenow", "55");
  await width.press("Home");
  await expect(width).toHaveAttribute("aria-valuenow", "28");
  const height = page.getByRole("separator", { name: "Ajustar altura de resultados" });
  await height.focus();
  await page.keyboard.press("ArrowUp");
  await expect(height).toHaveAttribute("aria-valuenow", "200");
  await page.getByRole("button", { name: "Contraer resultados", exact: true }).click();
  await expect(page.getByText("Aquí verás el resultado de tu código.", { exact: true })).not.toBeVisible();
  await page.getByRole("button", { name: "Expandir resultados", exact: true }).click();
  await expect(page.getByText("Aquí verás el resultado de tu código.", { exact: true })).toBeVisible();
  const editor = await page.locator(".editor-region").boundingBox();
  expect(editor!.width).toBeGreaterThanOrEqual(420);
  await page.screenshot({ path: ".local/screenshots/ui-workspace-light.png", fullPage: true, animations: "disabled" });
  await page.getByRole("button", { name: "Cambiar tema claro u oscuro" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator(".workspace-statement")).toHaveCSS("background-color", "rgb(20, 25, 46)");
  await expect(page.locator(".monaco-editor-background").first()).toHaveCSS("background-color", "rgb(20, 25, 46)");
  await page.screenshot({ path: ".local/screenshots/ui-workspace-dark.png", fullPage: true, animations: "disabled" });
  await page.getByRole("button", { name: "Cambiar tema claro u oscuro" }).click();
  await expect(page.locator(".monaco-editor-background").first()).toHaveCSS("background-color", "rgb(255, 253, 247)");
});

test("las opciones del editor y la confirmación conservan el código y restauran el foco", async ({ page }) => {
  await page.goto(functionUrl);
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  const code = "def solve(data):\n    # Mi borrador\n    return 42\n";
  await editor.fill(code);
  const options = page.getByRole("button", { name: "Opciones del editor", exact: true });
  await options.click();
  await page.getByRole("button", { name: "Aumentar tamaño del código" }).click();
  await expect(page.getByRole("dialog").getByLabel("Tamaño del código", { exact: true })).toHaveText("17");
  await page.keyboard.press("Escape");
  await expect(options).toBeFocused();
  await expect(editor).toHaveCSS("font-size", "17px");
  await options.click();
  await page.getByRole("button", { name: "Restablecer plantilla", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "¿Restablecer plantilla?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancelar", exact: true })).toBeFocused();
  await page.screenshot({ path: ".local/screenshots/ui-confirmation.png", fullPage: true, animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(options).toBeFocused();
  await expect(editor).toHaveValue(code);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Cambiar tema claro u oscuro" }).click();
  await options.click();
  await page.getByRole("button", { name: "Restablecer plantilla", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCSS("background-color", "rgb(32, 38, 67)");
  await page.screenshot({ path: ".local/screenshots/ui-confirmation-dark.png", fullPage: true, animations: "disabled" });
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await expect(editor).toHaveValue(code);
  await page.reload();
  await expect(page.getByRole("button", { name: "Usar editor avanzado", exact: true })).toBeVisible();
  await expect(editor).toHaveValue(code);
  await expect(editor).toHaveCSS("font-size", "17px");
});

test("las pantallas se adaptan sin desbordamientos y conservan el editor entre paneles", async ({ page }) => {
  for (const width of [320, 768, 1024, 1199, 1200]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/ejercicios");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Catálogo a ${width}px`).toBeTruthy();
    await page.goto(`/ejercicios/${functionSlug}?lenguaje=javascript`);
    await expect(page.getByRole("heading", { name: functionTitle, exact: true })).toBeVisible();
    if (width < 1200) await page.getByRole("button", { name: "Código", exact: true }).click();
    await openSimpleEditor(page);
    const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
    await editor.fill(functionCode);
    if (width < 1200) {
      await page.getByRole("button", { name: "Resultados", exact: true }).click();
      await page.getByRole("button", { name: "Código", exact: true }).click();
    }
    if (width === 1199 || width === 1200) {
      if (width < 1200) await page.getByRole("button", { name: "Enunciado", exact: true }).press("Enter");
      const hint = page.getByRole("button", { name: "Mostrar una pista", exact: true });
      await hint.press("Enter");
      await expect(page.getByRole("heading", { name: "Pista 1", exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(editor).toBeFocused();
    }
    await expect(editor).toHaveValue(functionCode);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Editor a ${width}px`).toBeTruthy();
    if (width === 320) await page.screenshot({ path: ".local/screenshots/ui-workspace-mobile.png", fullPage: true, animations: "disabled" });
  }
  await page.setViewportSize({ width: 1200, height: 620 });
  await expect(page.getByRole("button", { name: "Comprobar solución", exact: true })).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/inicio");
  await page.screenshot({ path: ".local/screenshots/ui-home-mobile.png", fullPage: true, animations: "disabled" });
});

test("las superficies y listas mantienen su jerarquía en ambos temas y tamaños", async ({ page }) => {
  const screens = [
    { path: "/inicio", title: undefined, name: "home" },
    { path: "/ejercicios", title: "Ejercicios", name: "catalog" },
    { path: "/rutas", title: "Rutas", name: "paths" },
    { path: "/rutas/desde-cero", title: "Desde cero", name: "path" },
  ];
  for (const theme of ["light", "dark"]) {
    await page.goto("/inicio");
    if (theme === "dark") await page.getByRole("button", { name: "Cambiar tema claro u oscuro" }).click();
    for (const screen of screens) {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(screen.path);
        await expect(page.getByRole("heading", { level: 1, name: screen.title, exact: true })).toBeVisible();
        await expect(page.locator(".shell")).toHaveCSS("background-color", theme === "dark" ? "rgb(22, 27, 51)" : "rgb(250, 245, 230)");
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${screen.path} ${theme} ${width}px`).toBeTruthy();
        await page.screenshot({ path: `.local/screenshots/ui-${screen.name}-${theme}-${width}.png`, fullPage: true, animations: "disabled" });
      }
    }
  }
});
