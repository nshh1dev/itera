import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dockerCommand } from "./docker-command.mjs";
import { integrations, pistonFor, realPiston, suites } from "./browser-suites.mjs";

const [suite = "docker", ...filters] = process.argv.slice(2);
const real = pistonFor(suite) === realPiston;
const integration = Object.hasOwn(integrations, suite);
const legacy = (suite === "profiles" || Object.hasOwn(suites, suite)) && process.env.ITERA_E2E_LEGACY === "1";
if (integration && filters.length) throw new Error("Las integraciones de base temporal no admiten filtros de navegador.");
if (suite === "profiles" && process.env.ITERA_DEV_USERS !== "1") throw new Error("Los perfiles de prueba requieren ITERA_DEV_USERS=1.");
const listing = filters.includes("--list");
if (filters.some(arg => /^(-c|--(config|output)(=|$))/.test(arg))) {
  throw new Error("El lanzador gestiona la configuración y la carpeta de resultados de Playwright.");
}

let active;
let interrupted = 0;
let closing = false;
function interrupt(code) {
  if (interrupted) return;
  interrupted = code;
  if (!closing) active?.kill();
}
process.on("SIGINT", () => interrupt(130));
process.on("SIGTERM", () => interrupt(143));

function run([command, args]) {
  return new Promise(resolve => {
    active = spawn(command, args, { stdio: "inherit" });
    active.on("error", error => console.error(error.message));
    active.on("close", code => { active = undefined; resolve(code ?? 1); });
  });
}

async function main() {
  // Enumerar sigue siendo una operación de desarrollo sin servidor ni navegador.
  if (listing && suite !== "prepare") {
    return run([process.execPath, ["node_modules/@playwright/test/cli.js", "test", "-c", suites[suite],
      "--list", ...filters.filter(arg => arg !== "--list")]]);
  }
  if (legacy && !existsSync(".local/fixtures/python-224.json")) {
    throw new Error("Faltan las 224 fichas históricas en .local/fixtures/python-224.json. Consulta docs/verification.md.");
  }
  if (legacy && suite === "logic" && process.env.ITERA_E2E_TRANSITION !== "1") {
    throw new Error("L7 requiere autorización explícita e ITERA_E2E_TRANSITION=1.");
  }
  const id = randomBytes(8).toString("hex");
  const directory = `test-results/${id}`;
  const file = `.local/itera-e2e-${id}.env`;
  const options = {
    filters, legacy, transition: legacy && suite === "logic" && process.env.ITERA_E2E_TRANSITION === "1",
    profiles: (suite === "profiles" || suite === "simulated") && process.env.ITERA_DEV_USERS === "1",
    production: process.env.ITERA_E2E_PRODUCTION === "1" ||
      (process.env.ITERA_E2E_PRODUCTION !== "0" && ["docker", "baseline"].includes(suite)),
    label: process.env.ITERA_PERF_LABEL, runs: process.env.ITERA_PERF_RUNS,
  };
  mkdirSync(".local", { recursive: true });
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  console.log(`Proyecto itera-e2e-${id}. Resultados privados: ${directory}`);
  const variables = {
    ITERA_TEST_ID: id, ITERA_TEST_SUITE: suite, ITERA_TEST_PISTON: pistonFor(suite),
    ITERA_TEST_TARGET: integration ? "prepared" : "browser",
    ITERA_TEST_PASSWORD: randomBytes(24).toString("hex"),
    ITERA_TEST_SECRET: randomBytes(48).toString("hex"),
    ITERA_TEST_ARGS: Buffer.from(JSON.stringify(options)).toString("base64"),
  };
  // --env-file también funciona al cruzar WSL sin exportar secretos a la línea de comandos.
  for (const key of Object.keys(variables)) delete process.env[key];
  writeFileSync(file, Object.entries(variables).map(([key, value]) => `${key}=${value}\n`).join(""), { flag: "wx", mode: 0o600 });
  const compose = (...args) => run(dockerCommand([
    "compose", "-p", `itera-e2e-${id}`, "--project-directory", ".", "--env-file", file,
    "-f", "docker/compose.yaml", "-f", "docker/compose.test.yaml",
    ...(suite === "baseline" ? ["-f", "docker/compose.baseline.yaml"] : []),
    ...(legacy ? ["-f", "docker/compose.legacy.yaml"] : []),
    ...(real ? ["--profile", "real"] : []), ...args,
  ]));
  let started = false;
  let status = 1;
  try {
    if (suite === "prepare") {
      status = await run(dockerCommand(["volume", "create", "itera-e2e-python"]));
      if (status || interrupted) return interrupted || status;
    }
    status = await compose("build", "browser");
    if (status || interrupted) return interrupted || status;
    started = true;
    status = await compose("up", "--no-build", "--exit-code-from", "browser", "--no-attach", "test-db",
      ...(real ? ["--no-attach", "piston"] : []), "browser", ...(real ? ["piston"] : []));
  } finally {
    try {
      if (started) {
        closing = true;
        const closed = await compose("down", "--timeout", "10");
        if (closed) {
          console.error(`Revisa el cierre del proyecto itera-e2e-${id}.`);
          status ||= closed;
        }
      }
    } finally { unlinkSync(file); }
  }
  return interrupted || status;
}

process.exitCode = await main();
