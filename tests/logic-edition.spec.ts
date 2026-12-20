import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { test, expect, type Page } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { preparePythonCatalog, pythonSnapshot, activatePythonCatalog } from "../prisma/python-install";
import { prepareLogicEdition, logicSnapshot, activateLogicEdition } from "../prisma/python-logic-install";
import { logicSources } from "../prisma/python-logic-edition";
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
