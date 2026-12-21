import { test, expect } from "@playwright/test";
import { openSimpleEditor } from "../support/workspace";

const exerciseUrl = "/ejercicios/python-logica-b01-1?lenguaje=python";

test("la teoría y las herramientas se montan al abrir y conservan el estado al volver", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto(exerciseUrl);
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  await editor.fill("# mi borrador");
  const toggle = (name: string) => page.getByRole("button", { name, exact: true });
  const theory = toggle("Teoría y objetivos");
  const example = page.getByRole("region", { name: "Teoría y ejemplo", includeHidden: true });
  const search = page.locator('input[aria-label="Buscar en el glosario"]');
  await expect(theory).toHaveAttribute("aria-expanded", "false");
  await expect(example).toHaveCount(0);
  await expect(search).toHaveCount(0);
  await theory.press("Enter");
  await expect(example).toBeVisible();
  await expect(example).toContainText("return data + 1");
  await theory.press("Enter");
  await expect(theory).toBeFocused();
  await expect(example).toBeAttached();
  await expect(example).toBeHidden();
  const help = page.getByRole("tab", { name: "Ayudas", exact: true });
  const tools = page.getByRole("tab", { name: "Herramientas", exact: true });
  const glossary = toggle("Glosario de Python");
  await expect(help).toHaveAttribute("aria-selected", "true");
  await expect(glossary).toBeHidden();
  await help.press("ArrowRight");
  await expect(tools).toBeFocused();
  await expect(theory).toBeHidden();
  await expect(search).toHaveCount(0);
  await glossary.press("Space");
  await search.fill("indice");
  await expect(page.getByText("Índice", { exact: true })).toBeVisible();
  await glossary.press("Space");
  await expect(glossary).toBeFocused();
  await expect(search).toBeHidden();
  await glossary.press("Enter");
  await expect(search).toHaveValue("indice");
  const trace = toggle("Python paso a paso");
  await trace.click();
  await toggle("Siguiente paso").click();
  await trace.click();
  await trace.click();
  const step = page.getByText(/^Paso 2 de /);
  await expect(step).toBeVisible();
  await tools.press("ArrowLeft");
  await expect(help).toBeFocused();
  await expect(step).toBeHidden();
  await expect(toggle("Ver solución explicada")).toHaveAttribute("aria-expanded", "false");
  await tools.click();
  await expect(step).toBeVisible();
  await expect(search).toHaveValue("indice");
  await expect(editor).toHaveValue("# mi borrador");
});

test("a 320 px se cambia de sección desde el final de las ayudas sin perder la búsqueda", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto(exerciseUrl);
  await page.getByRole("tab", { name: "Herramientas" }).click();
  await page.getByRole("button", { name: "Glosario de Python" }).click();
  const search = page.getByRole("searchbox", { name: "Buscar en el glosario" });
  await search.fill("índice");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const section = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(section("Código")).toBeInViewport({ ratio: 1 });
  await section("Código").click();
  await expect(section("Opciones del editor")).toBeInViewport();
  await expect(section("Comprobar solución")).toBeInViewport();
  await section("Resultados").click();
  await expect(page.getByRole("region", { name: "Resultados de ejecución" })).toBeInViewport();
  await section("Enunciado").click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await expect(search).toBeVisible();
  await expect(search).toHaveValue("índice");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("el enunciado y los ejemplos se pueden leer antes de ejecutar JavaScript", { tag: "@aceptacion" }, async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(exerciseUrl);
    await expect(page.getByRole("heading", { name: "Tu reto", exact: true })).toBeVisible();
    await expect(page.locator("#exercise-statement")).not.toBeEmpty();
    await expect(page.locator(".challenge-sheet")).toContainText("Ejemplo");
    await expect(page.getByRole("status")).toHaveText("Preparando tu editor…");
  } finally { await context.close(); }
});

test("Ir al código mueve el foco y conserva el borrador al volver y recargar", { tag: "@aceptacion" }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(exerciseUrl);
  await page.getByRole("button", { name: "Ir al código", exact: true }).click();
  await expect(page.locator("#workspace-code")).toContainText("Tu solución");
  await expect.poll(() => page.locator("#workspace-code").evaluate(panel => panel.contains(document.activeElement))).toBe(true);
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  const code = "def solve(data):\n    return 123\n";
  await editor.fill(code);
  await page.getByRole("button", { name: "Enunciado", exact: true }).click();
  await page.getByRole("button", { name: "Ir al código", exact: true }).click();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(code);
  await page.reload();
  await page.getByRole("button", { name: "Ir al código", exact: true }).click();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(code);
});

