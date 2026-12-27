import { expect, type Page } from "@playwright/test";

// Elegir el catálogo explícitamente evita que un ejercicio ausente pase inadvertido
// y que se mezclen los tiempos de instalaciones distintas.
export const legacyWorkspace = process.env.ITERA_E2E_LEGACY === "1";
export const conceptsTitle = legacyWorkspace ? "Antes de empezar" : "¿Qué necesito saber?";
export const functionSlug = legacyWorkspace ? "logica-dos-parametros" : "python-logica-b01-1";
export const functionUrl = `/ejercicios/${functionSlug}?lenguaje=python`;
export const functionTitle = legacyWorkspace ? "Suma dos valores de un diccionario" : "¿Cuántas plazas puede ofrecer la sala?";
export const functionPath = legacyWorkspace ? "desde-cero" : "primeros-pasos";
export const functionNext = legacyWorkspace ? "logica-imprimir-devolver" : "python-logica-b01-2";
export const functionCode = legacyWorkspace
  ? "def solve(data):\n    return data['a'] + data['b']\n"
  : "def solve(data):\n    return 12 - data\n";
export const firstSlug = legacyWorkspace ? "logica-dos-parametros" : "python-logica-a01-1";

export async function openLearningHelp(page: Page) {
  await expect(page.getByRole("region", { name: "Guía de aprendizaje" })).toBeVisible();
  const review = page.getByRole("button", { name: /^(Antes de empezar|¿Qué necesito saber\?)$/ });
  if (await review.count() && await review.getAttribute("aria-expanded") !== "true") await review.click();
  const theory = page.getByRole("button", { name: "Teoría y objetivos", exact: true });
  if (await theory.count() && await theory.getAttribute("aria-expanded") !== "true") await theory.click();
}

// La preferencia persiste al cambiar de ejercicio y recargar. No asumir que
// cada navegación vuelve a Monaco ni alternar a ciegas el estado del editor.
export async function openSimpleEditor(page: Page) {
  const toggle = page.getByRole("button", { name: /^(Editor sencillo|Usar editor avanzado)$/ });
  await expect(toggle).toBeVisible();
  if (await toggle.innerText() === "Editor sencillo") await toggle.click();
  await expect(toggle).toHaveText("Usar editor avanzado");
}
