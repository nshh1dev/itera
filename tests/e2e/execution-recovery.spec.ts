import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createServer, type Server } from "node:http";
import { mkdir } from "node:fs/promises";
import { test as base, expect, type Page } from "@playwright/test";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { postAuth } from "./auth-request";
import { functionSlug, legacyWorkspace, openSimpleEditor } from "../support/workspace";
import type { ExecutionRequest } from "../../src/lib/execution-tracker";
import { maximumExecutionBodyBytes } from "../../src/lib/execution-limits";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const exerciseSlug = legacyWorkspace ? "logica-mayor-tres" : functionSlug;
const exerciseUrl = `/ejercicios/${exerciseSlug}?lenguaje=python`;
let piston: Server;
const test = base.extend<{ account: { userId: string; variantId: string } }>({
  account: async ({ page }, runTest) => {
    const email = `ejecucion-${randomUUID()}@example.test`;
    try {
      expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Recuperación de intentos", email, password: "Itera-ejecucion-local-63821" })).ok()).toBe(true);
      const user = await db.user.findUniqueOrThrow({ where: { email } });
      const exercise = await db.exercise.findUniqueOrThrow({ where: { slug: exerciseSlug, published: true }, select: { versions: { where: { published: true }, orderBy: { number: "desc" }, take: 1, select: { variants: { where: { language: "python" }, select: { id: true } } } } } });
      const variantId = exercise.versions[0].variants[0].id;
      await runTest({ userId: user.id, variantId });
    } finally { await db.user.deleteMany({ where: { email } }); }
  },
});
test.beforeAll(async () => {
  // Doble HTTP: no interpreta ni ejecuta el código recibido.
  piston = createServer(async (request, response) => {
    for await (const _chunk of request) { void _chunk; }
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify(request.url?.endsWith("/runtimes")
      ? [{ language: "python", version: "3.11.0", aliases: [] }]
      : { run: { stdout: "0", stderr: "", code: 0, signal: null } }));
  });
  await new Promise<void>((resolve, reject) => { piston.once("error", reject); piston.listen(2001, "127.0.0.1", resolve); });
});
test.afterAll(async () => { await db.$disconnect(); if (piston?.listening) await new Promise<void>(resolve => piston.close(() => resolve())); });

