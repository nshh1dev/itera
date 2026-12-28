import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ExerciseRow } from "../../src/components/learning/exercise-row";
import { TrailSteps } from "../../src/app/(platform)/rutas/[slug]/trail-steps";
import { Results } from "../../src/components/practice/results";
import type { ExerciseCard, ExecutionResult } from "../../src/lib/types";

const exercise: ExerciseCard = { id: "example", slug: "ejemplo", title: "Un ejercicio", description: "Descripción", category: "Fundamentos", order: 6, level: "BEGINNER", minutes: 5, runtimeMode: "FUNCTION", solved: false, started: false, solvedOther: false };

test("las fichas sin ruta no tienen número de paso y las rutas conservan su numeración", () => {
  const catalog = renderToStaticMarkup(createElement(ExerciseRow, { exercise }));
  const path = renderToStaticMarkup(createElement(TrailSteps, {
    steps: [{ exercise, position: 7 }], language: "python", pathSlug: "desde-cero", logic: false, continuing: false,
  }));
  assert.doesNotMatch(catalog, />0?7<|Paso 7|ruta=/);
  assert.match(path, />7</);
  assert.match(path, /Paso 7/);
  assert.match(path, /ruta=desde-cero/);
  for (const state of [{ solved: true, text: "Resuelto" }, { started: true, text: "En progreso" }]) {
    const html = renderToStaticMarkup(createElement(ExerciseRow, { exercise: { ...exercise, ...state } }));
    assert.match(html, new RegExp(`>${state.text}</span>`));
  }
});

for (const runtimeMode of ["FUNCTION", "PROGRAM"] as const) {
  test(`la comparación ${runtimeMode} conserva resultados visibles y no muestra datos ocultos`, () => {
    const result: ExecutionResult = {
      id: "result", mode: "examples", status: "FAILED", passedCount: 0, totalCount: 2,
      results: [
        { index: 1, visible: true, passed: false, status: "wrong", input: "entrada", expected: "esperado", actual: "obtenido" },
        { index: 2, visible: false, passed: false, status: "wrong", input: "entrada-secreta", expected: "esperado-secreto", actual: "obtenido-secreto", error: "error-secreto" },
      ],
    };
    const html = renderToStaticMarkup(createElement(Results, { result, busy: false, error: "", runtimeMode }));
    assert.match(html, /result-comparison/);
    assert.match(html, /esperado/);
    assert.match(html, /obtenido/);
    assert.match(html, /pruebas ocultas superadas/);
    assert.doesNotMatch(html, /entrada-secreta|esperado-secreto|obtenido-secreto|error-secreto/);
  });
}
