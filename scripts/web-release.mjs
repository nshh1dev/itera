import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { integrity } from "./browser-policy.mjs";

export const currentRelease = ".local/entrega-actual.txt";

export function filesIn(root) {
  const paths = [];
  for (const item of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (item.isDirectory()) continue;
    if (!item.isFile()) throw new Error("La entrega no admite enlaces ni archivos especiales.");
    paths.push(relative(root, join(item.parentPath, item.name)).split(sep).join("/"));
  }
  return paths.sort();
}

// Next genera HTML, datos de navegación y segmentos por página. No admitir
// páginas distintas de las enumeradas desde el catálogo público revisado.
export function nextAsset(path, pages, id) {
  if (/^_next\/static\/chunks\/[\w-]+\.(js|css)$/.test(path) ||
      /^_next\/static\/media\/[\w.-]+\.(woff2?|ttf)$/.test(path)) return true;
  const manifests = `_next/static/${id}/`;
  if (path.startsWith(manifests)) return ["_buildManifest.js", "_ssgManifest.js", "_clientMiddlewareManifest.js"].includes(path.slice(manifests.length));
  const segment = /^(?:(.+)\/)?__next\.(?:_tree|_full|(?:[!$\w-]+\.)*__PAGE__)\.txt$/.exec(path);
  if (segment) return pages.has(segment[1] ?? "index");
  return /\.(html|txt)$/.test(path) && pages.has(path.slice(0, path.lastIndexOf(".")));
}

export function inventory(root) {
  return filesIn(root).map(path => {
    const bytes = readFileSync(join(root, path));
    return { path, bytes: bytes.length, integrity: integrity(bytes) };
  });
}

function latest() {
  try { return readFileSync(currentRelease, "utf8").trim(); }
  catch { throw new Error("Ejecuta npm run build:web antes de verificar o abrir la web."); }
}

export function verifyRelease(name = latest()) {
  if (!/^web-[a-zA-Z0-9]{6}$/.test(name)) throw new Error("Indica el identificador de una entrega local.");
  const folder = join(".local", name);
  const root = join(folder, "web");
  if (![folder, root].every(dir => lstatSync(dir).isDirectory())) throw new Error("Destino de entrega no válido.");
  const report = JSON.parse(readFileSync(join(folder, "revision.json"), "utf8"));
  const files = inventory(root);
  if (JSON.stringify(files) !== JSON.stringify(report.files)) throw new Error("La carpeta web no coincide con su manifiesto de revisión.");
  const version = JSON.parse(readFileSync(join(root, "version.json"), "utf8"));
  if (version.id !== report.id || version.storage !== report.storage) throw new Error("La revisión no coincide con la web.");
  return { name, root, report };
}

export function summary({ name, report }) {
  const total = report.files.reduce((sum, file) => sum + file.bytes, 0);
  const largest = report.files.reduce((max, file) => file.bytes > max.bytes ? file : max);
  console.log(`.local/${name}/web · ${report.commit}${report.dirty ? " (cambios locales)" : ""}`);
  console.log(`${report.pages.length} páginas · ${report.files.length} archivos · ${total} bytes · máximo ${largest.bytes} bytes (${largest.path})`);
}

if (import.meta.main) summary(verifyRelease(process.argv[2]));
