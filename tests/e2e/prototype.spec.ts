import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });
const simple = (page: Page) => page.getByRole("textbox", { name: "Editor sencillo de Python" });
const check = (page: Page) => button(page, "Comprobar solución");
const dialog = (page: Page) => page.getByRole("dialog");
const routeStep = (page: Page, name: RegExp) => page.getByRole("link", { name });
const confirmChange = (page: Page) => button(page, "Sí, cambiar de reto");

if (process.env.ITERA_E2E_PRODUCTION === "1") {
  test("el prototipo no está disponible en compilado", async ({ page }) => {
    expect((await page.goto("/prototipo"))?.status()).toBe(404);
    await expect(page.getByText("¿Qué quieres hacer hoy?")).toHaveCount(0);
  });
} else {
  test.beforeEach(async ({ page }) => {
    await page.goto("/prototipo");
    await expect(link(page, "Rutas")).toBeVisible();
  });

  for (const [width, height] of [[1280, 720], [1366, 768], [1440, 1000]]) {
    test(`prototipo · corregir y avanzar sin desplazar resultados a ${width} × ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await link(page, "Rutas").press("Enter");
      await routeStep(page, /Señales en el muelle/).press("Enter");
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
      await link(page, "Rutas").click();
      await routeStep(page, /Dos avisos en la puerta.*Continuar/).click();
      await expect(simple(page)).toHaveValue("# borrador de ruta");
    });
  }

  test("prototipo · cada portada es un único enlace y el cuaderno está en todas las vistas", async ({ page }) => {
    for (const target of ["Rutas", "Modo infinito"]) {
      await link(page, target).click({ position: { x: 55, y: 50 } });
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(target === "Rutas" ? "Tu recorrido" : "El primer puerto avisado");
      const notebook = page.getByRole("navigation", { name: "Mi cuaderno" });
      await expect(notebook.getByRole("link")).toHaveText(["Progreso", "Historial", "Favoritos"]);
      await link(page, "Inicio").click();
    }
    await link(page, "Historial").click();
    await expect(page.getByText("Aún no hay actividad")).toBeVisible();
  });

  test("prototipo · itinerario sin buscador, cambios y aperturas, vuelta al mismo paso", async ({ page }) => {
    await link(page, "Rutas").click();
    await expect(page.getByRole("heading", { name: "Tu recorrido" })).toBeVisible();
    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await expect(page.getByRole("combobox")).toHaveCount(0);
    const step = routeStep(page, /Cuántas veces se abrió/);
    await step.click();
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
    await link(page, "Rutas").click();
    await expect(step).toBeFocused();
    await step.click();
    await expect(simple(page)).toHaveValue("# solo aperturas");
  });

  test("prototipo · vista previa, cancelación, un único ajuste de sorteo y vuelta al anterior", async ({ page }) => {
    await link(page, "Modo infinito").click();
    await expect(link(page, "Empezar reto")).toBeVisible();
    await expect(page.getByRole("region", { name: "Código y resultados" })).toHaveCount(0);
    await button(page, "Otro reto").click();
    await expect(dialog(page)).toContainText("Confirmación de ambos puertos");
    await button(page, "Cancelar").click();
    await expect(button(page, "Otro reto")).toBeFocused();
    await button(page, "Otro reto").click();
    await dialog(page).getByText("Filtros", { exact: true }).click();
    await dialog(page).getByLabel("Nivel").selectOption("Iniciación");
    await dialog(page).getByLabel("Tema").selectOption("Redes");
    await expect(dialog(page)).toContainText("No hay retos");
    await expect(confirmChange(page)).toHaveCount(0);
    await dialog(page).getByLabel("Tema").selectOption("Secuencias");
    await confirmChange(page).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("La señal entre dos silencios");
    await page.reload();
    await button(page, "Otro reto").click();
    await expect(dialog(page)).toContainText("Solo hay un reto");
    await button(page, "Quitar filtros").click();
    await page.keyboard.press("Escape");
    await button(page, "Otro reto").click();
    await expect(dialog(page).getByLabel("Nivel")).toHaveValue("Iniciación");
    await page.keyboard.press("Escape");
    await button(page, "Volver al anterior").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("El primer puerto avisado");
    await link(page, "Historial").click();
    await expect(page.getByText("Aún no hay actividad")).toBeVisible();
  });

  test("prototipo · favoritos de ambos modos antes de abrir, sin actividad ni progreso", async ({ page }) => {
    await link(page, "Rutas").click();
    await button(page, "Guardar favorito: Señales en el muelle").press("Enter");
    await link(page, "Modo infinito").click();
    await button(page, "Guardar favorito").click();
    await link(page, "Historial").click();
    await expect(page.getByText("Aún no hay actividad")).toBeVisible();
    await link(page, "Progreso").click();
    await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
    await expect(page.getByText("0 retos resueltos")).toBeVisible();
    await link(page, "Favoritos").click();
    await page.reload();
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Rutas", "Modo infinito"]);
    await routeStep(page, /Señales en el muelle/).click();
    await button(page, "Quitar de favoritos").click();
    await button(page, "Guardar favorito").click();
    await link(page, "Favoritos").click();
    await button(page, "Quitar de favoritos: Señales en el muelle").press("Enter");
    await expect(routeStep(page, /El primer puerto avisado/)).toBeFocused();
    await button(page, "Quitar de favoritos: El primer puerto avisado").press("Enter");
    await expect(page.getByText("Aún no tienes favoritos")).toBeVisible();
    await link(page, "Rutas").click();
    await expect(button(page, "Guardar favorito: Señales en el muelle")).toBeVisible();
  });

  test("prototipo · infinito desde cero, consulta, confirmación, variante, favoritos y borrador", async ({ page }) => {
    await link(page, "Modo infinito").click();
    await link(page, "Empezar reto").click();
    await button(page, "Editor sencillo").click();
    await simple(page).fill("# mi primer aviso");
    await check(page).click();
    const help = button(page, "¿Qué necesito saber?");
    await help.press("Enter");
    await dialog(page).getByText("Enlace de una dirección").press("Enter");
    await expect(dialog(page)).toContainText("sentido único");
    await page.keyboard.press("Escape");
    await expect(help).toBeFocused();
    await button(page, "Otro reto").press("Enter");
    await expect(dialog(page)).toContainText("¿Cambiar de reto?");
    await page.keyboard.press("Escape");
    await expect(simple(page)).toHaveValue("# mi primer aviso");
    await expect(page.getByText(/Primer ejemplo: has indicado/)).toBeVisible();
    await button(page, "Otro reto").click();
    await confirmChange(page).click();
    await expect(page.getByText(/Variante de T77/)).toBeVisible();
    await simple(page).fill("# ambas islas");
    await button(page, "Guardar favorito").click();
    await button(page, "Volver al anterior").click();
    await expect(simple(page)).toHaveValue("# mi primer aviso");
    await expect(page.getByText(/Primer ejemplo: has indicado/)).toBeVisible();
    await link(page, "Favoritos").click();
    await page.getByRole("link", { name: /Confirmación de ambos puertos/ }).click();
    await link(page, "Inicio").click();
    await page.reload();
    await expect(link(page, "Rutas")).toHaveAccessibleDescription(/Aprende paso a paso/);
    await link(page, "Modo infinito").click();
    await link(page, "Retomar reto").click();
    await expect(simple(page)).toHaveValue("# ambas islas");
    await expect(button(page, "Quitar de favoritos")).toBeVisible();
  });

  test("prototipo · progreso independiente e historial por última apertura, con recuperación", async ({ page }) => {
    await link(page, "Rutas").click();
    await routeStep(page, /Señales en el muelle/).click();
    await button(page, "Editor sencillo").click();
    await check(page).click();
    await simple(page).fill('print("listo")\nprint("salir")');
    await check(page).click();
    await page.keyboard.press("Escape");
    await link(page, "Modo infinito").click();
    await link(page, "Empezar reto").click();
    await button(page, "Otro reto").click();
    await confirmChange(page).click();
    await page.getByLabel("Salida simulada").fill("3");
    await check(page).click();
    await expect(dialog(page)).toContainText("¡Lo lograste!");
    await page.keyboard.press("Escape");
    await link(page, "Progreso").click();
    const routes = page.getByRole("region", { name: "Rutas" });
    await expect(routes.getByRole("progressbar")).toHaveAttribute("value", "1");
    await expect(routes.getByText("25 %")).toBeVisible();
    await expect(routes.getByRole("link", { name: /Siguiente ejercicio.*Dos avisos en la puerta/ })).toBeVisible();
    await routes.getByText("Ver práctica por habilidad").click();
    await expect(routes.getByText(/2 intentos · 1 fallo · Sin consultar la solución/)).toBeVisible();
    await expect(page.getByText("1 reto resuelto")).toBeVisible();
    await link(page, "Historial").click();
    const entries = page.getByRole("list", { name: "Ejercicios por última visita" }).getByRole("link");
    await expect(entries).toHaveCount(3);
    await expect(entries.nth(0)).toContainText(/Confirmación de ambos puertos.*Modo infinito.*Resuelto/);
    await expect(entries.nth(1)).toContainText(/El primer puerto avisado.*Sin intentos.*Saltado/);
    await expect(entries.nth(2)).toContainText(/Señales en el muelle.*Rutas.*2 intentos.*Resuelto/);
    await expect(entries.locator("time")).toHaveCount(3);
    await entries.last().click();
    await expect(simple(page)).toHaveValue('print("listo")\nprint("salir")');
    await link(page, "Historial").click();
    await expect(entries).toHaveCount(3);
    await expect(entries.first()).toBeFocused();
    await expect(entries.first()).toContainText("Señales en el muelle");
  });

  test("prototipo · el cuaderno conserva la composición al recargar y cambiar de tamaño", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await link(page, "Rutas").click();
    await routeStep(page, /Señales en el muelle/).click();
    await link(page, "Progreso").click();
    await page.reload();
    const routes = page.getByRole("region", { name: "Rutas" });
    const infinite = page.getByRole("region", { name: "Modo infinito" });
    for (const [width, height] of [[1904, 952], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      await expect(routes.getByRole("link", { name: /Siguiente ejercicio/ })).toBeInViewport({ ratio: 1 });
      await expect(infinite.getByRole("link", { name: /Ver propuesta/ })).toBeInViewport({ ratio: 1 });
      const left = (await routes.boundingBox())!;
      const right = (await infinite.boundingBox())!;
      expect(left.x + left.width).toBeLessThanOrEqual(right.x + 1);
    }
    await link(page, "Historial").click();
    await page.reload();
    const history = page.getByRole("list", { name: "Ejercicios por última visita" });
    const row = history.getByRole("link");
    await expect(row).toBeInViewport({ ratio: 1 });
    expect((await row.boundingBox())!.width).toBeGreaterThan((await history.boundingBox())!.width * .9);
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(row).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link(page, "Progreso").click();
    await expect(routes.getByText("0 %")).toBeVisible();
    const title = page.getByRole("heading", { name: "Mi progreso" });
    expect(await title.evaluate(h => h.clientHeight / parseFloat(getComputedStyle(h).lineHeight))).toBeLessThan(1.1);
    expect((await routes.boundingBox())!.y).toBeLessThan((await infinite.boundingBox())!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test("prototipo · silenciar detiene los efectos, persiste al recargar y no bloquea acciones", async ({ page }) => {
    const contexts = await page.evaluateHandle(() => {
      const calls: AudioContext[] = [];
      const create = AudioContext.prototype.createOscillator;
      AudioContext.prototype.createOscillator = function () {
        calls.push(this);
        return create.call(this);
      };
      return calls;
    });
    let count = 0;
    async function expectEffect() {
      const next = await contexts.evaluate(calls => calls.length);
      expect(next).toBeGreaterThan(count);
      count = next;
    }
    await link(page, "Progreso").press("Enter");
    await expectEffect();
    await routeStep(page, /Siguiente ejercicio/).click();
    await expectEffect();
    await button(page, "¿Qué necesito saber?").press("Enter");
    await expectEffect();
    await page.keyboard.press("Escape");
    await button(page, "Ocultar enunciado").click();
    await expectEffect();
    await button(page, "Silenciar sonidos").press("Enter");
    await expect.poll(() => contexts.evaluate(calls => calls[0].state)).toBe("closed");
    await button(page, "Mostrar enunciado").click();
    await link(page, "Modo infinito").click();
    await button(page, "Guardar favorito").click();
    await button(page, "Otro reto").click();
    await confirmChange(page).click();
    expect(await contexts.evaluate(calls => calls.length)).toBe(count);
    await page.reload();
    await button(page, "Activar sonidos").click();
    await expect(button(page, "Silenciar sonidos")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Confirmación de ambos puertos");
  });

  test("prototipo · cambiar desde la celebración también requiere confirmación", async ({ page }) => {
    await link(page, "Modo infinito").click();
    await link(page, "Empezar reto").click();
    await page.getByLabel("Salida simulada").fill("1");
    await check(page).click();
    const celebration = page.getByRole("dialog", { name: "¡Lo lograste!" });
    await celebration.getByRole("button", { name: "Otro reto" }).click();
    await button(page, "Cancelar").click();
    await expect(celebration).toBeVisible();
    await celebration.getByRole("button", { name: "Otro reto" }).click();
    await confirmChange(page).click();
    await expect(page.getByText(/Variante de T77/)).toBeVisible();
    await expect(dialog(page)).toHaveCount(0);
  });

  test("prototipo · arrastrar el borde, ajustar con teclado y ocultar sin perder código", async ({ page }) => {
    await link(page, "Rutas").click();
    await routeStep(page, /Señales en el muelle/).click();
    await button(page, "Editor sencillo").click();
    await simple(page).fill("# sin perder el borrador");
    const grip = page.getByRole("separator", { name: "Ajustar ancho del enunciado" });
    await grip.press("ArrowRight");
    await expect(grip).toHaveAttribute("aria-valuenow", "44");
    const { x, y, width, height } = (await grip.boundingBox())!;
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x - 90, y + height / 2, { steps: 5 });
    await page.mouse.up();
    const resized = Number(await grip.getAttribute("aria-valuenow"));
    expect(resized).toBeLessThan(43);
    await button(page, "Ocultar enunciado").click();
    await expect(grip).toBeHidden();
    await expect(page.getByRole("region", { name: "Enunciado" })).toHaveCount(0);
    await button(page, "Mostrar enunciado").click();
    await expect(grip).toHaveAttribute("aria-valuenow", String(resized));
    await expect(simple(page)).toHaveValue("# sin perder el borrador");
  });

  test("prototipo · tema oscuro, teclado y paneles a 320 px sin desbordamiento", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.setViewportSize({ width: 320, height: 640 });
    await button(page, "Usar tema oscuro").click();
    await link(page, "Modo infinito").click();
    await link(page, "Empezar reto").click();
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
