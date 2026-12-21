import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm, rename, utimes } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { composeArgs, dockerCommand, wslDistribution, wslRunning } from "../../scripts/docker-command.mjs";
import { sourceChanges, sourceSnapshot, watchAction } from "../../scripts/docker-watch.mjs";

test("el seguimiento separa sincronización, reinicio, reconstrucción y Prisma explícito", () => {
  assert.equal(watchAction("src/components/button.tsx"), "sync");
  assert.equal(watchAction("public/icon.svg"), "sync");
  assert.equal(watchAction("content/python/training/python-training.ts"), "sync");
  assert.equal(watchAction("next.config.ts"), "restart");
  assert.equal(watchAction("package-lock.json"), "rebuild");
  assert.equal(watchAction("docker/Dockerfile"), "rebuild");
  assert.equal(watchAction("prisma/schema.prisma"), "schema");
  for (const path of [".env", ".local/docker.env", "src/generated/prisma/client.ts", "public/monaco/vs/editor.js", "node_modules/react/index.js", "src/../.env", "src/.env.local", "src/a.tmp", "next-env.d.ts"]) {
    assert.equal(watchAction(path), "ignore", path);
  }
});

test("los comandos de desarrollo añaden un override sin cambiar el modo compilado", () => {
  assert.deepEqual(composeArgs(["up"]), ["compose", "--project-directory", ".", "--env-file", ".local/docker.env", "-f", "docker/compose.yaml", "-f", "docker/compose.app.yaml", "up"]);
  assert.ok(!composeArgs(["up"]).includes("docker/compose.dev.yaml"));
  assert.ok(composeArgs(["up"], true).includes("docker/compose.dev.yaml"));
  assert.deepEqual(dockerCommand(["version"], "linux"), ["docker", ["version"]]);
  const [executable, args] = dockerCommand(["cp", "src/file with spaces.ts", "target:/app/file.ts"], "win32");
  assert.equal(executable, "wsl.exe");
  assert.ok(args.includes("src/file with spaces.ts"));
});

test("Docker y el seguimiento usan la misma distribución, incluso con otra de nombre parecido", async () => {
  const root = await mkdtemp(join(tmpdir(), "itera-wsl-"));
  const path = pathToFileURL(join(root, "docker-wsl.txt"));
  try {
    assert.equal(wslDistribution(path), "Ubuntu-24.04");
    await writeFile(path, "Itera-WSL\r\n");
    const name = wslDistribution(path);
    assert.deepEqual(dockerCommand(["version"], "win32", name), [
      "wsl.exe", ["-d", "Itera-WSL", "-u", "root", "--exec", "docker", "version"],
    ]);
    assert.ok(wslRunning(Buffer.from("Otra\r\nitera-wsl\r\n", "utf16le").toString(), name));
    assert.ok(!wslRunning("Otra\r\nItera-WSL-copia\r\n", name));
    await writeFile(path, "Itera-WSL\nOtra");
    assert.throws(() => wslDistribution(path), /Distribución WSL no válida/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("el snapshot detecta ediciones, altas, renombrados y borrados sin copiar secretos ni generados", async () => {
  await mkdir(".local", { recursive: true });
  const root = await mkdtemp(".local/docker-watch-test-");
  try {
    for (const path of ["src/generated", "public/monaco", "content/python", ".local", "docker"]) await mkdir(join(root, path), { recursive: true });
    for (const path of ["src/a.ts", "src/generated/client.ts", "public/monaco/editor.js", ".local/docker.env", ".env"]) await writeFile(join(root, path), "original");
    const before = await sourceSnapshot(root);
    assert.deepEqual([...before.keys()], ["src/a.ts"]);
    await writeFile(join(root, "docker/Dockerfile"), "FROM node");
    await writeFile(join(root, "src/a.ts"), "editado");
    await writeFile(join(root, "src/b.ts"), "nuevo");
    await writeFile(join(root, "content/python/lote.ts"), "nuevo");
    const changed = await sourceSnapshot(root);
    assert.deepEqual(sourceChanges(before, changed), [
      { path: "src/a.ts", action: "sync", deleted: false },
      { path: "src/b.ts", action: "sync", deleted: false },
      { path: "content/python/lote.ts", action: "sync", deleted: false },
      { path: "docker/Dockerfile", action: "rebuild", deleted: false },
    ]);
    await rename(join(root, "src/b.ts"), join(root, "src/c.ts"));
    await rm(join(root, "src/a.ts"));
    const changes = sourceChanges(changed, await sourceSnapshot(root));
    assert.deepEqual(changes.sort((a, b) => a.path.localeCompare(b.path)), [
      { path: "src/a.ts", action: "sync", deleted: true },
      { path: "src/b.ts", action: "sync", deleted: true },
      { path: "src/c.ts", action: "sync", deleted: false },
    ]);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("varios lotes conservan el orden y detectan cambios de contenido con igual tamaño y fecha", async () => {
  await mkdir(".local", { recursive: true });
  const root = await mkdtemp(".local/docker-watch-test-");
  try {
    await mkdir(join(root, "src"));
    const paths = Array.from({ length: 19 }, (_, i) => `src/archivo-${i}.ts`);
    const date = new Date("2026-01-01T00:00:00Z");
    const target = paths.at(-1)!;
    for (const path of paths) await writeFile(join(root, path), path);
    await utimes(join(root, target), date, date);
    const before = await sourceSnapshot(root);
    assert.deepEqual(new Set(before.keys()), new Set(paths));
    await writeFile(join(root, target), target.toUpperCase());
    await utimes(join(root, target), date, date);
    const after = await sourceSnapshot(root);
    assert.deepEqual([...after.keys()], [...before.keys()]);
    assert.deepEqual(sourceChanges(before, after), [{ path: target, action: "sync", deleted: false }]);
  } finally { await rm(root, { recursive: true, force: true }); }
});
