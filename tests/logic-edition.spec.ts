import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { test, expect, type Page } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { prepareLogicEdition, logicSnapshot, activateLogicEdition } from "../prisma/python-logic-install";
import { logicSources } from "../content/python/exercises/python-logic-edition";
import { pythonDraft } from "../prisma/python-install";
import { trainingPilot } from "../content/python/training/python-training";
import { trainingBank, trainingVariants } from "../content/python/training/python-training-expansion";
import { logicSlug } from "../content/python/curriculum/python-logic-curriculum";
import { validateProjectDefinition, validateProjectSolution } from "../src/lib/project";
import { postAuth } from "./e2e/auth-request";
import { openSimpleEditor } from "./support/workspace";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
async function account(page: Page) {
  const id = randomUUID(), email = `ensayo-${id}@example.test`, password = randomUUID();
  await db.user.create({ data: { id, email, name: "Ensayo", accounts: {
    create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(password) },
  } } });
  expect((await postAuth(page.request, "/api/auth/sign-in/email", { email, password })).ok()).toBeTruthy();
  return id;
}

test.afterAll(() => db.$disconnect());

test("Fase 3 · la consigna y los ejemplos se leen sin JavaScript y las referencias quedan en el servidor", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const { slug, content } = logicSources.find(entry => entry.slug === logicSlug("B10.2"))!;
    const [variant] = content.variants;
    for (const url of ["/rutas", `/rutas/primeros-pasos`, `/ejercicios/${slug}`]) {
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      const html = (await response!.text()).replaceAll("\\\\", "\\");
      for (const value of [variant.solution, variant.alternative, variant.explanation]) {
        expect(html.includes(JSON.stringify(value).slice(1, -1))).toBe(false);
      }
      expect(html.includes("alternativeFiles") || html.includes("solutionFiles")).toBe(false);
    }
    const panel = page.getByRole("region", { name: "Enunciado" });
    await expect(panel.getByRole("heading", { name: "Tu reto" })).toBeVisible();
    await expect(panel).toContainText("Ejemplo");
    await expect(panel).toContainText(content.title);
    const project = logicSources.find(entry => entry.slug === logicSlug("C12.6"))!;
    const hidden = project.content.variants[0].tests.find(item => !item.visible)!;
    const response = await page.goto(`/ejercicios/${project.slug}`);
    expect(response?.ok()).toBe(true);
    const html = (await response!.text()).replaceAll('\\"', '"');
    expect(html.includes(JSON.stringify(hidden.input))).toBe(false);
    expect(/solutionFiles|alternativeFiles|expectedPersistence/.test(html)).toBe(false);
  } finally { await context.close(); }
});

test("Fase 3 · una pestaña antigua solo recupera su intento y el archivo multarchivo de su titular", async ({ page, browser }) => {
  const userId = await account(page);
  const other = await browser.newPage();
  await account(other);
  const entry = logicSources.find(item => item.slug === logicSlug("C12.6"))!;
  // Estado histórico ficticio. Esta identidad nunca se ofrece en la aplicación.
  const data = pythonDraft({ ...entry, slug: "ensayo-" + randomUUID() }, 0);
  const exercise = await db.exercise.create({ data, include: { versions: { include: { variants: true } } } });
  const variant = exercise.versions[0].variants[0];
  const files = validateProjectDefinition(variant.project).files;
  const record = { userId, variantId: variant.id, code: "", files };
  const draft = await db.draft.create({ data: record });
  const idempotencyKey = randomUUID();
  const attempt = await db.submission.create({ data: { ...record, mode: "submit", idempotencyKey } });
  const submit = (key: string) => page.request.post("/api/executions", {
    headers: { origin: "http://127.0.0.1:3000" },
    data: { variantId: variant.id, files, mode: "submit", idempotencyKey: key },
  });
  expect(await (await submit(idempotencyKey)).json()).toEqual({ id: attempt.id });
  expect((await submit(randomUUID())).status()).toBe(404);
  expect(await db.submission.count({ where: { userId } })).toBe(1);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
  for (const [kind, item] of [["intento", attempt], ["borrador", draft]] as const) {
    const path = `/api/progreso/archivo/${item.id}?tipo=${kind}`;
    const saved = await (await page.request.get(path)).json();
    for (const file of files) expect(saved).toContain(file.path);
    expect((await other.request.get(path)).status()).toBe(404);
  }
  await page.goto("/progreso?archivo=1");
  await page.getByRole("button", { name: /Intento ·/ }).click();
  await expect(page.locator("#historial-anterior")).toContainText("Versión 1");
  await other.close();
});

async function markSolved(userId: string, slugs: string[]) {
  const exercises = await db.exercise.findMany({ where: { published: true, slug: { in: slugs } }, select: { id: true } });
  expect(exercises).toHaveLength(slugs.length);
  await db.progress.createMany({ data: exercises.map(({ id }) => ({ userId, exerciseId: id, language: "python", firstPassedAt: new Date(), attempts: 1 })) });
}

test("L7 · actualizar con una pestaña abierta conserva el trabajo y separa las cuentas", async ({ page, browser }) => {
  // Base temporal con la edición anterior ya instalada, nunca una base personal.
  test.skip(process.env.ITERA_E2E_TRANSITION !== "1", "L7 requiere autorización y la edición histórica.");
  const { assertTestTarget } = await import("../scripts/browser-suites.mjs");
  assertTestTarget(process.env);
  expect(process.env.ITERA_E2E_LEGACY).toBe("1");
  expect(await db.exercise.count()).toBe(224);
  expect(await db.user.count()).toBe(0);
  const userId = await account(page);
  const old = await db.exerciseVariant.findFirstOrThrow({ where: { language: "python", version: { exercise: { slug: "logica-saludo" } } } });
  await page.goto("/ejercicios/logica-saludo?lenguaje=python");
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  await editor.fill(old.solution);
  await page.getByRole("button", { name: "Comprobar solución", exact: true }).click();
  await expect.poll(() => db.progress.count({ where: { userId, firstPassedAt: { not: null } } })).toBe(1);
  await editor.fill("# mi borrador anterior");
  await expect.poll(() => db.draft.count({ where: { userId, code: "# mi borrador anterior" } })).toBe(1);
  const draft = await db.draft.findFirstOrThrow({ where: { userId } });
  const attempt = await db.submission.findFirstOrThrow({ where: { userId } });

  expect(await prepareLogicEdition(db)).toBe(295);
  expect(await prepareLogicEdition(db)).toBe(0);
  // El comando de una instalación limpia no debe retirar la edición anterior.
  const attemptDefault = spawnSync(process.execPath, ["--conditions=react-server", "--import", "tsx", "scripts/python-catalog.ts", "--apply"], { encoding: "utf8", timeout: 30000 });
  expect(attemptDefault.status).toBe(1);
  expect(attemptDefault.stderr).toContain("--logic --apply");
  const { checked } = await logicSnapshot(db);
  expect(await db.exercise.count({ where: { published: true } })).toBe(224);
  // Un cambio de identidad después de la validación debe impedir todo el intercambio.
  const changed = structuredClone(checked);
  changed.target[0].versionId = "otra-revision";
  await expect(activateLogicEdition(db, changed)).rejects.toThrow(/cambió/);
  expect(await db.exercise.count({ where: { published: true } })).toBe(224);
  // El envío ya aceptado terminará de guardar el progreso después de retirar su ejercicio.
  const running = await db.$transaction(async tx => {
    await tx.$executeRaw`LOCK TABLE "Progress" IN SHARE MODE`;
    const response = await page.request.post("/api/executions", {
      headers: { origin: "http://127.0.0.1:3000" },
      data: { variantId: old.id, code: old.solution, mode: "submit", idempotencyKey: randomUUID() },
    });
    expect(response.status()).toBe(202);
    const { id } = await response.json();
    await activateLogicEdition(db, checked);
    expect((await tx.submission.findUniqueOrThrow({ where: { id } })).status).toBe("RUNNING");
    return id as string;
  }, { timeout: 30000 });
  await expect.poll(async () => (await db.submission.findUniqueOrThrow({ where: { id: running } })).status).toBe("PASSED");
  await activateLogicEdition(db, (await logicSnapshot(db)).checked);
  expect(await db.exercise.count({ where: { published: true } })).toBe(295);
  expect(await db.progress.count({ where: { userId, exercise: { published: true } } })).toBe(0);

  await editor.fill("# edición local tras la retirada");
  await expect(page.getByText(/El ejercicio ya no está disponible/).first()).toBeVisible();
  await expect(editor).toHaveValue("# edición local tras la retirada");
  const other = await browser.newPage();
  await account(other);
  for (const [type, row] of [["borrador", draft], ["intento", attempt]] as const) {
    const href = `/api/progreso/archivo/${row.id}?tipo=${type}`;
    expect(await (await page.request.get(href)).json()).toBe(row.code);
    expect((await other.request.get(href)).status()).toBe(404);
  }
  await other.goto("/ejercicios/logica-saludo");
  await expect(other.getByRole("link", { name: "Consultar mi archivo" })).toBeVisible();
  const response = await other.goto("/ejercicios/python-logica-c12-6");
  expect(response?.ok()).toBe(true);
  const html = await response!.text();
  expect(html).toContain("python-logica-c12-6");
  expect(html).not.toContain("plazas[sala] = plazas[sala] - cantidad");
  expect(html).not.toContain("solutionFiles");
  expect(html).not.toContain("expectedPersistence");
  const hidden = logicSources.find(item => item.slug === "python-logica-c12-6")!.content.variants[0].tests.find(item => !item.visible)!;
  expect(html.replaceAll('\\"', '"')).not.toContain(JSON.stringify(hidden.input));
  await other.close();
  const current = await page.context().newPage();
  await current.goto("/progreso?archivo=1");
  await expect(current.getByText(/Resueltos en el catálogo anterior: 1 en Python/)).toBeVisible();
  await current.goto("/rutas/desde-cero");
  await expect(current.locator('a[href*="/ejercicios/python-logica-a01-1"]').first()).toBeVisible();
  await current.goto("/ejercicios/python-logica-a01-1?ruta=desde-cero");
  await openSimpleEditor(current);
  const first = logicSources[0].content.variants[0];
  const code = current.getByRole("textbox", { name: "Editor sencillo de Python" });
  await expect(code).toHaveValue(first.starter);
  await code.fill(first.solution);
  await current.getByRole("button", { name: "Comprobar solución", exact: true }).click();
  await expect.poll(() => db.progress.count({ where: { userId, firstPassedAt: { not: null }, exercise: { published: true } } })).toBe(1);
});

