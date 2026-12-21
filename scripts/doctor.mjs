import pg from "pg";
import { existsSync } from "node:fs";
import { assertAppTarget } from "./maintenance-commands.mjs";

assertAppTarget(process.env);
console.log(`Docker · app (${process.env.NODE_ENV}) · Node ${process.version}`);
function report(ok, success, failure) {
  console.log(ok ? success : failure);
  if (!ok) process.exitCode = 1;
}
report(existsSync("public/monaco/vs/loader.js"), "Monaco disponible.", "Falta Monaco. Reconstruye la imagen de app.");
report(existsSync("src/generated/prisma/client.ts"), "Cliente Prisma disponible.", "Falta el cliente Prisma. Reconstruye la imagen de app.");

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 3000, query_timeout: 3000 });
try {
  await client.connect();
  const { rows: [db] } = await client.query("SELECT current_database() AS name, current_user AS role, to_regclass('public._prisma_migrations') IS NOT NULL AS migrated");
  report(db.name === "itera" && db.role === "itera", "PostgreSQL disponible en database:5432/itera.", "Base o usuario inesperados.");
  report(db.migrated, "Historial de migraciones disponible.", "Falta el historial de migraciones. Revisa la preparación en docs/docker.md.");
} catch {
  report(false, "", "PostgreSQL no disponible. Comprueba database y .local/docker.env.");
} finally { await client.end(); }

try {
  const response = await fetch(`${process.env.PISTON_URL}/api/v2/runtimes`, { signal: AbortSignal.timeout(3000) });
  if (!response.ok) throw new Error();
  const runtimes = await response.json();
  report(runtimes.some(r => r.language === "python" && r.version === "3.12.0"),
    "Piston disponible con Python 3.12.0.", "Falta Python 3.12.0 en Piston. Ejecuta npm run runner:setup.");
} catch {
  report(false, "", "Piston no responde. Comprueba el servicio piston con npm run docker:status.");
}
