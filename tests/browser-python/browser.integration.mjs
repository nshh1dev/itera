import assert from "node:assert/strict";
import { test, after } from "node:test";
import { serve } from "./server.mjs";
import { samples } from "./samples.mjs";
import { engines, execute, finish, greeting, start } from "./playwright.mjs";

const { server, url } = await serve();
after(() => server.close());

for (const engine of engines) {
  test(engine.name(), async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const context = await browser.newContext();
    const page = await context.newPage();
    const requests = [];
    const errors = [];
    context.on("request", request => requests.push(request));
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(url);
    const editor = page.locator("#editor");
    const run = page.locator("#run");
    const correct = async () => {
      const { report, version } = await execute(page, "greeting");
      assert.equal(version, "3.14.2");
      assert.deepEqual(report, { stdout: greeting, stderr: "" });
    };

    await t.test("origen opaco, escritura antes de cargar Python y solo muestras cerradas", async () => {
      assert.equal(page.frames().length, 2);
      assert.equal(await page.frames()[1].evaluate(() => self.origin), "null");
      await editor.fill("# borrador ficticio");
      assert.equal(await run.isDisabled(), true);
      await page.click("#reset");
      assert.equal(await editor.inputValue(), samples.greeting.source);
      assert.equal(requests.some(r => r.url().includes("/runtime/")), false);
    });

    await t.test("detener la carga no bloquea el siguiente intento", async () => {
      await page.evaluate(() => {
        document.getElementById("run").click();
        document.getElementById("stop").click();
      });
      await finish(page, "cancelled");
      assert.equal(await editor.inputValue(), samples.greeting.source);
    });

    await t.test("una descarga fallida conserva el editor y permite reintentar", async () => {
      await page.route("**/pyodide.asm.wasm", route => route.abort(), { times: 1 });
      await execute(page, "greeting", "unavailable");
      assert.equal(await editor.inputValue(), samples.greeting.source);
      assert.match(await page.textContent("#status"), /Vuelve a intentarlo/);
      await correct();
    });

    await t.test("retorno, argumento final y ambas consolas sin salto", async () => {
      const { report } = await execute(page, "function");
      assert.deepEqual(report, { value: 9, argument: [2, 3, 4], stdout: "suma: ", stderr: "aviso" });
    });

    await t.test("los casos no comparten listas, módulos ni variables globales", async () => {
      for (let i = 0; i < 2; i++) {
        const { report } = await execute(page, "fresh");
        assert.deepEqual(report.value, [1, 1, 1]);
        assert.deepEqual(report.argument, [1]);
      }
    });

    await t.test("sintaxis, excepción y reintento", async () => {
      for (const [key, message] of [["syntax", /sintaxis/], ["exception", /dividir entre cero/]]) {
        await execute(page, key, "exception");
        assert.match(await page.textContent("#status"), message);
        assert.equal(await editor.inputValue(), samples[key].source);
      }
      await correct();
    });

    await t.test("AST: expresión, paso intermedio y cálculo sin uso", async () => {
      for (const key of ["direct", "steps", "unused"]) {
        const { report } = await execute(page, key);
        assert.equal(report.value, key !== "unused");
      }
    });

    await t.test("proyecto: persiste el archivo, no el contador del módulo", async () => {
      const { first, report } = await execute(page, "project");
      assert.deepEqual(first.value, [0, 1]);
      assert.equal(first.file, "13");
      assert.deepEqual(report, { value: [13, 1], file: "13", argument: [], stdout: "", stderr: "" });
    });

    await t.test("el reloj externo y el límite de bytes cortan el trabajo", async () => {
      await execute(page, "endless", "timeout");
      await correct();
      await execute(page, "output", "limit");
      await correct();
    });

    await t.test("sin red: editar durante un bucle, cancelar y ejecutar otra vez", async () => {
      const before = requests.length;
      await context.setOffline(true);
      try {
        await start(page, "endless");
        await page.waitForSelector('#status[data-state="running"]');
        await editor.fill("# sigo escribiendo");
        await page.click("#stop");
        await finish(page, "cancelled");
        assert.equal(await editor.inputValue(), "# sigo escribiendo");
        await correct();
        assert.equal(requests.length, before);
      } finally {
        await context.setOffline(false);
      }
    });

    await t.test("cerrar la pestaña durante un intento recupera la muestra sin ejecutarla", async () => {
      await start(page, "fresh");
      await page.close();
      const next = await context.newPage();
      await next.goto(url);
      assert.equal(await next.inputValue("#editor"), samples.fresh.source);
      assert.equal(await next.getAttribute("#status", "data-state"), "idle");
    });

    await t.test("solo peticiones de lectura de archivos locales, sin parámetros ni cuerpos", () => {
      assert.deepEqual(errors, []);
      for (const request of requests) {
        assert.ok(request.url().startsWith(url));
        assert.match(request.url().slice(url.length), /^(?:[\w.-]+|runtime\/[\w.-]+)?$/);
        assert.equal(request.method(), "GET");
        assert.equal(request.postData(), null);
      }
    });
  });
}
