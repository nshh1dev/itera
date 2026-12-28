import assert from "node:assert/strict";
import { test } from "node:test";
import { distribution } from "../support/measurement";
import { executionTimes } from "../support/execution-times";

test("la serie de 20 usa los puestos 10 y 11 para la mediana y 19 para p95", () => {
  const values = Array.from({ length: 20 }, (_, i) => 20 - i);
  assert.deepEqual(distribution(values), { median: 10.5, p95: 19 });
  assert.equal(values[0], 20);
  assert.deepEqual(distribution([3, 1, 2]), { median: 2, p95: 3 });
  for (const invalid of [[], [-1], [NaN], [Infinity]]) assert.throws(() => distribution(invalid));
});

test("el veredicto incluye la espera previa, las consultas y las ejecuciones sin sumar dos veces el POST", () => {
  const lookup = { kind: "lookup" as const, start: 101, end: 103 };
  const first = { kind: "execute" as const, start: 106, end: 156 };
  const last = { kind: "execute" as const, start: 158, end: 204 };
  assert.deepEqual(executionTimes([lookup, first, last], 100, 108, 220), {
    postMs: 8, firstExecuteMs: 6, lookupMs: 2, executeMs: 96, verdictMs: 120,
  });
  for (const invalid of [[], [lookup], [first], [lookup, first, first], [lookup, last, first]]) {
    assert.throws(() => executionTimes(invalid, 100, 108, 220));
  }
  assert.throws(() => executionTimes([lookup, first], 102, 108, 220));
  assert.throws(() => executionTimes([lookup, first], 100, 108, 130));
  assert.throws(() => executionTimes([lookup, first], 100, 221, 220));
});