test("Aprendizaje · explorar la puerta no consulta código; la alternativa y el repaso son voluntarios", async ({ page }) => {
  const userId = await account(page);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto(`/ejercicios/${logicSlug("A01.1")}`);
  await button("¿Qué necesito saber?").press("Enter");
  await expect(page.getByText(/No necesitas conocimientos previos/)).toBeVisible();
  await expect(button("Otra forma de resolverlo")).toHaveCount(0);
  await page.goto(`/ejercicios/${logicSlug("B10.2")}`);
  await button("¿Cómo se razona?").click();
  await expect(page.getByText(/Incluye el cierre: la respuesta es 3/)).toBeVisible();

  const { slug, content } = logicSources.find(item => item.slug === logicSlug("B10.3"))!;
  const variant = content.variants[0];
  const url = `/ejercicios/${slug}?lenguaje=python&ruta=primeros-pasos`;
  await page.goto(url);
  await openSimpleEditor(page);
  const code = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  const draft = "def solve(data):\n    return data.count(1)";
  await code.fill(draft);
  await button("¿Qué necesito saber?").press("Enter");
  const concept = page.locator("summary").filter({ hasText: "Recordar el valor anterior" });
  await concept.press("Enter");
  await expect(page.getByText(/En un paseo pasas del kilómetro/)).toBeVisible();
  await expect(page.getByText("Ejemplo del ejercicio previo").filter({ visible: true })).toBeVisible();
  await concept.press("Escape");
  await expect(concept).toBeFocused();
  await button("¿Cómo se razona?").press("Enter");
  await expect(page.locator("figure dd")).toHaveText(["0", "0", "1", "1", "0", "1"]);
  const steps = page.getByRole("region", { name: "¿Cómo se razona?" }).locator("ol strong");
  await expect(steps).toHaveText(["0 → 0", "0 → 1", "1 → 1", "1 → 0", "0 → 1", "Cuenta las aperturas"]);
  await expect(page.getByText(/Se cierra. Van 2 cambios y solo 1 apertura/)).toBeVisible();
  await expect(page.getByText(/Solo cuentan los pasos de 0 a 1/)).toBeVisible();
  await button("Otra forma de resolverlo").press("Enter");
  await expect(page.getByText(/inicio de cada tramo de unos/)).toBeVisible();
  await expect(code).toHaveValue(draft);
  await expect(page.locator(".workspace-reference pre")).toHaveCount(0);
  expect(await db.helpUsage.count({ where: { userId } })).toBe(0);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
  await button("Comprobar solución").click();
  await expect(page.getByText(/Primera diferencia/).first()).toBeVisible();
  await button("Ver código alternativo").click();
  await expect(page.getByRole("region", { name: "Ver código alternativo" }).locator("pre")).toHaveText(variant.alternative!);
  expect(await db.helpUsage.count({ where: { userId, kind: "solution" } })).toBe(1);
  expect(await db.progress.count({ where: { userId, firstPassedAt: { not: null } } })).toBe(0);
  await page.reload();
  await expect(code).toHaveValue(draft);
  await code.fill(variant.alternative!);
  await button("Comprobar solución").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("vuelve otro día");
  await expect(dialog).toContainText("Progreso puede sugerirte un repaso al cabo de un día");
  await dialog.getByRole("button", { name: "Otra forma de resolverlo" }).click();
  await expect(dialog.getByText(/inicio de cada tramo de unos/)).toBeVisible();
  await dialog.getByRole("button", { name: "¿Cómo se razona?" }).click();
  await expect(dialog.getByText(/3 cambios y 2 aperturas/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(code).toBeFocused();
  await expect(code).toHaveValue(variant.alternative!);
  expect(await db.progress.count({ where: { userId, firstPassedAt: { not: null } } })).toBe(1);
  await page.context().clearCookies();
  const other = await account(page);
  await page.goto(url);
  await expect(code).toHaveValue(variant.starter);
  expect(await db.helpUsage.count({ where: { userId: other } })).toBe(0);
  await expect(button("¿Cómo se razona?")).toHaveAttribute("aria-expanded", "false");
});

test("Aprendizaje · una explicación sin código y dos estrategias para contar rutas", async ({ page }) => {
  const userId = await account(page);
  const { slug, content } = logicSources.find(item => item.slug === logicSlug("A04.2"))!;
  await page.goto(`/ejercicios/${slug}`);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("¿Cómo se razona?").click();
  await expect(page.getByRole("region", { name: "¿Cómo se razona?" })).toContainText(content.variants[0].explanation);
  await page.goto(`/ejercicios/${logicSlug("C12.5")}`);
  await button("¿Cómo se razona?").click();
  await expect(page.getByText(/A libre, B prestado y 1 rechazo/)).toBeVisible();
  await expect(page.getByText(/A libre, B prestado y 0 rechazos/)).toBeVisible();
  await expect(button("Otra forma de resolverlo")).toHaveCount(0);
  await page.goto(`/ejercicios/${logicSlug("D14.7")}`);
  await button("¿Cómo se razona?").click();
  await expect(page.getByText(/La respuesta es \[«a pie», 4, 0\]/)).toBeVisible();
  await expect(button("Ver solución explicada")).toHaveAttribute("aria-expanded", "false");
  await page.goto(`/ejercicios/${logicSlug("D14.5")}`);
  await button("¿Cómo se razona?").click();
  await expect(page.getByText(/El mapa no cambió, solo el destino/)).toBeVisible();
  await button("Otra forma de resolverlo").click();
  await expect(page.getByText(/La recursión directa.*La tabla/)).toBeVisible();
  await expect(button("Ver código alternativo")).toHaveAttribute("aria-expanded", "false");
  expect(await db.helpUsage.count({ where: { userId } })).toBe(0);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
});

for (const id of ["T77", "T77-ambas"]) test(`Aprendizaje · ${id} conserva variante, intento y borrador al consultar en móvil`, async ({ page }) => {
  const userId = await account(page);
  const item = trainingBank.find(entry => entry.id === id)!;
  // Sesión de prueba directa: no depende del sorteo ni acredita requisitos de Rutas.
  const session = await db.trainingSession.create({ data: { userId, challengeId: id, version: item.version,
    edition: "logica-python-v1", current: true, code: item.mistake } });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/entrenamiento");
  await button("Código y resultados").click();
  await button("Editor sencillo").click();
  await button("Comprobar solución").click();
  const failure = page.getByText(/Primera diferencia/).first();
  await expect(failure).toBeVisible();
  const before = await failure.innerText();
  await button("Enunciado").press("Enter");
  await button("¿Qué necesito saber?").press("Enter");
  const concept = page.locator("summary").filter({ hasText: "Enlace de una dirección" });
  await concept.press("Enter");
  await expect(page.getByText(/una flecha de Sol a Mar/)).toBeVisible();
  await concept.press("Escape");
  await expect(concept).toBeFocused();
  await button("Revisar errores comunes").click();
  await expect(page.getByText(item.commonError)).toBeVisible();
  await button("¿Cómo se razona?").click();
  await expect(page.locator("figure dd")).toHaveText(["a", "c", "b", "d"]);
  await expect(page.getByText(id === "T77" ? /primera llegada fue en el minuto 1/ : /confirmación llega en el minuto 3/)).toBeVisible();
  await button("Otra forma de resolverlo").click();
  await expect(page.getByText(/Trabaja por minutos/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await button("Código y resultados").click();
  await expect(failure).toHaveText(before);
  const editor = page.getByLabel("Código del reto");
  await expect(editor).toHaveValue(item.mistake);
  // La apertura queda en el historial, las consultas no cambian la práctica.
  expect(await db.trainingSession.findMany({ where: { userId } })).toEqual([{ ...session, openedAt: expect.any(Date) }]);
  expect(await db.trainingAttempt.count({ where: { sessionId: session.id } })).toBe(1);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
  await button("Enunciado").click();
  await button("Ver código alternativo").click();
  await expect(page.getByRole("region", { name: "Ver código alternativo" }).locator("pre")).toHaveText(item.alternative);
  await button("Código y resultados").click();
  await editor.fill(item.alternative);
  await button("Comprobar solución").click();
  await closeSuccess(page);
  await expect(page.getByText(/practica otro día la misma idea/)).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId, solutionUsed: true, solvedAt: { not: null } } })).toBe(1);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
});

