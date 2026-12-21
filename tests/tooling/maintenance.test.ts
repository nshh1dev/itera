import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assertAppTarget, maintenanceCommand } from "../../scripts/maintenance-commands.mjs";
import { assertDevelopmentDatabase } from "../../scripts/dev-users-data";
import { assertTestTarget, integrations, pistonFor } from "../../scripts/browser-suites.mjs";

const host = { DATABASE_URL: "postgresql://old@127.0.0.1:5434/itera", PISTON_URL: "http://127.0.0.1:2000" };
const app = { ITERA_CONTAINER: "1", DATABASE_URL: "postgresql://itera:example@database:5432/itera", PISTON_URL: "http://piston:2000" };
const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));

test("el mantenimiento ignora el destino del host y conserva los argumentos dentro de app", () => {
  for (const [operation, args] of Object.entries({
    admin: ["cuenta+prueba@example.test"], "db:seed": [], "content:python": ["--logic", "--apply"],
    "content:replace": ["--prepare"], "content:revisions": ["--apply"], doctor: [],
  })) {
    assert.equal(scripts[operation], "node scripts/maintenance.mjs " + operation);
    assert.deepEqual(maintenanceCommand(operation, args, host),
      ["scripts/docker.mjs", "exec", "-T", "app", "node", "scripts/maintenance.mjs", operation, ...args]);
    const command = maintenanceCommand(operation, args, app);
    assert.ok(!command.includes("scripts/docker.mjs"));
    assert.deepEqual(command.slice(command.length - args.length), args);
  }
  assert.deepEqual(maintenanceCommand("db:migrate", [], app), ["node_modules/prisma/build/index.js", "migrate", "deploy"]);
  for (const operation of ["db:migrate", "runner:setup", "db:studio"]) {
    const command = maintenanceCommand(operation, [], host);
    assert.deepEqual(command.slice(0, 5), ["scripts/docker.mjs", "run", "--rm", "--no-deps", "-T"]);
    assert.equal(command.includes("127.0.0.1:5555:5556"), operation === "db:studio");
  }
  for (const operation of ["db:studio", "db:migrate"]) {
    assert.throws(() => maintenanceCommand(operation, ["--url", host.DATABASE_URL], host));
  }
});

test("la vista previa no requiere servicios y la preparación no añade --apply", () => {
  for (const operation of ["content:python", "content:replace", "content:revisions"]) {
    assert.ok(!maintenanceCommand(operation, [], host).includes("scripts/docker.mjs"));
  }
  for (const env of [host, app]) {
    const args = maintenanceCommand("content:python", ["--prepare"], env);
    assert.equal(args.at(-1), "--prepare");
    assert.ok(!args.includes("--apply"));
  }
});

test("no se admiten otras bases, opciones de conexión ni ejecutores en app", () => {
  assertAppTarget(app);
  for (const patch of [
    { ITERA_CONTAINER: "" }, { ITERA_TEST_ID: "abcd" }, { PISTON_URL: host.PISTON_URL },
    { DATABASE_URL: host.DATABASE_URL }, { DATABASE_URL: app.DATABASE_URL + "?host=otro" },
    { DATABASE_URL: app.DATABASE_URL.replace("database", "test-db") },
    { DATABASE_URL: app.DATABASE_URL + "_otra" }, { DATABASE_URL: app.DATABASE_URL.replace("5432", "5434") },
  ]) assert.throws(() => assertAppTarget({ ...app, ...patch }), /Destino incorrecto/);
  assert.throws(() => maintenanceCommand("db:seed", [], { ...app, DATABASE_URL: host.DATABASE_URL }), /Destino incorrecto/);
});

test("los perfiles históricos requieren consentimiento y desarrollo con la base prevista", () => {
  const env = { ...app, NODE_ENV: "development", ITERA_DEV_USERS: "1" };
  assert.equal(assertDevelopmentDatabase(env), "database:5432/itera");
  for (const patch of [{ NODE_ENV: "production" }, { ITERA_DEV_USERS: "" }, { DATABASE_URL: host.DATABASE_URL }]) {
    assert.throws(() => assertDevelopmentDatabase({ ...env, ...patch }));
  }
  assert.throws(() => maintenanceCommand("db:seed:users", ["--apply"], host));
  assert.throws(() => maintenanceCommand("db:seed:users", [], env));
});

test("cada integración solo admite su propia base efímera y no inicia Piston", () => {
  const id = "0123456789abcdef";
  for (const suite of Object.keys(integrations)) {
    const env = {
      ITERA_CONTAINER: "1", ITERA_TEST_ID: id, ITERA_TEST_SUITE: suite, BETTER_AUTH_URL: "http://127.0.0.1:3000",
      DATABASE_URL: `postgresql://itera_test:${"a".repeat(48)}@test-db:5432/itera_e2e_${id}`, PISTON_URL: pistonFor(suite),
    };
    assert.equal(env.PISTON_URL, pistonFor("simulated"));
    assertTestTarget(env, suite);
    assert.throws(() => assertTestTarget(app, suite));
    assert.throws(() => assertTestTarget({ ...env, ITERA_TEST_SUITE: "simulated" }, suite));
  }
});
