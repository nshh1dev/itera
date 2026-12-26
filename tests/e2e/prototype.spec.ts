import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });
const simple = (page: Page) => page.getByRole("textbox", { name: "Editor sencillo de Python" });
const check = (page: Page) => button(page, "Comprobar solución");
const dialog = (page: Page) => page.getByRole("dialog");

if (process.env.ITERA_E2E_PRODUCTION === "1") {
  test("el prototipo no está disponible en compilado", async ({ page }) => {
    expect((await page.goto("/prototipo"))?.status()).toBe(404);
    await expect(page.getByText("Empezar desde cero", { exact: true })).toHaveCount(0);
  });
} else {
  test.beforeEach(async ({ page }) => {
    await page.goto("/prototipo");
    await expect(link(page, "Empezar desde cero")).toBeVisible();
  });

  for (const [width, height] of [[1280, 720], [1366, 768], [1440, 1000]]) {
    test(`prototipo · corregir y avanzar sin desplazar resultados a ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await link(page, "Empezar desde cero").press("Enter");
      await expect(page.locator(".monaco-editor")).toBeVisible();
      await expect(button(page, "Otra forma de resolverlo")).toHaveCount(0);
      await check(page).click();
      await expect(page.getByText(/Línea 2:.*volver.*salir/)).toBeInViewport();
      await button(page, "Editor sencillo").click();
      await simple(page).fill('print("listo")\nprint("salir")');
      await button(page, "Probar ejemplo").click();
      await expect(page.getByText("El ejemplo coincide")).toBeVisible();
      await expect(dialog(page)).toHaveCount(0);
      await check(page).press("Enter");
      await expect(dialog(page)).toContainText("¡Lo lograste!");
      await page.keyboard.press("Escape");
      await expect(check(page)).toBeFocused();
      const next = button(page, "Siguiente ejercicio");
      await expect(next).toBeInViewport({ ratio: 1 });
      await page.reload();
      await expect(next).toBeInViewport({ ratio: 1 });
      await expect(dialog(page)).toHaveCount(0);
      await next.press("Enter");
      await expect(page.getByRole("heading", { name: "Dos avisos en la puerta" })).toBeVisible();
      await simple(page).fill("# borrador de ruta");
      await link(page, "Inicio").click();
      await link(page, "Continuar").click();
      await expect(simple(page)).toHaveValue("# borrador de ruta");
    });
  }

  test("prototipo · buscar, distinguir cambios de aperturas y volver a la misma ficha", async ({ page }) => {
    await link(page, "Explorar").click();
    const search = page.getByRole("searchbox");
    await search.fill("puerta");
    await page.getByLabel("Nivel").selectOption("Principiante");
    const card = page.getByRole("link", { name: /B10.3/ });
    await card.click();
    await button(page, "Editor sencillo").click();
    await simple(page).fill("# solo aperturas");
    await page.getByLabel("Salida simulada").fill("2");
    await check(page).click();
    await dialog(page).getByText("¿Cómo se razona?").click();
    await expect(dialog(page)).toContainText("3 cambios y 2 aperturas");
    await page.keyboard.press("Escape");
    await button(page, "Otra forma de resolverlo").click();
    await expect(dialog(page)).toContainText("bloques de unos");
    await button(page, "Volver al ejercicio").click();
    await button(page, "Comparar con B10.2").click();
    await expect(simple(page)).not.toHaveValue("# solo aperturas");
    await button(page, "Comparar con B10.3").click();
    await expect(simple(page)).toHaveValue("# solo aperturas");
    await button(page, "Volver a explorar").click();
    await expect(search).toHaveValue("puerta");
    await expect(card).toBeFocused();
    await link(page, "Rutas").click();
    await card.click();
    await expect(simple(page)).toHaveValue("# solo aperturas");
  });

  test("prototipo · infinito desde cero, consulta, variante, filtros, favoritos y regreso", async ({ page }) => {
    await button(page, "Probar un reto").click();
    await expect(page.getByRole("heading", { name: "El primer puerto avisado" })).toBeVisible();
    await button(page, "Editor sencillo").click();
    await simple(page).fill("# mi primer aviso");
    await check(page).click();
    const help = button(page, "¿Qué necesito saber?");
    await help.press("Enter");
    await dialog(page).getByText("Enlace de una dirección").press("Enter");
    await expect(dialog(page)).toContainText("sentido único");
    await page.keyboard.press("Escape");
    await expect(help).toBeFocused();
    await expect(simple(page)).toHaveValue("# mi primer aviso");
    await expect(page.getByText(/Primer ejemplo: has indicado/)).toBeVisible();
    await button(page, "Otro reto").click();
    await expect(page.getByText(/Variante de T77/)).toBeVisible();
    await simple(page).fill("# ambas islas");
    await button(page, "Guardar favorito").click();
    await button(page, "Más fácil").click();
    await dialog(page).getByLabel("Tema").selectOption("Redes");
    await expect(dialog(page)).toContainText("No hay retos");
    await dialog(page).getByLabel("Tema").selectOption("Secuencias");
    await button(page, "Aplicar y cambiar").click();
    await expect(page.getByText(/T81 ·/)).toBeVisible();
    await button(page, "Otro reto").click();
    await expect(dialog(page)).toContainText("No quedan retos nuevos");
    await page.keyboard.press("Escape");
    await link(page, "Inicio").click();
    await page.getByRole("link", { name: /Favoritos/ }).click();
    await page.getByRole("link", { name: /T77-ambas/ }).click();
    await link(page, "Inicio").click();
    await page.reload();
    await expect(link(page, "Empezar desde cero")).toBeVisible();
    await button(page, "Retomar reto").click();
    await expect(simple(page)).toHaveValue("# ambas islas");
    await expect(button(page, "Filtros (2)")).toBeVisible();
    await expect(button(page, "Quitar de favoritos")).toBeVisible();
  });

  test("prototipo · tema oscuro, teclado y paneles a 320 px sin desbordamiento", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.setViewportSize({ width: 320, height: 640 });
    await button(page, "Usar tema oscuro").click();
    await button(page, "Probar un reto").click();
    await button(page, "Código").click();
    await button(page, "Editor sencillo").click();
    await simple(page).fill("# borrador estrecho");
    await button(page, "Enunciado").click();
    await button(page, "¿Cómo se razona?").click();
    await expect(dialog(page)).toContainText("minuto 3");
    await page.keyboard.press("Escape");
    await button(page, "Código").click();
    await expect(simple(page)).toHaveValue("# borrador estrecho");
    await expect(button(page, "Usar tema claro")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
