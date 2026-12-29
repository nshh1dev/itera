import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { lessons } from "../src/lib/browser-route.ts";
import { storageVersion } from "../src/lib/browser-storage.ts";
import { integrity } from "./browser-policy.mjs";
import { pythonAssets } from "./python-browser-assets.mjs";
import { browserCatalog } from "./python-web-trials.ts";
import { currentRelease, filesIn, inventory, nextAsset, summary, verifyRelease } from "./web-release.mjs";

// Next copia public/ entero. El Monaco local puede ser de otra instalación.
if (readdirSync("public").some(name => ![".gitkeep", "monaco"].includes(name))) {
  throw new Error("Revisa los archivos de public antes de exportar el recorrido.");
}
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const dirty = !!git("status", "--porcelain");
const catalog = browserCatalog();
const python = new Map();
pythonAssets((path, bytes) => python.set(path.slice(1), bytes));
const runtime = integrity(python.get("manifest.json"));
// Mismo identificador para recompilar las mismas fuentes, también al desarrollar.
const hash = createHash("sha256").update(commit).update(JSON.stringify(catalog)).update(runtime).update(python.get("frame.html"));
if (dirty) {
  const inputs = git("ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "src", "scripts", "package*.json", "next.config.ts", "postcss.config.mjs");
  for (const path of inputs.split("\0").filter(Boolean).sort()) {
    if (/\.(tsx?|m?js|css|ttf|woff2?|json)$/.test(path) && existsSync(path)) hash.update(path).update(readFileSync(path));
  }
}
const id = hash.digest("hex").slice(0, 32);
mkdirSync(".local", { recursive: true });
const folder = mkdtempSync(join(".local", "web-"));
const target = basename(folder);
const output = join(folder, "web");
const input = join(folder, "catalogo.json");
writeFileSync(input, JSON.stringify(catalog), { flag: "wx" });
try {
  const next = spawnSync(process.execPath, ["--import", "./scripts/build-env.mjs", "node_modules/next/dist/bin/next", "build"], {
    env: { ...process.env, ITERA_WEB_PREVIEW: "1", ITERA_WEB_TRIALS: input, ITERA_WEB_TARGET: target,
      NEXT_PUBLIC_ITERA_RELEASE: id, NEXT_PUBLIC_ITERA_PYTHON: runtime, NEXT_TELEMETRY_DISABLED: "1" }, stdio: "inherit",
  });
  if (next.error) throw next.error;
  if (next.status !== 0) throw new Error("No se completó la exportación de Next.");
} finally { unlinkSync(input); }

const pages = new Set(["index", "404", "_not-found", "inicio", "ejercicios", "rutas", "entrenamiento", "diagnostico", "configuracion", "progreso",
  ...catalog.paths.map(item => `rutas/${item.slug}`), ...[...lessons, ...catalog.trials].map(item => `ejercicios/${item.slug}`)]);
// Solo retirar copias de la carpeta recién creada. Nunca modificar public/.
rmSync(join(output, "monaco"), { recursive: true, force: true });
rmSync(join(output, ".gitkeep"), { force: true });
const missing = new Set([...pages].map(page => page + ".html"));
for (const path of filesIn(output)) {
  // En Windows Next exporta ciertos segmentos como carpetas. El cliente
  // solicita los nombres con puntos, igual que en Linux.
  const normalized = path.replace(/__next\..+\/__PAGE__\.txt$/, part => part.replaceAll("/", "."));
  if (!nextAsset(normalized, pages, id)) throw new Error(`Archivo de Next fuera del inventario: ${path}`);
  if (normalized !== path) {
    renameSync(join(output, path), join(output, normalized));
    for (let dir = dirname(path); dir.includes("__next."); dir = dirname(dir)) {
      if (readdirSync(join(output, dir)).length) break;
      rmdirSync(join(output, dir));
    }
  }
  missing.delete(path);
}
if (missing.size) throw new Error(`Faltan ${missing.size} páginas en la exportación.`);

function add(path, bytes) {
  writeFileSync(join(output, path), bytes, { flag: "wx" });
}
const monaco = "node_modules/monaco-editor/min/vs";
for (const path of filesIn(monaco)) {
  if (!/\.(js|css)$/.test(path)) continue;
  mkdirSync(dirname(join(output, "monaco/vs", path)), { recursive: true });
  add("monaco/vs/" + path, readFileSync(join(monaco, path)));
}
mkdirSync(join(output, "banco"));
for (const [i, card] of catalog.cards.entries()) {
  if (card.origin === "training") add(`banco/${card.id}-v${card.version}.json`, JSON.stringify(catalog.trials[i]));
}
mkdirSync(join(output, "runtime"));
for (const [path, bytes] of python) add(path, bytes);
const version = { id, storage: storageVersion };
add("version.json", JSON.stringify(version));
const report = { commit, dirty, ...version, pages: [...pages].sort(), files: inventory(output) };
writeFileSync(join(folder, "revision.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
summary(verifyRelease(target));
// Una compilación fallida no sustituye ni elimina la última entrega válida.
const pointer = join(folder, "actual.txt");
writeFileSync(pointer, target + "\n", { flag: "wx" });
renameSync(pointer, currentRelease);
