import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { postAuth } from "./e2e/auth-request";

const draft = "print('pendiente')";
const historical = "ITERA_BORRADOR_ANTERIOR";
const archived = "ITERA_ENVIO_ARCHIVADO";
const next = '[aria-label="Tu siguiente paso"] a[href*="logica-dos-lineas"]';
const first = '.trail-cover a[href*="logica-saludo"]';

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
  const [solved, previous] = await variants("logica-saludo");
  const [pending] = await variants("logica-dos-lineas");
  const [direct] = await variants("logica-dos-parametros");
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
  return { fixture: { historical: !!previous, archived: !!old }, greeting: solved.starter, directCode: direct.starter };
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
    ? document.querySelector<HTMLTextAreaElement>(".editor-region textarea:read-write")?.value
    : document.querySelector(".monaco-editor .view-lines")?.textContent)?.replace(/\s/g, "") === original,
  { simple, original }, { timeout: 20000 });
  await restored();
  await page.locator(simple ? ".editor-region textarea" : ".monaco-editor .view-line").first().click({ timeout: 5000 });
  await page.keyboard.insertText("z9");
  await page.waitForFunction(simple => (simple
    ? document.querySelector<HTMLTextAreaElement>(".editor-region textarea")?.value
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

type Round = Record<string, Awaited<ReturnType<typeof sample>>>;

function summarize(rounds: Round[]) {
  const distribution = (values: number[]) => {
    values.sort((a, b) => a - b);
    const middle = (values.length - 1) / 2;
    const median = (values[Math.floor(middle)] + values[Math.ceil(middle)]) / 2;
    return `${Math.round(median)} / ${Math.round(values[Math.ceil(values.length * .95) - 1])}`;
  };
  console.table(Object.keys(rounds[0]).map(scenario => ({
    escenario: scenario,
    "ms mediana / p95": distribution(rounds.map(row => row[scenario].ms)),
    "bytes mediana / p95": distribution(rounds.map(row => row[scenario].bytes)),
  })));
}

test("navegación y escritura en los dos editores", { tag: "@linea-base" }, async ({ browser, page, baseURL }) => {
  const label = process.env.ITERA_PERF_LABEL;
  if (!label || !/^[\w-]{1,64}$/.test(label)) throw new Error("Indica ITERA_PERF_LABEL para identificar la serie.");
  const count = Number(process.env.ITERA_PERF_RUNS ?? 20);
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error("Serie inválida.");
  test.setTimeout(120_000 + count * 60_000);
  const connection = new URL(process.env.DATABASE_URL ?? "about:blank");
  if (connection.host !== "127.0.0.1:55434" || connection.pathname !== "/itera") {
    throw new Error("Usa tests/playwright.baseline.config.ts con la base de verificación de Docker.");
  }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const email = `rendimiento-${randomUUID()}@example.test`;
  try {
    await db.exercise.findFirstOrThrow({ where: { published: true, slug: "logica-saludo" }, select: { id: true } });
  } catch (error) {
    await db.$disconnect();
    throw error;
  }
  try {
    const { fixture, greeting, directCode } = await prepare(page, db, email);
    const storageState = await page.context().storageState();
    await mkdir(".local/performance", { recursive: true });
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
            const link = guest ? first : next;
            await tab.goto(url, { waitUntil: "commit" });
            await ready(tab, guest ? ".landing-hero-actions a" : next);
            samples[`${key}-entrada`] = await sample(tab);
            let start = 0;
            if (guest) {
              start = await click(tab.getByRole("link", { name: "Empezar", exact: true }));
              await ready(tab, first);
              samples[`${key}-ruta`] = await sample(tab, start);
            }
            const open = await click(tab.locator(link).first());
            const end = await write(tab, simple, guest ? greeting : draft);
            samples[`${key}-abrir`] = await sample(tab, open, end);
            if (guest) samples[`${key}-empezar`] = await sample(tab, start, end);
            await tab.goto(guest ? "/rutas/desde-cero?lenguaje=python" : url);
            const reopen = await click(tab.locator(link).first());
            samples[`${key}-volver`] = await sample(tab, reopen, await write(tab, simple, guest ? greeting : draft));
          } finally { await tab.close(); }
        }
        // Aislar el coste del editor sin recursos precargados por la portada o la ruta.
        const direct = await browser.newPage({ baseURL, viewport: { width: 1440, height: 1000 } });
        try {
          await direct.addInitScript(configure, simple);
          await direct.goto("/ejercicios/logica-dos-parametros?lenguaje=python", { waitUntil: "commit" });
          samples[`${editor}-directo`] = await sample(direct, 0, await write(direct, simple, directCode));
          await direct.reload({ waitUntil: "commit" });
          samples[`${editor}-recarga`] = await sample(direct, 0, await write(direct, simple, directCode));
        } finally { await direct.close(); }
      }
      await page.goto("/inicio");
      for (const [name, target] of [["rutas", ".path-index-entry"], ["ejercicios", ".exercise-list a"], ["progreso", ".progress-next a"]]) {
        const start = await click(page.locator(`.design-nav a[href="/${name}"]`));
        await ready(page, target);
        samples[name] = await sample(page, start, undefined, `/${name}`);
        if (name === "ejercicios") {
          const before = await page.evaluate(() => performance.timeOrigin + performance.now());
          await page.locator("#level").selectOption("INITIATION");
          await ready(page, '[aria-label="Filtros activos"] a');
          samples.filtro = await sample(page, before);
        }
      }
      const response = await page.request.get("/progreso");
      expect(response.ok()).toBeTruthy();
      const html = await response.text();
      await response.dispose();
      const history = { historical: html.includes(historical), archived: html.includes(archived) };
      await writeFile(`.local/performance/${label}-${i}.json`, JSON.stringify({ fixture, history, samples }));
      if (i > 0) rounds.push(samples);
      console.log(label, i, history, Math.round(samples["monaco-directo"].ms), "ms hasta escribir en Monaco");
    }
    summarize(rounds);
  } finally {
    try { await db.user.deleteMany({ where: { email } }); }
    finally { await db.$disconnect(); }
  }
});
