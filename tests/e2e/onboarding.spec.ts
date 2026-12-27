import "dotenv/config";
import { randomUUID } from "node:crypto";
import { test, expect, type Page, type Request } from "@playwright/test";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { exerciseHref, pathOptions } from "../../src/lib/path-navigation";
import { logicSources } from "../../content/python/exercises/python-logic-edition";

import { openLearningHelp, openSimpleEditor } from "../support/workspace";
import { postAuth } from "./auth-request";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
test.afterAll(async () => { await db.$disconnect(); });
const password = "Itera-bienvenida-local-82741";
async function registerInBrowser(page: Page, email: string) {
  await page.getByLabel("Tu nombre").fill("Prueba de bienvenida");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  const submit = page.getByRole("button", { name: "Crear cuenta", exact: true });
  const signup = () => page.waitForResponse(response => response.request().method() === "POST" && new URL(response.url()).pathname === "/api/auth/sign-up/email");
  // El cupo local de Better Auth es compartido por ruta: espera el reintento sin desactivarlo.
  let response = await Promise.all([signup(), submit.click()]).then(([result]) => result);
  for (let retry = 0; response.status() === 429 && retry < 3; retry++) {
    const seconds = Number(response.headers()["retry-after"] ?? response.headers()["x-retry-after"] ?? 10);
    await page.waitForTimeout((Number.isFinite(seconds) ? Math.max(1, seconds) : 10) * 1000);
    response = await Promise.all([signup(), submit.click()]).then(([result]) => result);
  }
  expect(response.ok(), `registro respondió ${response.status()}`).toBe(true);
}

// Requiere el catálogo nuevo activado. No publica contenido usando el doble HTTP.
for (const path of pathOptions) {
  const language = "python" as const;
  const exercises = logicSources.filter(entry => entry.content.level === path.level);
  const slugs = exercises.map(entry => entry.slug);
  test(`${path.title} mantiene todos sus pasos en orden en Python`, async ({ page }) => {
    await page.goto(`/rutas/${path.slug}?lenguaje=${language}`);
    await expect(page.getByRole("heading", { name: path.title, exact: true })).toBeVisible();
    const steps = page.locator(".route-module").getByRole("link");
    await expect(steps).toHaveCount(slugs.length);
    expect(await steps.evaluateAll(links => links.map(link => link.getAttribute("href"))))
      .toEqual(slugs.map(slug => exerciseHref(slug, language, path.slug)));
    const summaries = await steps.locator(".trail-meta").allTextContents();
    expect(summaries).toEqual(exercises.map(({ content }) => `${content.description.replace(/\.$/, "")} · ${content.minutes} min`));
    await expect(page.locator('.trail-step[aria-current="step"]'))
      .toHaveAttribute("href", exerciseHref(slugs[0], language, path.slug));
    // Acceso libre: el último reto se puede abrir sin resolver ninguno.
    await steps.last().click();
    await expect(page.getByRole("heading", { level: 1, name: exercises.at(-1)!.content.title, exact: true })).toBeVisible();
    const back = page.getByRole("link", { name: "Volver a la ruta" });
    await expect(back).toHaveAttribute("href", `/rutas/${path.slug}?lenguaje=${language}#paso-${slugs.at(-1)}`);
    await back.press("Enter");
    await expect(steps.last()).toBeFocused();
    await expect(steps.last()).toBeInViewport();
  });
}

test("se puede explorar la puerta en B10.2 y retomar el borrador de B10.3", async ({ page }) => {
  const email = `ruta-${randomUUID()}@example.test`;
  try {
    expect((await postAuth(page.request, "/api/auth/sign-up/email", { name: "Prueba de ruta", email, password })).ok()).toBe(true);
    await page.goto("/rutas/primeros-pasos?lenguaje=python");
    await page.locator(".trail-index summary").press("Enter");
    await page.getByRole("link", { name: /Recordar algo de la vuelta anterior/ }).press("Enter");
    const steps = page.locator(".trail-steps");
    const openings = steps.getByRole("link", { name: /Cuántas veces se abrió la puerta/ });
    const changes = steps.getByRole("link", { name: /Los cambios de la puerta/ });
    await expect(openings).toBeInViewport();
    await openings.press("Enter");
    await openSimpleEditor(page);
    const editor = page.getByRole("textbox", { name: "Editor sencillo de Python" });
    const code = "# contar aperturas";
    await editor.fill(code);
    await expect(page.getByText("Guardado", { exact: true })).toBeVisible();
    const back = page.getByRole("link", { name: "Volver a la ruta" });
    await back.press("Enter");
    await expect(openings).toBeFocused();
    await expect(openings).toHaveAttribute("aria-current", "step");
    await changes.press("Enter");
    await expect(editor).not.toHaveValue(code);
    await back.press("Enter");
    await expect(changes).toBeFocused();
    await expect(openings).toHaveAttribute("aria-current", "step");
    await openings.press("Enter");
    await expect(editor).toHaveValue(code);
    expect(await db.progress.count({ where: { user: { email } } })).toBe(0);
  } finally { await db.user.deleteMany({ where: { email } }); }
});

