import assert from "node:assert/strict";
import test from "node:test";
import { trainingBank } from "../../content/python/training/python-training-expansion";
import { browserTrials } from "../../scripts/python-web-trials";
import { auditInterpreter } from "../../scripts/python-web-audit";
import { checkTrial } from "../../src/lib/browser-trials";
import { availableRuntime, runCode } from "../../src/server/execution/piston";
import { judgePrediction, judgeProgram } from "../../src/server/execution/judge";

test("T121–T124 · probar y comprobar con las mismas entradas y programas fijos que Piston", async () => {
  const py = await auditInterpreter();
  const runtime = await availableRuntime("python");
  for (const trial of browserTrials()) {
    if (trial.kind === "project") continue;
    const entry = trainingBank.find(item => item.id === trial.slug && item.version === trial.version)!;
    const fixture = { ...entry.tests[0], order: 0 };
    const request = { variantId: trial.slug, idempotencyKey: "sample" };
    if (trial.kind === "prediction") {
      const output = await runCode("python", runtime, trial.program, "", "PROGRAM");
      for (const prediction of ["0", String(fixture.expected)]) {
        const web = await checkTrial(trial, { ...request, prediction, mode: "submit" }, async sample => py.run(sample).observed);
        assert.equal(web.results[0].passed, judgePrediction(output, fixture, prediction).passed);
        assert.equal(web.counts, false);
      }
    } else {
      for (const proposal of ["ab", "a---b", "acbca", "ccccccc"]) {
        const code = "print(" + JSON.stringify(proposal) + ")";
        const piston = judgeProgram(await runCode("python", runtime, code, "", "PROGRAM"), fixture);
        for (const mode of ["examples", "submit"] as const) {
          const web = await checkTrial(trial, { ...request, mode, code }, async sample => py.run(sample).observed);
          assert.deepEqual(web.results[0].counterexample, piston.counterexample);
          assert.equal(web.results[0].passed, piston.passed);
          assert.equal(web.counts, false);
        }
      }
    }
  }
});
