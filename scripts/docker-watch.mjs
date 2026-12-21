import { createHash } from "node:crypto";
import { lstat, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const directories = ["src", "public", "content", "prisma", "scripts", "tests"];
const batchSize = 8;
const rebuild = new Set(["package.json", "package-lock.json", "docker/Dockerfile", ".dockerignore", ".npmrc"]);
const restart = new Set(["next.config.ts", "tsconfig.json", "postcss.config.mjs", "prisma.config.ts"]);

/** @param {string} path */
export function watchAction(path) {
  const relative = path.replaceAll("\\", "/");
  if (relative.split("/").some(p => p === ".." || p === "." || p === "" || p === "node_modules" || p === ".git" || p === ".local" || p === ".next" || p.startsWith(".env"))) return "ignore";
  if (/^(src\/generated|public\/monaco)(\/|$)/.test(relative)) return "ignore";
  if (rebuild.has(relative)) return "rebuild";
  if (restart.has(relative)) return "restart";
  if (!directories.some(p => relative.startsWith(`${p}/`))) return "ignore";
  if (/(~|\.swp|\.tmp|\.log|\.dump|\.tsbuildinfo)$/.test(relative)) return "ignore";
  return relative.startsWith("prisma/") ? "schema" : "sync";
}

/** @param {string} root */
export async function sourceSnapshot(root) {
  const paths = [];
  /** @param {string} relative */
  async function visit(relative) {
    let entries;
    try {
      if ((await lstat(join(root, relative))).isSymbolicLink()) return;
      entries = await readdir(join(root, relative), { withFileTypes: true });
    }
    catch (error) { if (error.code === "ENOENT") return; throw error; }
    for (const entry of entries) {
      const path = `${relative}/${entry.name}`;
      if (watchAction(path) === "ignore" || entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) await visit(path);
      else if (entry.isFile()) paths.push(path);
    }
  }
  /** @param {string} relative */
  async function digest(relative) {
    const path = join(root, relative);
    try {
      if (!(await lstat(path)).isFile()) return;
      return createHash("sha256").update(await readFile(path)).digest("hex");
    }
    catch (error) { if (error.code !== "ENOENT") throw error; }
  }
  for (const directory of directories) await visit(directory);
  paths.push(...rebuild, ...restart);
  // Acotar los archivos abiertos y conservar el orden de recorrido al sincronizar.
  const files = new Map();
  for (let i = 0; i < paths.length; i += batchSize) {
    const batch = paths.slice(i, i + batchSize);
    const hashes = await Promise.all(batch.map(digest));
    hashes.forEach((hash, index) => {
      if (hash !== undefined) files.set(batch[index], hash);
    });
  }
  return files;
}

/** @param {Map<string,string>} previous @param {Map<string,string>} current */
export function sourceChanges(previous, current) {
  return [...new Set([...previous.keys(), ...current.keys()])]
    .filter(path => previous.get(path) !== current.get(path))
    .map(path => ({ path, action: watchAction(path), deleted: !current.has(path) }));
}
