import "dotenv/config";
import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { exerciseHref } from "../../src/lib/learning-paths";
import { languagePaths } from "../../src/lib/language-curriculum";
import { journalKey } from "../../src/lib/practice-journal";
import { postAuth } from "./auth-request";
import { openSimpleEditor } from "../support/workspace";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
test.afterAll(async () => { await db.$disconnect(); });

test("los marcadores del listado abren Rutas y los del taller conservan el ejercicio", async ({ page }) => {
  const filters = "lenguaje=python&q=a&nivel=INITIATION&estado=pendientes&orden=duracion&pagina=2";
  await page.goto(`/ejercicios?${filters}`);
  await expect(page).toHaveURL(/\/rutas\?/);
  await expect(page.locator(".path-index-entry")).toHaveCount(4);
  await expect(page.getByText(/Ejercicios sin ruta/)).toHaveCount(0);
  await page.goto(`/ejercicios/python-logica-a01-1?${filters}`);
  await expect(page.getByRole("heading", { name: "Señales en el muelle" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ejercicio siguiente" })).toHaveAttribute("href", exerciseHref("python-logica-a01-2", "python"));
  await page.getByRole("link", { name: "Volver a Rutas" }).press("Enter");
  await expect(page).toHaveURL("/rutas?lenguaje=python&desde=python-logica-a01-1");
  await expect(page.locator(".path-index-entry")).toHaveCount(4);
});

test("Rutas identifica el módulo actual y permite saltar a su encabezado", async ({ page }) => {
  await page.goto("/rutas");
  const suggested = page.locator("[data-suggested] .path-index-entry");
  await expect(suggested).toContainText("Módulo actual:");
  await suggested.click();
  await page.getByRole("link", { name: /Ir al módulo actual/ }).press("Enter");
  await expect(page).toHaveURL(/#modulo-/);
  await expect(page.locator(".route-module-active .route-toggle")).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".route-module-active .route-module-name:target")).toBeInViewport();
});

test("al navegar en móvil se conserva la página hasta recibir el destino", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const pending = Promise.withResolvers<void>();
  await page.route("**/inicio?*", async route => {
    await pending.promise;
    await route.continue();
  });
  await page.goto("/rutas");
  const nav = page.getByRole("navigation", { name: "Navegación principal" });
  const link = nav.getByRole("link", { name: "Inicio", exact: true });
  try {
    await link.press("Enter");
    await expect(link.locator("[aria-busy=true]")).toBeVisible();
    await expect(page.locator(".path-index-entry").first()).toBeVisible();
    await expect(link).toBeFocused();
  } finally { pending.resolve(); }
  await expect(page.getByRole("heading", { name: "¿Qué quieres hacer hoy?" })).toBeVisible();
  await expect(link).toHaveAttribute("aria-current", "page");
  await expect(link.locator("[aria-busy=true]")).toHaveCount(0);
});

test("el cuaderno, el mapa y la comparación conservan el contenido al volver a abrirlos", async ({ page }) => {
  const email = `catalogo-${randomUUID()}@example.test`;
  try {
    expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Cuaderno temporal", email, password: randomUUID() })).ok()).toBe(true);
    const { id: userId } = await db.user.findUniqueOrThrow({ where: { email } });
    const slug = "python-logica-b01-1";
    const variant = await db.exerciseVariant.findFirstOrThrow({
      where: { language: "python", version: { published: true, exercise: { slug } } },
      orderBy: { version: { number: "desc" } }, select: { id: true },
    });
    await db.submission.createMany({ data: [1, 2].map(n => ({
      userId, variantId: variant.id, mode: "submit" as const, status: "FAILED" as const, code: `# intento ${n}`, idempotencyKey: randomUUID(),
    })) });
    await page.goto("/inicio");
    await page.evaluate(key => localStorage.setItem(key, "Nota reciente"), journalKey(userId, "python", slug));
    await page.goto(exerciseHref(slug, "python"));
    const tools = page.getByRole("tab", { name: "Herramientas", exact: true });
    const notebook = page.getByRole("tab", { name: "Apuntes" });
    await notebook.click();
    const note = page.getByLabel("Mi apunte de este ejercicio");
    await expect(note).toHaveValue("Nota reciente");
    await note.fill("Nota editada");
    await tools.click();
    await page.getByRole("button", { name: "Probar mis datos" }).click();
    const prediction = page.getByRole("textbox", { name: "Mi predicción", exact: true });
    await prediction.fill("42");
    await page.getByRole("tab", { name: "Ayudas" }).click();
    await expect(note).toBeHidden();
    await tools.click();
    await expect(prediction).toHaveValue("42");
    await notebook.click();
    await expect(note).toHaveValue("Nota editada");
    await page.getByRole("link", { name: "Ver todos mis apuntes" }).click();
    await expect(page.getByText("Nota editada", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Progreso", exact: true }).last().click();
    const map = page.getByRole("region", { name: "Mapa de habilidades" });
    await expect(map.locator("ol")).toHaveCount(0);
    await map.getByRole("button", { name: /Desde cero/ }).click();
    await expect(map.getByRole("link").first()).toBeVisible();
    await page.getByRole("button", { name: /2 intentos/ }).click();
    const compare = page.getByRole("button", { name: "Comparar intentos" });
    await expect(compare).toBeEnabled();
    const before = page.getByLabel(/Antes \(−\)/);
    await expect(before).toHaveCount(0);
    await compare.click();
    await before.selectOption("0");
    await compare.click();
    await compare.click();
    await expect(before).toHaveValue("0");
    await expect(page.getByText("Elige dos intentos distintos.")).toBeVisible();
  } finally { await db.user.deleteMany({ where: { email } }); }
});

test("Inicio conserva la recomendación y el progreso de Python al cambiar de cuenta", { tag: "@aceptacion" }, async ({ page }) => {
  const emails = [0, 1].map(() => `catalogo-${randomUUID()}@example.test`);
  try {
    const path = await db.learningPath.findUniqueOrThrow({
      where: { slug: "desde-cero" },
      select: { slug: true, title: true, items: { orderBy: { position: "asc" }, select: { exerciseId: true } } },
    });
    const catalog = await db.exercise.findMany({
      where: { published: true, versions: { some: { published: true, variants: { some: { language: "python" } } } } },
      select: { id: true, slug: true },
    });
    const [route] = languagePaths([path], catalog, "python");
    const exercises = route.items.flatMap(item => catalog.filter(entry => entry.id === item.exerciseId));
    expect(exercises.length).toBeGreaterThanOrEqual(55);
    expect(exercises.slice(0, 2).map(entry => entry.slug)).toEqual(["python-logica-a01-1", "python-logica-a01-2"]);
    expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Catálogo temporal", email: emails[0], password: "Itera-catalogo-local-76342" })).ok()).toBe(true);
    const user = await db.user.findUniqueOrThrow({ where: { email: emails[0] } });
    await db.progress.create({ data: { userId: user.id, exerciseId: exercises[0].id, language: "python", firstPassedAt: new Date(), attempts: 1 } });
    const variant = await db.exerciseVariant.findFirstOrThrow({
      where: { language: "python", version: { published: true, exerciseId: exercises[1].id } },
      orderBy: { version: { number: "desc" } }, select: { id: true },
    });
    await db.draft.create({ data: { userId: user.id, variantId: variant.id, code: 'print("Mi borrador")' } });
    await db.practiceContext.create({ data: { userId: user.id, exerciseId: exercises[1].id, language: "python", pathSlug: path.slug } });
    await db.learningProfile.upsert({ where: { userId_language: { userId: user.id, language: "python" } }, create: { userId: user.id, language: "python", declaredLevel: "INITIATION" }, update: { declaredLevel: "INITIATION" } });
    await db.userPreference.upsert({ where: { userId: user.id }, create: { userId: user.id, language: "python", level: "INITIATION" }, update: { language: "python", level: "INITIATION" } });
    await page.goto("/inicio");
    const next = page.getByRole("region", { name: "Tu siguiente paso", exact: true });
    await expect(next.getByRole("link", { name: "Continuar", exact: true })).toHaveAttribute("href", exerciseHref(exercises[1].slug, "python", "desde-cero"));
    await expect(next).toContainText("Python");
    await expect(next).toContainText(path.title);
    await expect(next.getByRole("article", { name: "Rutas" }).getByRole("link")).toHaveCount(1);
    await page.goto("/rutas");
    const pending = exerciseHref(exercises[1].slug, "python", path.slug);
    await expect(page.locator(".path-index [data-suggested] .trail-action")).toHaveAttribute("href", pending);
    await page.locator(".path-index [data-suggested] .path-index-entry").click();
    const current = page.locator('.trail-step[aria-current="step"]');
    await expect(current).toHaveAttribute("href", pending);
    await expect(page.locator(".trail-step").first()).toHaveAccessibleName(/Resuelto/);
    const explored = page.locator(".trail-step").nth(7);
    await explored.press("Enter");
    await page.getByRole("link", { name: "Volver a la ruta" }).press("Enter");
    await expect(explored).toBeFocused();
    await expect(current).toHaveAttribute("href", pending);
    await current.press("Enter");
    await openSimpleEditor(page);
    await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue('print("Mi borrador")');
    const first = exerciseHref(exercises[0].slug, "python", path.slug);
    const review = `${first}&repaso=1`;
    await page.goto(review);
    await expect(page.getByRole("link", { name: "Volver a mi borrador" })).toHaveAttribute("href", first);
    await expect(page.getByRole("link", { name: "Ejercicio siguiente" })).toHaveAttribute("href", exerciseHref(exercises[1].slug, "python", path.slug));
    expect(await db.practiceContext.count({ where: { userId: user.id, exerciseId: exercises[0].id } })).toBe(0);
    expect(await db.progress.count({ where: { userId: user.id } })).toBe(1);
    await page.context().clearCookies();
    expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Otra cuenta temporal", email: emails[1], password: "Itera-catalogo-local-97531" })).ok()).toBe(true);
    await page.goto("/inicio");
    await expect(next.getByRole("link", { name: "Empezar", exact: true })).toHaveAttribute("href", exerciseHref(exercises[0].slug, "python", "desde-cero"));
    await expect(next).toContainText(path.title);
    await expect(next.getByRole("link", { name: "Continuar", exact: true })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Actividad reciente", exact: true })).toHaveCount(0);
    const journal = page.getByRole("navigation", { name: "Mi cuaderno" });
    await journal.getByRole("link", { name: "Historial" }).press("Enter");
    await expect(page.getByRole("heading", { name: "Historial por ejercicio" })).toBeInViewport();
    await expect(page.locator(".activity-journal")).toContainText("Aún no hay intentos en Python.");
    await page.goBack();
    await journal.getByRole("link", { name: "Favoritos" }).press("Enter");
    await expect(page.getByRole("link", { name: "Favoritos" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByText(/Puedes guardar una práctica/)).toBeVisible();
    const other = await db.user.findUniqueOrThrow({ where: { email: emails[1] } });
    await page.goto(review);
    const visit = () => db.practiceContext.findUnique({
      where: { userId_exerciseId_language: { userId: other.id, exerciseId: exercises[0].id, language: "python" } },
      select: { pathSlug: true },
    });
    await expect.poll(visit).toEqual({ pathSlug: path.slug });
    await expect(page.getByRole("link", { name: "Volver a mi borrador" })).toHaveCount(0);
    await page.goto(exerciseHref(exercises[0].slug, "python", "primeros-pasos"));
    await expect(page.getByRole("link", { name: "Volver a Rutas" })).toHaveAttribute("href", `/rutas?lenguaje=python&desde=${exercises[0].slug}`);
    await expect.poll(visit).toEqual({ pathSlug: null });
    expect(await db.progress.count({ where: { userId: other.id } })).toBe(0);
  } finally { await db.user.deleteMany({ where: { email: { in: emails } } }); }
});
