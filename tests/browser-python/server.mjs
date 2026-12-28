// Solo sirve los archivos enumerados. No hay API, lectura de .env ni rutas al catálogo.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { gzipSync } from "node:zlib";
import { pythonConceptParser } from "../../src/server/execution/concept-parsers.ts";

const read = path => readFileSync(new URL(path, import.meta.url));
const integrity = bytes => `sha256-${createHash("sha256").update(bytes).digest("base64")}`;
const rootPolicy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'";
const bridge = read("bridge.js").toString().replaceAll("\r\n", "\n");
const framePolicy = `default-src 'none'; script-src '${integrity(bridge)}' data: 'wasm-unsafe-eval'; worker-src data:; connect-src 'none'; frame-ancestors 'self'; sandbox allow-scripts`;
const files = new Map();
function add(path, bytes, type, policy = rootPolicy) {
  files.set(path, { bytes, compressed: gzipSync(bytes), type, policy });
}
add("/", read("index.html"), "text/html; charset=utf-8");
add("/cuaderno", read("notebook.html"), "text/html; charset=utf-8");
add("/notebook.css", read("notebook.css"), "text/css");
add("/notebook.mjs", read("notebook.mjs"), "text/javascript");
add("/screen.css", read("screen.css"), "text/css");
add("/book.woff2", read("../../src/app/fonts/fraunces.woff2"), "font/woff2");
add("/body.ttf", read("../../src/app/fonts/nunito.ttf"), "font/ttf");
add("/code.woff2", read("../../node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2"), "font/woff2");
add("/frame.html", Buffer.from(`<!doctype html><meta charset=utf-8><script>${bridge}</script>`), "text/html; charset=utf-8", framePolicy);
for (const name of ["app.mjs", "samples.mjs", "controller.mjs"]) add(`/${name}`, read(name), "text/javascript");
// Mismos módulos puros que usa el proyecto, sin resolver rutas del cliente en disco.
for (const name of ["evaluation", "concept-validation", "json-diff", "python-protocol",
  "browser-work", "browser-storage", "browser-notebook"]) {
  const code = stripTypeScriptTypes(read(`../../src/lib/${name}.ts`).toString());
  add(`/${name}`, Buffer.from(code), "text/javascript");
}

const manifest = {};
const local = new Map([
  ["worker.mjs", read("worker.mjs")], ["run.py", read("../../src/lib/python-driver.py")],
  ["concept.py", Buffer.from(pythonConceptParser)],
]);
for (const [name, type] of Object.entries({
  "pyodide.mjs": "text/javascript", "pyodide.asm.mjs": "text/javascript",
  "pyodide.asm.wasm": "application/wasm", "python_stdlib.zip": "application/zip",
  "pyodide-lock.json": "application/json", "worker.mjs": "text/javascript", "run.py": "text/plain", "concept.py": "text/plain",
})) {
  const bytes = local.get(name) ?? read(`../../node_modules/pyodide/${name}`);
  manifest[name] = integrity(bytes);
  add(`/runtime/${name}`, bytes, type);
}
add("/manifest.json", Buffer.from(JSON.stringify(manifest)), "application/json");

export async function serve(port = 0) {
  const server = createServer((request, response) => {
    const file = files.get(request.url);
    if (!file || request.method !== "GET" || request.headers.host !== `127.0.0.1:${server.address().port}`) {
      response.writeHead(404).end();
      return;
    }
    const gzip = /\bgzip\b/.test(request.headers["accept-encoding"] ?? "");
    const body = gzip ? file.compressed : file.bytes;
    response.writeHead(200, {
      "Content-Type": file.type, "Content-Length": body.length, "Cache-Control": "no-store",
      "Content-Security-Policy": `${file.policy}; base-uri 'none'; form-action 'none'`,
      "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer",
      ...(gzip ? { "Content-Encoding": "gzip" } : {}),
    });
    response.end(body);
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

if (import.meta.main) {
  const storage = process.argv.includes("--storage");
  const { url } = await serve(storage ? 4174 : 0);
  console.log(`Prueba local de ${storage ? "guardado" : "Python"} · ${url}${storage ? "cuaderno" : ""} · Ctrl+C para cerrar`);
}
