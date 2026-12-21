import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { learningMetadataSchema } from "../../src/lib/learning-metadata";
import { LearningGuide } from "../../src/components/practice/learning-guide";

test("cada ejercicio del catálogo tiene objetivo y conocimientos previos editoriales válidos", () => {
  for (const { slug, content } of logicSources) {
    assert.equal(learningMetadataSchema.safeParse(content).success, true, slug);
    if (slug !== "python-logica-a01-1") assert.ok(content.prerequisites.length > 0, slug);
  }
  assert.deepEqual(logicSources[0].content.prerequisites, []);
});

test("la validación recorta espacios y rechaza objetivos vacíos y requisitos repetidos o excesivos", () => {
  assert.deepEqual(learningMetadataSchema.parse({ objective: "  Practicar una suma con dos datos.  ", prerequisites: ["  Usar return  "] }), {
    objective: "Practicar una suma con dos datos.", prerequisites: ["Usar return"],
  });
  const valid = { objective: "Practicar una suma con dos datos.", prerequisites: [] };
  assert.equal(learningMetadataSchema.safeParse({ ...valid, objective: "   " }).success, false);
  assert.equal(learningMetadataSchema.safeParse({ ...valid, objective: "a".repeat(501) }).success, false);
  assert.equal(learningMetadataSchema.safeParse({ ...valid, prerequisites: ["for", "FOR"] }).success, false);
  assert.equal(learningMetadataSchema.safeParse({ ...valid, prerequisites: [""] }).success, false);
  assert.equal(learningMetadataSchema.safeParse({ ...valid, prerequisites: ["a".repeat(121)] }).success, false);
  assert.equal(learningMetadataSchema.safeParse({ ...valid, prerequisites: Array.from({ length: 9 }, (_, i) => `Concepto ${i}`) }).success, false);
});

test("la guía no atribuye conocimientos ni objetivos a una versión histórica vacía", () => {
  const html = renderToStaticMarkup(LearningGuide({ objective: "", prerequisites: [] }));
  assert.equal(html, "");
});

test("la guía muestra una versión documentada y no interpreta su contenido como HTML", () => {
  const html = renderToStaticMarkup(LearningGuide({ objective: "Practicar <script> sin ejecutar etiquetas.", prerequisites: ["Bucles", "Variables"] }));
  assert.match(html, /Bucles/);
  assert.match(html, /Variables/);
  assert.doesNotMatch(html, /<script>/);
  const first = renderToStaticMarkup(LearningGuide({ objective: "Observar tu primer programa.", prerequisites: [] }));
  assert.doesNotMatch(first, /No necesitas conocimientos de programación previos/);
  assert.match(first, /Observar tu primer programa/);
});
