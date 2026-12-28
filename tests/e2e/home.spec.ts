import { test, expect } from "@playwright/test";
import { legacyWorkspace } from "../support/workspace";

test("la raíz lleva a Inicio sin JavaScript y el logotipo de acceso vuelve al mismo Inicio", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    const response = await page.goto("/");
    expect(response?.request().redirectedFrom()?.url()).toBe(`${baseURL}/`);
    await expect(page).toHaveURL("/inicio");
    const title = page.getByRole("heading", { level: 1, name: "¿Qué quieres hacer hoy?" });
    await expect(title).toBeVisible();
    await expect(page.getByRole("link", { name: "Crea una cuenta local" })).toHaveAttribute("href", "/registro");
    await page.getByRole("link", { name: "Entrar", exact: true }).click();
    await expect(page).toHaveURL("/iniciar-sesion");
    await page.getByRole("link", { name: "Itera, inicio" }).click();
    await expect(page).toHaveURL("/inicio");
    await expect(title).toBeVisible();
  } finally { await page.close(); }
});

test("Inicio ofrece los dos modos y conserva el destino de las consultas privadas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/inicio");
  const routes = page.getByRole("article", { name: "Rutas" });
  const practice = page.getByRole("article", { name: "Modo infinito" });
  const journal = page.getByRole("navigation", { name: "Mi cuaderno" });
  await expect(routes.getByRole("link", { name: "Empezar" })).toHaveAttribute("href", /\/ejercicios\/[^?]+\?lenguaje=python&ruta=desde-cero$/);
  await expect(journal.getByRole("link")).toHaveText(["Historial", "Favoritos", "Apuntes"]);
  await expect(page.getByRole("navigation", { name: "Secciones" }).getByRole("link")).toHaveText(["Inicio", "Rutas", "Progreso"]);
  await expect(page.locator('a[href="/ejercicios"], a[href^="/ejercicios?"]')).toHaveCount(0);
  await expect(routes).toBeInViewport({ ratio: 1 });
  await expect(practice).toBeInViewport({ ratio: 1 });
  await routes.hover();
  await expect(routes).toHaveCSS("transform", "none");
  if (legacyWorkspace) {
    await expect(practice).toContainText("Esta edición no tiene banco");
    await expect(practice.getByRole("link")).toHaveCount(0);
  } else {
    await expect(practice.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/iniciar-sesion?volver=%2Fentrenamiento%3Fsortear%3D1");
    await expect(page.getByText(/Localizar la instrucción que produce un mensaje equivocado/)).toBeVisible();
  }
  await expect(journal.getByRole("link", { name: "Historial" })).toHaveAttribute("href", "/iniciar-sesion?volver=%2Fprogreso%3Flenguaje%3Dpython%23history-title");
  await expect(journal.getByRole("link", { name: "Apuntes" })).toHaveAttribute("href", "/iniciar-sesion?volver=%2Fprogreso%3Flenguaje%3Dpython%26apuntes%3D1%23apuntes");
  await page.mouse.move(0, 0);
  await page.screenshot({ path: ".local/screenshots/inicio-1280.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  const nav = page.getByRole("navigation", { name: "Navegación principal" });
  const cover = await practice.boundingBox();
  expect(cover!.y + cover!.height).toBeLessThan((await nav.boundingBox())!.y);
  await page.screenshot({ path: ".local/screenshots/inicio-390.png" });
  await page.setViewportSize({ width: 320, height: 700 });
  const favorites = journal.getByRole("link", { name: "Favoritos" });
  await favorites.focus();
  await expect(favorites).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/iniciar-sesion\?volver=%2Fprogreso%2Fentrenamiento%3Fvista%3Dfavoritos$/);
});

test("tocar la ilustración abre la misma acción que el texto de cada tarjeta", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    for (const mode of legacyWorkspace ? ["Rutas"] : ["Rutas", "Modo infinito"]) {
      await page.goto("/inicio");
      const cover = page.getByRole("article", { name: mode });
      const href = await cover.getByRole("link").getAttribute("href");
      expect(href).toBeTruthy();
      await cover.tap({ position: { x: 100, y: 40 } });
      await expect(page).toHaveURL(href!);
    }
  } finally { await page.close(); }
});

test("los sonidos responden al teclado y respetan el silencio tras recargar", async ({ page }) => {
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      const html = document.documentElement;
      html.dataset.tones = String(Number(html.dataset.tones ?? 0) + 1);
      start.call(this, when);
    };
  });
  const tones = () => page.evaluate(() => Number(document.documentElement.dataset.tones ?? 0));
  await page.goto("/inicio");
  const theme = page.getByRole("button", { name: "Cambiar tema claro u oscuro" });
  const mute = page.getByRole("button", { name: "Silenciar sonidos" });
  await theme.focus();
  expect(await tones()).toBe(0);
  await theme.press("Enter");
  await expect(page.locator("html")).toHaveClass(/dark/);
  expect(await tones()).toBeGreaterThan(0);
  await mute.press("Enter");
  const unmute = page.getByRole("button", { name: "Activar sonidos" });
  await expect(unmute).toBeFocused();
  await page.reload();
  await expect(unmute).toBeVisible();
  await theme.press("Enter");
  await page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: "Rutas", exact: true }).press("Enter");
  await expect(page).toHaveURL(/\/rutas$/);
  expect(await tones()).toBe(0);
  await unmute.press("Enter");
  const enabled = await tones();
  expect(enabled).toBeGreaterThan(0);
  await page.getByRole("link", { name: "Itera, inicio" }).press("Enter");
  await expect(page).toHaveURL(/\/inicio$/);
  expect(await tones()).toBeGreaterThan(enabled);
});
