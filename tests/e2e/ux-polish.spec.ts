import "dotenv/config";
import { mkdir, readdir, readFile, unlink } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { legacyWorkspace } from "../support/workspace";
import { languages } from "../../src/lib/types";
import { exerciseHref } from "../../src/lib/learning-paths";
import { postAuth } from "./auth-request";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const email = `pulido-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
const step = legacyWorkspace ? "logica-dos-parametros" : "python-logica-a01-2";
const nextStep = legacyWorkspace ? "logica-imprimir-devolver" : "python-logica-a01-3";
const stepTitle = legacyWorkspace ? "Suma dos valores de un diccionario" : "Primero abre la puerta";
const integration = legacyWorkspace ? "logica-merienda" : "python-logica-a06-6";
const password = "Itera-pulido-local-12345";
const mailFiles = new Set<string>();
test.afterAll(async () => {
  await db.user.deleteMany({ where: { email: { in: [email, `modulo-${email}`] } } });
  for (const file of mailFiles) await unlink(`.local/mail/${file}`);
  await db.$disconnect();
});

for (const language of languages) test(`volver y siguiente conservan ruta o práctica libre al entrar con ${language}`, async ({ page }) => {
  await page.goto(exerciseHref(step, language, "desde-cero"));
  await expect(page.getByRole("link", { name: "Volver a la ruta", exact: true })).toHaveAttribute("href", "/rutas/desde-cero?lenguaje=python");
  await expect(page.getByRole("link", { name: "Ejercicio siguiente", exact: true })).toHaveAttribute("href", exerciseHref(nextStep, "python", "desde-cero"));
  await page.getByRole("link", { name: "Ejercicio siguiente", exact: true }).click();
  await expect(page).toHaveURL(exerciseHref(nextStep, "python", "desde-cero"));
  await page.goto(exerciseHref(step, language));
  await expect(page.getByRole("link", { name: "Volver a ejercicios", exact: true })).toHaveAttribute("href", "/ejercicios?lenguaje=python");
  const next = page.getByRole("link", { name: "Ejercicio siguiente", exact: true });
  await expect(next).toHaveAttribute("href", /lenguaje=python$/);
  await next.click();
  await expect(page.getByRole("link", { name: "Volver a ejercicios", exact: true })).toBeVisible();
  expect(new URL(page.url()).searchParams.has("ruta")).toBe(false);
});

test("el estado sin sesión explica el progreso y permite entrar sin promesas de nube", async ({ page }) => {
  await page.goto("/progreso");
  await expect(page.getByRole("heading", { name: "Entra para ver tu progreso" })).toBeVisible();
  await expect(page.getByText(/los borradores solo se guardan en este navegador/)).toBeVisible();
  await page.getByRole("link", { name: "Iniciar sesión", exact: true }).click();
  await expect(page).toHaveURL(/iniciar-sesion\?volver=%2Fprogreso/);
  await expect(page.getByRole("link", { name: "Volver a explorar", exact: true })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Explorar sin cuenta", exact: true })).toHaveCount(0);
});

test("la recuperación y el inicio de sesión devuelven al ejercicio y lenguaje originales", async ({ page }) => {
  const signup = await postAuth(page.request, "/api/auth/sign-up/email", { name: "Prueba de pulido", email, password });
  expect(signup.ok(), await signup.text()).toBe(true);
  await page.context().clearCookies();
  const target = exerciseHref(step, "python", "desde-cero");
  await page.goto(target);
  await page.getByRole("button", { name: "Comprobar solución", exact: true }).click();
  await expect(page.getByRole("link", { name: "Volver al ejercicio", exact: true })).toHaveAttribute("href", target);
  await page.getByRole("link", { name: "¿La olvidaste?", exact: true }).click();
  await expect(page).toHaveURL(/recuperar-cuenta\?volver=/);
  await expect(page.getByText(/Itera no envía el enlace por correo/)).toBeVisible();
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByRole("button", { name: "Crear enlace", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Solicitud recibida.");
  await expect(page.getByRole("link", { name: "Volver a iniciar sesión", exact: true })).toHaveCount(1);
  let resetUrl = "";
  await expect.poll(async () => {
    for (const file of await readdir(".local/mail")) {
      if (!file.endsWith(".txt")) continue;
      const text = await readFile(`.local/mail/${file}`, "utf8");
      if (!text.includes(`Para: ${email}\n`)) continue;
      mailFiles.add(file);
      resetUrl = text.match(/http:\/\/[^\s]+/)?.[0] ?? "";
    }
    return resetUrl;
  }).not.toBe("");
  await page.goto(resetUrl);
  expect(new URL(page.url()).searchParams.get("volver")).toBe(target);
  await page.getByLabel("Contraseña", { exact: true }).fill(`${password}-nueva`);
  await page.getByRole("button", { name: "Guardar contraseña", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Tu contraseña fue actualizada.");
  await page.getByRole("link", { name: "Volver a iniciar sesión", exact: true }).click();
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña", { exact: true }).fill(`${password}-nueva`);
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  await expect(page).toHaveURL(target);
});

test("el módulo activo retoma el borrador y los integradores no duplican filas", async ({ page }) => {
  test.setTimeout(120000);
  const draftEmail = `modulo-${email}`;
  const response = await postAuth(page.request, "/api/auth/sign-up/email", { name: "Prueba de módulo", email: draftEmail, password });
  expect(response.ok()).toBe(true);
  const user = await db.user.findUniqueOrThrow({ where: { email: draftEmail } });
  const variant = await db.exerciseVariant.findFirstOrThrow({ where: { language: "python", version: { published: true, exercise: { slug: step } } }, orderBy: { version: { number: "desc" } } });
  await db.draft.create({ data: { userId: user.id, variantId: variant.id, code: variant.starter } });
  await page.goto("/rutas/desde-cero?lenguaje=python");
  const active = page.locator(".route-module-active");
  await expect(active).toHaveCount(1);
  await expect(active.locator(".route-toggle").first()).toHaveAttribute("aria-expanded", "true");
  await expect(active.locator('a[aria-current="step"]')).toContainText(stepTitle);
  await expect(page.locator('.exercise-row[aria-current="step"]')).toHaveAttribute("href", exerciseHref(step, "python", "desde-cero"));
  for (const button of await page.locator(".route-module .route-toggle").all()) {
    if (await button.getAttribute("aria-expanded") === "false") await button.click();
  }
  await expect(page.locator(`.exercise-row[href*="${integration}?"]`)).toHaveCount(1);
  await page.goto("/progreso?lenguaje=python");
  await expect(page.getByRole("link", { name: `Retomar: ${stepTitle}`, exact: true })).toHaveAttribute("href", exerciseHref(step, "python"));
  await expect(page.locator(".activity-journal")).toContainText("sin intentos todavía");
  await mkdir(".local/screenshots/pulido", { recursive: true });
  for (const theme of ["light", "dark"] as const) for (const width of [390, 768, 1024, 1199, 1440]) {
    await page.evaluate(value => localStorage.setItem("theme", value), theme);
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    for (const [name, url] of [["progreso", "/progreso?lenguaje=python"], ["ruta", "/rutas/desde-cero?lenguaje=python"], ["editor", exerciseHref(step, "python", "desde-cero")], ["ejercicios", "/ejercicios?lenguaje=python"]]) {
      await page.goto(url);
      if (url.includes("/ejercicios/") && width >= 1200) await page.locator(".monaco-editor").first().waitFor({ state: "visible" });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `.local/screenshots/pulido/${name}-${theme}-${width}.png`, fullPage: true, animations: "disabled" });
    }
  }
});
