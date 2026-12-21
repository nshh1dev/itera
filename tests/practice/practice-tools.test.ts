import test from "node:test";
import assert from "node:assert/strict";
import { changedLines } from "../../src/lib/attempt-diff";
import { practiceCase, savedPracticeCase } from "../../src/lib/practice-case";
import { executionSchema } from "../../src/lib/validation";
import { readPendingExecution } from "../../src/lib/execution-tracker";
import { traces } from "../../src/lib/trace-examples";
import { spawnSync } from "node:child_process";

test("el comparador sigue inserciones y cambios sin desplazar todo el archivo", () => {
  assert.deepEqual(changedLines("a\nb\nc", "a\nx\nb\ny"), ["+ 2  x", "− 3  c", "+ 4  y"]);
  assert.deepEqual(changedLines("a\r\nb", "a\nb"), []);
  assert.equal(changedLines("a\n".repeat(3000), "b\n".repeat(3000)).length, 6000);
});

test("el caso personal acepta texto y JSON, se recupera y queda fuera de la evaluación oficial", () => {
  const custom = practiceCase("[1, 2]", "null", "FUNCTION");
  assert.deepEqual(custom, { input: [1, 2], expected: null });
  assert.deepEqual(practiceCase("a\nb", "", "PROGRAM"), { input: "a\nb", expected: "" });
  for (const input of ["", "1e999", "[", '"\\u0000"', "[".repeat(18) + "]".repeat(18)]) {
    assert.equal(practiceCase(input, "1", "FUNCTION"), null);
  }
  const request = { custom, variantId: "v", mode: "custom", code: "pass", idempotencyKey: crypto.randomUUID() };
  assert.ok(executionSchema.safeParse(request).success);
  for (const patch of [{ mode: "submit" }, { custom: undefined }, { diagnosticItemId: "d" }, { files: [{ path: "main.py", content: "" }], code: undefined }]) {
    assert.equal(executionSchema.safeParse({ ...request, ...patch }).success, false);
  }
  assert.deepEqual(savedPracticeCase([{ ...custom, status: "passed" }]), custom);
  assert.deepEqual(readPendingExecution(JSON.stringify({ version: 1, request }), request)?.request, request);
});

test("los ejemplos preparados tienen líneas válidas y producen las salidas previstas", () => {
  traces.forEach(({ lines, steps }, index) => {
    assert.ok(steps.every(frame => frame.line >= 1 && frame.line <= lines.length));
    const result = spawnSync(process.env.PYTHON_BIN ?? "python", ["-c", lines.join("\n")], { encoding: "utf8", timeout: 5000 });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), ["6", "[2, 6]", "3"][index]);
  });
});
