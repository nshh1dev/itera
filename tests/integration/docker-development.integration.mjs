// Ejecutar en el mismo sistema que el editor. Chromium solo observa: una escritura
// desde un contenedor no prueba que Watch reciba los eventos de Windows.
import { mkdir, writeFile, unlink, rmdir } from "node:fs/promises";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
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
  throw new Error("Inicia el modo de desarrollo según «Desarrollo con recarga» en docs/docker.md.");
}

const original = "Primera versión de desarrollo";
const versions = [original, "Cambio visible sin reconstruir", original];
const source = text => `export default function Probe() { return <h1>${text}</h1>; }\n`;
const visible = index => `Visible en Chromium: ${index + 1}`;

// Solo pasar al siguiente guardado cuando Chromium haya visto el anterior.
async function editOnHost(output, file) {
  let step = 0;
  for await (const line of createInterface({ input: output })) {
    console.log(line);
    if (step === versions.length || line !== visible(step)) continue;
    step++;
    if (step < versions.length) await writeFile(file, source(versions[step]));
    else await unlink(file);
  }
  return step;
}

if (process.argv[2] !== "--browser") {
  const id = await developmentApp();
  const started = () => docker(["inspect", "--format", "{{.State.StartedAt}}", id], true);
  docker(["build", "-f", "docker/Dockerfile", "--target", "browser", "-t", "itera-local:browser", "."]);
  const before = started();
  const slug = `docker-dev-check-${Date.now()}`;
  const directory = `src/app/${slug}`;
  const file = `${directory}/page.tsx`;
  await mkdir(directory);
  try {
    console.log(`Escrituras desde el host (${process.platform}): ${file}`);
    await writeFile(file, source(original), { flag: "wx" });
    const [command, args] = dockerCommand(["run", "--rm", "--init", "--network", `container:${id}`,
      "itera-local:browser", "node", "tests/integration/docker-development.integration.mjs", "--browser", slug]);
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "inherit"] });
    const [[code], step] = await Promise.all([once(child, "close"), editOnHost(child.stdout, file)]);
    if (code !== 0 || step !== versions.length) {
      throw new Error(`Falló la comprobación desde ${process.platform}. Consulta «Sincronizar cambios» en docs/docker.md.`);
    }
    if (started() !== before) throw new Error("La aplicación se reinició durante la prueba.");
    console.log("Alta, edición, restauración y borrado sin recarga manual ni reconstrucción: aprobados.");
  } finally {
    await unlink(file).catch(error => { if (error.code !== "ENOENT") throw error; });
    await rmdir(directory);
  }
  process.exit(0);
}

const { chromium, expect } = await import("@playwright/test");
const url = `http://127.0.0.1:3000/${process.argv[3]}`;
async function status() {
  try { return (await fetch(url, { signal: AbortSignal.timeout(10000) })).status; }
  catch { return 0; }
}
let browser;
try {
  await expect.poll(status, { timeout: 60000, message: "La ruta creada en el host no llegó a Next.js" }).toBe(200);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(url);
  for (const [index, name] of versions.entries()) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible({ timeout: 60000 });
    console.log(visible(index));
  }
} finally {
  await browser?.close();
}
await expect.poll(status, { timeout: 60000 }).toBe(404);
console.log("Borrado del archivo sincronizado: ruta temporal retirada.");
