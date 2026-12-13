import test from "node:test";
import assert from "node:assert/strict";
import { suggestedReviews } from "../src/lib/reviews";
import { executionFeedback } from "../src/lib/execution-feedback";
import type { ExerciseCard } from "../src/lib/types";

test("el repaso combina antigüedad, ayuda y esfuerzo sin incluir pendientes ni repetir el mismo día", () => {
  const catalog = ["hoy", "fácil", "pendiente", "ayuda", "esfuerzo", "antiguo"].map((id, order) =>
    ({ id, order, solved: id !== "pendiente" } as ExerciseCard));
  const now = Date.UTC(2026, 9, 10);
  const records = catalog.map(({ id }, index) => ({ exerciseId: id, attempts: id === "esfuerzo" ? 3 : 1,
    lastAttemptAt: new Date(now - [0, 6, 14, 2, 1, 7][index] * 86400000) }));
  const reviews = suggestedReviews(catalog, records, new Set(["ayuda", "hoy"]), now);
  assert.deepEqual(reviews.map(item => item.exercise.id), ["ayuda", "antiguo", "esfuerzo"]);
  assert.deepEqual(suggestedReviews(catalog, [], new Set(), now), []);
});

test("los errores comunes sugieren una comprobación sin copiar el dato recibido", () => {
  for (const error of ["TypeError", "ValueError", "KeyError", "IndexError", "ZeroDivisionError", "RecursionError", "FileNotFoundError"]) {
    const detail = executionFeedback("runtime", error + ": secreto");
    assert.doesNotMatch(detail, /secreto|se detuvo antes/);
  }
});