// Las pruebas de modalidades y variantes fijan la sesión para aislar el juez
// del azar. La entrada real y los filtros se ejercitan sin sesiones preparadas.
async function openItem(page: Page, userId: string, item: typeof trainingBank[number]) {
  await db.trainingSession.updateMany({ where: { userId, current: true }, data: { current: null } });
  await db.trainingSession.create({ data: {
    userId, challengeId: item.id, version: item.version, edition: "logica-python-v1",
    current: true, code: item.approach?.mode === "Predecir" ? "" : item.starter,
  } });
  await page.goto("/entrenamiento");
}

async function closeSuccess(page: Page) {
  const dialog = page.getByRole("dialog", { name: "¡Lo lograste!" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
}

test("Modo infinito · sin aprobados, vista previa, filtros confirmados, cancelación y retorno al borrador", async ({ page }) => {
  const userId = await account(page);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const select = (name: string) => page.getByRole("combobox", { name });
  await page.goto("/inicio");
  await button("Sortear reto").press("Enter");
  await expect(page.getByText("136 opciones")).toBeVisible();
  await page.screenshot({ path: ".local/screenshots/infinito-1440.png", fullPage: true });
  await select("Nivel").selectOption("ADVANCED");
  await expect(page.getByText("28 opciones")).toBeVisible();
  await select("Tema").selectOption("arboles");
  await expect(page.getByText(/variantes del mismo problema/)).toBeVisible();
  const tree = await page.getByRole("heading", { level: 2 }).innerText();
  await button("Otro reto").click();
  await expect(page.getByRole("heading", { level: 2 })).not.toHaveText(tree);
  await select("Modalidad").selectOption("Predecir");
  await expect(page.getByText(/No hay retos con esta combinación/)).toBeVisible();
  await expect(button("Empezar reto")).toHaveCount(0);
  await button("Quitar filtros").click();
  await expect(page.getByText("136 opciones")).toBeVisible();
  await select("Modalidad").selectOption("Comparar soluciones");
  await expect(page.getByText("Una sola opción")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Los nudos de la cuerda" })).toBeVisible();
  await button("Más difícil").click();
  await expect(page.getByText(/No hay un reto más difícil/)).toBeVisible();
  await button("¿Qué necesito saber?").click();
  await page.locator("summary").first().press("Enter");
  await expect(page.getByText("Ejemplo del ejercicio previo").first()).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId } })).toBe(0);
  await button("Guardar en favoritos al empezar").click();
  await button("Empezar reto").dblclick();
  await button("Editor sencillo").click();
  const code = page.getByLabel("Código del reto");
  await code.fill("# mi primer reto");
  await button("Otro reto").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText(/Es el reto actual/)).toBeVisible();
  await expect(select("Modalidad")).toHaveValue("Comparar soluciones");
  await dialog.getByRole("button", { name: "¿Qué necesito saber?" }).click();
  const concept = dialog.locator("summary").first();
  await concept.press("Enter");
  await expect(dialog.getByText("Ejemplo del ejercicio previo").first()).toBeVisible();
  await concept.press("Escape");
  await expect(concept).toBeFocused();
  await expect(dialog.getByText("Ejemplo del ejercicio previo").first()).toBeHidden();
  await button("Quitar filtros").click();
  await expect(dialog.getByText("136 opciones")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button("Otro reto")).toBeFocused();
  await expect(code).toHaveValue("# mi primer reto");
  const sessions = await db.trainingSession.findMany({ where: { userId } });
  expect(sessions).toHaveLength(1);
  expect(sessions[0]).toMatchObject({ favorite: true, challengeId: "T02", solutionUsed: false, code: "# mi primer reto" });
  await button("Terminar").click();
  await button("Retomar reto").click();
  await button("Editor sencillo").click();
  await expect(code).toHaveValue("# mi primer reto");
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await button("Otro reto").click();
  await expect(button("Repetir reto")).toBeVisible();
  await select("Modalidad").selectOption("Predecir");
  await expect(dialog.getByText("2 opciones")).toBeVisible();
  const easy = "La foto del estante";
  const hard = "Dos premios en una ronda";
  if (await dialog.getByText(hard).isVisible()) {
    await button("Más fácil").click();
    await expect(dialog.getByText(easy)).toBeVisible();
  }
  await button("Más difícil").click();
  await expect(dialog.getByText(hard)).toBeVisible();
  await button("Más fácil").click();
  await expect(dialog.getByText(easy)).toBeVisible();
  await expect(select("Modalidad")).toHaveValue("Predecir");
  await select("Tema").selectOption("estado");
  await expect(dialog.getByText("Una sola opción")).toBeVisible();
  await expect(dialog.getByText("La foto del estante")).toBeVisible();
  await dialog.getByRole("button", { name: "Volver a mi reto" }).scrollIntoViewIfNeeded();
  await expect(dialog.getByRole("heading", { name: "Otro reto" })).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole("button", { name: "Cerrar" })).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: ".local/screenshots/infinito-320.png" });
  expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth && document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await button("Confirmar cambio").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("La foto del estante");
  await button("Historial").click();
  const previous = page.getByRole("article", { name: "Los nudos de la cuerda" });
  await expect(previous).toContainText("Saltado");
  await previous.getByRole("button", { name: "Retomar" }).click();
  await button("Código y resultados").click();
  await button("Editor sencillo").click();
  await expect(code).toHaveValue("# mi primer reto");
  expect(await db.trainingAttempt.count({ where: { session: { userId } } })).toBe(0);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
});

