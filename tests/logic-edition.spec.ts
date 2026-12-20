import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { test, expect, type Page } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { preparePythonCatalog, pythonSnapshot, activatePythonCatalog } from "../prisma/python-install";
import { prepareLogicEdition, logicSnapshot, activateLogicEdition } from "../prisma/python-logic-install";
import { logicSources } from "../prisma/python-logic-edition";
import { validateProjectDefinition, validateProjectSolution } from "../src/lib/project";
import { postAuth } from "./e2e/auth-request";
import { openSimpleEditor } from "./workspace";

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

async function markSolved(userId: string, slugs: string[]) {
  const exercises = await db.exercise.findMany({ where: { published: true, slug: { in: slugs } }, select: { id: true } });
  expect(exercises).toHaveLength(slugs.length);
  await db.progress.createMany({ data: exercises.map(({ id }) => ({ userId, exerciseId: id, language: "python", firstPassedAt: new Date(), attempts: 1 })) });
}

test("L7 · actualizar con una pestaña abierta conserva el trabajo y separa las cuentas", async ({ page, browser }) => {
  expect(await db.exercise.count()).toBe(0);
  expect(await db.user.count()).toBe(0);
  await preparePythonCatalog(db);
  await activatePythonCatalog(db, await pythonSnapshot(db));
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
  await expect(preparePythonCatalog(db)).rejects.toThrow(/activa/);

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

  test("L8 · la portada y una cuenta recién registrada empiezan en el primer reto de lógica", async ({ page }) => {
    const first = `/ejercicios/${logicSources[0].slug}`;
    await page.goto("/");
    const start = page.getByRole("link", { name: "Empezar a aprender", exact: true }).first();
    await expect(start).toHaveAttribute("href", `${first}?lenguaje=python&ruta=desde-cero`);
    await start.click();
    await expect(page.getByRole("heading", { name: logicSources[0].content.title, exact: true }).first()).toBeVisible();
    const email = `inicio-${randomUUID()}@example.test`;
    const signup = await postAuth(page.request, "/api/auth/sign-up/email", { name: "Inicio", email, password: randomUUID() });
    expect(signup.ok()).toBe(true);
    await page.goto("/inicio");
    await expect(page.locator(`a[href^="${first}?"]`).first()).toBeVisible();
    expect(await db.progress.count({ where: { user: { email } } })).toBe(0);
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
    await editor.fill('print("otra salida")');
    await check.click();
    await expect(results.getByText("Salida esperada").first()).toBeVisible();
    await expect(results.getByRole("link")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(editor).toBeFocused();
    await editor.fill(first.content.variants[0].solution);
    await check.click();
    const next = results.getByRole("link", { name: /Siguiente ejercicio pendiente/ });
    await expect(next).toHaveAttribute("href", href(pending.slug));
    await expect(results.getByRole("link", { name: "Repasar desde cero" })).toHaveAttribute("href", `${href(first.slug)}&repaso=1`);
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
    const back = results.getByRole("link", { name: /Volver al pendiente/ });
    await expect(back).toHaveAttribute("href", href(pending.slug));
    await back.press("Enter");
    await expect(editor).toHaveValue("# seguir aquí");
    expect(await db.draft.count({ where: { userId, variant: { version: { exercise: { slug: solved.slug } } } } })).toBe(0);
    await editor.fill(pending.content.variants[0].solution);
    await check.click();
    await expect(results.getByRole("link", { name: /Siguiente módulo/ })).toHaveAttribute("href", href(logicSources[3].slug));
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
    await page.getByRole("link", { name: /Recorrido principal completado/ }).click();
    await expect(page.getByRole("heading", { name: "Recorrido principal completado" })).toBeVisible();
    await expect(page.locator('a[href*="/ejercicios/python-logica-d"]')).toHaveCount(0);
    await page.getByRole("link", { name: /Profundización opcional/ }).click();
    await expect(page).toHaveURL(/\/rutas\/un-paso-mas/);
    await markSolved(userId, slugs.slice(c + 1, -1));
    await page.goto(`/ejercicios/${slugs.at(-1)}?ruta=un-paso-mas`);
    await page.getByRole("textbox", { name: "Editor sencillo de Python" }).fill(logicSources.at(-1)!.content.variants[0].solution);
    await check.click();
    await page.getByRole("link", { name: /Cuatro rutas completadas/ }).click();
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
