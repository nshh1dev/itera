import assert from "node:assert/strict";
import { cpus, totalmem } from "node:os";
import { serve } from "./server.mjs";
import { engines, execute, finish, greeting, start } from "./playwright.mjs";

async function round(browser, url) {
  const page = await browser.newPage();
  let bytes = 0;
  page.on("response", response => {
    if (/\/(runtime\/|manifest\.json)/.test(response.url())) bytes += Number(response.headers()["content-length"] ?? 0);
  });
  try {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.locator("#editor").press("End");
    await page.keyboard.type(" ");
    assert.equal(await page.isVisible("#reset"), true);
    const typing = await page.evaluate(() => performance.now());
    await page.click("#reset");
    await page.waitForLoadState("load");
    assert.equal(bytes, 0);
    const cold = await execute(page, "greeting");
    assert.equal(cold.report.stdout, greeting);
    const runtimeBytes = bytes;
    assert.ok(runtimeBytes > 0);
    const warm = await execute(page, "greeting");
    assert.equal(warm.report.stdout, greeting);
    const repeatBytes = bytes - runtimeBytes;
    assert.equal(repeatBytes, 0);
    await start(page, "endless");
    await page.waitForSelector('#status[data-state="running"]');
    const cancel = await page.evaluate(async () => {
      const start = performance.now();
      const done = new Promise(resolve => {
        const observer = new MutationObserver(() => {
          observer.disconnect();
          resolve(performance.now() - start);
        });
        observer.observe(document.getElementById("status"), { attributes: true });
      });
      document.getElementById("stop").click();
      return done;
    });
    await finish(page, "cancelled");
    const pageHeap = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
    return { typing, download: cold.download, startup: cold.startup, cold: cold.download + cold.startup + cold.execution,
      warm: warm.download + warm.startup + warm.execution, execution: warm.execution, cancel, runtimeBytes, repeatBytes, pageHeap };
  } finally {
    await page.close();
  }
}

const { server, url } = await serve();
try {
  console.log(process.version, process.platform, cpus()[0].model, totalmem());
  for (const engine of engines) {
    const browser = await engine.launch();
    try {
      const name = engine.name();
      console.log(name, browser.version(), "calentamiento", await round(browser, url));
      const series = [];
      for (let i = 0; i < 20; i++) {
        const sample = await round(browser, url);
        console.log(name, i + 1, JSON.stringify(sample));
        series.push(sample);
      }
      const summary = {};
      for (const key of Object.keys(series[0])) {
        const values = series.map(item => item[key]).sort((a, b) => a - b);
        if (values[0] !== null) summary[key] = { median: (values[9] + values[10]) / 2, p95: values[18] };
      }
      console.log(name, "resumen", JSON.stringify(summary));
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
