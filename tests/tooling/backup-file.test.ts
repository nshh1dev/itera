import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { createPgBackup } from "../../scripts/backup-file.mjs";

function temporary(run: (file: string) => void) {
  const directory = mkdtempSync(join(tmpdir(), "itera-backup-test-"));
  try { run(join(directory, "synthetic.dump")); }
  finally { rmSync(directory, { recursive: true, force: true }); }
}

test("reserva el respaldo antes del productor y conserva sus bytes", () => temporary(file => {
  const bytes = Buffer.from("PGDMP\0synthetic-test-only\xff", "latin1");
  createPgBackup(file, (fd: number) => {
    assert.equal(existsSync(file), true);
    writeFileSync(fd, bytes);
  });
  assert.deepEqual(readFileSync(file), bytes);
  if (process.platform !== "win32") assert.equal(statSync(file).mode & 0o777, 0o600);
}));

test("un archivo existente no se trunca ni se llama al productor", () => temporary(file => {
  writeFileSync(file, "previous-backup");
  assert.throws(() => createPgBackup(file, () => assert.fail("No debe ejecutarse")), { code: "EEXIST" });
  assert.equal(readFileSync(file, "utf8"), "previous-backup");
}));

test("un fallo del productor elimina solo su copia parcial y permite reintentar", () => temporary(file => {
  assert.throws(() => createPgBackup(file, (fd: number) => {
    writeFileSync(fd, "PGDMPpartial");
    throw new Error("synthetic-failure");
  }), /synthetic-failure/);
  assert.equal(existsSync(file), false);
  createPgBackup(file, (fd: number) => writeFileSync(fd, "PGDMPsynthetic-retry"));
  assert.equal(readFileSync(file, "utf8"), "PGDMPsynthetic-retry");
}));

test("rechaza salida vacía, cabecera sola y formato incorrecto", () => temporary(file => {
  for (const content of ["", "PGDMP", "not-a-dump"]) {
    assert.throws(() => createPgBackup(file, (fd: number) => writeFileSync(fd, content)), /cabecera PostgreSQL/);
    assert.equal(existsSync(file), false);
  }
}));

test("un proceso escribe directamente al descriptor sin redirección de shell", () => temporary(file => {
  createPgBackup(file, (fd: number) => {
    const result = spawnSync(process.execPath, ["-e", 'process.stdout.write(Buffer.from("PGDMPsynthetic-child"))'], { stdio: ["ignore", fd, "pipe"] });
    assert.equal(result.status, 0);
  });
  assert.equal(readFileSync(file, "utf8"), "PGDMPsynthetic-child");
}));

test("Git y Docker excluyen dumps e informes generados fuera de .local", () => {
  for (const path of [".gitignore", ".dockerignore"]) {
    const patterns = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
    assert.match(patterns, /\*\.dump\r?\n/);
    assert.match(patterns, /\*\.dump\.\*\.verification\.json/);
  }
});

test("un .env nativo no cambia el destino de Compose al respaldar", () => temporary(file => {
  const cwd = dirname(file);
  writeFileSync(join(cwd, ".env"), "COMPOSE_PROJECT_NAME=otra-instalacion\nDOCKER_HOST=tcp://invalid:2375\n");
  // Interceptar el proceso antes de importar el script: no se invocan Docker ni WSL.
  const script = new URL("../../scripts/docker-data.mjs", import.meta.url);
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", `
    import child from "node:child_process";
    import { syncBuiltinESMExports } from "node:module";
    import { writeSync } from "node:fs";
    import assert from "node:assert/strict";
    delete process.env.COMPOSE_PROJECT_NAME;
    delete process.env.DOCKER_HOST;
    child.spawnSync = (command, args, options) => {
      const env = options.env ?? process.env;
      assert.equal(env.COMPOSE_PROJECT_NAME, undefined);
      assert.equal(env.DOCKER_HOST, undefined);
      assert.equal(args[args.indexOf("--env-file") + 1], ".local/docker.env");
      assert.ok(args.includes("pg_dump"));
      writeSync(options.stdio[1], "PGDMPsynthetic");
      return { status: 0 };
    };
    syncBuiltinESMExports();
    await import(${JSON.stringify(script.href)});
  `, "docker-data.mjs", "backup", file], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(file, "utf8"), "PGDMPsynthetic");
}));

test("la importación conserva el secreto local solo tras verificar los datos", () => temporary(file => {
  const cwd = dirname(file);
  const script = new URL("../../scripts/docker-data.mjs", import.meta.url);
  mkdirSync(join(cwd, ".local"));
  const config = join(cwd, ".local/docker.env");
  writeFileSync(config, "DOCKER_DB_PASSWORD=ficticia\nDOCKER_AUTH_SECRET=anterior\n");
  writeFileSync(join(cwd, ".env"), "DATABASE_URL=postgresql://local@127.0.0.1:1/itera\nBETTER_AUTH_SECRET=ficticio\n");
  writeFileSync(join(cwd, "pg_dump.exe"), "");
  // Dobles de pg y de todos los procesos externos. No se abre una conexión.
  for (const mismatch of [true, false]) {
    const result = spawnSync(process.execPath, ["--input-type=module", "-e", `
      import child from "node:child_process";
      import { createRequire, syncBuiltinESMExports } from "node:module";
      import { writeSync } from "node:fs";
      import assert from "node:assert/strict";
      const script = new URL(${JSON.stringify(script.href)});
      const pg = createRequire(script)("pg");
      delete process.env.DATABASE_URL;
      delete process.env.BETTER_AUTH_SECRET;
      process.env.PG_BIN = process.cwd();
      const rows = [{name:"User", count:"0", hash:"ejemplo"}];
      pg.Client = class {
        async connect() {}
        async query(sql) { return {rows: sql.startsWith("SELECT tablename") ? [{tablename:"User"}] : rows}; }
        async end() {}
      };
      child.spawnSync = (cmd, args, opts) => {
        if (args.includes("psql")) return {status:0, stdout: args.at(-1).startsWith("SELECT count") ? "0" : JSON.stringify(${mismatch} ? [] : rows)};
        if (args.includes("pg_restore")) assert.equal(opts.input.toString(), "PGDMPsynthetic");
        else writeSync(opts.stdio[1], "PGDMPsynthetic");
        return {status:0};
      };
      syncBuiltinESMExports();
      await import(script.href);
    `, "docker-data.mjs", "import-local", file + mismatch], { cwd, encoding: "utf8" });
    assert.equal(result.status, mismatch ? 1 : 0, result.stderr);
    if (mismatch) assert.match(result.stderr, /Las huellas no coinciden/);
    assert.doesNotMatch(result.stdout + result.stderr, /ficticio/);
    assert.equal(readFileSync(config, "utf8"), `DOCKER_DB_PASSWORD=ficticia\nDOCKER_AUTH_SECRET=${mismatch ? "anterior" : "ficticio"}\n`);
  }
}));
