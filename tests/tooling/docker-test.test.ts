import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { assertTestTarget, pistonFor, requirePython } from "../../scripts/browser-suites.mjs";

test("los filtros no pueden sustituir la configuración ni la carpeta de resultados", () => {
  for (const arg of ["-c", "-cotro.ts", "--config=otro.ts", "--output"]) {
    const result = spawnSync(process.execPath, ["scripts/docker-test.mjs", "real", "--list", arg], { encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /El lanzador gestiona/);
  }
});

test("la suite real falla si Piston está vacío o no ofrece el Python requerido", () => {
  assert.throws(() => requirePython([]), /Falta Python/);
  assert.throws(() => requirePython([{ language: "python", version: "3.9.0" }]), /Falta Python/);
  requirePython([{ language: "python", version: "3.12.0" }]);
});

test("rechaza el destino habitual, parámetros de conexión y cruces entre el doble y Piston", () => {
  const id = "0123456789abcdef";
  const env = {
    ITERA_TEST_ID: id, ITERA_TEST_SUITE: "simulated", ITERA_CONTAINER: "1",
    DATABASE_URL: `postgresql://itera_test:${"a".repeat(48)}@test-db:5432/itera_e2e_${id}`,
    PISTON_URL: pistonFor("simulated"), BETTER_AUTH_URL: "http://127.0.0.1:3000",
  };
  assertTestTarget(env);
  for (const DATABASE_URL of [
    env.DATABASE_URL.replace("test-db", "database"), env.DATABASE_URL.replace(`itera_e2e_${id}`, "itera"),
    env.DATABASE_URL + "?host=database", env.DATABASE_URL.replace(id, "a".repeat(16)),
    "postgresql://itera@127.0.0.1:55434/itera",
  ]) assert.throws(() => assertTestTarget({ ...env, DATABASE_URL }), /Destino/);
  assert.throws(() => assertTestTarget({ ...env, PISTON_URL: pistonFor("docker") }), /Destino/);
  assert.throws(() => assertTestTarget({ ...env, ITERA_TEST_SUITE: "real" }), /Destino/);
  assert.throws(() => assertTestTarget({ ...env, ITERA_CONTAINER: "" }), /Destino/);
});

test("el proyecto de navegador separa base, paquetes, correo y puertos", () => {
  const yaml = readFileSync("docker/compose.test.yaml", "utf8");
  assert.match(yaml, /profiles: \[real\][\s\S]+ports: !reset \[\]/);
  assert.match(yaml, /tmpfs:\s+- \/var\/lib\/postgresql:/);
  assert.match(yaml, /name: itera-e2e-python/);
  assert.doesNotMatch(yaml, /docker\.sock|local-mail|database-data|docker\.env|55434|127\.0\.0\.1:\d+:/);
  assert.doesNotMatch(readFileSync("tests/docker/http-security.spec.ts", "utf8"), /child_process|dockerCommand/);
});

function launch(suite: string, exit: number, close: number, interrupt = false) {
  const cwd = mkdtempSync(join(tmpdir(), "itera-browser-"));
  try {
    for (const file of ["docker-test.mjs", "browser-suites.mjs"]) {
      writeFileSync(join(cwd, file), readFileSync(new URL(`../../scripts/${file}`, import.meta.url)));
    }
    writeFileSync(join(cwd, "docker-command.mjs"), `
      export function dockerCommand(args) {
        if (${interrupt} && args.includes("up")) setImmediate(() => process.emit("SIGINT"));
        return [process.execPath, ["fake.mjs", ...args]];
      }`);
    writeFileSync(join(cwd, "fake.mjs"), `
      import { appendFileSync, readFileSync } from "node:fs";
      import { parseEnv } from "node:util";
      const args = process.argv.slice(2);
      const env = parseEnv(readFileSync(args[args.indexOf("--env-file")+1], "utf8"));
      const options = JSON.parse(Buffer.from(env.ITERA_TEST_ARGS, "base64"));
      appendFileSync("calls", JSON.stringify({args, filters: options.filters, url: env.ITERA_TEST_PISTON})+"\\n");
      process.exitCode = args.includes("up") ? ${exit} : args.includes("down") ? ${close} : 0;
    `);
    const filters = ["tests/real/projects.spec.ts", "--grep", "Monaco |móvil", "--repeat-each=2"];
    const result = spawnSync(process.execPath, ["docker-test.mjs", suite, ...filters], {
      cwd, env: { ...process.env, ITERA_E2E_LEGACY: "0" }, encoding: "utf8",
    });
    assert.equal(result.status, interrupt ? 130 : exit || close, result.stderr);
    const calls = readFileSync(join(cwd, "calls"), "utf8").trim().split("\n").map(line => JSON.parse(line));
    const actions = interrupt && calls.length === 2 ? ["build", "down"] : ["build", "up", "down"];
    assert.equal(calls.length, actions.length);
    const project = calls[0].args[2];
    assert.match(project, /^itera-e2e-[a-f0-9]{16}$/);
    for (const [index, action] of actions.entries()) {
      const call = calls[index];
      assert.ok(call.args.includes(action));
      assert.equal(call.args[2], project);
      assert.ok(!call.args.includes("docker/compose.app.yaml"));
      assert.equal(call.args.includes("docker/compose.baseline.yaml"), suite === "baseline");
      assert.equal(call.args.includes("--profile"), suite !== "simulated");
      assert.equal(call.url, pistonFor(suite));
      assert.deepEqual(call.filters, filters);
    }
    if (!interrupt) assert.equal(calls[1].args.includes("piston"), suite !== "simulated");
    assert.deepEqual(readdirSync(join(cwd, ".local")), []);
    return project;
  } finally { rmSync(cwd, { recursive: true, force: true }); }
}

test("el lanzador conserva filtros y códigos, cierra tras fallos y usa otro proyecto al repetir", () => {
  assert.notEqual(launch("simulated", 23, 0), launch("simulated", 0, 0));
  launch("docker", 0, 17);
  launch("baseline", 0, 0);
  launch("simulated", 0, 0, true);
});
