import "dotenv/config";
import { mkdir } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import { PrismaClient, Prisma } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { openSimpleEditor } from "../support/workspace";
import { postAuth } from "./auth-request";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const prefix = `ux-${Date.now()}`;
const emails: string[] = [];
const exercises: Awaited<ReturnType<typeof db.exercise.findMany>> = [];
const json = (value: unknown) => value === null ? Prisma.JsonNull : value as Prisma.InputJsonValue;
test.beforeAll(async () => {
  const { variants: [python], ...version } = logicSources.find(entry => entry.slug === "python-logica-b01-1")!.content;
  const variants = [python, { ...python, language: "javascript", starter: "", solution: "" }];
  for (let index = 0; index < 4; index++) {
    const item = await db.exercise.create({ data: { slug: `${prefix}-${index}`, category: "Fundamentos", order: 25000 + index, versions: { create: [1, 2].map(number => ({ ...version, title: `Prueba UX ${index + 1}`, number, published: true, minutes: index ? 12 : 6, variants: { create: variants.map(({ tests, ...variant }) => ({ ...variant, tests: { create: tests.map(fixture => ({ ...fixture, input: json(fixture.input), expected: json(fixture.expected) })) } })) } })) } } });
    exercises.push(item);
  }
  await db.learningPath.create({ data: { slug: prefix, title: "Ruta temporal UX", description: "Ruta de prueba", order: 25000, items: { create: exercises.slice(0, 2).map((exercise, position) => ({ exerciseId: exercise.id, position })) } } });
  await mkdir(".local/screenshots", { recursive: true });
});
test.afterAll(async () => {
  await db.user.deleteMany({ where: { email: { in: emails } } });
  await db.learningPath.deleteMany({ where: { slug: prefix } });
  await db.exercise.deleteMany({ where: { slug: { in: exercises.map(exercise => exercise.slug) } } });
  await db.$disconnect();
});
async function signup(page: Page, suffix: string) {
  const email = `${prefix}-${suffix}@example.test`;
  emails.push(email);
  const response = await postAuth(page.request, "/api/auth/sign-up/email", { name: "Prueba UX", email, password: "Itera-UX-local-12345" });
  expect(response.ok(), await response.text()).toBe(true);
  return db.user.findUniqueOrThrow({ where: { email } });
}
async function variant(index: number, language = "python", number = 2) {
  return db.exerciseVariant.findFirstOrThrow({ where: { language, version: { exerciseId: exercises[index].id, number } } });
}

test("retoma el último pendiente y conserva su origen en otro navegador", async ({ page, browser, baseURL }) => {
  const user = await signup(page, "continuar");
  const first = await variant(0);
  const second = await variant(1, "python");
  await db.draft.create({ data: { userId: user.id, variantId: first.id, code: "# anterior", updatedAt: new Date("2026-01-01") } });
  await db.draft.create({ data: { userId: user.id, variantId: second.id, code: "def solve(data):\n    return 1\n" } });
  await db.practiceContext.create({ data: { userId: user.id, exerciseId: exercises[1].id, language: "python", pathSlug: prefix } });
  await page.goto("/inicio");
  await expect(page.getByRole("region", { name: "Tu siguiente paso" }).getByRole("link", { name: "Continuar", exact: true })).toHaveAttribute("href", `/ejercicios/${exercises[1].slug}?lenguaje=python&ruta=${prefix}`);
  const context = await browser.newContext({ baseURL, storageState: await page.context().storageState() });
  try {
    const other = await context.newPage();
    await other.goto("/inicio");
    await other.getByRole("region", { name: "Tu siguiente paso" }).getByRole("link", { name: "Continuar", exact: true }).click();
    await expect(other.getByRole("link", { name: "Volver a la ruta" })).toHaveAttribute("href", `/rutas/${prefix}?lenguaje=python#paso-${exercises[1].slug}`);
    await expect.poll(async () => (await db.practiceContext.findUniqueOrThrow({ where: { userId_exerciseId_language: { userId: user.id, exerciseId: exercises[1].id, language: "python" } } })).pathSlug).toBe(prefix);
    await other.goto(`/ejercicios/${exercises[1].slug}?lenguaje=python`);
    await expect.poll(async () => (await db.practiceContext.findUniqueOrThrow({ where: { userId_exerciseId_language: { userId: user.id, exerciseId: exercises[1].id, language: "python" } } })).pathSlug).toBeNull();
    expect(await db.progress.count({ where: { userId: user.id } })).toBe(0);
  } finally { await context.close(); }
});