test("Modo infinito · la primera propuesta no se puede confirmar desde otra cuenta", async ({ page }) => {
  const first = await account(page);
  await page.goto("/entrenamiento");
  await expect(page.getByText("136 opciones")).toBeVisible();
  await page.getByRole("combobox", { name: "Modalidad" }).selectOption("Comparar soluciones");
  await expect(page.getByText("Una sola opción")).toBeVisible();
  const second = await account(page);
  await page.getByRole("button", { name: "Empezar reto" }).click();
  await expect(page.getByText(/El reto cambió o ya no está disponible/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("136 opciones")).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId: { in: [first, second] } } })).toBe(0);
});

test("Modo infinito · dos pestañas y una versión retirada no reemplazan el reto confirmado", async ({ page }) => {
  const userId = await account(page);
  const archived = await db.trainingSession.create({ data: {
    userId, edition: "logica-python-v1", challengeId: "T77", version: 99, current: true, code: "# versión previa",
  } });
  await page.goto("/inicio");
  await page.getByRole("button", { name: "Sortear reto" }).click();
  const other = await page.context().newPage();
  await other.goto("/entrenamiento");
  await expect(other.getByText("136 opciones")).toBeVisible();
  await page.getByRole("button", { name: "Empezar reto" }).click();
  await expect(page.getByRole("button", { name: "Terminar" })).toBeVisible();
  await other.getByRole("button", { name: "Empezar reto" }).click();
  await expect(other.getByText(/El reto cambió o ya no está disponible/)).toBeVisible();
  await other.close();
  expect(await db.trainingSession.count({ where: { userId } })).toBe(2);
  expect(await db.trainingSession.findUnique({ where: { id: archived.id } })).toMatchObject({ current: null, code: archived.code });
});

test("Modo infinito · cambiar con una comprobación pendiente conserva el resultado en su variante", async ({ page }) => {
  const userId = await account(page);
  const item = trainingVariants.find(entry => entry.id === "T77-ambas")!;
  await openItem(page, userId, item);
  const original = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Editor sencillo").click();
  await page.getByLabel("Código del reto").fill(item.solution);
  // El servidor acepta el envío real. Retener la lectura de su resultado hasta cambiar de sesión.
  const pending = Promise.withResolvers<void>();
  await page.route("**/api/executions/training-*", async route => {
    await pending.promise;
    await route.continue().catch(() => {});
  });
  const accepted = page.waitForResponse(response => response.url().endsWith("/api/executions") && response.status() === 202);
  await button("Comprobar solución").click();
  await accepted;
  try {
    await button("Otro reto").click();
    await expect(page.getByText(/La comprobación seguirá/)).toBeVisible();
    await button("Confirmar cambio").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  } finally { pending.resolve(); }
  await expect.poll(() => db.trainingAttempt.count({ where: { sessionId: original.id, status: "PASSED" } })).toBe(1);
  const current = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  expect(current.challengeId).not.toBe(item.id);
  expect(current.solvedAt).toBeNull();
  expect(await db.trainingSession.findUnique({ where: { id: original.id } })).toMatchObject({
    current: null, challengeId: item.id, version: item.version, code: item.solution, solvedAt: expect.any(Date),
  });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(current.challengeTitle!);
  expect(await db.trainingAttempt.count({ where: { sessionId: current.id } })).toBe(0);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
});

test("E1 · entrenar, retomar y comprobar sin alterar la ruta ni compartir intentos", async ({ page, browser }) => {
  const userId = await account(page);
  const first = trainingPilot[0];
  await markSolved(userId, first.requires.map(logicSlug));
  const practice = page.getByRole("article", { name: "Modo infinito" });
  const variant = await db.exerciseVariant.findFirstOrThrow({ where: { version: { exercise: { slug: logicSlug("A04.1") } } } });
  const draft = await db.draft.create({ data: { userId, variantId: variant.id, code: "# ruta" } });
  const progress = await db.progress.findMany({ where: { userId }, orderBy: { id: "asc" } });
  await openItem(page, userId, first);
  await expect(page.getByRole("heading", { name: first.title })).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId } })).toBe(1);
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  const code = page.getByLabel("Código del reto");
  await code.fill(first.mistake);
  await page.getByRole("button", { name: "Terminar" }).click();
  await expect(practice.getByRole("heading", { name: first.title, level: 3 })).toBeVisible();
  await practice.getByRole("button", { name: "Retomar reto" }).click();
  await expect(page).toHaveURL(/\/entrenamiento(?:\?|$)/);
  await expect(page.getByRole("heading", { name: first.title, level: 1 })).toBeVisible();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  await expect(code).toHaveValue(first.mistake);
  await page.getByRole("button", { name: "Comprobar solución" }).click();
  await expect(page.getByText(/Primera diferencia/).first()).toBeVisible();
  await code.fill(first.solution);
  await page.getByRole("button", { name: "Ejecutar ejemplos" }).click();
  await expect(page.getByText("Los ejemplos funcionan.")).toBeVisible();
  const session = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  expect(session.solvedAt).toBeNull();
  expect(session.solutionUsed).toBe(false);
  await page.getByRole("button", { name: "Comprobar solución" }).click();
  await closeSuccess(page);
  await expect(page.getByText("Reto superado.")).toBeVisible();
  const attempt = await db.trainingAttempt.findFirstOrThrow({ where: { sessionId: session.id, status: "PASSED", mode: "submit" } });
  const request = { variantId: "training-" + session.id, mode: "submit", idempotencyKey: attempt.idempotencyKey, code: first.solution };
  const headers = { origin: "http://127.0.0.1:3000" };
  const duplicate = await page.request.post("/api/executions", { data: request, headers });
  expect((await duplicate.json()).id).toBe("training-" + attempt.id);
  expect(await db.trainingAttempt.count({ where: { sessionId: session.id } })).toBe(3);
  const other = await browser.newPage();
  await account(other);
  expect((await other.request.get("/api/executions/training-" + attempt.id)).status()).toBe(404);
  expect((await other.request.post("/api/executions", { data: request, headers })).status()).toBe(404);
  await other.close();
  await openItem(page, userId, trainingPilot[1]);
  await expect(page.getByRole("heading", { name: trainingPilot[1].title })).toBeVisible();
  await page.getByRole("button", { name: "Ver pista 1" }).press("Enter");
  await expect(page.getByText(trainingPilot[1].hints[0], { exact: false })).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId, solutionUsed: true } })).toBe(0);
  await page.getByRole("button", { name: "Ver solución explicada" }).click();
  await expect(page.getByText(trainingPilot[1].explanation)).toBeVisible();
  expect(await db.draft.findUnique({ where: { id: draft.id } })).toEqual(draft);
  expect(await db.progress.findMany({ where: { userId, id: { in: progress.map(row => row.id) } }, orderBy: { id: "asc" } })).toEqual(progress);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
  expect(await db.practiceContext.count({ where: { userId } })).toBe(0);
});

