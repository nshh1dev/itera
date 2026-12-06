import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isLanguageAvailable, publicLanguage } from "../src/lib/types";

// Las reglas de AGENTS.md que se pueden comprobar se fijan aquí. Si una regla
// deja de ser cierta, falla esta suite antes de que un agente la incumpla.

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path: string) => readFileSync(join(root, path), "utf8");
const tracked = () => execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);

test("AGENTS.md se mantiene breve y sus enlaces existen", () => {
  const text = read("AGENTS.md");
  const lines = text.split(/\r?\n/).length;
  assert.ok(lines <= 90, `AGENTS.md tiene ${lines} líneas; el límite es 90`);
  assert.ok(Buffer.byteLength(text) <= 7000, `AGENTS.md pesa ${Buffer.byteLength(text)} bytes; el límite es 7000`);
  for (const match of text.matchAll(/\]\(([^)#]+\.md)(?:#[^)]*)?\)/g)) {
    const target = match[1];
    assert.ok(existsSync(resolve(root, target)), `Enlace roto en AGENTS.md: ${target}`);
  }
});

test("las instrucciones de agentes no se duplican en otros archivos", () => {
  const duplicated = tracked().filter(path => /(^|\/)(AGENTS\.md|CLAUDE\.md|GEMINI\.md|\.cursorrules|\.windsurfrules|\.clinerules)$/.test(path) || path.startsWith(".cursor/"));
  assert.deepEqual(duplicated, ["AGENTS.md"]);
});

test("los archivos generados y los secretos no se versionan", () => {
  const forbidden = tracked().filter(path =>
    (path === ".env" || (path.startsWith(".env.") && path !== ".env.example")) ||
    /^(?:\.next|\.local|src\/generated|public\/monaco|test-results)\//.test(path));
  assert.deepEqual(forbidden, []);
  const ignore = read(".gitignore");
  for (const pattern of [".env", ".next/", ".local/", "src/generated/", "public/monaco/", "test-results/"]) {
    assert.ok(ignore.includes(pattern), `.gitignore debe cubrir ${pattern}`);
  }
});

test("los comandos y las suites conservan sus contratos de verificación", () => {
  const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
  for (const name of ["lint", "typecheck", "test", "build", "test:e2e", "test:e2e:real", "test:runner"]) {
    assert.ok(pkg.scripts[name], `Falta el script ${name}`);
  }
  assert.equal(pkg.scripts.test, "tsx --test tests/*.test.ts");
  assert.ok(read("tests/playwright.config.ts").includes('PISTON_URL:"http://127.0.0.1:2001"'), "El doble HTTP de Piston debe usar 2001");
  assert.ok(read("tests/playwright.real.config.ts").includes("Piston real (puerto 2000)"), "La suite real debe usar Piston en 2000");
  assert.ok(read("tests/e2e/flows.spec.ts").includes('test.describe.configure({mode:"serial"})'), "flows.spec.ts debe seguir siendo serial");
  assert.ok(read("tests/e2e/browser-zoom.spec.ts").includes('channel: "chromium"'), "El zoom real exige Chromium completo");
  assert.ok(read("tests/runner-timing.integration.ts").includes("ITERA_RUNNER_TIMING"), "La medición real debe seguir siendo optativa");
});

test("la PR conserva las secciones exigidas y su comprobación en CI", () => {
  const template = read(".github/pull_request_template.md");
  for (const section of ["## Resumen", "## Verificación", "## Limitaciones"]) {
    assert.ok(template.includes(section), `Falta ${section} en la plantilla de PR`);
  }
  const workflow = read(".github/workflows/pr-body.yml");
  assert.ok(workflow.includes("types: [opened, synchronize, reopened, edited]"), "El contrato debe reevaluarse al editar el cuerpo");
  assert.ok(workflow.includes("grep -qxF"), "El contrato debe exigir encabezados exactos");
});

test("las acciones administrativas conservan autorización y registro seguro", () => {
  const admin = read("src/server/admin-actions.ts");
  assert.ok((admin.match(/await requireAdmin\(\)/g) ?? []).length >= 4, "Toda acción administrativa debe llamar a requireAdmin()");
  assert.ok((admin.match(/reportOperationalFailure\(/g) ?? []).length >= 3, "Los fallos operativos deben pasar por reportOperationalFailure");
});

test("la superficie pública solo habilita Python", () => {
  assert.equal(isLanguageAvailable("python"), true);
  assert.equal(isLanguageAvailable("javascript"), false);
  assert.equal(isLanguageAvailable("typescript"), false);
  assert.equal(publicLanguage("javascript"), "python");
  assert.equal(publicLanguage(null), "python");
});

test("lint prohíbe el cliente Prisma antiguo", () => {
  const config = read("eslint.config.mjs");
  assert.ok(config.includes("no-restricted-imports"), "Falta la regla no-restricted-imports");
  assert.ok(config.includes("@prisma/client"), "La regla debe mencionar @prisma/client");
});
