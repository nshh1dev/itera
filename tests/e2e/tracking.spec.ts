import "dotenv/config";
import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { journalKey } from "../../src/lib/practice-journal";
import { firstSlug, openSimpleEditor } from "../support/workspace";
import { postAuth } from "./auth-request";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const emails: string[] = [];
const favorites = "/progreso/entrenamiento?vista=favoritos";
const edition = "logica-python-v1";
const exercise = () => db.exercise.findUniqueOrThrow({
  where: { slug: firstSlug }, select: { id: true, versions: {
    where: { published: true }, orderBy: { number: "desc" }, take: 1,
    select: { title: true, variants: { where: { language: "python" }, select: { id: true } } },
  } },
});

async function account(page: Page) {
  const email = `seguimiento-${randomUUID()}@example.test`;
  emails.push(email);
  const response = await postAuth(page.request, "/api/auth/sign-up/email", { name: "Seguimiento", email, password: randomUUID() });
  expect(response.ok()).toBe(true);
  return (await db.user.findUniqueOrThrow({ where: { email } })).id;
}

test.afterAll(async () => {
  await db.user.deleteMany({ where: { email: { in: emails } } });
  await db.$disconnect();
});

test("la estrella de Rutas se comparte entre pestañas y el taller, sin generar actividad ni cruzar cuentas", async ({ page }) => {
  const { id: exerciseId, versions: [{ title }] } = await exercise();
  const star = (tab: Page) => tab.getByRole("button", { name: "favoritos: " + title });
  await page.goto("/rutas/desde-cero");
  await expect(star(page)).toHaveCount(0);
  const userId = await account(page);
  const other = await page.context().newPage();
  await page.reload();
  await other.goto("/rutas/desde-cero");
  await expect(star(other)).toHaveAttribute("aria-pressed", "false");
  await star(page).press("Enter");
  await expect(star(page)).toHaveAttribute("aria-pressed", "true");
  await star(other).dblclick();
  await expect(star(other)).toHaveAttribute("aria-pressed", "true");
  expect(await db.exerciseFavorite.count({ where: { userId, exerciseId } })).toBe(1);
  expect(await db.practiceContext.count({ where: { userId } })).toBe(0);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
  expect(await db.submission.count({ where: { userId } })).toBe(0);
  await page.goto("/inicio");
  await page.getByRole("link", { name: "Favoritos" }).press("Enter");
  await page.getByRole("region", { name: "Rutas", exact: true }).getByRole("link", { name: title }).click();
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  await editor.fill("# un borrador propio");
  await star(page).click();
  await expect(star(page)).toHaveAttribute("aria-pressed", "false");
  await expect(editor).toHaveValue("# un borrador propio");
  await star(page).click();
  await expect(star(page)).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => db.draft.count({ where: { userId, code: "# un borrador propio" } })).toBe(1);
  await page.goto("/progreso?lenguaje=python#history-title");
  await page.locator(".activity-journal").getByRole("link", { name: title }).click();
  await expect(editor).toHaveValue("# un borrador propio");
  await other.reload();
  await expect(star(other)).toHaveAttribute("aria-pressed", "true");
  await db.session.deleteMany({ where: { userId } });
  await star(other).click();
  await expect(other.getByRole("alert").filter({ hasText: "Tu sesión cambió" })).toBeVisible();
  const second = await account(page);
  await star(other).click();
  await expect(star(other)).not.toHaveAttribute("aria-busy", "true");
  await editor.fill("# esta pestaña sigue en la cuenta anterior");
  await expect(page.locator("#workspace-code").getByRole("alert")).toContainText("Tu sesión cambió");
  const rejection = page.waitForResponse(response => response.url().endsWith("/api/executions") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Comprobar solución" }).click();
  expect((await rejection).status()).toBe(401);
  await expect(page.locator("#workspace-results")).toContainText("Tu sesión cambió");
  expect(await db.submission.count({ where: { userId: second } })).toBe(0);
  expect(await db.draft.count({ where: { userId: second } })).toBe(0);
  expect(await db.draft.count({ where: { userId, code: "# un borrador propio" } })).toBe(1);
  await page.goto(favorites);
  await expect(star(page)).toHaveCount(0);
  expect(await db.exerciseFavorite.count({ where: { userId: second } })).toBe(0);
  expect(await db.exerciseFavorite.count({ where: { userId } })).toBe(1);
  await other.close();
});

