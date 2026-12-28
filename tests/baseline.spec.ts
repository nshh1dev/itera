import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { postAuth } from "./e2e/auth-request";
import { functionSlug, functionUrl, legacyWorkspace } from "./support/workspace";
import { measurement, report } from "./support/measurement";
import { grow } from "./support/growth";

const draft = "print('pendiente')";
const historical = "ITERA_BORRADOR_ANTERIOR";
const archived = "ITERA_ENVIO_ARCHIVADO";
const startSlug = legacyWorkspace ? "logica-saludo" : "python-logica-a01-1";
const pendingSlug = legacyWorkspace ? "logica-dos-lineas" : "python-logica-a01-2";
const next = `[aria-label="Tu siguiente paso"] a[href*="${pendingSlug}"]`;
const first = `.trail-cover a[href*="${startSlug}"]`;
const edition = legacyWorkspace ? "historica-224" : "logica-python-v1";

async function prepare(page: Page, db: PrismaClient, email: string) {
  const signup = await postAuth(page.request, "/api/auth/sign-up/email", {
    name: "Medición temporal", email, password: randomUUID(),
  });
  expect(signup.ok()).toBeTruthy();
  const { id: userId } = await db.user.findUniqueOrThrow({ where: { email } });
  const variants = (slug: string) => db.exerciseVariant.findMany({
    where: { language: "python", version: { published: true, exercise: { slug } } },
    orderBy: { version: { number: "desc" } }, take: 2,
    select: { id: true, starter: true, version: { select: { exerciseId: true } } },
  });
  const [solved, previous] = await variants(startSlug);
  const [pending] = await variants(pendingSlug);
  const [direct] = await variants(functionSlug);
  const old = await db.exerciseVariant.findFirst({
    where: { language: "python", version: { exercise: { published: false } } },
    select: { id: true }, orderBy: { id: "asc" },
  });
  await db.progress.create({ data: { userId, exerciseId: solved.version.exerciseId, language: "python", firstPassedAt: new Date(), attempts: 1 } });
  await db.submission.create({ data: { userId, variantId: solved.id, code: "# ejemplo", mode: "submit", status: "PASSED", idempotencyKey: randomUUID() } });
  if (old) await db.submission.create({ data: { userId, variantId: old.id, code: `# ${archived}`, mode: "submit", status: "FAILED", idempotencyKey: randomUUID() } });
  if (previous) await db.draft.create({ data: { userId, variantId: previous.id, code: `# ${historical}` } });
  await db.draft.create({ data: { userId, variantId: pending.id, code: draft } });
  await db.practiceContext.create({ data: { userId, exerciseId: pending.version.exerciseId, language: "python", pathSlug: "desde-cero" } });
  return { userId, variantId: solved.id, fixture: { historical: !!previous, archived: !!old }, greeting: solved.starter, directCode: direct.starter };
}

async function click(link: Locator) {
  // Tomar la marca en el clic, después de las esperas de estabilidad de Playwright.
  await link.page().waitForLoadState("load");
  await link.evaluate(node => node.addEventListener("click", () => {
    sessionStorage.setItem("itera:medicion", String(performance.timeOrigin + performance.now()));
  }, { once: true }));
  await link.click();
  const time = await link.page().evaluate(() => Number(sessionStorage.getItem("itera:medicion")));
  expect(time).toBeGreaterThan(0);
  return time;
}

function configure(simple: boolean) {
  performance.setResourceTimingBufferSize(1500);
  if (simple) localStorage.setItem("itera:workspace", '{"simple":true}');
}

async function ready(page: Page, selector: string) {
  await page.waitForFunction(css => document.querySelector(css)?.getClientRects().length, selector, { timeout: 30000 });
}

async function write(page: Page, simple: boolean, code: string) {
  // Monaco puede pintar un solo carácter antes de disponer del ancho completo.
  const original = code.replace(/\s/g, "");
  const restored = () => page.waitForFunction(({ simple, original }) => (simple
    ? document.querySelector<HTMLTextAreaElement>('.editor-region textarea:read-write, textarea[aria-label="Código del reto"]:read-write')?.value
    : document.querySelector(".monaco-editor .view-lines")?.textContent)?.replace(/\s/g, "") === original,
  { simple, original }, { timeout: 20000 });
  await restored();
  await page.locator(simple ? '.editor-region textarea, textarea[aria-label="Código del reto"]' : ".monaco-editor .view-line").first().click({ timeout: 5000 });
  await page.keyboard.insertText("z9");
  await page.waitForFunction(simple => (simple
    ? document.querySelector<HTMLTextAreaElement>('.editor-region textarea, textarea[aria-label="Código del reto"]')?.value
    : document.querySelector(".monaco-editor .view-lines")?.textContent)?.includes("z9"), simple, { timeout: 5000 });
  const end = await page.evaluate(() => performance.now());
  await page.keyboard.press("Control+z");
  await restored();
  return end;
}

