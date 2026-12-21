// Requiere app en desarrollo con sincronización. Solo se comparte la carpeta de la página temporal.
import { mkdir, writeFile, unlink, rmdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { composeArgs, dockerCommand } from "../../scripts/docker-command.mjs";

function docker(args, capture = false) {
  const [command, parameters] = dockerCommand(args);
  const result = spawnSync(command, parameters, { encoding: "utf8", stdio: capture ? "pipe" : "inherit" });
  if (result.status !== 0) throw new Error(result.stderr || result.error?.message || "Falló la comprobación en Docker.");
  return result.stdout?.trim();
}

async function developmentApp() {
  const deadline = Date.now() + 120000;
  do {
    const id = docker(composeArgs(["ps", "-q", "app"], true), true);
    if (id && docker(["inspect", "--format", '{{index .Config.Labels "itera.mode"}} {{.State.Health.Status}}', id], true) === "development healthy") {
      return id;
    }
    await delay(1500);
  } while (Date.now() < deadline);
  throw new Error("Inicia el modo de desarrollo según docs/docker-development.md.");
}

if (process.argv[2] !== "--browser") {
  const id = await developmentApp();
  docker(["build", "-f", "docker/Dockerfile", "--target", "browser", "-t", "itera-local:browser", "."]);
  const slug = `docker-dev-check-${Date.now()}`;
  const directory = `src/app/${slug}`;
  await mkdir(directory);
  try {
    docker(["run", "--rm", "--init", "--network", `container:${id}`, "--mount", `type=bind,source=./${directory},target=/probe`,
      "itera-local:browser", "node", "tests/integration/docker-development.integration.mjs", "--browser", slug]);
  } finally {
    await unlink(`${directory}/page.tsx`).catch(error => { if (error.code !== "ENOENT") throw error; });
    await rmdir(directory);
  }
  process.exit(0);
}

const { chromium, expect } = await import("@playwright/test");
const slug = process.argv[3];
const file = "/probe/page.tsx";
const source = text => `export default function Probe() { return <h1>${text}</h1>; }\n`;
async function status(url) {
  try { return (await fetch(url, { signal: AbortSignal.timeout(10000) })).status; }
  catch { return 0; }
}
let browser;
try {
  await writeFile(file, source("Primera versión de desarrollo"));
  const url = `http://127.0.0.1:3000/${slug}`;
  await expect.poll(() => status(url), { timeout: 60000 }).toBe(200);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Primera versión de desarrollo" })).toBeVisible();
  await writeFile(file, source("Cambio visible sin reconstruir"));
  // No hay page.reload ni navegación después de editar el archivo de Windows.
  await expect(page.getByRole("heading", { name: "Cambio visible sin reconstruir" })).toBeVisible({ timeout: 60000 });
  await writeFile(file, source("Primera versión de desarrollo"));
  await expect(page.getByRole("heading", { name: "Primera versión de desarrollo" })).toBeVisible({ timeout: 60000 });
  console.log("Alta, edición y restauración visibles en el navegador sin recarga manual ni reconstrucción: aprobadas.");
} finally {
  await browser?.close();
  await unlink(file);
}
await expect.poll(() => status(`http://127.0.0.1:3000/${slug}`), { timeout: 60000 }).toBe(404);
console.log("Borrado del archivo sincronizado: ruta temporal retirada.");
