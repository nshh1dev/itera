import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pythonAssets } from "./python-browser-assets.mjs";
import { randomUUID } from "node:crypto";
import { browserCatalog } from "./python-web-trials.ts";

// Next incluye todo public/. Evitar que entren otros materiales en el ensayo.
if (readdirSync("public").some(name => ![".gitkeep", "monaco"].includes(name))) {
  throw new Error("Revisa los archivos de public antes de exportar el recorrido.");
}
// La selección revisada completa supera el tamaño de una variable de entorno.
const catalog = browserCatalog();
mkdirSync(".local", { recursive: true });
const input = join(".local", `catalogo-${randomUUID()}.json`);
writeFileSync(input, JSON.stringify(catalog), { flag: "wx" });
let next;
try {
  next = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
    env: { ...process.env, ITERA_WEB_PREVIEW: "1", ITERA_WEB_TRIALS: input, NEXT_TELEMETRY_DISABLED: "1" }, stdio: "inherit",
  });
} finally { unlinkSync(input); }
if (next.error) throw next.error;
if (next.status !== 0) process.exit(next.status ?? 1);

const output = ".local/recorrido-web";
mkdirSync(join(output, "banco"));
for (const [i, card] of catalog.cards.entries()) {
  if (card.origin !== "training") continue;
  writeFileSync(join(output, "banco", `${card.id}-v${card.version}.json`), JSON.stringify(catalog.trials[i]), { flag: "wx" });
}
// El cliente de Next pide segmentos con puntos. En Windows, el exportador
// escribe algunos como subdirectorios. Incluye también la ruta que pide el cliente.
for (const file of readdirSync(output, { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || file.name !== "__PAGE__.txt") continue;
  const path = join(file.parentPath, file.name);
  const [prefix, segments] = relative(output, path).split("__next.");
  if (segments?.includes(sep)) copyFileSync(path, join(output, prefix + "__next." + segments.split(sep).join(".")));
}
cpSync("node_modules/monaco-editor/min/vs", join(output, "monaco/vs"), { recursive: true });
mkdirSync(join(output, "runtime"));
pythonAssets((path, bytes) => writeFileSync(join(output, path), bytes, { flag: "wx" }));
console.log("Recorrido de prueba en " + output);
