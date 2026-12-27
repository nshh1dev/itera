import test from "node:test";
import assert from "node:assert/strict";
import { historyWindow, timelinePage } from "../../src/lib/timeline";
import { goalKey, journalKey } from "../../src/lib/practice-journal";

test("el historial intercala visitas y prácticas sin huecos ni duplicados, incluso con empates y páginas lejanas", () => {
  const make = (count: number, mode: "route" | "training", interval: number) =>
    Array.from({ length: count }, (_, i) => ({ id: `${mode}-${i}`, mode, date: new Date(1e12 - interval * i).toISOString() }));
  for (const [r, t] of [[0, 0], [12, 0], [0, 121], [9, 512], [295, 1200]]) {
    const routes = make(r, "route", 25);
    const training = make(t, "training", 8);
    const all = [...routes, ...training].sort((a, b) => b.date.localeCompare(a.date));
    const pages = Math.max(1, Math.ceil(all.length / 10));
    const results = [];
    for (let page = 1; page <= pages; page++) {
      const window = historyWindow(r, t, page);
      assert.equal(window.pages, pages);
      assert.ok(window.limit <= r + 10);
      results.push(...timelinePage([...routes, ...training.slice(window.offset, window.offset + window.limit)], window));
    }
    assert.deepEqual(results, all);
    assert.equal(historyWindow(r, t, -5).page, 1);
    assert.equal(historyWindow(r, t, 9999).page, pages);
  }
});

test("se conserva la meta de Rutas y cada cuenta puede tener una segunda en Modo infinito", () => {
  assert.equal(goalKey("a", "python", false), journalKey("a", "python"));
  assert.equal(new Set(["a", "b"].flatMap(user => [true, false].map(mode => goalKey(user, "python", mode)))).size, 4);
});
