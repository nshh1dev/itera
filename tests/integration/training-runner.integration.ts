import "dotenv/config";
import assert from "node:assert/strict";
import { test } from "node:test";
import { trainingBank } from "../../content/python/training/python-training-expansion";
import { availableRuntime, runCode } from "../../src/server/execution/piston";
import { judge, judgePrediction, judgeProgram } from "../../src/server/execution/judge";

test("E2 · Piston evalúa las dos soluciones, la plantilla y el error previsto de cada reto", async t => {
  const runtime = await availableRuntime("python");
  let executions = 0;
  for (const entry of trainingBank) {
    const evaluate = entry.runtimeMode === "PROGRAM" ? judgeProgram : judge;
    for (const kind of ["starter", "solution", "alternative", "mistake"] as const) {
      const observation = kind === "starter" && entry.approach?.mode === "Predecir";
      const valid = observation || kind === "solution" || kind === "alternative";
      let visibleFailure = false;
      for (const [order, item] of entry.tests.entries()) {
        const output = await runCode("python", runtime, entry[kind], item.input, entry.runtimeMode);
        const result = evaluate(output, { ...item, order });
        if (observation) {
          assert.ok(judgePrediction(output, { ...item, order }, String(item.expected)).passed);
          assert.ok(!judgePrediction(output, { ...item, order }, "0").passed);
        }
        assert.ok(result.passed || (!valid && result.status === "wrong"), [entry.id, kind, order, result.status].join(" "));
        if (item.visible && !result.passed) visibleFailure = true;
        executions++;
      }
      assert.equal(visibleFailure, !valid, entry.id);
    }
  }
  t.diagnostic(`${trainingBank.length} fichas, ${executions} ejecuciones`);
});
