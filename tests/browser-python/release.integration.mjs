import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { serveWeb } from "../../scripts/serve-web.mjs";
import { verifyRelease } from "../../scripts/web-release.mjs";
import { engines, records } from "./playwright.mjs";

const { name, report } = verifyRelease();
const { url, server, switchRelease } = await serveWeb(0, name);
after(() => server.close());
const button = (page, name) => page.getByRole("button", { name, exact: true });
const ready = page => expect(page.getByText("Python listo")).toBeVisible({ timeout: 60000 });
const program = "/ejercicios/pares-de-botas";

test("la carpeta sirve todas las direcciones y solo los recursos del manifiesto", async () => {
  const paths = report.pages.filter(path => path.startsWith("ejercicios/"));
  assert.equal(paths.length, 433);
  assert.equal(report.files.filter(file => file.path.startsWith("banco/")).length, 136);
  assert.equal(report.files.some(file => /(^|\/)\.|\.(?:map|ts|tsx)$/.test(file.path)), false);
  for (const path of paths) {
    const response = await fetch(`${url}/${path}`, { method: "HEAD" });
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("content-type"), "text/html; charset=utf-8");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.has("set-cookie"), false);
  }
  const head = path => fetch(url + path, { method: "HEAD" });
  const frame = await head("/frame.html");
  assert.equal(frame.headers.has("x-frame-options"), false);
  assert.match(frame.headers.get("content-security-policy"), /connect-src 'none'; frame-ancestors 'self'; sandbox allow-scripts/);
  assert.equal((await head("/runtime/pyodide.asm.wasm")).headers.get("content-type"), "application/wasm");
  const font = report.files.find(file => file.path.endsWith(".woff"));
  const asset = await head("/" + font.path);
  assert.equal(asset.headers.get("content-type"), "font/woff");
  assert.match(asset.headers.get("cache-control"), /immutable/);
  const home = await head("/inicio");
  assert.equal(home.headers.get("cache-control"), "no-cache");
  const repeat = await fetch(url + "/inicio", { headers: { "If-None-Match": home.headers.get("etag") } });
  assert.equal(repeat.status, 304);
  const missing = await fetch(url + "/ejercicios/no-existe");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /No encontramos esta página/);
  for (const path of ["/revision.json", "/catalogo.json", "/runtime/ausente.wasm", "/api/ejercicios"]) {
    const response = await fetch(url + path);
    assert.equal(response.status, 404);
    if (path.endsWith(".wasm")) assert.equal(await response.text(), "");
  }
});

for (const engine of engines) {
  test(engine.name() + " · entradas estáticas y navegación a petición", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage();
    page.setDefaultTimeout(15000);
    const paths = [];
    page.on("request", r => paths.push(new URL(r.url()).pathname));
    for (const [source, destination] of [["/", "/inicio"], ["/ejercicios", "/rutas"], ["/rutas/desde-cero", "/rutas/desde-cero"]]) {
      await page.goto(url + source);
      await page.waitForURL(url + destination);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.waitForLoadState("networkidle");
    }
    assert.deepEqual(paths.filter(path => /^(?:\/(?:runtime|banco|ejercicios)\/|\/manifest.json|\/frame.html)|\.txt$/.test(path)), []);
    assert.deepEqual(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map(r => r.scope)), []);
  });

  test(engine.name() + " · reintentar la ficha no duplica ni sustituye la práctica", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(15000);
    const sessions = async () => (await records(page, "entries")).filter(row => row.kind === "training");
    await page.goto(url + "/entrenamiento");
    await page.getByLabel("Modalidad").selectOption("Predecir");
    await page.getByRole("combobox", { name: "Tema" }).selectOption("estado");
    const begin = button(page, "Empezar reto");
    await page.route("**/banco/*", route => route.abort(), { times: 1 });
    await begin.click();
    await expect(page.getByText(/No se pudo cargar el reto/)).toBeVisible();
    assert.deepEqual(await sessions(), []);
    await begin.click();
    await ready(page);
    const answer = page.getByRole("textbox", { name: "Tu predicción" });
    await answer.fill("4918");
    await expect(page.getByText("Guardado en este navegador", { exact: true })).toBeVisible();
    const before = await sessions();
    assert.equal(before.length, 1);
    // Incluso un JSON válido con idéntica identidad debe pertenecer a esta entrega.
    await page.route("**/banco/*", async route => {
      const original = await route.fetch();
      await route.fulfill({ json: { ...await original.json(), title: "Otra entrega" } });
    }, { times: 1 });
    await page.reload();
    await button(page, "Reintentar carga del reto").click();
    await expect(answer).toHaveValue("4918");
    await ready(page);
    assert.deepEqual(await sessions(), before);
    assert.deepEqual(await records(page, "attempts"), []);
  });
}

