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
      const { report, version, verdict } = await execute(page, "greeting");
      assert.equal(version, "3.14.2");
      assert.deepEqual(report, { stdout: greeting, stderr: "" });
      assert.equal(verdict.status, "PASSED");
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
      assert.equal((await finish(page, "cancelled")).verdict.status, "ERROR");
      assert.equal(await editor.inputValue(), samples.greeting.source);
    });

    await t.test("el plazo de descarga de 30 s es independiente del de ejecución", async () => {
      const slow = await context.newPage();
      try {
        await slow.clock.install();
        await slow.goto(url);
        const pending = Promise.withResolvers();
        await slow.route("**/manifest.json", route => pending.resolve(route), { times: 1 });
        await start(slow, "greeting");
        const route = await pending.promise;
        await slow.clock.fastForward(4000);
        assert.equal(await slow.getAttribute("#status", "data-state"), "loading");
        await slow.clock.fastForward(26000);
        await route.abort();
        assert.equal((await finish(slow, "unavailable")).verdict.status, "ERROR");
        assert.equal(await slow.inputValue("#editor"), samples.greeting.source);
        const retry = await execute(slow, "greeting");
        assert.equal(retry.verdict.status, "PASSED");
      } finally {
        await slow.close();
      }
    });

    await t.test("una descarga fallida conserva el editor y permite reintentar", async () => {
      await page.route("**/pyodide.asm.wasm", route => route.abort(), { times: 1 });
      assert.equal((await execute(page, "greeting", "unavailable")).verdict.status, "ERROR");
      assert.equal(await editor.inputValue(), samples.greeting.source);
      assert.match(await page.textContent("#status"), /Vuelve a intentarlo/);
      await correct();
    });

    await t.test("retorno, argumento final y ambas consolas sin salto", async () => {
      const { report, verdict } = await execute(page, "function");
      assert.deepEqual(report, { value: 9, argument: [2, 3, 4], stdout: "suma: ", stderr: "aviso" });
      assert.equal(verdict.status, "PASSED");
      assert.equal(verdict.results[0].output, "suma: ");
      const printed = await execute(page, "printed");
      assert.equal(printed.report.value, null);
      assert.equal(printed.verdict.status, "FAILED");
    });

    await t.test("conservación explícita y límites de representación", async () => {
      const changed = await execute(page, "changed");
      assert.equal(changed.verdict.status, "FAILED");
      assert.match(changed.verdict.message, /entrada/);
      const unsupported = await execute(page, "unsupported");
      assert.equal(unsupported.verdict.status, "INCONCLUSIVE");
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
        assert.equal((await execute(page, key, "exception")).verdict.status, "FAILED");
        assert.match(await page.textContent("#status"), message);
        assert.equal(await editor.inputValue(), samples[key].source);
      }
      await correct();
    });

    await t.test("AST: expresión, paso intermedio y cálculo sin uso", async () => {
      for (const key of ["direct", "steps", "unused"]) {
        const { report, verdict } = await execute(page, key);
        assert.equal(report.stdout, "14\n");
        assert.equal(verdict.status, key === "unused" ? "FAILED" : "PASSED");
      }
    });

    await t.test("proyecto: persiste el archivo, no el contador del módulo", async () => {
      const { first, report, verdict } = await execute(page, "project");
      assert.equal(verdict.status, "PASSED");
      assert.deepEqual(first.value, [0, 1]);
      assert.deepEqual(first.files, [{ path: "cuenta.txt", content: "13" }]);
      assert.deepEqual(report, { value: [13, 1], files: first.files, stdout: "", stderr: "" });
    });

    await t.test("proyecto: límite de datos, error de lectura y un caso limpio tras ambos", async () => {
      const outcomes = await page.evaluate(async () => {
        const { createPython } = await import("/browser-python.mjs");
        const python = createPython();
        const controller = new AbortController();
        const results = [];
        try {
          for (const action of [
            "Path('dato').write_text('ñ' * 16385)",
            "Path('dato').read_text()",
            "Path('dato').write_text('ñ' * 16384)",
          ]) {
            const request = {
              mode: "PROJECT", entrypoint: "inicio.py", tests: false, input: [],
              limits: { sourceBytes: 65536, fileBytes: 32768, totalBytes: 32768, files: 20 },
              files: [{ path: "inicio.py", content: "from pathlib import Path\ndef solve(data):\n    " + action + "\n    return 0" }],
            };
            const run = await python.once(request, controller.signal);
            results.push(run.report?.fileLimit ?? run.report?.error ?? run.report?.files?.[0]?.content.length);
          }
        } finally { python.dispose(); }
        return results;
      });
      assert.deepEqual(outcomes, [true, "FileNotFoundError", 16384]);
    });

    await t.test("el reloj externo y el límite de bytes cortan el trabajo", async () => {
      assert.equal((await execute(page, "endless", "timeout")).verdict.status, "ERROR");
      await correct();
      assert.equal((await execute(page, "output", "limit")).verdict.status, "ERROR");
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
        assert.equal((await finish(page, "cancelled")).verdict.status, "ERROR");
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
