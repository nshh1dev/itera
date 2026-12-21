import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import simulated from "../playwright.config";
import real from "../playwright.real.config";
import docker from "../playwright.docker.config";
import baseline from "../playwright.baseline.config";
import logic from "../playwright.logic.config";
import { composeArgs } from "../../scripts/docker-command.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const configDirectory = fileURLToPath(new URL("../", import.meta.url));

test("Playwright inicia Next dentro del contenedor y guarda los resultados en el montaje privado", () => {
  for (const [config, suite] of [[simulated, "e2e"], [real, "real"], [docker, "."], [baseline, "."], [logic, "."]] as const) {
    assert.equal(resolve(configDirectory, config.testDir!), resolve(root, "tests", suite));
    assert.equal(resolve(configDirectory, config.outputDir!), resolve(root, "test-results"));
    assert.ok(config.webServer && !Array.isArray(config.webServer));
    assert.equal(config.webServer.cwd, root);
    assert.equal(config.webServer.reuseExistingServer, false);
    assert.match(config.webServer.command, /--import .*verify-browser\.mjs .*next (dev|start) --hostname 127\.0\.0\.1$/);
    assert.equal(config.webServer.env?.PISTON_URL, config === simulated ? "http://127.0.0.1:2001" : "http://piston:2000");
  }
  const { scripts } = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
  assert.equal(scripts["test:e2e"], "node scripts/docker-test.mjs simulated");
  assert.equal(scripts["test:e2e:real"], "node scripts/docker-test.mjs real");
});

test("Compose conserva contexto, Dockerfile y rutas de seguimiento relativos a la raíz", () => {
  for (const development of [false, true]) {
    const args = composeArgs(["config"], development);
    assert.equal(args[args.indexOf("--project-directory") + 1], ".");
    for (let index = 0; index < args.length; index++) {
      if (args[index] === "-f") assert.ok(existsSync(resolve(root, args[index + 1])));
    }
  }
  const app = readFileSync(new URL("../../docker/compose.app.yaml", import.meta.url), "utf8");
  assert.match(app, /build:\s+context: \.\s+dockerfile: docker\/Dockerfile/);
  assert.ok(existsSync(resolve(root, "docker/Dockerfile")));
  assert.ok(existsSync(resolve(root, ".dockerignore")));
  const development = readFileSync(new URL("../../docker/compose.dev.yaml", import.meta.url), "utf8");
  assert.match(development, /action: sync\s+path: \.\/content\s+target: \/app\/content\s+initial_sync: true/);
  for (const [, path] of development.matchAll(/path: \.\/(\S+)/g)) {
    if (path !== ".npmrc") assert.ok(existsSync(resolve(root, path)), path);
  }
});

test("los modos de app comparten la preparación y mantienen PostgreSQL interno", () => {
  const read = (path: string) => readFileSync(resolve(root, "docker", path), "utf8");
  const app = read("compose.app.yaml");
  const development = read("compose.dev.yaml");
  assert.match(app, /image: itera-local:docker\b[\s\S]+target: runtime\b/);
  assert.match(app, /127\.0\.0\.1:3000:3000/);
  assert.match(app, /database-data:\/var\/lib\/postgresql/);
  assert.doesNotMatch(app.split("\n  app:")[0], /ports:/);
  assert.match(development, /image: itera-local:development\b[\s\S]+target: development\b/);
  assert.doesNotMatch(development, /^\s*(database|piston|ports|environment):/m);
  assert.match(development, /dev-profiles:\/app\/\.local\/profiles/);
  assert.doesNotMatch(development, /database-data|local-mail|piston-packages/);
  const dockerfile = read("Dockerfile");
  for (const mode of ["development", "runtime"]) assert.ok(dockerfile.includes(`FROM prepared AS ${mode}`));
  assert.doesNotMatch(dockerfile, /migrate|db:seed|docker-prepare|content:python/);
});
