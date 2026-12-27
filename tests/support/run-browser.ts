import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { ensurePythonPaths, pythonDraft } from "../../prisma/python-install";
import { knownPythonReleases, pythonReleaseFingerprint } from "../../prisma/python-releases";
import { assertTestTarget, integrations, realPiston, requirePython, suites } from "../../scripts/browser-suites.mjs";

function run(...args: string[]) {
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

async function runtimes() {
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await fetch(`${realPiston}/api/v2/runtimes`, { signal: AbortSignal.timeout(3000) }).catch(() => null);
    if (response?.ok) return await response.json() as { language: string; version: string }[];
    await delay(500);
  }
  throw new Error("El Piston de pruebas no responde.");
}

async function checkEmptyDatabase() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });
  await client.connect();
  try {
    const { rows: [target] } = await client.query(`
      SELECT current_database() AS name, current_user AS role,
        EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public') AS occupied
    `);
    if (target.name !== `itera_e2e_${process.env.ITERA_TEST_ID}` || target.role !== "itera_test" || target.occupied) {
      throw new Error("Se requiere la base temporal vacía de esta ejecución. No se aplicaron migraciones.");
    }
  } finally { await client.end(); }
}

async function fixtures(legacy: boolean) {
  const sources: typeof logicSources = legacy
    ? JSON.parse(readFileSync("/fixtures/python-224.json", "utf8")) : logicSources;
  if (legacy && (sources.length !== 224 || !knownPythonReleases.has(pythonReleaseFingerprint(sources)))) {
    throw new Error("Las fuentes históricas no coinciden con una edición conocida de 224 actividades.");
  }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    // Datos de navegador en una base vacía. No ejecutar el instalador ni
    // publicar, copiar cuentas o modificar una edición ya instalada.
    await db.$transaction(async tx => {
      const catalog = [];
      for (const [index, entry] of sources.entries()) {
        const data = pythonDraft(entry, index);
        data.published = data.versions.create.published = true;
        catalog.push(await tx.exercise.create({ data, select: { id: true, slug: true } }));
      }
      await ensurePythonPaths(tx, catalog);
    }, { timeout: 120000 });
  } finally { await db.$disconnect(); }
}

assertTestTarget(process.env);
const suite = process.env.ITERA_TEST_SUITE!;
if (process.env.PISTON_URL === realPiston) {
  let installed = await runtimes();
  if (suite === "prepare") {
    run("scripts/piston.mjs");
    installed = await runtimes();
  }
  requirePython(installed);
}
if (suite !== "prepare") {
  const options = JSON.parse(Buffer.from(process.env.ITERA_TEST_ARGS!, "base64").toString());
  process.env.ITERA_E2E_LEGACY = options.legacy ? "1" : "0";
  process.env.ITERA_E2E_TRANSITION = options.transition ? "1" : "0";
  process.env.ITERA_E2E_PRODUCTION = options.production ? "1" : "0";
  if (options.label) process.env.ITERA_PERF_LABEL = options.label;
  if (options.runs) process.env.ITERA_PERF_RUNS = options.runs;
  await checkEmptyDatabase();
  run("node_modules/prisma/build/index.js", "migrate", "deploy");
  if (Object.hasOwn(integrations, suite)) {
    if (suite === "evolution") await fixtures(false);
    if (suite === "profiles") {
      if (!options.profiles) throw new Error("Los perfiles de prueba requieren ITERA_DEV_USERS=1.");
      await fixtures(options.legacy);
      process.env.ITERA_DEV_USERS = "1";
    }
    run("--conditions=react-server", "--import", "tsx", "--test", integrations[suite as keyof typeof integrations]);
    process.exit(0);
  }
  for (const name of ["performance", "screenshots"]) mkdirSync(`/results/${name}`, { recursive: true });
  await fixtures(options.legacy);
  if (options.profiles) {
    process.env.ITERA_DEV_USERS = "1";
    run("--import", "tsx", "scripts/dev-users.ts", "--apply");
  }
  if (options.production) run("node_modules/next/dist/bin/next", "build");
  const result = spawnSync(process.execPath, [
    "node_modules/@playwright/test/cli.js", "test", "-c", suites[suite as keyof typeof suites], ...options.filters,
  ], { stdio: "inherit" });
  if (existsSync("test-results")) {
    cpSync("test-results", "/results/playwright", {
      recursive: true,
      filter: path => !basename(path).startsWith(".playwright-artifacts-"),
    });
  }
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
