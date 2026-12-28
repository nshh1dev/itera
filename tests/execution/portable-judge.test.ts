import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluateAttempt, sameValue, type Contract, type Observation } from "../../src/lib/evaluation";
import { firstDifference } from "../../src/lib/json-diff";
import { decodeReport, observation, portableValue, type PythonRequest } from "../../src/lib/python-protocol";
import type { Json } from "../../src/lib/types";

const fixture = { order: 0, visible: true, input: 7, expected: 9 };
const contract: Contract = { mode: "FUNCTION", tests: [fixture] };
const complete = { state: "done", stdout: "suma: ", stderr: "aviso", value: 9, duration: 1 } as const;
const request: PythonRequest = { mode: "FUNCTION", input: 7, source: "", captureArgument: true };

test("B01.2: el retorno es independiente de ambas consolas, incluso sin salto", () => {
  const correct = evaluateAttempt(contract, [complete], "route");
  assert.equal(correct.status, "PASSED");
  assert.equal(correct.results[0].output, "suma: ");
  assert.equal(correct.results[0].actual, 9);
  const printed = evaluateAttempt(contract, [{ ...complete, stdout: "9\n", value: null }], "route");
  assert.equal(printed.status, "FAILED");
  assert.match(printed.message!, /número.*null/);
  const missing = evaluateAttempt(contract, [{ ...complete, stdout: "9\n", value: undefined }], "route");
  assert.equal(missing.status, "INCONCLUSIVE");
  assert.equal(missing.counts, false);
});

test("comparación exacta y primera diferencia coinciden para tipos, orden, Unicode y claves propias", () => {
  const values: Json[] = [true, false, 1, "1", null, 0, -0, "", [], {}, [true], [1], [2, 1], [1, 2],
    { a: 1, b: null }, { b: null, a: 1 }, { constructor: 1 }, { toString: "" }, JSON.parse('{"__proto__":1}'),
    "é", "e\u0301", "🌙", "🌙 ", 0.1 + 0.2, 0.3];
  for (const expected of values) for (const actual of values) {
    const equal = sameValue(expected, actual);
    assert.equal(equal, firstDifference(expected, actual) === null);
    if (equal) assert.deepEqual(actual, expected);
    else assert.notDeepEqual(actual, expected);
  }
  const nested = evaluateAttempt({ ...contract, tests: [{ ...fixture, expected: { a: [2] } }] },
    [{ ...complete, value: { a: [true] } }], "route");
  assert.match(nested.message!, /\.a\[0\]/);
});

test("PROGRAM ignora el retorno y localiza la primera diferencia después de normalizar el texto", () => {
  const program: Contract = { mode: "PROGRAM", tests: [{ ...fixture, input: "", expected: "uno\n😀áx" }] };
  const output = { ...complete, stdout: "uno \r\n😀áx\t\n\n" };
  assert.equal(evaluateAttempt(program, [output], "examples").status, "PASSED");
  const wrong = evaluateAttempt(program, [{ ...output, stdout: "uno\r😀áy" }], "route");
  assert.match(wrong.message!, /línea 2, columna 3/);
});

test("la conservación se declara por contrato, incluye datos anidados y exige el argumento final", () => {
  const original = { matrix: [[true], [2]] };
  const strict = { ...contract, tests: [{ ...fixture, input: original }], preserveArgument: true };
  const changed = { ...complete, argument: { matrix: [[1], [2]] } };
  assert.equal(evaluateAttempt({ ...strict, preserveArgument: false }, [changed], "route").status, "PASSED");
  assert.equal(evaluateAttempt(strict, [changed], "route").status, "FAILED");
  assert.equal(evaluateAttempt(strict, [complete], "route").status, "INCONCLUSIVE");
  assert.equal(evaluateAttempt(strict, [{ ...complete, argument: structuredClone(original) }], "route").status, "PASSED");
});

