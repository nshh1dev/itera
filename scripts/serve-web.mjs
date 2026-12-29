import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { framePolicy, integrity } from "./browser-policy.mjs";
import { verifyRelease } from "./web-release.mjs";

const types = {
  ".html": "text/html; charset=utf-8", ".txt": "text/x-component; charset=utf-8",
  ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
  ".wasm": "application/wasm", ".zip": "application/zip", ".py": "text/plain; charset=utf-8",
};

function policy(path, html) {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]).filter(Boolean);
  if (path === "frame.html") return framePolicy(scripts[0]);
  const hashes = scripts.map(script => `'${integrity(script)}'`).join(" ");
  return `default-src 'self'; script-src 'self' ${hashes}; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; frame-ancestors 'none'`;
}

function site(name) {
  const { root, report } = verifyRelease(name);
  const files = new Map();
  for (const file of report.files) {
    const key = "/" + file.path;
    if (!Object.hasOwn(types, extname(key))) throw new Error("Tipo de archivo sin revisar: " + key);
    files.set(key, file);
    if (key.endsWith(".html") && key !== "/frame.html") files.set(key === "/index.html" ? "/" : key.slice(0, -5), file);
  }
  return { root, files, storage: report.storage };
}

// El cambio de carpeta solo se usa en ensayos locales, nunca mediante HTTP.
export async function serveWeb(port = 0, name) {
  let current = site(name);
  function switchRelease(next) {
    const candidate = site(next);
    if (candidate.storage !== current.storage) throw new Error("La otra entrega no usa la misma versión del cuaderno.");
    current = candidate;
  }
  const server = createServer((request, response) => {
    const key = request.url.split("?")[0];
    if (!["GET", "HEAD"].includes(request.method) || request.headers.host !== `127.0.0.1:${server.address().port}`) {
      response.writeHead(404).end();
      return;
    }
    const found = current.files.get(key);
    const file = found ?? (!extname(key) || request.headers["sec-fetch-dest"] === "document" ? current.files.get("/404.html") : null);
    if (!file) return response.writeHead(404, { "Cache-Control": "no-store" }).end();
    try {
      const body = readFileSync(join(current.root, file.path));
      if (integrity(body) !== file.integrity) throw new Error("El archivo cambió después de la revisión.");
      const ext = extname(file.path);
      if (ext === ".html") {
        response.setHeader("Content-Security-Policy", policy(file.path, body.toString()) + "; base-uri 'none'; form-action 'none'");
        if (file.path !== "frame.html") response.setHeader("X-Frame-Options", "DENY");
      }
      const etag = `"${file.integrity}"`;
      const immutable = /^\/_next\/static\/(chunks|media)\//.test(key);
      response.setHeader("Cache-Control", immutable ? "public, max-age=31536000, immutable" : "no-cache");
      response.setHeader("ETag", etag);
      response.setHeader("X-Content-Type-Options", "nosniff");
      response.setHeader("Referrer-Policy", "no-referrer");
      response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
      if (found && request.headers["if-none-match"] === etag) return response.writeHead(304).end();
      response.writeHead(found ? 200 : 404, { "Content-Type": types[ext], "Content-Length": body.length });
      response.end(request.method === "HEAD" ? undefined : body);
    } catch { response.writeHead(503, { "Cache-Control": "no-store" }).end(); }
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}`, switchRelease };
}

if (import.meta.main) console.log((await serveWeb(4175, process.argv[2])).url + "/inicio");