test("Esc desde la última pista devuelve el foco a la selección del editor", async ({ page }) => {
  await page.goto(exerciseUrl);
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  await editor.fill("# antes y después");
  await editor.press("Home");
  await editor.press("Shift+End");
  const hints = page.getByRole("region", { name: "Pistas", exact: true });
  await hints.getByRole("button", { name: "Mostrar una pista" }).press("Enter");
  const more = hints.getByRole("button", { name: "Mostrar otra pista" });
  await more.press("Enter");
  await more.press("Enter");
  await expect(hints.getByRole("heading", { name: "Pista 3" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(editor).toBeFocused();
  await page.keyboard.insertText("# corregido");
  await expect(editor).toHaveValue("# corregido");
});

for (const moveFocus of [false, true]) {
  test(`Monaco al terminar de cargar ${moveFocus ? "respeta el nuevo foco" : "completa el salto al código"}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const loader = Promise.withResolvers<void>();
    await page.route("**/monaco/vs/loader.js", async route => { await loader.promise; await route.continue(); });
    await page.goto(exerciseUrl, { waitUntil: "domcontentloaded" });
    const options = page.getByRole("button", { name: "Opciones del editor" });
    try {
      await page.getByRole("button", { name: "Código", exact: true }).click();
      await expect(page.locator("#workspace-code")).toBeFocused();
      if (moveFocus) await options.focus();
    } finally { loader.resolve(); }
    const monaco = page.locator(".monaco-editor");
    await expect(monaco).toBeVisible();
    if (moveFocus) await expect(options).toBeFocused();
    else await expect.poll(() => monaco.evaluate(node => node.contains(document.activeElement))).toBe(true);
  });
}

for (const shortcut of ["Control+Enter", "Control+Shift+Enter", "Meta+Enter", "Meta+Shift+Enter"]) {
  test(`el editor sencillo permite ${shortcut} y conserva el código del invitado`, async ({ page }) => {
    await page.goto(exerciseUrl);
    await openSimpleEditor(page);
    const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
    const code = "def solve(data):\n    return 456\n";
    await editor.fill(code);
    await editor.press(shortcut);
    await expect(page).toHaveURL(/\/iniciar-sesion\?volver=/);
    const transfers = await page.evaluate(() => Object.keys(sessionStorage).filter(key => key.startsWith("itera:transfer:")).map(key => sessionStorage.getItem(key)));
    expect(transfers).toContain(code);
  });
}

test("el proyecto conserva el borrador y el archivo protegido al recargar en móvil", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/ejercicios/python-logica-c12-6?lenguaje=python");
  const code = page.getByRole("button", { name: "Código", exact: true });
  const picker = page.getByLabel("Archivo del proyecto", { exact: true });
  const rules = page.getByRole("textbox", { name: "Editor sencillo de reglas.py", exact: true });
  await code.click();
  await openSimpleEditor(page);
  await picker.selectOption("reglas.py");
  await rules.fill("# reservas pendientes");
  await page.reload();
  await code.click();
  await openSimpleEditor(page);
  await picker.selectOption("reglas.py");
  await expect(rules).toHaveValue("# reservas pendientes");
  await picker.selectOption("archivo.py");
  await expect(page.getByRole("textbox", { name: "Editor sencillo de archivo.py" })).toHaveAttribute("readonly", "");
  await page.getByRole("button", { name: "Opciones del editor" }).click();
  await expect(page.getByRole("heading", { name: "Atajos de teclado" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copiar hito anterior" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// Solo el inventario anterior declara previousStep: la copia entre hitos no se
// puede comprobar sustituyendo sus identificadores por los de la ludoteca.
test("el proyecto permite comparar el hito anterior sin reemplazar el archivo activo en móvil", { tag: "@inventario" }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const picker = page.getByLabel("Archivo del proyecto", { exact: true });
  const rules = page.getByRole("textbox", { name: "Editor sencillo de reglas.py" });
  for (const step of ["modular", "persistente"]) {
    await page.goto(`/ejercicios/logica-inventario-${step}?lenguaje=python`);
    await button("Código").click();
    await openSimpleEditor(page);
    await picker.selectOption("reglas.py");
    await rules.fill(`# inventario ${step}`);
  }
  await button("Usar editor avanzado").click();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText(/inventario\s+persistente/);
  await openSimpleEditor(page);
  await expect(rules).toHaveValue("# inventario persistente");
  await button("Opciones del editor").click();
  await button("Copiar hito anterior").click();
  await expect(rules).not.toBeEditable();
  for (const action of ["Ejecutar mis pruebas", "Ejecutar ejemplos", "Comprobar solución"]) {
    await expect(button(action)).toBeDisabled();
  }
  await page.getByRole("button", { name: /^Hito anterior ·/ }).click();
  await expect(page.getByRole("textbox", { name: /Copia \d+: reglas.py/ })).toHaveValue("# inventario modular");
  await page.getByRole("button", { name: /^Copia local 1 ·/ }).click();
  await button("Usar esta copia").click();
  await expect(picker).toHaveValue("reglas.py");
  await expect(rules).toBeEditable();
  await expect(rules).toHaveValue("# inventario persistente");
  await expect(button("Comprobar solución")).toBeEnabled();
  await picker.selectOption("estado.json");
  await expect(page.getByRole("textbox", { name: "Editor sencillo de estado.json" })).not.toBeEditable();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("el arrastre confirma el tamaño al soltar y lo conserva al recargar", async ({ page }) => {
  await page.goto(exerciseUrl);
  const separator = page.getByRole("separator", { name: "Ajustar ancho de los paneles" });
  await expect(separator).toBeVisible();
  const rect = await separator.boundingBox();
  await page.mouse.move(rect!.x + rect!.width / 2, rect!.y + 60);
  await page.mouse.down();
  await page.mouse.move(rect!.x + 80, rect!.y + 60, { steps: 12 });
  await expect.poll(async () => Number(await separator.getAttribute("aria-valuenow"))).toBeGreaterThan(35);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("itera:workspace")!).width)).toBe(35);
  await page.mouse.up();
  const width = Number(await separator.getAttribute("aria-valuenow"));
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("itera:workspace")!).width)).toBe(width);
  await page.reload();
  await expect(separator).toHaveAttribute("aria-valuenow", String(width));
});
