import { framePolicy, integrity } from "./browser-policy.mjs";
import { readFileSync } from "node:fs";
import { pythonConceptParser } from "../src/server/execution/concept-parsers.ts";

const read = path => readFileSync(new URL(path, import.meta.url));
const bridge = read("../tests/browser-python/bridge.js").toString().replaceAll("\r\n", "\n");

export function pythonAssets(add) {
  add("/frame.html", Buffer.from(`<!doctype html><meta charset=utf-8><script>${bridge}</script>`), "text/html; charset=utf-8", framePolicy(bridge));
  const manifest = {};
  const local = new Map([
    ["worker.mjs", read("../tests/browser-python/worker.mjs")], ["run.py", read("../src/lib/python-driver.py")],
    ["concept.py", Buffer.from(pythonConceptParser)],
  ]);
  for (const [name, type] of Object.entries({
    "pyodide.mjs": "text/javascript", "pyodide.asm.mjs": "text/javascript",
    "pyodide.asm.wasm": "application/wasm", "python_stdlib.zip": "application/zip",
    "pyodide-lock.json": "application/json", "worker.mjs": "text/javascript", "run.py": "text/plain", "concept.py": "text/plain",
  })) {
    const bytes = local.get(name) ?? read(`../node_modules/pyodide/${name}`);
    manifest[name] = integrity(bytes);
    add(`/runtime/${name}`, bytes, type);
  }
  add("/manifest.json", Buffer.from(JSON.stringify(manifest)), "application/json");
}