test("actualizar espera al veredicto y al borrador; una versión incompatible permite descargar la copia", async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(15000);
  await page.addInitScript(() => {
    if (window === window.top) localStorage.setItem("itera:workspace", JSON.stringify({ simple: true }));
  });
  const code = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  const update = button(page, "Actualizar");
  const focus = () => page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const saved = () => expect(page.getByText("Guardado en este navegador", { exact: true })).toBeVisible();
  await page.goto(url + program);
  await ready(page);
  await code.fill("pares = int(input())\nprint(pares + pares)");
  await saved();
  await page.evaluate(() => {
    const post = MessagePort.prototype.postMessage;
    MessagePort.prototype.postMessage = function (...args) {
      if (args[0]?.type !== "start") return post.apply(this, args);
      MessagePort.prototype.postMessage = post;
      window.resume = () => post.apply(this, args);
    };
  });
  await button(page, "Comprobar solución").click();
  await page.waitForFunction(() => !!window.resume);
  const other = { id: "f".repeat(32), storage: report.storage };
  await page.route("**/version.json", route => route.fulfill({ json: other }));
  await focus();
  await expect(update).toBeVisible();
  await expect(update).toBeDisabled();
  await button(page, "Más tarde").click();
  await expect(update).toHaveCount(0);
  await page.evaluate(() => window.resume());
  // «Más tarde» ya devolvió el control al alumno. No robarle el foco al terminar.
  await expect(page.locator(".workspace-next")).toBeVisible({ timeout: 60000 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const progress = await records(page, "progress");
  assert.equal(progress.length, 1);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name !== "drafts") return put.apply(this, args);
      IDBObjectStore.prototype.put = put;
      throw new DOMException("Simulación", "QuotaExceededError");
    };
  });
  await code.fill("# borrador pendiente");
  await expect(button(page, "Reintentar guardado")).toBeVisible();
  await focus();
  await expect(update).toBeDisabled();
  other.storage++;
  await focus();
  const download = page.waitForEvent("download");
  await button(page, "Descargar copia").click();
  const copy = JSON.parse(await readFile(await (await download).path(), "utf8"));
  assert.equal(copy.unsaved.files[0].content, "# borrador pendiente");
  await expect(update).toHaveCount(0);
  await button(page, "Reintentar guardado").click();
  await saved();
  other.storage--;
  await focus();
  await expect(update).toBeEnabled();
  await Promise.all([page.waitForEvent("domcontentloaded"), update.click()]);
  await expect(code).toHaveValue("# borrador pendiente");
  assert.deepEqual(await records(page, "progress"), progress);
  assert.equal((await records(page, "attempts")).length, 1);
});

// Con una entrega anterior real se cambia la carpeta, no el origen ni IndexedDB.
if (process.env.ITERA_WEB_PREVIOUS) test("dos entregas locales: avanzar y volver atrás sin mezclar el trabajo", async t => {
  const previous = verifyRelease(process.env.ITERA_WEB_PREVIOUS);
  assert.notEqual(previous.report.id, report.id);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(15000);
  const code = page.getByRole("textbox", { name: "Editor sencillo de Python" });
  const saved = () => expect(page.getByText("Guardado en este navegador", { exact: true })).toBeVisible();
  switchRelease(previous.name);
  await page.goto(url + program);
  await button(page, "Editor sencillo").click();
  await code.fill("pares = int(input())\nprint(pares + pares)");
  await saved();
  await ready(page);
  await button(page, "Comprobar solución").click();
  await button(page, "Revisar mi código").click({ timeout: 60000 });
  const attempts = await records(page, "attempts");
  const progress = await records(page, "progress");
  assert.equal(progress.length, 1);
  switchRelease(name);
  await page.reload();
  await expect(code).toHaveValue(/pares \+ pares/);
  await ready(page);
  await code.fill("# creado en la nueva entrega");
  await saved();
  switchRelease(previous.name);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await Promise.all([page.waitForEvent("domcontentloaded"), button(page, "Actualizar").click()]);
  await expect(code).toHaveValue("# creado en la nueva entrega");
  await ready(page);
  assert.deepEqual(await records(page, "attempts"), attempts);
  assert.deepEqual(await records(page, "progress"), progress);
  switchRelease(name);
});
