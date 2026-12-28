import assert from "node:assert/strict";
import { test } from "node:test";
import { auditInterpreter } from "../../scripts/python-web-audit";
import { evaluateAttempt, type Contract } from "../../src/lib/evaluation";

test("Python valida la representación antes de serializar y conserva los canales por separado", async () => {
  const { run } = await auditInterpreter();
  const contract: Contract = { mode: "FUNCTION", tests: [{ input: 7, expected: 9, visible: true, order: 0 }] };
  const check = (body: string) => run({ mode: "FUNCTION", input: 7, captureArgument: true,
    source: `import sys\ndef solve(data):\n    ${body}` });
  const sample = check("print('suma: ', end=''); print('aviso', file=sys.stderr, end=''); return data + 2");
  assert.deepEqual(sample.report, { value: 9, stdout: "suma: ", stderr: "aviso", argument: 7 });
  assert.equal(evaluateAttempt(contract, [sample.observed], "route").status, "PASSED");
  assert.equal(evaluateAttempt(contract, [check("print(9)").observed], "route").status, "FAILED");
  const value = check("return [True, 1, None, {'ñ': -0.0, '1': 1.25}, 2**53-1]").report.value;
  assert.deepEqual(value, [true, 1, null, { ñ: -0, "1": 1.25 }, Number.MAX_SAFE_INTEGER]);
  for (const expr of ["2**53", "-2**53-1", "float('nan')", "float('inf')", "float('-inf')",
    "{1: 2, '1': 3}", "{True: False}", "(1, 2)", "set()", "b'abc'", "[{'a': 2**53+1}]"]) {
    const { observed } = check(`return ${expr}`);
    assert.equal(observed.state, "unsupported", expr);
    const verdict = evaluateAttempt(contract, [observed], "route");
    assert.equal(verdict.status, "INCONCLUSIVE");
    assert.equal(verdict.counts, false);
  }
  const cycle = check("x = []; x.append(x); return x");
  assert.equal(cycle.observed.state, "unsupported");
  assert.equal(check("raise ValueError('ejemplo')").observed.state, "exception");
});
