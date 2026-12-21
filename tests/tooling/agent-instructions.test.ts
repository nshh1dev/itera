import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { globSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { isLanguageAvailable, publicLanguage } from "../../src/lib/types";
import simulated from "../playwright.config";
import real from "../playwright.real.config";

// Las reglas de AGENTS.md que se pueden comprobar se fijan aquí. Si una regla
// deja de ser cierta, falla esta suite antes de que un agente la incumpla.

const root = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readFileSync(join(root, path), "utf8");
const tracked = () => execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);

test("AGENTS.md se mantiene breve", () => {
  const text = read("AGENTS.md");
  const lines = text.split(/\r?\n/).length;
  assert.ok(lines <= 90, `AGENTS.md tiene ${lines} líneas; el límite es 90`);
  assert.ok(Buffer.byteLength(text) <= 7000, `AGENTS.md pesa ${Buffer.byteLength(text)} bytes; el límite es 7000`);
});

test("las instrucciones de agentes no se duplican en otros archivos", () => {
  const duplicated = tracked().filter(path => /(^|\/)(AGENTS\.md|CLAUDE\.md|GEMINI\.md|\.cursorrules|\.windsurfrules|\.clinerules)$/.test(path) || path.startsWith(".cursor/"));
  assert.deepEqual(duplicated, ["AGENTS.md"]);
});

test("los archivos generados y los secretos no se versionan", () => {
  const forbidden = tracked().filter(path =>
    path === "next-env.d.ts" || path === ".env" || (path.startsWith(".env.") && path !== ".env.example") ||
    /^(?:\.next|\.local|src\/generated|public\/monaco|test-results)\//.test(path));
  assert.deepEqual(forbidden, []);
  const generated = [
    ".env", ".env.local", "next-env.d.ts", ".next/types/routes.d.ts", ".local/docker.env",
    "src/generated/prisma/client.ts", "public/monaco/vs/loader.js", "test-results/.last-run.json",
  ];
  const ignored = execFileSync("git", ["check-ignore", "--no-index", "--", ...generated, ".env.example"], {
    cwd: root, encoding: "utf8",
  });
  assert.deepEqual(ignored.trim().split(/\r?\n/), generated, "Git debe ignorar los generados y permitir .env.example");
});

test("npm test descubre todas las pruebas locales y deja fuera las suites con servicios", () => {
  const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
  for (const name of ["lint", "typecheck", "test", "build", "check", "check:quick", "check:docs", "test:acceptance", "test:workspace", "test:performance", "test:e2e", "test:e2e:real", "test:runner"]) {
    assert.ok(pkg.scripts[name], `Falta el script ${name}`);
  }
  // Las comillas evitan que el shell expanda ** como un solo nivel en Linux.
  const pattern = /^tsx\s+--test\s+"([^"\s]+)"$/.exec(pkg.scripts.test)?.[1];
  assert.ok(pattern, "El patrón de tsx --test debe ir entre comillas");
  const expected = readdirSync(join(root, "tests"), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith(".test.ts"))
    .map(entry => relative(root, join(entry.parentPath, entry.name))).sort();
  assert.ok(expected.length > 0);
  assert.deepEqual(globSync(pattern, { cwd: root }).sort(), expected);
});

test("Playwright separa el doble HTTP del ejecutor real configurado en el entorno", () => {
  assert.ok(simulated.webServer && !Array.isArray(simulated.webServer));
  assert.ok(real.webServer && !Array.isArray(real.webServer));
  assert.equal(simulated.webServer.env?.PISTON_URL, "http://127.0.0.1:2001");
  assert.equal(real.webServer.env?.PISTON_URL, undefined, "La suite real debe heredar PISTON_URL");
  assert.equal(parseEnv(read(".env.example")).PISTON_URL, "http://127.0.0.1:2000");
});

test("los recorridos con estado, el zoom y la medición conservan sus requisitos", () => {
  assert.match(read("tests/e2e/flows.spec.ts"), /test\.describe\.configure\(\s*\{\s*mode:\s*["']serial["']/);
  assert.match(read("tests/e2e/browser-zoom.spec.ts"), /channel:\s*["']chromium["']/);
  assert.match(read("tests/integration/runner-timing.integration.ts"), /process\.env\.ITERA_RUNNER_TIMING\s*===\s*["']1["']/);
});

test("la PR conserva las secciones exigidas y su comprobación en CI", () => {
  const template = read(".github/pull_request_template.md").split(/\r?\n/);
  for (const section of ["## Resumen", "## Verificación", "## Limitaciones"]) {
    assert.ok(template.includes(section), `Falta ${section} en la plantilla de PR`);
  }
  const workflow = read(".github/workflows/pr-body.yml");
  const events = /types:\s*\[([^\]]+)\]/.exec(workflow)?.[1].split(",").map(event => event.trim());
  for (const event of ["opened", "synchronize", "reopened", "edited"]) {
    assert.ok(events?.includes(event), `El contrato debe comprobarse en ${event}`);
  }
  assert.ok(workflow.includes("grep -qxF"), "El contrato debe exigir encabezados exactos");
});

test("las acciones editoriales conservan el registro de fallos operativos", () => {
  const admin = read("src/server/admin-actions.ts");
  for (const phase of ["save", "publish", "prepare"]) {
    assert.match(admin, new RegExp(`reportOperationalFailure\\(\\s*["']editorial\\.${phase}["']`));
  }
});

test("la superficie pública solo habilita Python", () => {
  assert.equal(isLanguageAvailable("python"), true);
  assert.equal(isLanguageAvailable("javascript"), false);
  assert.equal(isLanguageAvailable("typescript"), false);
  assert.equal(publicLanguage("javascript"), "python");
  assert.equal(publicLanguage(null), "python");
});
