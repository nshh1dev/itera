import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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
  test(engine.name() + " · cuaderno de Rutas, diagnóstico, copia y perfiles independientes", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
    const { problems, paths } = trace(context);
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await page.goto(url + "/inicio");
    await page.getByRole("link", { name: "Diagnóstico opcional" }).click();
    const answers = page.getByRole("textbox");
    await answers.nth(0).fill("abrir\npasar");
    await button(page, "Comprobar respuesta").nth(0).click();
    await expect(page.getByText("Coincide con el ejemplo.")).toBeVisible();
    await answers.nth(1).fill("5");
    // Al aparecer la sugerencia, Next precarga la ruta. Recargar en mitad
    // de esa lectura cancela la petición en WebKit y oculta el resultado de
    // la prueba de persistencia tras un error de red.
    const suggestion = page.waitForEvent("requestfinished", request =>
      /^\/rutas\/desde-cero\/.*__PAGE__\.txt$/.test(new URL(request.url()).pathname));
    await button(page, "Comprobar respuesta").nth(1).click();
    await expect(page.getByText("Ruta sugerida: Desde cero")).toBeVisible();
    await page.getByRole("link", { name: "Abrir la ruta sugerida" }).scrollIntoViewIfNeeded();
    await suggestion;
    await page.reload();
    await expect(answers.nth(1)).toHaveValue("5");
    assert.deepEqual(await records(page, "attempts"), []);
    assert.deepEqual(await records(page, "progress"), []);
    assert.deepEqual(await records(page, "drafts"), []);
    await page.getByRole("link", { name: "Abrir la ruta sugerida" }).click();
    const card = page.locator("#paso-python-logica-a01-1");
    await expect(card).toBeVisible();
    assert.ok(!paths.some(path => /^\/(runtime\/|frame.html|manifest.json)/.test(path)));
    await button(page, "Guardar en favoritos: Señales en el muelle").click();
    await expect(button(page, "Quitar de favoritos: Señales en el muelle")).toBeVisible();
    await card.click();
    await button(page, "Editor sencillo").click();
    await ready(page);
    await expect(button(page, "Quitar de favoritos: Señales en el muelle")).toBeVisible();
    await button(page, "Ejecutar ejemplos").click();
    await expect(page.getByText(/Primera diferencia/).first()).toBeVisible(wait);
    await editor(page).fill("# edición 75291");
    await saved(page);
    await button(page, "Ejecutar ejemplos").click();
    await expect(page.getByText(/solo se ejecuta la plantilla original/)).toBeVisible();
    await page.getByRole("tab", { name: "Apuntes" }).click();
    await page.getByLabel("Mi apunte de este ejercicio").fill(note);
    await saved(page);
    await page.getByRole("link", { name: "Volver a la ruta" }).click();
    await expect(card).toContainText("Con borrador");
    await page.getByRole("link", { name: "Inicio", exact: true }).click();
    await page.getByRole("link", { name: "Retomar" }).click();
    await expect(editor(page)).toHaveValue("# edición 75291");
    await ready(page);
    await page.goto(url + "/progreso");
    await expect(page.getByText(note, { exact: true }).first()).toBeVisible();
    await expect(page.getByText("0 de 2 ejercicios superados")).toBeVisible();
    await page.getByLabel("Meta semanal de Rutas").selectOption("3");
    await expect(page.getByLabel("Meta semanal de Rutas")).toHaveValue("3");
    await expect(page.getByLabel("Meta semanal de Modo infinito")).toHaveValue("0");
    await page.getByRole("link", { name: "Configuración" }).click();
    await expect(page.getByLabel("Recordarme en Inicio")).toBeChecked();
    await page.getByLabel("Recordarme en Inicio").click();
    await expect(page.getByText("Preferencia guardada.")).toBeVisible();
    const download = page.waitForEvent("download");
    await button(page, "Descargar mi progreso").click();
    const copy = JSON.parse(await readFile(await (await download).path(), "utf8"));
    assert.equal(copy.reminders, false);
    assert.equal(copy.drafts[0].note, note);
    assert.equal(copy.entries.filter(item => item.kind === "diagnosis").length, 2);
    assert.equal(copy.entries.filter(item => item.kind === "favorite" && item.active).length, 1);
    assert.equal(copy.attempts.length, 1);
    assert.deepEqual(copy.progress, []);
    await page.reload();
    await expect(button(page, "Descargar mi progreso")).toBeEnabled();
    await expect(page.getByLabel("Recordarme en Inicio")).not.toBeChecked();
    const fresh = await browser.newPage({ viewport: { width: 320, height: 680 }, colorScheme: "dark" });
    for (const path of ["/inicio", "/rutas", "/rutas/desde-cero", "/diagnostico", "/entrenamiento", "/configuracion", "/progreso"]) {
      await fresh.goto(url + path);
      await expect(fresh.locator("h1").first()).toBeVisible();
      assert.equal(await fresh.evaluate(() => document.documentElement.scrollWidth), 320, path);
    }
    await expect(fresh.getByText(/Usa la estrella/)).toBeVisible();
    assert.deepEqual(await records(fresh, "entries"), []);
    assert.deepEqual(await records(fresh, "drafts"), []);
    assert.deepEqual(problems, []);
  });

  test(engine.name() + " · Modo infinito: confirmar A, editar B, respuesta tardía de A y otra pestaña", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
    const { problems } = trace(context);
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await page.goto(url + "/entrenamiento");
    await button(page, "Más difícil").click();
    await button(page, "Más fácil").click();
    await page.getByLabel("Modalidad").selectOption("Predecir");
    await page.getByRole("combobox", { name: "Tema" }).selectOption("estado");
    await expect(page.getByText("Una sola opción")).toBeVisible();
    assert.deepEqual(await records(page, "entries"), []);
    await button(page, "Empezar reto").click();
    await ready(page);
    const answer = tab => tab.getByRole("textbox", { name: "Tu predicción" });
    await answer(page).fill("0");
    await saved(page);
    await button(page, "Guardar en favoritos").click();
    await expect(button(page, "Quitar de favoritos")).toBeVisible();
    const second = await context.newPage();
    await second.goto(url + "/entrenamiento");
    await expect(answer(second)).toHaveValue("0");
    await ready(second);
    await button(second, "Otro reto").click();
    await expect(second.getByRole("combobox", { name: "Tema" })).toHaveValue("estado");
    // Retener únicamente el arranque del siguiente worker. El intérprete real
    // procesa el mensaje original una vez que B ya tiene un borrador.
    await page.evaluate(() => {
      const post = MessagePort.prototype.postMessage;
      MessagePort.prototype.postMessage = function (...args) {
        if (args[0]?.type !== "start") return post.apply(this, args);
        MessagePort.prototype.postMessage = post;
        window.continueAttempt = () => post.apply(this, args);
      };
    });
    await button(page, "Comprobar predicción").evaluate(node => { node.click(); node.click(); });
    await page.waitForFunction(() => !!window.continueAttempt);
    const [pending] = await records(page, "attempts");
    assert.equal(pending.ref.activity, "T123");
    assert.equal(pending.status, "running");
    await button(page, "Otro reto").click();
    await page.getByRole("combobox", { name: "Tema" }).selectOption("decisiones");
    await button(page, "Confirmar cambio").click();
    await expect(answer(page)).toHaveValue("");
    await answer(page).fill("75291");
    await saved(page);
    await page.evaluate(() => window.continueAttempt());
    await expect.poll(async () => (await records(page, "attempts"))[0]?.status, wait).toBe("failed");
    await expect(answer(page)).toHaveValue("75291");
    await expect(page.getByText("La salida difiere de tu predicción.")).toHaveCount(0);
    await button(second, "Confirmar cambio").click();
    await expect(second.getByText(/El reto cambió en otra pestaña/)).toBeVisible();
    await ready(page);
    await second.reload();
    await expect(answer(second)).toHaveValue("75291");
    await ready(second);
    const sessions = (await records(page, "entries")).filter(item => item.kind === "training");
    assert.equal(sessions.length, 2);
    assert.equal(sessions.find(item => item.status === "active").ref.activity, "T124");
    assert.equal(sessions.find(item => item.status === "skipped").ref.session, pending.ref.session);
    const attempts = await records(page, "attempts");
    assert.equal(attempts.length, 1);
    assert.equal(attempts[0].ref.session, pending.ref.session);
    assert.equal(attempts[0].files[0].content, "0");
    assert.deepEqual(await records(page, "progress"), []);
    await page.goto(url + "/progreso");
    await expect(page.getByText("Prácticas: 2 · Saltadas: 1")).toBeVisible();
    await page.locator('a[href="/entrenamiento#' + pending.ref.session + '"]').first().click();
    await expect(answer(page)).toHaveValue("0");
    await ready(page);
    assert.deepEqual(problems, []);
  });

  test(engine.name() + " · actualización compatible, versión retirada y otra práctica sin heredar datos", async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(12000);
    await page.goto(url + "/progreso");
    await expect(page.getByText("0 de 2 ejercicios superados")).toBeVisible();
    // Perfil ficticio anterior: mismo ejercicio, título anterior, y una
    // práctica del mismo reto con una versión que la nueva entrega retiró.
    await page.evaluate(({ corrected, note }) => new Promise((resolve, reject) => {
      const open = indexedDB.open("itera-personal");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction(["drafts", "progress", "entries"], "readwrite");
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        const route = { edition: "excursion-v1", mode: "route", activity: "pares-de-botas", variant: "python", session: null, version: 1 };
        const old = { edition: "python-web-p1-v1", mode: "training", activity: "T123", variant: "python", session: "retirada", version: 17 };
        for (const ref of [route, old]) {
          const key = JSON.stringify([ref.edition, ref.mode, ref.activity, ref.variant, ref.session, ref.version]);
          const entries = tx.objectStore("entries");
          const title = ref === route ? "Título anterior" : "Mi predicción anterior";
          entries.put({ kind: "visit", ref, title, openedAt: "2026-01-01T12:00:00Z" }, "visit:" + key);
          entries.put({ kind: "favorite", ref, active: true }, "favorite:" + key);
          if (ref === old) entries.put({ kind: "training", ref, status: "active" }, "training:" + key);
          else tx.objectStore("progress").put({ ref, checks: 1, firstPass: "previo", lastAttempt: "previo" }, key);
          tx.objectStore("drafts").put({ id: ref.activity, key, ref, revision: 2, changed: 3, note,
            files: [ref === route ? { path: "main.py", content: corrected } : { path: "respuesta.txt", content: "84" }] });
        }
        db.close();
      };
    }), { corrected, note });
    await page.goto(url + program);
    await button(page, "Editor sencillo").click();
    await expect(editor(page)).toHaveValue(corrected);
    await expect(button(page, "Quitar de favoritos: Botas para la excursión")).toBeVisible();
    await expect(page.locator(".workspace-next")).toBeVisible();
    await page.getByRole("tab", { name: "Apuntes" }).click();
    await expect(page.getByLabel("Mi apunte de este ejercicio")).toHaveValue(note);
    await ready(page);
    await page.goto(url + "/entrenamiento");
    await expect(page.getByText(/Esta versión ya no está disponible/)).toBeVisible();
    await page.getByLabel("Modalidad").selectOption("Predecir");
    await page.getByRole("combobox", { name: "Tema" }).selectOption("estado");
    await button(page, "Confirmar cambio").click();
    await expect(page.getByRole("textbox", { name: "Tu predicción" })).toHaveValue("");
    await ready(page);
    await page.goto(url + "/progreso");
    await expect(page.getByText("1 de 2 ejercicios superados")).toBeVisible();
    await expect(page.getByText("Ficha retirada. Conservas tu trabajo.")).toBeVisible();
    await expect(page.getByRole("link", { name: /Mi predicción anterior/ })).toHaveCount(0);
    await button(page, "Quitar de favoritos: Mi predicción anterior").click();
    await expect(button(page, "Quitar de favoritos: Mi predicción anterior")).toHaveCount(0);
    const drafts = await records(page, "drafts");
    assert.equal(drafts.find(item => item.ref.session === "retirada").files[0].content, "84");
    assert.equal(drafts.length, 2);
  });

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
