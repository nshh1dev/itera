// Comparación privada de casos distribuibles. No usa la base ni genera archivos.
import assert from "node:assert/strict";
import { test } from "node:test";
import { auditInterpreter, auditPreview } from "../../scripts/python-web-audit";
import { buildPreview, previewFiles, sourceFor } from "../../scripts/python-web-catalog";
import { evaluateAttempt, type Contract } from "../../src/lib/evaluation";
import { checkConcept } from "../../src/server/execution/concepts";
import { judge, judgeProgram } from "../../src/server/execution/judge";
import { availableRuntime, runCode } from "../../src/server/execution/piston";

test("mismas respuestas en los casos públicos equivalentes de programas y funciones", { timeout: 1200000 }, async t => {
  const preview = buildPreview();
  previewFiles(preview);
  const web = new Map<string, { cases: boolean[]; passed: boolean }>();
  const audit = await auditPreview(preview, (id, kind, cases, passed) => web.set(`${id}:${kind}`, { cases, passed }));
  const runtime = await availableRuntime("python");
  let total = 0;
  for (const [i, row] of preview.inventory.entries()) {
    if (row.kind !== "single") continue;
    const source = sourceFor(preview.index.cards[i]);
    const { examples, checks } = preview.details[i];
    const evaluate = row.runtime === "PROGRAM" ? judgeProgram : judge;
    for (const kind of ["solution", "alternative", "starter", "mistake"] as const) {
      const id = `${row.id}:${kind}`;
      const cases = [];
      for (const [order, fixture] of [...examples, ...checks].entries()) {
        const run = await runCode("python", runtime, source[kind], fixture.input, row.runtime);
        const result = evaluate(run, { ...fixture, visible: false, order });
        assert.ok(result.status === "passed" || result.status === "wrong", id);
        cases.push(result.passed);
        total++;
      }
      const passed = cases.every(Boolean) && (!row.conceptRule || !await checkConcept("python", source[kind], row.conceptRule));
      assert.deepEqual({ cases, passed }, web.get(id), id);
      web.delete(id);
    }
  }
  assert.equal(web.size, 0);
  assert.equal(total, 1318 * 4);
  t.diagnostic(`${audit.judgeVersion}: Pyodide ${audit.pyodide} (Python ${audit.python}), Piston (Python ${runtime.version}), ${total} comparaciones.`);
});

test("diferencias de contrato: consola, cambios después de calcular el retorno y análisis de f-strings", async () => {
  const py = await auditInterpreter();
  const parser = await auditInterpreter();
  const runtime = await availableRuntime("python");
  const contract: Contract = { mode: "FUNCTION", tests: [{ order: 0, visible: false, input: 7, expected: 9 }] };
  for (const [body, piston, web] of [
    ["print('suma: ', end=''); return data + 2", false, "PASSED"],
    ["print(data + 2)", false, "FAILED"],
    ["print('suma:'); return data + 2", true, "PASSED"],
  ] as const) {
    const source = `def solve(data):\n    ${body}`;
    const result = await runCode("python", runtime, source, 7);
    assert.equal(judge(result, contract.tests[0]).passed, piston);
    const run = py.run({ source, mode: "FUNCTION", input: 7, captureArgument: false });
    assert.equal(evaluateAttempt(contract, [run.observed], "preview").status, web);
  }
  const test = { ...contract.tests[0], input: [9] };
  const source = "def solve(data):\n    return data.pop()";
  const run = py.run({ source, mode: "FUNCTION", input: test.input, captureArgument: true });
  assert.ok(judge(await runCode("python", runtime, source, test.input), test).passed);
  assert.equal(evaluateAttempt({ ...contract, tests: [test], preserveArgument: true }, [run.observed], "preview").status, "FAILED");
  const program = "print(f'{2 + 3}')";
  const output = py.run({ source: program, mode: "PROGRAM", input: "" });
  const { ast } = parser.run({ source: program, mode: "AST" }).report;
  const guided: Contract = { mode: "PROGRAM", tests: [{ ...test, input: "", expected: "5" }], concept: { activity: "GUIDED", rule: "expression" } };
  assert.ok(await checkConcept("python", program, "expression"));
  assert.equal(evaluateAttempt(guided, [output.observed], "preview", ast).status, "PASSED");
});