test("el endpoint acepta 30000 unidades de código Unicode y separa exceso de código de transporte", async ({ page, account }) => {
  const headers = { origin: "http://127.0.0.1:3000", "content-type": "application/json" };
  const code = "#" + "á漢🙂\\\n".repeat(5000).slice(0, 29999);
  expect(code.length).toBe(30000);
  const body = { variantId: account.variantId, code, mode: "examples", idempotencyKey: randomUUID() };
  // Fuerza la expansión máxima de Unicode y barras/saltos; no ejecuta código real.
  const encoded = JSON.stringify(body).replace(/[á漢]/g, char => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`);
  expect(Buffer.byteLength(encoded)).toBeGreaterThan(40000);
  const accepted = await page.request.post("/api/executions", { headers, data: encoded });
  expect(accepted.status()).toBe(202);
  const { id } = await accepted.json();
  await expect.poll(async () => (await db.submission.findUniqueOrThrow({ where: { id } })).status).not.toBe("RUNNING");
  expect((await db.submission.findUniqueOrThrow({ where: { id } })).code).toBe(code);
  expect((await page.request.post("/api/executions", { headers, data: { ...body, code: code + "a", idempotencyKey: randomUUID() } })).status()).toBe(400);
  const excessive = await page.request.post("/api/executions", { headers, data: JSON.stringify(body).padEnd(maximumExecutionBodyBytes + 1, " ") });
  expect(excessive.status()).toBe(413);
  expect(await excessive.json()).toEqual({ error: "El cuerpo de la solicitud es demasiado grande." });
  expect(await db.submission.count({ where: { userId: account.userId } })).toBe(1);
  expect(await db.progress.count({ where: { userId: account.userId } })).toBe(0);
});

async function uncertainConnection(page: Page) {
  const network = { loseResponse: true, failQueries: true, bodies: [] as ExecutionRequest[] };
  await page.route("**/api/executions", async route => {
    network.bodies.push(route.request().postDataJSON());
    const response = await route.fetch();
    if (network.loseResponse) await route.abort("connectionfailed");
    else await route.fulfill({ response });
  });
  await page.route("**/api/executions/*", async route => {
    if (network.failQueries) await route.fulfill({ status: 503, json: { error: "Consulta temporalmente interrumpida." } });
    else await route.continue();
  });
  return network;
}

async function reloadWithFailedQuery(page: Page) {
  const failed = page.waitForResponse(response => response.url().includes("/api/executions/") && response.status() === 503);
  await page.reload();
  await failed;
  // El taller explica el reintento, no reproduce el mensaje interno del servidor.
  await expect(page.getByRole("status").filter({ hasText: "Conservamos el intento" })).toBeVisible();
}

test("recarga y consulta fallida conservan una única reserva y la instantánea original de práctica", async ({ page, account }) => {
  await page.goto(exerciseUrl); await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  const original = "def solve(data):\n    return 101\n";
  await editor.fill(original);
  const network = await uncertainConnection(page);
  await page.getByRole("button", { name: "Ejecutar ejemplos", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Conservamos el intento" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ejecutar ejemplos", exact: true })).toBeDisabled();
  await editor.fill("def solve(data):\n    return 202\n");
  await expect(page.getByText("El editor tiene cambios", { exact: true })).toBeVisible();
  expect(await db.submission.count({ where: { userId: account.userId } })).toBe(1);
  network.loseResponse = false;
  await reloadWithFailedQuery(page);
  await expect(page.getByRole("button", { name: "Comprobar solución", exact: true })).toBeDisabled();
  expect(network.bodies.length).toBeGreaterThanOrEqual(2);
  for (const body of network.bodies) expect(body).toEqual(network.bodies[0]);
  expect(network.bodies[0].code).toBe(original);
  await mkdir(".local/screenshots", { recursive: true });
  await page.screenshot({ path: ".local/screenshots/execution-recovery-light.png", animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await page.getByRole("button", { name: "Resultados", exact: true }).click();
  await page.getByRole("button", { name: "Ver código enviado" }).click();
  const sent = page.getByRole("dialog", { name: "Código enviado" });
  await expect(sent.locator("pre")).toHaveText(original);
  await sent.getByRole("button", { name: "Cerrar" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: ".local/screenshots/execution-recovery-dark-mobile.png", animations: "disabled" });
  network.failQueries = false;
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(page.getByRole("button", { name: "Ejecutar ejemplos", exact: true })).toBeEnabled();
  expect(await db.submission.count({ where: { userId: account.userId } })).toBe(1);
  expect(await page.evaluate(key => localStorage.getItem(key), `itera:execution:${account.userId}:${account.variantId}`)).toBeNull();
  expect((await db.submission.findFirstOrThrow({ where: { userId: account.userId } })).code).toBe(original);
  expect(await db.progress.count({ where: { userId: account.userId } })).toBe(0);
});

test("un POST sin respuesta espera a la cuenta original sin guardar el código en otra sesión", async ({ page, context, account }) => {
  const owner = await context.cookies();
  const email = `otra-${randomUUID()}@example.test`;
  try {
    await context.clearCookies();
    expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Otra cuenta", email, password: randomUUID() })).ok()).toBe(true);
    const other = await context.cookies();
    const second = await db.user.findUniqueOrThrow({ where: { email }, select: { id: true } });
    await context.clearCookies();
    await context.addCookies(owner);
    await page.goto(exerciseUrl);
    await openSimpleEditor(page);
    await page.getByRole("textbox", { name: "Editor sencillo de Python" }).fill("# código de la primera cuenta");
    await expect(page.getByText("Guardado", { exact: true })).toBeVisible();
    const network = await uncertainConnection(page);
    const submit = page.getByRole("button", { name: "Comprobar solución", exact: true });
    await submit.click();
    const results = page.locator("#workspace-results");
    await expect(results).toContainText("Conservamos el intento");
    await context.addCookies(other);
    network.loseResponse = false;
    network.failQueries = false;
    await expect(results).toContainText("Tu sesión cambió");
    await expect(submit).toBeDisabled();
    await context.addCookies(owner);
    await expect(submit).toBeEnabled();
    expect(network.bodies.length).toBeGreaterThanOrEqual(3);
    for (const body of network.bodies) expect(body).toEqual(network.bodies[0]);
    expect(await db.submission.count({ where: { userId: account.userId } })).toBe(1);
    expect(await db.submission.count({ where: { userId: second.id } })).toBe(0);
    expect(await db.progress.count({ where: { userId: second.id } })).toBe(0);
  } finally { await db.user.deleteMany({ where: { email } }); }
});

test("al salir del repaso se recupera el envío sin sustituir el borrador ni repetir el POST", async ({ page, account }) => {
  const { userId, variantId } = account;
  const { version } = await db.exerciseVariant.findUniqueOrThrow({ where: { id: variantId }, select: { version: { select: { exerciseId: true } } } });
  await db.progress.create({ data: { userId, exerciseId: version.exerciseId, language: "python", firstPassedAt: new Date(), attempts: 1 } });
  const draft = "def solve(data):\n    return 101\n";
  const review = "def solve(data):\n    return 202\n";
  await db.draft.create({ data: { userId, variantId, code: draft } });
  await page.goto(`${exerciseUrl}&repaso=1`);
  await openSimpleEditor(page);
  const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  await editor.fill(review);
  const network = await uncertainConnection(page);
  network.loseResponse = false;
  const run = page.getByRole("button", { name: "Ejecutar ejemplos", exact: true });
  await run.click();
  const retry = page.getByRole("status").filter({ hasText: "Conservamos el intento" });
  await expect(retry).toBeVisible();
  await page.getByRole("link", { name: "Volver a mi borrador" }).click();
  await expect(editor).toHaveValue(draft);
  await expect(retry).toBeVisible();
  await expect(run).toBeDisabled();
  network.failQueries = false;
  await expect(run).toBeEnabled();
  await expect(page.getByText("El editor tiene cambios", { exact: true })).toBeVisible();
  const sentCode = page.getByRole("button", { name: "Ver código enviado" });
  const panel = page.locator("#workspace-results");
  await panel.evaluate(node => { node.scrollTop = node.scrollHeight; });
  expect(await panel.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  await expect(sentCode).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("El editor tiene cambios", { exact: true })).toBeInViewport({ ratio: 1 });
  await sentCode.press("Enter");
  await expect(page.getByRole("dialog", { name: "Código enviado" }).locator("pre")).toHaveText(review);
  await page.keyboard.press("Escape");
  await expect(sentCode).toBeFocused();
  await expect(editor).toHaveValue(draft);
  expect(network.bodies).toHaveLength(1);
  expect(network.bodies[0].code).toBe(review);
  expect(await db.submission.findMany({ where: { userId }, select: { code: true } })).toEqual([{ code: review }]);
  expect((await db.draft.findUniqueOrThrow({ where: { userId_variantId: { userId, variantId } } })).code).toBe(draft);
  expect(await page.evaluate(key => localStorage.getItem(key), `itera:execution:${userId}:${variantId}`)).toBeNull();
});

test("el diagnóstico recupera su petición perdida sin duplicar ni completar práctica", async ({ page, account }) => {
  const code = "def solve(data):\n    return 303\n";
  const diagnostic = await db.diagnostic.create({ data: { userId: account.userId, language: "python", declaredLevel: "BEGINNER", items: { create: [0, 1, 2].map(position => ({ variantId: account.variantId, code, position })) } }, include: { items: { orderBy: { position: "asc" } } } });
  await page.goto(`/diagnostico/${diagnostic.id}`);
  const network = await uncertainConnection(page);
  await page.getByRole("button", { name: "Comprobar respuesta", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Conservamos el intento" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Siguiente reto", exact: true })).toBeDisabled();
  network.loseResponse = false;
  await reloadWithFailedQuery(page);
  await expect(page.getByRole("button", { name: "Terminar sin continuar", exact: true })).toBeDisabled();
  expect(network.bodies.length).toBeGreaterThanOrEqual(2);
  for (const body of network.bodies) expect(body).toEqual(network.bodies[0]);
  expect(network.bodies[0].diagnosticItemId).toBe(diagnostic.items[0].id);
  expect(await db.submission.count({ where: { userId: account.userId } })).toBe(1);
  network.failQueries = false;
  await expect(page.getByRole("button", { name: "Comprobar respuesta", exact: true })).toBeEnabled();
  expect(await db.submission.count({ where: { userId: account.userId } })).toBe(1);
  expect(await db.progress.count({ where: { userId: account.userId } })).toBe(0);
  expect(await page.evaluate(key => localStorage.getItem(key), `itera:diagnostic-execution:${account.userId}:${diagnostic.items[0].id}:${account.variantId}`)).toBeNull();
});

test("si falla almacenar el id aceptado se sigue consultando y no se oculta el resultado", async ({ page, account }) => {
  await page.goto(exerciseUrl); await openSimpleEditor(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("itera:execution:") && JSON.parse(value).id) throw new DOMException("Sin espacio", "QuotaExceededError");
      original.call(this, key, value);
    };
  });
  const network = await uncertainConnection(page); network.loseResponse = false;
  await page.getByRole("button", { name: "Ejecutar ejemplos", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "No cierres esta página" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ejecutar ejemplos", exact: true })).toBeDisabled();
  network.failQueries = false;
  await expect(page.getByRole("button", { name: "Ejecutar ejemplos", exact: true })).toBeEnabled();
  const submission = await db.submission.findFirstOrThrow({ where: { userId: account.userId } });
  expect(submission.status).not.toBe("RUNNING");
  await expect(page.getByRole("region", { name: "Resultados de ejecución", exact: true })).not.toContainText("No pudimos ejecutar el programa");
  expect(network.bodies).toHaveLength(1);
});

test("sin persistencia previa no envía; un rechazo explícito permite corregir y reintentar", async ({ page, account }) => {
  await page.goto(exerciseUrl); await openSimpleEditor(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) { if (key.startsWith("itera:execution:")) throw new DOMException("Sin espacio", "QuotaExceededError"); original.call(this, key, value); };
  });
  await page.getByRole("button", { name: "Ejecutar ejemplos", exact: true }).click();
  await expect(page.getByText("No se ha enviado el programa. Habilita el almacenamiento y vuelve a intentarlo.", { exact: true })).toBeVisible();
  expect(await db.submission.count({ where: { userId: account.userId } })).toBe(0);
  await page.reload();
  let calls = 0;
  await page.route("**/api/executions", async route => { calls++; await route.fulfill({ status: 503, json: { error: "Ejecutor desconectado temporalmente." } }); });
  await page.getByRole("button", { name: "Ejecutar ejemplos", exact: true }).click();
  await expect(page.getByText("Ejecutor desconectado temporalmente.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ejecutar ejemplos", exact: true })).toBeEnabled();
  expect(calls).toBe(1);
  expect(await page.evaluate(key => localStorage.getItem(key), `itera:execution:${account.userId}:${account.variantId}`)).toBeNull();
  await page.unroute("**/api/executions");
  await page.getByRole("button", { name: "Ejecutar ejemplos", exact: true }).click();
  await expect.poll(() => db.submission.count({ where: { userId: account.userId } })).toBe(1);
  await expect(page.getByRole("button", { name: "Ejecutar ejemplos", exact: true })).toBeEnabled();
});

test("la reconciliación real conserva TypeScript con presupuesto pendiente y caduca los interrumpidos", async ({ page, account }) => {
  // Simular un envío histórico sin añadir variantes al recorrido publicado de Python.
  const legacy = await db.exercise.create({ data: {
    slug: `reconciliacion-${randomUUID()}`, category: "Prueba", order: 20000, published: false,
    versions: { create: {
      title: "Versión histórica", description: "Prueba de caducidad", statement: "No se ejecuta",
      level: "BEGINNER", minutes: 5, constraints: [], hints: [],
      variants: { create: { language: "typescript", starter: "", solution: "", explanation: "" } },
    } },
  }, include: { versions: { include: { variants: true } } } });
  try {
    const common = { userId: account.userId, mode: "submit", code: "No se ejecuta: registro temporal de reconciliación", createdAt: new Date(Date.now() - 150000) };
    const long = await db.submission.create({ data: { ...common, variantId: legacy.versions[0].variants[0].id, totalCount: 10, idempotencyKey: randomUUID() } });
    const short = await db.submission.create({ data: { ...common, variantId: account.variantId, totalCount: 3, idempotencyKey: randomUUID() } });
    const running = await page.request.get(`/api/executions/${long.id}`);
    expect(running.ok()).toBe(true);
    expect((await running.json()).status).toBe("RUNNING");
    expect((await db.submission.findUniqueOrThrow({ where: { id: short.id } })).status).toBe("ERROR");
    await db.submission.update({ where: { id: long.id }, data: { createdAt: new Date(Date.now() - 600000) } });
    const expired = await page.request.get(`/api/executions/${long.id}`);
    expect(expired.ok()).toBe(true);
    expect(await expired.json()).toMatchObject({ status: "ERROR", results: [], message: "La evaluación se interrumpió. No cuenta como un resultado incorrecto; puedes volver a intentarlo." });
    expect(await db.progress.count({ where: { userId: account.userId } })).toBe(0);
  } finally {
    await db.exercise.delete({ where: { id: legacy.id } });
  }
});
