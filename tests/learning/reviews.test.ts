import test from "node:test";
import assert from "node:assert/strict";
import { reviewPriority, suggestedReviews } from "../../src/lib/reviews";
import { executionFeedback } from "../../src/lib/execution-feedback";
import type { ExerciseCard } from "../../src/lib/types";

test("el repaso de ambos modos espera un día con ayuda o esfuerzo y siete sin ellos", () => {
  for (const [help, effort] of [[true, false], [false, true], [true, true], [false, false]]) {
    const days = help || effort ? 1 : 7;
    assert.equal(reviewPriority(days - 1, help, effort), undefined);
    assert.ok(reviewPriority(days, help, effort));
    assert.ok(reviewPriority(days + 1, help, effort));
  }
});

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

test("un ejemplo reciente aplaza el repaso sin sumar comprobaciones ni adelantar la fecha de progreso", () => {
  const now = Date.UTC(2026, 9, 10);
  const day = 86400000;
  const catalog = [1, 2, 3, 4].map(id => ({
    id: String(id), order: id, solved: true,
    lastSubmissionAt: new Date(now - [0, day - 1, day, day, 9 * day][id]).toISOString(),
  } as ExerciseCard));
  const records = catalog.map(({ id }) => ({
    exerciseId: id, attempts: id === "3" ? 1 : 3,
    lastAttemptAt: new Date(now - (id === "4" ? 0 : 10 * day)),
  }));
  const reviews = suggestedReviews(catalog, records, new Set(), now);
  assert.deepEqual(reviews.map(item => item.exercise.id), ["2"]);
});

test("el diagnóstico usa el tipo final aunque el mensaje o una excepción anterior mencione otro error", () => {
  const trace = 'ValueError: dato\n\nTraceback (most recent call last):\n    raise NameError("ValueError")\nNameError: ValueError';
  assert.match(executionFeedback("runtime", trace), /nombre/);
  assert.match(executionFeedback("runtime", trace + "\nException: IndexError"), /se detuvo/);
  assert.match(executionFeedback("runtime", "main.ts(5,2): error TS2322: ValueError"), /TypeScript/);
});

test("los errores comunes sugieren una comprobación sin copiar el dato recibido", () => {
  for (const error of ["TypeError", "ValueError", "KeyError", "IndexError", "ZeroDivisionError", "RecursionError", "FileNotFoundError"]) {
    const detail = executionFeedback("runtime", error + ": secreto");
    assert.doesNotMatch(detail, /secreto|se detuvo antes/);
  }
});
