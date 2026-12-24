import { test, expect } from "@playwright/test";
import { pythonModuleCopy } from "../../src/lib/python-route-copy";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { functionCode, functionSlug, legacyWorkspace, openSimpleEditor } from "../support/workspace";

test("Python publicado ofrece sus puentes y los lenguajes próximos se muestran como tales", async ({ page }) => {
  const count = legacyWorkspace ? 32 : 55;
  const bridge = legacyWorkspace ? pythonModuleCopy["python-constantes"].title : "Una instrucción después de otra";
  for (const language of ["python", "javascript", "typescript"]) {
    await page.goto(`/rutas/desde-cero?lenguaje=${language}`);
    await expect(page.locator(".trail-count")).toHaveText(`0 / ${count} completados`);
    await expect(page.getByRole("button", { name: bridge })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Lenguaje de la ruta" })).toHaveCount(0);
    await expect(page.getByText(/Próximamente/)).toHaveCount(0);
  }
});

test("las rutas y el espacio Python presentan el orden anterior/siguiente correcto", async ({ page }) => {
  const [previous, current, next, title] = legacyWorkspace
    ? ["logica-parentesis", "python-constante", "logica-lee-nombre", "Calcula con una equivalencia constante"]
    : ["python-logica-a01-1", "python-logica-a01-2", "python-logica-a01-3", "Primero abre la puerta"];
  await page.goto(`/ejercicios/${current}?lenguaje=python&ruta=desde-cero`);
  await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ejercicio anterior" })).toHaveAttribute("href", `/ejercicios/${previous}?lenguaje=python&ruta=desde-cero`);
  await expect(page.getByRole("link", { name: "Ejercicio siguiente" })).toHaveAttribute("href", `/ejercicios/${next}?lenguaje=python&ruta=desde-cero`);
  await expect(page.getByText("Lenguaje del ejercicio: Python", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "JavaScript · ir a su ruta", exact: true })).toHaveCount(0);
  await page.goto(`/ejercicios/${current}?lenguaje=javascript&ruta=desde-cero`);
  await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await expect(page.getByText("Lenguaje del ejercicio: Python", { exact: true })).toBeVisible();
});

test("una actividad exclusiva reanuda borrador y ruta y solo el envío correcto concede progreso Python", async ({ page, baseURL }) => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const email = `python-recorrido-${Date.now()}@example.test`;
  try {
    const response = await page.request.post("/api/auth/sign-up/email", { headers: { origin: baseURL! }, data: { name: "Prueba Python", email, password: "Recorrido-Python-local-654321" } });
    expect(response.ok()).toBe(true);
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    const slug = legacyWorkspace ? "python-centinela" : functionSlug;
    const exercise = await db.exercise.findUniqueOrThrow({ where: { slug } });
    const code = legacyWorkspace ? "def solve(data):\n    salida = []\n    for n in data:\n        if n == 0:\n            break\n        salida.append(n)\n    return salida\n" : functionCode;
    await page.goto(`/ejercicios/${slug}?lenguaje=python&ruta=primeros-pasos`);
    await openSimpleEditor(page);
    await page.getByRole("textbox", { name: "Editor sencillo de Python", exact: true }).fill(code);
    await expect.poll(async () => (await db.draft.findFirst({ where: { userId: user.id, variant: { version: { exerciseId: exercise.id } } } }))?.code).toBe(code);
    await expect.poll(async () => (await db.practiceContext.findFirst({ where: { userId: user.id, exerciseId: exercise.id, language: "python" } }))?.pathSlug).toBe("primeros-pasos");
    await page.reload();
    await expect(page.getByRole("textbox", { name: "Editor sencillo de Python", exact: true })).toHaveValue(code);
    await page.getByRole("button", { name: "Ejecutar ejemplos", exact: true }).click();
    await expect(page.getByText(legacyWorkspace ? "2 / 2 pruebas" : "3 / 3 pruebas", { exact: false })).toBeVisible({ timeout: 40000 });
    expect(await db.progress.count({ where: { userId: user.id, exerciseId: exercise.id, firstPassedAt: { not: null } } })).toBe(0);
    await page.getByRole("button", { name: "Comprobar solución", exact: true }).click();
    await expect(page.getByText("Un paso más. Ejercicio resuelto.")).toBeVisible({ timeout: 40000 });
    const progress = await db.progress.findMany({ where: { userId: user.id, firstPassedAt: { not: null } } });
    expect(progress.map(entry => entry.language)).toEqual(["python"]);
    expect(progress[0].exerciseId).toBe(exercise.id);
  } finally {
    await db.user.deleteMany({ where: { email } });
    await db.$disconnect();
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  for (const width of [390, 1440]) {
    test(`los módulos Python se leen en ${colorScheme} a ${width}px sin desbordamiento`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/rutas/pensar-en-soluciones?lenguaje=python");
      const title = legacyWorkspace ? "Operaciones entre conjuntos" : "Separar responsabilidades";
      await expect(page.getByRole("button", { name: title }).first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("A");
      await page.screenshot({ path: `.local/screenshots/python-ruta-${colorScheme}-${width}.png` });
    });
  }
}
