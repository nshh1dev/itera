import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { test, after } from "node:test";
import { chromium } from "@playwright/test";
import { serve } from "./server.mjs";
import { engines } from "./playwright.mjs";

const site = await serve();
const other = await serve();
after(() => { site.server.close(); other.server.close(); });

async function open(page, origin = site.url) {
  page.setDefaultTimeout(8000);
  await page.goto(origin + "cuaderno");
  await page.waitForSelector("#main:enabled");
}
async function saved(page) {
  await page.waitForSelector("#status[data-state=saved]");
}

async function download(page) {
  const event = page.waitForEvent("download");
  await page.click("#download");
  const file = await event;
  assert.equal(file.suggestedFilename(), "mi-progreso-itera.json");
  const data = JSON.parse(await readFile(await file.path(), "utf8"));
  assert.equal(data.format, "itera");
  assert.equal(data.version, 1);
  await page.waitForSelector("#download:enabled");
  return data;
}

async function snapshot(page) {
  return page.evaluate(async () => {
    const { openStorage } = await import("/browser-storage");
    const db = await openStorage();
    try { return await db.snapshot(); } finally { db.close(); }
  });
}

for (const engine of engines) {
  test(engine.name(), async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    const requests = [];
    context.on("page", tab => tab.on("pageerror", error => errors.push(error.message)));
    page.on("pageerror", error => errors.push(error.message));
    context.on("request", r => requests.push(r));
    await open(page);

    await t.test("autoguardado, recarga y dos pestañas que siguen editando sin perder el foco", async () => {
      assert.equal(await page.isVisible("#reminder"), false);
      await page.evaluate(() => localStorage.setItem("itera:journal:otra:python:note:demo", "solo de otra cuenta"));
      await page.fill("#main", "from saludo import hola");
      await page.fill("#extra", "hola = '¡Hola!'");
      await page.fill("#note", "Dos archivos");
      await saved(page);
      assert.equal(await page.isVisible("#reminder"), true);
      const second = await context.newPage();
      await open(second);
      assert.equal(await second.inputValue("#extra"), "hola = '¡Hola!'");
      assert.equal(await second.inputValue("#note"), "Dos archivos");
      await second.focus("#main");
      await page.fill("#main", "print('A')");
      await saved(page);
      await second.waitForSelector("#versions");
      assert.equal(await second.evaluate(() => document.activeElement.id), "main");
      assert.equal(await second.inputValue("#main"), "from saludo import hola");
      await second.fill("#main", "print('B')");
      await saved(second);
      await page.waitForSelector("#versions");
      await second.locator("#main").press("End");
      await second.keyboard.type(" # dos");
      await page.fill("#note", "Primera versión");
      await Promise.all([saved(page), saved(second)]);
      await Promise.all([page.reload(), second.reload()]);
      await Promise.all([saved(page), saved(second)]);
      assert.equal(await page.inputValue("#main"), "print('A')");
      assert.equal(await second.inputValue("#main"), "print('B') # dos");
      assert.equal(await second.inputValue("#note"), "Dos archivos");
      await second.click("summary");
      assert.match(await second.textContent("#copies"), /Primera versión/);
      await page.click("summary");
      assert.match(await page.textContent("#copies"), /# dos/);
      assert.equal((await snapshot(page)).drafts.length, 2);
      await second.close();
    });

    await t.test("otro perfil y otro origen abren cuadernos vacíos", async () => {
      const profile = await browser.newContext();
      try {
        const fresh = await profile.newPage();
        const different = await context.newPage();
        await open(fresh);
        await open(different, other.url);
        for (const tab of [fresh, different]) {
          assert.equal(await tab.inputValue("#main"), "");
          assert.equal((await snapshot(tab)).drafts.length, 0);
        }
        await different.close();
      } finally { await profile.close(); }
    });

    await t.test("foto antes de evaluar, respuesta tardía, reenvíos y sesiones independientes", async () => {
      const observations = await page.evaluate(async () => {
        const { openStorage } = await import("/browser-storage");
        const db = await openStorage();
        try {
          const ref = { edition: "pasada", mode: "route", activity: "retirada", variant: "python", session: null, version: 2 };
          const versions = { judge: "demo-1", pyodide: "314.0.8", python: "3.14.2" };
          const files = [{ path: "main.py", content: "A" }];
          const submission = { ref, versions, files, purpose: "check", id: "envio" };
          let calls = 0;
          let stored;
          const evaluate = async () => {
            calls++;
            stored = (await db.snapshot()).attempts[0];
            await db.save(ref, undefined, { files: [{ path: "main.py", content: "B" }], note: "" });
            return "passed";
          };
          const first = db.run(submission, evaluate);
          const second = db.run(submission, evaluate);
          files[0].content = "edición tardía";
          await Promise.all([first, second]);
          const practice = { ...ref, mode: "training", session: "reto-1" };
          const diagnosis = { ...ref, mode: "diagnosis", session: "nivel-1" };
          await db.run({ ...submission, id: "simulado", purpose: "example" }, async () => "passed");
          await db.run({ ...submission, id: "cancelado" }, async () => "cancelled");
          await db.run({ ...submission, id: "práctica", ref: practice }, async () => "failed");
          await db.run({ ...submission, id: "diagnóstico", ref: diagnosis }, async () => "passed");
          for (const item of [
            { kind: "visit", ref, title: "Ficha retirada", openedAt: "2026-12-28T10:00:00Z" },
            { kind: "training", ref: practice, status: "active" },
            { kind: "diagnosis", ref: diagnosis, answer: "2" },
            { kind: "preferences", editor: "simple", sound: false, theme: "dark" },
            { kind: "favorite", ref, active: true }, { kind: "help", ref, opened: ["pista-1"] },
            { kind: "goal", mode: "route", weekly: 3 }, { kind: "goal", mode: "training", weekly: 4 },
          ]) await db.record(item);
          return { stored, calls };
        } finally { db.close(); }
      });
      assert.equal(observations.calls, 1);
      assert.equal(observations.stored.status, "running");
      assert.equal(observations.stored.files[0].content, "A");
      const data = await snapshot(page);
      assert.equal(data.attempts.length, 5);
      assert.equal(data.drafts.find(d => d.ref.activity === "retirada").files[0].content, "B");
      assert.equal(data.progress.length, 3);
      assert.ok(data.progress.every(p => p.checks === 1));
      assert.equal(data.progress.find(p => p.ref.mode === "training").firstPass, null);
      assert.equal(data.progress.find(p => p.ref.mode === "route").firstPass, "envio");
    });

    await t.test("descarga manual completa y recordatorio opcional, sin leer otras cuentas", async () => {
      const data = await snapshot(page);
      const copy = await download(page);
      assert.equal(copy.partial, false);
      assert.equal(copy.revision, data.state.change);
      assert.deepEqual(copy.drafts, data.drafts.map(d => {
        const value = { ...d };
        delete value.key;
        return value;
      }));
      assert.deepEqual(copy.attempts, data.attempts);
      assert.deepEqual(copy.entries, data.entries);
      assert.deepEqual(copy.progress, data.progress);
      assert.equal(copy.entries.length, 8);
      assert.doesNotMatch(JSON.stringify(copy), /solo de otra cuenta/);
      assert.equal(await page.evaluate(() => localStorage.getItem("itera:journal:otra:python:note:demo")), "solo de otra cuenta");
      await page.reload();
      await saved(page);
      assert.equal(await page.isVisible("#reminder"), false);
      await page.fill("#note", "Cambio tras descargar");
      await saved(page);
      await page.waitForSelector("#reminder");
      await page.uncheck("#reminders");
      await page.waitForSelector("#reminder", { state: "hidden" });
      await page.reload();
      await saved(page);
      assert.equal(await page.isChecked("#reminders"), false);
      assert.equal(await page.isVisible("#reminder"), false);
    });

    await t.test("recargar interrumpe solo intentos sin ejecutor y no vuelve a evaluar", async () => {
      const owner = await context.newPage();
      await open(owner);
      await owner.evaluate(async () => {
        const db = await (await import("/browser-storage")).openStorage();
        const ref = { edition: "demo", mode: "route", activity: "demo", variant: "python", session: null, version: 1 };
        const versions = { judge: null, pyodide: null, python: null };
        await new Promise(resolve => {
          void db.run({ id: "pendiente", ref, versions, purpose: "check", files: [] }, () => {
            resolve();
            return new Promise(() => {});
          });
        });
      });
      const status = async () => (await snapshot(page)).attempts.find(a => a.id === "pendiente").status;
      await page.reload();
      await saved(page);
      assert.equal(await status(), "running");
      await owner.reload();
      await saved(owner);
      assert.equal(await status(), "interrupted");
      assert.equal((await snapshot(page)).progress.length, 3);
      await owner.close();
    });

    await t.test("un aborto entre intento y progreso revierte ambos y se recupera sin acreditar", async () => {
      const result = await page.evaluate(async () => {
        const db = await (await import("/browser-storage")).openStorage();
        const initial = await db.snapshot();
        const original = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
          const result = original.apply(this, args);
          if (this.name === "progress") this.transaction.abort();
          return result;
        };
        let aborted = false;
        try {
          await db.run({ ...initial.attempts[0], id: "aborto", purpose: "check" }, async () => "passed");
        } catch { aborted = true; }
        finally { IDBObjectStore.prototype.put = original; }
        const after = await db.snapshot();
        await db.recoverInterrupted();
        const final = await db.snapshot();
        db.close();
        return {
          aborted, status: after.attempts.find(a => a.id === "aborto").status,
          final: final.attempts.find(a => a.id === "aborto").status,
          unchanged: JSON.stringify(initial.progress) === JSON.stringify(final.progress),
        };
      });
      assert.deepEqual(result, { aborted: true, status: "running", final: "interrupted", unchanged: true });
    });

    await t.test("sin espacio ni avisos opcionales, copia con cambios en memoria y reintento", async () => {
      const before = await snapshot(page);
      await page.evaluate(() => {
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (...args) {
          if (this.name === "drafts") {
            IDBObjectStore.prototype.put = put;
            throw new DOMException("Simulación", "QuotaExceededError");
          }
          return put.apply(this, args);
        };
      });
      await page.fill("#main", "pendiente");
      await page.waitForSelector("[data-state=error]");
      assert.match(await page.textContent("#status"), /espacio/);
      await page.fill("#main", "pendiente y más");
      assert.equal(await page.isVisible("#reminder"), false);
      const copy = await download(page);
      assert.equal(copy.unsaved.files[0].content, "pendiente y más");
      assert.equal(copy.reminders, false);
      assert.deepEqual(await snapshot(page), before);
      await page.click("#retry");
      await saved(page);
      assert.equal(await page.evaluate(() => document.activeElement.id), "main");
      await page.reload();
      await saved(page);
      assert.equal(await page.inputValue("#main"), "pendiente y más");
      assert.equal(await page.isChecked("#reminders"), false);
    });

    await t.test("acceso denegado, descarga parcial y recuperación sin sobrescribir la otra versión", async () => {
      const denied = await context.newPage();
      await denied.addInitScript(() => {
        const open = IDBFactory.prototype.open;
        IDBFactory.prototype.open = function () {
          IDBFactory.prototype.open = open;
          throw new DOMException("Simulación", "SecurityError");
        };
      });
      await open(denied);
      assert.match(await denied.textContent("#status"), /bloqueado/);
      await denied.fill("#note", "Solo en memoria");
      const copy = await download(denied);
      assert.equal(copy.partial, true);
      assert.equal(copy.unsaved.note, "Solo en memoria");
      await denied.click("#retry");
      await saved(denied);
      assert.equal(await denied.inputValue("#note"), "Solo en memoria");
      assert.match(await denied.textContent("#copies"), /pendiente y más/);
      await denied.close();
    });

    await t.test("actualización del esquema interrumpida conserva la versión anterior", async () => {
      const before = await snapshot(page);
      await page.evaluate(() => new Promise((resolve, reject) => {
        const upgrade = indexedDB.open("itera-personal", 2);
        upgrade.onupgradeneeded = () => {
          upgrade.result.createObjectStore("cambio-incompleto");
          upgrade.transaction.abort();
        };
        upgrade.onerror = () => upgrade.error.name === "AbortError" ? resolve() : reject(upgrade.error);
        upgrade.onsuccess = () => reject(new Error("No se interrumpió la actualización"));
      }));
      await page.waitForSelector("[data-state=error]");
      const partial = await download(page);
      assert.equal(partial.partial, true);
      assert.ok(partial.drafts.some(d => d.files[0].content === "pendiente y más"));
      await page.reload();
      await saved(page);
      assert.deepEqual(await snapshot(page), before);
      assert.equal(await page.isChecked("#reminders"), false);
      assert.equal(await page.inputValue("#main"), "pendiente y más");
    });

    await t.test("si se pierde el almacén, el reintento recupera la edición visible", async () => {
      // Solo el contexto nuevo, efímero y aislado de esta prueba.
      const fresh = await browser.newContext();
      try {
        const tab = await fresh.newPage();
        await open(tab);
        await tab.fill("#note", "Recuperar este apunte");
        await saved(tab);
        await tab.evaluate(() => new Promise((resolve, reject) => {
          const removal = indexedDB.deleteDatabase("itera-personal");
          removal.onsuccess = () => resolve();
          removal.onerror = () => reject(removal.error);
        }));
        await tab.waitForSelector("[data-state=error]");
        await tab.click("#retry");
        await saved(tab);
        await tab.reload();
        await saved(tab);
        assert.equal(await tab.inputValue("#note"), "Recuperar este apunte");
      } finally { await fresh.close(); }
    });

    await t.test("ambos temas a 320 px, sin red al editar ni solicitudes con datos personales", async () => {
      await page.setViewportSize({ width: 320, height: 700 });
      await context.setOffline(true);
      for (const colorScheme of ["light", "dark"]) {
        await page.emulateMedia({ colorScheme });
        await page.fill("#main", "# " + colorScheme.repeat(180));
        await saved(page);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      }
      assert.deepEqual(errors, []);
      for (const request of requests) {
        assert.equal(request.method(), "GET");
        assert.equal(request.postData(), null);
        const { href, search, pathname } = new URL(request.url());
        assert.ok(href.startsWith(site.url) || href.startsWith(other.url));
        assert.equal(search, "");
        assert.doesNotMatch(pathname, /runtime|manifest/);
      }
    });
  });
}