test("archivos literales y segunda llamada son obligatorios aunque coincida el primer retorno", () => {
  const files = [{ path: "z.txt", content: "9\n" }, { path: "a.txt", content: "ñ" }];
  const project = { ...contract, tests: [{ ...fixture, expectedFiles: files, expectedPersistence: null }] };
  const closed = { ...complete, files: files.toReversed(), persistence: null };
  assert.equal(evaluateAttempt(project, [closed], "route").status, "PASSED");
  assert.equal(evaluateAttempt(project, [{ ...closed, files: [] }], "route").status, "FAILED");
  assert.equal(evaluateAttempt(project, [{ ...closed, files: [files[1], { ...files[0], content: "9" }] }], "route").status, "FAILED");
  assert.equal(evaluateAttempt(project, [{ ...closed, persistence: 9 }], "route").status, "FAILED");
  assert.equal(evaluateAttempt(project, [{ ...closed, persistence: undefined }], "route").status, "INCONCLUSIVE");
  assert.equal(evaluateAttempt(project, [complete], "route").status, "INCONCLUSIVE");
});

test("un caso oculto nunca revela entrada, salida, cambio de argumento, error o persistencia", () => {
  const secret = "privado";
  const hidden = { ...contract, tests: [{ ...fixture, input: secret, visible: false, expectedPersistence: secret }] };
  const sample = { ...complete, stdout: secret, stderr: secret, argument: secret, persistence: secret,
    files: [{ path: secret, content: secret }] };
  for (const observed of [sample, { ...sample, state: "exception" as const, error: secret }]) {
    const result = evaluateAttempt(hidden, [observed], "route");
    assert.equal(result.status, "FAILED");
    assert.ok(!JSON.stringify(result).includes(secret));
  }
});

test("cancelar o interrumpir una comprobación invalida incluso diferencias anteriores", () => {
  const two = { ...contract, tests: [fixture, { ...fixture, order: 1 }] };
  const wrong = { ...complete, value: 0 };
  for (const state of ["cancelled", "timeout", "limit", "unavailable", "disconnected", "invalid"] as const) {
    const interrupted = evaluateAttempt(two, [wrong, { state }], "route");
    assert.equal(interrupted.status, "ERROR");
    assert.equal(interrupted.counts, false);
    assert.deepEqual(interrupted.results, []);
    assert.match(interrupted.message!, /intentarlo/);
  }
  for (const observations of [[], [wrong], [complete, { state: "unsupported" }], [complete, complete, complete]] as Observation[][]) {
    const partial = evaluateAttempt(two, observations, "training");
    assert.equal(partial.status, "INCONCLUSIVE");
    assert.equal(partial.counts, false);
  }
  for (const purpose of ["examples", "custom", "diagnostic", "own-tests", "preview", "training", "route"] as const) {
    for (const item of [complete, wrong]) {
      assert.equal(evaluateAttempt(contract, [item], purpose).counts, purpose === "training" || purpose === "route");
    }
  }
});

test("el protocolo rechaza conversiones inseguras, informes incompletos y campos de otra modalidad", () => {
  const encode = (result: unknown, stdout = "", stderr = "") => JSON.stringify({ stdout, stderr, result });
  const data = { argument: 7, value: { clave: ["niño", true, false, null, 0.125] } };
  const report = decodeReport(encode(data, "9", "aviso"), request);
  assert.deepEqual(observation(report, 2), { state: "done", duration: 2, stdout: "9", stderr: "aviso", ...data });
  for (const value of [undefined, 2 ** 53, Infinity, NaN, 1n, new Set(), new Date(), "\ud800"]) {
    assert.equal(portableValue({ nested: [value] }), false);
  }
  for (const invalid of [{}, { ...data, passed: true }, { value: 9 }, { ...data, value: 2 ** 53 },
    { ...data, error: "fallo" }, { ...data, file: "3" }, { ...data, ast: [] }]) {
    assert.throws(() => decodeReport(encode(invalid), request));
  }
  assert.throws(() => decodeReport(encode(data), { mode: "PROGRAM", input: "", source: "" }));
  assert.throws(() => decodeReport(encode(data, "ñ".repeat(32768), "x"), request));
  assert.equal(decodeReport(encode(data, "ñ".repeat(32767), "ñ"), request).stderr, "ñ");
});
