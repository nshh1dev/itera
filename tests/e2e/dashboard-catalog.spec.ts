import "dotenv/config";
import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { exerciseHref } from "../../src/lib/learning-paths";
import { postAuth } from "./auth-request";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
test.afterAll(async () => { await db.$disconnect(); });

test("Inicio conserva la recomendación y el progreso de Python al cambiar de cuenta", async ({ page }) => {
  const emails = [0, 1].map(() => `catalogo-${randomUUID()}@example.test`);
  try {
    const path = await db.learningPath.findUniqueOrThrow({ where: { slug: "desde-cero" }, select: { items: { orderBy: { position: "asc" }, select: { exercise: { select: { id: true, slug: true, published: true, versions: { where: { published: true }, orderBy: { number: "desc" }, take: 1, select: { variants: { select: { id: true, language: true, starter: true } } } } } } } } } });
    const exercises = path.items.map(item => item.exercise).filter(exercise => exercise.published && exercise.versions.length);
    expect(exercises.length).toBeGreaterThanOrEqual(3);
    expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Catálogo temporal", email: emails[0], password: "Itera-catalogo-local-76342" })).ok()).toBe(true);
    const user = await db.user.findUniqueOrThrow({ where: { email: emails[0] } });
    await db.progress.create({ data: { userId: user.id, exerciseId: exercises[0].id, language: "python", firstPassedAt: new Date(), attempts: 1 } });
    await db.learningProfile.upsert({ where: { userId_language: { userId: user.id, language: "python" } }, create: { userId: user.id, language: "python", declaredLevel: "INITIATION" }, update: { declaredLevel: "INITIATION" } });
    await db.userPreference.upsert({ where: { userId: user.id }, create: { userId: user.id, language: "python", level: "INITIATION" }, update: { language: "python", level: "INITIATION" } });
    await page.goto("/inicio");
    const next = page.getByRole("region", { name: "Tu siguiente paso", exact: true });
    await expect(next.getByRole("link", { name: "Continuar", exact: true })).toHaveAttribute("href", exerciseHref(exercises[1].slug, "python", "desde-cero"));
    await expect(next).toContainText("Python");
    await expect(page.getByRole("link", { name: `Progreso de Desde cero: 1 de ${exercises.length} ejercicios completados`, exact: true })).toHaveAttribute("href", "/progreso?lenguaje=python");
    expect(await db.progress.count({ where: { userId: user.id } })).toBe(1);
    await page.context().clearCookies();
    expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Otra cuenta temporal", email: emails[1], password: "Itera-catalogo-local-97531" })).ok()).toBe(true);
    await page.goto("/inicio");
    await expect(page.getByRole("region", { name: "Tu siguiente paso", exact: true }).getByRole("link", { name: "Continuar", exact: true })).toHaveAttribute("href", exerciseHref(exercises[0].slug, "python", "desde-cero"));
    await expect(page.getByRole("link", { name: `Progreso de Desde cero: 0 de ${exercises.length} ejercicios completados`, exact: true })).toHaveAttribute("href", "/progreso?lenguaje=python");
    await expect(page.getByRole("region", { name: "Actividad reciente", exact: true })).toContainText("Aún no hay actividad reciente.");
  } finally { await db.user.deleteMany({ where: { email: { in: emails } } }); }
});