async function sample(page: Page, start = 0, end?: number, destination?: string) {
  return page.evaluate(({ start, end, destination }) => {
    const until = end ?? performance.now();
    const since = start ? start - performance.timeOrigin : 0;
    const entries = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")] as PerformanceResourceTiming[];
    const completed = entries.filter(entry => entry.startTime >= since && entry.responseEnd <= until);
    const resources = completed.map(entry => {
      const { transferSize, encodedBodySize, name } = entry;
      const path = new URL(name).pathname;
      return { path: /^\/(_next\/static|monaco)\//.test(path) ? path : entry.entryType, transferSize, encodedBodySize };
    });
    // No atribuir al renderizado una precarga previa ni elegir entre varias respuestas.
    const responses = destination ? completed.filter(entry => {
      const url = new URL(entry.name);
      return url.pathname === destination && url.searchParams.has("_rsc");
    }) : [];
    const responseMs = responses.length === 1 ? responses[0].responseEnd - since : undefined;
    return { ms: until - since, responseMs, bytes: resources.reduce((sum, r) => sum + r.transferSize, 0), resources };
  }, { start, end, destination });
}

// Diferencia por ventana sobre una base exclusiva, con un único trabajador.
// Incluye precargas y autoguardado coincidentes; no guardar texto SQL.
async function calls(db: PrismaClient) {
  const [row] = await db.$queryRaw<{ total: number }[]>`
    SELECT coalesce(sum(calls), 0)::int AS total FROM pg_stat_statements
    WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
      AND query NOT LIKE '%pg_stat_statements%' AND query NOT LIKE '%pg_isready%'`;
  return row.total;
}

async function measure(db: PrismaClient, action: () => ReturnType<typeof sample>) {
  const before = await calls(db);
  const timing = await action();
  return { ...timing, sql: await calls(db) - before };
}

type Round = Record<string, Awaited<ReturnType<typeof measure>>>;

async function withAccount(page: Page, run: (db: PrismaClient, data: Awaited<ReturnType<typeof prepare>>) => Promise<void>) {
  const { count } = measurement();
  test.setTimeout(120_000 + count * 60_000);
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const email = `rendimiento-${randomUUID()}@example.test`;
  try {
    await db.$executeRaw`CREATE EXTENSION IF NOT EXISTS pg_stat_statements`;
    expect(await db.exercise.count({ where: { published: true } })).toBe(legacyWorkspace ? 224 : 295);
    await run(db, await prepare(page, db, email));
  } finally {
    try { await db.user.deleteMany({ where: { email } }); }
    finally { await db.$disconnect(); }
  }
}

test("navegación y escritura en los dos editores", { tag: "@linea-base" }, async ({ browser, page, baseURL }) => {
  const { label, count } = measurement();
  await withAccount(page, async (db, { fixture, greeting, directCode }) => {
    const storageState = await page.context().storageState();
    const rounds: Round[] = [];
    for (let i = 0; i <= count; i++) {
      const samples: Round = {};
      for (const simple of [false, true]) {
        const editor = simple ? "simple" : "monaco";
        for (const guest of [true, false]) {
          const key = `${guest ? "invitado" : "cuenta"}-${editor}`;
          const tab = await browser.newPage({ baseURL, viewport: { width: 1440, height: 1000 }, storageState: guest ? undefined : storageState });
          try {
            await tab.addInitScript(configure, simple);
            const url = guest ? "/" : "/inicio";
            const entry = guest ? `[aria-label="Tu siguiente paso"] a[href*="${startSlug}"]` : next;
            samples[`${key}-entrada`] = await measure(db, async () => {
              await tab.goto(url, { waitUntil: "commit" });
              await ready(tab, entry);
              return sample(tab);
            });
            const open = (selector: string) => measure(db, async () => {
              const start = await click(tab.locator(selector));
              return sample(tab, start, await write(tab, simple, guest ? greeting : draft));
            });
            samples[`${key}-${guest ? "empezar" : "abrir"}`] = await open(entry);
            await tab.goto(guest ? "/rutas/desde-cero?lenguaje=python" : url);
            samples[`${key}-volver`] = await open(guest ? first : next);
          } finally { await tab.close(); }
        }
        // Aislar el coste del editor sin recursos precargados por Inicio o la ruta.
        const direct = await browser.newPage({ baseURL, viewport: { width: 1440, height: 1000 } });
        try {
          await direct.addInitScript(configure, simple);
          for (const task of ["directo", "recarga"]) {
            samples[`${editor}-${task}`] = await measure(db, async () => {
              if (task === "directo") await direct.goto(functionUrl, { waitUntil: "commit" });
              else await direct.reload({ waitUntil: "commit" });
              return sample(direct, 0, await write(direct, simple, directCode));
            });
          }
        } finally { await direct.close(); }
      }
      await page.goto("/inicio");
      for (const [name, target] of [["rutas", ".path-index-entry"], ["progreso", ".progress-next a"]]) {
        samples[name] = await measure(db, async () => {
          const start = await click(page.locator(`.design-nav a[href="/${name}"]`));
          await ready(page, target);
          return sample(page, start, undefined, `/${name}`);
        });
      }
      const response = await page.request.get("/progreso");
      expect(response.ok()).toBeTruthy();
      const html = await response.text();
      await response.dispose();
      const history = { historical: html.includes(historical), archived: html.includes(archived) };
      expect(history).toEqual({ historical: false, archived: false });
      rounds.push(samples);
      console.log(label, i, history, Math.round(samples["monaco-directo"].ms), "ms hasta escribir en Monaco");
    }
    await report("interfaz", { edition, fixture, chromium: browser.version() }, rounds, ["ms", "bytes", "sql"]);
  });
});

test("Historial, Modo infinito y volumen de datos", { tag: "@crecimiento" }, async ({ browser, page, baseURL }) => {
  const { count } = measurement();
  expect(legacyWorkspace).toBe(false);
  await withAccount(page, async (db, { userId, variantId }) => {
    await db.trainingSession.create({ data: {
      userId, challengeId: "T01", version: 1, edition, current: true, code: draft,
    } });
    const storageState = await page.context().storageState();
    const environment = { edition, chromium: browser.version() };
    const resume: Round[] = [];
    for (let i = 0; i <= count; i++) {
      const row: Round = {};
      for (const simple of [false, true]) {
        const tab = await browser.newPage({ baseURL, viewport: { width: 1440, height: 1000 }, storageState });
        try {
          await tab.addInitScript(configure, simple);
          await tab.goto("/inicio");
          row[simple ? "infinito-simple" : "infinito-monaco"] = await measure(db, async () => {
            const start = await click(tab.getByRole("button", { name: "Retomar reto" }));
            return sample(tab, start, await write(tab, simple, draft));
          });
        } finally { await tab.close(); }
      }
      resume.push(row);
    }
    await report("retomar", environment, resume, ["ms", "bytes", "sql"]);
    const data = grow(db, userId, variantId);
    try {
      for (const step of ["base", "accounts", "history", "catalog"] as const) {
        if (step !== "base") await data[step]();
        const rounds: Round[] = [];
        for (let i = 0; i <= count; i++) {
          const row: Round = {};
          row.inicio = await measure(db, async () => {
            await page.goto("/inicio", { waitUntil: "commit" });
            await ready(page, next);
            return sample(page);
          });
          row.historial = await measure(db, async () => {
            const start = await click(page.getByRole("link", { name: "Historial", exact: true }));
            await ready(page, ".activity-journal li");
            return sample(page, start, undefined, "/progreso");
          });
          await expect(page.locator(".activity-journal li").first()).toContainText("Retomar reto");
          expect(/envío sintético privado|sesión sintética privada/.test(await page.content())).toBe(false);
          row.rutas = await measure(db, async () => {
            const start = await click(page.locator('.design-nav a[href="/rutas"]'));
            await ready(page, ".path-index-entry");
            return sample(page, start, undefined, "/rutas");
          });
          await expect(page.locator(".path-index-entry")).toHaveCount(4);
          if (step === "catalog") {
            await expect(page.locator("#sin-ruta")).toContainText("1000");
            await expect(page.locator("details .exercise-row")).toHaveCount(24);
          }
          rounds.push(row);
        }
        const volumes = {
          accounts: await db.user.count(), exercises: await db.exercise.count(),
          submissions: await db.submission.count(), own: await db.submission.count({ where: { userId } }),
          sessions: await db.trainingSession.count({ where: { userId } }),
        };
        await report(`volumen-${step}`, { ...environment, volumes }, rounds, ["ms", "bytes", "sql"]);
      }
    } finally { await data.remove(); }
  });
});
