import "dotenv/config";
import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { exerciseHref } from "../../src/lib/learning-paths";
import { languagePaths } from "../../src/lib/language-curriculum";
import { postAuth } from "./auth-request";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
test.afterAll(async () => { await db.$disconnect(); });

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
    expect(exercises.length).toBeGreaterThanOrEqual(3);
    expect(exercises.slice(0, 2).map(entry => entry.slug)).toEqual(["logica-saludo", "logica-dos-lineas"]);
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
    await expect(next).toContainText(`${path.title} · 1 de ${exercises.length}`);
    await expect(next.getByRole("link", { name: "Ver la ruta completa" })).toHaveAttribute("href", "/rutas/desde-cero?lenguaje=python");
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
    await expect(next).toContainText(`${path.title} · 0 de ${exercises.length}`);
    await expect(next.getByRole("link", { name: "Continuar", exact: true })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Actividad reciente", exact: true })).toContainText("Todavía no hay actividad en Python.");
    const other = await db.user.findUniqueOrThrow({ where: { email: emails[1] } });
    await page.goto(review);
    const visit = () => db.practiceContext.findUnique({
      where: { userId_exerciseId_language: { userId: other.id, exerciseId: exercises[0].id, language: "python" } },
      select: { pathSlug: true },
    });
    await expect.poll(visit).toEqual({ pathSlug: path.slug });
    await expect(page.getByRole("link", { name: "Volver a mi borrador" })).toHaveCount(0);
    await page.goto(exerciseHref(exercises[0].slug, "python", "primeros-pasos"));
    await expect(page.getByRole("link", { name: "Volver a ejercicios" })).toHaveAttribute("href", "/ejercicios?lenguaje=python");
    await expect.poll(visit).toEqual({ pathSlug: null });
    expect(await db.progress.count({ where: { userId: other.id } })).toBe(0);
  } finally { await db.user.deleteMany({ where: { email: { in: emails } } }); }
});