test("E4 · completar, depurar sin perder un acierto y resolver en el mismo taller", async ({ page }) => {
  const userId = await account(page);
  const solved = new Set<string>();
  for (const [id, mode] of [["T22", "Completar"], ["T24", "Depurar"], ["T23", "Resolver"]]) {
    const entry = trainingBank.find(item => item.id === id)!;
    await markSolved(userId, entry.requires.filter(step => !solved.has(step)).map(logicSlug));
    entry.requires.forEach(step => solved.add(step));
    await openItem(page, userId, entry);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(entry.title);
    await expect(page.getByText(`${mode}.`, { exact: true })).toBeVisible();
    await expect(page.getByText(entry.approach!.prompt)).toBeVisible();
    await page.getByRole("button", { name: "Editor sencillo" }).click();
    const code = page.getByLabel("Código del reto");
    await expect(code).toHaveValue(entry.starter);
    if (id === "T24") {
      await code.press("Control+Enter");
      await expect(page.getByText(/Primera diferencia · Comprobación 1/).first()).toBeVisible();
      // Un parche para la primera puerta estropea la segunda.
      const patch = entry.starter.replace("print(puerta)", 'print("004")');
      await code.fill(patch);
      await page.getByRole("button", { name: "Comprobar solución" }).click();
      await expect(page.getByText(/Primera diferencia · Comprobación 2/).first()).toBeVisible();
      await page.setViewportSize({ width: 320, height: 720 });
      await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
      await page.reload();
      await expect(page.getByText(entry.approach!.prompt)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.getByRole("button", { name: "Código y resultados" }).press("Enter");
      await page.getByRole("button", { name: "Editor sencillo" }).click();
      await expect(code).toHaveValue(patch);
      await page.setViewportSize({ width: 1440, height: 1000 });
    }
    await code.fill(entry.alternative);
    await page.getByRole("button", { name: "Comprobar solución" }).click();
    await closeSuccess(page);
    await expect(page.getByText("Reto superado.")).toBeVisible();
  }
  expect(await db.trainingSession.count({ where: { userId, solvedAt: { not: null } } })).toBe(3);
  expect(await db.progress.count({ where: { userId } })).toBe(solved.size);
});

test("E4 · distinguir dominio, coincidencia y contraejemplo sin exigir la solución de la ficha", async ({ page }) => {
  const userId = await account(page);
  const words = trainingBank.find(item => item.id === "T121")!;
  const visits = trainingBank.find(item => item.id === "T122")!;
  await openItem(page, userId, words);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(words.title);
  await expect(page.getByText("Buscar un contraejemplo.")).toBeVisible();
  await page.getByRole("button", { name: "¿Cómo se razona?" }).click();
  const reasoning = page.getByRole("region", { name: "¿Cómo se razona?" });
  await expect(reasoning).toContainText("¿Cada guion separa realmente dos grupos?");
  await expect(reasoning).not.toContainText(words.explanation);
  expect(await db.trainingSession.count({ where: { userId, solutionUsed: true } })).toBe(0);
  await expect(page.getByText("Salida esperada")).toHaveCount(0);
  await page.getByRole("button", { name: "Probar propuesta" }).click();
  await expect(page.getByText("Las dos cuentas coinciden.")).toBeVisible();
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  const code = page.getByLabel("Código del reto");
  await code.fill('print("-a--b")');
  await code.press("Control+Shift+Enter");
  await expect(page.getByText("La propuesta no cumple las condiciones.")).toBeVisible();
  await code.fill('print("b--ab")');
  await code.press("Control+Enter");
  await expect(page.getByText("Encontraste un contraejemplo.")).toBeVisible();
  await expect(page.getByText(/La regla correcta da 2 y la defectuosa da 3/)).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId, solvedAt: { not: null } } })).toBe(0);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.reload();
  await page.getByRole("button", { name: "Código y resultados" }).press("Enter");
  await expect(page.getByText("Encontraste un contraejemplo.")).toBeVisible();
  await page.getByRole("button", { name: "Comprobar solución" }).press("Enter");
  await closeSuccess(page);
  await expect(page.getByText("Reto superado.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openItem(page, userId, visits);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(visits.title);
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  await code.fill('print("cbc")');
  await code.press("Control+Shift+Enter");
  await expect(page.getByText(/La regla correcta da 1 y la defectuosa da 0/)).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId, solvedAt: { not: null }, solutionUsed: false } })).toBe(2);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
});

test("E4 · la predicción precede a la ejecución del programa fijo y no cambia con el borrador", async ({ page }) => {
  const userId = await account(page);
  const photo = trainingBank.find(item => item.id === "T123")!;
  const prizes = trainingBank.find(item => item.id === "T124")!;
  await openItem(page, userId, photo);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(photo.title);
  const answer = page.getByLabel("Mi predicción");
  const submit = page.getByRole("button", { name: "Comprobar predicción" });
  const result = page.getByRole("region", { name: "Resultado de la predicción" });
  await expect(page.getByText(photo.starter)).toBeVisible();
  await page.getByRole("button", { name: "¿Cómo se razona?" }).click();
  const reasoning = page.getByRole("region", { name: "¿Cómo se razona?" });
  await expect(reasoning).toContainText("Separa la foto del recuento actual");
  await expect(reasoning).not.toContainText(photo.explanation);
  await expect(reasoning).not.toContainText(String(photo.tests[0].expected));
  expect(await db.trainingSession.count({ where: { userId, solutionUsed: true } })).toBe(0);
  await expect(page.getByText("Salida esperada")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Ejecutar ejemplos" })).toHaveCount(0);
  await expect(answer).toHaveValue("");
  await expect(submit).toBeDisabled();
  const session = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  const send = (payload: object) => page.request.post("/api/executions", {
    headers: { origin: "http://127.0.0.1:3000" },
    data: { variantId: "training-" + session.id, idempotencyKey: randomUUID(), mode: "submit", ...payload },
  });
  for (const payload of [{ code: photo.starter }, { code: "print(0)", prediction: "0" }, { prediction: " " }, { prediction: "0", mode: "examples" }]) {
    expect((await send(payload)).status()).toBe(400);
  }
  expect(await db.trainingAttempt.count({ where: { sessionId: session.id } })).toBe(0);
  await answer.fill("5\n5");
  await answer.press("Control+Enter");
  await expect(result).toContainText("La salida es distinta.");
  await expect(result.locator("pre")).toHaveText(["5\n5", "8\n5"]);
  const first = await db.trainingAttempt.findFirstOrThrow({ where: { sessionId: session.id } });
  expect(first).toMatchObject({ status: "FAILED", code: "5\n5" });
  const duplicate = await send({ idempotencyKey: first.idempotencyKey, prediction: "5\n5" });
  expect((await duplicate.json()).id).toBe("training-" + first.id);
  expect((await send({ idempotencyKey: first.idempotencyKey, prediction: "8\n5" })).status()).toBe(409);
  await answer.fill("8\n5");
  await page.getByRole("button", { name: "Terminar" }).click();
  await page.getByRole("button", { name: "Retomar reto" }).click();
  await expect(answer).toHaveValue("8\n5");
  await expect(result.locator("pre")).toHaveText(["5\n5", "8\n5"]);
  await expect(result).toContainText("Tu borrador cambió");
  await submit.click();
  await closeSuccess(page);
  await expect(result).toContainText("Tu predicción coincide.");
  expect(await db.trainingAttempt.count({ where: { sessionId: session.id } })).toBe(2);
  await openItem(page, userId, prizes);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(prizes.title);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Código y resultados" }).press("Enter");
  await expect(answer).toHaveValue("");
  await expect(result).toBeEmpty();
  await answer.fill("10");
  await submit.press("Enter");
  await closeSuccess(page);
  await expect(result).toContainText("Tu predicción coincide.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await db.trainingSession.count({ where: { userId, solvedAt: { not: null } } })).toBe(2);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
});

test("E4 · comparar y descomponer permiten otra estrategia y dejan la reflexión fuera del acierto", async ({ page }) => {
  const userId = await account(page);
  for (const [id, mode] of [["T02", "Comparar soluciones"], ["T99", "Descomponer"]]) {
    const entry = trainingBank.find(item => item.id === id)!;
    await openItem(page, userId, entry);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(entry.title);
    await expect(page.getByText(`${mode}.`, { exact: true })).toBeVisible();
    await expect(page.getByText(entry.approach!.prompt)).toBeVisible();
    await expect(page.getByText(entry.explanation)).toHaveCount(0);
    await page.getByRole("button", { name: "Editor sencillo" }).click();
    const code = page.getByLabel("Código del reto");
    const submit = page.getByRole("button", { name: "Comprobar solución" });
    await code.fill(entry.mistake);
    await submit.click();
    await expect(page.getByText(/Primera diferencia/).first()).toBeVisible();
    await code.fill(entry.alternative);
    await submit.click();
    await closeSuccess(page);
    await expect(page.getByText("Reto superado.")).toBeVisible();
    await page.getByRole("button", { name: "Ver solución explicada" }).press("Enter");
    await expect(page.getByText(entry.explanation)).toBeVisible();
    await expect(page.getByText(entry.exitQuestion)).toBeVisible();
    await expect(code).toHaveValue(entry.alternative);
  }
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await expect(page.getByText("Descomponer.", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: "Código y resultados" }).press("Enter");
  await expect(page.getByText("Reto superado.")).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId, solvedAt: { not: null }, solutionUsed: false } })).toBe(2);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
});

