// Reconstruir solo las fuentes educativas de la última edición histórica.
// Leer el árbol de Git sin cambiar de rama ni extraer otro proyecto.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { knownPythonReleases, pythonReleaseFingerprint } from "../prisma/python-releases.ts";

const revision = "495c95c5b5f2f932b4ed79547f1af4f3f80bca3f";
const file = ".local/fixtures/python-224.json";
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("legacy:")) return { url: specifier, shortCircuit: true };
    if (!context.parentURL?.startsWith("legacy:")) return next(specifier, context);
    // Los paquetes y el cliente Prisma generado pertenecen a la instalación local.
    const local = { ...context, parentURL: import.meta.url };
    if (!specifier.startsWith(".")) return next(specifier, local);
    const url = new URL(specifier, context.parentURL);
    if (url.pathname === "/src/generated/prisma/client") return next("../src/generated/prisma/client.ts", local);
    return { url: url.href, shortCircuit: true };
  },
  load(url, context, next) {
    if (!url.startsWith("legacy:")) return next(url, context);
    const path = new URL(url).pathname.slice(1);
    const source = execFileSync("git", ["show", `${revision}:${path}.ts`], { maxBuffer: 16 * 1024 * 1024 });
    return { format: "module-typescript", source, shortCircuit: true };
  },
});

const { pythonCatalog } = await import("legacy:/content/legacy/python/python-content");
hooks.deregister();
const entries = pythonCatalog.map(({ slug, category, content }) => ({ slug, category, content }));
if (entries.length !== 224 || !knownPythonReleases.has(pythonReleaseFingerprint(entries))) {
  throw new Error("Las fuentes recuperadas no coinciden con una edición histórica conocida.");
}
mkdirSync(".local/fixtures", { recursive: true });
const json = JSON.stringify(entries);
try {
  writeFileSync(file, json, { flag: "wx", mode: 0o600 });
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  if (readFileSync(file, "utf8") !== json) throw new Error(`Ya existe otro archivo en ${file}. Se ha conservado.`);
}
console.log(`224 fichas históricas verificadas en ${file}.`);
