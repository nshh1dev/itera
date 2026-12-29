import assert from "node:assert/strict";
import { resolve } from "node:path";
import { after, test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { serveWeb } from "../../scripts/serve-web.mjs";
import { engines } from "./playwright.mjs";

const { url, server } = await serveWeb();
after(() => server.close());
const program = "/ejercicios/pares-de-botas";
const fn = "/ejercicios/plazas-del-refugio";
const starting = "pares = int(input())\nprint(pares)";
const corrected = "pares = int(input())\nprint(pares + pares)";
const answer = "def solve(literas):\n    return literas * 2";
const note = "Nota ficticia del cuaderno 75291";
const wait = { timeout: 60000 };
const button = (page, name) => page.getByRole("button", { name });
const editor = page => page.getByRole("textbox", { name: "Editor sencillo de Python" });
const saved = page => expect(page.getByText("Guardado en este navegador", { exact: true })).toBeVisible();
const ready = page => expect(page.getByText("Python listo")).toBeVisible(wait);

async function records(page, key) {
  return page.evaluate(key => new Promise((resolve, reject) => {
    const open = indexedDB.open("itera-personal");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction(key).objectStore(key).getAll();
      read.onsuccess = () => resolve(read.result);
      read.onerror = () => reject(read.error);
      db.close();
    };
  }), key);
}

