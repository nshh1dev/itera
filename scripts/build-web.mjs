import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pythonAssets } from "./python-browser-assets.mjs";
import { gzipSync } from "node:zlib";
import { browserTrials } from "./python-web-trials.ts";

// Next incluye todo public/. Evitar que entren otros materiales en el ensayo.
if (readdirSync("public").some(name => ![".gitkeep", "monaco"].includes(name))) {
  throw new Error("Revisa los archivos de public antes de exportar el recorrido.");
}
// Pasar únicamente las 17 fichas de prueba al proceso de compilación.
const trials = gzipSync(JSON.stringify(browserTrials())).toString("base64");
const next = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  env: { ...process.env, ITERA_WEB_PREVIEW: "1", ITERA_WEB_TRIALS: trials, NEXT_TELEMETRY_DISABLED: "1" }, stdio: "inherit",
});
if (next.error) throw next.error;
if (next.status !== 0) process.exit(next.status ?? 1);

const output = ".local/recorrido-web";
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
