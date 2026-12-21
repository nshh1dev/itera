import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { archivedPython } from "../../prisma/python-archive";
import { catalogRevisionFingerprint } from "../../prisma/editorial-revision";
import { knownPythonReleases, pythonReleaseFingerprint } from "../../prisma/python-releases";

test("la transición reconoce las mismas identidades, categorías y huellas que antes de retirar las fuentes", () => {
  // Comparado contra las fuentes de 495c95c antes de retirarlas. No autorizar
  // identidades nuevas recalculando esto a partir de una instalación local.
  assert.equal(new Set(archivedPython.map(([slug]) => slug)).size, 224);
  assert.equal(archivedPython.filter(([, , fingerprint]) => fingerprint).length, 176);
  assert.equal(createHash("sha256").update(JSON.stringify(archivedPython)).digest("hex"),
    "9fd2e67047bd2eb66114ba4ec42debf9d1470f72811accf6e18554b54cb712fd");
  assert.ok(knownPythonReleases.has("6e50b35e54bbaf625c1406e2628c05329962605100417c26fb285040f63473d9"));
  assert.ok(logicSources.every(entry => !archivedPython.some(([slug]) => entry.slug === slug)));
});

test("el orden de lectura de versiones y casos no cambia la huella, pero sí sus datos y su visibilidad", () => {
  const sources = structuredClone(logicSources.slice(-4));
  const hash = pythonReleaseFingerprint(sources);
  sources.reverse();
  const variant = sources[0].content.variants[0];
  variant.tests.reverse();
  assert.equal(pythonReleaseFingerprint(sources), hash);
  const first = variant.tests[0];
  first.visible = !first.visible;
  assert.notEqual(pythonReleaseFingerprint(sources), hash);
  first.visible = !first.visible;
  first.order += 10;
  assert.notEqual(pythonReleaseFingerprint(sources), hash);
});

test("se detectan cambios locales de metadatos, soluciones, pruebas y archivos de proyecto", () => {
  const { content } = logicSources.find(entry => entry.content.variants[0].project)!;
  const hash = catalogRevisionFingerprint(content);
  for (const patch of [{ title: "Otra revisión" }, { minutes: content.minutes + 1 }, { hints: [] }, { objective: "Otro objetivo" }]) {
    assert.notEqual(catalogRevisionFingerprint({ ...content, ...patch }), hash);
  }
  const [variant] = content.variants;
  for (const patch of [{ starter: "# local" }, { solution: "# local" }, { project: null }, { solutionFiles: [] }, { tests: [] }]) {
    assert.notEqual(catalogRevisionFingerprint({ ...content, variants: [{ ...variant, ...patch }] }), hash);
  }
});