test("solo las fichas sin ruta se despliegan en Rutas y conservan estado, favorito y borrador", async ({ page }) => {
  const user = await signup(page, "estados");
  const draft = await variant(2);
  await db.draft.create({ data: { userId: user.id, variantId: draft.id, code: "# borrador sin comprobaciones" } });
  await page.goto("/rutas");
  const section = page.locator("details").filter({ hasText: "Ejercicios sin ruta" });
  const summary = section.locator("summary");
  await expect(summary).toHaveText("Ejercicios sin ruta (2)");
  const rows = section.getByRole("link");
  await expect(rows).toHaveCount(0);
  await summary.press("Enter");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText("En progreso");
  await expect(rows.last()).toContainText("Sin empezar");
  await expect(section).not.toContainText("Prueba UX 1");
  const star = section.getByRole("button", { name: /favoritos: Prueba UX 3/ });
  await star.press("Enter");
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL("/rutas");
  await rows.first().press("Enter");
  await expect(page).toHaveURL(`/ejercicios/${exercises[2].slug}?lenguaje=python`);
  await openSimpleEditor(page);
  await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue("# borrador sin comprobaciones");
  await page.getByRole("link", { name: "Volver a Rutas" }).press("Enter");
  await expect(rows.first()).toBeVisible();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await expect(rows.first()).toBeFocused();
  await page.setViewportSize({ width: 320, height: 720 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await rows.last().press("Enter");
  await expect(page).toHaveURL(`/ejercicios/${exercises[3].slug}?lenguaje=python`);
  await page.goBack();
  await expect(rows.last()).toBeFocused();
});

test("las fichas sin ruta se paginan en orden y volver desde otra página recupera la estrella y el foco", async ({ page }) => {
  const ids = Array.from({ length: 24 }, (_, i) => `${prefix}-extra-${String(i).padStart(2, "0")}`);
  try {
    await db.$transaction([
      db.exercise.createMany({ data: ids.toReversed().map(id => ({ id, slug: id, order: 26000, category: "Prueba" })) }),
      db.exerciseVersion.createMany({ data: ids.map((id, i) => ({
        id, exerciseId: id, title: `Extra ${i}`, description: "Ficha de prueba", statement: "Devuelve el dato.",
        level: "BEGINNER", minutes: 5, constraints: [], hints: [], published: true,
      })) }),
      db.exerciseVariant.createMany({ data: ids.map(versionId => ({
        versionId, language: "python", starter: "def solve(data):\n    pass", solution: "", explanation: "",
      })) }),
    ]);
    await signup(page, "paginas");
    await page.goto("/rutas");
    const rows = page.locator("details .exercise-row-title");
    const pager = page.getByRole("navigation", { name: "Paginación de ejercicios sin ruta" });
    await expect(rows).toHaveCount(24);
    await expect(rows.last()).toHaveText("Extra 21");
    await page.locator("#sin-ruta").press("Enter");
    await pager.getByText("Siguiente").press("Enter");
    await expect(rows).toHaveText(["Extra 22", "Extra 23"]);
    await expect(page.locator("#sin-ruta")).toBeInViewport();
    const star = page.getByRole("button", { name: /favoritos: Extra 23/ });
    await star.press("Enter");
    await expect(star).toHaveAttribute("aria-pressed", "true");
    const last = page.locator(`a[id="paso-${ids[23]}"]`);
    await last.press("Enter");
    await page.getByRole("link", { name: "Volver a Rutas" }).press("Enter");
    await expect(last).toBeFocused();
    await expect(star).toHaveAttribute("aria-pressed", "true");
    await expect(pager).toContainText("2 de 2");
    await pager.getByText("Anterior").press("Enter");
    await expect(rows.last()).toHaveText("Extra 21");
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("/rutas?pagina=999");
    await expect(rows).toHaveText(["Extra 22", "Extra 23"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto("/rutas?pagina=-1");
    await expect(pager).toContainText("1 de 2");
  } finally {
    await db.exercise.deleteMany({ where: { id: { in: ids } } });
  }
});

test("el historial agrupa versiones, pagina intentos y no mezcla lenguajes ni usuarios", async ({ page }) => {
  const user = await signup(page, "historial");
  const old = await variant(0, "python", 1);
  const current = await variant(0);
  const js = await variant(0, "javascript");
  await db.submission.createMany({ data: Array.from({ length: 12 }, (_, index) => ({ userId: user.id, variantId: index % 2 ? old.id : current.id, mode: "submit", status: index === 0 ? "PASSED" as const : "FAILED" as const, code: `# intento propio ${index}`, idempotencyKey: `${prefix}-${index}`, passedCount: index === 0 ? 3 : 0, totalCount: 3, createdAt: new Date(Date.now() + index * 1000) })) });
  await db.submission.create({ data: { userId: user.id, variantId: js.id, mode: "examples", status: "PASSED", code: "// SOLO_JAVASCRIPT", idempotencyKey: `${prefix}-js`, passedCount: 2, totalCount: 2 } });
  await db.progress.create({ data: { userId: user.id, exerciseId: exercises[0].id, language: "python", firstPassedAt: new Date(), attempts: 12 } });
  await page.goto("/inicio");
  await page.getByRole("navigation", { name: "Mi cuaderno" }).getByRole("link", { name: "Historial" }).click();
  // El diario se monta en el navegador y cambia la posición del historial.
  await expect(page.getByRole("heading", { name: "Diario de práctica" })).toBeVisible();
  const history = page.locator(".activity-journal");
  await expect(history.locator("article")).toHaveCount(1);
  const entry = history.getByRole("button", { name: /Prueba UX 1.*Resuelto.*12 intentos/ });
  await expect(entry).toContainText("pruebas no superadas");
  expect(await page.content()).not.toContain("intento propio");
  await entry.click();
  await expect(history.getByRole("button", { name: /^Comprobación/ })).toHaveCount(10);
  await history.getByRole("button", { name: "Ver más intentos" }).click();
  await expect(history.getByRole("button", { name: /^Comprobación/ })).toHaveCount(12);
  await history.getByRole("button", { name: /^Comprobación.*Último intento/ }).click();
  await expect(history.getByRole("code")).toHaveText("# intento propio 11");
  expect(await page.content()).not.toContain("SOLO_JAVASCRIPT");
  // Las dos fichas locales cuentan en su ruta, fuera del recorrido oficial.
  await expect(page.locator(".journal-paths").getByRole("link", { name: /Ruta temporal UX/ })).toContainText("1 / 2");
  await expect(page.locator(".journal-stats dd").first()).toHaveText(`0 / ${logicSources.length}`);
  await expect(page.getByRole("navigation", { name: "Lenguaje del progreso" })).toHaveCount(0);
  await page.screenshot({ path: ".local/screenshots/ux-progress-desktop.png", fullPage: true });
});

for (const theme of ["light", "dark"] as const) test(`jerarquía, acordeones y reflujo sin perder código: ${theme}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/rutas/desde-cero?lenguaje=python");
    await expect(page.locator(".route-outline")).toHaveCount(0);
    const modules = page.locator(".route-module > div > h3 > button");
    await expect(modules.first()).toHaveAttribute("aria-expanded", "true");
    await expect(modules.nth(1)).toBeEnabled();
    await expect(modules.nth(1)).toHaveAttribute("aria-expanded", "true");
    await modules.nth(1).focus();
    await modules.nth(1).press("Enter");
    await expect(modules.nth(1)).toHaveAttribute("aria-expanded", "false");
    await modules.nth(1).press("Enter");
    await expect(modules.nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(modules.first()).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `.local/screenshots/ux-route-${theme}-${width}.png`, fullPage: true });
    await page.goto(`/ejercicios/${exercises[0].slug}?lenguaje=python`);
    if (width < 1200) await page.getByRole("button", { name: "Código", exact: true }).click();
    await openSimpleEditor(page);
    await page.getByRole("textbox", { name: "Editor sencillo de Python" }).fill("# código conservado");
    if (width < 1200) await page.getByRole("button", { name: "Enunciado", exact: true }).click();
    await expect(page.getByRole("region", { name: "Guía de aprendizaje" })).toBeVisible();
    await page.getByRole("button", { name: "Mostrar una pista" }).click();
    await page.screenshot({ path: `.local/screenshots/ux-editor-${theme}-${width}.png`, fullPage: true });
    if (width < 1200) await page.getByRole("button", { name: "Código", exact: true }).click();
    await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue("# código conservado");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto("/rutas");
    await page.locator("summary").filter({ hasText: "Ejercicios sin ruta" }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `.local/screenshots/ux-rutas-${theme}-${width}.png`, fullPage: true });
  }
});