test("Chromium con zoom real al 200 %, cierre del navegador y reapertura con el mismo perfil", async t => {
  const extension = resolve("tests/fixtures/browser-zoom");
  const temp = resolve(tmpdir());
  const profile = await mkdtemp(resolve(temp, "itera-notebook-"));
  t.after(async () => {
    assert.equal(dirname(resolve(profile)), temp);
    assert.ok(profile.startsWith(resolve(temp, "itera-notebook-")));
    await rm(profile, { recursive: true, force: true, maxRetries: 3 });
  });
  const context = await chromium.launchPersistentContext(profile, {
    channel: "chromium", headless: true, viewport: { width: 640, height: 1000 }, deviceScaleFactor: 1,
    args: ["--disable-extensions-except=" + extension, "--load-extension=" + extension],
  });
  try {
    const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker");
    const page = context.pages()[0];
    await open(page);
    await worker.evaluate(async url => {
      const [tab] = await globalThis.chrome.tabs.query({ url: url + "*" });
      await globalThis.chrome.tabs.setZoom(tab.id, 2);
    }, site.url);
    await page.waitForFunction(() => innerWidth === 320 && devicePixelRatio === 2);
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.id), "main");
    await page.keyboard.type("hola");
    await saved(page);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  } finally { await context.close(); }
  const reopened = await chromium.launchPersistentContext(profile, { channel: "chromium", headless: true });
  try {
    const next = reopened.pages()[0];
    await open(next);
    assert.equal(await next.inputValue("#main"), "hola");
  } finally { await reopened.close(); }
});