test("E3 · un acierto con ayuda permite repasar sin imponer el siguiente reto", async ({ page }) => {
  const userId = await account(page);
  const first = trainingPilot[0];
  await openItem(page, userId, first);
  const reasoning = page.getByRole("button", { name: "¿Cómo se razona?" });
  await reasoning.click();
  await expect(page.getByRole("region", { name: "¿Cómo se razona?" })).toContainText(first.explanation);
  expect(await db.trainingSession.count({ where: { userId, solutionUsed: true } })).toBe(0);
  await reasoning.click();
  await page.getByRole("button", { name: "Ver solución explicada" }).click();
  await expect(page.getByRole("region", { name: "Ver solución explicada" }).getByText(first.explanation)).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  await page.getByLabel("Código del reto").fill(first.solution);
  await page.getByRole("button", { name: "Comprobar solución" }).click();
  const success = page.getByRole("dialog", { name: "¡Lo lograste!" });
  await expect(success).toContainText("Practicaste");
  await expect(success).toContainText("Progreso puede sugerirte un repaso al cabo de un día");
  await success.getByRole("button", { name: "Otro reto" }).click();
  const preview = page.getByRole("dialog", { name: "Otro reto" });
  await expect(preview.getByText("136 opciones")).toBeVisible();
  await preview.getByRole("button", { name: "Volver a mi reto" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("Reto superado.")).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId, solutionUsed: true, solvedAt: { not: null } } })).toBe(1);
  await expect(page.getByText(/practica otro día la misma idea/)).toBeVisible();
  await page.getByRole("button", { name: "Terminar" }).click();
  await page.getByRole("button", { name: "Sortear reto" }).click();
  await expect(page.getByText("136 opciones")).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId } })).toBe(1);
  await page.getByRole("button", { name: "Empezar reto" }).click();
  await expect(page.getByRole("button", { name: "Terminar" })).toBeVisible();
  const current = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  expect(current.challengeId).not.toBe(first.id);
  expect(current.solutionUsed).toBe(false);
});

for (const id of ["T36-actual", "T69-visitas", "T84-total", "T86-cierre", "T113-todos"]) {
  test(`E2 · retomar ${id} conserva su regla, su borrador y sus pruebas`, async ({ page }) => {
    await resumeVariant(page, id);
  });
}

async function resumeVariant(page: Page, id: string) {
  const userId = await account(page);
  const variant = trainingVariants.find(item => item.id === id)!;
  const base = trainingBank.find(item => item.id === variant.baseId)!;
  await openItem(page, userId, variant);
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText(variant.title);
  const session = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  expect(session).toMatchObject({ challengeId: variant.id, version: variant.version, code: variant.starter });
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  const code = page.getByLabel("Código del reto");
  await code.fill(base.solution);
  await page.getByRole("button", { name: "Terminar" }).click();
  await page.getByRole("button", { name: "Retomar reto" }).click();
  await expect(title).toHaveText(variant.title);
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  await expect(code).toHaveValue(base.solution);
  await page.getByRole("button", { name: "Comprobar solución" }).click();
  await expect(page.getByText(/Primera diferencia/).first()).toBeVisible();
  await code.fill(variant.solution);
  await page.getByRole("button", { name: "Comprobar solución" }).click();
  await closeSuccess(page);
  await expect(page.getByText("Reto superado.")).toBeVisible();
  expect(await db.trainingAttempt.count({ where: { sessionId: session.id } })).toBe(2);
  await page.getByRole("button", { name: "Historial" }).click();
  await page.getByRole("button", { name: "Practicar variante · " + base.title }).click();
  await expect(title).toHaveText(base.title);
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  await expect(code).toHaveValue(base.starter);
  expect(await db.trainingSession.count({ where: { userId } })).toBe(2);
}

test("E1 · el cierre de ruta ofrece entrenamiento y conserva el punto de retorno", async ({ page }) => {
  const userId = await account(page);
  await markSolved(userId, logicSources.map(row => row.slug));
  await page.goto("/rutas/un-paso-mas?lenguaje=python");
  await page.getByRole("button", { name: "Sortear reto" }).press("Enter");
  await page.getByRole("button", { name: "Empezar reto" }).click();
  await expect(page.getByRole("button", { name: "Terminar" })).toBeVisible();
  await expect(page).toHaveURL(/\/entrenamiento\?origen=un-paso-mas/);
  const session = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  const challenge = trainingBank.find(item => item.id === session.challengeId)!;
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(challenge.title);
  await page.getByRole("button", { name: "Terminar" }).click();
  await expect(page).toHaveURL(/\/rutas\/un-paso-mas\?lenguaje=python/);
  await expect(page.getByRole("button", { name: "Retomar reto" })).toBeVisible();
  expect(await db.progress.count({ where: { userId } })).toBe(295);
});

test("E5 · guardar, practicar una variante, recuperar el borrador y volver a intentar desde cero", async ({ page }) => {
  const userId = await account(page);
  const base = trainingBank.find(item => item.id === "T26")!;
  const variant = trainingVariants.find(item => item.baseId === base.id)!;
  await openItem(page, userId, base);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });
  const editor = page.getByLabel("Código del reto");
  await button("Editor sencillo").click();
  await editor.fill(base.mistake);
  await button("Comprobar solución").click();
  await expect(page.getByText(/Primera diferencia/).first()).toBeVisible();
  await button("Guardar en favoritos").click();
  await expect(button("Quitar de favoritos")).toBeVisible();
  await editor.fill("# pendiente");
  await button("Historial").press("Enter");
  await link("Favoritos").click();
  await expect(link("Favoritos")).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("article", { name: base.title })).toBeVisible();
  await button("Practicar variante · " + variant.title).click();
  await button("Editor sencillo").click();
  await expect(editor).toHaveValue(variant.starter);
  await editor.fill("# otra práctica");
  await button("Terminar").click();
  await expect(page).toHaveURL(/\/progreso\/entrenamiento\?vista=favoritos&pagina=1/);
  await page.getByRole("article", { name: base.title }).getByRole("button", { name: "Retomar" }).click();
  await button("Editor sencillo").click();
  await expect(editor).toHaveValue("# pendiente");
  await editor.fill(base.alternative);
  await button("Comprobar solución").click();
  await closeSuccess(page);
  await expect(page.getByText("Reto superado.")).toBeVisible();
  await editor.fill("# después del acierto");
  await button("Historial").click();
  await link("Por habilidad").click();
  await expect(page.getByRole("heading", { name: "Comparar cantidades" })).toBeVisible();
  await expect(page.getByText(/1 práctica ·/)).toBeVisible();
  await expect(page.getByText("1 acierto · 1 fallo")).toBeVisible();
  await expect(page.getByText(/Sin consultar la solución: 1 · Con solución: 0/)).toBeVisible();
  await expect(page.getByText(variant.title)).toHaveCount(0);
  await link("Favoritos").click();
  await expect(link("Favoritos")).toHaveAttribute("aria-current", "page");
  await expect(page.getByText(/2 comprobaciones/)).toBeVisible();
  await expect(page.locator("pre")).toHaveCount(0);
  await link("Ver mi trabajo").click();
  await expect(page.locator("pre")).toHaveText([base.alternative, "# después del acierto"]);
  await page.getByRole("button", { name: /Comprobación · Sin superar/ }).click();
  await expect(page.getByRole("progressbar", { name: "Pruebas superadas" })).toBeVisible();
  await expect(page.locator("pre")).toHaveText([base.alternative, "# después del acierto", base.mistake]);
  await button("Volver a intentar").click();
  await button("Editor sencillo").click();
  await expect(editor).toHaveValue(base.starter);
  await expect(button("Guardar en favoritos")).toBeVisible();
  await expect(page.getByText("Reto superado.")).toHaveCount(0);
  await button("Historial").click();
  await link("Favoritos").click();
  await expect(link("Favoritos")).toHaveAttribute("aria-current", "page");
  await button("Quitar de favoritos").click();
  await expect(page.getByRole("article")).toHaveCount(0);
  const sessions = await db.trainingSession.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  expect(sessions.map(row => [row.code, row.current, row.favorite])).toEqual([
    ["# después del acierto", null, false], ["# otra práctica", null, false], [base.starter, true, false],
  ]);
  expect(sessions[2].review).toBe(true);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
});