test("Desde cero es Iniciación y comienza con un programa completo", async ({ page }) => {
  await page.goto("/rutas/desde-cero");
  await expect(page.getByRole("heading", { name: "Desde cero", level: 1 })).toBeVisible();
  await expect(page.locator(".trail-cover").getByText("Iniciación", { exact: true })).toBeVisible();
  await page.locator(".route-module").getByRole("link").first().click();
  await expect(page.getByRole("heading", { level: 1, name: logicSources[0].content.title, exact: true })).toBeVisible();
  await openLearningHelp(page);
  await expect(page.getByRole("region", { name: "Teoría y ejemplo" })).toContainText('print("sol")');
  // A01.1 explica el orden en el enunciado; no tiene restricciones adicionales.
  await expect(page.locator("#exercise-statement")).toContainText("de arriba abajo");
  await expect(page.getByRole("region", { name: "Condiciones del ejercicio", exact: true })).toHaveCount(0);
  await openSimpleEditor(page);
  await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue(logicSources[0].content.variants[0].starter);
});

test("el lenguaje permanece fijo en Python y no se ofrecen otros lenguajes", async ({ page }) => {
  const { slug, content: exercise } = logicSources[1];
  await page.goto("/rutas/desde-cero?lenguaje=python");
  await expect(page.getByRole("navigation", { name: "Lenguaje de la ruta", exact: true })).toHaveCount(0);
  await expect(page.getByText(/Próximamente/)).toHaveCount(0);
  const exerciseLink = page.locator(".route-module").getByRole("link", { name: new RegExp(exercise.title) });
  await exerciseLink.click();
  await expect(page).toHaveURL(exerciseHref(slug, "python", "desde-cero"));
  await expect(page.getByText("Lenguaje del ejercicio: Python", { exact: true })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Lenguaje del ejercicio", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: exercise.title, exact: true })).toBeVisible();
  await openSimpleEditor(page);
  await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue(exercise.variants[0].starter);
  await expect(page.getByRole("link", { name: "Ejercicio siguiente", exact: true })).toHaveAttribute("href", exerciseHref(logicSources[2].slug, "python", "desde-cero"));
});

test("comprobar como invitado conserva el ejercicio y lenguaje al pedir iniciar sesión", async ({ page }) => {
  const href = exerciseHref("python-logica-b01-1", "python", "primeros-pasos");
  await page.goto(href);
  await page.getByRole("button", { name: "Comprobar solución", exact: true }).click();
  await expect(page).toHaveURL(/iniciar-sesion/);
  expect(new URL(page.url()).searchParams.get("volver")).toBe(href);
});

test("desde la portada se puede escribir en un clic, registrarse y continuar con la misma ruta y código", { tag: "@aceptacion" }, async ({ page }) => {
  await page.goto("/");
  const start = page.getByRole("link", { name: "Empezar a aprender", exact: true });
  await expect(start).toHaveAttribute("href", exerciseHref(logicSources[0].slug, "python", "desde-cero"));
  await expect(page.getByRole("link", { name: "Explorar ejercicios", exact: true })).toHaveAttribute("href", "/ejercicios");
  await expect(page.getByText(/Puedes escribir sin cuenta/)).toBeVisible();
  await start.press("Enter");
  await checkGuestReturn(page, logicSources[0].slug, "# Copia escrita antes de crear la cuenta\nprint('Hola')\n");
});

test("registrarse desde un enlace directo conserva el paso elegido aunque no sea el primero", async ({ page }) => {
  await page.goto(exerciseHref(logicSources[1].slug, "python", "desde-cero"));
  await checkGuestReturn(page, logicSources[1].slug, "# Copia escrita antes de crear la cuenta\nprint('abrir')\n");
});

async function checkGuestReturn(page: Page, slug: string, code: string) {
  const email = `bienvenida-retorno-${randomUUID()}@example.test`;
  const href = exerciseHref(slug, "python", "desde-cero");
  try {
    await expect(page).toHaveURL(href);
    const title = await page.getByRole("heading", { level: 1 }).innerText();
    await openSimpleEditor(page);
    await page.getByRole("textbox", { name: "Editor sencillo de Python" }).fill(code);
    await page.getByRole("button", { name: "Comprobar solución", exact: true }).click();
    await expect(page).toHaveURL(/iniciar-sesion/);
    expect(new URL(page.url()).searchParams.get("volver")).toBe(href);
    await page.getByRole("link", { name: "Crea una cuenta", exact: true }).click();
    expect(new URL(page.url()).searchParams.get("volver")).toBe(href);
    await registerInBrowser(page, email);
    await expect(page).toHaveURL(href);
    await openSimpleEditor(page);
    await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue(code);
    await expect(page.getByRole("link", { name: "Volver a la ruta", exact: true })).toHaveAttribute("href", `/rutas/desde-cero?lenguaje=python#paso-${slug}`);
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    expect(user.onboardingStep).toBe(2);
    await expect.poll(async () => (await db.draft.findFirst({ where: { userId: user.id, variant: { language: "python", version: { exercise: { slug } } } } }))?.code).toBe(code);
    const practice = { userId: user.id, language: "python", exercise: { slug } };
    await expect.poll(async () => (await db.practiceContext.findFirst({ where: practice }))?.pathSlug).toBe("desde-cero");
    expect(await db.learningProfile.count({ where: { userId: user.id } })).toBe(0);
    expect(await db.progress.count({ where: { userId: user.id } })).toBe(0);
    expect(await db.submission.count({ where: { userId: user.id } })).toBe(0);
    await page.goto("/");
    const resume = page.getByRole("link", { name: "Continuar", exact: true });
    await expect(resume).toHaveAttribute("href", "/inicio");
    await resume.click();
    const next = page.getByRole("region", { name: "Tu siguiente paso" });
    await expect(next.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(next).toContainText("Objetivo de esta sesión");
    await expect(next).toContainText("En progreso");
    await expect(next.getByRole("link", { name: "Continuar", exact: true })).toHaveAttribute("href", href);
    const previous = await db.practiceContext.findFirstOrThrow({ where: practice });
    const actions: Request[] = [];
    page.on("request", request => {
      if (request.headers()["next-action"]) actions.push(request);
    });
    await next.getByRole("link", { name: "Continuar", exact: true }).press("Enter");
    await expect(page).toHaveURL(href);
    await openSimpleEditor(page);
    await expect(page.getByRole("textbox", { name: "Editor sencillo de Python" })).toHaveValue(code);
    await expect.poll(async () => (await db.practiceContext.findFirst({
      where: { ...practice, visitedAt: { gt: previous.visitedAt } },
    }))?.pathSlug).toBe("desde-cero");
    // En desarrollo el taller puede registrar la visita dos veces. Retirar la sesión
    // y esperar las respuestas de esta vuelta antes de borrar la cuenta.
    await page.context().clearCookies();
    await Promise.all(actions.map(request => request.response()));
  } finally { await db.user.deleteMany({ where: { email } }); }
}

test("el alta sin ejercicio elige nivel intermedio y termina la bienvenida sin diagnóstico", async ({ page }) => {
  const email = `bienvenida-nueva-${randomUUID()}@example.test`;
  try {
    await page.goto("/registro");
    await registerInBrowser(page, email);
    await expect(page.getByRole("heading", { name: "Aprende a tu manera", exact: true })).toBeVisible();
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    expect(user.onboardingStep).toBe(2);
    await page.getByRole("radio", { name: /Intermedio/ }).check();
    await expect(page.getByText("Conecta las ideas", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Guardar y empezar mi ruta", exact: true }).click();
    await expect(page).toHaveURL("/rutas/pensar-en-soluciones?lenguaje=python");
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).onboardingStep).toBe(0);
    expect(await db.learningProfile.findUniqueOrThrow({ where: { userId_language: { userId: user.id, language: "python" } } })).toMatchObject({ declaredLevel: "INTERMEDIATE" });
    expect(await db.diagnostic.count({ where: { userId: user.id } })).toBe(0);
    expect(await db.progress.count({ where: { userId: user.id } })).toBe(0);
    await page.goto("/bienvenida");
    await expect(page).toHaveURL("/configuracion?seccion=aprendizaje");
  } finally { await db.user.deleteMany({ where: { email } }); }
});

test("los estados antiguos de bienvenida conservan compatibilidad sin otorgar progreso", async ({ page }) => {
  const email = `bienvenida-antigua-${randomUUID()}@example.test`;
  try {
    const response = await postAuth(page.request, "/api/auth/sign-up/email", { email, name: "Bienvenida antigua temporal", password });
    expect(response.ok(), await response.text()).toBe(true);
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    // Estados históricos simulados solo en esta cuenta temporal, sin migraciones.
    for (const step of [1, 2, 3, 4]) {
      await db.user.update({ where: { id: user.id }, data: { onboardingStep: step } });
      await page.goto(`/bienvenida?paso=${step}`);
      await expect(page.getByRole("heading", { name: "Aprende a tu manera", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Probar el diagnóstico", exact: true })).toHaveCount(0);
    }
    await db.learningProfile.create({ data: { userId: user.id, language: "python", declaredLevel: "INTERMEDIATE" } });
    await page.goto("/bienvenida?paso=3");
    await expect(page.getByRole("heading", { name: "Encuentra un punto de partida", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Probar el diagnóstico", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Continuar sin diagnóstico", exact: true }).click();
    await expect(page).toHaveURL("/rutas/pensar-en-soluciones?lenguaje=python");
    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).onboardingStep).toBe(0);
    expect(await db.diagnostic.count({ where: { userId: user.id } })).toBe(0);
    expect(await db.progress.count({ where: { userId: user.id } })).toBe(0);
  } finally { await db.user.deleteMany({ where: { email } }); }
});
