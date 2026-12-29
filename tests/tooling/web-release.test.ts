import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { inventory, nextAsset, verifyRelease } from "../../scripts/web-release.mjs";

const pages = new Set(["index", "inicio", "ejercicios/una-ficha"]);

test("la exportación limita las páginas y los segmentos de Next al catálogo de la revisión", () => {
  for (const path of ["index.html", "inicio.txt", "__next._tree.txt", "ejercicios/una-ficha.html",
    "ejercicios/una-ficha/__next.!grupo.ejercicios.$d$slug.__PAGE__.txt", "_next/static/id/_buildManifest.js",
    "_next/static/chunks/123-a.js", "_next/static/media/nunito-s.abc.ttf"]) {
    assert.equal(nextAsset(path, pages, "id"), true, path);
  }
  for (const path of ["admin.html", "registro.txt", "api/resultado.json", "ejercicios/otra/__next._tree.txt",
    ".env", ".local/inventory.json", "_next/server/app.js", "_next/static/chunks/123-a.js.map",
    "_next/static/otra/_buildManifest.js", "tests/worker.mjs", "public/monaco/vs/loader.js"]) {
    assert.equal(nextAsset(path, pages, "id"), false, path);
  }
  assert.throws(() => verifyRelease("../web-123456"), /identificador/);
});

test("el manifiesto usa rutas portables y detecta cambios incluso si se conserva el tamaño", t => {
  const root = mkdtempSync(join(tmpdir(), "itera-web-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "banco"));
  writeFileSync(join(root, "index.html"), "Inicio");
  const card = join(root, "banco", "T01.json");
  writeFileSync(card, "[1]");
  const first = inventory(root);
  assert.deepEqual(first.map(file => file.path), ["banco/T01.json", "index.html"]);
  assert.deepEqual(inventory(root), first);
  writeFileSync(card, "[2]");
  assert.equal(inventory(root)[0].bytes, first[0].bytes);
  assert.notEqual(inventory(root)[0].integrity, first[0].integrity);
});