function trace(context) {
  const problems = [];
  const paths = [];
  context.on("page", page => page.on("pageerror", error => problems.push(error.message)));
  context.on("response", response => {
    if (response.status() >= 400) problems.push(response.status() + " " + response.url());
  });
  context.on("request", request => {
    const { origin, pathname, search } = new URL(request.url());
    paths.push(pathname);
    if (origin !== url || !["GET", "HEAD"].includes(request.method()) || request.postData() !== null ||
        (search && !/^\?_rsc=[\w-]+$/.test(search)) || request.headers().cookie ||
        /\/api\/|sesion|registro|75291|print\(|literas/.test(decodeURIComponent(request.url()))) {
      problems.push(request.method() + " " + pathname.slice(0, 120));
    }
  });
  return { problems, paths };
}

for (const engine of engines) {
  test(engine.name() + " · los 13 proyectos, reapertura, pruebas, guardado y modos de entrenamiento", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
    const { problems } = trace(context);
    const page = await context.newPage();
    await page.addInitScript(() => {
      if (window === window.top) localStorage.setItem("itera:workspace", JSON.stringify({ simple: true }));
    });
    await page.goto(url + "/rutas");
    const projects = await page.locator('a[id^="paso-python-logica-"]').evaluateAll(links => links.map(link => link.href));
    assert.equal(projects.length, 13);
    async function finishTrial(action) {
      await button(page, action).click();
      await expect(page.getByText("Probando tu idea…")).toBeVisible();
      await expect(page.getByText("Probando tu idea…")).toBeHidden(wait);
      const attempt = (await records(page, "attempts")).sort((a, b) => a.started.localeCompare(b.started)).at(-1);
      assert.equal(attempt.purpose, "example");
      assert.ok(["passed", "failed"].includes(attempt.status), attempt.status);
      return attempt;
    }
    const select = page.getByLabel("Archivo del proyecto", { exact: true });
    const source = page.getByRole("textbox", { name: /Editor sencillo de/ });
    // Tras recargar, el borrador aparece antes de que termine la descarga.
    // Cambiar entonces de ficha aborta las peticiones y WebKit registra errores.
    async function reopenTrial() {
      await page.reload();
      await ready(page);
    }
    for (const href of projects) {
      await page.goto(href);
      await ready(page);
      assert.equal(await button(page, "Comprobar solución").count(), 0);
      const attempt = await finishTrial("Ejecutar ejemplos");
      assert.equal(attempt.status, "failed", href);
      assert.ok(attempt.files.every(file => !file.readOnly && file.path !== "estado.json"));
      if (await button(page, "Ejecutar mis pruebas").count()) await finishTrial("Ejecutar mis pruebas");
      if (href.endsWith("c10-5")) {
        await select.selectOption("reglas.py");
        await source.fill((await source.inputValue()).replace("precio < saldo", "precio <= saldo"));
        await saved(page);
        const fixed = await finishTrial("Ejecutar ejemplos");
        assert.equal(fixed.status, "passed");
        await select.selectOption("pruebas.py");
        await source.fill(await source.inputValue() + "\nassert pagar(2, 2) == 2");
        await saved(page);
        assert.equal((await finishTrial("Ejecutar mis pruebas")).status, "failed");
        await expect(page.getByRole("heading", { name: "Falló una aserción", exact: true })).toBeVisible();
        await source.fill("# borrador independiente");
        await saved(page);
        await button(page, "Ejecutar mis pruebas").click();
        await expect(page.getByText(/Puedes guardar otros cambios/)).toBeVisible();
        await reopenTrial();
        await select.selectOption("reglas.py");
        await expect(source).toHaveValue(/precio <= saldo/);
        await select.selectOption("pruebas.py");
        await expect(source).toHaveValue("# borrador independiente");
      }
      if (href.endsWith("c11-5")) {
        await select.selectOption("archivo.py");
        await expect(source).toHaveAttribute("readonly", "");
        await select.selectOption("main.py");
        await source.fill((await source.inputValue()).replace('ficha = {"saldo": 2}', "ficha = cargar()"));
        await saved(page);
        const fixed = await finishTrial("Ejecutar ejemplos");
        assert.equal(fixed.status, "passed");
        assert.deepEqual(fixed.files.map(file => file.path), ["main.py"]);
        await page.getByRole("tab", { name: "Herramientas" }).click();
        await button(page, /Probar mis datos/).click();
        await page.getByLabel("Mi predicción").fill("1");
        assert.equal((await finishTrial("Probar mi caso")).status, "passed");
      }
    }
    for (const [slug, candidate] of [["T121", "a---b"], ["T122", "acbca"]]) {
      await page.goto(url + "/ejercicios/" + slug);
      await ready(page);
      assert.equal((await finishTrial("Probar propuesta")).status, "failed");
      await editor(page).fill('print("' + candidate + '")');
      await saved(page);
      await finishTrial("Probar propuesta");
      await expect(page.getByText("Encontraste un contraejemplo.")).toBeVisible();
      await finishTrial("Comprobar solución");
      await expect(page.getByText("Contraejemplo comprobado.")).toBeVisible();
      assert.equal(await page.getByRole("dialog").count(), 0);
    }
    for (const slug of ["T123", "T124"]) {
      await page.goto(url + "/ejercicios/" + slug);
      await ready(page);
      const answer = page.getByRole("textbox", { name: "Tu predicción" });
      await answer.fill("print(1)");
      await saved(page);
      await button(page, "Comprobar predicción").click();
      await expect(page.getByText(/Escribe tu predicción con un número/)).toBeVisible();
      await answer.fill("0");
      await saved(page);
      const attempt = await finishTrial("Comprobar predicción");
      assert.deepEqual(attempt.files, [{ path: "respuesta.txt", content: "0" }]);
      assert.equal(attempt.status, "failed");
      const actual = await page.locator(".result-value pre").first().textContent();
      await answer.fill(actual.trimEnd());
      await saved(page);
      assert.equal((await finishTrial("Comprobar predicción")).status, "passed");
      await reopenTrial();
      await expect(answer).toHaveValue(actual.trimEnd());
    }
    assert.deepEqual(await records(page, "progress"), []);
    assert.deepEqual(problems, []);
  });

  test(engine.name() + " · recorrido local, reintento, primera diferencia, ayudas y progreso", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
    const { problems, paths } = trace(context);
    const page = await context.newPage();
    await page.goto(url + "/inicio");
    await expect(page.getByText("0 de 2 ejercicios superados")).toBeVisible();
    await page.getByRole("link", { name: /Ver mi ruta/ }).click();
    await expect(page.locator("#paso-pares-de-botas")).toBeVisible();
    assert.ok(!paths.some(path => /^\/(runtime\/|frame.html|manifest.json)/.test(path)));
    // Mantener la primera descarga pendiente mientras el editor ya funciona.
    const gate = Promise.withResolvers();
    await page.route("**/manifest.json", async route => {
      await gate.promise;
      await route.abort();
    }, { times: 1 });
    await page.click("#paso-pares-de-botas");
    const check = button(page, "Comprobar solución");
    await expect(page.getByText("Antes de resolver", { exact: true })).toBeVisible();
    await expect(page.getByText(/Cargando Python/)).toBeVisible();
    await expect(check).toBeDisabled();
    const monaco = page.locator(".monaco-editor .view-lines").first();
    await monaco.waitFor();
    await monaco.click();
    await page.keyboard.insertText("75291");
    await saved(page);
    await button(page, "Editor sencillo").click();
    await expect(editor(page)).toHaveValue(/75291/);
    gate.resolve();
    await expect(button(page, "Reintentar carga")).toBeVisible();
    await editor(page).fill(starting);
    await saved(page);
    await editor(page).press("Control+Enter");
    await expect(check).toBeDisabled();
    assert.deepEqual(await records(page, "attempts"), []);
    await button(page, "Reintentar carga").click();
    await ready(page);
    await expect(editor(page)).toHaveValue(starting);
    await editor(page).fill("pares = int(input())\nprint(pares / 2)");
    await saved(page);
    await check.click();
    await expect(page.getByText(/solo comprueba el cálculo de la plantilla/)).toBeVisible();
    assert.deepEqual(await records(page, "attempts"), []);
    await editor(page).fill(starting);
    await saved(page);
    await button(page, "Teoría y objetivos").click();
    await expect(page.getByText(/Un grupo puede contener/).first()).toBeVisible();
    await page.getByRole("tab", { name: "Apuntes" }).click();
    await page.getByLabel("Mi apunte de este ejercicio").fill(note);
    await saved(page);
    await page.getByRole("tab", { name: "Ayudas" }).click();

    // Un intento por envío. El resultado queda unido a la foto enviada.
    await check.evaluate(button => { button.click(); button.click(); });
    await button(page, "Detener").waitFor();
    await editor(page).fill(corrected);
    await saved(page);
    await expect(page.getByText(/Primera diferencia/).first()).toBeVisible(wait);
    await expect(page.locator("#workspace-results")).toContainText("Tu salida: 3");
    await expect(page.locator("#workspace-results")).toContainText("Se esperaba: 6");
    await expect(page.getByText("El editor tiene cambios")).toBeVisible();
    await expect(editor(page)).toBeFocused();
    const attempts = await records(page, "attempts");
    assert.equal(attempts.length, 1);
    assert.equal(attempts[0].files[0].content, starting);
    assert.equal(attempts[0].status, "failed");
    await editor(page).press("Control+Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("¡Lo lograste!", wait);
    await button(page, "Revisar mi código").click();
    await expect(editor(page)).toBeFocused();
    const first = await records(page, "progress");
    assert.equal(first[0].assisted, false);
    assert.equal(first[0].checks, 2);
    await button(page, "Ver solución explicada").click();
    await expect(page.getByText(/Hay tantas derechas/)).toBeVisible();
    assert.deepEqual(await records(page, "progress"), first);
    assert.deepEqual((await records(page, "entries"))[0].opened, ["solution"]);

    await page.locator(".workspace-next").click();
    await page.waitForURL(url + fn);
    await expect(editor(page)).toHaveValue(/def solve/);
    await button(page, "Mostrar una pista").click();
    await expect(page.getByText(/Piensa en la plaza/)).toBeVisible();
    await button(page, "Ver solución explicada").click();
    await expect(page.getByText(/Cada litera aporta dos/)).toBeVisible();
    assert.deepEqual(await records(page, "progress"), first);
    const help = (await records(page, "entries")).find(item => item.ref.activity === "plazas-del-refugio");
    assert.deepEqual(help.opened, ["hint:0", "solution"]);
    await ready(page);
    await editor(page).fill(answer);
    await saved(page);
    await page.close();

    const next = await context.newPage();
    await next.goto(url + "/");
    await next.getByRole("link", { name: /Retomar/ }).click();
    await next.waitForURL(url + fn);
    await expect(editor(next)).toHaveValue(answer);
    await ready(next);
    await button(next, "Comprobar solución").click();
    await expect(next.getByRole("dialog")).toContainText("¡Ruta completada!", wait);
    await next.getByRole("dialog").getByRole("link").click();
    await expect(next.getByText("2 de 2 ejercicios superados")).toBeVisible();
    await next.getByRole("link", { name: "Progreso", exact: true }).click();
    await expect(next.getByText(/Superado sin ayuda/)).toBeVisible();
    await expect(next.getByText(/Superado con ayuda/)).toBeVisible();
    const reopened = await context.newPage();
    // Recargar mientras todavía falta el intérprete. Solo se recupera el borrador.
    const leave = Promise.withResolvers();
    const downloading = reopened.waitForRequest("**/manifest.json");
    await reopened.route("**/manifest.json", async route => {
      await leave.promise;
      await route.abort();
    }, { times: 1 });
    await reopened.goto(url + program);
    await expect(editor(reopened)).toHaveValue(corrected);
    await downloading;
    // Dejar que Next termine la precarga de los enlaces antes de interrumpir
    // exclusivamente la carga de Python. WebKit informa de peticiones abortadas.
    await expect.poll(() => reopened.evaluate(() => {
      const last = performance.getEntriesByType("resource").map(entry => entry.responseEnd);
      return performance.now() - Math.max(...last);
    })).toBeGreaterThan(500);
    await expect(button(reopened, "Comprobar solución")).toBeDisabled();
    await reopened.reload();
    leave.resolve();
    await expect(editor(reopened)).toHaveValue(corrected);
    await reopened.getByRole("tab", { name: "Apuntes" }).click();
    await expect(reopened.getByLabel("Mi apunte de este ejercicio")).toHaveValue(note);
    await ready(reopened);
    await expect(reopened.locator(".workspace-next")).toBeVisible();
    await expect(reopened.getByRole("dialog")).toHaveCount(0);
    await expect(reopened.locator("body")).not.toContainText(/JavaScript|TypeScript|Crear cuenta|Iniciar sesión/);
    assert.equal((await records(reopened, "attempts")).length, 3);
    assert.ok(paths.includes("/runtime/pyodide.asm.wasm"));
    assert.deepEqual(problems, []);
  });

  test(engine.name() + " · reintentar el guardado recupera el borrador o conserva ambas versiones", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.route("**/manifest.json", route => route.abort());
    await page.goto(url + program);
    await button(page, "Editor sencillo").click();
    await editor(page).fill(corrected);
    await saved(page);
    await page.getByRole("tab", { name: "Apuntes" }).click();
    await page.getByLabel("Mi apunte de este ejercicio").fill(note);
    await saved(page);

    // Impedir solo la primera apertura del cuaderno de cada recarga.
    await page.addInitScript(() => {
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function (name, ...args) {
        if (name !== "itera-personal") return open.call(this, name, ...args);
        IDBFactory.prototype.open = open;
        throw new DOMException("Simulación", "SecurityError");
      };
    });
    await page.reload();
    await button(page, "Reintentar guardado").click();
    await saved(page);
    await expect(editor(page)).toHaveValue(corrected);
    await page.getByRole("tab", { name: "Apuntes" }).click();
    await expect(page.getByLabel("Mi apunte de este ejercicio")).toHaveValue(note);

    await page.reload();
    await editor(page).fill(starting);
    await button(page, "Reintentar guardado").click();
    await saved(page);
    await expect(editor(page)).toHaveValue(starting);
    await button(page, "Comparar borradores").click();
    await expect(page.getByText(note)).toBeVisible();
    assert.equal((await records(page, "drafts")).length, 2);
  });

  test(engine.name() + " · teclado, tema oscuro, movimiento reducido y 320 px", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 320, height: 680 }, hasTouch: true, colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto(url + program);
    await expect(page.locator("html")).toHaveClass(/dark/);
    await button(page, "Ir al código").press("Enter");
    await button(page, "Editor sencillo").click();
    await editor(page).fill(corrected);
    await saved(page);
    await ready(page);
    await editor(page).press("Control+Enter");
    await button(page, "Detener").click();
    await expect(page.getByText(/Comprobación detenida/)).toBeVisible(wait);
    await page.keyboard.press("Escape");
    await expect(editor(page)).toBeFocused();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    assert.deepEqual(await records(page, "progress"), []);
    assert.equal((await records(page, "attempts"))[0].status, "cancelled");
    await expect(button(page, "Comprobar solución")).toBeEnabled();
  });
}

test("Chromium · el taller con zoom real al 200 %", async t => {
  const extension = resolve("tests/fixtures/browser-zoom");
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium", headless: true, viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1,
    args: ["--disable-extensions-except=" + extension, "--load-extension=" + extension],
  });
  t.after(() => context.close());
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker");
  const page = context.pages()[0];
  await page.goto(url + fn);
  await worker.evaluate(async url => {
    const [tab] = await globalThis.chrome.tabs.query({ url: url + "/*" });
    await globalThis.chrome.tabs.setZoom(tab.id, 2);
  }, url);
  await page.waitForFunction(() => innerWidth === 720 && devicePixelRatio === 2);
  await button(page, "Ir al código").click();
  await button(page, "Editor sencillo").click();
  await editor(page).fill(answer);
  await saved(page);
  await ready(page);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 720);
  await expect(button(page, "Comprobar solución")).toBeInViewport();
});
