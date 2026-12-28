import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { framePolicy, integrity } from "./browser-policy.mjs";

const types = {
  ".html": "text/html; charset=utf-8", ".txt": "text/x-component; charset=utf-8",
  ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".woff2": "font/woff2", ".ttf": "font/ttf", ".svg": "image/svg+xml", ".png": "image/png",
  ".ico": "image/x-icon", ".wasm": "application/wasm", ".zip": "application/zip", ".py": "text/plain",
};

function policy(path, html) {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]).filter(Boolean);
  if (path === "/frame.html") return framePolicy(scripts[0]);
  const hashes = scripts.map(script => `'${integrity(script)}'`).join(" ");
  return `default-src 'self'; script-src 'self' ${hashes}; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; frame-ancestors 'none'`;
}

// El servidor solo conoce los archivos exportados. Se puede arrancar sin Next ni Python.
export async function serveWeb(port = 0) {
  const root = ".local/recorrido-web";
  const files = new Map();
  for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !Object.hasOwn(types, extname(file.name))) continue;
    const path = join(file.parentPath, file.name);
    const key = "/" + relative(root, path).split(sep).join("/");
    files.set(key, path);
    if (key.endsWith(".html") && key !== "/frame.html") files.set(key === "/index.html" ? "/" : key.slice(0, -5), path);
  }
  if (!files.has("/inicio") || !files.has("/frame.html")) throw new Error("Ejecuta npm run build:web antes de abrir la vista previa.");
  const server = createServer((request, response) => {
    const key = request.url.split("?")[0];
    const file = files.get(key);
    if (!file || !["GET", "HEAD"].includes(request.method) || request.headers.host !== `127.0.0.1:${server.address().port}`) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = readFileSync(file);
      const ext = extname(file);
      if (ext === ".html") {
        response.setHeader("Content-Security-Policy", policy(key, body.toString()) + "; base-uri 'none'; form-action 'none'");
      }
      response.writeHead(200, {
        "Content-Type": types[ext], "Content-Length": body.length, "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer",
      });
      response.end(request.method === "HEAD" ? undefined : body);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

if (import.meta.main) console.log((await serveWeb(4175)).url + "/inicio");