test("Historial recupera la práctica exacta y separa saltos, comprobaciones, ayudas desconocidas y repasos", async ({ page }) => {
  const userId = await account(page);
  const { id: exerciseId, versions: [{ title, variants: [{ id: variantId }] }] } = await exercise();
  const ago = (days: number) => new Date(Date.now() - days * 86400000);
  const route = { userId, exerciseId, language: "python" };
  await db.progress.create({ data: { ...route, attempts: 2, firstPassedAt: ago(2), lastAttemptAt: ago(2) } });
  await db.helpUsage.create({ data: { ...route, kind: "solution", createdAt: ago(1) } });
  await db.practiceContext.create({ data: { ...route, pathSlug: "desde-cero", visitedAt: ago(2) } });
  const attempts = (states: ("PASSED" | "FAILED" | "ERROR")[], days: number) => states.map(status => ({
    status, createdAt: ago(days), mode: "submit", code: "# privado", idempotencyKey: randomUUID(),
  }));
  await db.submission.createMany({ data: [...attempts(["PASSED", "FAILED"], 2), ...attempts(["ERROR"], 0),
    { ...attempts(["FAILED"], 0)[0], mode: "examples" }].map(item => ({ ...item, userId, variantId })) });
  await db.submission.updateMany({ where: { userId, mode: "submit", status: "FAILED" }, data: { totalCount: 3, passedCount: 1 } });
  const base = { userId, edition, challengeId: "T01", version: 1, code: "# mi reto", favorite: true };
  const older = await db.trainingSession.create({ data: {
    ...base, solutionUsed: null, createdAt: ago(5), solvedAt: ago(5), attempts: { create: attempts(["PASSED", "PASSED"], 5) },
  } });
  const review = await db.trainingSession.create({ data: {
    ...base, solutionUsed: true, createdAt: ago(3), solvedAt: ago(3), attempts: { create: attempts(["FAILED", "PASSED"], 3) },
  } });
  const skipped = await db.trainingSession.create({ data: {
    ...base, challengeId: "T02", createdAt: ago(1), attempts: { create: attempts(["ERROR"], 1) },
  } });
  await db.trainingSession.create({ data: { ...base, challengeId: "T83", current: true, favorite: false,
    attempts: { create: [{ ...attempts(["FAILED"], 0)[0], mode: "examples" }] },
  } });
  await db.trainingSession.create({ data: { ...base, edition: "otra", challengeTitle: "Fuera de esta edición" } });
  await page.goto("/inicio");
  await page.getByRole("link", { name: "Historial", exact: true }).click();
  await expect(page).toHaveURL(/\/progreso\?lenguaje=python#history-title$/);
  const history = page.locator(".activity-journal");
  await expect(history.getByRole("listitem")).toHaveCount(5);
  await expect(page.locator("#history-title")).toBeInViewport();
  await page.screenshot({ path: ".local/screenshots/historial-1440.png" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: ".local/screenshots/progreso-1440.png" });
  await expect(history.getByRole("listitem").nth(1)).toContainText("Saltado · 0 comprobaciones");
  await expect(history.getByRole("listitem").nth(2)).toContainText(title);
  await expect(page.getByRole("region", { name: "Rutas", exact: true }).locator("dd")).toHaveText([/1\s*\/\s*\d+/, "0", "0"]);
  await expect(page.getByRole("region", { name: "Modo infinito", exact: true }).locator("dd")).toHaveText(["2", "1", "1"]);
  expect(await page.content()).not.toContain("# privado");
  await expect(page.getByText("Fuera de esta edición")).toHaveCount(0);
  const skills = page.getByRole("region", { name: "Mapa de habilidades" });
  await skills.getByRole("button", { name: /Desde cero/ }).click();
  await expect(skills.getByText("1 acierto · 1 fallo")).toBeVisible();
  await history.getByRole("button", { name: /4 intentos/ }).click();
  await history.getByRole("button", { name: /^Comprobación · Pruebas no superadas/ }).click();
  await expect(history.getByRole("progressbar", { name: "Pruebas superadas" })).toHaveAttribute("aria-valuenow", "1");
  await history.getByRole("button", { name: /^Comprobación · Evaluación interrumpida/ }).click();
  await expect(history.getByText(/No suma fallos/)).toBeVisible();
  await history.getByRole("listitem").nth(1).getByRole("button", { name: "Retomar reto" }).click();
  await page.getByRole("button", { name: "Editor sencillo" }).click();
  await expect(page.getByLabel("Código del reto")).toHaveValue(skipped.code);
  await expect.poll(() => db.trainingSession.count({ where: { id: skipped.id, current: true, openedAt: { not: null } } })).toBe(1);
  await page.getByRole("button", { name: "Terminar" }).click();
  await expect(history.getByRole("listitem").first()).toContainText("Pendiente · 0 comprobaciones");
  await page.getByRole("link", { name: "Por habilidad" }).click();
  await expect(page.getByText("3 aciertos · 1 fallo")).toBeVisible();
  await expect(page.getByText("Prácticas superadas: 2 de 2")).toBeVisible();
  await expect(page.getByText(/Sin consultar la solución: 0 · Con solución: 1 · Sin registro: 1/)).toBeVisible();
  await expect(page.getByText(/2 en favoritos/)).toBeVisible();
  await page.getByRole("listitem").getByRole("link", { name: "El viaje de regreso" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.goto(favorites);
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.goto(`/progreso/entrenamiento?practica=${skipped.id}`);
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("link", { name: "Ver mi trabajo" }).click();
  await expect(page.getByRole("button", { name: /Comprobación · Interrumpida/ })).toBeVisible();
  await expect(page.locator("pre")).toHaveText(skipped.code);
  await page.goto("/progreso");
  await page.getByRole("button", { name: "Empezar un repaso" }).click();
  await expect(page.getByRole("button", { name: "Comprobar solución" })).toBeVisible();
  const current = await db.trainingSession.findFirstOrThrow({ where: { userId, current: true } });
  expect(current).toMatchObject({ review: true, challengeId: review.challengeId, favorite: false });
  expect([review.id, older.id]).not.toContain(current.id);
  await page.goto("/progreso");
  await expect(page.getByRole("button", { name: "Empezar un repaso" })).toHaveCount(0);
  expect(await db.progress.findFirst({ where: route })).toMatchObject({ attempts: 2 });
  await page.context().clearCookies();
  const second = await account(page);
  await db.submission.create({ data: { ...attempts(["FAILED"], 0)[0], userId: second, variantId, code: "# otra cuenta" } });
  await history.getByRole("button", { name: /4 intentos/ }).click();
  await expect(history.getByRole("alert")).toHaveText("Tu sesión cambió. Recarga el historial.");
  expect(await page.content()).not.toContain("# otra cuenta");
  await page.goto(`/progreso/entrenamiento?practica=${skipped.id}&trabajo=${skipped.id}`);
  await expect(page.getByText("No se encontró esa práctica.")).toBeVisible();
  expect(await page.content()).not.toContain(skipped.code);
  await page.goto("/progreso/entrenamiento?vista=habilidades");
  await expect(page.getByText("Todavía no has comprobado una respuesta.")).toBeVisible();
  await page.goto("/progreso");
  await expect(history.getByRole("listitem")).toHaveCount(1);
  await expect(history.getByRole("button", { name: /1 intento/ })).toBeVisible();
  await expect(history.getByText("Modo infinito")).toHaveCount(0);
});

test("los repasos respetan las fechas de práctica, la ayuda anterior al acierto y el borrador original", async ({ page }) => {
  const userId = await account(page);
  const { id: exerciseId, versions: [{ variants: [{ id: variantId }] }] } = await exercise();
  const route = { userId, exerciseId, language: "python" };
  const ago = (hours: number) => new Date(Date.now() - hours * 3600000);
  const original = "# mi solución de ayer";
  await db.draft.create({ data: { userId, variantId, code: original } });
  const record = await db.progress.create({ data: { ...route, firstPassedAt: ago(23), attempts: 1, lastAttemptAt: ago(23) } });
  await db.helpUsage.create({ data: { ...route, kind: "hint:0", createdAt: ago(26) } });
  const practice = await db.trainingSession.create({ data: {
    userId, edition, version: 1, challengeId: "T01", code: "# entrenamiento", current: true,
    createdAt: ago(190), solvedAt: ago(167), solutionUsed: false,
    attempts: { create: { status: "PASSED", mode: "submit", code: "", idempotencyKey: randomUUID(), createdAt: ago(169) } },
  } });
  await page.goto("/progreso");
  const reviews = page.getByRole("region", { name: "Para repasar" });
  await expect(page.getByRole("region", { name: "Rutas", exact: true }).locator("dd").last()).toHaveText("1");
  await expect(reviews).toHaveCount(0);
  await db.progress.update({ where: { id: record.id }, data: { firstPassedAt: ago(25), lastAttemptAt: ago(25) } });
  await db.trainingSession.update({ where: { id: practice.id }, data: { solvedAt: ago(169) } });
  await db.submission.create({ data: { userId, variantId, mode: "submit", code: "", status: "ERROR", idempotencyKey: randomUUID() } });
  await page.reload();
  await expect(reviews.getByRole("button", { name: "Empezar un repaso" })).toBeVisible();
  await reviews.getByRole("link", { name: /Consultaste una ayuda/ }).press("Enter");
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  await expect(editor).not.toHaveValue(original);
  await editor.fill("# repaso temporal");
  await page.getByRole("link", { name: "Volver a mi borrador" }).click();
  await expect(editor).toHaveValue(original);
  expect(await db.trainingSession.findMany({ where: { userId } })).toEqual([expect.objectContaining({ id: practice.id, current: true })]);
  expect(await db.progress.findUnique({ where: { id: record.id } })).toMatchObject({ attempts: 1, firstPassedAt: expect.any(Date) });
});

test("Apuntes permite escribir desde Inicio, volver al ejercicio, editar y borrar sin cambiar el progreso", async ({ page }) => {
  const userId = await account(page);
  await page.goto("/inicio");
  await page.getByRole("link", { name: "Apuntes" }).press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Apuntes" })).toBeInViewport();
  await expect(page.getByRole("heading", { name: "Diario de práctica" })).toHaveCount(0);
  const picker = page.getByLabel("Buscar un ejercicio");
  const choices = page.getByRole("button", { name: /Escribir/ });
  await expect(choices).toHaveCount(4);
  await page.getByRole("button", { name: "Ver más ejercicios" }).press("Enter");
  await expect(choices.nth(4)).toBeFocused();
  await picker.fill("SENALES");
  await page.getByRole("button", { name: /Señales en el muelle.*Escribir/ }).press("Enter");
  const editor = page.getByLabel("Mi apunte de este ejercicio");
  await expect(editor).toBeFocused();
  await editor.fill("Mi última duda");
  await expect(page.getByText("Apunte guardado en este navegador.")).toBeVisible();
  const done = page.getByRole("button", { name: "Listo" });
  await done.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Apuntes" })).toBeFocused();
  await page.reload();
  await page.getByLabel("Buscar en mis apuntes").fill("ultima");
  await expect(page.getByText("Mi última duda")).toBeVisible();
  await page.getByRole("button", { name: "Nuevo apunte" }).click();
  await expect(picker).toBeFocused();
  await picker.fill("primero abre");
  await page.getByRole("button", { name: /Primero abre la puerta/ }).click();
  await editor.fill("Segundo apunte");
  await done.click();
  await expect(page.getByRole("article")).toHaveCount(2);
  expect(await db.practiceContext.count({ where: { userId } })).toBe(0);
  expect(await db.progress.count({ where: { userId } })).toBe(0);
  await page.getByRole("link", { name: /Abrir ejercicio.*Señales/ }).click();
  await page.getByRole("tab", { name: "Apuntes" }).click();
  await expect(editor).toHaveValue("Mi última duda");
  await editor.fill("Duda resuelta");
  await page.getByRole("link", { name: "Ver todos mis apuntes" }).click();
  await page.getByRole("button", { name: /Editar apunte.*Señales/ }).click();
  await expect(editor).toHaveValue("Duda resuelta");
  await editor.clear();
  await expect(page.getByText("Apunte eliminado.")).toBeVisible();
  await done.click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByText("Segundo apunte")).toBeVisible();
  await page.screenshot({ path: ".local/screenshots/apuntes-guardados.png" });
});

test("Apuntes conserva el texto en conflicto y avisa cuando no puede guardarlo", async ({ page }) => {
  const userId = await account(page);
  const key = journalKey(userId, "python", firstSlug);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/progreso?apuntes=1#apuntes");
  const choose = page.getByRole("button", { name: /Señales en el muelle.*Escribir/ });
  await expect(choose).toBeVisible();
  await page.screenshot({ path: ".local/screenshots/apuntes-320.png", fullPage: true });
  await choose.click();
  const editor = page.getByLabel("Mi apunte de este ejercicio");
  await editor.fill("Mi copia");
  await page.evaluate(key => localStorage.setItem(key, "Copia más reciente"), key);
  await editor.fill("Sin guardar");
  await expect(page.getByText(/No se pudo confirmar/)).toBeVisible();
  await expect(editor).toHaveValue("Sin guardar");
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe("Copia más reciente");
  await page.reload();
  await page.getByRole("button", { name: /Editar apunte/ }).click();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("Sin espacio", "QuotaExceededError"); }; });
  await editor.fill("Texto para copiar");
  await expect(page.getByText(/No se pudo guardar/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Cerrar sin guardar" })).toBeVisible();
  await expect(editor).toHaveValue("Texto para copiar");
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe("Copia más reciente");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("las metas de cada modo y los apuntes se conservan por cuenta en este navegador", async ({ page, browser }) => {
  const userId = await account(page);
  await db.trainingSession.create({ data: { userId, edition, version: 1, code: "", challengeId: "T01", current: true,
    attempts: { create: { status: "FAILED", mode: "submit", code: "", idempotencyKey: randomUUID() } },
  } });
  await page.goto(`/ejercicios/${firstSlug}`);
  await page.getByRole("tab", { name: "Apuntes" }).click();
  const note = page.getByLabel("Mi apunte de este ejercicio");
  await note.fill("Mi apunte local");
  const other = await page.context().newPage();
  await other.goto("/inicio");
  await other.getByRole("link", { name: "Apuntes" }).press("Enter");
  await expect(other.getByText("Mi apunte local", { exact: true })).toBeInViewport();
  await note.fill("Mi apunte actualizado");
  await note.press("Tab");
  await expect(other.getByText("Mi apunte actualizado", { exact: true })).toBeVisible();
  const search = other.getByLabel("Buscar en mis apuntes");
  await search.fill("ausente");
  await expect(other.getByText("Sin coincidencias.")).toBeVisible();
  await search.fill("actualizado");
  await other.getByRole("button", { name: /Editar apunte/ }).click();
  await other.getByLabel("Mi apunte de este ejercicio").fill("Otra revisión");
  await expect(note).toHaveValue("Otra revisión");
  await other.getByRole("button", { name: "Listo" }).click();
  await other.getByRole("link", { name: "Progreso", exact: true }).last().click();
  const goal = (tab: Page) => tab.getByRole("combobox", { name: /Objetivo semanal/ });
  await goal(other).selectOption("4");
  await page.goto("/progreso");
  await expect(goal(page)).toHaveValue("4");
  await goal(other).selectOption("3");
  await expect(goal(page)).toHaveValue("3");
  await page.getByRole("button", { name: "Modo infinito", exact: true }).click();
  await expect(goal(page)).toHaveCount(1);
  await expect(goal(page)).toHaveValue("0");
  await goal(page).selectOption("1");
  await expect(page.getByText(/¡Objetivo alcanzado!/)).toBeVisible();
  await expect(goal(other)).toHaveValue("3");
  await page.getByRole("button", { name: "Rutas", exact: true }).click();
  await expect(goal(page)).toHaveValue("3");
  await page.getByRole("button", { name: "Modo infinito", exact: true }).click();
  await expect(goal(page)).toHaveValue("1");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: ".local/screenshots/progreso-320.png", fullPage: true });
  for (const path of ["/progreso?apuntes=1#apuntes", favorites, "/progreso/entrenamiento?vista=habilidades", "/rutas/desde-cero", "/rutas"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (path.includes("apuntes")) await expect(page.getByLabel("Buscar en mis apuntes")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: `${path} con texto al 200 %` }).toBeLessThanOrEqual(320);
  }
  const isolated = await browser.newPage({ storageState: { cookies: await page.context().cookies(), origins: [] } });
  await isolated.goto("/progreso?apuntes=1#apuntes");
  await expect(isolated.getByLabel("Buscar un ejercicio")).toBeVisible();
  await expect(isolated.getByText("Otra revisión")).toHaveCount(0);
  await isolated.goto("/progreso");
  await expect(goal(isolated)).toHaveValue("0");
  await isolated.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("itera:journal:")) throw new DOMException("Sin espacio", "QuotaExceededError");
      write.call(this, key, value);
    };
  });
  await isolated.reload();
  await goal(isolated).selectOption("2");
  await expect(isolated.getByText("No se pudo guardar el objetivo en este navegador.")).toBeVisible();
  await expect(goal(isolated)).toHaveValue("0");
  await isolated.close();
  await page.context().clearCookies();
  await account(page);
  await page.goto("/progreso?apuntes=1#apuntes");
  await expect(page.getByLabel("Buscar un ejercicio")).toBeVisible();
  await expect(page.getByText("Otra revisión")).toHaveCount(0);
  await page.goto("/progreso");
  await expect(goal(page)).toHaveValue("0");
  await other.close();
});
