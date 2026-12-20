import "dotenv/config";
import assert from "node:assert/strict";
import { test } from "node:test";
import { trainingBank } from "../prisma/python-training-expansion";
import { availableRuntime, runCode } from "../src/server/execution/piston";
import { judge, judgeProgram } from "../src/server/execution/judge";

test("E2 · Piston evalúa las dos soluciones, la plantilla y el error previsto de cada reto", async t => {
  const runtime = await availableRuntime("python");
  let executions = 0;
  for (const entry of trainingBank) {
    const evaluate = entry.runtimeMode === "PROGRAM" ? judgeProgram : judge;
    for (const kind of ["starter", "solution", "alternative", "mistake"] as const) {
      const valid = kind === "solution" || kind === "alternative";
      let visibleFailure = false;
      for (const [order, item] of entry.tests.entries()) {
        const output = await runCode("python", runtime, entry[kind], item.input, entry.runtimeMode);
        const result = evaluate(output, { ...item, order });
        assert.ok(result.passed || (!valid && result.status === "wrong"), [entry.id, kind, order, result.status].join(" "));
        if (item.visible && !result.passed) visibleFailure = true;
        executions++;
      }
      assert.equal(visibleFailure, !valid, entry.id);
    }
  }
  t.diagnostic(`${trainingBank.length} fichas, ${executions} ejecuciones`);
});