test("E5 · el historial separa cuentas, ediciones y versiones y pagina los favoritos en móvil", async ({ page, browser }) => {
  const userId = await account(page);
  const item = trainingPilot[0];
  const entry = { userId, challengeId: item.id, version: item.version, edition: "logica-python-v1", favorite: true, code: "# privado" };
  await markSolved(userId, item.requires.map(logicSlug));
  await db.trainingSession.createMany({ data: [
    ...Array.from({ length: 10 }, () => entry), { ...entry, edition: "anterior" },
  ] });
  const retired = await db.trainingSession.create({ data: { ...entry, version: 99, createdAt: new Date(Date.now() + 1000) } });
  const other = await browser.newPage();
  await other.goto("/progreso/entrenamiento");
  await expect(other).toHaveURL(/\/iniciar-sesion/);
  await account(other);
  await other.goto("/progreso/entrenamiento?vista=favoritos&trabajo=" + retired.id);
  await expect(other.getByRole("article")).toHaveCount(0);
  await expect(other.getByText("# privado")).toHaveCount(0);
  await other.close();
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/progreso");
  await page.getByRole("link", { name: "Historial de entrenamiento" }).press("Enter");
  await page.getByRole("link", { name: "Favoritos" }).press("Enter");
  await expect(page.getByRole("link", { name: "Favoritos" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("article")).toHaveCount(10);
  const archived = page.getByRole("article", { name: "Reto retirado" });
  await expect(archived.getByRole("button", { name: "Retomar" })).toHaveCount(0);
  await archived.getByRole("link", { name: "Ver mi trabajo" }).click();
  await expect(archived.locator("pre")).toHaveText("# privado");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("link", { name: "Siguiente", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  // La página aún muestra una acción de la cuenta anterior.
  await page.context().clearCookies();
  const second = await account(page);
  await markSolved(second, item.requires.map(logicSlug));
  await page.getByRole("button", { name: "Retomar" }).click();
  await expect(page.getByText(/El reto cambió o ya no está disponible/)).toBeVisible();
  expect(await db.trainingSession.count({ where: { userId: second } })).toBe(0);
  expect(await db.trainingSession.count({ where: { userId, current: true } })).toBe(0);
});

test("E5 · al completar las cuatro rutas se puede repetir una predicción sin duplicarla desde otra pestaña", async ({ page }) => {
  const userId = await account(page);
  await markSolved(userId, logicSources.map(row => row.slug));
  const prediction = trainingBank.find(item => item.id === "T123")!;
  const practice = { userId, edition: "logica-python-v1", version: 1 };
  for (const challengeId of ["T01", "T83", "T02"]) {
    await db.trainingSession.create({ data: { ...practice, challengeId, code: "", attempts: { create: [
      { mode: "examples", status: "PASSED", code: "", idempotencyKey: randomUUID() },
      { mode: "submit", status: challengeId === "T02" ? "ERROR" : "FAILED", code: "", idempotencyKey: randomUUID() },
    ] } } });
  }
  await db.trainingSession.create({ data: {
    ...practice, challengeId: prediction.id, code: "8\n5", current: true, solvedAt: new Date(),
    attempts: { create: { mode: "submit", status: "PASSED", code: "8\n5", idempotencyKey: randomUUID() } },
  } });
  await page.goto("/inicio");
  await expect(page.getByRole("heading", { name: "Cuatro rutas completadas" })).toBeVisible();
  await page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: "Progreso" }).click();
  await page.getByRole("link", { name: "Historial de entrenamiento" }).click();
  await page.getByRole("link", { name: "Por habilidad" }).click();
  const skill = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Elegir el dato adecuado" }) });
  await expect(skill.getByText(trainingPilot[0].title)).toBeVisible();
  await expect(skill.getByText(trainingBank.find(item => item.id === "T83")!.title)).toBeVisible();
  await expect(page.getByText(trainingPilot[1].title)).toHaveCount(0);
  await page.getByRole("link", { name: "Historial", exact: true }).click();
  await expect(page.getByRole("link", { name: "Historial", exact: true })).toHaveAttribute("aria-current", "page");
  const stale = await page.context().newPage();
  await stale.goto(page.url());
  const retry = (tab: Page) => tab.getByRole("article", { name: prediction.title }).getByRole("button", { name: "Volver a intentar" });
  await expect(retry(stale)).toBeVisible();
  await retry(page).click();
  await expect(page.getByLabel("Mi predicción")).toHaveValue("");
  await expect(page.getByRole("region", { name: "Resultado de la predicción" })).toBeEmpty();
  await retry(stale).click();
  await expect(stale.getByText(/El reto cambió o ya no está disponible/)).toBeVisible();
  await stale.close();
  expect(await db.trainingSession.count({ where: { userId, challengeId: prediction.id } })).toBe(2);
  expect(await db.trainingSession.count({ where: { userId, current: true, review: true } })).toBe(1);
  expect(await db.progress.count({ where: { userId, firstPassedAt: { not: null } } })).toBe(295);
});

test.describe("Fase 10 · continuar o repasar", () => {
  test.beforeAll(async () => {
    // También se puede ejecutar este bloque solo en la base vacía del ensayo.
    if (await db.exercise.count() === 0) {
      const seed = spawnSync(process.execPath, ["--import", "tsx", "prisma/seed.ts"], { encoding: "utf8", timeout: 30000 });
      expect(seed.status, seed.stderr).toBe(0);
      expect(await db.exercise.count()).toBe(295);
      expect(await db.exercise.count({ where: { published: true } })).toBe(0);
      await activateLogicEdition(db, (await logicSnapshot(db)).checked);
    }
    expect(await db.exercise.count({ where: { published: true } })).toBe(295);
  });

  test("L8 · Inicio ofrece el primer reto de lógica a invitados y cuentas nuevas", async ({ page }) => {
    const first = `/ejercicios/${logicSources[0].slug}`;
    await page.goto("/");
    const start = page.getByRole("link", { name: "Empezar", exact: true });
    await expect(start).toHaveAttribute("href", `${first}?lenguaje=python&ruta=desde-cero`);
    await start.click();
    await expect(page.getByRole("heading", { name: logicSources[0].content.title, exact: true }).first()).toBeVisible();
    const email = `inicio-${randomUUID()}@example.test`;
    const signup = await postAuth(page.request, "/api/auth/sign-up/email", { name: "Inicio", email, password: randomUUID() });
    expect(signup.ok()).toBe(true);
    await page.goto("/");
    await expect(page).toHaveURL("/inicio");
    await expect(page.getByRole("button", { name: "Mi cuenta", exact: true })).toBeVisible();
    await expect(start).toHaveAttribute("href", `${first}?lenguaje=python&ruta=desde-cero`);
    expect(await db.progress.count({ where: { user: { email } } })).toBe(0);
  });

  test("el primer acierto permite revisar en móvil y no se celebra de nuevo al recargar", async ({ page }) => {
    const userId = await account(page);
    const [first, second] = logicSources;
    const code = first.content.variants[0].solution;
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto(`/ejercicios/${first.slug}?lenguaje=python&ruta=desde-cero`);
    const edit = page.getByRole("button", { name: "Código", exact: true });
    await edit.click();
    await openSimpleEditor(page);
    const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
    await editor.fill(code);
    await editor.press("Control+Enter");
    const dialog = page.getByRole("dialog", { name: "¡Lo lograste!" });
    await expect(dialog).toContainText("1 de 55 ejercicios de esta ruta");
    await expect(dialog.getByRole("link")).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole("button", { name: "Revisar mi código" })).toBeInViewport({ ratio: 1 });
    expect(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await page.screenshot({ path: ".local/screenshots/taller-acierto-movil.png" });
    await dialog.getByRole("button", { name: "Revisar mi código" }).click();
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue(code);
    const next = page.getByRole("link", { name: /Siguiente ejercicio pendiente/ });
    await expect(next).toHaveAttribute("href", `/ejercicios/${second.slug}?lenguaje=python&ruta=desde-cero`);
    await expect(next).toBeInViewport({ ratio: 1 });
    await page.reload();
    await edit.click();
    await expect(editor).toHaveValue(code);
    await expect(dialog).toHaveCount(0);
    await page.getByRole("button", { name: "Comprobar solución" }).click();
    await expect(page.getByRole("heading", { name: /Ejercicio resuelto/ })).toBeVisible();
    await expect(dialog).toHaveCount(0);
    expect(await db.submission.count({ where: { userId } })).toBe(2);
  });

  test("el aprobado salta un resuelto y el repaso temporal devuelve al borrador de ruta", async ({ page }) => {
    const userId = await account(page);
    const [first, solved, pending] = logicSources;
    await markSolved(userId, [solved.slug]);
    const href = (slug: string) => `/ejercicios/${slug}?lenguaje=python&ruta=desde-cero`;
    const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
    const check = page.getByRole("button", { name: "Comprobar solución", exact: true });
    const results = page.getByRole("region", { name: "Resultados de ejecución" });
    await page.goto(href(first.slug));
    await openSimpleEditor(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(editor).toHaveValue(first.content.variants[0].starter);
    await check.click();
    await expect(results.getByText("¿Qué instrucción produce esta línea de la salida?")).toBeInViewport({ ratio: 1 });
    await expect(results.getByText("Tu salida: volver")).toBeInViewport({ ratio: 1 });
    await expect(results.getByText("Se esperaba: salir")).toBeInViewport({ ratio: 1 });
    await expect(results.getByText(/línea 2, columna 1/)).toBeVisible();
    await page.screenshot({ path: ".local/screenshots/taller-diferencia.png" });
    await expect(results.getByText("Salida esperada").first()).toBeVisible();
    await expect(results.getByRole("link")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(editor).toBeFocused();
    await editor.fill(first.content.variants[0].solution);
    await check.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("¡Lo lograste!");
    await expect(dialog).toContainText(first.content.objective);
    await expect(dialog).toContainText("2 de 55 ejercicios de esta ruta");
    await expect(dialog.getByRole("link")).toHaveAttribute("href", href(pending.slug));
    await expect(dialog.getByRole("link")).toBeFocused();
    await page.screenshot({ path: ".local/screenshots/taller-acierto.png", animations: "disabled" });
    await page.keyboard.press("Escape");
    await expect(editor).toBeFocused();
    const next = page.getByRole("link", { name: /Siguiente ejercicio pendiente/ });
    await expect(next).toHaveAttribute("href", href(pending.slug));
    for (const [width, height] of [[1280, 720], [1366, 768], [1440, 1000]]) {
      await page.setViewportSize({ width, height });
      await expect(next).toBeInViewport({ ratio: 1 });
      expect(await page.locator("#workspace-results").evaluate(panel => panel.scrollTop)).toBe(0);
      await page.screenshot({ path: `.local/screenshots/taller-continuar-${width}.png`, animations: "disabled" });
    }
    await expect(results.getByRole("link", { name: "Repasar desde cero" })).toHaveAttribute("href", `${href(first.slug)}&repaso=1`);
    await results.getByRole("button", { name: "Contraer resultados" }).press("Enter");
    await expect(results.getByRole("button", { name: "Expandir resultados" })).toBeVisible();
    await expect(next).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Ejercicio siguiente" })).toHaveAttribute("href", href(solved.slug));
    await next.press("Enter");
    await expect(editor).toHaveValue(pending.content.variants[0].starter);
    await editor.fill("# seguir aquí");
    await expect.poll(() => db.draft.count({ where: { userId, code: "# seguir aquí" } })).toBe(1);
    await page.getByRole("link", { name: "Volver a la ruta" }).click();
    await page.getByRole("button", { name: "Repasar por módulo" }).click();
    await page.getByRole("link", { name: `Repasar: ${solved.content.title}` }).click();
    await expect(editor).toHaveValue(solved.content.variants[0].starter);
    await editor.fill(solved.content.variants[0].solution);
    await check.click();
    const back = page.locator(".workspace-actions").getByRole("link", { name: /Volver al pendiente/ });
    await expect(back).toHaveAttribute("href", href(pending.slug));
    await expect(dialog).toHaveCount(0);
    await back.press("Enter");
    await expect(editor).toHaveValue("# seguir aquí");
    expect(await db.draft.count({ where: { userId, variant: { version: { exercise: { slug: solved.slug } } } } })).toBe(0);
    await editor.fill(pending.content.variants[0].solution);
    await check.click();
    await expect(dialog).toContainText("¡Módulo completado!");
    await expect(dialog.getByRole("link", { name: /Siguiente módulo/ })).toHaveAttribute("href", href(logicSources[3].slug));
    await dialog.getByRole("button", { name: "Cerrar", exact: true }).click();
    await expect(editor).toBeFocused();
    await expect(page.getByRole("link", { name: /Siguiente módulo/ })).toBeInViewport({ ratio: 1 });
    await results.getByRole("link", { name: "Repasar desde cero" }).click();
    await expect(editor).toHaveValue(pending.content.variants[0].starter);
    await editor.fill("# solo en el repaso");
    await page.getByRole("link", { name: "Volver a mi borrador" }).click();
    await expect(editor).toHaveValue(pending.content.variants[0].solution);
  });

  test("al cerrar C se elige profundizar y al cerrar D se puede repasar sin reiniciar el avance", async ({ page }) => {
    const userId = await account(page);
    const slugs = logicSources.map(item => item.slug);
    const c = slugs.indexOf("python-logica-c12-6");
    await markSolved(userId, slugs.slice(0, c));
    await page.goto(`/ejercicios/${slugs[c]}?ruta=pensar-en-soluciones`);
    await openSimpleEditor(page);
    const picker = page.getByLabel("Archivo del proyecto", { exact: true });
    const variant = logicSources[c].content.variants[0];
    for (const file of validateProjectSolution(validateProjectDefinition(variant.project), variant.solutionFiles)) {
      if (file.readOnly) continue;
      await picker.selectOption(file.path);
      await page.getByRole("textbox", { name: `Editor sencillo de ${file.path}` }).fill(file.content);
    }
    const check = page.getByRole("button", { name: "Comprobar solución", exact: true });
    await check.click();
    const dialog = page.getByRole("dialog", { name: "¡Ruta completada!" });
    await dialog.getByRole("link", { name: /Recorrido principal completado/ }).click();
    await expect(page.getByRole("heading", { name: "Recorrido principal completado" })).toBeVisible();
    await expect(page.locator('a[href*="/ejercicios/python-logica-d"]')).toHaveCount(0);
    await page.getByRole("link", { name: /Profundización opcional/ }).click();
    await expect(page).toHaveURL(/\/rutas\/un-paso-mas/);
    await markSolved(userId, slugs.slice(c + 1, -1));
    await page.goto(`/ejercicios/${slugs.at(-1)}?ruta=un-paso-mas`);
    await page.getByRole("textbox", { name: "Editor sencillo de Python" }).fill(logicSources.at(-1)!.content.variants[0].solution);
    await check.click();
    await dialog.getByRole("link", { name: /Cuatro rutas completadas/ }).press("Enter");
    await expect(page.getByRole("heading", { name: "Cuatro rutas completadas" })).toBeVisible();
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await page.getByRole("link", { name: "Repasar por módulo" }).click();
    await page.getByRole("button", { name: "Repasar por módulo" }).click();
    await page.getByRole("link", { name: /^Repasar:/ }).first().click();
    await page.getByRole("link", { name: "Volver a Inicio" }).click();
    await expect(page.getByRole("heading", { name: "Cuatro rutas completadas" })).toBeVisible();
    expect(await db.progress.count({ where: { userId, firstPassedAt: { not: null } } })).toBe(295);
  });
});
